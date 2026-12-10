// sender 2: l'inclinazione laterale del telefono sposta la linea verticale

// prova a cambiare questi numeri
var MIN_POSITION = 0; // in alto o a sinistra
var MAX_POSITION = 1; // in basso o a destra

// dove scrivere i gradi, nell'intestazione della pagina
var tiltEl = document.getElementById("tilt");

// viene chiamata a ogni movimento del telefono; tilt sono i gradi
function whenSideTilted(tilt) {
	// i gradi vanno da -90 a 90, la linea da MIN_POSITION a MAX_POSITION
	var p = map(tilt, -90, 90, MIN_POSITION, MAX_POSITION);
	p = Math.round(p * 10) / 10; // a passi di 0.1

	tiltEl.textContent = tilt;  // scrive i gradi
	moveLine("v", p);          // sposta la linea qui
	send({ v: p });           // la posizione va al receiver
}

// avvisami quando il telefono si inclina a sinistra o a destra
onSideTilt(whenSideTilted);
