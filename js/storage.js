"use strict";

/* =========================================================
   6. SAVED PROGRESS (localStorage, kept between visits)
   stats[key] = { n: attempts, s: total score }  key = tense|person|class
   ========================================================= */
const STORE_KEY = "spanishConjQuiz.v1";
function loadStore() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || { stats: {}, quizzes: [] }; }
  catch { return { stats: {}, quizzes: [] }; }
}
function saveStore() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch {} }
let store = loadStore();
const comboKey = (tense, p, cls) => tense + "|" + p + "|" + cls;
