// receiver: shows what the two senders send

var weightEl = document.getElementById("weight");
var levelEl = document.getElementById("level");

glyph.style.setProperty("--wght", 500);

receive(function (data) {
	// from sender 1
	if (data.weight !== undefined) {
		glyph.style.setProperty("--wght", data.weight);
		weightEl.textContent = data.weight;
	}

	// from sender 2
	if (data.level !== undefined) {
		levelEl.textContent = data.level.toFixed(1);
	}

	if (data.letter !== undefined) {
		glyph.textContent = data.letter;
	}
});
