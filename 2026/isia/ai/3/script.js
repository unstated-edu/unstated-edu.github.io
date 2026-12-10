const video = document.getElementById("webcam");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");
const weightEl = document.getElementById("weightValue");

let detector;

// distanza tra due punti
function distance(a, b) {
  // distanza tra due punti piani (x, y)
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// trasforma un numero da un intervallo (a, b) a un altro (c, d)
function map(value, a, b, c, d) {
  return c + ((value - a) / (b - a)) * (d - c);
}

// disegna tutti i punti del viso e la linea verde tra le labbra
function drawFace(points) {
  ctx.fillStyle = "red";
  for (const p of points) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "lime";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(points[13].x, points[13].y); // labbro superiore
  ctx.lineTo(points[14].x, points[14].y); // labbro inferiore
  ctx.stroke();
}

async function detect() {
  const faces = await detector.estimateFaces(video, { flipHorizontal: false });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  weightEl.textContent = "Weight: no face";

  for (const face of faces) {
    const points = face.keypoints;

    // la grandezza del viso: dalla fronte (10) al mento (152)
    const faceSize = distance(points[10], points[152]);

    // quanto è aperta la bocca: dal labbro superiore (13) a quello inferiore (14),
    // diviso la grandezza del viso
    const open = distance(points[13], points[14]) / faceSize;

    // open va da 0 (bocca chiusa) a 0.15 (bocca ben aperta), il weight da 100 a 900
    let weight = map(open, 0, 0.15, 100, 900);
    weight = Math.min(Math.max(weight, 100), 900); // lo teniamo tra 100 e 900
    glyph.style.fontVariationSettings = `"ital" 0, "wdth" 0, "wght" ${weight}`;
    weightEl.textContent = "Weight: " + Math.round(weight) + " (" + open.toFixed(2) + ")";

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
    weightEl.textContent = "Error: " + error.message;
  }
}

start();
