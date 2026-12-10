// ---- common.js: collegamento tra le pagine ----
// Non serve modificare questo file.

// un solo canale Ably per i due sender e il receiver:
// tutto quello che uno invia, gli altri lo ricevono
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-4");

// la lettera al centro del foglio
var glyph = document.querySelector(".glyph");

// invia un oggetto a tutti, per esempio send({ weight: 500 })
function send(data) {
	channel.publish("data", data);
}

// chiama la funzione ogni volta che qualcuno invia qualcosa
function receive(callback) {
	channel.subscribe("data", function (msg) {
		callback(msg.data);
	});
}

// la lettera dopo: a -> b -> c ... z -> a
function nextLetter(letter) {
	var letters = "abcdefghijklmnopqrstuvwxyz";
	// % torna a 0 dopo la z, così ricomincia dalla a
	return letters[(letters.indexOf(letter) + 1) % letters.length];
}
