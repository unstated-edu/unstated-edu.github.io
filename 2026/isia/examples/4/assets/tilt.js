// ---- tilt.js: legge l'inclinazione del telefono ----
// Non serve modificare questo file.

// Chiama callback(tilt) ogni volta che il telefono si inclina avanti o indietro.
// tilt è un numero in gradi, da -90 a 90.
function onTilt(callback) {
	listenOrientation("beta", callback);
}

// Chiama callback(tilt) ogni volta che il telefono si inclina a sinistra o a destra.
// tilt è un numero in gradi, da -90 a 90.
function onSideTilt(callback) {
	listenOrientation("gamma", callback);
}

// "beta" è l'inclinazione avanti/indietro, "gamma" quella laterale
function listenOrientation(axis, callback) {
	function listen() {
		// il browser ci avvisa a ogni movimento del telefono
		window.addEventListener("deviceorientation", function (e) {
			if (typeof e[axis] === "number") callback(Math.round(e[axis]));
		});
	}

	// su iPhone serve prima un tocco sulla pagina per avere il permesso del sensore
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
