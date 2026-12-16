# Spanish Conjugation Quiz

A simple HTML web app, opened straight from your files in the browser, that quizzes you on Spanish verb conjugations, scores your answers and shows what to practise next.

## Download and open

1. On GitHub, press **Code**, then **Download ZIP**.
2. Unzip it, keeping all the folders together.
3. Double-click `index.html` to open it in Chrome or Edge. It needs no server.
4. On the start screen, press **Choose save folder** to save your progress to a folder on your computer. When you reopen the quiz, press **Allow** once and your history loads. Without a folder, or in other browsers, progress is saved in the browser only.

## How to use

1. Choose the tenses and verb types (-ar, -er, -ir), then a quiz length and mode, and press **Start quiz**.
2. Each question shows an English sentence with the verb highlighted. Type the Spanish form of that verb (the subject pronoun is optional). Accent buttons are under the input. In Chrome or Edge you can press the mic button and say the answer in Spanish instead (it needs an internet connection); then press Enter or the green button to check it.

**Keyboard only:** Enter on an empty answer box opens the mic, Enter again (once your answer is in the box) checks it, and Enter after the feedback goes to the next question. Esc clears the box. Tab reaches every other button.
3. After each answer, dotted words in the Spanish sentence show their English meaning when you hover or tap them.
4. At the end you get a score, your weakest tenses, persons and verb types with the ending tables to review, the kinds of mistakes you made, and every question you missed.

It covers 15 tenses/moods × every person × -ar/-er/-ir (264 combinations). **Practise my weak spots** picks more questions from the combinations you get wrong.

## Folder layout

```
index.html            the page; loads the files below in order
css/style.css         all styles
data/persons.js       persons, English subjects, command addressees
data/verbs.js         the verb list (infinitive, English forms, example object)
data/tenses.js        tenses, sentence templates and study tips
data/vocabulary.js    Spanish words that get an English tooltip
js/conjugation.js     conjugation engine (endings, haber, compound tenses)
js/grading.js         answer checking and mistake types
js/storage.js         progress saved in the browser
js/quiz.js            building a quiz and the question screen
js/results.js         results and weak-spot report
js/setup.js           settings screen
js/events.js          buttons and keyboard
js/effects.js         animations, progress bar, streak, score ring
js/tooltips.js        adds the vocabulary tooltips
js/folder-save.js     saving progress to a folder you choose
js/voice.js           mic button for spoken answers
js/keyboard.js        keyboard-only flow and key hints
```

The scripts are plain `<script src>` files (no modules), so the page works when opened straight from your files. Keep their order in `index.html`: data and engine first, then the screens, then the add-ons. When you change a file, bump the `?v=` number on its tag in `index.html` so the browser loads the new copy instead of an old cached one.

## Version label

The bottom-right corner shows the version you have loaded. When you run the quiz with `python -m http.server` from this folder, it shows the short commit hash (for example `commit 1a2b3c4`), which should match `git log -1 --oneline` after a `git pull`. Opened straight from your files, it shows the fallback date version from `js/version.js`.
