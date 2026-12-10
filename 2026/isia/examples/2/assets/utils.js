// ---- utils.js: valori e dimensioni del foglio ----
// Non serve modificare questo file.

// il foglio (il rettangolo nero o bianco al centro della pagina)
var sheet = document.getElementById("sheet");

// map(value, inMin, inMax, outMin, outMax)
// prende un valore tra inMin e inMax e lo porta tra outMin e outMax.
// Esempio: map(5, 0, 10, 100, 900) -> 500
// (5 sta a metà tra 0 e 10, quindi 500 sta a metà tra 100 e 900).
// Il risultato non esce mai dal nuovo intervallo.
function map(value, inMin, inMax, outMin, outMax) {
	// posizione del valore nell'intervallo di partenza: 0 = inizio, 1 = fine
	var t = (value - inMin) / (inMax - inMin);
	if (t < 0) t = 0;
	if (t > 1) t = 1;

	// la stessa posizione, nell'intervallo di arrivo
	return outMin + t * (outMax - outMin);
}

// scrive larghezza (sopra) e altezza (a destra) del foglio, in pixel
var widthEl = document.getElementById("width");
var heightEl = document.getElementById("height");

function showSize() {
	var box = sheet.getBoundingClientRect();
	widthEl.textContent = Math.round(box.width) + "px";
	heightEl.textContent = Math.round(box.height) + "px";
}

// la prima volta, e ogni volta che la finestra cambia dimensione
showSize();
window.addEventListener("resize", showSize);

// impedisce lo zoom con due dita e la selezione del testo sul telefono
document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
document.addEventListener("selectstart", function (e) { e.preventDefault(); });
