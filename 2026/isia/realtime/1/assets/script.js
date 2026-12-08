// one channel for both senders and the receiver
var API_KEY = "biplaQ.iovzWA:ffx3oR9mKYBjDAfLiHlVJ4KWacO_9mEU6KOocxicrKY";
var client = new Ably.Realtime(API_KEY);
var channel = client.channels.get("isia-1");

// get the value from the input
var role = document.body.getAttribute("data-role");
// get the id from the body
var id = document.body.getAttribute("data-id");
// get the output element
var out = document.getElementById("out");

// sender 1 and sender 2 publish an array
if (role === "sender") {
	document.getElementById("send").addEventListener("click", function () {
		var value = document.getElementById("value").value;

		// send only a number
		if (value === "" || isNaN(value)) return;

		// [who, value]
		var data = [id, value];

		channel.publish("data", data);
		out.textContent = JSON.stringify(data);
	});
}

// receiver keeps the latest array from each sender inside one array
if (role === "receiver") {
	var all = [[], []];
		// initial value of all
	// out.textContent = JSON.stringify(all);

		// subscribe to the data channel
	channel.subscribe("data", function (msg) {
		// get the data from the message
		var data = msg.data;
			// if the data is not an array, return
		if (!Array.isArray(data)) return;

		// "1" goes in index 0, "2" goes in index 1
		var index = Number(data[0]) - 1;
			// if the index is not 0 or 1, return
		if (index !== 0 && index !== 1) return;

		all[index] = data;
		// out.textContent = JSON.stringify(all);
		var a = all[0][1];
		var b = all[1][1];

		// both first, then one, then the other
		if (a && b) {
			out.innerHTML = "sender 1: " + a + "<br>sender 2: " + b;
		} else if (a) {
			out.innerHTML = "sender 1: " + a;
		} else if (b) {
			out.innerHTML = "sender 2: " + b;
		} else {
			out.innerHTML = "No data from senders";
		}
	});
}
