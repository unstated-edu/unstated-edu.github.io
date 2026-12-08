// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-sensors-1");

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

// 0..360 becomes 0.00..1.00
function unit(value) {
	return map(value, 0, 360, 0, 1).toFixed(2);
}

// senders read the compass and publish an array
if (role === "sender") {
	var headingEl = document.getElementById("heading");
	var last = null;

	function show(degrees) {
		headingEl.textContent = degrees;
		sheet.textContent = degrees;
	}

	show(0);

	function onCompass(e) {
		// iOS: webkitCompassHeading. Other phones: alpha.
		var heading = e.webkitCompassHeading;
		if (typeof heading !== "number") heading = e.alpha;
		if (typeof heading !== "number") return;

		var degrees = Math.round(heading);
		if (degrees === last) return;
		last = degrees;

		// [who, degrees]
		var data = [id, degrees];

		channel.publish("data", data);
		show(degrees);
	}

	function startCompass() {
		// iOS needs a tap before it allows the compass
		if (typeof DeviceOrientationEvent !== "undefined" &&
			typeof DeviceOrientationEvent.requestPermission === "function") {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") {
					window.addEventListener("deviceorientation", onCompass);
				}
			});
			return;
		}

		window.addEventListener("deviceorientation", onCompass);
	}

	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", startCompass, { once: true });
	} else {
		startCompass();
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
