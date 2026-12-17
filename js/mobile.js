"use strict";
// Phone touches: the page knows which screen is showing (so the header can shrink
// during a quiz), and the answer feedback scrolls into view once the keyboard closes.
{
  const el = id => document.getElementById(id);
  const touch = matchMedia("(pointer: coarse)");
  const mark = id => { document.body.dataset.screen = id; };
  const s0 = show;
  show = function (id) { s0(id); mark(id); };
  mark(["setup", "choose", "quiz", "results"].find(id => !el(id).classList.contains("hidden")) || "setup");

  // A shorter hint fits the answer box on a phone.
  const box = el("answer"), longHint = box.placeholder, narrow = matchMedia("(max-width: 600px)");
  const fitHint = () => { box.placeholder = narrow.matches ? "Type or say the answer…" : longHint; };
  fitHint(); narrow.addEventListener("change", fitHint);

  const sub0 = submitAnswer;
  submitAnswer = function (skip) {
    sub0(skip);
    const fb = el("feedback");
    if (!touch.matches || fb.classList.contains("hidden")) return;
    // Wait for the on-screen keyboard to close before scrolling.
    setTimeout(() => fb.scrollIntoView({ behavior: "smooth", block: "nearest" }), 350);
  };
}
