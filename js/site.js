/* KAD & Co. site helpers, shared by index.html and gallery.html. */
(function () {
  "use strict";
  var P = window.KAD_PROJECTS || [];
  var KC = window.KC = {};
  KC.whatsapp = "https://wa.me/919079394200?text=" + encodeURIComponent("Hi Devyanshu, I found KAD & Co. and have a project in mind.");
  KC.email = "hello@kadandco.in";
  KC.projects = P;
  KC.featured = P.filter(function (p) { return p.featured; });
  KC.showcase = KC.featured.concat(P.filter(function (p) { return p.title === "Integra" || p.title === "XDC Network"; }));
  KC.clients = [
    { name: "Ather Energy", logo: "logos/ather.png" }, { name: "The LaLiT", logo: "logos/lalit.png" },
    { name: "Spice Court", logo: "logos/spice-court.png" }, { name: "Rajasthan International Centre", logo: "logos/ric.png" },
    { name: "XDC Network", logo: "logos/xdc.png" }, { name: "UPCX", logo: "logos/upcx.svg" },
    { name: "BitMEX", logo: "logos/bitmex.png" }, { name: "Integra", logo: "logos/integra.png" },
    { name: "ZEE The Perfect Fit", logo: "logos/zee.png" }
  ];
  KC.short = function (p) { return p.type.split(" · ").slice(-1)[0]; };
  KC.kind = function (p) { return p.type.split(" · ")[0]; };
  KC.poster = function (p, w) {
    if (p.poster) return p.poster;
    if (p.video) return p.video.replace(/^videos\//, "posters/").replace(/-energy\.mp4$/, ".jpg").replace(/\.mp4$/, ".jpg");
    if (p.drive) return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(p.drive) + "&sz=w" + (w || 1400);
    return "";
  };
  KC.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* Fullscreen viewer, built on demand */
  var dlg;
  function build() {
    dlg = document.createElement("dialog");
    dlg.className = "kc-viewer";
    dlg.innerHTML = '<button type="button" class="kc-close">Close</button><div class="kc-frame"></div>';
    document.body.appendChild(dlg);
    var st = document.createElement("style");
    st.textContent = ".kc-viewer{border:0;padding:0;background:transparent;max-width:96vw;max-height:96vh;overflow:visible}" +
      ".kc-viewer::backdrop{background:rgba(0,0,0,.9)}" +
      ".kc-frame{width:min(92vw,calc(84vh*var(--vr,1.7778)));aspect-ratio:var(--vr,1.7778);background:#000;position:relative}" +
      ".kc-frame video,.kc-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:contain}" +
      ".kc-close{position:absolute;top:-46px;right:0;height:36px;padding:0 16px;border-radius:999px;border:1px solid rgba(244,242,238,.3);background:transparent;color:#F4F2EE;font:500 12px/1 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}";
    document.head.appendChild(st);
    dlg.querySelector(".kc-close").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () { dlg.querySelector(".kc-frame").innerHTML = ""; });
  }
  KC.open = function (p) {
    if (!dlg) build();
    var f = dlg.querySelector(".kc-frame");
    f.style.setProperty("--vr", (p.r || 16 / 9).toFixed(4));
    if (p.drive) f.innerHTML = '<iframe allow="autoplay; fullscreen" allowfullscreen title="' + KC.esc(p.title) + '" src="https://drive.google.com/file/d/' + encodeURIComponent(p.drive) + '/preview"></iframe>';
    else { f.innerHTML = '<video controls playsinline autoplay></video>'; f.firstChild.src = p.video; }
    dlg.showModal();
  };
  KC.bind = function (el, p) {
    el.addEventListener("click", function (e) { e.preventDefault(); KC.open(p); });
  };
  /* A cinematic "scene" card for a project */
  KC.scene = function (p, i) {
    var a = document.createElement("a"); a.className = "scene rv"; a.href = "#"; a.dataset.brand = p.title;
    a.setAttribute("aria-label", "Play " + p.title + ", " + KC.short(p));
    a.innerHTML = '<div class="frame"><div class="slate">' + KC.esc(p.title) + '</div><img alt="" loading="lazy">' +
      '<div class="tc mono"><span class="gold">Scene ' + String(i + 1).padStart(2, "0") + '</span><span>' + KC.esc(p.ratio || "") + '</span></div>' +
      '<div class="lower"><h3>' + KC.esc(p.title) + '</h3><span class="play mono"><i></i><span>Play film</span></span></div></div>' +
      '<div class="cap"><span class="mono gold">' + KC.esc(p.type) + '</span>' + (p.desc ? '<p>' + KC.esc(p.desc) + '</p>' : '') + '</div>';
    var img = a.querySelector("img"); img.onerror = function () { img.remove(); }; img.src = KC.poster(p, 1800);
    KC.bind(a, p);
    return a;
  };
  KC.chrome = function () {
    var top = document.querySelector(".top"), wa = document.querySelector(".sticky-wa");
    document.querySelectorAll("[data-wa]").forEach(function (el) { el.href = KC.whatsapp; });
    document.querySelectorAll("[data-mail]").forEach(function (el) { el.href = "mailto:" + KC.email + "?subject=" + encodeURIComponent("KAD & Co. project"); });
    var onScroll = function () { var y = window.scrollY; if (top) top.classList.toggle("solid", y > 40); if (wa) wa.classList.toggle("show", y > 600); };
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    var cp = document.querySelector("[data-copy]");
    if (cp) cp.addEventListener("click", function () {
      var done = function () { cp.parentNode.classList.add("done"); setTimeout(function () { cp.parentNode.classList.remove("done"); }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(KC.email).then(done, done); else done();
    });
  };
  /* Simple reveal on scroll */
  KC.reveal = function (sel) {
    var els = document.querySelectorAll(sel);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (e) { io.observe(e); });
  };
})();
