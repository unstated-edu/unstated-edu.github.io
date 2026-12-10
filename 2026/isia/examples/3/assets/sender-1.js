// sender 1: l'inclinazione del telefono cambia lo spessore della lettera

// prova a cambiare questi numeri
var MIN_WEIGHT = 100; // sottile
var MAX_WEIGHT = 900; // grassetto

// dove scrivere i gradi, nell'intestazione della pagina
var tiltEl = document.getElementById("tilt");

// viene chiamata a ogni movimento del telefono; tilt sono i gradi
function whenTilted(tilt) {
	// i gradi vanno da -90 a 90, lo spessore da MIN_WEIGHT a MAX_WEIGHT
	var weight = map(tilt, -90, 90, MIN_WEIGHT, MAX_WEIGHT);
	weight = Math.round(weight); // numero intero

	tiltEl.textContent = tilt;                   // scrive i gradi
	glyph.style.setProperty("--wght", weight);  // cambia lo spessore della lettera
	send({ weight: weight });                  // lo invia al receiver
}

// avvisami quando il telefono si inclina avanti o indietro
onTilt(whenTilted);
