// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-2");

var role = document.body.getAttribute("data-role");
var id = document.body.getAttribute("data-id");
var sheet = document.getElementById("sheet");

// senders count fingers and publish an array
if (role === "sender") {
	var countEl = document.getElementById("count");

	
	function show(count) {
		countEl.textContent = count;
		sheet.textContent = count;
	}

	show(0);

	// when the user touches the screen, count the number of fingers
	function onTouch(e) {
		var count = e.touches.length;

		// [who, fingers]
		var data = [id, count];

		// publish the data to the channel
		channel.publish("data", data);

		// update the display
		show(count);
	}

	document.addEventListener("touchstart", onTouch);
	document.addEventListener("touchend", onTouch);
	document.addEventListener("touchcancel", onTouch);
}

// receiver keeps the latest array from each sender inside one array
if (role === "receiver") {

	// create an array to store the latest data from each sender
	var all = [[], []];

	var aEl = document.getElementById("a");
	var bEl = document.getElementById("b");

	function render() {
		// get the latest number of fingers from each sender
		var a = all[0][1];
		var b = all[1][1];

		// display the number of fingers on the screen
		if (a !== undefined) aEl.textContent = a;
		if (b !== undefined) bEl.textContent = b;

		// the rectangle shows only the numbers
		var numbers = [];
		if (a !== undefined) numbers.push(a);
		if (b !== undefined) numbers.push(b);

		// display the numbers on the screen / sheet
		sheet.innerHTML = numbers.join("<br>");
	}

	render();

	channel.subscribe("data", function (msg) {
		// get the data from the message
		var data = msg.data;
		if (!Array.isArray(data)) return;

		// "1" goes in index 0, "2" goes in index 1
		var index = Number(data[0]) - 1;
		if (index !== 0 && index !== 1) return;

		// update the array with the latest data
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
