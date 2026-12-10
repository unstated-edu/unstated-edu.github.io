const video = document.getElementById("webcam");
const valueEl = document.getElementById("value");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const glyph = document.querySelector(".glyph");

let detector = null;
let amount = 0; // 0 = pollice e indice chiusi, 1 = aperti

// mappa un valore da un intervallo a un altro
function map(v, a, b, c, d) {
  return c + ((v - a) / (b - a)) * (d - c);
}

function dist(p, q) {
  return Math.hypot(p.x - q.x, p.y - q.y);
}

function applyGlyph() {
  const wght = map(amount, 0, 1, 100, 900);
  glyph.style.fontVariationSettings = `"ital" 0, "wdth" 0, "wght" ${wght}`;
}

// le ossa del dito: coppie di punti da collegare
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
];

// disegna la mano sul canvas, con linee tra le ossa e punti sulle articolazioni
function drawHand(k) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2 ;
  BONES.forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(k[a].x, k[a].y);
    ctx.lineTo(k[b].x, k[b].y);
    ctx.stroke();
  });
  ctx.fillStyle = "#f00";
  ctx.font = "10px Helvetica, Arial, sans-serif";
  k.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    // il canvas è specchiato via CSS: ribalto il testo così si legge dritto
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(-1, 1);
    ctx.fillStyle = "#0f0";
    ctx.fillText(i, 5, -5);
    ctx.restore();
  });
  // linea verde tra pollice e indice
  ctx.strokeStyle = "#0f0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  // linea tra pollice e indice
  ctx.moveTo(k[4].x, k[4].y);
  // disegno la linea tra pollice e indice
  ctx.lineTo(k[8].x, k[8].y);
  ctx.stroke();
}

async function detect() {
  const hands = await detector.estimateHands(video, { flipHorizontal: false });

  if (hands.length > 0) {
    const k = hands[0].keypoints;
    const thumbTip = k[4];
    const indexTip = k[8];
    const wrist = k[0];
    const middleBase = k[9];

    // distanza tra pollice e indice, divisa per la grandezza della mano:
    // così il valore non cambia se la mano è vicina o lontana dalla camera
    const handSize = dist(wrist, middleBase);
    const distance = dist(thumbTip, indexTip) / handSize;

    // da distanza (0.15 - 1.2) a un numero tra 0 e 1
    let goal = map(distance, 0.15, 1.2, 0, 1);
    goal = Math.min(Math.max(goal, 0), 1);

    // ci avviciniamo un po' alla volta al valore finale, per un movimento morbido
    amount = amount + (goal - amount) * 0.25;

    // applico la variazione del glifo basata sulla distanza tra pollice e indice
    applyGlyph();
    drawHand(k);
    valueEl.textContent = "Distance: " + distance.toFixed(2);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    valueEl.textContent = "Distance: -";
  }
  requestAnimationFrame(detect);
}


// inizializzazione del video e del canvas, e avvio del rilevamento della mano
async function init() {
  try {
    await tf.setBackend("webgl");
    await tf.ready();
    detector = await handPoseDetection.createDetector(
      handPoseDetection.SupportedModels.MediaPipeHands,
      {
        runtime: "mediapipe",
        solutionPath: "https://cdn.jsdelivr.net/npm/@mediapipe/hands",
        modelType: "full",
        maxHands: 1,
      },
    );
    video.srcObject = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: "user" },
    });
    video.addEventListener("loadeddata", () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      detect();
    });
  } catch (e) {
    valueEl.textContent = "Error: " + e.message;
  }
}

applyGlyph();
init();
