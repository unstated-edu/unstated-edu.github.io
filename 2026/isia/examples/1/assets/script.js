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

// always the same grid
var N = 4;

// how far the lines travel, in % of the sheet
var TRAVEL = 50;

// 0.00 keeps the lines high, 1.00 keeps them low
function tracks(unitValue, count) {
	var top = TRAVEL * Number(unitValue);
	var bottom = TRAVEL - top;
	var list = top.toFixed(2) + "%";

	for (var i = 0; i < count; i++) {
		list += " 1fr";
	}

	list += " " + bottom.toFixed(2) + "%";
	return list;
}

// build the grid once, then only move it
function grid(kind) {
	var box = sheet.querySelector("." + kind);
	if (box) return box;

	box = document.createElement("div");
	box.className = kind;
	sheet.appendChild(box);

	var top = document.createElement("span");
	top.className = "pad";
	box.appendChild(top);

	// rows: four horizontal lines, one under the other
	if (kind === "rows") {
		box.style.gridTemplateColumns = "1fr";
		for (var i = 0; i < N; i++) {
			box.appendChild(document.createElement("span"));
		}
	}

	// columns: four vertical lines, side by side, in one band
	if (kind === "cols") {
		box.style.gridTemplateColumns = "repeat(" + N + ", 1fr)";
		for (var j = 0; j < N; j++) {
			var line = document.createElement("span");
			line.className = "line";
			box.appendChild(line);
		}
	}

	var bottom = document.createElement("span");
	bottom.className = "pad";
	box.appendChild(bottom);

	return box;
}

// the same lines slide up or down
function move(unitValue, kind) {
	var box = grid(kind);
	var count = 1;
	if (kind === "rows") count = N;
	box.style.gridTemplateRows = tracks(unitValue, count);
}

// senders read the vertical tilt and publish an array
if (role === "sender") {
	var tiltEl = document.getElementById("tilt");
	var last = null;

	function show(degrees) {
		tiltEl.textContent = degrees;

		// sender 1 moves only the rows
		if (id === "1") move(unit(degrees), "rows");

		// sender 2 moves only the columns
		if (id === "2") move(unit(degrees), "cols");
	}

	show(0);

	function onTilt(e) {
		// beta: top of the phone toward your face (+), or toward the ground (-)
		if (typeof e.beta !== "number") return;

		var tilt = Math.round(e.beta);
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

		// sender 1 moves the rows, sender 2 moves the columns
		if (a !== undefined) move(unit(a), "rows");
		if (b !== undefined) move(unit(b), "cols");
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
