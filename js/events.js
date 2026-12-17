"use strict";

/* =========================================================
   11. EVENTS
   ========================================================= */
$("accentBtns").innerHTML = ["á", "é", "í", "ó", "ú", "ñ", "ü"].map(c => '<button type="button" data-c="' + c + '">' + c + "</button>").join("");
$("accentBtns").addEventListener("mousedown", e => e.preventDefault()); // keep focus in the input
$("accentBtns").addEventListener("click", e => {
  const c = e.target.dataset.c; if (!c) return;
  const inp = $("answer"); if (inp.disabled) return;
  const a = inp.selectionStart, b = inp.selectionEnd;
  inp.value = inp.value.slice(0, a) + c + inp.value.slice(b);
  inp.setSelectionRange(a + 1, a + 1); inp.focus();
});
$("answer").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitAnswer(false); } });
$("nextBtn").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); nextQuestion(); } });
$("checkBtn").addEventListener("click", () => submitAnswer(false));
$("skipBtn").addEventListener("click", () => submitAnswer(true));
$("nextBtn").addEventListener("click", nextQuestion);
$("quitBtn").addEventListener("click", () => { if (!$("nextBtn").classList.contains("hidden")) finishQuiz(); else askDialog("End the quiz now and see results for the questions answered so far?", finishQuiz); });
$("startBtn").addEventListener("click", () => { show("choose"); renderSetupStats(); $("beginBtn").focus({ preventScroll: true }); });
$("beginBtn").addEventListener("click", () => startQuiz());
$("chooseBackBtn").addEventListener("click", () => { show("setup"); $("startBtn").focus({ preventScroll: true }); });
$("reviewBtn").addEventListener("click", e => { e.preventDefault(); $("overallCard").scrollIntoView({ behavior: "smooth", block: "start" }); });
$("practiceWeakBtn").addEventListener("click", () => { $("mode").value = "weak"; startQuiz("weak"); });
$("backBtn").addEventListener("click", () => { show("setup"); renderSetupStats(); });
$("allTenses").addEventListener("click", () => { document.querySelectorAll("#tenseList input").forEach(i => i.checked = true); renderSetupStats(); });
$("noTenses").addEventListener("click", () => { document.querySelectorAll("#tenseList input").forEach(i => i.checked = false); renderSetupStats(); });
$("resetBtn").addEventListener("click", () => {
  askDialog("Delete all saved progress?", () => { store = { stats: {}, quizzes: [] }; saveStore(); renderSetupStats(); });
});

renderSetup();
