/* Exam questions: keep the mark schemes hidden until every question has an answer
   (or the student says they answered in their exercise book). */
(function () {
  var exam = document.querySelector('.exam');
  var btn = document.getElementById('exam-show');
  if (!exam || !btn) return;
  var progress = document.getElementById('exam-progress');
  var book = document.getElementById('exam-book');
  var questions = Array.prototype.slice.call(exam.querySelectorAll('.exam-q'));
  exam.classList.add('locked');

  function answered(q) {
    var radios = q.querySelectorAll('input[type=radio]');
    if (radios.length) return Array.prototype.some.call(radios, function (r) { return r.checked; });
    var box = q.querySelector('textarea');
    return !box || box.value.trim().length > 0;
  }

  function update() {
    if (!exam.classList.contains('locked')) return;
    var done = questions.filter(answered).length;
    var ready = done === questions.length || (book && book.checked);
    btn.disabled = !ready;
    progress.textContent = ready
      ? 'Well done! Now click the button to see the mark scheme.'
      : 'You have answered ' + done + ' of ' + questions.length + ' questions. Answer them all to unlock the mark scheme.';
  }

  exam.addEventListener('input', update);
  exam.addEventListener('change', update);

  btn.addEventListener('click', function () {
    if (btn.disabled) return;
    exam.classList.remove('locked');
    exam.querySelectorAll('.mark-scheme').forEach(function (d) {
      d.open = true;
      var s = d.querySelector('summary');
      if (s) s.textContent = 'Mark scheme';
    });
    btn.hidden = true;
    if (book) book.parentNode.hidden = true;
    progress.textContent = 'The mark scheme is now under each question. Scroll up and mark your answers.';
    var first = exam.querySelector('.exam-q');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  update();
})();
