// ---- mic.js: legge il volume del microfono ----
// Non serve modificare questo file. Usa map() da utils.js.

// Chiama callback(level) con il volume del microfono: 0, 0.1, 0.2 ... 1.
// Serve un tocco sulla pagina per avere il permesso del microfono,
// e la pagina deve essere aperta in https.
function onMic(callback) {
	document.addEventListener("click", function () {
		// echoCancellation, noiseSuppression e autoGainControl sono spenti:
		// il browser non deve "correggere" il volume
		navigator.mediaDevices.getUserMedia({
			audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
		}).then(function (stream) {
			// l'analyser misura il suono che arriva dal microfono
			var ctx = new (window.AudioContext || window.webkitAudioContext)();
			var analyser = ctx.createAnalyser();
			ctx.createMediaStreamSource(stream).connect(analyser);
			var samples = new Uint8Array(analyser.fftSize);

			// ripetuta a ogni fotogramma: legge il suono e calcola il volume
			function tick() {
				analyser.getByteTimeDomainData(samples);

				// media dell'intensità di tutti i campioni (da 0 a circa 1)
				var sum = 0;
				for (var i = 0; i < samples.length; i++) {
					var v = (samples[i] - 128) / 128;
					sum += v * v;
				}
				var volume = Math.sqrt(sum / samples.length);

				// 0.08 è una voce forte: più il numero è basso, più il microfono è sensibile
				var level = Math.round(map(volume, 0, 0.08, 0, 10)) / 10;
				callback(level);
				requestAnimationFrame(tick);
			}
			tick();
		});
	}, { once: true });
}
