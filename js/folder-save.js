"use strict";

{
  // Save progress to a file in a folder the learner picks (File System Access API).
  // Browser storage stays as the fallback.
  const FILE = "spanish-quiz-progress.json", DB = "spanishConjQuizFolder", el = id => document.getElementById(id);
  const supported = "showDirectoryPicker" in window;
  const phone = matchMedia("(pointer: coarse)").matches && navigator.maxTouchPoints > 0;
  let dir = null, timer = null;

  function idb(mode, fn) {
    return new Promise((res, rej) => {
      let r; try { r = indexedDB.open(DB, 1); } catch (e) { return rej(e); }
      r.onupgradeneeded = () => r.result.createObjectStore("h");
      r.onerror = () => rej(r.error);
      r.onsuccess = () => { const tx = r.result.transaction("h", mode), q = fn(tx.objectStore("h")); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); };
    });
  }
  const saveHandle = hd => idb("readwrite", s => s.put(hd, "dir")).catch(() => {});
  const loadHandle = () => idb("readonly", s => s.get("dir")).catch(() => null);

  function status(text, state, btn) {
    // Once a folder is saving, fold the how-to away; otherwise keep it open.
    if (el("saveHelp")) el("saveHelp").open = state !== "on";
    el("saveStatus").textContent = text;
    el("saveBox").className = "savebox" + (state ? " " + state : "");
    if (btn === null) el("folderBtn").classList.add("hidden");
    else { el("folderBtn").classList.remove("hidden"); el("folderBtn").textContent = btn || "Choose save folder"; }
  }

  async function writeFile() {
    if (!dir) return;
    try {
      const fh = await dir.getFileHandle(FILE, { create: true }), w = await fh.createWritable();
      await w.write(JSON.stringify(store, null, 2)); await w.close();
      status("Saving to the folder \"" + dir.name + "\" (" + FILE + "). Last saved " + new Date().toLocaleTimeString() + ".", "on", "Change folder");
    } catch (e) { status("Couldn't write to the folder \"" + dir.name + "\". Progress is still saved in this browser.", "wait", "Choose save folder"); }
  }

  async function useFolder(hd) {
    dir = hd; await saveHandle(hd);
    try {
      const fh = await hd.getFileHandle(FILE);
      const data = JSON.parse(await (await fh.getFile()).text());
      if (data && data.stats && data.quizzes) { store = data; try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch {} }
    } catch { /* no file yet: start it from what this browser has */ }
    renderSetupStats();
    await writeFile();
  }

  const base = saveStore;
  saveStore = function () { base(); if (dir) { clearTimeout(timer); timer = setTimeout(writeFile, 300); } };

  el("folderBtn").addEventListener("click", async () => {
    if (!supported || phone) return;
    try {
      const pending = !dir && (await loadHandle());
      if (pending && el("folderBtn").textContent.startsWith("Allow")) {
        if ((await pending.requestPermission({ mode: "readwrite" })) === "granted") return useFolder(pending);
      }
      const hd = await window.showDirectoryPicker({ id: "spanish-quiz", mode: "readwrite" });
      await useFolder(hd);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      status("Folder saving isn't allowed here. Download the quiz file and open it in Chrome or Edge to save to a folder. Progress is saved in this browser for now.", "wait", null);
    }
  });

  (async () => {
    if (phone) {
      // Phones can't save to a folder, so say so plainly instead of showing a button that can't work.
      const sum = document.querySelector("#saveHelp summary");
      if (sum) sum.textContent = "Saving on a phone";
      el("saveHelp").open = false;
      el("saveHelpSteps").innerHTML = "<p>Phones can't save to a folder, so your progress is kept in this browser on this phone.</p>" +
        "<p>It can be erased if you clear your browser's website data. On an iPhone, in Safari or Chrome, it may also be cleared if you don't open the quiz for about a week. " +
        "Adding the quiz to your <b>Home Screen</b> helps keep it: tap <b>Share</b>, then <b>Add to Home Screen</b>.</p>" +
        "<p>To keep a copy that can't be cleared, you can <a href=\"save-guide.html\" class=\"review-link\">manually save your progress</a> to a file in your phone's Files app with the buttons below.</p>" +
        "<p class=\"muted\">To keep a copy in a folder, open the quiz in <b>Chrome</b> or <b>Edge</b> on a computer.</p>";
      return status("On a phone, your progress is saved in this browser.", "", null);
    }
    if (!supported) {
      el("saveHelpSteps").innerHTML = "<p>This browser can't save to a folder, so your progress is kept in this browser only. If you clear your browsing data, it's gone.</p>" +
        "<p>To keep your progress in a folder on your computer, open the quiz in <b>Chrome</b> or <b>Edge</b>. This box will then show you how to pick the folder, step by step.</p>";
      return status("This browser can't save to a folder, so progress is saved in this browser only. Use Chrome or Edge for folder saving.", "", null);
    }
    const hd = await loadHandle();
    if (!hd) return;
    try {
      const perm = await hd.queryPermission({ mode: "readwrite" });
      if (perm === "granted") return useFolder(hd);
      status("Your save folder is \"" + hd.name + "\". Allow it once to load your history.", "wait", "Allow \"" + hd.name + "\"");
    } catch { status("Progress is saved in this browser only.", "", "Choose save folder"); }
  })();
}
