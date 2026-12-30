window.cellsNight = function (S) {
  'use strict';
  var doc = document, win = window, root = doc.documentElement, body = doc.body, TAU = Math.PI * 2, CSS = ".fw-night { position: fixed; inset: 0; z-index: 60; overflow: hidden; contain: strict; opacity: 0; transition: opacity 1.4s ease; color: #F4F0FF; forced-color-adjust: none; background: radial-gradient(ellipse 90% 46% at 50% 104%, rgba(132, 70, 214, 0.55), rgba(132, 70, 214, 0) 70%), linear-gradient(#0B0720, #150D33 55%, #2A1758); } .fw-night.is-on { opacity: 1; } .fw-night.is-over { opacity: 0; transition-duration: 0.8s; } .fw-night.is-quick { transition-duration: 0.35s; } .fw-bloom, .fw-cell, .fw-stars { position: absolute; left: 0; top: 0; pointer-events: none; } .fw-bloom, .fw-cell { will-change: transform; } .fw-town { position: absolute; left: 0; right: 0; bottom: 0; transform: translateY(40%); transition: transform 1.8s cubic-bezier(0.2, 0.7, 0.2, 1); } .fw-night.is-on .fw-town { transform: none; } .fw-town canvas { display: block; } .fw-title { position: absolute; z-index: 1; left: 12px; right: 12px; top: 62%; margin: 0; text-align: center; font-family: var(--font-display); font-weight: var(--w-h2); font-size: clamp(38px, 5vw, 84px); line-height: 1.15; opacity: 0; transform: translateY(14px); transition: opacity 1s 2.1s, transform 1.2s 2.1s; } @media (max-width: 599.98px) { .fw-title { top: 53%; } } .fw-night.is-new .fw-title { opacity: 1; transform: none; } .fw-back { position: absolute; left: 50%; bottom: calc(14px + env(safe-area-inset-bottom, 0px)); transform: translateX(-50%); min-height: 44px; max-width: calc(100% - 24px); padding: 6px 22px; border: 1.5px solid rgba(233, 226, 255, 0.8); border-radius: 999px; background: rgba(11, 7, 32, 0.78); color: #F4F0FF; font: 600 16px/1.6 var(--font-text); white-space: nowrap; cursor: pointer; } .sn-boxes:has(.fw-card) .sn-ask { align-self: end; } .sn-box .fw-sky { position: relative; flex: none; height: 176px; margin: -14px -16px 12px; overflow: hidden; border-radius: 15px 15px 0 0; forced-color-adjust: none; background: radial-gradient(ellipse 80% 50% at 50% 104%, rgba(132, 70, 214, 0.6), rgba(132, 70, 214, 0) 72%), linear-gradient(#0B0720, #1A1040 62%, #2A1758); } .sn-box.is-open .fw-sky { animation: fw-dusk 0.7s ease-in-out both; } @keyframes fw-dusk { from { opacity: 0; } } .fw-streets { position: absolute; left: 0; bottom: 0; } .fw-sky .sn-cells, :root[dir=\"rtl\"] .fw-sky .sn-cells { position: absolute; inset: 0; display: block; margin: 0; } .fw-sky .sn-cell { position: absolute; z-index: 2; width: 30px; height: 30px; } .fw-sky .sn-cell i { box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.6), 0 0 10px 1px var(--tone); transition: transform 0.7s cubic-bezier(0.3, 1.6, 0.5, 1), opacity 0.3s; } .fw-sky .sn-cell.is-up i { opacity: 0; transform: translateY(9px) scale(0.1); transition-duration: 0s; } .fw-knock { position: absolute; left: 50%; bottom: 2px; width: 26px; height: 26px; margin-left: -13px; border: 2px solid; border-radius: 50%; box-shadow: 0 0 6px, inset 0 0 6px; pointer-events: none; opacity: 0; animation: fw-knock 0.5s ease-out; } @keyframes fw-knock { from { opacity: 0.9; transform: translateY(9px) scale(0.2); } to { opacity: 0; transform: translateY(2px) scale(1.1); } } .fw-sky .sn-cell:focus-visible { outline: 2px solid #F4F0FF; outline-offset: -1px; } .fw-start { background: var(--ink); color: var(--paper); } .fw-start:hover { background: var(--ink); text-decoration: underline; text-underline-offset: 3px; } .sn-logo .sn-sym.is-tall img { top: auto; bottom: -2.5px; height: 41.5px; } :root[dir=\"rtl\"] .sn-sym.is-tall img { transform: scaleX(-1); } @media print { .fw-night { display: none; } }";
  var make = S.make, decor = S.decor, card = S.card;
  var TONE = { teal: '#5ED6C8', coral: '#FF8A78', magenta: '#F07BBE', gold: '#F2C968', violet: '#B98CFF', white: '#F4F0FF' };
  var FORM = { teal: 'division', coral: 'vessel', magenta: 'strand', gold: 'scaffold', violet: 'cell' }, FIVE = ['teal', 'coral', 'magenta', 'gold', 'violet'];
  make('style', '', doc.head).textContent = CSS;
  (function (more) { for (var k in more) S.pics[k] = more[k]; })({"party":"data:image/webp;base64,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","balloons":"data:image/webp;base64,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"});
  function seeded(n) { n = (n * 7919) % 2147483647 || 7; return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; }; }
  function chance(k) { var v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(p) { p = clamp(p); return p * p * (3 - 2 * p); }
  function out(p) { p = clamp(p); return 1 - Math.pow(1 - p, 3); }
  function rgb(h) { var n = parseInt(h.slice(1), 16); return (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
  function px(v) { return v.toFixed(1) + 'px'; }
  function sharp(most) { return Math.min(win.devicePixelRatio || 1, most); }
  var made = {};
  function sprite(tone) {
    var c = made[tone], g, r = 20, m = 48, w;
    if (c) return c;
    c = made[tone] = doc.createElement('canvas'); c.width = c.height = 96; g = c.getContext('2d');
    w = g.createRadialGradient(m, m, r * 0.3, m, m, r * 2.4);
    w.addColorStop(0, 'rgba(' + rgb(TONE[tone]) + ',.42)'); w.addColorStop(1, 'rgba(' + rgb(TONE[tone]) + ',0)');
    g.fillStyle = w; g.fillRect(0, 0, 96, 96);
    g.fillStyle = TONE[tone]; g.beginPath(); g.arc(m, m, r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(m, m, r - 1.5, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.72)'; g.beginPath(); g.arc(m - r * 0.18, m - r * 0.18, r * 0.36, 0, TAU); g.fill();
    return c;
  }
  function lay(g, s, x, y, r, a) { if (a < 0.02 || r < 0.3) return; var k = Math.max(r, 1.1) * 4.8; g.globalAlpha = a > 1 ? 1 : a; g.drawImage(s, x - k / 2, y - k / 2, k, k); }
  var forms = {};
  (function () {
    var N = 64, G = 6, FAR = [0.98, 0.66, 0.84, 0.4], means = [], i, k;
    function place(i) { var a = (i + 0.5) / N * TAU - Math.PI / 2, q = FAR[i % 4]; return [Math.cos(a) * q, Math.sin(a) * q]; }
    for (k = 0; k <= G; k++) {
      means[k] = [];
      for (i = 0; i < N; i++) { var span = N >> k, from = i - i % span, x = 0, y = 0, j; for (j = from; j < from + span; j++) { x += place(j)[0]; y += place(j)[1]; } means[k][i] = [x / span, y / span]; }
    }
    forms.division = function (g, u, R, tone) {
      var s = sprite(tone), v = u / 0.21, k = Math.min(G, Math.floor(v)), p = k >= G ? 1 : smooth(v - k), next = Math.min(G, k + 1), X = [], Y = [], i, half = N >> next;
      var grow = 0.4 + 0.54 * out(u / 2.0) + 0.015 * u, fall = 0.045 * u * u, a = 1 - smooth((u - 2.0) / 1.3), size = R * Math.max(0.024, 0.125 * Math.pow(0.765, k + p));
      for (i = 0; i < N; i++) { var A = means[k][i], B = means[next][i]; X[i] = (A[0] + (B[0] - A[0]) * p) * grow * R; Y[i] = ((A[1] + (B[1] - A[1]) * p) * grow + fall) * R; }
      g.strokeStyle = TONE[tone]; g.lineCap = 'round';
      if (k < G) for (i = 0; i < N; i += half * 2) { g.globalAlpha = 0.75 * (1 - p); g.lineWidth = size * 0.9 * (1 - 0.6 * p); g.beginPath(); g.moveTo(X[i], Y[i]); g.lineTo(X[i + half], Y[i + half]); g.stroke(); }
      for (i = 0; i < N; i += k >= G ? 1 : half) lay(g, s, X[i], Y[i], size * (k >= G ? 0.85 + 0.35 * ((i * 0.618) % 1) : 1), a * (0.82 + 0.18 * Math.sin(u * 5 + i * 2.4)));
    };
  })();
  (function () {
    var trees = {};
    function tree(seed) {
      if (trees[seed]) return trees[seed];
      var rnd = seeded(seed + 3), every = [], stems = 9, i;
      function grow(x, y, a, from, level) {
        var long = [0.44, 0.31, 0.23][level] * (0.88 + rnd() * 0.24), n = 7, pts = [[x, y]], bend = (rnd() - 0.5) * 0.5, k, w;
        for (k = 1; k <= n; k++) { a += bend / n; x += Math.cos(a) * long / n; y += Math.sin(a) * long / n; pts.push([x, y]); }
        every.push({ p: pts, from: from, to: from + long, level: level });
        if (level < 2) { w = [0.34, 0.27][level] * (0.85 + rnd() * 0.3); grow(x, y, a - w, from + long, level + 1); grow(x, y, a + w, from + long, level + 1); }
      }
      for (i = 0; i < stems; i++) grow(0, 0, i / stems * TAU + (rnd() - 0.5) * 0.24 - Math.PI / 2, 0, 0);
      return (trees[seed] = every);
    }
    forms.vessel = function (g, u, R, tone, seed) {
      var s = sprite(tone), at = 1.02 * out(u / 1.5), a = 1 - smooth((u - 1.7) / 1.3), fall = 0.05 * u * u, gone = smooth((u - 1.2) / 1.5);
      g.strokeStyle = TONE[tone]; g.lineCap = 'round'; g.lineJoin = 'round';
      tree(seed % 5).forEach(function (b) {
        if (at <= b.from) return;
        var n = b.p.length - 1, q = Math.min(1, (at - b.from) / (b.to - b.from)) * n, k = Math.floor(q), i, x, y, tail = (gone - b.from) / (b.to - b.from) * n;
        if (k >= n) { x = b.p[n][0]; y = b.p[n][1]; } else { x = b.p[k][0] + (b.p[k + 1][0] - b.p[k][0]) * (q - k); y = b.p[k][1] + (b.p[k + 1][1] - b.p[k][1]) * (q - k); }
        g.globalAlpha = a * 0.72 * (1 - 0.8 * clamp(tail / n)); g.lineWidth = Math.max(0.8, R * [0.02, 0.0145, 0.0105][b.level]);
        g.beginPath(); g.moveTo(b.p[0][0] * R, (b.p[0][1] + fall * b.from) * R);
        for (i = 1; i <= k && i <= n; i++) g.lineTo(b.p[i][0] * R, (b.p[i][1] + fall * (b.from + (b.to - b.from) * i / n)) * R);
        g.lineTo(x * R, (y + fall * at) * R); g.stroke();
        if (k < n || b.level === 2) lay(g, s, x * R, (y + fall * at) * R, R * (b.level === 2 ? 0.034 : 0.044), a);
      });
    };
  })();
  forms.strand = function (g, u, R, tone) {
    var s = sprite(tone), arms = 8, pairs = 8, e = out(u / 1.7), a = 1 - smooth((u - 1.8) / 1.3), fall = 0.05 * u * u, turn = 0.32 * out(u / 2.6), i, j;
    g.strokeStyle = TONE[tone]; g.lineWidth = Math.max(0.8, R * 0.011);
    for (i = 0; i < arms; i++) {
      var w = i / arms * TAU + turn - Math.PI / 2, cx = Math.cos(w), cy = Math.sin(w);
      for (j = 0; j < pairs; j++) {
        var q = (j + 1.6) / (pairs + 0.6), r = q * e * 0.97, ph = q * 7.6 - u * 1.5, off = 0.066 * Math.sin(ph) * Math.min(1, e * 1.4) * (0.7 + 0.5 * q) * smooth((q - 0.12) * 4), deep = Math.cos(ph), z = 0.021 + 0.008 * q;
        var x = cx * r, y = cy * r + fall * q, ox = -cy * off, oy = cx * off, b = a * smooth((e - q * 0.12) * 5);
        g.globalAlpha = b * 0.62; g.beginPath(); g.moveTo((x + ox) * R, (y + oy) * R); g.lineTo((x - ox) * R, (y - oy) * R); g.stroke();
        lay(g, s, (x + ox) * R, (y + oy) * R, R * z * (1 + 0.25 * deep), b * (0.82 + 0.18 * deep));
        lay(g, s, (x - ox) * R, (y - oy) * R, R * z * (1 - 0.25 * deep), b * (0.82 - 0.18 * deep));
      }
    }
  };
  (function () {
    var nodes = [], edges = [], L = 0.2, seen = {}, q, r, k, i, j;
    for (q = -3; q <= 3; q++) for (r = -3; r <= 3; r++) for (k = 0; k < 6; k++) {
      var cx = L * 1.732 * (q + r / 2), cy = L * 1.5 * r, a = k / 6 * TAU + TAU / 12, x = cx + Math.cos(a) * L, y = cy + Math.sin(a) * L, key = Math.round(x * 100) + ',' + Math.round(y * 100);
      if (Math.sqrt(cx * cx + cy * cy) > 0.72 || seen[key]) continue;
      seen[key] = 1; nodes.push({ x: x, y: y, d: Math.sqrt(x * x + y * y) });
    }
    for (i = 0; i < nodes.length; i++) for (j = 0; j < i; j++) if (Math.abs(Math.sqrt(Math.pow(nodes[i].x - nodes[j].x, 2) + Math.pow(nodes[i].y - nodes[j].y, 2)) - L) < 0.01) edges.push([nodes[i], nodes[j]]);
    forms.scaffold = function (g, u, R, tone) {
      var s = sprite(tone), a = 1 - smooth((u - 1.9) / 1.3), turn = 0.22 * out(u / 3), c = Math.cos(turn), n = Math.sin(turn), loose = smooth((u - 1.5) / 1.6);
      nodes.forEach(function (o, k) {
        var e = out((u - o.d * 0.35) / 1.25), m = e * 1.05 + 0.03 * u, x = o.x * m, y = o.y * m;
        o.e = e; o.X = (x * c - y * n) * R; o.Y = (x * n + y * c + loose * loose * (0.1 + 0.16 * ((k * 0.618) % 1))) * R;
      });
      g.strokeStyle = TONE[tone]; g.lineWidth = Math.max(0.8, R * 0.012);
      edges.forEach(function (q) { var b = Math.min(q[0].e, q[1].e); if (b <= 0.04) return; g.globalAlpha = a * (1 - loose) * 0.6 * b; g.beginPath(); g.moveTo(q[0].X, q[0].Y); g.lineTo(q[1].X, q[1].Y); g.stroke(); });
      nodes.forEach(function (o, k) { lay(g, s, o.X, o.Y, R * 0.034 * (0.5 + 0.5 * o.e), a * smooth(o.e * 6) * (0.78 + 0.22 * Math.sin(u * 5 + k * 1.7))); });
    };
  })();
  forms.cell = function (g, u, R, tone) {
    var s = sprite(tone), a = 1 - smooth((u - 2.0) / 1.3), e = out(u / 1.6), fall = 0.04 * u * u, n = 38, loose = smooth((u - 1.7) / 1.5), i, w, q, inner = out((u - 0.28) / 1.5);
    g.strokeStyle = TONE[tone]; g.lineCap = 'round'; g.lineWidth = Math.max(0.8, R * 0.011);
    for (i = 0; i < n; i++) {
      w = i / n * TAU + 0.16 * u; q = (1 + 0.035 * Math.sin(3 * w + u * 1.7) + 0.02 * Math.sin(5 * w - u * 2.3)) * e * 0.93;
      var c = Math.cos(w), d = Math.sin(w), far = q * (1.02 + 0.05 * loose), near = q * (0.86 - 0.05 * loose), b = a * smooth(e * 5);
      g.globalAlpha = b * 0.6 * (1 - loose);
      g.beginPath(); g.moveTo(c * far * R, (d * far + fall) * R); g.lineTo(c * near * R, (d * near + fall) * R); g.stroke();
      lay(g, s, c * far * R, (d * far + fall) * R, R * 0.032 * (0.5 + 0.5 * e), b); lay(g, s, c * near * R, (d * near + fall) * R, R * 0.025 * (0.5 + 0.5 * e), b * 0.9);
    }
    if (inner <= 0) return;
    g.globalAlpha = a * 0.55; g.lineWidth = Math.max(0.8, R * 0.013); g.beginPath();
    for (i = 0; i <= 40; i++) { w = i / 40 * TAU; q = 0.31 * inner * (1 + 0.03 * Math.sin(2 * w - u * 1.4)); g.lineTo((0.07 * inner + Math.cos(w) * q) * R, (-0.05 * inner + Math.sin(w) * q + fall) * R); }
    g.stroke();
    lay(g, s, 0.12 * inner * R, (-0.1 * inner + fall) * R, R * 0.085 * inner, a * 0.95);
    for (i = 0; i < 9; i++) { w = i / 9 * TAU + 0.5 + 0.35 * u * (i % 2 ? 1 : -1) * 0.6; q = (0.5 + 0.13 * ((i * 0.618) % 1)) * inner; lay(g, s, Math.cos(w) * q * R, (Math.sin(w) * q + fall) * R, R * (0.02 + 0.016 * ((i * 0.37) % 1)), a * 0.85 * smooth(inner * 4)); }
  };
  var PETALS = [];
  (function () {
    var tones = ['violet', 'gold', 'magenta', 'coral', 'teal'], k, i, n;
    for (k = 0; k < 5; k++) for (i = 0, n = 10 + k * 5; i < n; i++) { var w = (i * 0.618 + k * 0.37) % 1, a = (i + (k % 2) * 0.5) / n * TAU - Math.PI / 2, far = (0.3 + k * 0.17) * (0.93 + 0.14 * w); PETALS.push({ tone: tones[k], ring: k, i: i, w: w, x: Math.cos(a) * far, y: Math.sin(a) * far }); }
  })();
  function petal(p, u) { return out((u - (4 - p.ring) * 0.07) / 1.7); }
  function streak(g, p, u, R, fall) {
    var e = petal(p, u), e0 = petal(p, u - 0.16) * 0.86, b = 0.45 * smooth(e * 5) * (1 - smooth((u - 0.8) / 0.9));
    if (e <= 0 || b <= 0) return;
    g.strokeStyle = TONE[p.tone]; g.globalAlpha = b; g.beginPath(); g.moveTo(p.x * e0 * R, (p.y * e0 + fall * 0.8) * R); g.lineTo(p.x * e * R, (p.y * e + fall) * R); g.stroke();
  }
  forms.flower = function (g, u, R) {
    var a = 1 - smooth((u - 3.0) / 1.4), white = smooth((u - 1.9) / 1.0), snow = sprite('white');
    g.lineCap = 'round'; g.lineWidth = Math.max(0.9, R * 0.0125);
    PETALS.forEach(function (p) {
      var e = petal(p, u), fall = 0.022 * u * u + white * white * (0.1 + 0.2 * p.w), x = p.x * e + white * 0.02 * Math.sin(u * 2.2 + p.i * 1.9), y = p.y * e + fall, z = R * (0.021 + 0.004 * p.ring), b = smooth(e * 5);
      if (e <= 0) return;
      streak(g, p, u, R, fall);
      lay(g, sprite(p.tone), x * R, y * R, z, a * b * (1 - white));
      lay(g, snow, x * R, y * R, z * 0.86, a * white * (0.85 + 0.15 * Math.sin(u * 3 + p.i)));
    });
  };
  var on = null;
  function board(cls, into, w, h, k) { var c = decor('canvas', cls, into); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = px(w); c.style.height = px(h); return c; }
  function middle(el, x, y, side) { el.style.transform = 'translate(' + px(x - side / 2) + ',' + px(y - side / 2) + ')'; }
  function later(s, what, sure) { on.due.push({ t: s, what: what, sure: sure }); }
  function open(o) {
    var side = Math.ceil(o.R * 2.5), k = sharp(side > 520 ? 1.5 : 2), el = board('fw-bloom', on.layer, side, side, k), g = el.getContext('2d'), t0 = on.now, life = o.form === 'flower' ? 4.5 : 3.4;
    middle(el, o.x, o.y, side);
    on.blooms.push(function () {
      var u = on.now - t0;
      if (u > life) { el.remove(); return false; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); g.setTransform(k, 0, 0, k, side / 2 * k, side / 2 * k);
      forms[o.form](g, u, o.R, o.tone, o.seed || 1);
      return true;
    });
  }
  function fly(tone, r, frames, how) {
    var c = board('fw-cell', on.layer, r * 4.8, r * 4.8, sharp(2)), a;
    c.getContext('2d').drawImage(sprite(tone), 0, 0, c.width, c.height);
    how.fill = 'both'; a = c.animate(frames, how); a.onfinish = function () { c.remove(); };
  }
  function to(x, y, r) { return 'translate(' + px(x - r * 2.4) + ',' + px(y - r * 2.4) + ')'; }
  function rise(o) {
    var long = o.long, n = 26, size = o.size, bend = o.bend, frames = [], i, q;
    function path(p) { var e = 1 - Math.pow(1 - p, 2.1); return [o.x0 + (o.x - o.x0) * e + Math.sin(e * Math.PI) * bend, o.y0 + (o.y - o.y0) * e]; }
    for (i = 0; i <= n; i++) { q = path(i / n); frames.push({ transform: to(q[0], q[1], size) + ' scale(' + (i === n ? 1.25 : 0.7 + 0.3 * Math.min(1, i / 5)) + ')', opacity: Math.min(1, i / 2), offset: i / n }); }
    fly(o.tone, size, frames, { duration: long });
    for (i = 1; i < 15; i++) {
      var p = i / 15 * 0.94, at = path(p), r = size * (0.42 - 0.012 * i), jig = ((i * 0.618) % 1 - 0.5) * size * 1.5;
      fly(o.tone, r, [{ transform: to(at[0], at[1], r) + ' scale(1)', opacity: 0 }, { opacity: 0.75, offset: 0.12 }, { transform: to(at[0] + jig, at[1] + 12 + size, r) + ' scale(.35)', opacity: 0 }], { duration: 760, delay: p * long, easing: 'ease-out' });
    }
    later(on.now + long / 1000, function () { open(o); }, true);
  }
  function tick(real) {
    var i, todo;
    if (!on) return;
    on.raf = win.requestAnimationFrame(tick);
    on.t0 = on.t0 === null ? real - on.from * 1000 : on.t0;
    on.now = (real - on.t0) / 1000;
    todo = on.due.filter(function (d) { return d.t <= on.now; }).sort(function (a, b) { return a.t - b.t; });
    on.due = on.due.filter(function (d) { return d.t > on.now; });
    for (i = 0; on && i < todo.length; i++) todo[i].what();
    if (!on) return;
    on.blooms = on.blooms.filter(function (f) { return f(); });
  }
  function start(layer, end, from) {
    stop();
    on = { layer: layer, end: end, from: from || 0, t0: null, now: from || 0, blooms: [], due: [] };
    S.rest(true);
    on.raf = win.requestAnimationFrame(tick);
  }
  function stop(own) {
    var was = on;
    if (!was) return;
    on = null; win.cancelAnimationFrame(was.raf); S.rest(false);
    was.end(was.now, own);
  }
  var DUSK = [['#1C4A5A', '#123040'], ['#5A2A3E', '#34182E'], ['#4E1F54', '#2C1238'], ['#5C4636', '#33252C'], ['#3C2478', '#22144C']];
  function street(wide) {
    return wide ? [[-0.05, 0.16, 0.34, 0.62], [0.2, 0.46, 0.32, 0.68], [0.43, 0.08, 0.3, 0.64], [0.62, 0.5, 0.29, 0.62], [0.79, 0.2, 0.28, 0.66]] : [[-0.14, 0.14, 0.62, 0.52], [0.26, 0.5, 0.6, 0.56], [0.58, 0.18, 0.58, 0.52], [-0.2, 0.66, 0.56, 0.5], [0.72, 0.68, 0.5, 0.5]];
  }
  function town(c, w, h, rows, k) {
    var g = c.getContext('2d'), rnd = seeded(11), lights = [], u = Math.max(0.42, Math.min(1, h / 190));
    g.setTransform(k, 0, 0, k, 0, 0);
    rows.forEach(function (s, n) {
      var x = s[0] * w, y = s[1] * h, L = s[2] * w, T = s[3] * h, r = T / 2, tries = 0, holes = [], tone = FIVE[n], fill = g.createLinearGradient(0, y, 0, y + T);
      fill.addColorStop(0, DUSK[n][0]); fill.addColorStop(1, DUSK[n][1]);
      g.fillStyle = fill; g.beginPath(); g.arc(x + L - r, y + r, r, -Math.PI / 2, Math.PI / 2); g.arc(x + r, y + r, r, Math.PI / 2, Math.PI * 1.5); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(' + rgb(TONE[tone]) + ',.5)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x + r, y + r, r - 0.6, Math.PI * 1.2, Math.PI * 1.5); g.arc(x + L - r, y + r, r - 0.6, -Math.PI / 2, -Math.PI * 0.2); g.stroke();
      while (tries++ < 1500) {
        var p = [4, 5, 6, 7, 8, 10, 12, 14, 16][Math.floor(rnd() * 9)] * u, X = x + 8 + rnd() * (L - 16), Y = y + 8 + rnd() * (T - 16), cx = Math.min(Math.max(X, x + r), x + L - r);
        if (Math.sqrt((X - cx) * (X - cx) + (Y - y - r) * (Y - y - r)) > r - p - 5 * u || Y + p > h - 2) continue;
        if (holes.some(function (o) { return Math.sqrt((X - o[0]) * (X - o[0]) + (Y - o[1]) * (Y - o[1])) < p + o[2] + 4.5 * u; })) continue;
        holes.push([X, Y, p]);
      }
      holes.forEach(function (o) {
        var hidden = rows.slice(n + 1).some(function (q) { return o[0] > q[0] * w - 4 && o[0] < (q[0] + q[2]) * w + 4 && o[1] + o[2] > q[1] * h; }), light = rnd() < 0.62;
        g.fillStyle = '#0E0922'; g.beginPath(); g.arc(o[0], o[1], o[2], 0, TAU); g.fill();
        if (light && !hidden) lights.push({ x: o[0], y: o[1], r: o[2], warm: rnd() < 0.8, tone: tone });
      });
    });
    return lights;
  }
  function shine(g, o) {
    var c = o.warm ? '255,221,150' : rgb(TONE[o.tone]), w = g.createRadialGradient(o.x, o.y, o.r * 0.2, o.x, o.y, o.r * 2.3);
    w.addColorStop(0, 'rgba(' + c + ',.5)'); w.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = w; g.fillRect(o.x - o.r * 2.4, o.y - o.r * 2.4, o.r * 4.8, o.r * 4.8);
    w = g.createRadialGradient(o.x - o.r * 0.25, o.y - o.r * 0.3, 0, o.x, o.y, o.r); w.addColorStop(0, 'rgba(255,250,232,1)'); w.addColorStop(1, 'rgba(' + c + ',1)'); g.fillStyle = w; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.fill();
  }
  function stars(c, w, h, n, k) {
    var g = c.getContext('2d'), rnd = seeded(5), i, y, r;
    g.setTransform(k, 0, 0, k, 0, 0);
    for (i = 0; i < n; i++) { y = Math.pow(rnd(), 1.25) * h; r = 0.4 + rnd() * rnd() * 1.4; g.fillStyle = 'rgba(' + (rnd() < 0.2 ? rgb(TONE[FIVE[Math.floor(rnd() * 5)]]) : '236,230,255') + ',' + (0.25 + rnd() * 0.6) + ')'; g.beginPath(); g.arc(rnd() * w, y, r, 0, TAU); g.fill(); }
  }
  var dots = null;
  function digits(text) {
    var c = doc.createElement('canvas'), g = c.getContext('2d'), rtl = root.dir === 'rtl', W = c.width = 640, H = c.height = 230, big = H * (rtl ? 1.1 : 1.14), fat = H * (rtl ? 0.02 : 0.07), chars = text.split(''), at = [], all = 0, sizes, whole, left, foot, ink, gap;
    function measure() {
      g.font = (rtl ? '800 ' : '500 ') + big + 'px "' + (rtl ? 'Vazirmatn' : 'Bodoni Moda') + '", serif'; g.direction = 'ltr'; g.textAlign = 'left';
      sizes = chars.map(function (d) { var m = g.measureText(d); return [m.actualBoundingBoxLeft, m.actualBoundingBoxLeft + m.actualBoundingBoxRight + fat, m.actualBoundingBoxAscent]; });
      whole = sizes.reduce(function (t, q) { return t + q[1]; }, 0) + big * 0.09 * (chars.length - 1);
    }
    measure();
    if (whole > W - 4) { left = (W - 4) / whole; big *= left; fat *= left; measure(); }
    g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = fat; left = (W - whole) / 2; foot = H / 2 + Math.max.apply(null, sizes.map(function (q) { return q[2]; })) / 2;
    ink = chars.map(function (d, i) {
      var q = sizes[i], from = Math.round(left), at = [from + q[1] / 2], x, y, data;
      g.clearRect(0, 0, W, H); g.fillText(d, from + fat / 2 + q[0], foot); g.strokeText(d, from + fat / 2 + q[0], foot); data = g.getImageData(0, 0, W, H).data;
      for (y = 1; y < H; y += 3) for (x = from % 3; x < W; x += 3) if (data[(y * W + x) * 4 + 3] > 120) at.push([x, y]);
      left += q[1] + big * 0.09; all += at.length;
      return at;
    });
    if (all > W * H / 18) return { at: PETALS.map(function (p, i) { return [p.x * 0.32, p.y * 0.32, i]; }), gap: 0.026 };
    gap = Math.sqrt(all * 9 / 225 * 1.1547);
    ink.forEach(function (own, n) {
      var mid = own.shift(), cells = [], x, y, i;
      for (y = -20; y < 20; y++) for (x = -20; x < 20; x++) cells.push([mid + (x + (y % 2 ? 0.5 : 0)) * gap, H / 2 + y * gap * 0.866]);
      for (i = 0; i < 16; i++) {
        cells.forEach(function (q) { q[2] = q[3] = q[4] = 0; });
        own.forEach(function (p) { var best = 1e9, b; cells.forEach(function (q) { var a = q[0] - p[0], e = q[1] - p[1], s = a * a + e * e; if (s < best) { best = s; b = q; } }); if (b) { b[2]++; b[3] += p[0]; b[4] += p[1]; } });
        cells = cells.filter(function (q) { return q[2] > gap * gap * 0.0962 * (0.45 + 0.15 * Math.min(1, i / 11)); }).map(function (q) { return [q[3] / q[2], q[4] / q[2]]; });
        cells.forEach(function (q, j) { cells.slice(0, j).forEach(function (o) { var a = q[0] - o[0], e = q[1] - o[1], s = Math.sqrt(a * a + e * e) || 1, m = Math.max(0, 0.86 * gap - s) / s / 2; q[0] += a * m; q[1] += e * m; o[0] -= a * m; o[1] -= e * m; }); });
      }
      cells.forEach(function (q) { at.push([(q[0] - W / 2) / W, (q[1] - H / 2) / W, n]); });
    });
    return { at: at, gap: gap / W };
  }
  var back = null;
  function since(t) { return win.performance.now() - t; }
  function night(from, then, hand) {
    var layer = make('section', 'fw-night', body), w = win.innerWidth, h = win.innerHeight, small = w < 600, k = sharp(2), th = Math.round(small ? Math.min(150, h * 0.19) : Math.min(210, h * 0.26)), words = S.words(), born = win.performance.now(), had = doc.activeElement, turning = 0;
    var sky = board('fw-stars', layer, w, h - th * 0.6, k), hood = decor('div', 'fw-town', layer), base = board('', hood, w, th, k), glow = board('fw-stars', hood, w, th, k).getContext('2d'), title = decor('p', 'fw-title', layer), way = make('button', 'fw-back', layer), lights, used = 0;
    S.show(null);
    layer.setAttribute('aria-label', words.here); title.textContent = words.here; way.type = 'button'; way.textContent = words.fire_back;
    back = then || null;
    function away(ev) {
      if (since(born) < (ev.type === 'wheel' || ev.type === 'touchmove' ? 1200 : 700)) return;
      if (ev.type === 'keydown' && !((ev.code === 'KeyK' || /^k$/i.test(ev.key)) && (ev.ctrlKey || ev.metaKey))) {
        if (ev.ctrlKey || ev.metaKey || ev.altKey || !/^(.|Esc.*|Enter|Tab|Backspace|Delete|Arrow.*|Page.*|Home|End|Spacebar)$/.test(ev.key)) return;
        ev.preventDefault(); ev.stopPropagation();
        if (ev.repeat) return;
      }
      stop(hand || state() === 'once' || since(born) > 3000 || /^Esc/.test(ev.key) || way.contains(ev.target) ? true : 'early');
    }
    var ways = ['keydown', 'pointerdown', 'wheel', 'touchmove'], how = { capture: true, passive: false };
    start(layer, function (at, own) {
      var is;
      ways.forEach(function (t) { win.removeEventListener(t, away, how); }); win.removeEventListener('resize', turned); win.clearTimeout(turning);
      layer.classList.add('is-over'); if (own) layer.classList.add('is-quick');
      win.setTimeout(function () { layer.remove(); }, own ? 420 : 900);
      if (own === 'early') { mark('once'); clock = win.setTimeout(watch, 1000); } else if (own || at > 12) seen();
      S.turn();
      if (back) back();
      is = doc.activeElement;
      if (!is || is === body || layer.contains(is)) { if (had && doc.contains(had)) had.focus({ preventScroll: true }); else if (S.open()) card.focus({ preventScroll: true }); }
    }, from);
    ways.forEach(function (t) { win.addEventListener(t, away, how); });
    if (!hand) { layer.style.pointerEvents = 'none'; win.setTimeout(function () { layer.style.pointerEvents = ''; }, 700); }
    layer.addEventListener('click', function (ev) { ev.stopPropagation(); if (since(born) > 700 && on && on.layer === layer) stop(true); });
    function turned() {
      win.clearTimeout(turning);
      turning = win.setTimeout(function () { var t = back, late = on.now > 14; if (win.innerWidth === w) return; if (!late) back = null; stop(); if (!late) night(0, t, hand); }, 250);
    }
    win.addEventListener('resize', turned);
    later(19.2, function () { stop(); });
    try {
    dots = null;
    if (doc.fonts && doc.fonts.load) doc.fonts.load(root.dir === 'rtl' ? '800 90px Vazirmatn' : '500 90px "Bodoni Moda"', year()).then(function () { dots = digits(year()); }).catch(function () {   });
    stars(sky, w, h - th * 0.6, small ? 70 : 150, k);
    lights = town(base, w, th, street(!small), k); glow.setTransform(k, 0, 0, k, 0, 0);
    lights.sort(function (a, b) { return chance(a.x * 0.7 + a.y) - chance(b.x * 0.7 + b.y); }).forEach(function (o, i) { later(0.5 + i * 1.7 / lights.length, function () { shine(glow, o); }); });
    win.requestAnimationFrame(function () { layer.classList.add('is-on'); });
    S.say(words.fire_said);
    var top = h - th;
    function lamp(x) { var best = null; lights.forEach(function (o) { var d = Math.abs(o.x - x) + chance(o.x + used) * 40 + (o.gone ? 400 : 0); if (!best || d < best.d) best = { d: d, o: o }; }); used++; best.o.gone = true; return best.o; }
    function send(q) {
      var o = lamp(q[2] * w), R = R1 * q[4], x = q[2] * w, side, r;
      if (!small && q[0] > 11) {
        r = doc.createRange(); r.selectNodeContents(title);
        side = q[3] < 0.5 ? (w - wide_) / 2 : r.getBoundingClientRect().left;
        R = Math.min(R, side * 0.46); x = x < w / 2 ? Math.min(x, side - R * 1.1) : Math.max(x, w - side + R * 1.1);
      }
      rise({ tone: q[1], form: FORM[q[1]], R: R, x: x, y: q[3] * h, seed: used, x0: o.x, y0: top + o.y, size: Math.max(4, Math.min(8, o.r)), long: 1350 + 350 * (1 - q[3]), bend: q[2] < 0.5 ? 14 : -14 });
    }
    var R1 = small ? w * 0.27 : Math.min(200, h * 0.19, w * 0.125), show = small ?
      [[1.2, 'teal', 0.3, 0.3, 1], [2.5, 'coral', 0.7, 0.2, 1.05], [3.6, 'gold', 0.34, 0.5, 0.9], [4.5, 'magenta', 0.72, 0.44, 1], [5.2, 'violet', 0.31, 0.17, 0.95], [11.7, 'violet', 0.8, 0.1, 0.62], [12.6, 'teal', 0.24, 0.735, 0.6], [13.4, 'gold', 0.24, 0.1, 0.62], [14.2, 'magenta', 0.77, 0.74, 0.6], [15.0, 'coral', 0.55, 0.105, 0.62]] :
      [[1.3, 'teal', 0.27, 0.36, 1.05], [2.7, 'coral', 0.7, 0.27, 1.15], [3.8, 'gold', 0.47, 0.42, 1], [4.7, 'magenta', 0.86, 0.45, 0.95], [5.5, 'violet', 0.13, 0.25, 1.05], [11.5, 'gold', 0.13, 0.36, 1.05], [12.3, 'teal', 0.87, 0.3, 1.1], [13.2, 'magenta', 0.17, 0.62, 0.8], [14.0, 'coral', 0.84, 0.64, 0.82], [14.9, 'violet', 0.1, 0.2, 0.85], [15.6, 'gold', 0.91, 0.42, 0.8]];
    show.forEach(function (q) { later(q[0], function () { if (on.now - q[0] < 0.8) send(q); }); });
    var X = w / 2, Y = h * (small ? 0.33 : 0.37), far = small ? w * 0.47 : Math.min(h * 0.36, 380), wide_ = Math.min(small ? w * 0.9 : w * 0.62, far * 2.5);
    FIVE.forEach(function (tone, i) { later(6.2 + i * 0.3, function () {
      var o = lamp((0.3 + 0.1 * i) * w), size = small ? 6 : 8, frames = [], n = 40, j, long = 3.8 - i * 0.3;
      for (j = 0; j <= n; j++) {
        var p = j / n, s = p * long, up = 1 - Math.pow(1 - Math.min(1, s / 1.5), 2.2), t = 6.2 + i * 0.3 + s, a = i / 5 * TAU - Math.PI / 2 + (t - 8) * 1.5, r = (small ? 34 : 46) * (1 - smooth((t - 9.35) / 0.65));
        frames.push({ transform: to(o.x + (X + Math.cos(a) * r - o.x) * up, top + o.y + (Y + Math.sin(a) * r - top - o.y) * up, size), opacity: Math.min(1, j / 2), offset: p });
      }
      fly(tone, size, frames, { duration: long * 1000 });
    }); });
    later(10, function () { S.turn(); layer.classList.add('is-new'); S.say(words.here); on.blooms.push(newYear(layer, X, Y, far, wide_)); });
    } catch (e) { stop(); }
  }
  function year() { return S.digits(S.day().year, root.lang); }
  function newYear(layer, x, y, R, w) {
    var n = dots || digits(year()), side = Math.ceil(Math.max(R * 2.4, w * 1.1)), k = sharp(1.5), el = board('fw-bloom', layer, side, side, k), g = el.getContext('2d'), t0 = on.now, source, C;
    middle(el, x, y, side);
    n.at.sort(function (p, q) { return p[0] - q[0]; });
    source = n.at.map(function (q, i) { return PETALS[i % PETALS.length]; }).sort(function (p, q) { return p.x - q.x; });
    C = n.at.map(function (q, i) { return { p: source[i], X: q[0] * w, Y: q[1] * w, tone: FIVE[q[2] % 5], go: 1.35 + 0.75 * chance(i * 1.7), bend: (chance(i * 2.9) - 0.5) * 60, f: chance(i * 3.3) }; });
    return function () {
      var u = on.now - t0, r = Math.max(1.9, n.gap * w * 0.4), white = smooth((u - 6.7) / 0.9), gone = 1 - smooth((u - 8.2) / 1);
      if (u > 9.3) { el.remove(); return false; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, el.width, el.height); g.setTransform(k, 0, 0, k, side / 2 * k, side / 2 * k);
      g.lineCap = 'round'; g.lineWidth = Math.max(1, R * 0.011);
      if (u < 1.8) PETALS.forEach(function (p) { streak(g, p, u, R, 0); });
      C.forEach(function (c, i) {
        var e = petal(c.p, u), q = smooth((u - c.go) / 1.25), x = c.p.x * R * e, y = c.p.y * R * e + 0.012 * R * u * u * (1 - q), z = R * (0.021 + 0.004 * c.p.ring), b = smooth(e * 5);
        if (e <= 0) return;
        x += (c.X - x) * q + Math.sin(q * Math.PI) * c.bend * 0.5; y += (c.Y - y) * q + Math.sin(q * Math.PI) * c.bend * 0.35; z += (r - z) * q;
        if (white > 0) { y += white * white * (18 + 60 * c.f) * (u - 6.7) * 0.55; x += Math.sin(u * 2 + i) * 5 * white; }
        if (q < 1) lay(g, sprite(c.p.tone), x, y, z, b * (1 - q) * gone);
        if (white < 1) lay(g, sprite(c.tone), x, y, z * (1 + 0.06 * Math.sin(u * 3.2 + i * 2.1)), b * q * (1 - white));
        lay(g, sprite('white'), x, y, z * 0.9, white * gone);
      });
      return true;
    };
  }
  var KEY = 'fireworks', here = null, clock = 0, hushed = 0;
  function mark(v) { here = v + S.day().year; try { win.sessionStorage.setItem(KEY, here); } catch (e) {   } }
  function state() { var v = here; try { v = win.sessionStorage.getItem(KEY) || here; } catch (e) {   } return v && v.slice(4) === String(S.day().year) ? v.slice(0, 4) : null; }
  function seen() { mark('seen'); S.tell(KEY); }
  ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel', 'touchmove', 'scroll'].forEach(function (t) { win.addEventListener(t, function (ev) { if (t !== 'pointermove' || ev.buttons) hushed = win.performance.now(); }, { capture: true, passive: true }); });
  function busy() {
    return since(hushed) < (state() === 'once' ? 10000 : 2000) || !!doc.querySelector('[data-fd-draft]:not(.is-done)') || [].some.call(doc.querySelectorAll('dialog[open], .ttt-back, #site-menu.open, .nav-explore.open .nav-sub, .bk-nav.is-open'), function (e) { return e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; });
  }
  function watch() {
    var midnight = new Date(S.day().year, 0, 1).getTime(), left = midnight - Date.now() - 10000, was;
    win.clearTimeout(clock);
    if (S.born < midnight && !state()) mark('wait');
    if (!/wait|once/.test(state()) || S.off() || S.still() || on && on.layer.nodeName === 'SECTION') return;
    if (left > 0) { clock = win.setTimeout(watch, Math.min(left, 20000)); return; }
    if (left < -1810000 || doc.hidden) return;
    if (busy()) { watch.waited = true; clock = win.setTimeout(watch, 500); return; }
    if (watch.waited) { watch.waited = false; clock = win.setTimeout(watch, 900); return; }
    was = S.open() ? function () { S.show(card); } : null;
    night(left > -4000 ? -left / 1000 : 0, was);
  }
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { if (on) stop(); } else { watch.waited = true; win.clearTimeout(clock); clock = win.setTimeout(watch, 300); }
  });
  var start_ = null, wide = 0, flown = 0, spread = Math.random(), lamps = null, house = [];
  function dress() {
    var cells = card.querySelector('.sn-cells'), foot = card.querySelector('.sn-foot'), has = S.day().key === 1 && !S.still(), rtl = root.dir === 'rtl', sky, rows, w, h, k = sharp(2), g;
    if (on && (S.still() || on.layer.nodeName === 'DIV')) stop();
    card.classList.toggle('fw-card', has);
    if (!has) return;
    sky = make('div', 'fw-sky'); card.insertBefore(sky, card.firstChild); wide = w = sky.clientWidth; h = sky.clientHeight;
    stars(board('fw-stars', sky, w, h - 30, k), w, h - 30, 46, k);
    rows = street(true).map(function (r) { return rtl ? [1 - r[0] - r[2], r[1], r[2], r[3]] : r; });
    g = board('fw-streets', sky, w, 62, k); house = town(g, w, 62, rows, k); g = board('fw-streets', sky, w, 62, k).getContext('2d');
    lamps = function () { var t = win.performance.now(); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, 62); house.forEach(function (o) { g.globalAlpha = o.out ? clamp((t - o.out) / 400) : 1; if (g.globalAlpha) shine(g, o); }); };
    lamps();
    sky.appendChild(cells);
    [].forEach.call(cells.children, function (c, i) { var x = (i + 0.5) / 5; c.style.left = px((rtl ? 1 - x : x) * w - 15); c.style.top = px(h - 62 + rows[i][1] * 62 - 23); });
    start_ = make('button', 'sn-pill fw-start'); start_.type = 'button'; start_.setAttribute('data-do', 'fire'); start_.textContent = S.words().fire_start;
    foot.insertBefore(start_, foot.firstChild);
  }
  function inSky(from) {
    var sky = card.querySelector('.fw-sky');
    if (on && on.layer === sky) return;
    start(sky, function () { [].forEach.call(sky.querySelectorAll('.fw-bloom, .fw-cell'), function (e) { e.remove(); }); [].forEach.call(sky.querySelectorAll('.is-up'), function (e) { e.classList.remove('is-up'); }); }, from);
  }
  function launch(i, x, y, form, from) {
    x = root.dir === 'rtl' ? 1 - x : x;
    var sky = on.layer, b = sky.querySelectorAll('.sn-cell')[i], r = sky.getBoundingClientRect(), q = b.getBoundingClientRect(), w = r.width, h = r.height;
    if (!from) { b.classList.add('is-up'); win.clearTimeout(b.back); b.back = win.setTimeout(function () { b.classList.remove('is-up'); }, 1500); }
    rise({ tone: FIVE[i], form: form || FORM[FIVE[i]], R: h * (form ? 0.42 : from ? 0.25 : 0.3), x: x * w, y: y * h, seed: ++flown, x0: from ? from.x : q.left - r.left + q.width / 2, y0: from ? h - 62 + from.y : q.top - r.top + q.height / 2, size: from ? 5 : 6, long: 1150, bend: x < 0.5 ? 6 : -6 });
  }
  function neighbor(i) {
    var t = win.performance.now(), all = house.filter(function (o) { return o.tone === FIVE[i] && o.x > 6 && o.x < wide - 6; }), home = all.filter(function (o) { return !(o.out > t); }).sort(function (a, b) { return b.r - a.r; }), o;
    o = home[Math.floor(Math.random() * Math.min(3, home.length))] || all.sort(function (a, b) { return a.out - b.out; })[0];
    if (!o) return null;
    o.out = t + 2600; lamps(); [2700, 2800, 2900, 3010].forEach(function (m) { win.setTimeout(lamps, m); });
    return o;
  }
  function opened(is) {
    if (!is) { if (on && on.layer.className === 'fw-sky') stop(); return; }
    if (!card.querySelector('.fw-sky')) return;
    inSky();
    [[1, 0, 0.19, 0.4], [2.55, 3, 0.74, 0.3], [4.1, 1, 0.42, 0.5], [5.65, 4, 0.84, 0.5], [7.2, 2, 0.32, 0.29], [8.85, 3, 0.5, 0.43, 'flower'], [12, 4, 0.82, 0.36], [12.9, 0, 0.18, 0.42], [13.8, 2, 0.5, 0.3], [14.7, 1, 0.28, 0.5], [15.6, 3, 0.76, 0.3]].forEach(function (q) { later(q[0], function () { launch(q[1], q[2], q[3], q[4]); }); });
    later(20, function () { stop(); });
  }
  function pressed(b) {
    var i = [].indexOf.call(card.querySelectorAll('.fw-sky .sn-cell'), b), t, away, ring;
    if (b === start_) { night(0, function () { S.show(card); if (start_) start_.focus({ preventScroll: true }); }, true); return true; }
    if (i < 0) return false;
    if (since(b.hit || -1e5) < 120) return true;
    b.hit = win.performance.now();
    if (!on) inSky();
    t = on.now; on.due = on.due.filter(function (d) { return d.sure; });
    away = b.classList.contains('is-up');
    if (away) { ring = decor('span', 'fw-knock', b); ring.style.color = TONE[FIVE[i]]; ring.addEventListener('animationend', ring.remove); }
    launch(i, 0.14 + 0.72 * ((flown * 0.755 + spread) % 1), 0.28 + 0.24 * ((flown * 0.57 + spread) % 1), null, away ? neighbor(i) : null);
    later(t + 5.2, function () { stop(); });
    S.say(S.words().celebrate);
    return true;
  }
  win.addEventListener('resize', function () { var sky = card.querySelector('.fw-sky'); if (sky && sky.clientWidth !== wide) S.paint(); });
  watch();
  return { dress: dress, opened: opened, pressed: pressed, seen: function () { mark('seen'); }, stop: stop, night: night, watch: watch };
};
