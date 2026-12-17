"use strict";

/* =========================================================
   7. BUILDING A QUIZ
   ========================================================= */
const rand = arr => arr[Math.floor(Math.random() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function selectedTenses() { return [...document.querySelectorAll("#tenseList input:checked")].map(i => i.value); }
function selectedClasses() { return [...document.querySelectorAll("#classList input:checked")].map(i => i.value); }

function allCombos(tenses, classes) {
  const out = [];
  for (const t of tenses) for (const p of personsFor(t)) for (const c of classes) out.push({ tense: t, p, cls: c });
  return out;
}

function pickCombos(combos, n, mode) {
  if (mode === "weak") {
    // weight by how badly each combination is going (untested ones count as medium)
    const pool = combos.map(c => {
      const st = store.stats[comboKey(c.tense, c.p, c.cls)];
      const acc = st ? st.s / st.n : 0.5;
      return { c, w: Math.pow(1 - acc, 2) + 0.05 };
    });
    const out = [];
    while (out.length < n && pool.length) {
      const total = pool.reduce((a, x) => a + x.w, 0);
      let r = Math.random() * total, i = 0;
      while (r > pool[i].w) { r -= pool[i].w; i++; }
      out.push(pool.splice(i, 1)[0].c);
    }
    return shuffle(out);
  }
  // coverage: least-practised combinations first, random among ties
  const sorted = shuffle(combos.slice()).sort((a, b) =>
    ((store.stats[comboKey(a.tense, a.p, a.cls)] || {}).n || 0) - ((store.stats[comboKey(b.tense, b.p, b.cls)] || {}).n || 0));
  return shuffle(sorted.slice(0, n));
}

function buildQuestion(combo) {
  const verb = rand(VERBS.filter(v => v.cls === combo.cls));
  const t = TENSE_BY_ID[combo.tense];
  let sub;
  if (isImperative(combo.tense)) {
    const a = IMPERATIVE_ADDRESSEE[combo.p];
    sub = { s: "", o: "", third: false, es: a.es, note: a.note };
  } else {
    sub = rand(SUBJECTS[combo.p]);
  }
  const parts = t.make(verb, sub, combo.p);
  const answers = conjugate(verb, combo.tense, combo.p);
  return { ...combo, verb, sub, parts, answers };
}
/* =========================================================
   8. QUIZ STATE + SCREENS
   ========================================================= */
let quiz = null; // { questions, i, results: [{q, answer, g}] }
const $ = id => document.getElementById(id);
function show(id) { ["setup", "choose", "quiz", "results"].forEach(s => $(s).classList.toggle("hidden", s !== id)); window.scrollTo(0, 0); }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]));

function askDialog(msg, onYes, okOnly) {
  $("dlgMsg").textContent = msg;
  $("dlgNo").classList.toggle("hidden", !!okOnly);
  $("dlg").classList.remove("hidden");
  const close = yes => { $("dlg").classList.add("hidden"); $("dlgYes").onclick = $("dlgNo").onclick = null; if (yes && onYes) onYes(); };
  $("dlgYes").onclick = () => close(true); $("dlgNo").onclick = () => close(false);
  $("dlgYes").focus();
}

function spanishSentence(q, form) {
  let s = q.parts.es[0] + form + q.parts.es[1];
  if (s.startsWith("¡")) s = "¡" + cap(s.slice(1));
  return s;
}

function startQuiz(mode) {
  const tenses = selectedTenses(), classes = selectedClasses();
  if (!tenses.length || !classes.length) { askDialog("Pick at least one tense and one verb type.", null, true); return; }
  const combos = allCombos(tenses, classes);
  const lenVal = $("length").value;
  const n = lenVal === "all" ? combos.length : Math.min(Number(lenVal), combos.length);
  const picked = pickCombos(combos, n, mode || $("mode").value);
  quiz = { questions: picked.map(buildQuestion), i: 0, results: [] };
  show("quiz");
  renderQuestion();
}

function renderQuestion() {
  const q = quiz.questions[quiz.i];
  const t = TENSE_BY_ID[q.tense];
  $("progress").textContent = "Question " + (quiz.i + 1) + " of " + quiz.questions.length;
  const pts = quiz.results.reduce((a, r) => a + r.g.score, 0);
  $("runningScore").textContent = quiz.results.length ? "Score so far: " + fmt(pts) + " / " + quiz.results.length : "";
  const personTag = isImperative(q.tense) ? q.sub.es + " (" + q.sub.note + ")" : q.sub.es;
  $("qTags").innerHTML =
    '<span class="tag">' + esc(t.name) + '</span>' +
    '<span class="tag person">' + esc(personTag) + '</span>' +
    '<span class="tag">' + esc(q.verb.inf) + '</span>';
  $("qEnglish").innerHTML = esc(q.parts.en[0]) + "<b>" + esc(q.parts.en[1]) + "</b>" + esc(q.parts.en[2]);
  $("qPrompt").innerHTML = "Write the Spanish for the <b>highlighted</b> words (" + esc(q.verb.inf) + ", " + esc(personTag.split(" (")[0]) + ").";
  $("answer").value = "";
  $("answer").disabled = false;
  $("feedback").className = "feedback hidden";
  $("checkBtn").classList.remove("hidden");
  $("skipBtn").classList.remove("hidden");
  $("nextBtn").classList.add("hidden");
  $("answer").focus();
}

function submitAnswer(skip) {
  const q = quiz.questions[quiz.i];
  const raw = skip ? "" : $("answer").value;
  if (!skip && !raw.trim()) { $("answer").focus(); return; }
  const g = grade(q, raw);
  quiz.results.push({ q, answer: raw.trim(), g });

  // save to all-time stats
  const k = comboKey(q.tense, q.p, q.cls);
  const st = store.stats[k] || (store.stats[k] = { n: 0, s: 0 });
  st.n += 1; st.s += g.score;
  saveStore();

  const fb = $("feedback");
  const correctList = q.answers.map(a => "<b>" + esc(a) + "</b>").join(" or ");
  let html;
  if (g.score === 1) { fb.className = "feedback good"; html = '<span class="good-t">✔ Correct!</span>'; if (q.answers.length > 1) html += " (Also accepted: " + correctList + ")"; }
  else if (g.score > 0) { fb.className = "feedback partial"; html = '<span class="warn-t">≈ Almost (half point).</span> ' + esc(g.detail) + "<br>Correct: " + correctList; }
  else { fb.className = "feedback bad"; html = '<span class="bad-t">✘ ' + (skip ? "Skipped." : "Not quite.") + "</span> " + esc(skip ? "" : g.detail) + "<br>Correct: " + correctList; }
  html += '<div class="es">' + esc(spanishSentence(q, q.answers[0])) + "</div>";
  if (g.score < 1) html += '<div class="tip">Rule: ' + esc(TENSE_BY_ID[q.tense].tip) + "</div>";
  fb.innerHTML = html;

  $("answer").disabled = true;
  $("checkBtn").classList.add("hidden");
  $("skipBtn").classList.add("hidden");
  $("nextBtn").classList.remove("hidden");
  $("nextBtn").textContent = quiz.i === quiz.questions.length - 1 ? "See results" : "Next";
  $("nextBtn").focus();
}

function nextQuestion() {
  quiz.i += 1;
  if (quiz.i >= quiz.questions.length) finishQuiz(); else renderQuestion();
}
