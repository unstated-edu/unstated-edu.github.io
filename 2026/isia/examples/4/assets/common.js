// ---- common.js: students do not need to edit this file ----

// one channel for the two senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-4");

var sheet = document.getElementById("sheet");
var glyph = document.querySelector(".glyph");

// send an object to everyone, e.g. send({ weight: 500 })
function send(data) {
	channel.publish("data", data);
}

// call a function every time someone sends something
function receive(callback) {
	channel.subscribe("data", function (msg) {
		callback(msg.data);
	});
}

// map(5, 0, 10, 100, 900) -> 500, and the result never leaves the range
function map(value, inMin, inMax, outMin, outMax) {
	var t = (value - inMin) / (inMax - inMin);
	if (t < 0) t = 0;
	if (t > 1) t = 1;
	return outMin + t * (outMax - outMin);
}

// next letter: a -> b -> c ... z -> a
function nextLetter(letter) {
	var letters = "abcdefghijklmnopqrstuvwxyz";
	return letters[(letters.indexOf(letter) + 1) % letters.length];
}

// ---- size labels and touch settings ----

var widthEl = document.getElementById("width");
var heightEl = document.getElementById("height");

function showSize() {
	var box = sheet.getBoundingClientRect();
	widthEl.textContent = Math.round(box.width) + "px";
	heightEl.textContent = Math.round(box.height) + "px";
}

showSize();
window.addEventListener("resize", showSize);

// block pinch-zoom and text selection on touch
document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
document.addEventListener("selectstart", function (e) { e.preventDefault(); });
