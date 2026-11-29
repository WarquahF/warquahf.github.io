/* Agentic swarm: small arrows fly in from off-screen and assemble each block
   of the page (outline first, then they dissolve into the real content).
   Additive overlay: content never depends on it. Off for reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = [
    '.intro-bottom', '.hero-socials', '.section-head', '.mcard', '.writing-intro', '.note',
    '.toolbox', '.activity', '.contact h2', '.email-line',
    '.prose h1', '.prose h2', '.prose h3', '.prose pre', '.prose blockquote',
    'article.section h1', 'main > section > h1', '.notes-list a', '.note-row'
  ].join(',');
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
  var mobile = W < 700, MAXP = mobile ? 220 : 520;
  var color = '#224bea';
  function readColor() {
    var c = getComputedStyle(document.documentElement).getPropertyValue('--blue').trim();
    if (c) color = c;
  }
  readColor();
  new MutationObserver(readColor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  var parts = [], seen = new WeakSet(), targets = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function spawn(el, delay) {
    var n = Math.round(Math.min(mobile ? 22 : 40, Math.max(10, (el.offsetWidth * el.offsetHeight) / 5000)));
    if (parts.length + n > MAXP) n = Math.max(0, MAXP - parts.length);
    for (var i = 0; i < n; i++) {
      // landing spot as fraction of the element box: mostly on the outline
      var u = Math.random(), fx, fy;
      if (Math.random() < 0.75) {
        var side = Math.floor(Math.random() * 4);
        fx = side % 2 ? (side === 1 ? 1 : 0) : u;
        fy = side % 2 ? u : (side === 0 ? 0 : 1);
      } else { fx = u; fy = Math.random(); }
      var ang = rnd(0, Math.PI * 2), dist = rnd(Math.max(W, H) * 0.45, Math.max(W, H) * 0.8);
      var r0 = el.getBoundingClientRect();
      parts.push({
        el: el, fx: fx, fy: fy,
        sx: r0.left + r0.width / 2 + Math.cos(ang) * dist,
        sy: r0.top + r0.height / 2 + Math.sin(ang) * dist,
        bend: rnd(-0.35, 0.35),
        t0: performance.now() + delay + rnd(0, 380),
        dur: rnd(850, 1350),
        x: 0, y: 0, px: 0, py: 0, a: 0
      });
    }
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting && !seen.has(e.target)) {
        seen.add(e.target);
        spawn(e.target, 0);
      }
    });
  }, { threshold: 0.15 });

  function scan() {
    document.querySelectorAll(SEL).forEach(function (el) {
      if (!seen.has(el) && targets.indexOf(el) < 0) { targets.push(el); io.observe(el); }
    });
  }
  scan();
  // Hero name: fires once on load, aimed at the name block.
  var hn = document.getElementById('techtext') || document.querySelector('h1');
  if (hn) { seen.add(hn); setTimeout(function () { spawn(hn, 0); spawn(hn, 150); }, 250); }

  function ease(t) { return 1 - Math.pow(1 - t, 3); }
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
        var nx = p.sx + dx * k + (-dy) * 0 + (-dy / (Math.abs(dx) + Math.abs(dy) + 1)) * off;
        var ny = p.sy + dy * k + (dx / (Math.abs(dx) + Math.abs(dy) + 1)) * off;
        var hx = nx - p.x, hy = ny - p.y;
        if (p.x === 0 && p.y === 0) { hx = dx; hy = dy; }
        if (Math.abs(hx) + Math.abs(hy) > 0.01) p.ang = Math.atan2(hy, hx);
        p.x = nx; p.y = ny;
        var alpha = t < 1 ? Math.min(1, t * 4) * 0.9 : Math.max(0, 1 - (t - 1) * 2.5);
        if (t > 1.4) { parts.splice(i, 1); continue; }
        if (ny < -40 || ny > H + 40) { if (t > 1) parts.splice(i, 1); }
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
  window.addEventListener('load', scan);
  setTimeout(scan, 1500);
})();
