"use strict";
// Manually save your progress as a file (on a phone, to the Files app) and load it back later.
// Shown where a save folder isn't possible: phones, Safari and Firefox.
{
  const el = id => document.getElementById(id);
  const phone = matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0;
  if (phone || !("showDirectoryPicker" in window)) el("backupBox").classList.remove("hidden");

  const today = () => new Date().toISOString().slice(0, 10);
  const plural = (n, one, many) => n + " " + (n === 1 ? one : many);
  const count = data => Object.values(data.stats || {}).reduce((a, s) => a + (s.n || 0), 0);

  el("exportBtn").addEventListener("click", async () => {
    const data = { app: "spanish-conjugation-quiz", saved: new Date().toISOString(), stats: store.stats, quizzes: store.quizzes };
    const name = "spanish-quiz-progress-" + today() + ".json", text = JSON.stringify(data, null, 2);
    // On a phone the share sheet offers Save to Files; elsewhere the file downloads.
    try {
      const file = new File([text], name, { type: "application/json" });
      if (phone && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  el("importBtn").addEventListener("click", () => { el("importFile").value = ""; el("importFile").click(); });
  el("importFile").addEventListener("change", async () => {
    const f = el("importFile").files[0]; if (!f) return;
    let data;
    try { data = JSON.parse(await f.text()); } catch { data = null; }
    const ok = data && typeof data.stats === "object" && data.stats && !Array.isArray(data.stats) && Array.isArray(data.quizzes) &&
      Object.values(data.stats).every(s => s && typeof s.n === "number" && typeof s.s === "number");
    if (!ok) { askDialog("That file isn't a progress file from this quiz. Pick a file whose name starts with spanish-quiz-progress.", null, true); return; }
    const when = data.saved ? " from " + new Date(data.saved).toLocaleDateString() : "";
    askDialog("Load the progress saved" + when + "? It has " + plural(data.quizzes.length, "quiz", "quizzes") + " and " + plural(count(data), "answer", "answers") + ", and it replaces the progress on this device.", () => {
      store = { stats: data.stats, quizzes: data.quizzes };
      saveStore(); renderSetupStats();
      askDialog("Your progress is back.", null, true);
    });
  });
}
