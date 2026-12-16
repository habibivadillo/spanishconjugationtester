"use strict";

/* =========================================================
   4. TENSES: name, sentence templates, and study tips
   Each template returns { en: [before, verbPhrase, after], es: [before, after] }
   ========================================================= */
const cap = str => str.charAt(0).toUpperCase() + str.slice(1);
const have = sub => sub.third ? "has" : "have";

const TENSES = [
  { id: "present", name: "Present indicative", group: "Indicative",
    make: (v, sub) => ({ en: ["Every day, " + sub.s + " ", sub.third ? v.en[1] : v.en[0], " " + v.obj[0] + "."],
                         es: ["Todos los días, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "Habitual actions and facts now. Stem + ending." },
  { id: "preterite", name: "Preterite", group: "Indicative",
    make: (v, sub) => ({ en: ["Yesterday, " + sub.s + " ", v.en[2], " " + v.obj[0] + "."],
                         es: ["Ayer, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "Completed actions at a specific moment in the past (yesterday, last year). Watch the accents on yo (-é / -í) and él (-ó / -ió)." },
  { id: "imperfect", name: "Imperfect", group: "Indicative",
    make: (v, sub) => ({ en: ["Back then, " + sub.s + " ", "used to " + v.en[0], " " + v.obj[0] + "."],
                         es: ["En aquella época, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Used to\" / \"was …-ing\": habits and background in the past. -ar → -aba; -er/-ir → -ía. Only nosotros takes an accent in -ar (-ábamos)." },
  { id: "future", name: "Future", group: "Indicative",
    make: (v, sub) => ({ en: ["Tomorrow, " + sub.s + " ", "will " + v.en[0], " " + v.obj[0] + "."],
                         es: ["Mañana, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Will …\". Add the endings to the whole infinitive (hablar + é). Same endings for -ar, -er and -ir. Every form has an accent except nosotros." },
  { id: "conditional", name: "Conditional", group: "Indicative",
    make: (v, sub) => ({ en: ["With more time, " + sub.s + " ", "would " + v.en[0], " " + v.obj[0] + "."],
                         es: ["Con más tiempo, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Would …\". Whole infinitive + -ía endings (hablaría, comería, viviría). Same endings for all three types." },
  { id: "presPerf", name: "Present perfect", group: "Perfect (haber + participle)",
    make: (v, sub) => ({ en: ["This week, " + sub.s + " ", have(sub) + " " + v.en[3], " " + v.obj[0] + "."],
                         es: ["Esta semana, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Have/has …-ed\". Present of haber (he, has, ha, hemos, habéis, han) + participle (-ado / -ido)." },
  { id: "pluperf", name: "Pluperfect", group: "Perfect (haber + participle)",
    make: (v, sub) => ({ en: ["Before the party, " + sub.s + " ", "had " + v.en[3], " " + v.obj[0] + "."],
                         es: ["Antes de la fiesta, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Had …-ed\" (not after \"if\"). Imperfect of haber (había, habías…) + participle." },
  { id: "futPerf", name: "Future perfect", group: "Perfect (haber + participle)",
    make: (v, sub) => ({ en: ["By Friday, " + sub.s + " ", "will have " + v.en[3], " " + v.obj[0] + "."],
                         es: ["Para el viernes, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Will have …-ed\". Future of haber (habré, habrás…) + participle." },
  { id: "condPerf", name: "Conditional perfect", group: "Perfect (haber + participle)",
    make: (v, sub) => ({ en: ["If it hadn't rained, " + sub.s + " ", "would have " + v.en[3], " " + v.obj[0] + "."],
                         es: ["Si no hubiera llovido, " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Would have …-ed\". Conditional of haber (habría, habrías…) + participle." },
  { id: "presSubj", name: "Present subjunctive", group: "Subjunctive",
    make: (v, sub) => ({ en: ["Mom wants " + sub.o + " ", "to " + v.en[0], " " + v.obj[0] + "."],
                         es: ["Mamá quiere que " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "After wishes, requests, emotions (quiero que…). Swap the vowel: -ar verbs take -e endings, -er/-ir verbs take -a endings." },
  { id: "impSubj", name: "Imperfect subjunctive", group: "Subjunctive",
    make: (v, sub) => ({ en: ["Mom wanted " + sub.o + " ", "to " + v.en[0], " " + v.obj[0] + "."],
                         es: ["Mamá quería que " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "Same triggers as the present subjunctive, but in the past (quería que…). -ar → -ara (or -ase); -er/-ir → -iera (or -iese). Nosotros has an accent: habláramos, comiéramos." },
  { id: "presPerfSubj", name: "Present perfect subjunctive", group: "Subjunctive",
    make: (v, sub) => ({ en: ["Mom is glad that " + sub.s + " ", have(sub) + " " + v.en[3], " " + v.obj[0] + "."],
                         es: ["A mamá le alegra que " + sub.es + " ", " " + v.obj[1] + "."] }),
    tip: "\"Have …-ed\" after a subjunctive trigger (me alegra que…). Present subjunctive of haber (haya, hayas…) + participle." },
  { id: "pluperfSubj", name: "Pluperfect subjunctive", group: "Subjunctive",
    make: (v, sub) => ({ en: ["If " + sub.s + " ", "had " + v.en[3], " " + v.obj[0] + ", everything would have been different."],
                         es: ["Si " + sub.es + " ", " " + v.obj[1] + ", todo habría sido diferente."] }),
    tip: "\"If … had …-ed\" (unreal past). Hubiera / hubiese + participle. Pairs with the conditional perfect: Si hubiera comido, habría estado lleno." },
  { id: "impAff", name: "Affirmative command", group: "Imperative",
    make: (v, sub, p) => ({ en: ["", p === 3 ? "Let's " + v.en[0] : cap(v.en[0]), " " + v.obj[0] + "!"],
                            es: ["¡", " " + v.obj[1] + "!"] }),
    tip: "Tú = él form of the present (habla, come, vive). Vosotros = infinitive with -r → -d (hablad). Usted, nosotros, ustedes = present subjunctive (hable, hablemos, hablen)." },
  { id: "impNeg", name: "Negative command", group: "Imperative",
    make: (v, sub, p) => ({ en: ["", p === 3 ? "Let's not " + v.en[0] : "Don't " + v.en[0], " " + v.obj[0] + "!"],
                            es: ["¡", " " + v.obj[1] + "!"] }),
    tip: "No + present subjunctive for every person: no hables, no hable, no hablemos, no habléis, no hablen. Type the \"no\" too." }
];
const TENSE_BY_ID = Object.fromEntries(TENSES.map(t => [t.id, t]));
const isImperative = id => id === "impAff" || id === "impNeg";
const personsFor = id => isImperative(id) ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
