"use strict";

/* =========================================================
   3. CONJUGATION ENGINE
   ========================================================= */
const END = {
  present:   { ar: ["o","as","a","amos","áis","an"], er: ["o","es","e","emos","éis","en"], ir: ["o","es","e","imos","ís","en"] },
  preterite: { ar: ["é","aste","ó","amos","asteis","aron"], er: ["í","iste","ió","imos","isteis","ieron"], ir: ["í","iste","ió","imos","isteis","ieron"] },
  imperfect: { ar: ["aba","abas","aba","ábamos","abais","aban"], er: ["ía","ías","ía","íamos","íais","ían"], ir: ["ía","ías","ía","íamos","íais","ían"] },
  presSubj:  { ar: ["e","es","e","emos","éis","en"], er: ["a","as","a","amos","áis","an"], ir: ["a","as","a","amos","áis","an"] },
  impSubjRa: { ar: ["ara","aras","ara","áramos","arais","aran"], er: ["iera","ieras","iera","iéramos","ierais","ieran"], ir: ["iera","ieras","iera","iéramos","ierais","ieran"] },
  impSubjSe: { ar: ["ase","ases","ase","ásemos","aseis","asen"], er: ["iese","ieses","iese","iésemos","ieseis","iesen"], ir: ["iese","ieses","iese","iésemos","ieseis","iesen"] }
};
const FUT_END  = ["é","ás","á","emos","éis","án"];       // added to the whole infinitive
const COND_END = ["ía","ías","ía","íamos","íais","ían"];  // added to the whole infinitive

const HABER = {
  present:   ["he","has","ha","hemos","habéis","han"],
  imperfect: ["había","habías","había","habíamos","habíais","habían"],
  future:    ["habré","habrás","habrá","habremos","habréis","habrán"],
  conditional:["habría","habrías","habría","habríamos","habríais","habrían"],
  presSubj:  ["haya","hayas","haya","hayamos","hayáis","hayan"],
  impSubjRa: ["hubiera","hubieras","hubiera","hubiéramos","hubierais","hubieran"],
  impSubjSe: ["hubiese","hubieses","hubiese","hubiésemos","hubieseis","hubiesen"]
};

// Conjugate using a given class's endings. `cls` can differ from the verb's
// real class: that is used to detect "used -ar endings on an -er verb" mistakes.
function participle(stem, cls) { return stem + (cls === "ar" ? "ado" : "ido"); }

function conjugate(verb, tense, p, cls = verb.cls) {
  const s = verb.stem, inf = s + cls;
  const pp = participle(s, cls);
  switch (tense) {
    case "present":     return [s + END.present[cls][p]];
    case "preterite":   return [s + END.preterite[cls][p]];
    case "imperfect":   return [s + END.imperfect[cls][p]];
    case "future":      return [inf + FUT_END[p]];
    case "conditional": return [inf + COND_END[p]];
    case "presPerf":    return [HABER.present[p] + " " + pp];
    case "pluperf":     return [HABER.imperfect[p] + " " + pp];
    case "futPerf":     return [HABER.future[p] + " " + pp];
    case "condPerf":    return [HABER.conditional[p] + " " + pp];
    case "presSubj":    return [s + END.presSubj[cls][p]];
    case "impSubj":     return [s + END.impSubjRa[cls][p], s + END.impSubjSe[cls][p]];
    case "presPerfSubj":return [HABER.presSubj[p] + " " + pp];
    case "pluperfSubj": return [HABER.impSubjRa[p] + " " + pp, HABER.impSubjSe[p] + " " + pp];
    case "impAff":
      if (p === 0) return [];
      if (p === 1) return [s + END.present[cls][2]];          // habla, come, vive
      if (p === 4) return [inf.slice(0, -1) + "d"];            // hablad, comed, vivid
      return [s + END.presSubj[cls][p]];                       // hable, hablemos, hablen
    case "impNeg":
      if (p === 0) return [];
      return ["no " + s + END.presSubj[cls][p]];               // no hables, no comáis…
  }
  return [];
}
