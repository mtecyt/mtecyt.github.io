/* GPU Tycoon – Entwicklung: Lightbox für alle Galerien auf der Seite
   (eigene Datei, damit assets/app.js unangetastet bleibt).
   Pro Galerie blättern, Esc schließt, ←/→ blättert, Klick daneben schließt. */
(function () {
  var lb = document.getElementById("lightbox");
  if (!lb || typeof lb.showModal !== "function") return;
  var galleries = document.querySelectorAll(".gallery");
  if (!galleries.length) return;
  var img = lb.querySelector("img"), cap = lb.querySelector("figcaption");
  var pos = 0, opener = null, shots = [];
  function show(i) {
    if (!shots.length) return;
    pos = (i + shots.length) % shots.length;
    var s = shots[pos];
    img.src = s.getAttribute("data-full");
    var thumb = s.querySelector("img");
    img.alt = thumb ? thumb.alt : "";
    var label = s.getAttribute("data-caption") || "";
    cap.textContent = label ? label + " (" + (pos + 1) + "/" + shots.length + ")" : (pos + 1) + "/" + shots.length;
  }
  Array.prototype.forEach.call(galleries, function (gal) {
    var list = Array.prototype.slice.call(gal.querySelectorAll(".shot"));
    list.forEach(function (s, i) {
      s.addEventListener("click", function () {
        opener = s;
        shots = list;
        show(i);
        lb.showModal();
      });
    });
  });
  var closeBtn = lb.querySelector(".lb-close");
  var prevBtn = lb.querySelector(".lb-prev");
  var nextBtn = lb.querySelector(".lb-next");
  if (closeBtn) closeBtn.addEventListener("click", function () { lb.close(); });
  if (prevBtn) prevBtn.addEventListener("click", function (e) { e.stopPropagation(); show(pos - 1); });
  if (nextBtn) nextBtn.addEventListener("click", function (e) { e.stopPropagation(); show(pos + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") show(pos - 1);
    else if (e.key === "ArrowRight") show(pos + 1);
  });
  lb.addEventListener("close", function () { if (opener) opener.focus(); });
})();
