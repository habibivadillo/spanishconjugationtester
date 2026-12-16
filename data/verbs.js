"use strict";

/* =========================================================
   2. VERBS — fully regular in every tense (no stem changes,
   no spelling changes, regular past participles)
   ========================================================= */
const VERBS = [
  // -ar
  { inf: "hablar",    en: ["speak", "speaks", "spoke", "spoken"],          obj: ["Spanish", "español"] },
  { inf: "trabajar",  en: ["work", "works", "worked", "worked"],           obj: ["at the bank", "en el banco"] },
  { inf: "cocinar",   en: ["cook", "cooks", "cooked", "cooked"],           obj: ["dinner", "la cena"] },
  { inf: "estudiar",  en: ["study", "studies", "studied", "studied"],      obj: ["math", "matemáticas"] },
  { inf: "bailar",    en: ["dance", "dances", "danced", "danced"],         obj: ["salsa", "salsa"] },
  { inf: "cantar",    en: ["sing", "sings", "sang", "sung"],               obj: ["the song", "la canción"] },
  { inf: "comprar",   en: ["buy", "buys", "bought", "bought"],             obj: ["bread", "pan"] },
  { inf: "escuchar",  en: ["listen to", "listens to", "listened to", "listened to"], obj: ["the radio", "la radio"] },
  { inf: "lavar",     en: ["wash", "washes", "washed", "washed"],          obj: ["the car", "el coche"] },
  { inf: "caminar",   en: ["walk", "walks", "walked", "walked"],           obj: ["to school", "a la escuela"] },
  // -er
  { inf: "comer",     en: ["eat", "eats", "ate", "eaten"],                 obj: ["two hot dogs", "dos perritos calientes"] },
  { inf: "beber",     en: ["drink", "drinks", "drank", "drunk"],           obj: ["water", "agua"] },
  { inf: "aprender",  en: ["learn", "learns", "learned", "learned"],       obj: ["French", "francés"] },
  { inf: "vender",    en: ["sell", "sells", "sold", "sold"],               obj: ["the house", "la casa"] },
  { inf: "correr",    en: ["run", "runs", "ran", "run"],                   obj: ["in the park", "en el parque"] },
  { inf: "comprender",en: ["understand", "understands", "understood", "understood"], obj: ["the lesson", "la lección"] },
  { inf: "barrer",    en: ["sweep", "sweeps", "swept", "swept"],           obj: ["the floor", "el suelo"] },
  // -ir
  { inf: "vivir",     en: ["live", "lives", "lived", "lived"],             obj: ["in Madrid", "en Madrid"] },
  { inf: "recibir",   en: ["receive", "receives", "received", "received"], obj: ["the letter", "la carta"] },
  { inf: "compartir", en: ["share", "shares", "shared", "shared"],         obj: ["the pizza", "la pizza"] },
  { inf: "subir",     en: ["go up", "goes up", "went up", "gone up"],      obj: ["the stairs", "las escaleras"] },
  { inf: "asistir",   en: ["attend", "attends", "attended", "attended"],   obj: ["the class", "a la clase"] },
  { inf: "discutir",  en: ["discuss", "discusses", "discussed", "discussed"], obj: ["the plan", "el plan"] }
];
VERBS.forEach(v => { v.cls = v.inf.slice(-2); v.stem = v.inf.slice(0, -2); });

const CLASSES = ["ar", "er", "ir"];
