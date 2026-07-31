/* ══════════════════════════════════════════════════════════════════════
   Hero background — a warm, cursor-reactive canvas.

   The idea is borrowed from a neon three.js "tubes" effect; the execution
   is not. This is hand-written canvas 2D in the studio's own palette:
   ~5 KB, no dependencies, no third-party request, and cheap enough for a
   mid-range phone on a bad connection.

   Three variants, chosen via NASS_CONFIG.HERO_BACKGROUND:
     "ribbons"  soft tapered ribbons trailing the cursor
     "threads"  fine contour lines bending around it
     "field"    a slow drift of warm blooms parting around it
     "off"      nothing renders at all

   It pauses when scrolled out of view or the tab is hidden, and renders a
   single still frame under prefers-reduced-motion.
   ══════════════════════════════════════════════════════════════════════ */

(function (global) {
  "use strict";

  /* Palette, as raw channels so alpha can vary per stroke. */
  var WARM = {
    terracotta: "194, 96, 63",
    deep:       "169, 78, 48",
    olive:      "107, 122, 90",
    clay:       "178, 126, 97"
  };

  function rgba(channels, alpha) {
    return "rgba(" + channels + "," + alpha + ")";
  }

  /* ── Variant: ribbons ───────────────────────────────────────────────
     A chain of nodes trailing the pointer, drawn as a tapered polygon
     that swells in the middle. Two passes — wide and faint, then narrow
     and stronger — fake a soft edge without the cost of a blur filter. */

  function ribbons(ctx) {
    var COUNT = 3, NODES = 22;
    var strands = [], w = 0, h = 0;

    for (var i = 0; i < COUNT; i++) {
      strands.push({
        nodes: [],
        colour: [WARM.terracotta, WARM.deep, WARM.olive, WARM.clay][i],
        ease: 0.075 + i * 0.012,
        width: 108 - i * 16,
        angle: (i / COUNT) * Math.PI * 2,
        spread: 46 + i * 26
      });
    }

    var SEG = 27;   /* fixed distance between nodes — this is what gives the
                       ribbon length instead of letting it collapse to a dot */

    function resize(nw, nh) {
      w = nw; h = nh;
      strands.forEach(function (s) {
        s.nodes.length = 0;
        /* Spread the chain out at birth; two nodes at the same point leave
           the direction vector undefined. */
        for (var i = 0; i < NODES; i++) {
          s.nodes.push({ x: w / 2 - i * SEG, y: h / 2 });
        }
      });
    }

    function draw(t, px, py) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "multiply";
      ctx.lineJoin = ctx.lineCap = "round";

      strands.forEach(function (s) {
        /* Each ribbon aims at a point orbiting the pointer, so they fan
           out instead of stacking on the same path. */
        var a = s.angle + t * 0.00022;
        var tx = px + Math.cos(a) * s.spread;
        var ty = py + Math.sin(a) * s.spread * 0.7;

        var n = s.nodes;
        n[0].x += (tx - n[0].x) * s.ease;
        n[0].y += (ty - n[0].y) * s.ease;

        /* Each node is pulled to sit exactly SEG away from the one ahead of
           it — a rope, not a spring. Without this the whole chain converges
           on the cursor and the ribbon disappears into a blob. */
        for (var i = 1; i < n.length; i++) {
          var dx = n[i].x - n[i - 1].x, dy = n[i].y - n[i - 1].y;
          var d = Math.sqrt(dx * dx + dy * dy) || 1;
          n[i].x = n[i - 1].x + (dx / d) * SEG;
          n[i].y = n[i - 1].y + (dy / d) * SEG;
        }

        paint(s, 1.65, 0.045, t);
        paint(s, 1.00, 0.085, t);
      });

      ctx.globalCompositeOperation = "source-over";
    }

    function paint(s, scale, alpha, t) {
      var n = s.nodes, last = n.length - 1;
      var left = [], right = [];

      for (var i = 0; i <= last; i++) {
        var prev = n[Math.max(0, i - 1)], next = n[Math.min(last, i + 1)];
        var dx = next.x - prev.x, dy = next.y - prev.y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var nx = -dy / len, ny = dx / len;

        /* Bell taper: pinched at head and tail, fullest in the middle. */
        var halfW = Math.pow(Math.sin(Math.PI * (i / last)), 0.7) * s.width * scale * 0.5;
        /* Undulation lives here rather than in the physics, so the rope
           constraint stays exact while the ribbon still breathes. */
        var wave = Math.sin(i * 0.42 + t * 0.0016 + s.angle) * 11;
        var cx = n[i].x + nx * wave, cy = n[i].y + ny * wave;

        left.push({ x: cx + nx * halfW, y: cy + ny * halfW });
        right.push({ x: cx - nx * halfW, y: cy - ny * halfW });
      }

      /* Midpoint quadratics rather than lineTo — straight segments between
         26 nodes read as a faceted polygon, not a ribbon. */
      right.reverse();
      ctx.beginPath();
      trace(left);
      trace(right, true);
      ctx.closePath();

      var grad = ctx.createLinearGradient(n[0].x, n[0].y, n[last].x, n[last].y);
      grad.addColorStop(0, rgba(s.colour, alpha * 1.4));
      grad.addColorStop(0.55, rgba(s.colour, alpha));
      grad.addColorStop(1, rgba(s.colour, 0));
      ctx.fillStyle = grad;
      ctx.fill();
    }

    function trace(pts, continueFrom) {
      if (continueFrom) ctx.lineTo(pts[0].x, pts[0].y);
      else ctx.moveTo(pts[0].x, pts[0].y);
      for (var i = 1; i < pts.length - 1; i++) {
        ctx.quadraticCurveTo(
          pts[i].x, pts[i].y,
          (pts[i].x + pts[i + 1].x) / 2,
          (pts[i].y + pts[i + 1].y) / 2
        );
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    }

    return { resize: resize, draw: draw };
  }

  /* ── Variant: threads ───────────────────────────────────────────────
     Horizontal contour lines that bulge away from the pointer, like a
     level map deforming around a hill. The most editorial of the three. */

  function threads(ctx) {
    var LINES = 16, w = 0, h = 0;
    var lines = [];

    for (var i = 0; i < LINES; i++) {
      lines.push({
        offset: i / (LINES - 1),
        phase: i * 0.7,
        amp: 9 + (i % 4) * 5,
        colour: i % 5 === 0 ? WARM.terracotta : (i % 3 === 0 ? WARM.olive : WARM.clay),
        alpha: 0.10 + (i % 3) * 0.05
      });
    }

    function resize(nw, nh) { w = nw; h = nh; }

    function draw(t, px, py) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "multiply";
      ctx.lineWidth = 1;

      var radius = Math.min(w, h) * 0.42;
      var step = Math.max(6, w / 90);

      lines.forEach(function (ln) {
        var baseY = h * (0.1 + ln.offset * 0.8);
        ctx.beginPath();

        for (var x = -step; x <= w + step; x += step) {
          var y = baseY + Math.sin(x * 0.0055 + ln.phase + t * 0.00035) * ln.amp;

          /* Gaussian falloff, pushing the line away from the pointer. */
          var dx = (x - px) / radius, dy = (baseY - py) / radius;
          var push = Math.exp(-(dx * dx + dy * dy) * 2.2) * 86;
          y += (baseY >= py ? 1 : -1) * push;

          if (x <= -step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }

        ctx.strokeStyle = rgba(ln.colour, ln.alpha);
        ctx.stroke();
      });

      ctx.globalCompositeOperation = "source-over";
    }

    return { resize: resize, draw: draw };
  }

  /* ── Variant: field ─────────────────────────────────────────────────
     Slow warm blooms that drift and part around the pointer. Blobs are
     pre-rendered once to offscreen canvases — drawing a radial gradient
     per blob per frame is what makes this kind of effect expensive. */

  function field(ctx) {
    /* Fewer and broader than you would expect: on a light warm ground,
       many small blobs read as blotches rather than atmosphere. Olive is
       left out entirely here — against sand it greys into a stain. */
    var COUNT = 13, w = 0, h = 0;
    var sprites = [WARM.terracotta, WARM.clay, WARM.deep].map(makeSprite);
    var motes = [];

    function makeSprite(colour) {
      var size = 256;
      var c = document.createElement("canvas");
      c.width = c.height = size;
      var g = c.getContext("2d");
      var grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      grd.addColorStop(0, rgba(colour, 0.42));
      grd.addColorStop(0.4, rgba(colour, 0.12));
      grd.addColorStop(1, rgba(colour, 0));
      g.fillStyle = grd;
      g.fillRect(0, 0, size, size);
      return c;
    }

    /* Compositing 13 huge multiply-blended sprites at full size costs
       millions of blended pixels a frame. Everything here is soft and
       out of focus, so it is drawn into a third-size buffer and blitted
       up once — a ninth of the fill for no visible difference. */
    var SCALE = 3;
    var buf = document.createElement("canvas");
    var bctx = buf.getContext("2d");
    var bw = 0, bh = 0;

    function resize(nw, nh) {
      w = nw; h = nh;
      bw = Math.max(1, Math.ceil(w / SCALE));
      bh = Math.max(1, Math.ceil(h / SCALE));
      buf.width = bw; buf.height = bh;

      motes.length = 0;
      for (var i = 0; i < COUNT; i++) {
        motes.push({
          x: Math.random() * bw,
          y: Math.random() * bh,
          vx: (Math.random() - 0.5) * 0.055,
          vy: (Math.random() - 0.5) * 0.055,
          r: (190 + Math.random() * 240) / SCALE,
          sprite: sprites[i % sprites.length],
          alpha: 0.10 + Math.random() * 0.12
        });
      }
    }

    function draw(t, px, py) {
      /* Everything below happens in buffer space, hence the /SCALE. */
      var bx = px / SCALE, by = py / SCALE;
      var reach = Math.min(bw, bh) * 0.32;

      bctx.clearRect(0, 0, bw, bh);
      bctx.globalCompositeOperation = "multiply";

      motes.forEach(function (m) {
        m.x += m.vx; m.y += m.vy;

        /* Gentle repulsion — the pointer clears a soft space around itself. */
        var dx = m.x - bx, dy = m.y - by;
        var dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < reach) {
          var force = (1 - dist / reach) * 0.3;
          m.x += (dx / dist) * force;
          m.y += (dy / dist) * force;
        }

        /* Wrap, allowing for the blob's own radius. */
        if (m.x < -m.r) m.x = bw + m.r; else if (m.x > bw + m.r) m.x = -m.r;
        if (m.y < -m.r) m.y = bh + m.r; else if (m.y > bh + m.r) m.y = -m.r;

        bctx.globalAlpha = m.alpha;
        bctx.drawImage(m.sprite, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
      });

      bctx.globalAlpha = 1;
      bctx.globalCompositeOperation = "source-over";

      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(buf, 0, 0, w, h);
    }

    return { resize: resize, draw: draw };
  }

  var VARIANTS = { ribbons: ribbons, threads: threads, field: field };

  /* ── Runner ────────────────────────────────────────────────────────── */

  function initHeroBackground(canvas, variantName) {
    if (!canvas || !canvas.getContext) return null;

    var build = VARIANTS[variantName];
    if (!build) return null;

    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var host = canvas.parentElement || canvas;
    var variant = build(ctx);
    var reduced = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var w = 0, h = 0, frame = null, visible = true, running = false;
    var pointer = { x: 0, y: 0, active: false, lastMove: 0 };

    function size() {
      var rect = host.getBoundingClientRect();
      /* Fill rate is the entire cost of this effect, and every shape here is
         a soft translucent gradient — there is no edge for extra pixels to
         sharpen. Rendering at 1x and letting the browser scale is free
         visually and roughly halves the work on a retina screen. */
      var dpr = 1;
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      variant.resize(w, h);
      if (!pointer.active) { pointer.x = w / 2; pointer.y = h / 2; }
      if (reduced || !running) variant.draw(0, pointer.x, pointer.y);
    }

    /* With no cursor — touch, or the pointer sitting still — the target
       wanders a slow Lissajous path so the hero is never frozen. */
    function idleTarget(t) {
      return {
        x: w / 2 + Math.cos(t * 0.00021) * w * 0.26,
        y: h / 2 + Math.sin(t * 0.00037 + 1.1) * h * 0.20
      };
    }

    function onPointerMove(e) {
      var rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      pointer.lastMove = performance.now();
    }

    var target = { x: 0, y: 0 };

    var FRAME_MS = 1000 / 30;   /* ambient motion; 60fps is wasted here */
    var lastFrame = 0;

    function tick(now) {
      frame = global.requestAnimationFrame(tick);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      /* Drift back to the idle path if the cursor has been still a while. */
      var idle = idleTarget(now);
      var useIdle = !pointer.active || now - pointer.lastMove > 2600;
      var wantX = useIdle ? idle.x : pointer.x;
      var wantY = useIdle ? idle.y : pointer.y;

      target.x += (wantX - target.x) * (useIdle ? 0.015 : 0.12);
      target.y += (wantY - target.y) * (useIdle ? 0.015 : 0.12);

      variant.draw(now, target.x, target.y);
    }

    var booted = false;

    /* The hero animation is decoration; first paint is not. Hold every frame
       until the page has loaded and the main thread goes quiet, or it eats
       the load window and shows up as blocking time. */
    function whenIdle(fn) {
      var go = function () {
        if (global.requestIdleCallback) global.requestIdleCallback(fn, { timeout: 1200 });
        else global.setTimeout(fn, 300);
      };
      if (document.readyState === "complete") go();
      else global.addEventListener("load", go, { once: true });
    }

    function start() {
      if (running || reduced) return;
      running = true;
      if (booted) { frame = global.requestAnimationFrame(tick); return; }
      whenIdle(function () {
        booted = true;
        if (running) frame = global.requestAnimationFrame(tick);
      });
    }

    function stop() {
      running = false;
      if (frame !== null) { global.cancelAnimationFrame(frame); frame = null; }
    }

    function onVisibility() {
      if (document.hidden) stop(); else if (visible) start();
    }

    size();
    target.x = w / 2; target.y = h / 2;

    var ro = null;
    if (global.ResizeObserver) {
      ro = new ResizeObserver(size);
      ro.observe(host);
    } else {
      global.addEventListener("resize", size);
    }

    /* Stop rendering the moment the hero leaves the screen — no reason to
       burn a phone battery behind content nobody is looking at. */
    var io = null;
    if (global.IntersectionObserver) {
      io = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible && !document.hidden) start(); else stop();
      }, { threshold: 0 });
      io.observe(host);
    } else {
      start();
    }

    if (!reduced) {
      global.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    }

    return {
      destroy: function () {
        stop();
        global.removeEventListener("pointermove", onPointerMove);
        global.removeEventListener("resize", size);
        document.removeEventListener("visibilitychange", onVisibility);
        if (ro) ro.disconnect();
        if (io) io.disconnect();
        ctx.clearRect(0, 0, w, h);
      }
    };
  }

  global.initHeroBackground = initHeroBackground;
})(window);
