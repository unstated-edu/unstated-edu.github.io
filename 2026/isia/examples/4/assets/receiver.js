// receiver: mostra quello che inviano i due sender

// dove scrivere i numeri ricevuti, nell'intestazione della pagina
var weightEl = document.getElementById("weight");
var levelEl = document.getElementById("level");

// spessore di partenza, prima che arrivi qualcosa
glyph.style.setProperty("--wght", 500);

// viene chiamata a ogni messaggio; data è l'oggetto inviato
function whenReceived(data) {
	// dal sender 1: { weight: ... }
	if (data.weight !== undefined) {
		glyph.style.setProperty("--wght", data.weight);
		weightEl.textContent = data.weight;
	}

	// dal sender 2: { level: ... } il volume del microfono
	if (data.level !== undefined) {
		levelEl.textContent = data.level.toFixed(1);
	}

	// dal sender 2: { letter: ... } la nuova lettera
	if (data.letter !== undefined) {
		glyph.textContent = data.letter;
	}
}

// avvisami quando arriva un messaggio
receive(whenReceived);
