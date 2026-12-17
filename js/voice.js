"use strict";
// Mic button: answer by speaking Spanish (Web Speech API, works in Chrome and Edge, needs internet).
// Speech fills the answer box; Enter or the mic again checks it. Grading is unchanged.
{
  const el = id => document.getElementById(id);
  const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // If the page closed itself while the mic was starting last time (seen on iPhones),
  // keep the mic off for this version and point to the keyboard's own dictation key.
  const CRASH_KEY = "spanishConjQuiz.voiceCrash.20261217d", START_KEY = "spanishConjQuiz.voiceStarting";
  const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } },
               set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
               del: k => { try { localStorage.removeItem(k); } catch {} } };
  const startedAt = +ls.get(START_KEY) || 0;
  if (startedAt && Date.now() - startedAt < 2 * 60 * 1000) ls.set(CRASH_KEY, String(Date.now()));
  ls.del(START_KEY);
  const crashed = Date.now() - (+ls.get(CRASH_KEY) || 0) < 24 * 60 * 60 * 1000; // try again the next day
  const SR = crashed ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
  const mic = el("micBtn"), note = el("voiceNote"), box = el("answer");
  let rec = null, listening = false, pending = false, fromVoice = false;
  // Shown on the settings screen, so you can tell the newest files loaded.
  const v = el("appVersion"); if (v) v.textContent = "Version 2026-12-17f" + (SR ? " · voice and keyboard ready" : " · typing only in this browser");

  const say = (text, err) => { note.textContent = text; note.classList.toggle("err", !!err); };
  const clean = s => s.toLowerCase().replace(/^[\s¡¿"'.,;:!?]+|[\s"'.,;:!?]+$/g, "").replace(/\s+/g, " ");
  function setState(s) { mic.classList.remove("listening", "ready"); if (s) mic.classList.add(s); }

  if (!SR) {
    mic.classList.add("hidden");
    const msg = crashed
      ? "Voice answers stopped working in this browser, so the mic is off. Tap the mic key on your phone's keyboard to dictate your answer instead."
      : iOS ? "To answer by voice, tap the mic key on your keyboard and say the Spanish form."
      : "Voice answers work in Chrome or Edge. In this browser, type your answer.";
    say(msg);
    // Show the tip again on each new question.
    const r0 = renderQuestion; renderQuestion = function () { r0(); say(msg); };
  } else {
    const ERRORS = {
      "not-allowed": "The microphone is blocked. Allow it for this page from the icon in Chrome's address bar, then try again.",
      "service-not-allowed": "Speech recognition isn't allowed here. Allow the microphone for this page, then try again.",
      "network": "Speech recognition needs an internet connection. Check you're online, or type your answer.",
      "audio-capture": "No microphone was found. Plug one in, or type your answer.",
      "no-speech": "I didn't hear anything. Press Enter to try again.",
      "language-not-supported": "Spanish speech recognition isn't available in this browser."
    };

    // On a phone there is no Enter or Esc key, so the hints talk about tapping.
    const touch = matchMedia("(pointer: coarse)").matches;
    if (touch) {
      ERRORS["not-allowed"] = "The microphone is blocked. Allow it for this site in your browser's settings, then try again.";
      ERRORS["no-speech"] = "I didn't hear anything. Tap the mic to try again.";
      ERRORS["audio-capture"] = "The microphone isn't available right now. Try again, or type your answer.";
    }
    if (iOS) ERRORS["service-not-allowed"] = "Speech recognition is off on this iPhone. Turn on Dictation in Settings › General › Keyboard, or type your answer.";
    let watchdog = null;
    const clearWatch = () => { clearTimeout(watchdog); watchdog = null; };
    const done = () => { clearWatch(); ls.del(START_KEY); };

    // One recogniser is made on the first tap and reused. iPhones misbehave when a new one is made each time.
    function make() {
      const r = new SR();
      r.lang = "es-ES"; r.continuous = false; r.maxAlternatives = 1;
      r.interimResults = !iOS; // live partial text is unreliable on iPhones
      r.onstart = () => {
        listening = true; pending = false; setState("listening");
        note.innerHTML = '<span class="bars"><i></i><i></i><i></i><i></i></span>';
        note.append(touch ? "Listening… say the Spanish form. Tap the mic to stop." : "Listening… say the Spanish form. Enter stops, Esc cancels.");
        note.classList.remove("err");
        // Never leave the mic hanging: stop after 12 seconds.
        clearWatch(); watchdog = setTimeout(() => { try { r.abort(); } catch {} }, 12000);
      };
      r.onresult = e => {
        try {
          let text = "", final = false;
          for (let k = 0; k < e.results.length; k++) { text += e.results[k][0].transcript; if (e.results[k].isFinal) final = true; }
          if (box.disabled) return;
          box.value = clean(text); box.classList.toggle("interim", !final);
          if (final) {
            fromVoice = !!box.value;
            box.classList.remove("interim");
            if (fromVoice) say("Heard \"" + box.value + "\". " + (touch ? "Tap the green tick or Check to check it." : "Press Enter to check, or Esc to clear it."));
          }
        } catch (err) { say("Couldn't read what you said. Try again, or type your answer.", true); }
      };
      r.onerror = e => { done(); listening = pending = false; setState(""); box.classList.remove("interim"); if (e.error !== "aborted") say(ERRORS[e.error] || "Voice input stopped (" + e.error + "). Try again, or type your answer.", true); };
      r.onend = () => { done(); listening = pending = false; box.classList.remove("interim"); setState(fromVoice && box.value && !box.disabled ? "ready" : ""); if (!fromVoice && note.textContent.startsWith("Listening")) say(touch ? "I didn't catch that. Tap the mic to try again." : "I didn't catch that. Press Enter to try again."); };
      return r;
    }

    function start() {
      if (box.disabled || listening || pending) return;
      try {
        if (!rec) rec = make();
        fromVoice = false; box.value = "";
        ls.set(START_KEY, String(Date.now())); // cleared when the mic ends or fails
        // If the mic never starts (for example the permission prompt was dismissed), give up quietly.
        clearWatch(); watchdog = setTimeout(() => { if (pending) { pending = false; done(); setState(""); say("The microphone didn't start. Tap the mic to try again, or type your answer.", true); try { rec.abort(); } catch {} } }, 20000);
        pending = true; say(touch ? "Starting the microphone… if your phone asks, tap Allow." : "Starting the microphone…");
        rec.start();
      } catch (err) { pending = false; done(); setState(""); say("Couldn't start the microphone. Try again, or type your answer.", true); }
    }
    function stop() {
      clearWatch();
      try { if (rec && listening) rec.stop(); else if (rec && pending) { pending = false; rec.abort(); done(); } } catch {}
    }
    function reset() { stop(); fromVoice = false; listening = false; setState(""); say(""); mic.disabled = false; }

    mic.addEventListener("click", () => {
      if (listening) return stop();
      if (pending) return;
      if (fromVoice && box.value && !box.disabled) { reset(); return submitAnswer(false); }
      start();
    });
    box.addEventListener("input", () => { if (fromVoice) { fromVoice = false; setState(""); say(""); } });
    // Keyboard flow: Enter on an empty box opens the mic, Enter while listening stops it,
    // Enter on a filled box checks (handled in events.js), Esc clears the box.
    document.addEventListener("keydown", e => {
      if (e.target !== box || box.disabled) return;
      if (e.key === "Enter" && listening) { e.preventDefault(); e.stopImmediatePropagation(); stop(); return; }
      if (e.key === "Enter" && pending) { e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (e.key === "Enter" && !box.value.trim()) { e.preventDefault(); e.stopImmediatePropagation(); start(); return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); stop(); box.value = ""; fromVoice = false; setState(""); say("Cleared. Press Enter to speak again, or type."); }
    }, true);

    // Leaving the page on purpose is not a crash.
    addEventListener("pagehide", () => { stop(); ls.del(START_KEY); });

    const r0 = renderQuestion, s0 = submitAnswer;
    renderQuestion = function () { reset(); r0(); };
    submitAnswer = function (skip) { stop(); s0(skip); if (box.disabled) { fromVoice = false; setState(""); mic.disabled = true; say(""); } };
  }
}
