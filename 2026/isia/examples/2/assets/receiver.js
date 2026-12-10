// receiver: mostra quello che inviano i due sender

// dove scrivere i numeri ricevuti, nell'intestazione della pagina
var hEl = document.getElementById("a");
var vEl = document.getElementById("b");

// viene chiamata a ogni messaggio; data è l'oggetto inviato
function whenReceived(data) {
	// dal sender 1: { h: ... }
	if (data.h !== undefined) {
		moveLine("h", data.h);
		hEl.textContent = data.h;
	}

	// dal sender 2: { v: ... }
	if (data.v !== undefined) {
		moveLine("v", data.v);
		vEl.textContent = data.v;
	}
}

// avvisami quando arriva un messaggio
receive(whenReceived);
