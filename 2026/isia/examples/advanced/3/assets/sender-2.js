// sender 2: l'inclinazione laterale del telefono cambia l'inclinazione (corsivo) della lettera

// prova a cambiare questi numeri
var MIN_ITALIC = 0; // dritta
var MAX_ITALIC = 1; // corsivo

// dove scrivere i gradi, nell'intestazione della pagina
var tiltEl = document.getElementById("tilt");

// viene chiamata a ogni movimento del telefono; tilt sono i gradi
function whenSideTilted(tilt) {
	// i gradi vanno da -90 a 90, il corsivo da MIN_ITALIC a MAX_ITALIC
	var italic = map(tilt, -90, 90, MIN_ITALIC, MAX_ITALIC);
	italic = Math.round(italic * 100) / 100; // due decimali

	tiltEl.textContent = tilt;                  // scrive i gradi
	glyph.style.setProperty("--ital", italic);  // cambia il corsivo della lettera
	send({ italic: italic });                   // lo invia al receiver
}

// avvisami quando il telefono si inclina a sinistra o a destra
onSideTilt(whenSideTilted);
