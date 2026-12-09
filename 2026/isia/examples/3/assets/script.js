// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-3");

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

// 0.10 is one step, 1.00 is ten steps — same snap as the lines in examples 1
function step(value) {
	return Math.round(Number(value) * 10) / 10;
}

// sender 1 moves the weight (100..900), sender 2 moves the italic (0..1)
var glyph = sheet.querySelector(".glyph");

function place(kind, value) {
	var v = Number(value);
	if (kind === "h") glyph.style.setProperty("--wght", Math.round(100 + v * 800));
	if (kind === "v") glyph.style.setProperty("--ital", v.toFixed(2));
}

// sender 1 reads the vertical tilt, sender 2 reads the side tilt
if (role === "sender") {
	var readout = document.getElementById(id === "1" ? "tilt" : "lateral");
	var last = null;

	function show(degrees) {
		readout.textContent = degrees;

		// sender 1 moves only the weight
		if (id === "1") place("h", unit(degrees));

		// sender 2 moves only the italic
		if (id === "2") place("v", unit(degrees));
	}

	show(0);

	function onOrientation(e) {
		var degrees;

		// beta: top of the phone toward your face (+), or toward the ground (-)
		if (id === "1") {
			if (typeof e.beta !== "number") return;
			degrees = Math.round(e.beta);
		}

		// gamma: tilt to the left (-), or to the right (+)
		if (id === "2") {
			if (typeof e.gamma !== "number") return;
			degrees = Math.round(e.gamma);
		}

		if (degrees === last) return;
		last = degrees;

		// [who, degrees]
		var data = [id, degrees];

		channel.publish("data", data);
		show(degrees);
	}

	function start() {
		// iOS needs a tap before it allows the sensor
		if (typeof DeviceOrientationEvent !== "undefined" &&
			typeof DeviceOrientationEvent.requestPermission === "function") {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") {
					window.addEventListener("deviceorientation", onOrientation);
				}
			});
			return;
		}

		window.addEventListener("deviceorientation", onOrientation);
	}

	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", start, { once: true });
	} else {
		start();
	}
}

// receiver keeps the latest array from each sender inside one array
if (role === "receiver") {
	var all = [[], []];

	var aEl = document.getElementById("a");
	var bEl = document.getElementById("b");
	var aUnitEl = document.getElementById("a-unit");
	var bUnitEl = document.getElementById("b-unit");

	function render() {
		var a = all[0][1];
		var b = all[1][1];

		if (a !== undefined) {
			aEl.textContent = a;
			aUnitEl.textContent = unit(a);
			// sender 1 is the weight
			place("h", unit(a));
		}
		if (b !== undefined) {
			bEl.textContent = b;
			bUnitEl.textContent = unit(b);
			// sender 2 is the italic
			place("v", unit(b));
		}
	}

	render();

	channel.subscribe("data", function (msg) {
		var data = msg.data;
		if (!Array.isArray(data)) return;

		// "1" goes in index 0, "2" goes in index 1
		var index = Number(data[0]) - 1;
		if (index !== 0 && index !== 1) return;

		all[index] = data;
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
