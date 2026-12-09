// ---- tilt.js: reads the tilt of the phone ----

// call callback(tilt) with the tilt of the phone, in degrees -90 .. 90
function onTilt(callback) {
	function listen() {
		window.addEventListener("deviceorientation", function (e) {
			if (typeof e.beta === "number") callback(Math.round(e.beta));
		});
	}

	// iOS needs a tap before it allows the sensor
	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", function () {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") listen();
			});
		}, { once: true });
	} else {
		listen();
	}
}
