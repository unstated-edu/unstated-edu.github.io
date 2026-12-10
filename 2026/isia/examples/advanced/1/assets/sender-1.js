// sender 1: l'inclinazione del telefono cambia il numero di righe

// prova a cambiare questi numeri
var MIN_ROWS = 0;
var MAX_ROWS = 10;

// dove scrivere i gradi, nell'intestazione della pagina
var tiltEl = document.getElementById("tilt");

// all'inizio mostra 5 righe
bands(5, "rows");

// viene chiamata a ogni movimento del telefono; tilt sono i gradi
function whenTilted(tilt) {
	// i gradi vanno da -90 a 90, le righe da MIN_ROWS a MAX_ROWS
	var rows = map(tilt, -90, 90, MIN_ROWS, MAX_ROWS);
	rows = Math.round(rows); // numero intero

	tiltEl.textContent = tilt;  // scrive i gradi
	bands(rows, "rows");        // disegna le righe qui
	send({ rows: rows });       // le invia al receiver
}

// avvisami quando il telefono si inclina avanti o indietro
onTilt(whenTilted);
