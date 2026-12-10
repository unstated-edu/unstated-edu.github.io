// sender 2: il microfono cambia la lettera

// prova a cambiare questo numero: il volume (da 0 a 1) che cambia la lettera
var THRESHOLD = 0.5;

// dove scrivere il volume, nell'intestazione della pagina
var levelEl = document.getElementById("level");

var letter = "a";     // la lettera di adesso
var loud = false;     // true se il volume è già sopra la soglia
var lastLevel = -1;   // l'ultimo volume inviato

// viene chiamata di continuo; level è il volume, da 0 a 1
function whenSound(level) {
	levelEl.textContent = level.toFixed(1);

	// invia il volume al receiver, solo quando cambia
	if (level !== lastLevel) {
		lastLevel = level;
		send({ level: level });
	}

	// quando il volume arriva a THRESHOLD, passa alla lettera dopo
	if (level >= THRESHOLD && !loud) {
		letter = nextLetter(letter);
		glyph.textContent = letter;
		send({ letter: letter });
	}

	// per cambiare ancora lettera, il volume deve prima scendere sotto la soglia
	loud = level >= THRESHOLD;
}

// avvisami quando il microfono sente un suono
onMic(whenSound);
