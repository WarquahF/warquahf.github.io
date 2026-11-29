/* Constructor swarm: the page starts blank, then arrows fly in and build it
   from scratch - the hero scene is painted on, text is written left to right,
   pictures are placed tile by tile, blocks rise from the baseline. Scrolling
   continues the build. Progressive enhancement: without JS or under reduced
   motion nothing is ever hidden (the html.swarming guard self-clears after
   4.5s if this file fails to load). */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__swarmOK = true;
  try { clearTimeout(window.__swarmT); } catch (e) {}

  var docEl = document.documentElement;
  var cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60';
  document.body.appendChild(cv);
  var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); window.addEventListener('resize', size);
  var mobile = W < 700, MAXP = mobile ? 260 : 560;

  var color = '#224bea';
  function readColor() {
    var c = getComputedStyle(docEl).getPropertyValue('--blue').trim();
    if (c) color = c;
  }
  readColor();
  new MutationObserver(readColor).observe(docEl, { attributes: true, attributeFilter: ['data-theme'] });
  function paper() {
    var c = getComputedStyle(docEl).getPropertyValue('--paper').trim();
    return c || '#f4f5f1';
  }

  var parts = [], built = new WeakSet();
  var boot = performance.now();
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  /* ---- hiding and revealing ---------------------------------------- */
  // Hidden state is visibility, not the clip: IntersectionObserver reports a
  // clipped-away element as non-intersecting, which would stop the build.
  function clipHide(el, dir) {
    el.style.clipPath = dir === 'y' ? 'inset(0 0 100% 0)' : 'inset(0 100% 0 0)';
  }
  function wipe(el, dir, dur) {
    el.style.visibility = '';
    clipHide(el, dir);
    void el.offsetWidth; // commit the hidden clip before transitioning
    el.style.transition = 'clip-path ' + dur + 'ms cubic-bezier(.35,.6,.25,1)';
    el.style.clipPath = 'inset(0 0 0 0)';
    setTimeout(function () {
      el.style.transition = '';
      el.style.clipPath = '';
    }, dur + 140);
  }

  /* ---- arrows ------------------------------------------------------- */
  // fx/fy: landing point as a fraction of the element box.
  // at: ms from now when the arrow should land. onLand fires on arrival.
  function flyTo(el, fx, fy, at, onLand) {
    var dur = rnd(550, 850);
    var now = performance.now();
    if (parts.length >= MAXP) { if (onLand) setTimeout(onLand, at); return; }
    var r = el.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var ang = rnd(0, Math.PI * 2), dist = rnd(Math.max(W, H) * 0.4, Math.max(W, H) * 0.75);
    var t0 = now + at - dur;
    if (t0 < now) t0 = now;
    parts.push({
      el: el, fx: fx, fy: fy,
      sx: cx + Math.cos(ang) * dist, sy: cy + Math.sin(ang) * dist,
      bend: rnd(-0.35, 0.35), t0: t0, dur: dur,
      x: 0, y: 0, ang: 0, onLand: onLand || null, landed: false
    });
  }
  function outlinePoint() {
    var u = Math.random();
    if (Math.random() < 0.75) {
      var side = Math.floor(Math.random() * 4);
      return [side % 2 ? (side === 1 ? 1 : 0) : u, side % 2 ? u : (side === 0 ? 0 : 1)];
    }
    return [u, Math.random()];
  }

  /* ---- builders ----------------------------------------------------- */
  // Text: arrows sweep left to right, the line wipes in behind them.
  function buildWrite(el, delay) {
    var r = el.getBoundingClientRect();
    var n = Math.round(Math.min(mobile ? 16 : 30, Math.max(6, r.width / (mobile ? 60 : 42))));
    var dur = Math.min(1500, Math.max(520, r.width * 0.85));
    setTimeout(function () { wipe(el, 'x', dur); }, delay);
    for (var i = 0; i < n; i++) {
      flyTo(el, (i + 0.5) / n + rnd(-0.015, 0.015), rnd(0.15, 0.85),
        delay + ((i + 0.5) / n) * dur, null);
    }
  }
  // Block: arrows land on the outline, the block rises from its baseline.
  function buildBlock(el, delay) {
    var n = mobile ? 14 : 24, dur = 650;
    setTimeout(function () { wipe(el, 'y', dur); }, delay + 150);
    for (var i = 0; i < n; i++) {
      var pt = outlinePoint();
      flyTo(el, pt[0], pt[1], delay + 120 + rnd(0, dur * 0.85), null);
    }
  }
  // Picture: covered with paper tiles up front; each arrow places one tile's
  // worth of image (the tile drops away as the arrow lands).
  function buildMedia(el, delay) {
    if (el.__swarmTiles) return;
    el.__swarmTiles = true;
    var cols = mobile ? 3 : 4, rows = mobile ? 4 : 5;
    var grid = document.createElement('div');
    grid.setAttribute('aria-hidden', 'true');
    grid.style.cssText = 'position:absolute;inset:0;z-index:2;display:grid;pointer-events:none;' +
      'grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr)';
    var bg = paper(), tiles = [], c, rr, node;
    el.style.visibility = '';
    for (rr = 0; rr < rows; rr++) {
      for (c = 0; c < cols; c++) {
        node = document.createElement('div');
        node.style.cssText = 'background:' + bg + ';opacity:' + rnd(0.93, 1).toFixed(2) +
          ';transition:opacity .38s ease,transform .38s ease';
        grid.appendChild(node);
        tiles.push({ node: node, fx: (c + 0.5) / cols, fy: (rr + 0.5) / rows });
      }
    }
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(grid);
    var left = tiles.length;
    function done() {
      setTimeout(function () { grid.remove(); }, 700);
    }
    var img = el.querySelector('img');
    function start() {
      // tiles sit over the image; fade the image in under them as placing starts
      if (img) {
        img.style.transition = 'opacity .5s ease';
        img.style.opacity = '1';
        setTimeout(function () { img.style.transition = ''; }, 900);
      }
      // shuffled placement order
      var order = tiles.slice();
      for (var j = order.length - 1; j > 0; j--) {
        var k = (Math.random() * (j + 1)) | 0, tmp = order[j];
        order[j] = order[k]; order[k] = tmp;
      }
      order.forEach(function (tile, i) {
        var at = delay + 150 + (i / order.length) * 850 + rnd(0, 90);
        flyTo(el, tile.fx, tile.fy, at, function () {
          tile.node.style.opacity = '0';
          tile.node.style.transform = 'scale(.55)';
          if (--left === 0) done();
        });
      });
    }
    var im = el.querySelector('img');
    if (im && !im.complete) {
      var began = false;
      function go() { if (!began) { began = true; start(); } }
      im.addEventListener('load', go, { once: true });
      im.addEventListener('error', go, { once: true });
      setTimeout(go, 2500);
    } else {
      start();
    }
  }
  // Hero scene: a wave of arrows paints the pixel scene on, left to right.
  function buildScene(el, delay) {
    var dur = 1100, n = mobile ? 45 : 90;
    var shade = document.querySelector('.hero-shade');
    setTimeout(function () {
      wipe(el, 'x', dur);
      if (shade) wipe(shade, 'x', dur);
    }, delay);
    for (var i = 0; i < n; i++) {
      var frac = (i + 0.5) / n;
      flyTo(el, frac + rnd(-0.01, 0.01), Math.random(),
        delay + frac * dur + rnd(-40, 40), null);
    }
  }
  // Work card: shell rises, picture is placed, title is written.
  function buildCard(el, delay) {
    buildBlock(el, delay);
    var media = el.querySelector('.mcard-media');
    var title = el.querySelector('.mcard-title');
    if (media && !built.has(media)) { built.add(media); buildMedia(media, delay + 380); }
    if (title && !built.has(title)) { built.add(title); buildWrite(title, delay + 750); }
  }

  /* ---- target registration ------------------------------------------ */
  var kinds = new Map(), delays = new Map(), armed = [];
  function reg(sel, kind, delayFn) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      if (kinds.has(el)) return;
      kinds.set(el, kind);
      delays.set(el, delayFn ? delayFn(el, i) : 0);
      armed.push(el);
    });
  }
  reg('#scene', 'scene', function () { return 0; });
  reg('#techtext', 'write', function () { return 420; });
  reg('.hero-socials a', 'block', function (el, i) { return 720 + i * 110; });
  reg('.intro-bottom', 'block', function () { return 980; });
  reg('.intro-bottom p', 'write', function (el, i) { return 1150 + i * 160; });
  reg('.eyebrow', 'write', function () { return 200; });
  reg('#gem', 'block', function () { return 1500; });
  reg('.section-head', 'block');
  reg('.section-head h2', 'write', function () { return 120; });
  reg('.mcard', 'card');
  reg('.mcard-media', 'media');
  reg('.mcard-title', 'write');
  reg('.writing-intro', 'write');
  reg('.note', 'block');
  reg('.note h3', 'write', function () { return 100; });
  reg('.toolbox', 'block');
  reg('.toolbox p', 'write', function () { return 120; });
  reg('.activity', 'block');
  reg('.activity-total strong', 'write', function () { return 150; });
  reg('.gh-cal', 'block');
  reg('.contact-top', 'block');
  reg('.contact h2', 'write');
  reg('.email-line', 'block');
  // notes pages
  reg('.section h1', 'write');
  reg('.note-list li', 'block');
  reg('.prose h1, .prose h2, .prose h3', 'write');
  reg('.prose p, .prose ul, .prose ol', 'write');
  reg('.prose pre, .prose blockquote', 'block');

  // hide everything registered, in this same frame, then lift the guard
  armed.forEach(function (el) {
    el.style.visibility = 'hidden';
    var kind = kinds.get(el);
    if (kind === 'media') {
      // covered by tiles only when built; hide the image itself until then
      var img = el.querySelector('img');
      if (img) img.style.opacity = '0';
    } else if (kind === 'scene') {
      var shade = document.querySelector('.hero-shade');
      if (shade) shade.style.visibility = 'hidden';
    }
  });
  docEl.classList.remove('swarming');

  function build(el) {
    if (built.has(el)) return;
    built.add(el);
    var kind = kinds.get(el);
    var delay = performance.now() - boot < 2600 ? (delays.get(el) || 0) : 0;
    if (kind === 'scene') buildScene(el, delay);
    else if (kind === 'write') buildWrite(el, delay);
    else if (kind === 'card') buildCard(el, delay);
    else if (kind === 'media') buildMedia(el, delay); else buildBlock(el, delay);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { build(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    armed.forEach(function (el) { io.observe(el); });
  } else {
    armed.forEach(function (el, i) { setTimeout(function () { build(el); }, i * 60); });
  }

  // absolute fallback: nothing may stay hidden
  setTimeout(function () {
    armed.forEach(function (el) {
      el.style.visibility = '';
      el.style.transition = '';
      el.style.clipPath = '';
      var img = el.querySelector && el.querySelector('img');
      if (img && kinds.get(el) === 'media') img.style.opacity = '';
    });
    var sh = document.querySelector('.hero-shade');
    if (sh) sh.style.visibility = '';
    document.querySelectorAll('.mcard-media > div[aria-hidden]').forEach(function (g) { g.remove(); });
  }, 6500);

  /* ---- render loop ---------------------------------------------------- */
  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    if (parts.length) {
      ctx.fillStyle = color; ctx.strokeStyle = color;
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        var t = (now - p.t0) / p.dur;
        if (t < 0) continue;
        var r = p.el.getBoundingClientRect();
        var tx = r.left + p.fx * r.width, ty = r.top + p.fy * r.height;
        var k = ease(Math.min(t, 1));
        // curved path: perpendicular offset that dies out on arrival
        var dx = tx - p.sx, dy = ty - p.sy, off = p.bend * (1 - k) * Math.sqrt(dx * dx + dy * dy) * 0.5;
        var nx = p.sx + dx * k + (-dy / (Math.abs(dx) + Math.abs(dy) + 1)) * off;
        var ny = p.sy + dy * k + (dx / (Math.abs(dx) + Math.abs(dy) + 1)) * off;
        var hx = nx - p.x, hy = ny - p.y;
        if (p.x === 0 && p.y === 0) { hx = dx; hy = dy; }
        if (Math.abs(hx) + Math.abs(hy) > 0.01) p.ang = Math.atan2(hy, hx);
        p.x = nx; p.y = ny;
        if (t >= 1 && !p.landed) {
          p.landed = true;
          if (p.onLand) p.onLand();
        }
        if (t > 1.4) { parts.splice(i, 1); continue; }
        var alpha = t < 1 ? Math.min(1, t * 4) * 0.9 : Math.max(0, 1 - (t - 1) * 2.5);
        var s = 5 + 2 * (1 - k);
        ctx.globalAlpha = alpha;
        ctx.save(); ctx.translate(nx, ny); ctx.rotate(p.ang || 0);
        // tail
        ctx.lineWidth = 1; ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath(); ctx.moveTo(-s * 3 * (1 - k * 0.8), 0); ctx.lineTo(-s * 0.5, 0); ctx.stroke();
        // arrow head
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.moveTo(s, 0); ctx.lineTo(-s * 0.7, -s * 0.6); ctx.lineTo(-s * 0.3, 0); ctx.lineTo(-s * 0.7, s * 0.6); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
