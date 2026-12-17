"use strict";

/* =========================================================
   9. RESULTS + WEAK-SPOT REPORT
   ========================================================= */
const fmt = x => (Math.round(x * 10) / 10).toString();
const pct = (s, n) => n ? Math.round(100 * s / n) : 0;
function barHtml(p) {
  const color = p >= 80 ? "var(--good)" : p >= 50 ? "var(--warn)" : "var(--bad)";
  return '<div class="bar"><span style="width:' + p + '%;background:' + color + '"></span></div>';
}
function groupBy(results, keyFn) {
  const m = new Map();
  for (const r of results) { const k = keyFn(r); const e = m.get(k) || { n: 0, s: 0 }; e.n++; e.s += r.g.score; m.set(k, e); }
  return m;
}
function tableHtml(map, labelFn, order) {
  const keys = order ? order.filter(k => map.has(k)) : [...map.keys()];
  if (!keys.length) return '<p class="muted">Nothing yet.</p>';
  return "<table><tr><th>Area</th><th>Score</th><th></th><th>%</th></tr>" + keys.map(k => {
    const e = map.get(k), p = pct(e.s, e.n);
    return "<tr><td>" + esc(labelFn(k)) + "</td><td>" + fmt(e.s) + " / " + e.n + "</td><td>" + barHtml(p) + "</td><td>" + p + "%</td></tr>";
  }).join("") + "</table>";
}
function endingsTable(tenseId, cls) {
  const sample = VERBS.find(x => x.cls === cls);
  const rows = personsFor(tenseId).map(p => PERSON_NAMES[p] + ": " + conjugate(sample, tenseId, p).join(" / "));
  return '<div class="endings">' + esc(sample.inf) + " → " + rows.map(esc).join("<br>") + "</div>";
}

function finishQuiz() {
  const R = quiz.results;
  if (!R.length) { show("setup"); renderSetupStats(); return; }
  const total = R.reduce((a, r) => a + r.g.score, 0);
  const p = pct(total, R.length);
  store.quizzes.push({ date: new Date().toISOString(), n: R.length, s: total });
  saveStore();

  $("scoreBig").textContent = p + "%";
  $("scoreText").textContent = fmt(total) + " out of " + R.length + " points. " +
    (p >= 90 ? "Excellent: your conjugation is solid." : p >= 70 ? "Good, with a few areas to tighten up." : p >= 50 ? "Getting there; focus on the weak areas below." : "Plenty to practise; start with the top item below.");

  const byTense = groupBy(R, r => r.q.tense);
  const byPerson = groupBy(R, r => r.q.p);
  const byClass = groupBy(R, r => r.q.cls);

  // ---- weak areas: anything under 80%, worst first
  const weak = [];
  byTense.forEach((e, k) => { if (pct(e.s, e.n) < 80) weak.push({ kind: "tense", k, e }); });
  byPerson.forEach((e, k) => { if (pct(e.s, e.n) < 80 && e.n >= 2) weak.push({ kind: "person", k, e }); });
  byClass.forEach((e, k) => { if (pct(e.s, e.n) < 80 && e.n >= 2) weak.push({ kind: "class", k, e }); });
  weak.sort((a, b) => a.e.s / a.e.n - b.e.s / b.e.n);

  let wHtml = "";
  if (!weak.length) wHtml = '<p class="good-t">No weak areas in this quiz. Try a longer quiz or add more tenses.</p>';
  for (const w of weak) {
    const p2 = pct(w.e.s, w.e.n);
    if (w.kind === "tense") {
      const t = TENSE_BY_ID[w.k];
      const missedClasses = [...new Set(R.filter(r => r.q.tense === w.k && r.g.score < 1).map(r => r.q.cls))];
      wHtml += '<div class="weak"><b>' + esc(t.name) + "</b>: " + fmt(w.e.s) + "/" + w.e.n + " (" + p2 + "%)" +
        '<div class="tip">' + esc(t.tip) + "</div>" +
        missedClasses.map(c => '<div style="margin-top:6px">' + endingsTable(w.k, c) + "</div>").join("") + "</div>";
    } else if (w.kind === "person") {
      wHtml += '<div class="weak"><b>Person: ' + esc(PERSON_NAMES[w.k]) + "</b>: " + fmt(w.e.s) + "/" + w.e.n + " (" + p2 + "%)" +
        '<div class="tip">Practise the ' + esc(PERSON_NAMES[w.k]) + " form across every tense." +
        (w.k === 4 ? " Vosotros endings: -áis/-éis/-ís (present), -asteis/-isteis (preterite), -abais/-íais (imperfect), -d (command)." : "") +
        (w.k === 3 ? " Nosotros often carries an accent: hablábamos, comíamos, habláramos, comiéramos." : "") + "</div></div>";
    } else {
      wHtml += '<div class="weak"><b>-' + esc(w.k) + " verbs</b>: " + fmt(w.e.s) + "/" + w.e.n + " (" + p2 + "%)" +
        '<div class="tip">Review the -' + esc(w.k) + " endings in each tense." + (w.k !== "ar" ? " Remember -er and -ir differ only in nosotros/vosotros of the present (-emos/-imos, -éis/-ís) and the vosotros command (-ed/-id)." : "") + "</div></div>";
    }
  }
  $("weakAreas").innerHTML = wHtml;

  // ---- mistake types
  const mt = new Map();
  R.filter(r => r.g.score < 1).forEach(r => mt.set(r.g.type, (mt.get(r.g.type) || 0) + 1));
  const confusions = new Map();
  R.filter(r => r.g.type === "tense").forEach(r => {
    const k = TENSE_BY_ID[r.q.tense].name + " → you used " + TENSE_BY_ID[r.g.usedTense].name.toLowerCase();
    confusions.set(k, (confusions.get(k) || 0) + 1);
  });
  let mHtml = mt.size ? "" : '<p class="good-t">No mistakes. ¡Perfecto!</p>';
  [...mt.entries()].sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
    mHtml += '<div class="weak"><b>' + esc(MISTAKE_LABELS[type]) + "</b> × " + count + '<div class="tip">' + esc(MISTAKE_TIPS[type]) + "</div></div>";
  });
  if (confusions.size) mHtml += "<h3>Tense mix-ups</h3><ul>" + [...confusions.entries()].map(([k, c]) => "<li>" + esc(k) + " × " + c + "</li>").join("") + "</ul>";
  $("mistakeTypes").innerHTML = mHtml;

  // ---- breakdown tables
  $("byTense").innerHTML = tableHtml(byTense, k => TENSE_BY_ID[k].name, TENSES.map(t => t.id));
  $("byPerson").innerHTML = tableHtml(byPerson, k => PERSON_NAMES[k], [0, 1, 2, 3, 4, 5]);
  $("byClass").innerHTML = tableHtml(byClass, k => "-" + k + " verbs", CLASSES);

  // ---- missed questions
  const missed = R.filter(r => r.g.score < 1);
  $("missed").innerHTML = missed.length ? "<table class=\"stack\"><tr><th>English</th><th>You wrote</th><th>Correct</th></tr>" + missed.map(r =>
    "<tr><td data-label=\"English\">" + esc(r.q.parts.en.join("")) + '<div class="tip">' + esc(TENSE_BY_ID[r.q.tense].name) + " · " + esc(r.q.sub.es) + "</div></td><td class=\"bad-t\" data-label=\"You wrote\">" +
    esc(r.answer || "—") + "</td><td data-label=\"Correct\"><b>" + esc(r.q.answers.join(" / ")) + '</b><div class="tip">' + esc(spanishSentence(r.q, r.q.answers[0])) + "</div></td></tr>").join("") + "</table>"
    : '<p class="good-t">None!</p>';

  show("results");
}
