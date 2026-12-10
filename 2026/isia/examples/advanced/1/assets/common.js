// ---- common.js: collegamento tra le pagine ----
// Non serve modificare questo file.

// un solo canale Ably per i due sender e il receiver:
// tutto quello che uno invia, gli altri lo ricevono
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-examples-1");

// invia un oggetto a tutti, per esempio send({ rows: 5 })
function send(data) {
	channel.publish("data", data);
}

// chiama la funzione ogni volta che qualcuno invia qualcosa
function receive(callback) {
	channel.subscribe("data", function (msg) {
		callback(msg.data);
	});
}

// disegna n righe ("rows") o n colonne ("cols") sul foglio
function bands(n, kind) {
	// il contenitore che c'è già nell'HTML: <div class="rows"> o <div class="cols">
	var box = sheet.querySelector("." + kind);

	// una linea per ogni <span>: "<span></span>" ripetuto n volte
	box.innerHTML = "<span></span>".repeat(n);

	// il CSS usa --n per dividere il foglio in n parti
	box.style.setProperty("--n", n);
}
