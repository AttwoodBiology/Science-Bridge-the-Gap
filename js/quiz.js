// Self-marking multiple choice questions.
// Markup: <div class="quiz-q" data-answer="b"><p>Question</p>
//   <button data-opt="a">...</button> ... <p class="feedback" data-why="Explanation"></p></div>
(function () {
  document.querySelectorAll(".quiz-q").forEach(function (q) {
    var right = q.getAttribute("data-answer");
    var fb = q.querySelector(".feedback");
    q.querySelectorAll("button[data-opt]").forEach(function (b) {
      b.addEventListener("click", function () {
        q.querySelectorAll("button[data-opt]").forEach(function (x) { x.classList.remove("right", "wrong"); });
        if (b.getAttribute("data-opt") === right) {
          b.classList.add("right");
          fb.textContent = "✓ Correct! " + (fb.getAttribute("data-why") || "");
          fb.className = "feedback right";
        } else {
          b.classList.add("wrong");
          fb.textContent = "✗ Not quite. Have another go.";
          fb.className = "feedback wrong";
        }
      });
    });
  });
  // Quiz score
  var score = document.getElementById("quiz-score");
  if (score) {
    document.addEventListener("click", function () {
      var all = document.querySelectorAll(".quiz-q").length;
      var got = document.querySelectorAll(".quiz-q button.right").length;
      score.textContent = "Score: " + got + " out of " + all + (got === all ? " 🎉 Brilliant!" : "");
    });
  }
})();
