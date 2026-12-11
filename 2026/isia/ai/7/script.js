const glyph = document.querySelector(".glyph");
const info = document.getElementById("weightValue");

// trasforma un numero da un intervallo (a, b) a un altro (c, d), restando dentro c-d
function map(value, a, b, c, d) {
  const t = Math.min(Math.max((value - a) / (b - a), 0), 1);
  return c + t * (d - c);
}

async function start() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audio = new AudioContext();
    const analyser = audio.createAnalyser();
    audio.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.fftSize);

    function loop() {
      // forma d'onda: valori da 0 a 255, il silenzio è 128
      analyser.getByteTimeDomainData(data);

      // il volume: quanto la forma d'onda si allontana dal silenzio (da 0 a 1)
      let sum = 0;
      for (const v of data) sum += Math.abs(v - 128) / 128;
      const volume = sum / data.length;

      // volume da 0 (silenzio) a 0.2 (forte), il weight da 100 a 900
      const weight = map(volume, 0, 0.2, 100, 900);

      glyph.style.fontVariationSettings = `"ital" 0, "wdth" 0, "wght" ${weight}`;
      info.textContent = "Volume: " + volume.toFixed(2) + " / Weight: " + Math.round(weight);

      requestAnimationFrame(loop);
    }
    loop();
  } catch (error) {
    info.textContent = "Error: " + error.message;
  }
}

start();
