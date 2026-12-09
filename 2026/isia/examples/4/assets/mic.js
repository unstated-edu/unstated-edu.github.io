// ---- mic.js: reads the volume of the microphone (uses map from common.js) ----

// call callback(level) with the microphone volume: 0, 0.1, 0.2 ... 1
// (needs a tap on the page, and https)
function onMic(callback) {
	document.addEventListener("click", function () {
		navigator.mediaDevices.getUserMedia({
			audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
		}).then(function (stream) {
			var ctx = new (window.AudioContext || window.webkitAudioContext)();
			var analyser = ctx.createAnalyser();
			ctx.createMediaStreamSource(stream).connect(analyser);
			var samples = new Uint8Array(analyser.fftSize);

			function tick() {
				analyser.getByteTimeDomainData(samples);
				var sum = 0;
				for (var i = 0; i < samples.length; i++) {
					var v = (samples[i] - 128) / 128;
					sum += v * v;
				}
				var volume = Math.sqrt(sum / samples.length);
				// 0.08 is a loud voice: lower = more sensitive
				var level = Math.round(map(volume, 0, 0.08, 0, 10)) / 10;
				callback(level);
				requestAnimationFrame(tick);
			}
			tick();
		});
	}, { once: true });
}
