"use strict";

/* =========================================================
   5. ANSWER CHECKING
   ========================================================= */
const PRONOUNS = ["yo","tú","tu","él","el","ella","usted","ud","nosotros","nosotras","vosotros","vosotras","ellos","ellas","ustedes","uds"];

function normalize(str) {
  let s = str.toLowerCase().replace(/[¡!¿?.,;:"']/g, " ").replace(/\s+/g, " ").trim();
  const words = s.split(" ");
  // drop a leading subject pronoun (after an optional "no")
  if (words.length > 1 && PRONOUNS.includes(words[0])) words.shift();
  if (words.length > 2 && words[0] === "no" && PRONOUNS.includes(words[1])) words.splice(1, 1);
  return words.join(" ");
}
const stripAccents = s => s.normalize("NFD").replace(/[\u0301\u0308]/g, "").normalize("NFC"); // keeps ñ

// Every form of this verb → list of {tense, p}. Used to say what the learner actually typed.
function formIndex(verb) {
  const map = new Map();
  for (const t of TENSES) for (const p of personsFor(t.id)) for (const f of conjugate(verb, t.id, p)) {
    if (!map.has(f)) map.set(f, []);
    map.get(f).push({ tense: t.id, p });
  }
  return map;
}

// Returns { score: 1 | 0.5 | 0, type, detail }
function grade(q, raw) {
  const ans = normalize(raw);
  if (!ans) return { score: 0, type: "blank", detail: "No answer given." };
  if (q.answers.includes(ans)) return { score: 1, type: "correct", detail: "" };

  const plain = stripAccents(ans);
  if (q.answers.some(a => stripAccents(a) === plain))
    return { score: 0.5, type: "accent", detail: "Right form, but the accent is missing or misplaced." };

  // missing "no" on a negative command
  if (q.tense === "impNeg" && q.answers.some(a => a === "no " + ans || stripAccents(a) === "no " + plain))
    return { score: 0, type: "missingNo", detail: "Negative commands need \"no\" in front." };

  // the answer is a real form of this verb, just the wrong one
  const idx = formIndex(q.verb);
  const hits = idx.get(ans) || [...idx.entries()].filter(([f]) => stripAccents(f) === plain).flatMap(([, v]) => v);
  if (hits.length) {
    const sameTense = hits.find(h => h.tense === q.tense);
    if (sameTense)
      return { score: 0, type: "person", detail: "Right tense, wrong person: that is the " + PERSON_NAMES[sameTense.p] + " form." };
    const h = hits.find(x => x.p === q.p) || hits[0];
    return { score: 0, type: "tense", usedTense: h.tense,
             detail: "Wrong tense: that is the " + TENSE_BY_ID[h.tense].name.toLowerCase() + " (" + PERSON_NAMES[h.p] + ")." };
  }

  // used the endings of a different verb type
  for (const other of CLASSES) if (other !== q.verb.cls) {
    const fake = conjugate(q.verb, q.tense, q.p, other);
    if (fake.some(f => f === ans || stripAccents(f) === plain))
      return { score: 0, type: "class", detail: "You used -" + other + " endings, but " + q.verb.inf + " is an -" + q.verb.cls + " verb." };
  }

  // compound tense: check the haber part and the participle separately
  const parts = ans.split(" ");
  const correctParts = q.answers[0].split(" ");
  if (correctParts.length === 2 && correctParts[0] !== "no" && parts.length === 2) {
    if (parts[1] === correctParts[1]) return { score: 0, type: "haber", detail: "Participle is right; the form of haber is wrong." };
    if (q.answers.some(a => a.split(" ")[0] === parts[0])) return { score: 0, type: "participle", detail: "Haber is right; the participle is wrong (-ar → -ado, -er/-ir → -ido)." };
  }
  if (correctParts.length === 2 && correctParts[0] !== "no" && parts.length === 1)
    return { score: 0, type: "haber", detail: "This tense needs two words: a form of haber + the participle." };

  return { score: 0, type: "other", detail: "" };
}

const MISTAKE_LABELS = {
  accent: "Accent marks",
  person: "Right tense, wrong person",
  tense: "Mixed up the tense",
  class: "Used the wrong verb-type endings (-ar vs -er/-ir)",
  haber: "Wrong form of haber in compound tenses",
  participle: "Wrong past participle",
  missingNo: "Forgot \"no\" in negative commands",
  blank: "Didn't know / skipped",
  other: "Other spelling or ending errors"
};
const MISTAKE_TIPS = {
  accent: "Accents change meaning (hablo = I speak, habló = he spoke). Use the accent buttons and check yo/él in the preterite, the future, and nosotros in the imperfect and imperfect subjunctive.",
  person: "Drill the six endings of each tense out loud in order: yo, tú, él, nosotros, vosotros, ellos.",
  tense: "Look at the English clue: \"used to\" = imperfect, \"yesterday … -ed\" = preterite, \"would\" = conditional, \"if … had\" = pluperfect subjunctive, \"wants me to\" = present subjunctive.",
  class: "-er and -ir verbs share almost all endings; -ar verbs are the odd ones out. In the subjunctive the vowel swaps: -ar → e, -er/-ir → a.",
  haber: "Learn haber by itself in each tense: he/había/habré/habría/haya/hubiera.",
  participle: "Participles are regular here: hablar → hablado, comer → comido, vivir → vivido.",
  missingNo: "Negative commands always start with no: no hables, no comáis.",
  blank: "Review the ending tables below for the tenses you skipped, then retry them in weak-spot mode.",
  other: "Compare your answer with the correct one letter by letter; usually one ending is off."
};
