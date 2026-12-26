(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  if (!doc.querySelector || !window.requestAnimationFrame) return;
  var TAU = Math.PI * 2;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var TONES_DARK = [[94, 214, 200], [255, 138, 120], [240, 123, 190], [230, 195, 106], [185, 140, 255]];
  var TONES_LIGHT = [[14, 138, 131], [226, 85, 63], [179, 45, 122], [201, 140, 22], [101, 39, 217]];
  var SKIN = {
    dark:  { cross: [239, 232, 248], tones: TONES_DARK, dish: ['#3A1E6E', '#1A0E33', '#0C0618'], grid: 'rgba(230,195,106,0.9)',
             soft: 'rgba(230,195,106,', contour: '#E6C36A', lineA: 0.29, contourK: 0.5, rimA: 0.95 },
    light: { cross: [23, 18, 43], tones: TONES_LIGHT, dish: ['#D2BCFA', '#ECE3FF', '#FCFAFF'], grid: 'rgba(74,31,168,0.9)',
             soft: 'rgba(74,31,168,', contour: '#6527D9', lineA: 0.42, contourK: 0.7, rimA: 0.95 }
  };
  var KIND_TONE = [0, 1, 2, 4], GOLD = 3;
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  var paths = [];
  var firstRunDone = false;
  function dark() {
    var set = root.getAttribute('data-theme');
    return set === 'dark' || (set !== 'light' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function clamp01(p) { return p < 0 ? 0 : p > 1 ? 1 : p; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function cell(ctx, x, y, r, color, alpha) {
    if (alpha <= 0.01 || r <= 0.2) return;
    var glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
    glow.addColorStop(0, rgba(color, 0.42 * alpha));
    glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(color, 0.78 * alpha);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * alpha) + ')';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.62 * alpha) + ')';
    ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.18, r * 0.36, 0, TAU); ctx.fill();
  }
  function halo(ctx, x, y, r, color, a, size) {
    if (a <= 0.01) return;
    var g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * size);
    g.addColorStop(0, rgba(color, 0.7 * a)); g.addColorStop(0.45, rgba(color, 0.28 * a)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * size, 0, TAU); ctx.fill();
  }
  function prep(canvas) {
    var k = Math.min(window.devicePixelRatio || 1, 2), w = Math.round((canvas.clientWidth || 340) * k);
    if (canvas.width !== w || canvas.height !== w) { canvas.width = w; canvas.height = w; }
    var ctx = canvas.getContext('2d'); ctx.setTransform(w / 600, 0, 0, w / 600, 0, 0); return ctx;
  }
  function dish(ctx, K) {
    ctx.clearRect(0, 0, 600, 600);
    var g = ctx.createRadialGradient(300, 276, 0, 300, 300, 330);
    g.addColorStop(0, K.dish[0]); g.addColorStop(0.55, K.dish[1]); g.addColorStop(1, K.dish[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(300, 300, 290, 0, TAU); ctx.fill();
    var iri = ctx.createLinearGradient(0, 0, 600, 600);
    iri.addColorStop(0, '#B57BFF'); iri.addColorStop(0.35, '#5ED6C8'); iri.addColorStop(0.68, '#FF8A78'); iri.addColorStop(1, '#E6C36A');
    ctx.save(); ctx.beginPath(); ctx.arc(300, 300, 288, 0, TAU); ctx.clip(); ctx.lineCap = 'round';
    paths.forEach(function (p, i) {
      if (!p) return;
      if (i < 4) { ctx.strokeStyle = iri; ctx.lineWidth = 1.5; ctx.globalAlpha = K.lineA; }
      else { ctx.strokeStyle = K.contour; ctx.lineWidth = i < 7 ? 1 : 1.4; ctx.globalAlpha = K.contourK * [0.3, 0.2, 0.1, 0.3, 0.3, 0.2][i - 4]; }
      ctx.stroke(p);
    });
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.strokeStyle = iri; ctx.lineWidth = 4.5; ctx.globalAlpha = K.rimA;
    ctx.beginPath(); ctx.arc(300, 300, 290 - 2.25, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  function ok(p, i, v) {
    var r = i >> 2, c = i & 3, br = r & 2, bc = c & 2;
    for (var k = 0; k < 4; k++) {
      var a = r * 4 + k, b = k * 4 + c, d = (br + (k >> 1)) * 4 + bc + (k & 1);
      if ((a !== i && p[a] === v) || (b !== i && p[b] === v) || (d !== i && p[d] === v)) return false;
    }
    return true;
  }
  function count(p, limit) {
    var n = 0;
    (function go() {
      if (n >= limit) return;
      var i = p.indexOf(0);
      if (i < 0) { n++; return; }
      for (var v = 1; v <= 4; v++) if (ok(p, i, v)) { p[i] = v; go(); p[i] = 0; }
    })();
    return n;
  }
  function solved() {
    var map = shuffle([1, 2, 3, 4]);
    var g = [1, 2, 3, 4, 3, 4, 1, 2, 2, 1, 4, 3, 4, 3, 2, 1].map(function (v) { return map[v - 1]; });
    function rows(a, b) { for (var c = 0; c < 4; c++) { var x = g[a * 4 + c]; g[a * 4 + c] = g[b * 4 + c]; g[b * 4 + c] = x; } }
    function cols(a, b) { for (var r = 0; r < 4; r++) { var x = g[r * 4 + a]; g[r * 4 + a] = g[r * 4 + b]; g[r * 4 + b] = x; } }
    if (Math.random() < 0.5) rows(0, 1); if (Math.random() < 0.5) rows(2, 3);
    if (Math.random() < 0.5) cols(0, 1); if (Math.random() < 0.5) cols(2, 3);
    if (Math.random() < 0.5) { rows(0, 2); rows(1, 3); } if (Math.random() < 0.5) { cols(0, 2); cols(1, 3); }
    return g;
  }
  function puzzle(hard) {
    var sol = solved(), p = sol.slice(), left = 16, keep = hard ? 4 : 8, order = [];
    for (var i = 0; i < 16; i++) order.push(i);
    shuffle(order).forEach(function (i) {
      if (left <= keep) return;
      var v = p[i]; p[i] = 0;
      if (count(p.slice(), 2) === 1) left--; else p[i] = v;
    });
    return { sol: sol, given: p, hard: !!hard };
  }
  var COUNT_AT = { 1: [[0, 0]], 2: [[-13, -13], [13, 13]], 3: [[0, -15], [-14, 11], [14, 11]], 4: [[-14, -14], [14, -14], [-14, 14], [14, 14]] };
  function kind(ctx, K, x, y, v, tone, k, alpha) {
    var at = COUNT_AT[v];
    for (var i = 0; i < at.length; i++) cell(ctx, x + at[i][0] * k, y + at[i][1] * k, (v === 1 ? 14 : 11) * k, K.tones[tone], alpha);
  }
  function goldSquare(ctx, K, x, y, v, grow, glowA, sw) {
    var at = COUNT_AT[v], r = (v === 1 ? 14 : 11), gi = at.length - 1;
    for (var i = 0; i < at.length; i++) {
      if (i === gi) continue;
      cell(ctx, x + at[i][0] * sw, y + at[i][1] * sw, r * sw * (0.4 + 0.6 * grow), K.tones[GOLD], grow);
    }
    var gx = x + at[gi][0] * sw, gy = y + at[gi][1] * sw;
    halo(ctx, gx, gy, r, K.tones[GOLD], glowA * 0.6, 2.5);
    cell(ctx, gx, gy, r * sw, K.tones[GOLD], 1);
  }
  var NAME_GOLD = '<svg class="gc-mk" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="6.5" fill="currentColor"/><circle cx="10" cy="10" r="2.2" fill="rgba(255,255,255,.7)"/></svg>';
  function build(box, t, lang, onClose) {
    var P, board, sel = 0, over = false, raf = 0, anim = null, sparks = [], gold = -1;
    var hint = -1, visit = null, autoDone = false;
    var moves = 0, stuckSq = -1, stuckAt = 0;
    function K() { return SKIN[dark() ? 'dark' : 'light']; }
    function num(n) { var s = String(n); return DIGITS[lang] ? s.replace(/[0-9]/g, function (c) { return DIGITS[lang].charAt(+c); }) : s; }
    function centre(i) { return { x: 165 + (i % 4) * 90, y: 165 + Math.floor(i / 4) * 90 }; }
    var WAIT = { x: 300, y: 548 };
    var SEP = lang === 'en' ? ', ' : '\u060C ';
    var nameParts = t.name_marked.split('{g}'), cut = nameParts[0].lastIndexOf(' ');
    var nameHtml = esc(nameParts[0].slice(0, cut + 1)) + '<span class="gc-end">' + esc(nameParts[0].slice(cut + 1)) + NAME_GOLD + '</span>' + esc(nameParts[1] || '');
    box.innerHTML =
      '<div class="ttt-head"><h2 class="ttt-title" id="gc-title" aria-label="' + esc(t.name) + '">' +
      '<span class="ttt-word" aria-hidden="true">' + nameHtml + '</span><span class="ttt-sub" aria-hidden="true">' + esc(t.name_sub) + '</span></h2>' +
      '<button type="button" class="ttt-x" data-close aria-label="' + esc(t.close) + '"><span aria-hidden="true">✕</span></button></div>' +
      '<p class="ttt-intro">' + esc(t.intro) + '</p>' +
      '<div class="ttt-bowl gc-bowl"><canvas width="600" height="600" aria-hidden="true"></canvas><div class="gc-grid" role="group" aria-label="' + esc(t.board) + '"></div>' +
      '<button type="button" class="gc-goldbtn" aria-label="' + esc(t.gold_button) + '"></button></div>' +
      '<p class="ttt-status"></p><p class="ttt-note gc-note"></p>' +
      '<p class="vh" aria-live="polite" aria-atomic="true" data-say></p>' +
      '<div class="ttt-actions"><button type="button" class="ttt-btn ttt-btn-solid" data-new>' + esc(t['new']) + '</button>' +
      '<button type="button" class="ttt-btn" data-close>' + esc(t.close) + '</button></div>';
    var $ = function (s) { return box.querySelector(s); };
    var canvas = $('canvas'), grid = $('.gc-grid'), status = $('.ttt-status'), note = $('.gc-note'), live = $('[data-say]'), goldBtn = $('.gc-goldbtn');
    var squares = [];
    function lastLine(v) { return v === 1 ? 0 : v === 2 ? 1 : 2; }
    function sqName(i) { return t.square.replace('{r}', num((i >> 2) + 1)).replace('{c}', num((i & 3) + 1)); }
    function isDead(i) {
      if (board[i]) return false;
      for (var v = 1; v <= 4; v++) if (ok(board, i, v)) return false;
      return true;
    }
    function deadSquares() { var d = []; for (var i = 0; i < 16; i++) if (isDead(i)) d.push(i); return d; }
    function label(i) {
      var s = sqName(i) + ': ';
      if (over && i === gold) return s + t.gold_in[lastLine(P.sol[i])];
      s += board[i] ? t.kinds[board[i] - 1] + (P.given[i] ? SEP + t.given : '') : t.empty;
      if (!over && isDead(i)) s += SEP + t.stuck_square + (hint < 0 ? SEP + t.stuck_ask : '');
      if (!over && i === hint) s += SEP + t.hint_here;
      return s;
    }
    function clashes() {
      var bad = {};
      for (var i = 0; i < 16; i++) if (board[i] && !P.given[i] && !ok(board, i, board[i])) bad[i] = true;
      return bad;
    }
    function hintSpot(i) { var c = centre(i); return { x: c.x + 28, y: c.y - 28 }; }
    var GO = 650, STAY = 900, HOP = 420;
    function arc(f, to, p) {
      var e = ease(clamp01(p)), u = 1 - e, mx = (f.x + to.x) / 2 + 40, my = Math.min(f.y, to.y) - 50;
      return { x: u * u * f.x + 2 * u * e * mx + e * e * to.x, y: u * u * f.y + 2 * u * e * my + e * e * to.y };
    }
    function goldPos(now) {
      if (visit) {
        var s = now - visit.t0;
        if (visit.hop) { if (s < HOP) return { x: WAIT.x, y: WAIT.y - 16 * Math.sin(Math.PI * s / HOP) }; }
        else {
          var at = hintSpot(visit.to);
          if (s < GO) return arc(WAIT, at, s / GO);
          if (s < GO + STAY) return at;
          if (s < GO + STAY + GO) return arc(at, WAIT, (s - GO - STAY) / GO);
        }
        visit = null;
      }
      return WAIT;
    }
    function markShown(now) { return hint >= 0 && !(visit && !visit.hop && now - visit.t0 < GO); }
    function goVisit(to) {
      hint = to;
      visit = reduce ? null : { to: to, t0: window.performance.now() };
      if (visit) loop();
    }
    function hopHere() { visit = reduce ? null : { hop: true, t0: window.performance.now() }; if (visit) loop(); }
    function swell(i, e) {
      if (!over || reduce || e > 90) return 1;
      var g = centre(gold), c = centre(i), d = Math.hypot(c.x - g.x, c.y - g.y), local = e - 1.3 - d / 330, len = 0.4;
      return local > 0 && local < len ? 1 + 0.16 * Math.sin(Math.PI * local / len) : 1;
    }
    function ring(ctx, k, e) {
      if (!over || reduce || e < 1.3 || e > 2.5) return;
      var p = (e - 1.3) / 1.2, g = centre(gold), r = 20 + p * 330, a = 0.85 * (1 - p);
      ctx.save(); ctx.beginPath(); ctx.arc(300, 300, 286, 0, TAU); ctx.clip(); ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (var q = 0; q < 5; q++) { ctx.strokeStyle = rgba(k.tones[q], a); ctx.beginPath(); ctx.arc(g.x, g.y, r, q * TAU / 5 + p * 1.2, (q + 1) * TAU / 5 + p * 1.2 - 0.06); ctx.stroke(); }
      ctx.restore();
    }
    function roundBox(ctx, x, y) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - 39, y - 39, 78, 78, 12); else ctx.rect(x - 39, y - 39, 78, 78); }
    function draw(now) {
      var ctx = prep(canvas), k = K(), i, c, bad = clashes();
      dish(ctx, k);
      for (i = 0; i < 16; i++) {
        c = centre(i);
        if (P.given[i] || (i === sel && !over)) { ctx.fillStyle = k.soft + (P.given[i] ? '0.10)' : '0.20)'); roundBox(ctx, c.x, c.y); ctx.fill(); }
      }
      ctx.strokeStyle = k.grid; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(300, 122); ctx.lineTo(300, 478); ctx.moveTo(122, 300); ctx.lineTo(478, 300); ctx.stroke();
      ctx.lineWidth = 1.1; ctx.globalAlpha = 0.55;
      [210, 390].forEach(function (p) { ctx.beginPath(); ctx.moveTo(p, 126); ctx.lineTo(p, 474); ctx.moveTo(126, p); ctx.lineTo(474, p); ctx.stroke(); });
      ctx.globalAlpha = 1;
      var e = anim ? (now - anim.t0) / 1000 : (over ? 99 : -1);
      for (i = 0; i < 16; i++) {
        c = centre(i);
        if (over && i === gold) continue;
        if (!board[i]) {
          if (!over && isDead(i)) {
            ctx.save(); ctx.strokeStyle = rgba(k.cross, 0.9); ctx.lineWidth = 2.2; ctx.setLineDash([2, 6]); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(c.x, c.y, 29, 0, TAU); ctx.stroke(); ctx.restore();
          }
          continue;
        }
        kind(ctx, k, c.x, c.y, board[i], KIND_TONE[board[i] - 1], swell(i, e), 1);
        if (bad[i]) { ctx.save(); ctx.strokeStyle = rgba(k.cross, 0.95); ctx.lineWidth = 2; ctx.setLineDash([3, 6]); roundBox(ctx, c.x, c.y); ctx.stroke(); ctx.restore(); }
      }
      if (over) {
        var to = centre(gold), v = P.sol[gold];
        if (e < 1.1) {
          var p = ease(clamp01(e / 1.1)), u = 1 - p, mx = (WAIT.x + to.x) / 2 + 120, my = (WAIT.y + to.y) / 2 + 30;
          var at = COUNT_AT[v][COUNT_AT[v].length - 1], tx = to.x + at[0], ty = to.y + at[1];
          cell(ctx, u * u * WAIT.x + 2 * u * p * mx + p * p * tx, u * u * WAIT.y + 2 * u * p * my + p * p * ty, 10 + 1 * p, k.tones[GOLD], 1);
        } else {
          var grow = reduce ? 1 : clamp01((e - 1.1) / 0.4), sw = reduce ? 1 : 1 + 0.1 * Math.max(0, 1 - (e - 1.1) / 0.5) * Math.sin((e - 1.1) * 14);
          var glowA = reduce ? 1 : clamp01((e - 1.6) / 0.8);
          goldSquare(ctx, k, to.x, to.y, v, grow, glowA, sw * swell(gold, e));
        }
      } else {
        if (markShown(now)) { var m = hintSpot(hint); cell(ctx, m.x, m.y, 6, k.tones[GOLD], 1); }
        var q = goldPos(now);
        cell(ctx, q.x, q.y, 10, k.tones[GOLD], 1);
      }
      ring(ctx, k, e);
      sparks.forEach(function (s) {
        var q2 = (now - s.t0) / s.dur; if (q2 <= 0 || q2 >= 1) return;
        var m2 = 1 - Math.pow(1 - q2, 3), a = q2 < 0.55 ? 1 : 1 - (q2 - 0.55) / 0.45, sc = q2 < 0.55 ? 0.3 + 0.7 * (q2 / 0.55) : 1 - 0.3 * ((q2 - 0.55) / 0.45);
        cell(ctx, s.x + s.dx * m2, s.y + s.dy * m2, s.r * sc, k.tones[s.c], a);
      });
    }
    function burst(x, y, n, dMin, dSpan, dur, delay) {
      var t0 = window.performance.now() + delay;
      for (var q = 0; q < n; q++) {
        var angle = (q / n) * TAU + (q % 2 ? 0.18 : -0.12), dist = dMin + (q * 13) % dSpan;
        sparks.push({ x: x, y: y, dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist, r: 6 + (q * 7) % 6, c: q % 5, t0: t0 + (q % 3) * 20, dur: dur });
      }
    }
    function loop() {
      window.cancelAnimationFrame(raf);
      (function frame() {
        var now = window.performance.now(); draw(now);
        sparks = sparks.filter(function (s) { return now < s.t0 + s.dur; });
        if ((anim && now - anim.t0 < anim.len) || sparks.length || visit) raf = window.requestAnimationFrame(frame); else { anim = null; draw(now); }
      })();
    }
    function refresh() {
      squares.forEach(function (b, i) { b.setAttribute('aria-label', label(i)); b.setAttribute('aria-disabled', P.given[i] || over ? 'true' : 'false'); });
      goldBtn.hidden = over;
      if (!anim && !visit) draw(window.performance.now());
    }
    function say(s, n, extra, spoken) { status.textContent = s; note.textContent = n || ''; live.textContent = (extra ? extra + ' ' : '') + (spoken || s) + (n ? ' ' + n : ''); }
    function win(i) {
      over = true; gold = i; hint = -1; visit = null;
      var now = window.performance.now(), c = centre(gold);
      if (!reduce) {
        anim = { t0: now, len: 3300 };
        sparks = [];
        burst(c.x, c.y, 8, 40, 26, 600, 1250);
        burst(300, 300, 26, 110, 120, 950, 2350);
      }
      say(t.won[lastLine(P.sol[gold])], (P.hard ? t.was_hard : t.was_easy) + ' ' + t.after);
      refresh(); loop();
    }
    function blocker(e) {
      var v = P.sol[e], best = -1, bd = 1e9, c = centre(e);
      for (var i = 0; i < 16; i++) {
        if (i === e || board[i] !== v) continue;
        var same = (i >> 2) === (e >> 2) || (i & 3) === (e & 3) || (((i >> 3) === (e >> 3)) && (((i & 3) >> 1) === ((e & 3) >> 1)));
        if (!same) continue;
        var d = centre(i), dd = Math.hypot(d.x - c.x, d.y - c.y); if (dd < bd) { bd = dd; best = i; }
      }
      return best;
    }
    function check(spoken) {
      var bad = clashes(), n = 0, empties = [], dead = deadSquares();
      for (var i = 0; i < 16; i++) { if (bad[i]) n++; if (!board[i]) empties.push(i); }
      if (!n && empties.length === 1 && !dead.length) { win(empties[0]); return; }
      if (!dead.length) { stuckSq = -1; autoDone = false; }
      else if (dead.indexOf(stuckSq) < 0) { stuckSq = dead[0]; stuckAt = moves; autoDone = false; }
      var to = (!n && dead.length && !autoDone && moves - stuckAt >= 2) ? blocker(stuckSq) : -1;
      if (to >= 0) { autoDone = true; goVisit(to); }
      refresh();
      if (n) say(t.clash, '', spoken);
      else if (dead.length) say(t.stuck, to >= 0 ? t.hint : t.stuck_note, spoken, t.stuck_spoken.replace('{sq}', sqName(stuckSq)) + (to >= 0 ? ' ' + t.hint_spoken.replace('{sq}', sqName(to)) : ''));
      else say(t.go, '', spoken);
    }
    function set(i, v) {
      if (over || P.given[i]) return;
      if (i === hint) hint = -1;
      sel = i; board[i] = v; moves++; check(v ? t.kinds[v - 1] + '.' : t.empty + '.');
    }
    function start() {
      var hard = firstRunDone ? Math.random() < 0.5 : true; firstRunDone = true;
      P = puzzle(hard); board = P.given.slice(); over = false; anim = null; sparks = []; gold = -1; hint = -1; visit = null; autoDone = false; moves = 0; stuckSq = -1;
      sel = board.indexOf(0);
      say(t.go); refresh();
    }
    for (var n = 0; n < 16; n++) (function (i) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'gc-sq'; grid.appendChild(b); squares.push(b);
      b.addEventListener('click', function () {
        if (!over && !P.given[i]) set(i, (board[i] + 1) % 5); else { sel = i; refresh(); }
      });
      b.addEventListener('focus', function () { sel = i; if (!anim && !visit) draw(window.performance.now()); });
      b.addEventListener('keydown', function (ev) {
        var k = ev.key, j = -1;
        if (k === 'ArrowLeft') j = (i & 3) ? i - 1 : i; else if (k === 'ArrowRight') j = (i & 3) < 3 ? i + 1 : i;
        else if (k === 'ArrowUp') j = i > 3 ? i - 4 : i; else if (k === 'ArrowDown') j = i < 12 ? i + 4 : i;
        else if (/^[1-4]$/.test(k)) { ev.preventDefault(); set(i, +k); return; }
        else if (k === '0' || k === 'Backspace' || k === 'Delete') { ev.preventDefault(); set(i, 0); return; }
        if (j >= 0) { ev.preventDefault(); squares[j].focus(); }
      });
    })(n);
    goldBtn.addEventListener('click', function () {
      if (over) return;
      var bad = Object.keys(clashes()).length, dead = deadSquares();
      if (!bad && dead.length) {
        if (dead.indexOf(stuckSq) < 0) { stuckSq = dead[0]; stuckAt = moves; }
        var to = blocker(stuckSq);
        if (to >= 0) {
          autoDone = true; goVisit(to); refresh();
          status.textContent = t.stuck; note.textContent = t.hint;
          live.textContent = t.hint_spoken.replace('{sq}', sqName(to));
          return;
        }
      }
      hopHere(); note.textContent = t.gold_none; live.textContent = t.gold_none;
    });
    $('[data-new]').addEventListener('click', function () { start(); squares[sel].focus(); });
    each(box.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', function () { onClose(); }); });
    start();
    return {
      squares: squares,
      first: function () { return squares[sel] || squares[0]; },
      redraw: function () { if (!anim && !visit) draw(window.performance.now()); },
      isOver: function () { return over; },
      stop: function () { window.cancelAnimationFrame(raf); },
      state: function () { return { board: board.slice(), given: P.given.slice(), hard: P.hard, mark: hint, visiting: !!(visit && !visit.hop), hopping: !!(visit && visit.hop), cameByItself: autoDone, moves: moves, over: over, gold: gold, stuck: deadSquares() }; }
    };
  }
  function lines(then) {
    function use() {
      if (window.SiteDish && !paths.length) paths = window.SiteDish.map(function (d) { try { return new Path2D(d); } catch (e) { return null; } });
      then();
    }
    if (window.SiteDish) { use(); return; }
    var me = doc.querySelector('script[src*="gold.js"]');
    if (!me) return;
    var s = doc.createElement('script');
    s.src = me.src.replace(/gold\.js(\?.*)?$/, 'dish-lines.js');
    s.onload = use;
    doc.head.appendChild(s);
  }
  var openNow = null, nowGame = null;
  function open(opener, DATA, closed) {
    if (openNow) return;
    var lang = root.getAttribute('data-nf') || root.lang || 'en';
    var t = (DATA[lang] || DATA.en).gold;
    var back = doc.createElement('div'); back.className = 'ttt-back';
    var box = doc.createElement('div'); box.className = 'ttt gc';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'gc-title');
    box.lang = lang; box.dir = lang === 'en' ? 'ltr' : 'rtl';
    back.appendChild(box); doc.body.appendChild(back);
    var behind = Array.prototype.filter.call(doc.body.children, function (el) { return el !== back && !el.hasAttribute('inert') && /^(HEADER|MAIN|FOOTER|A|DIV)$/.test(el.tagName); });
    behind.forEach(function (el) { el.setAttribute('inert', ''); });
    var game;
    function close() {
      var won = game.isOver();
      game.stop(); openNow = null; nowGame = null;
      behind.forEach(function (el) { el.removeAttribute('inert'); });
      back.parentNode.removeChild(back);
      doc.removeEventListener('keydown', key, true);
      window.removeEventListener('resize', game.redraw);
      if (scheme && scheme.removeEventListener) scheme.removeEventListener('change', game.redraw);
      if (closed) closed(won); else if (opener && opener.focus) opener.focus();
    }
    function key(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
      if (ev.key !== 'Tab') return;
      var f = Array.prototype.filter.call(box.querySelectorAll('button'), function (b) { return !b.hidden; }), first = f[0], last = f[f.length - 1];
      if (!box.contains(doc.activeElement)) { ev.preventDefault(); first.focus(); }
      else if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
    doc.addEventListener('keydown', key, true);
    var pressed = null;
    back.addEventListener('pointerdown', function (ev) { pressed = ev.target; });
    back.addEventListener('click', function (ev) { if (ev.target === back && pressed === back) close(); });
    game = build(box, t, lang, close);
    var scheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (scheme && scheme.addEventListener) scheme.addEventListener('change', game.redraw);
    window.addEventListener('resize', game.redraw);
    openNow = close; nowGame = game;
    game.first().focus();
    lines(function () { if (nowGame === game) game.redraw(); });
  }
  window.GoldGame = { open: open, state: function () { return nowGame ? nowGame.state() : null; }, make: puzzle, answers: count };
})();
