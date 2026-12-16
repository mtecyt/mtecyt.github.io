/* MTec Sensorio – öffentlicher Download-Zähler (downloads.html, sensorio.html).
   Zahlen: GitHub-Releases sensorio-v*, nur .zip-Dateien (assets[].download_count).
   Ergebnis ~1 h im localStorage; bei Fehler bleibt der Zähler unsichtbar. Keine Tokens. */
(function () {
  var els = document.querySelectorAll("[data-dl-count]");
  if (!els.length || !window.fetch) return;
  var KEY = "mtec-dl-sensorio", TTL = 3600 * 1000;
  var API = "https://api.github.com/repos/mtecyt/mtecyt.github.io/releases?per_page=100";
  var en = /^en\b/i.test(document.documentElement.lang || "");

  function fmt(n) {
    var num;
    try { num = n.toLocaleString(en ? "en-US" : "de-DE"); } catch (e) { num = String(n); }
    if (en) return num + (n === 1 ? " download" : " downloads");
    return num + (n === 1 ? " Download" : " Downloads");
  }
  function show(d) {
    Array.prototype.forEach.call(els, function (el) {
      var k = el.getAttribute("data-dl-count"), n = k === "total" ? d.total : d.versions[k];
      if (typeof n !== "number") return;
      el.textContent = (k === "total" ? (en ? "So far: " : "Bisher ") : "") + fmt(n);
      el.hidden = false;
    });
  }
  function compute(list) {
    var d = { total: 0, versions: {} };
    list.forEach(function (r) {
      var m = /^sensorio-v(.+)$/.exec(r.tag_name || "");
      if (!m) return;
      var c = 0;
      (r.assets || []).forEach(function (a) { if (/\.zip$/i.test(a.name || "")) c += a.download_count || 0; });
      d.versions[m[1]] = (d.versions[m[1]] || 0) + c;
      d.total += c;
    });
    return d;
  }
  try {
    var c = JSON.parse(localStorage.getItem(KEY) || "null");
    if (c && c.d && Date.now() - c.t < TTL) { show(c.d); return; }
  } catch (e) {}
  fetch(API, { headers: { Accept: "application/vnd.github+json" }, credentials: "omit" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      if (!Array.isArray(list)) return;
      var d = compute(list);
      try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {}
      show(d);
    })
    .catch(function () {});
})();
