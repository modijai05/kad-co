/* KAD & Co. gallery page: every project from js/projects.js in a grid. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var PROJECTS = window.KAD_PROJECTS || [];
  var grid = $("#galGrid"), filters = $("#galFilters");

  function thumb(id) { return "https://drive.google.com/thumbnail?id=" + encodeURIComponent(id) + "&sz=w1200"; }

  /* Previews play muted on their own while on screen, and on hover */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var autoVids = [];
  function start(v, src) {
    if (!v.getAttribute("src")) { v.preload = "auto"; v.src = src; }
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
  }

  PROJECTS.forEach(function (p, i) {
    var li = document.createElement("li");
    li.className = "gcard";
    li.dataset.brand = p.title;
    li.innerHTML =
      '<button class="frame gframe" type="button">' +
        '<span class="slate"><span><span class="slate-title"></span><span class="label slate-sub"></span></span></span>' +
        '<span class="pplay" aria-hidden="true"></span>' +
        '<span class="corner r"></span>' +
      '</button>' +
      '<div class="gmeta"><span class="label label-accent"></span><h2></h2><p class="label"></p></div>';
    var btn = $(".gframe", li);
    btn.setAttribute("aria-label", "Watch " + p.title + ", " + p.type.split(" · ").pop());
    $(".slate-title", li).textContent = p.title;
    if (p.logo && !p.poster && p.thumb === false) {
      var lg = document.createElement("img"); lg.className = "slate-logo"; lg.alt = ""; lg.src = p.logo;
      var sl = $(".slate > span", li); sl.insertBefore(lg, sl.firstChild);
      btn.classList.add("branded");
    }
    $(".slate-sub", li).textContent = p.type.split(" · ").pop();
    $(".corner.r", li).textContent = p.ratio || "";
    $(".gmeta .label-accent", li).textContent = String(i + 1).padStart(2, "0");
    $("h2", li).textContent = p.title;
    $(".gmeta p.label", li).textContent = p.year ? p.type + " · " + p.year : p.type;
    if (p.desc) { var d = document.createElement("p"); d.className = "gdesc"; d.textContent = p.desc; $(".gmeta", li).appendChild(d); }

    if (p.video) {
      var v = document.createElement("video");
      v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "none";
      v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true");
      v.addEventListener("loadeddata", function () { btn.classList.add("has-video"); });
      if (p.poster) { v.poster = p.poster; btn.classList.add("has-video"); }
      btn.insertBefore(v, $(".pplay", btn));
      btn.classList.add("live");
      autoVids.push({ v: v, src: p.video, el: btn });
      btn.addEventListener("mouseenter", function () { start(v, p.video); });
    } else if (p.poster || (p.drive && p.thumb !== false)) {
      var img = document.createElement("img");
      img.className = "pposter"; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.addEventListener("load", function () { btn.classList.add("has-video"); });
      img.src = p.poster || thumb(p.drive);
      btn.insertBefore(img, $(".pplay", btn));
    }
    btn.addEventListener("click", function () {
      if (p.drive) openViewer("https://drive.google.com/file/d/" + encodeURIComponent(p.drive) + "/preview", p.title, p.r, true);
      else openViewer(p.video, p.title, p.r, false);
    });
    grid.appendChild(li);
  });

  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        var it = autoVids.filter(function (a) { return a.el === x.target; })[0]; if (!it) return;
        if (x.isIntersecting) start(it.v, it.src); else it.v.pause();
      });
    }, { threshold: 0.35 });
    autoVids.forEach(function (a) { io.observe(a.el); });
  }

  /* Brand filter */
  var brands = ["All"];
  PROJECTS.forEach(function (p) { if (brands.indexOf(p.title) < 0) brands.push(p.title); });
  brands.forEach(function (b, i) {
    var f = document.createElement("button");
    f.type = "button"; f.className = "chip"; f.textContent = b;
    f.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    f.addEventListener("click", function () {
      Array.prototype.forEach.call(filters.children, function (c) { c.setAttribute("aria-pressed", c === f ? "true" : "false"); });
      Array.prototype.forEach.call(grid.children, function (li) { li.hidden = !(b === "All" || li.dataset.brand === b); });
    });
    filters.appendChild(f);
  });

  /* Viewer */
  var viewer = $("#viewer"), viewerVideo = $("#viewerVideo"), viewerFrame = $("#viewerFrame"), lastFocus = null;
  function openViewer(src, title, ratio, embed) {
    if (!src || typeof viewer.showModal !== "function") return;
    viewer.style.setProperty("--vr", (ratio || 9 / 16).toFixed(4));
    lastFocus = document.activeElement;
    viewerVideo.hidden = !!embed; viewerFrame.hidden = !embed;
    if (embed) { viewerFrame.title = title || "Video"; viewerFrame.src = src; viewer.showModal(); return; }
    viewerVideo.setAttribute("aria-label", title || "Video");
    viewerVideo.src = src;
    viewer.showModal();
    var pr = viewerVideo.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  viewer.addEventListener("close", function () {
    viewerVideo.pause(); viewerVideo.removeAttribute("src"); viewerVideo.load();
    viewerFrame.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
  $("#viewerClose").addEventListener("click", function () { viewer.close(); });
})();
