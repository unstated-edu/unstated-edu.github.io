// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-sensors-5");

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

// volume 0..100 becomes 0.00..1.00
function unit(value) {
	return map(value, 0, 100, 0, 1).toFixed(2);
}

// senders read the microphone volume and publish an array
if (role === "sender") {
	var levelEl = document.getElementById("level");
	var last = null;

	function show(level) {
		levelEl.textContent = level;
		sheet.textContent = level;
	}

	show(0);

	function startMic() {
		navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
			var audio = new AudioContext();
			var source = audio.createMediaStreamSource(stream);
			var analyser = audio.createAnalyser();
			var samples = new Uint8Array(analyser.fftSize);

			source.connect(analyser);

			function read() {
				analyser.getByteTimeDomainData(samples);

				var sum = 0;
				for (var i = 0; i < samples.length; i++) {
					var v = (samples[i] - 128) / 128;
					sum += v * v;
				}

				// 0 is silence, 100 is loud
				var level = Math.round(Math.sqrt(sum / samples.length) * 100);
				if (level > 100) level = 100;
				if (level !== last) {
					last = level;

					// [who, volume]
					var data = [id, level];

					channel.publish("data", data);
					show(level);
				}

				requestAnimationFrame(read);
			}

			read();
		});
	}

	// the browser allows the microphone only after a tap
	document.addEventListener("click", startMic, { once: true });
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
		}
		if (b !== undefined) {
			bEl.textContent = b;
			bUnitEl.textContent = unit(b);
		}

		// the rectangle shows the values mapped to 0..1
		var numbers = [];
		if (a !== undefined) numbers.push(unit(a));
		if (b !== undefined) numbers.push(unit(b));
		sheet.innerHTML = numbers.join("<br>");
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
