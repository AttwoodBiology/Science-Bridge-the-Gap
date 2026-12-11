// "What you should know" checklist: students rate each statement red, amber or green.
// Choices are saved in this browser only.
(function () {
  var list = document.getElementById("rag-list");
  if (!list) { return; }
  var key = list.getAttribute("data-store");
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}
  var items = Array.prototype.slice.call(list.querySelectorAll(".rag-item"));
  var summary = document.getElementById("rag-summary");

  function render() {
    var n = { r: 0, a: 0, g: 0 };
    items.forEach(function (it) {
      var v = saved[it.getAttribute("data-key")];
      it.querySelectorAll(".rag").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-v") === v ? "true" : "false");
      });
      it.className = "rag-item" + (v ? " picked-" + v : "");
      it.querySelector(".rag-back").hidden = !(v === "r" || v === "a");
      if (v) { n[v]++; }
    });
    var done = n.r + n.a + n.g;
    if (!done) { summary.textContent = ""; return; }
    var msg = "🟢 " + n.g + "   🟠 " + n.a + "   🔴 " + n.r + ".  ";
    if (done < items.length) { msg += "Keep going: " + (items.length - done) + " left to rate."; }
    else if (n.g === items.length) { msg += "Amazing! You're ready for lab work in Year 7. 🎉"; }
    else { msg += "Use the links to go back over the parts you're not sure about, then rate them again."; }
    summary.textContent = msg;
  }
  items.forEach(function (it) {
    it.querySelectorAll(".rag").forEach(function (b) {
      b.addEventListener("click", function () {
        saved[it.getAttribute("data-key")] = b.getAttribute("data-v");
        try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
        render();
      });
    });
  });
  render();
})();
