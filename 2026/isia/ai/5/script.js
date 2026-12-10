const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");
const italicEl = document.getElementById("italicValue");
const weightEl = document.getElementById("weightValue");

let detector;

// trasforma un numero da un intervallo (a, b) a un altro (c, d)
function map(value, a, b, c, d) {
  return c + ((value - a) / (b - a)) * (d - c);
}

// disegna tutti i punti del viso in rosso e la punta del naso in verde
function drawFace(points) {
  ctx.fillStyle = "red";
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "lime";
  ctx.beginPath();
  // punta del naso (1) in verde
  ctx.arc(points[1].x, points[1].y, 10, 0, Math.PI * 2);
  ctx.fill();
}

async function detect() {
  const faces = await detector.estimateFaces(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  italicEl.textContent = "Italic: no face";
  weightEl.textContent = "Weight: no face";

  for (const face of faces) {
    const points = face.keypoints;

    // la posizione orizzontale del viso: usiamo la punta del naso (1)
    const nose = points[1];

    // da 0 (a sinistra) a 1 (a destra) nel video; il video è specchiato,
    // quindi giriamo il valore per far coincidere sinistra e destra con quelle che vedi
    let position = 1 - nose.x / canvas.width;
    // posizione va da 0 a 1, quindi possiamo usarla direttamente come valore italic
    position = Math.min(Math.max(position, 0), 1);

    // la vicinanza: distanza tra gli occhi (33 e 263) e la punta del naso (1),
    // divisa per l'altezza del video. più il viso è vicino alla camera, più è grande
    const leftEye = points[33];
    const rightEye = points[263];

    // distanza tra gli occhi e la punta del naso
    const leftDistance = Math.hypot(leftEye.x - nose.x, leftEye.y - nose.y);
    // facciamo la media dei due occhi, così girare la testa conta meno
    const faceSize = ((leftDistance) / 2) / canvas.height;

    // faceSize va da 0.07 (lontano) a 0.22 (vicino), il weight da 100 (sottile) a 900 (bold)
    let weight = map(faceSize, 0.07, 0.22, 100, 900);
    weight = Math.min(Math.max(weight, 100), 900); // lo teniamo tra 100 e 900

    // l'asse ital va da 0 (dritto) a 1 (inclinato)
    glyph.style.fontVariationSettings = `"ital" ${position}, "wdth" 0, "wght" ${weight}`;
    italicEl.textContent = "Italic: " + position.toFixed(2);
    weightEl.textContent = "Weight: " + Math.round(weight) + " (" + faceSize.toFixed(2) + ")";

    drawFace(points);
  }

  requestAnimationFrame(detect);
}

async function start() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();

    detector = await faceLandmarksDetection.createDetector(
      faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh",
        maxFaces: 1,
      },
    );

    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: true });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (error) {
    italicEl.textContent = "Error: " + error.message;
  }
}

start();
