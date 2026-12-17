"use strict";

/* =========================================================
   10. SETUP SCREEN
   ========================================================= */
function renderSetup() {
  let html = "", lastGroup = "";
  for (const t of TENSES) {
    if (t.group !== lastGroup) { html += '<div style="grid-column:1/-1;margin-top:6px" class="muted">' + esc(t.group) + "</div>"; lastGroup = t.group; }
    html += '<label><input type="checkbox" value="' + t.id + '" checked> ' + esc(t.name) + "</label>";
  }
  $("tenseList").innerHTML = html;
  $("classList").innerHTML = CLASSES.map(c => '<label><input type="checkbox" value="' + c + '" checked> -' + c + " verbs</label>").join("");
  document.querySelectorAll("#tenseList input, #classList input").forEach(i => i.addEventListener("change", renderSetupStats));
  renderSetupStats();
}

function renderSetupStats() {
  const combos = allCombos(selectedTenses(), selectedClasses());
  const covered = combos.filter(c => store.stats[comboKey(c.tense, c.p, c.cls)]).length;
  $("coverageInfo").textContent = combos.length + " combinations selected (tense × person × verb type). You have practised " + covered + " of them.";

  const keys = Object.keys(store.stats);
  // Only offer "Review your saved progress" once there is some.
  $("reviewWrap").classList.toggle("hidden", !keys.length && !store.quizzes.length);
  if (!keys.length) { $("overallStats").innerHTML = '<p class="muted">No quizzes yet. Your results will be saved in this browser.</p>'; return; }
  const byTense = new Map(), byPerson = new Map();
  let n = 0, s = 0;
  for (const k of keys) {
    const [t, p] = k.split("|"); const st = store.stats[k];
    n += st.n; s += st.s;
    const a = byTense.get(t) || { n: 0, s: 0 }; a.n += st.n; a.s += st.s; byTense.set(t, a);
    const b = byPerson.get(+p) || { n: 0, s: 0 }; b.n += st.n; b.s += st.s; byPerson.set(+p, b);
  }
  $("overallStats").innerHTML = "<p>" + store.quizzes.length + (store.quizzes.length === 1 ? " quiz, " : " quizzes, ") + n + (n === 1 ? " answer, " : " answers, ") + pct(s, n) + "% overall.</p>" +
    "<h3>By tense</h3>" + tableHtml(byTense, k => TENSE_BY_ID[k] ? TENSE_BY_ID[k].name : k, TENSES.map(t => t.id)) +
    "<h3>By person</h3>" + tableHtml(byPerson, k => PERSON_NAMES[k], [0, 1, 2, 3, 4, 5]);
}
