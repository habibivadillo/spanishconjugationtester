"use strict";
// Keyboard-only use: focus lands on the next thing to press, Enter works even when
// nothing is focused, and the key hint matches what Enter does here.
{
  const el = id => document.getElementById(id);
  const canSpeak = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const visible = id => !el(id).classList.contains("hidden");

  el("keyHint").innerHTML = canSpeak
    ? "<kbd>Enter</kbd> speak (empty box) · check · next &nbsp; <kbd>Esc</kbd> clear &nbsp; <kbd>Tab</kbd> other buttons"
    : "<kbd>Enter</kbd> check · next &nbsp; <kbd>Tab</kbd> other buttons";

  // Enter with nothing focused does the main action of the screen.
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.target !== document.body || !el("dlg").classList.contains("hidden")) return;
    e.preventDefault();
    if (visible("setup")) el("startBtn").click();
    else if (visible("choose")) el("beginBtn").click();
    else if (visible("quiz")) { if (visible("nextBtn")) el("nextBtn").click(); else el("answer").focus(); }
    else if (visible("results")) el("practiceWeakBtn").focus();
  });
  // Esc closes the confirmation dialog.
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !el("dlg").classList.contains("hidden")) { e.preventDefault(); el("dlgNo").click(); } });

  const f0 = finishQuiz;
  finishQuiz = function () { f0(); if (visible("results")) el("practiceWeakBtn").focus({ preventScroll: true }); else el("startBtn").focus(); };
  el("backBtn").addEventListener("click", () => el("startBtn").focus());
  el("startBtn").focus();
}
