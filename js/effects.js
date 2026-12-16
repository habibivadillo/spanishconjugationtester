"use strict";
// Animations, progress bar, streak and the score ring.

{
  const el = id => document.getElementById(id);
  let streak = 0;
  const baseRender = renderQuestion, baseSubmit = submitAnswer, baseFinish = finishQuiz;
  renderQuestion = function () {
    baseRender();
    if (quiz.i === 0) streak = 0;
    el("qbar").style.width = (100 * quiz.i / quiz.questions.length) + "%";
    el("answer").classList.remove("ok", "half", "no");
    const b = el("qbody"); b.classList.remove("enter"); void b.offsetWidth; b.classList.add("enter");
    if (streak >= 3) el("runningScore").innerHTML += ' <span class="streak">· ' + streak + ' in a row</span>';
  };
  submitAnswer = function (skip) {
    const before = quiz.results.length;
    baseSubmit(skip);
    if (quiz.results.length === before) return;
    const g = quiz.results[quiz.results.length - 1].g;
    const inp = el("answer"), card = inp.closest(".card");
    inp.classList.add(g.score === 1 ? "ok" : g.score > 0 ? "half" : "no");
    streak = g.score === 1 ? streak + 1 : 0;
    card.classList.remove("shake", "pop"); void card.offsetWidth;
    card.classList.add(g.score === 1 ? "pop" : g.score > 0 ? "pop" : "shake");
    el("qbar").style.width = (100 * quiz.results.length / quiz.questions.length) + "%";
  };
  finishQuiz = function () {
    baseFinish();
    if (el("results").classList.contains("hidden")) return;
    const p = parseInt(el("scoreBig").textContent, 10) || 0;
    el("scoreHead").textContent = p >= 90 ? "¡Excelente!" : p >= 70 ? "¡Muy bien!" : p >= 50 ? "Vas bien" : "Sigue practicando";
    const ring = el("ringVal"), C = 326.7;
    ring.style.transition = "none"; ring.style.strokeDashoffset = C; void ring.getBoundingClientRect();
    ring.style.transition = ""; requestAnimationFrame(() => { ring.style.strokeDashoffset = C * (1 - p / 100); });
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, t0 = performance.now(), dur = reduce ? 0 : 1100;
    const tick = now => { const k = dur ? Math.min(1, (now - t0) / dur) : 1; el("scoreBig").textContent = Math.round(p * (1 - Math.pow(1 - k, 3))) + "%"; if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
}
