// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-4");

var role = document.body.getAttribute("data-role");
var id = document.body.getAttribute("data-id");
var sheet = document.getElementById("sheet");

// map any sensor value into another range, then keep it inside that range
function map(value, inMin, inMax, outMin, outMax) {
	var t = (Number(value) - inMin) / (inMax - inMin);
	if (t < 0) t = 0;
	if (t > 1) t = 1;
	return outMin + t * (outMax - outMin);
}

// -90 .. 90 becomes 0.00..1.00
function unit(value) {
	return map(value, -90, 90, 0, 1).toFixed(2);
}

// letters the glyph cycles through each time the mic crosses the threshold
var LETTERS = "abcdefghijklmnopqrstuvwxyz";
var THRESHOLD = 30; // mic level 0..100 (0.5) that triggers a new letter
var COOLDOWN = 400; // ms before another change is allowed

var glyph = sheet.querySelector(".glyph");

// sender 1 (tilt) moves the weight, 0.00..1.00 becomes 100..900
function setWeight(u) {
	glyph.style.setProperty("--wght", Math.round(100 + Number(u) * 800));
}

function setLetter(index) {
	glyph.textContent = LETTERS.charAt(index % LETTERS.length);
}

if (role === "sender" && id === "1") {
	var readout = document.getElementById("tilt");
	var last = null;

	function onOrientation(e) {
		if (typeof e.beta !== "number") return;
		var degrees = Math.round(e.beta);
		if (degrees === last) return;
		last = degrees;

		channel.publish("data", [id, degrees]);
		readout.textContent = degrees;
		setWeight(unit(degrees));
	}

	function start() {
		// iOS needs a tap before it allows the sensor
		if (typeof DeviceOrientationEvent !== "undefined" &&
			typeof DeviceOrientationEvent.requestPermission === "function") {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") window.addEventListener("deviceorientation", onOrientation);
			});
			return;
		}
		window.addEventListener("deviceorientation", onOrientation);
	}

	setWeight(0.5);
	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", start, { once: true });
	} else {
		start();
	}
}

// sender 2 listens to the microphone; crossing the threshold changes letter
if (role === "sender" && id === "2") {
	var levelEl = document.getElementById("lateral");
	var index = 0;
	var above = false;
	var lastChange = 0;
	var lastLevel = -1;

	function startMic() {
		navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
			var ctx = new (window.AudioContext || window.webkitAudioContext)();
			var analyser = ctx.createAnalyser();
			analyser.fftSize = 1024;
			ctx.createMediaStreamSource(stream).connect(analyser);
			var buf = new Uint8Array(analyser.fftSize);

			function tick() {
				analyser.getByteTimeDomainData(buf);
				var sum = 0;
				for (var i = 0; i < buf.length; i++) {
					var v = (buf[i] - 128) / 128;
					sum += v * v;
				}
				// root mean square, boosted so normal speech reaches ~40
				var level = Math.round(map(Math.sqrt(sum / buf.length), 0, 0.3, 0, 10)) * 10;
				var now = Date.now();

				// rising edge over the threshold = next letter
				if (level > THRESHOLD && !above && now - lastChange > COOLDOWN) {
					index = (index + 1) % LETTERS.length;
					lastChange = now;
					setLetter(index);
					channel.publish("data", [id, level, index]);
					lastLevel = level;
				}
				above = level > THRESHOLD;

				if (level !== lastLevel) {
					lastLevel = level;
					levelEl.textContent = (level / 100).toFixed(1);
					// keep the receiver's level readout alive
					channel.publish("data", [id, level, index]);
				}
				requestAnimationFrame(tick);
			}
			tick();
		});
	}

	// browsers need a tap before the microphone
	document.addEventListener("click", startMic, { once: true });
}

// receiver keeps the latest array from each sender inside one array
if (role === "receiver") {
	var all = [[], []];
	var aEl = document.getElementById("a");
	var bEl = document.getElementById("b");
	var aUnitEl = document.getElementById("a-unit");
	var bUnitEl = document.getElementById("b-unit");

	setWeight(0.5);

	function render() {
		var a = all[0][1];
		var b = all[1][1];

		if (a !== undefined) {
			aEl.textContent = a;
			aUnitEl.textContent = unit(a);
			setWeight(unit(a));
		}
		if (b !== undefined) {
			bEl.textContent = b;
			bUnitEl.textContent = (Number(b) / 100).toFixed(1);
			if (all[1][2] !== undefined) setLetter(all[1][2]);
		}
	}

	render();

	channel.subscribe("data", function (msg) {
		var data = msg.data;
		if (!Array.isArray(data)) return;
		var i = Number(data[0]) - 1;
		if (i !== 0 && i !== 1) return;
		all[i] = data;
		render();
	});
}

// width above the sheet, height on the right
var widthEl = document.getElementById("width");
var heightEl = document.getElementById("height");

// show the width and height of the sheet
function showSize() {
	var box = sheet.getBoundingClientRect();
	widthEl.textContent = Math.round(box.width) + "px";
	heightEl.textContent = Math.round(box.height) + "px";
}

// show the size of the sheet when the page loads
showSize();

// show the size of the sheet when the window is resized
window.addEventListener("resize", showSize);

// block pinch-zoom and text selection on touch
document.addEventListener("gesturestart", function (e) {
	e.preventDefault();
});

document.addEventListener("selectstart", function (e) {
	e.preventDefault();
});
