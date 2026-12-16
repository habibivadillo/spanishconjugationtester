"use strict";

/* =========================================================
   1. PERSONS
   Index 0-5: yo, tú, él/ella/usted, nosotros, vosotros, ellos/ellas/ustedes
   ========================================================= */
const PERSON_NAMES = ["yo", "tú", "él/ella/usted", "nosotros", "vosotros", "ellos/ellas/ustedes"];

// English subject options for each person. `es` is the Spanish pronoun shown as a hint.
const SUBJECTS = [
  [{ s: "I", o: "me", third: false, es: "yo" }],
  [{ s: "you", o: "you", third: false, es: "tú" }],
  [{ s: "he", o: "him", third: true, es: "él" },
   { s: "she", o: "her", third: true, es: "ella" },
   { s: "you", o: "you", third: false, es: "usted" }],
  [{ s: "we", o: "us", third: false, es: "nosotros" }],
  [{ s: "you all", o: "you all", third: false, es: "vosotros" }],
  [{ s: "they", o: "them", third: false, es: "ellos" },
   { s: "they", o: "them", third: false, es: "ellas" },
   { s: "you all", o: "you all", third: false, es: "ustedes" }]
];

// Who you are speaking to for commands (no "yo" command exists).
const IMPERATIVE_ADDRESSEE = {
  1: { es: "tú", note: "talking to a friend" },
  2: { es: "usted", note: "talking to someone formally" },
  3: { es: "nosotros", note: "\"let's\"" },
  4: { es: "vosotros", note: "talking to a group of friends (Spain)" },
  5: { es: "ustedes", note: "talking to a group" }
};
