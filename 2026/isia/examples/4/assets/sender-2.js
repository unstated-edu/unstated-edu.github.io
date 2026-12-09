// sender 2: the microphone changes the letter

var levelEl = document.getElementById("level");
var letter = "a";
var loud = false;
var lastLevel = -1;

onMic(function (level) {
	levelEl.textContent = level.toFixed(1);

	// tell the receiver the volume, only when it changes
	if (level !== lastLevel) {
		lastLevel = level;
		send({ level: level });
	}

	// when the volume reaches 0.5, go to the next letter
	if (level >= 0.5 && !loud) {
		letter = nextLetter(letter);
		glyph.textContent = letter;
		send({ letter: letter });
	}

	// wait until it is quiet again before changing letter once more
	loud = level >= 0.5;
});
