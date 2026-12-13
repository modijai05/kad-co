/* KAD & Co.: vanilla JS, no dependencies. */
(function () {
  "use strict";

  /* ============ Settings: edit these before launch ============ */
  var SETTINGS = {
    whatsapp: "919079394200",          // digits only, with country code, e.g. 919812345678
    email: "hello@kadandco.in",
    booking: "",                        // optional: a Calendly / Cal.com link; shows a "Book a call" button
    linkedin: "https://www.linkedin.com/in/devyanshu-khattar-205623221/",                       // your LinkedIn profile URL; shows LinkedIn links in the contact area and footer
    instagram: "",                      // full URL, e.g. https://instagram.com/kadstudio (leave empty to hide)
    city: "",                           // e.g. "Mumbai" (leave empty to show just India)
    message: "Hi Devyanshu, I found KAD & Co. and have a project in mind."
  };

  /* Brands shown in "Brands I've worked with". One line per client:
     { name: "Brand name", logo: "logos/brand.svg" }
     Put each logo file in the logos folder (SVG or transparent PNG, any colour: the site shows it in white).
     If logo is missing or the file is not found, the brand name is shown as text instead. */
  var CLIENTS = [
    { name: "Ather Energy", logo: "logos/ather.png" },
    { name: "The LaLiT", logo: "logos/lalit.png" },
    { name: "Spice Court", logo: "logos/spice-court.png" },
    { name: "Rajasthan International Centre", logo: "logos/ric.png" },
    { name: "XDC Network", logo: "logos/xdc.png" },
    { name: "UPCX", logo: "logos/upcx.svg" },
    { name: "BitMEX", logo: "logos/bitmex.png" },
    { name: "Integra", logo: "logos/integra.png" },
    { name: "ZEE The Perfect Fit", logo: "logos/zee.png" }
  ];

  /* Projects shown in the Work gallery. Replace the "soon" cards with real work:
     set video to the file path (e.g. "videos/name.mp4"), drop soon:true, and add desc.
     For a big video kept in Google Drive, set drive to its file id instead of video
     (the file must be shared as "Anyone with the link"); it plays in the viewer from Drive.
     ratio is the video shape: r = width / height (9:16 = 9/16, 16:9 = 16/9, 4:5 = 4/5, 1:1 = 1). */
  /* Projects live in js/projects.js. The home page shows the ones marked featured. */
  var PROJECTS = (window.KAD_PROJECTS || []).filter(function (p) { return p.featured; });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var cssRGB = function (name) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).split(",").map(function (n) { return parseFloat(n) / 255; });
    return v.length === 3 ? v : [0.5, 0.5, 0.5];
  };

  /* ============ Links ============ */
  var wa = "https://wa.me/" + SETTINGS.whatsapp + "?text=" + encodeURIComponent(SETTINGS.message);
  ["waLink", "waFoot", "waSticky"].forEach(function (id) { var el = document.getElementById(id); if (el) el.href = wa; });
  if (SETTINGS.booking) { var bk = $("#bookLink"); bk.href = SETTINGS.booking; bk.hidden = false; }
  $("#mailLink").href = "mailto:" + SETTINGS.email + "?subject=" + encodeURIComponent("KAD & Co. project");
  if (SETTINGS.linkedin) { ["liLink", "liBtn"].forEach(function (id) { var el = document.getElementById(id); el.href = SETTINGS.linkedin; el.hidden = false; }); }
  if (SETTINGS.instagram) { var ig = $("#igLink"); ig.href = SETTINGS.instagram; ig.hidden = false; }
  if (SETTINGS.city) $("#cityBit").textContent = ", " + SETTINGS.city + ", India";

  /* ============ Clients: right-to-left scrolling band ============ */
  (function () {
    var track = $("#clientsList");
    if (!CLIENTS.length) { $("#clients").hidden = true; return; }
    function add(c, hidden) {
      var li = document.createElement("li");
      if (hidden) li.setAttribute("aria-hidden", "true");
      var asText = function () { li.textContent = c.name; li.classList.add("is-text"); pace(); };
      if (c.logo) {
        var img = document.createElement("img");
        img.src = c.logo; img.alt = hidden ? "" : c.name; img.decoding = "async";
        img.addEventListener("error", asText, { once: true });
        img.addEventListener("load", pace, { once: true });
        if (c.badge) li.classList.add("is-badge");
        if (c.color) li.classList.add("is-color");
        if (c.square) li.classList.add("is-square");
           li.appendChild(img);
      } else { asText(); }
      track.appendChild(li);
    }
    CLIENTS.forEach(function (c) { add(c, false); });
    if (!reduced) CLIENTS.forEach(function (c) { add(c, true); }); // second copy makes the loop seamless
    function pace() { track.style.setProperty("--dur", Math.max(20, track.scrollWidth / 2 / 80).toFixed(1) + "s"); }
    pace();
    window.addEventListener("resize", pace);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(pace);
  })();

  /* ============ Work gallery ============ */
  var gallery = $("#gallery"), gtrack = $("#gtrack"), gPrev = $("#gPrev"), gNext = $("#gNext"), gCount = $("#gCount"), gFill = $("#gfill");
  var gCards = [], suppressClick = false;
  PROJECTS.forEach(function (p, i) {
    var art = document.createElement("article");
    art.className = "pcard reveal" + (p.soon ? " soon" : "");
    art.style.setProperty("--r", (4 / 5).toFixed(4)); /* every card the same shape; the viewer shows the real one */
    art.innerHTML =
      '<figure class="frame tilt pframe">' +
        '<div class="slate"><div><span class="slate-title"></span><span class="label slate-sub"></span></div></div>' +
        '<video muted loop playsinline preload="none"></video>' +
        '<span class="glare" aria-hidden="true"></span>' +
        '<span class="corner l"><i class="rec" aria-hidden="true"></i>Rec</span><span class="corner r"></span>' +
        '<figcaption class="burn"><span class="b1"></span><span class="b2"></span></figcaption>' +
      '</figure>' +
      '<div class="pmeta"><span class="label label-accent"></span><h3></h3><p class="label"></p><p class="pdesc"></p></div>';
    var frame = $(".pframe", art), vid = $("video", art);
    $(".slate-title", art).textContent = p.title;
    $(".slate-sub", art).textContent = p.soon ? "Coming soon" : p.type.split(" · ").pop();
    $(".corner.r", art).textContent = p.ratio;
    $(".b1", art).textContent = p.soon ? p.type : p.title;
    $(".b2", art).textContent = p.year || "";
    $(".pmeta .label-accent", art).textContent = String(i + 1).padStart(2, "0");
    $("h3", art).textContent = p.title;
    $("p.label", art).textContent = p.year ? p.type + " \u00b7 " + p.year : p.type;
    var d = $(".pdesc", art); if (p.desc) d.textContent = p.desc; else d.remove();
    if (p.drive) {
      vid.remove();
      var img = document.createElement("img");
      img.className = "pposter"; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.addEventListener("load", function () { frame.classList.add("has-video"); });
      if (p.poster || p.thumb !== false) {
        img.src = p.poster || "https://drive.google.com/thumbnail?id=" + encodeURIComponent(p.drive) + "&sz=w1200";
        frame.insertBefore(img, $(".glare", frame));
      } else if (p.logo) {
        var lg = document.createElement("img"); lg.className = "slate-logo"; lg.alt = ""; lg.src = p.logo;
        var sl = $(".slate > div", frame); sl.insertBefore(lg, sl.firstChild);
        frame.classList.add("branded");
      }
      var play = document.createElement("span"); play.className = "pplay"; play.setAttribute("aria-hidden", "true");
      frame.appendChild(play);
      frame.setAttribute("role", "button"); frame.setAttribute("tabindex", "0"); frame.setAttribute("data-cursor", "Play");
      frame.setAttribute("aria-label", "Watch " + p.title + ", " + p.type.split(" \u00b7 ").pop());
      var openD = function () { if (!suppressClick) openViewer("https://drive.google.com/file/d/" + encodeURIComponent(p.drive) + "/preview", p.title, p.r, true); };
      frame.addEventListener("click", openD);
      frame.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openD(); } });
    } else if (p.video) {
      frame.setAttribute("role", "button"); frame.setAttribute("tabindex", "0"); frame.setAttribute("data-cursor", "View");
      frame.setAttribute("aria-label", "Watch " + p.title);
      var open = function () { if (!suppressClick && frame.classList.contains("has-video")) openViewer(p.video, p.title, p.r); };
      frame.addEventListener("click", open);
      frame.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      vid.setAttribute("aria-label", p.title + " preview");
      if (p.poster) { vid.poster = p.poster; frame.classList.add("has-video"); }
      var loaded = false;
      var load = function () {
        if (loaded) return; loaded = true;
        vid.addEventListener("loadeddata", function () { frame.classList.add("has-video"); var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); }, { once: true });
        vid.preload = "auto";
        vid.src = p.video;
        vid.load();
      };
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { ob.disconnect(); load(); } }, { rootMargin: "300px" }).observe(art);
      } else { load(); }
    } else { vid.remove(); }
    gtrack.appendChild(art); gCards.push(art);
  });

  function padLeft() { return parseFloat(getComputedStyle(gtrack).paddingLeft) || 0; }
  function activeIndex() {
    var x = gallery.scrollLeft, best = 0, bd = Infinity;
    gCards.forEach(function (c, i) { var dd = Math.abs(c.offsetLeft - padLeft() - x); if (dd < bd) { bd = dd; best = i; } });
    return best;
  }
  function goTo(i) {
    i = clamp(i, 0, gCards.length - 1);
    gallery.scrollTo({ left: gCards[i].offsetLeft - padLeft(), behavior: reduced ? "auto" : "smooth" });
  }
  function updateGallery() {
    var i = activeIndex(), max = gallery.scrollWidth - gallery.clientWidth;
    var atEnd = gallery.scrollLeft >= max - 4;
    if (atEnd) i = gCards.length - 1;
    gCount.textContent = String(i + 1).padStart(2, "0") + " / " + String(gCards.length).padStart(2, "0");
    gFill.style.transform = "scaleX(" + (max > 0 ? clamp(gallery.scrollLeft / max, 0.04, 1) : 1).toFixed(3) + ")";
    gPrev.disabled = gallery.scrollLeft <= 4; gNext.disabled = atEnd;
  }
  gPrev.addEventListener("click", function () { goTo(activeIndex() - 1); });
  gNext.addEventListener("click", function () { goTo(activeIndex() + 1); });
  gallery.addEventListener("scroll", function () { requestAnimationFrame(updateGallery); }, { passive: true });
  gallery.addEventListener("keydown", function (e) {
    if (e.target !== gallery) return;
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(activeIndex() + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(activeIndex() - 1); }
  });
  window.addEventListener("resize", updateGallery);
  (function () { // mouse drag to scroll
    var down = false, sx = 0, sl = 0, moved = 0;
    gallery.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = 0; sx = e.clientX; sl = gallery.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) { gallery.classList.add("dragging"); gallery.scrollLeft = sl - dx; }
    });
    window.addEventListener("pointerup", function () {
      if (!down) return; down = false;
      if (moved > 6) { suppressClick = true; setTimeout(function () { suppressClick = false; }, 60); }
      gallery.classList.remove("dragging");
      if (moved > 6) goTo(activeIndex());
    });
  })();
  updateGallery();

  /* ============ Timecode ============ */
  function p2(n) { return String(n).padStart(2, "0"); }
  function tc(seconds) {
    var total = Math.floor(seconds * 25);
    var f = total % 25, s = Math.floor(total / 25) % 60, m = Math.floor(total / 1500) % 60, h = Math.floor(total / 90000);
    return p2(h) + ":" + p2(m) + ":" + p2(s) + ":" + p2(f);
  }
  var heroTc = $("#heroTc"), t0 = performance.now(), lastFrame = -1, tcRunning = false, tcSeen = new Map();
  function tcLoop(now) {
    if (!tcRunning) return;
    var f = Math.floor((now - t0) / 40);
    if (f !== lastFrame) { lastFrame = f; var s = tc(f / 25); heroTc.textContent = s; }
    requestAnimationFrame(tcLoop);
  }
  if (!reduced && "IntersectionObserver" in window) {
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { tcSeen.set(en.target, en.isIntersecting); });
      var any = false; tcSeen.forEach(function (v) { if (v) any = true; });
      if (any && !tcRunning) { tcRunning = true; requestAnimationFrame(tcLoop); } else if (!any) { tcRunning = false; }
    });
    tio.observe($("#top"));
  }

  /* ============ Split headings (word mask rise) ============ */
  $$("[data-split]").forEach(function (h) {
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute("aria-label", words.join(" "));
    h.textContent = "";
    words.forEach(function (w, i) {
      var outer = document.createElement("span"); outer.className = "sw"; outer.setAttribute("aria-hidden", "true");
      var inner = document.createElement("span"); inner.style.setProperty("--i", i); inner.textContent = w;
      outer.appendChild(inner); h.appendChild(outer);
      if (i < words.length - 1) h.appendChild(document.createTextNode(" "));
    });
  });

  /* ============ Reveal on scroll ============ */
  var revealTargets = $$(".reveal, [data-split]");
  if (reduced || !("IntersectionObserver" in window)) {
    revealTargets.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach(function (el) {
      if (el.classList.contains("svc-item")) el.style.setProperty("--d", Math.min(Array.prototype.indexOf.call(el.parentElement.children, el), 4) * 70);
      io.observe(el);
    });
  }

  /* ============ Statement: words brighten with scroll ============ */
  var st = $("#statement"), stWords = [], lastLit = -1;
  (function () {
    var words = st.textContent.trim().split(/\s+/);
    st.setAttribute("aria-label", words.join(" "));
    st.textContent = "";
    words.forEach(function (w, i) {
      var s = document.createElement("span"); s.className = "sr-word"; s.setAttribute("aria-hidden", "true"); s.textContent = w;
      st.appendChild(s); stWords.push(s);
      if (i < words.length - 1) st.appendChild(document.createTextNode(" "));
    });
  })();
  function updateStatement(vh) {
    var r = st.getBoundingClientRect();
    var p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3), 0, 1);
    var lit = reduced ? stWords.length : Math.round(p * stWords.length);
    if (lit === lastLit) return;
    lastLit = lit;
    stWords.forEach(function (w, i) { w.classList.toggle("lit", i < lit); });
  }

  /* ============ Scroll engine: one rAF handler for every scroll-linked effect ============ */
  var nav = $("#nav"), navTc = $("#navTc"), sticky = $("#waSticky");
  var processScene = $("#process"), pSteps = $$(".pk-step"), pFill = $("#pfill"), pCount = $("#pcount"), pIdx = -1;
  var parallaxEls = $$("[data-parallax]");
  var ticking = false;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function frame() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;

    nav.classList.toggle("scrolled", y > 24);
    sticky.classList.toggle("show", y > 480);
    var max = document.documentElement.scrollHeight - vh;
    var gp = max > 0 ? clamp(y / max, 0, 1) : 0;
    navTc.textContent = gp >= 0.995 ? "END" : "TC " + tc(gp * 90);

    updateStatement(vh);
    if (reduced) return;

    // Parallax drift (desktop only)
    if (vw > 1024) {
      parallaxEls.forEach(function (el) {
        var b = el.getBoundingClientRect();
        el.style.translate = "0 " + (((b.top + b.height / 2) - vh / 2) * parseFloat(el.dataset.parallax)).toFixed(1) + "px";
      });
    }

    // Process: pinned sequence
    if (vw >= 900) {
      var pr = processScene.getBoundingClientRect(), total = processScene.offsetHeight - vh;
      var pp = clamp(-pr.top / total, 0, 1);
      var idx = Math.min(pSteps.length - 1, Math.floor(pp * pSteps.length));
      pFill.style.transform = "scaleX(" + pp.toFixed(3) + ")";
      if (idx !== pIdx) {
        pIdx = idx;
        pSteps.forEach(function (s, i) { s.classList.toggle("active", i === idx); });
        pCount.textContent = p2(idx + 1) + " / " + p2(pSteps.length);
      }
    }
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame);
  frame();

  /* ============ Hero shader (WebGL, desktop only, pauses off-screen) ============ */
  (function () {
    var canvas = $("#gl");
    if (reduced || window.innerWidth < 900) return;
    var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    var vs = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
    var fs = [
      "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
      "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse; uniform vec3 uBase; uniform vec3 uBlue; uniform vec3 uAccent; uniform float uDim;",
      "float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
      "float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);",
      "  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }",
      "float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; } return v; }",
      "void main(){",
      "  vec2 uv = gl_FragCoord.xy / uRes;",
      "  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;",
      "  float t = uTime * 0.05;",
      "  vec2 m = (uMouse - 0.5) * 0.35;",
      "  vec2 q = vec2(fbm(p * 1.3 + vec2(0.0, t)), fbm(p * 1.3 + vec2(5.2, 1.3) - t));",
      "  vec2 r = vec2(fbm(p * 1.3 + 3.0 * q + vec2(1.7, 9.2) + t * 1.5 + m), fbm(p * 1.3 + 3.0 * q + vec2(8.3, 2.8) - t));",
      "  float f = fbm(p * 1.3 + 3.0 * r);",
      "  vec3 col = uBase;",
      "  col = mix(col, uBlue * 1.4, smoothstep(0.28, 0.85, f) * 0.95);",
      "  float silk = pow(abs(sin((f + r.x) * 9.0 + t * 6.0)), 18.0);",
      "  col += uAccent * silk * 0.24 * smoothstep(0.28, 0.75, f);",
      "  col = mix(col, uAccent * 0.55, smoothstep(0.55, 1.0, r.y * q.x * 1.8) * 0.4);",
      "  float vig = smoothstep(1.3, 0.2, length(uv - 0.5) * 1.25);",
      "  col *= mix(0.55, 1.0, vig);",
      "  col *= mix(0.22, 1.0, smoothstep(0.1, 0.85, uv.x));",
      "  col = mix(uBase, col, uDim);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"
    ].join("\n");

    function compile(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    }
    var v = compile(gl.VERTEX_SHADER, vs), f = compile(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return;
    var prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ["uRes", "uTime", "uMouse", "uBase", "uBlue", "uAccent", "uDim"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
    gl.uniform3fv(U.uBase, cssRGB("--bg-rgb")); gl.uniform3fv(U.uBlue, cssRGB("--blue-rgb")); gl.uniform3fv(U.uAccent, cssRGB("--accent-rgb"));

    var mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5, running = false, start = performance.now(), first = true;
    function size() {
      var scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
      canvas.width = Math.max(2, Math.floor(canvas.clientWidth * scale));
      canvas.height = Math.max(2, Math.floor(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
    }
    function render(now) {
      if (!running) return;
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      gl.uniform1f(U.uTime, (now - start) / 1000);
      gl.uniform2f(U.uMouse, mx, my);
      gl.uniform1f(U.uDim, 1 - 0.6 * clamp(window.scrollY / (window.innerHeight * 0.9), 0, 1));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (first) { first = false; canvas.classList.add("on"); }
      requestAnimationFrame(render);
    }
    size();
    window.addEventListener("resize", function () { if (window.innerWidth >= 900) size(); });
    window.addEventListener("pointermove", function (e) { tx = e.clientX / window.innerWidth; ty = 1 - e.clientY / window.innerHeight; }, { passive: true });
    running = true; requestAnimationFrame(render);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) running = false;
      else if (!running) { running = true; requestAnimationFrame(render); }
    });
  })();

  /* ============ Cursor follower (fine pointers only) ============ */
  if (finePointer && !reduced) {
    var cur = $("#cursor"), ring = $(".c-ring", cur), dot = $(".c-dot", cur);
    var cx = 0, cy = 0, rx = 0, ry = 0, active = false;
    window.addEventListener("pointermove", function (e) {
      cx = e.clientX; cy = e.clientY;
      if (!active) { active = true; rx = cx; ry = cy; cur.classList.add("on"); requestAnimationFrame(cursorLoop); }
      var t = e.target.closest ? e.target.closest("a, button, [data-cursor]") : null;
      var label = t && t.getAttribute("data-cursor");
      cur.classList.toggle("hover", !!t);
      cur.classList.toggle("label-on", !!label);
      if (label) ring.setAttribute("data-label", label);
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cur.classList.remove("on"); active = false; });
    function cursorLoop() {
      if (!active) return;
      rx += (cx - rx) * 0.2; ry += (cy - ry) * 0.2;
      ring.style.translate = rx.toFixed(1) + "px " + ry.toFixed(1) + "px";
      dot.style.translate = cx + "px " + cy + "px";
      requestAnimationFrame(cursorLoop);
    }
  }

  /* ============ Pointer spotlight (cards + service rows) ============ */
  if (finePointer && !reduced) {
    $$(".card, [data-spot]").forEach(function (el) {
      var raf = 0, x = 0, y = 0;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px"); });
      });
    });
  }

  /* ============ 3D tilt + glare on project frames ============ */
  if (finePointer && !reduced) {
    $$(".tilt").forEach(function (el) {
      var raf = 0, px = 0.5, py = 0.5;
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; py = (e.clientY - r.top) / r.height;
        if (!raf) raf = requestAnimationFrame(function () {
          raf = 0;
          el.style.transform = "perspective(1100px) rotateX(" + ((0.5 - py) * 9).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 9).toFixed(2) + "deg) scale(1.015)";
          el.style.setProperty("--gx", (px * 100).toFixed(1) + "%"); el.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
        });
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }

  /* ============ Magnetic buttons ============ */
  if (finePointer && !reduced) {
    $$(".magnet").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        b.style.transform = "translate(" + (dx * 8).toFixed(1) + "px," + (dy * 6).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ============ Film: full-bleed cinematic feature ============ */
  (function () {
    var sec = $("#film"); if (!sec) return;
    var all = window.KAD_PROJECTS || [];
    var p = all.filter(function (x) { return x.video && x.r > 1 && x.featured; })[0] || all.filter(function (x) { return x.video && x.r > 1; })[0];
    if (!p) { sec.remove(); return; }
    var v = $("#filmVideo"), tcEl = $("#filmTc"), running = false, t0 = 0;
    $("#filmName").textContent = p.title;
    if (p.poster) v.poster = p.poster;
    $("#filmPlay").addEventListener("click", function () { openViewer(p.video, p.title, p.r); });
    var pad = function (n) { return String(Math.floor(n)).padStart(2, "0"); };
    function tick() { if (!running) return; var s = (performance.now() - t0) / 1000; tcEl.textContent = pad(s / 3600) + ":" + pad(s / 60 % 60) + ":" + pad(s % 60) + ":" + pad(s * 25 % 25); requestAnimationFrame(tick); }
    function on() {
      sec.classList.add("in");
      if (!v.src) { v.preload = "auto"; v.src = p.video; }
      if (!reduced) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      if (!running) { running = true; t0 = t0 || performance.now(); requestAnimationFrame(tick); }
    }
    function off() { v.pause(); running = false; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? on() : off(); }, { threshold: 0.35 }).observe(sec);
    } else { on(); }
  })();

  /* ============ Hero reel: latest work playing on arrival ============ */
  (function () {
    var btn = $("#heroReel"), v = $("#heroReelVideo");
    var p = (window.KAD_PROJECTS || []).filter(function (x) { return x.video; })[0];
    if (!btn || !p) { if (btn) btn.remove(); return; }
    $(".hero-reel-title", btn).textContent = p.title + " \u00b7 " + p.type.split(" \u00b7 ").pop();
    btn.setAttribute("aria-label", "Watch " + p.title);
    v.addEventListener("loadeddata", function () { btn.classList.add("has-video"); if (!reduced) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } }, { once: true });
    v.src = p.video;
    if (reduced) v.removeAttribute("autoplay");
    btn.addEventListener("click", function () { openViewer(p.video, p.title, p.r); });
  })();

  /* ============ Viewer (native dialog) ============ */
  var viewer = $("#viewer"), viewerVideo = $("#viewerVideo"), viewerFrame = $("#viewerFrame"), lastFocus = null;
  function openViewer(src, title, ratio, embed) {
    if (!src || typeof viewer.showModal !== "function") return;
    viewer.style.setProperty("--vr", (ratio || 9 / 16).toFixed(4));
    lastFocus = document.activeElement;
    if (embed) {
      viewerVideo.hidden = true; viewerFrame.hidden = false;
      viewerFrame.title = title || "Video";
      viewerFrame.src = src;
      viewer.showModal();
      return;
    }
    viewerFrame.hidden = true; viewerVideo.hidden = false;
    viewerVideo.setAttribute("aria-label", title || "Video");
    viewerVideo.src = src;
    viewer.showModal();
    var p = viewerVideo.play(); if (p && p.catch) p.catch(function () {});
  }
  function closeViewer() { if (viewer.open) viewer.close(); }
  viewer.addEventListener("close", function () {
    viewerVideo.pause(); viewerVideo.removeAttribute("src"); viewerVideo.load();
    viewerFrame.removeAttribute("src");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  });
  viewer.addEventListener("click", function (e) { if (e.target === viewer) closeViewer(); });
  $("#viewerClose").addEventListener("click", closeViewer);

  /* ============ Copy email (small delight) ============ */
  var copyWrap = $(".copy"), copyBtn = $("#copyMail"), copyTimer = 0;
  copyBtn.addEventListener("click", function () {
    var done = function () { copyWrap.classList.add("done"); clearTimeout(copyTimer); copyTimer = setTimeout(function () { copyWrap.classList.remove("done"); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(SETTINGS.email).then(done, done);
    else done();
  });
})();
