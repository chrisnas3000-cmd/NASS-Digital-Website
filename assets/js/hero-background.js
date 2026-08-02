/* ══════════════════════════════════════════════════════════════════════
   Hero background — ribbons that trail the cursor.

   The idea is borrowed from a neon three.js "tubes" effect; the execution
   is not. Hand-written canvas 2D in the studio's own palette: no
   dependencies, no third-party request, and cheap enough for a mid-range
   phone on a bad connection.

   Decoration yields to the page. It holds every frame until the page has
   loaded and the main thread goes quiet, stops the moment the hero leaves
   the screen or the tab is hidden, caps at 30fps, renders at 1x device
   pixel ratio, and draws a single still frame under prefers-reduced-motion.
   Those constraints are not incidental — without them this costs 15
   Lighthouse points.

   Set NASS_CONFIG.HERO_BACKGROUND to "off" to remove it entirely.
   ══════════════════════════════════════════════════════════════════════ */

(function (global) {
  "use strict";

  /* Palette as raw channels, so alpha can vary per stroke. Two blues and a
     gold — the gold ribbon is the only warm thing on the page above the
     footer, which is what stops the hero reading as cold. */
  var PALETTE = ["27, 79, 143", "23, 69, 126", "201, 162, 39"];

  var COUNT = 3;    /* ribbons */
  var NODES = 22;   /* points per ribbon */
  var SEG   = 27;   /* fixed gap between points — this is what gives the
                       ribbon its length instead of letting it collapse */

  function rgba(channels, alpha) {
    return "rgba(" + channels + "," + alpha + ")";
  }

  function ribbons(ctx) {
    var strands = [], w = 0, h = 0;

    for (var i = 0; i < COUNT; i++) {
      strands.push({
        nodes: [],
        colour: PALETTE[i],
        ease: 0.075 + i * 0.012,
        width: 108 - i * 16,
        angle: (i / COUNT) * Math.PI * 2,
        spread: 46 + i * 26
      });
    }

    function resize(nw, nh) {
      w = nw; h = nh;
      strands.forEach(function (s) {
        s.nodes.length = 0;
        /* Spread the chain out at birth; two points at the same spot leave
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
        /* Each ribbon chases a point orbiting the cursor, so they fan out
           instead of stacking on one path. */
        var a = s.angle + t * 0.00022;
        var tx = px + Math.cos(a) * s.spread;
        var ty = py + Math.sin(a) * s.spread * 0.7;

        var n = s.nodes;
        n[0].x += (tx - n[0].x) * s.ease;
        n[0].y += (ty - n[0].y) * s.ease;

        /* A rope, not a spring: every point sits exactly SEG from the one
           ahead of it. Lerping instead collapses the whole chain onto the
           cursor and the ribbon becomes a blob. */
        for (var i = 1; i < n.length; i++) {
          var dx = n[i].x - n[i - 1].x, dy = n[i].y - n[i - 1].y;
          var d = Math.sqrt(dx * dx + dy * dy) || 1;
          n[i].x = n[i - 1].x + (dx / d) * SEG;
          n[i].y = n[i - 1].y + (dy / d) * SEG;
        }

        /* Two passes — wide and faint, then narrow and stronger — give a
           soft edge without the cost of a blur filter. */
        /* Slightly stronger than the warm palette needed: blue on a cool
           ground has less separation than terracotta had on sand. */
        paint(s, 1.65, 0.055, t);
        paint(s, 1.00, 0.105, t);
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

      /* Midpoint quadratics, not lineTo — straight segments between 22
         points read as a faceted polygon rather than a ribbon. */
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

  /* ── Runner ────────────────────────────────────────────────────────── */

  function initHeroBackground(canvas) {
    if (!canvas || !canvas.getContext) return null;

    var ctx = canvas.getContext("2d");
    if (!ctx) return null;

    var host = canvas.parentElement || canvas;
    var variant = ribbons(ctx);
    var reduced = global.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var w = 0, h = 0, frame = null, visible = true, running = false, booted = false;
    var pointer = { x: 0, y: 0, active: false, lastMove: 0 };
    var target = { x: 0, y: 0 };

    function size() {
      var rect = host.getBoundingClientRect();
      /* Fill rate is the entire cost of this effect, and every shape here
         is a soft translucent gradient — there is no edge for extra pixels
         to sharpen. Rendering at 1x and letting the browser scale is free
         visually and roughly halves the work on a retina screen. */
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      variant.resize(w, h);
      if (!pointer.active) { pointer.x = w / 2; pointer.y = h / 2; }
      if (reduced || !running) variant.draw(0, pointer.x, pointer.y);
    }

    /* With no cursor — touch, or a pointer sitting still — the target
       wanders a slow path so the hero is never frozen. */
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

    var FRAME_MS = 1000 / 30;   /* ambient motion; 60fps is wasted here */
    var lastFrame = 0;

    function tick(now) {
      frame = global.requestAnimationFrame(tick);
      if (now - lastFrame < FRAME_MS) return;
      lastFrame = now;

      var idle = idleTarget(now);
      var useIdle = !pointer.active || now - pointer.lastMove > 2600;
      var wantX = useIdle ? idle.x : pointer.x;
      var wantY = useIdle ? idle.y : pointer.y;

      target.x += (wantX - target.x) * (useIdle ? 0.015 : 0.12);
      target.y += (wantY - target.y) * (useIdle ? 0.015 : 0.12);

      variant.draw(now, target.x, target.y);
    }

    /* The hero animation is decoration; first paint is not. Holding frames
       until the page is loaded and idle is what keeps blocking time down. */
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

    /* Stop rendering once the hero leaves the screen — no reason to burn a
       phone battery behind content nobody is looking at. */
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
