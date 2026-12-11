const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");
const italicEl = document.getElementById("italicValue");

let detector;

// disegna tutti i punti del viso in rosso e la punta del naso in verde
function drawFace(points) {
  
  for (const [i, p] of points.entries()) {
    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "10px Helvetica";
    ctx.fillText(i, p.x + 5, p.y - 5);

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

  for (const face of faces) {
    const points = face.keypoints;

    // la posizione orizzontale del viso: usiamo la punta del naso (1)
    const nose = points[1];

    // da 0 (a sinistra) a 1 (a destra) nel video; il video è specchiato,
    // quindi giriamo il valore per far coincidere sinistra e destra con quelle che vedi
    let position = 1 - nose.x / canvas.width;
    // posizione va da 0 a 1, quindi possiamo usarla direttamente come valore italic
    position = Math.min(Math.max(position, 0), 1);

    // l'asse ital va da 0 (dritto) a 1 (inclinato)
    glyph.style.fontVariationSettings = `"ital" ${position}, "wdth" 0, "wght" 500`;
    italicEl.textContent = "Italic: " + position.toFixed(2);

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
