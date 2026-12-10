// receiver: mostra quello che inviano i due sender

// dove scrivere i numeri ricevuti, nell'intestazione della pagina
var weightEl = document.getElementById("a");
var italicEl = document.getElementById("b");

// viene chiamata a ogni messaggio; data è l'oggetto inviato
function whenReceived(data) {
	// dal sender 1: { weight: ... }
	if (data.weight !== undefined) {
		glyph.style.setProperty("--wght", data.weight);
		weightEl.textContent = data.weight;
	}

	// dal sender 2: { italic: ... }
	if (data.italic !== undefined) {
		glyph.style.setProperty("--ital", data.italic);
		italicEl.textContent = data.italic;
	}
}

// avvisami quando arriva un messaggio
receive(whenReceived);
