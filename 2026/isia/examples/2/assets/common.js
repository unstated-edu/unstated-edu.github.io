// ---- common.js: collegamento tra le pagine ----
// Non serve modificare questo file.

// un solo canale Ably per i due sender e il receiver:
// tutto quello che uno invia, gli altri lo ricevono
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-2");

// invia un oggetto a tutti, per esempio send({ h: 0.5 })
function send(data) {
	channel.publish("data", data);
}

// chiama la funzione ogni volta che qualcuno invia qualcosa
function receive(callback) {
	channel.subscribe("data", function (msg) {
		callback(msg.data);
	});
}

// sposta la linea orizzontale ("h") o quella verticale ("v").
// p va da 0 a 1: 0 = in alto o a sinistra, 1 = in basso o a destra
function moveLine(kind, p) {
	sheet.querySelector("." + kind).style.setProperty("--p", p);
}
