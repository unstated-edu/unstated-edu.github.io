// sender 2: l'inclinazione laterale del telefono cambia il numero di colonne

// prova a cambiare questi numeri
var MIN_COLS = 0;
var MAX_COLS = 10;

// dove scrivere i gradi, nell'intestazione della pagina
var tiltEl = document.getElementById("tilt");

// all'inizio mostra 5 colonne
bands(5, "cols");

// viene chiamata a ogni movimento del telefono; tilt sono i gradi
function whenSideTilted(tilt) {
	// i gradi vanno da -90 a 90, le colonne da MIN_COLS a MAX_COLS
	var cols = map(tilt, -90, 90, MIN_COLS, MAX_COLS);
	cols = Math.round(cols); // numero intero

	tiltEl.textContent = tilt;  // scrive i gradi
	bands(cols, "cols");        // disegna le colonne qui
	send({ cols: cols });       // le invia al receiver
}

// avvisami quando il telefono si inclina a sinistra o a destra
onSideTilt(whenSideTilted);
