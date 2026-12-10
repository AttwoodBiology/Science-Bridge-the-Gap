// Saves which lessons a student has finished, in their own browser only.
(function () {
  var KEY = "sbtg-completed";
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  var done = load();

  // Lesson page: "I've finished this lesson" button
  var btn = document.getElementById("mark-complete");
  if (btn) {
    var n = btn.getAttribute("data-lesson");
    function render() {
      var isDone = done.indexOf(n) !== -1;
      btn.textContent = isDone ? "✓ Lesson complete (click to undo)" : "I've finished this lesson";
      btn.classList.toggle("complete", isDone);
    }
    btn.addEventListener("click", function () {
      var i = done.indexOf(n);
      if (i === -1) { done.push(n); } else { done.splice(i, 1); }
      save(done);
      render();
    });
    render();
  }

  // Home page: tick off finished lessons and show progress
  var links = document.querySelectorAll("[data-lesson-link]");
  links.forEach(function (a) {
    if (done.indexOf(a.getAttribute("data-lesson-link")) !== -1) { a.classList.add("done"); }
  });
  var p = document.getElementById("progress");
  if (p && links.length) {
    var count = done.filter(function (x) { return Number(x) >= 1 && Number(x) <= links.length; }).length;
    p.textContent = "You have finished " + count + " of " + links.length + " lessons.";
  }
})();
