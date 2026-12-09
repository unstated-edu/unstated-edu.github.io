// sender 1: the tilt of the phone changes the weight of the letter

var weightEl = document.getElementById("weight");

onTilt(function (tilt) {
	// -90 .. 90 degrees becomes 100 .. 900
	var weight = Math.round(map(tilt, -90, 90, 100, 900));

	// the weight of the letter: 100 thin .. 900 bold
	glyph.style.setProperty("--wght", weight);
	weightEl.textContent = weight;
	send({ weight: weight });
});
