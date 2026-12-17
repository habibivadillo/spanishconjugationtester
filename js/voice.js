"use strict";
// Mic button: answer by speaking Spanish (Web Speech API, works in Chrome and Edge, needs internet).
// Speech fills the answer box; Enter or the mic again checks it. Grading is unchanged.
{
  const el = id => document.getElementById(id);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const mic = el("micBtn"), note = el("voiceNote"), box = el("answer");
  let rec = null, listening = false, fromVoice = false;
  // Shown on the settings screen, so you can tell the newest files loaded.
  const v = el("appVersion"); if (v) v.textContent = "Version 2026-12-17c" + (SR ? " · voice and keyboard ready" : " · typing only in this browser");

  const say = (text, err) => { note.textContent = text; note.classList.toggle("err", !!err); };
  const clean = s => s.toLowerCase().replace(/^[\s¡¿"'.,;:!?]+|[\s"'.,;:!?]+$/g, "").replace(/\s+/g, " ");
  function setState(s) { mic.classList.remove("listening", "ready"); if (s) mic.classList.add(s); }

  if (!SR) {
    mic.classList.add("hidden");
    say("Voice answers work in Chrome or Edge. In this browser, type your answer.");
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
    if (touch) ERRORS["not-allowed"] = "The microphone is blocked. Allow it for this site in your browser's settings, then try again.";

    function start() {
      if (box.disabled) return;
      try {
        rec = new SR();
        rec.lang = "es-ES"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
        rec.onstart = () => { listening = true; setState("listening"); note.innerHTML = '<span class="bars"><i></i><i></i><i></i><i></i></span>'; note.append(touch ? "Listening… say the Spanish form. Tap the mic to stop." : "Listening… say the Spanish form. Enter stops, Esc cancels."); note.classList.remove("err"); };
        rec.onresult = e => {
          let text = "", final = false;
          for (const r of e.results) { text += r[0].transcript; if (r.isFinal) final = true; }
          box.value = clean(text); box.classList.toggle("interim", !final);
          if (final) {
            fromVoice = !!box.value;
            box.classList.remove("interim");
            if (fromVoice) say("Heard \"" + box.value + "\". " + (touch ? "Tap the green tick or Check to check it." : "Press Enter to check, or Esc to clear it."));
          }
        };
        rec.onerror = e => { listening = false; setState(""); box.classList.remove("interim"); if (e.error !== "aborted") say(ERRORS[e.error] || "Voice input stopped (" + e.error + "). Try again, or type your answer.", true); };
        rec.onend = () => { listening = false; box.classList.remove("interim"); setState(fromVoice && box.value && !box.disabled ? "ready" : ""); if (!fromVoice && note.textContent.startsWith("Listening")) say(touch ? "I didn't catch that. Tap the mic to try again." : "I didn't catch that. Press Enter to try again."); };
        fromVoice = false; box.value = "";
        rec.start();
      } catch (err) { setState(""); say("Couldn't start the microphone. Try again, or type your answer.", true); }
    }
    function stop() { try { rec && rec.stop(); } catch {} }
    function reset() { stop(); fromVoice = false; listening = false; setState(""); say(""); mic.disabled = false; }

    mic.addEventListener("click", () => {
      if (listening) return stop();
      if (fromVoice && box.value && !box.disabled) { reset(); return submitAnswer(false); }
      start();
    });
    box.addEventListener("input", () => { if (fromVoice) { fromVoice = false; setState(""); say(""); } });
    // Keyboard flow: Enter on an empty box opens the mic, Enter while listening stops it,
    // Enter on a filled box checks (handled in events.js), Esc clears the box.
    document.addEventListener("keydown", e => {
      if (e.target !== box || box.disabled) return;
      if (e.key === "Enter" && listening) { e.preventDefault(); e.stopImmediatePropagation(); stop(); return; }
      if (e.key === "Enter" && !box.value.trim()) { e.preventDefault(); e.stopImmediatePropagation(); start(); return; }
      if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); stop(); box.value = ""; fromVoice = false; setState(""); say("Cleared. Press Enter to speak again, or type."); }
    }, true);

    const r0 = renderQuestion, s0 = submitAnswer;
    renderQuestion = function () { reset(); r0(); };
    submitAnswer = function (skip) { stop(); s0(skip); if (box.disabled) { fromVoice = false; setState(""); mic.disabled = true; say(""); } };
  }
}
