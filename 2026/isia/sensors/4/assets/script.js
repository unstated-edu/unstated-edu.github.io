// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-sensors-4");

var role = document.body.getAttribute("data-role");
var id = document.body.getAttribute("data-id");
var sheet = document.getElementById("sheet");

function round5(n) {
	return Math.round(n * 100000) / 100000;
}

// senders read latitude and longitude and publish an array
if (role === "sender") {
	var latEl = document.getElementById("lat");
	var lonEl = document.getElementById("lon");
	var last = null;

	function show(lat, lon) {
		latEl.textContent = lat;
		lonEl.textContent = lon;
		sheet.innerHTML = lat + "<br>" + lon;
	}

	show("—", "—");

	function onGps(pos) {
		var lat = round5(pos.coords.latitude);
		var lon = round5(pos.coords.longitude);
		var key = lat + "," + lon;
		if (key === last) return;
		last = key;

		// [who, latitude, longitude]
		var data = [id, lat, lon];

		channel.publish("data", data);
		show(lat, lon);
	}

	if (navigator.geolocation) {
		navigator.geolocation.watchPosition(onGps, function () {}, {
			enableHighAccuracy: true,
		});
	}
}

// receiver keeps the latest array from each sender inside one array
if (role === "receiver") {
	var all = [[], []];

	var aLatEl = document.getElementById("a-lat");
	var aLonEl = document.getElementById("a-lon");
	var bLatEl = document.getElementById("b-lat");
	var bLonEl = document.getElementById("b-lon");

	function render() {
		var aLat = all[0][1];
		var aLon = all[0][2];
		var bLat = all[1][1];
		var bLon = all[1][2];

		var lines = [];

		if (aLat !== undefined && aLon !== undefined) {
			aLatEl.textContent = aLat;
			aLonEl.textContent = aLon;
			lines.push(aLat + "<br>" + aLon);
		}
		if (bLat !== undefined && bLon !== undefined) {
			bLatEl.textContent = bLat;
			bLonEl.textContent = bLon;
			lines.push(bLat + "<br>" + bLon);
		}

		sheet.innerHTML = lines.join("<br><br>");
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
