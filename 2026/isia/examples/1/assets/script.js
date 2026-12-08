// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-1");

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

// -90 ground .. 90 face becomes 0.00..1.00
function unit(value) {
	return map(value, -90, 90, 0, 1).toFixed(2);
}

// 0.10 is 1 line, 0.20 is 2 lines, 1.00 is 10
function lines(value) {
	return Math.round(Number(value) * 10);
}

// one cell per line: "rows" are horizontal, "cols" are vertical
function bands(n, kind) {
	// if the box doesn't exist, create it
	var box = sheet.querySelector("." + kind);
	// if the box doesn't exist, create it
	if (!box) {
		box = document.createElement("div");
		box.className = kind;
		sheet.appendChild(box);
	}

	// if the box has too few cells, add one
	while (box.children.length < n) {
		box.appendChild(document.createElement("span"));
	}
	// if the box has too many cells, remove the last one
	while (box.children.length > n) {
		box.removeChild(box.lastChild);
	}

	// repeat(n, 1fr) in the stylesheet reads this number
	box.style.setProperty("--n", n);
}

// senders read the vertical tilt and publish an array
if (role === "sender") {
	var tiltEl = document.getElementById("tilt");
	var last = null;

	function show(degrees) {
		tiltEl.textContent = degrees;

		// sender 1 adds only rows
		if (id === "1") bands(lines(unit(degrees)), "rows");

		// sender 2 adds only columns
		if (id === "2") bands(lines(unit(degrees)), "cols");
	}

	show(0);

	function onTilt(e) {
		// beta: top of the phone toward your face (+), or toward the ground (-)
		if (typeof e.beta !== "number") return;

		// round to the nearest integer
		var tilt = Math.round(e.beta);
		// if the tilt is the same as the last tilt, do nothing
		if (tilt === last) return;
		last = tilt;

		// [who, degrees]
		var data = [id, tilt];

		channel.publish("data", data);
		show(tilt);
	}

	function startTilt() {
		// iOS needs a tap before it allows the sensor
		if (typeof DeviceOrientationEvent !== "undefined" &&
			typeof DeviceOrientationEvent.requestPermission === "function") {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") {
					window.addEventListener("deviceorientation", onTilt);
				}
			});
			return;
		}

		window.addEventListener("deviceorientation", onTilt);
	}

	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", startTilt, { once: true });
	} else {
		startTilt();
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
		}
		if (b !== undefined) {
			bEl.textContent = b;
			bUnitEl.textContent = unit(b);
		}

		// sender 1 is the rows, sender 2 is the columns
		if (a !== undefined) bands(lines(unit(a)), "rows");
		if (b !== undefined) bands(lines(unit(b)), "cols");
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
