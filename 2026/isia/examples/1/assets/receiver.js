// receiver: mostra quello che inviano i due sender

// dove scrivere i numeri ricevuti, nell'intestazione della pagina
var rowsEl = document.getElementById("a");
var colsEl = document.getElementById("b");

// viene chiamata a ogni messaggio; data è l'oggetto inviato
function whenReceived(data) {
	// dal sender 1: { rows: ... }
	if (data.rows !== undefined) {
		bands(data.rows, "rows");
		rowsEl.textContent = data.rows;
	}

	// dal sender 2: { cols: ... }
	if (data.cols !== undefined) {
		bands(data.cols, "cols");
		colsEl.textContent = data.cols;
	}
}

// avvisami quando arriva un messaggio
receive(whenReceived);
