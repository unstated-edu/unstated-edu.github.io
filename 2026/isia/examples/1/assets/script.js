// =============================================================================
// Esempio ISIA: due telefoni (mittenti) inclinati controllano righe e colonne
// di una griglia su un terzo schermo (ricevitore), via messaggi in tempo reale Ably.
// =============================================================================

// Chiave API e client Ably: canale condiviso tra tutte le pagine dell'esempio
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-1");

// Attributi sul <body> di ogni HTML: ruolo ("sender" / "receiver") e id mittente ("1" / "2")
var role = document.body.getAttribute("data-role");
var id = document.body.getAttribute("data-id");
// Elemento centrale della griglia visiva (il "foglio")
var sheet = document.getElementById("sheet");

// -----------------------------------------------------------------------------
// Funzioni di utilità per convertire l'inclinazione in valori per la griglia
// -----------------------------------------------------------------------------

/**
 * map — Riporta un valore da un intervallo di ingresso a uno di uscita, poi lo limita.
 * Esempio: da gradi -90…90 a numero 0…1.
 */
function map(value, inMin, inMax, outMin, outMax) {
	var t = (Number(value) - inMin) / (inMax - inMin);
	if (t < 0) t = 0;
	if (t > 1) t = 1;
	return outMin + t * (outMax - outMin);
}

/**
 * unit — Trasforma l'inclinazione in gradi (circa da -90 a +90) in un decimale 0.00…1.00.
 * -90 ≈ terra, +90 ≈ verso il viso.
 */
function unit(value) {
	return map(value, -90, 90, 0, 1).toFixed(2);
}

/**
 * lines — Da un valore unitario (0…1) ottiene quante linee mostrare (0…10).
 * 0.10 → 1 riga/colonna, 1.00 → 10.
 */
function lines(value) {
	return Math.round(Number(value) * 10);
}

/**
 * bands — Crea o aggiorna le celle visive nella griglia.
 * @param n — numero di linee (righe o colonne)
 * @param kind — classe CSS: "rows" (orizzontali) o "cols" (verticali)
 * Aggiunge/rimuove <span> figli e imposta la variabile CSS --n per il layout.
 */
function bands(n, kind) {
	var box = sheet.querySelector("." + kind);
	if (!box) {
		box = document.createElement("div");
		box.className = kind;
		sheet.appendChild(box);
	}

	while (box.children.length < n) {
		box.appendChild(document.createElement("span"));
	}
	while (box.children.length > n) {
		box.removeChild(box.lastChild);
	}

	box.style.setProperty("--n", n);
}

// =============================================================================
// MITTENTE (sender-1.html / sender-2.html)
// Legge l'inclinazione del telefono e pubblica [id, gradi] sul canale Ably.
// =============================================================================
if (role === "sender") {
	var tiltEl = document.getElementById("tilt");
	var last = null; // ultimo angolo inviato, per evitare messaggi duplicati

	/** show — Aggiorna il numero a schermo e, in anteprima locale, le bande della griglia */
	function show(degrees) {
		tiltEl.textContent = degrees;

		// Mittente 1 controlla solo le righe orizzontali
		if (id === "1") bands(lines(unit(degrees)), "rows");

		// Mittente 2 controlla solo le colonne verticali
		if (id === "2") bands(lines(unit(degrees)), "cols");
	}

	show(0);

	/** onTilt — Gestore dell'evento deviceorientation (sensore di inclinazione) */
	function onTilt(e) {
		// beta: inclinazione avanti/indietro (verso il viso +, verso terra -)
		if (typeof e.beta !== "number") return;

		var tilt = Math.round(e.beta);
		if (tilt === last) return;
		last = tilt;

		// Payload inviato al ricevitore: [chi (1 o 2), gradi]
		var data = [id, tilt];

		channel.publish("data", data);
		show(tilt);
	}

	/**
	 * startTilt — Attiva l'ascolto del sensore.
	 * Su iOS serve prima il permesso utente (spesso dopo un tap).
	 */
	function startTilt() {
		if (typeof DeviceOrientationEvent !== "undefined" &&
			typeof DeviceOrientationEvent.requestPermission === "function") {
			DeviceOrientationEvent.requestPermission().then(function (state) {
				if (state === "granted") {
					window.addEventListener("deviceorientation", onTilt);
				}
			});
			return;
		}

		window.addEventListener("deviceorientation", onTilt);
	}

	// iOS: avvia il sensore al primo click; altri browser: subito
	if (typeof DeviceOrientationEvent !== "undefined" &&
		typeof DeviceOrientationEvent.requestPermission === "function") {
		document.addEventListener("click", startTilt, { once: true });
	} else {
		startTilt();
	}
}

// =============================================================================
// RICEVITORE (receiver.html)
// Riceve i messaggi da entrambi i mittenti e aggiorna numeri + griglia combinata.
// =============================================================================
if (role === "receiver") {
	// all[0] = ultimo messaggio del mittente 1, all[1] = mittente 2
	// Ogni elemento è un array [id, gradi]
	var all = [[], []];

	var aEl = document.getElementById("a");
	var bEl = document.getElementById("b");
	var aUnitEl = document.getElementById("a-unit");
	var bUnitEl = document.getElementById("b-unit");

	/** render — Scrive gradi e valori unitari in pagina e ridisegna righe + colonne */
	function render() {
		var a = all[0][1];
		var b = all[1][1];

		if (a !== undefined) {
			aEl.textContent = a;
			aUnitEl.textContent = unit(a);
		}
		if (b !== undefined) {
			bEl.textContent = b;
			bUnitEl.textContent = unit(b);
		}

		if (a !== undefined) bands(lines(unit(a)), "rows");
		if (b !== undefined) bands(lines(unit(b)), "cols");
	}

	render();

	// Sottoscrizione Ably: ogni messaggio "data" aggiorna lo slot del mittente corretto
	channel.subscribe("data", function (msg) {
		var data = msg.data;
		if (!Array.isArray(data)) return;

		var index = Number(data[0]) - 1; // "1" → 0, "2" → 1
		if (index !== 0 && index !== 1) return;

		all[index] = data;
		render();
	});
}

// =============================================================================
// Comune a tutte le pagine: dimensioni del foglio e comportamento touch
// =============================================================================

var widthEl = document.getElementById("width");
var heightEl = document.getElementById("height");

/** showSize — Mostra larghezza (sopra) e altezza (a destra) del rettangolo #sheet in pixel */
function showSize() {
	var box = sheet.getBoundingClientRect();
	widthEl.textContent = Math.round(box.width) + "px";
	heightEl.textContent = Math.round(box.height) + "px";
}

showSize();
window.addEventListener("resize", showSize);

// Evita zoom con pinch e selezione del testo su touch (esperienza più “app”)
document.addEventListener("gesturestart", function (e) {
	e.preventDefault();
});

document.addEventListener("selectstart", function (e) {
	e.preventDefault();
});
