"use strict";

{
  // Wraps known Spanish words (data/vocabulary.js) in tooltips.
  const GLOSS = VOCABULARY;
  const escH = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const re = new RegExp("(^|[^\\p{L}])(" + GLOSS.map(g => g[0]).sort((a, b) => b.length - a.length).join("|") + ")(?![\\p{L}])", "giu");
  const map = new Map(GLOSS.map(([es, en]) => [es, en]));
  function gloss(node) {
    if (!node || node.dataset.gl) return;
    const text = node.textContent; let out = "", last = 0, m;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      const start = m.index + m[1].length, word = m[2];
      out += escH(text.slice(last, start)) + '<span class="gl" tabindex="0" data-en="' + escH(map.get(word.toLowerCase())) + '">' + escH(word) + "</span>";
      last = start + word.length;
    }
    if (!last) return;
    node.innerHTML = out + escH(text.slice(last)); node.dataset.gl = "1";
  }
  // On touch screens, a tap shows a word's meaning and a tap elsewhere hides it.
  document.addEventListener("click", e => {
    const g = e.target.closest && e.target.closest(".gl");
    document.querySelectorAll(".gl.on").forEach(x => { if (x !== g) x.classList.remove("on"); });
    if (g) g.classList.toggle("on");
  });
  const el = id => document.getElementById(id);
  const s0 = submitAnswer, f0 = finishQuiz;
  submitAnswer = function (skip) {
    s0(skip);
    const es = el("feedback").querySelector(".es");
    if (es && !es.dataset.gl) { gloss(es); if (es.dataset.gl) es.insertAdjacentHTML("afterend", '<div class="glhint">Hover or tap the dotted words for their English meaning.</div>'); }
  };
  finishQuiz = function () {
    f0();
    document.querySelectorAll("#missed td:nth-child(3) .tip").forEach(gloss);
  };
}
