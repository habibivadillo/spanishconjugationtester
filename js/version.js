// Version label, fixed in the bottom-right corner.
// When the page is served from the cloned folder (python -m http.server),
// it reads .git to show the short commit hash, so after a git pull you can
// see the page is up to date. Otherwise it shows the fallback version.
(function () {
  const FALLBACK = "2026-12-17d";
  const tag = document.createElement("div");
  tag.id = "versionTag";
  tag.setAttribute("aria-hidden", "true");
  tag.textContent = "v " + FALLBACK;
  document.body.appendChild(tag);

  if (location.protocol !== "http:" && location.protocol !== "https:") return;
  const get = p => fetch(p, { cache: "no-store" }).then(r => r.ok ? r.text() : Promise.reject());
  get(".git/HEAD").then(head => {
    head = head.trim();
    if (!head.startsWith("ref:")) return head;
    const ref = head.slice(4).trim();
    return get(".git/" + ref).then(t => t.trim()).catch(() =>
      get(".git/packed-refs").then(t => {
        const line = t.split("\n").find(l => l.trim().endsWith(" " + ref));
        return line ? line.split(" ")[0] : Promise.reject();
      }));
  }).then(sha => {
    if (/^[0-9a-f]{7,40}$/.test(sha)) tag.textContent = "commit " + sha.slice(0, 7);
  }).catch(() => {});
})();
