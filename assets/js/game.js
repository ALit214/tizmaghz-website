(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var dataEl = doc.getElementById('site-data');
  if (!dataEl || !doc.querySelector) return;
  var DATA = JSON.parse(dataEl.textContent), t = DATA.game, LANG = DATA.lang;
  if (!t) return;
  var TAU = Math.PI * 2;
  var TONES_DARK = [[94, 214, 200], [255, 138, 120], [240, 123, 190], [230, 195, 106], [185, 140, 255]];
  var TONES_LIGHT = [[14, 138, 131], [226, 85, 63], [179, 45, 122], [201, 140, 22], [101, 39, 217]];
  var SKIN = {
    dark:  { cross: [239, 232, 248], tones: TONES_DARK, dish: ['#3A1E6E', '#1A0E33', '#0C0618'], grid: 'rgba(230,195,106,0.9)',
             contour: '#E6C36A', lineA: 0.29, contourK: 0.5, rimA: 0.95 },
    light: { cross: [23, 18, 43], tones: TONES_LIGHT, dish: ['#D2BCFA', '#ECE3FF', '#FCFAFF'], grid: 'rgba(74,31,168,0.9)',
             contour: '#6527D9', lineA: 0.42, contourK: 0.7, rimA: 0.95 }
  };
  var GRID_W = 2.8, RIM_W = 4.5, STRIP_W = 9, STRIP_EXT = 57.5;
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  var ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  var turn = { win: 0, lose: 0, draw: 0, medium_lost: 0, hard_lost: 0 };
  var wins = 0;
  var starter = 'x';
  function dark() {
    var set = root.getAttribute('data-theme');
    return set === 'dark' || (set !== 'light' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }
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
  function winner(b) {
    for (var i = 0; i < ROWS.length; i++) {
      var l = ROWS[i];
      if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { who: b[l[0]], line: l };
    }
    return b.indexOf('') < 0 ? { who: 'draw', line: null } : null;
  }
  function free(b) { var f = []; for (var i = 0; i < 9; i++) if (!b[i]) f.push(i); return f; }
  function any(list) { return list[Math.floor(Math.random() * list.length)]; }
  function finishing(b, who) {
    var f = free(b);
    for (var i = 0; i < f.length; i++) { b[f[i]] = who; var w = winner(b); b[f[i]] = ''; if (w && w.who === who) return f[i]; }
    return -1;
  }
  function minimax(b, who) {
    var w = winner(b);
    if (w) return w.who === 'o' ? 1 : w.who === 'x' ? -1 : 0;
    var f = free(b), best = who === 'o' ? -2 : 2;
    for (var i = 0; i < f.length; i++) {
      b[f[i]] = who; var s = minimax(b, who === 'o' ? 'x' : 'o'); b[f[i]] = '';
      best = who === 'o' ? Math.max(best, s) : Math.min(best, s);
    }
    return best;
  }
  function cellsMove(b, hard) {
    var f = free(b), k;
    if (hard) {
      if (f.length === 9) return any([0, 2, 4, 6, 8]);
      var best = -2, picks = [];
      for (var i = 0; i < f.length; i++) {
        b[f[i]] = 'o'; var s = minimax(b, 'x'); b[f[i]] = '';
        if (s > best) { best = s; picks = [f[i]]; } else if (s === best) picks.push(f[i]);
      }
      return any(picks);
    }
    if ((k = finishing(b, 'o')) >= 0) return k;
    if ((k = finishing(b, 'x')) >= 0) return k;
    return any(f);
  }
  function mark(kind) {
    return kind === 'x'
      ? '<svg class="ttt-mk ttt-mk-x" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/></g></svg>'
      : '<svg class="ttt-mk ttt-mk-o" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="12" cy="3.5" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="20.5" cy="12" r="2.6"/><circle cx="18" cy="18" r="2.6"/><circle cx="12" cy="20.5" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="3.5" cy="12" r="2.6"/><circle cx="6" cy="6" r="2.6"/></g></svg>';
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }
  function build(box, onClose) {
    var still = !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paths = [];
    var name = esc(t.name_marked).replace('{x}', mark('x')).replace('{o}', mark('o'));
    box.innerHTML =
      '<div class="ttt-head"><h2 class="ttt-title" id="ttt-title" aria-label="' + esc(t.name) + '">' +
      '<span class="ttt-word" aria-hidden="true">' + name + '</span><span class="ttt-sub" aria-hidden="true">' + esc(t.name_sub) + '</span></h2>' +
      '<button type="button" class="ttt-x" data-close aria-label="' + esc(t.close) + '"><span aria-hidden="true">✕</span></button></div>' +
      '<p class="ttt-intro">' + esc(t.intro) + '</p>' +
      '<div class="ttt-bowl"><canvas width="600" height="600" aria-hidden="true"></canvas><div class="ttt-grid" role="group" aria-label="' + esc(t.board) + '"></div></div>' +
      '<p class="ttt-status"></p><p class="ttt-note"></p>' +
      '<p class="vh" aria-live="polite" aria-atomic="true" data-say></p>' +
      '<div class="ttt-actions"><button type="button" class="ttt-btn ttt-btn-solid" data-again>' + esc(t.again) + '</button>' +
      '<button type="button" class="ttt-btn" data-close>' + esc(t.close) + '</button></div>';
    var $ = function (s) { return box.querySelector(s); };
    var grid = $('.ttt-grid'), ctx = $('canvas').getContext('2d'), status = $('.ttt-status'), note = $('.ttt-note'), live = $('[data-say]');
    var board, over, busy, hard, turnO, marks, squares = [], sparks = [], raf = 0, wait = 0, lastLine = null, stripTone = 0, S;
    function num(n) { return DIGITS[LANG] ? DIGITS[LANG].charAt(n) : String(n); }
    function label(i) {
      return t.square.replace('{r}', num(Math.floor(i / 3) + 1)).replace('{c}', num(i % 3 + 1))
                     .replace('{s}', board[i] === 'x' ? t.cross : board[i] === 'o' ? t.ring : t.empty);
    }
    function centre(i) { return { x: 300 + (i % 3 - 1) * 124, y: 300 + (Math.floor(i / 3) - 1) * 124 }; }
    function stripToneOn(line) {
      var tone = stripTone % 5, taken = {};
      line.forEach(function (i) { if (board[i] === 'o') taken[marks[i] % 5] = true; });
      for (var n = 0; n < 5 && taken[tone]; n++) tone = (tone + 1) % 5;
      return tone;
    }
    function strip(line) {
      var a = centre(line[0]), b = centre(line[2]), K = STRIP_W / 17, len = Math.hypot(b.x - a.x, b.y - a.y);
      var ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
      var off = doc.createElement('canvas'); off.width = 600; off.height = 600; var o = off.getContext('2d');
      o.strokeStyle = rgba(S.tones[stripToneOn(line)], 0.9); o.lineWidth = STRIP_W; o.lineCap = 'round';
      o.beginPath(); o.moveTo(a.x - ux * STRIP_EXT, a.y - uy * STRIP_EXT); o.lineTo(b.x + ux * STRIP_EXT, b.y + uy * STRIP_EXT); o.stroke();
      o.globalCompositeOperation = 'destination-out';
      for (var q = 0, d = 4 * K; d < len + 2 * STRIP_EXT - 2; q++, d += 11.5 * K) {
        var side = (q % 2 ? 1 : -1) * 2.6 * K, rr = (q % 3 ? 3.3 : 2.1) * K;
        o.beginPath(); o.arc(a.x - ux * STRIP_EXT + ux * d - uy * side, a.y - uy * STRIP_EXT + uy * d + ux * side, rr, 0, TAU); o.fill();
      }
      ctx.drawImage(off, 0, 0);
    }
    function draw(line, now) {
      S = SKIN[dark() ? 'dark' : 'light'];
      ctx.clearRect(0, 0, 600, 600);
      var g = ctx.createRadialGradient(300, 276, 0, 300, 300, 330);
      g.addColorStop(0, S.dish[0]); g.addColorStop(0.55, S.dish[1]); g.addColorStop(1, S.dish[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(300, 300, 290, 0, TAU); ctx.fill();
      var iri = ctx.createLinearGradient(0, 0, 600, 600);
      iri.addColorStop(0, '#B57BFF'); iri.addColorStop(0.35, '#5ED6C8'); iri.addColorStop(0.68, '#FF8A78'); iri.addColorStop(1, '#E6C36A');
      ctx.save(); ctx.beginPath(); ctx.arc(300, 300, 288, 0, TAU); ctx.clip(); ctx.lineCap = 'round';
      paths.forEach(function (p, i) {
        if (!p) return;
        if (i < 4) { ctx.strokeStyle = iri; ctx.lineWidth = 1.5; ctx.globalAlpha = S.lineA; }
        else { ctx.strokeStyle = S.contour; ctx.lineWidth = i < 7 ? 1 : 1.4; ctx.globalAlpha = S.contourK * [0.3, 0.2, 0.1, 0.3, 0.3, 0.2][i - 4]; }
        ctx.stroke(p);
      });
      ctx.restore(); ctx.globalAlpha = 1;
      ctx.strokeStyle = iri; ctx.lineWidth = RIM_W; ctx.globalAlpha = S.rimA;
      ctx.beginPath(); ctx.arc(300, 300, 290 - RIM_W / 2, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.strokeStyle = S.grid; ctx.lineWidth = GRID_W; ctx.lineCap = 'round';
      [238, 362].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(p, 122); ctx.lineTo(p, 478); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(122, p); ctx.lineTo(478, p); ctx.stroke();
      });
      for (var i = 0; i < 9; i++) {
        var c = centre(i), big = line && line.indexOf(i) >= 0 ? 1.12 : 1, k;
        if (board[i] === 'x') {
          cell(ctx, c.x, c.y, 10.5 * big, S.cross, 1);
          for (k = 0; k < 4; k++) cell(ctx, c.x + (k < 2 ? -1 : 1) * 25 * big, c.y + (k % 2 ? 1 : -1) * 25 * big, 10.5 * big, S.cross, 1);
        } else if (board[i] === 'o') {
          for (k = 0; k < 8; k++) cell(ctx, c.x + Math.cos(k * TAU / 8) * 33 * big, c.y + Math.sin(k * TAU / 8) * 33 * big, 9 * big, S.tones[marks[i] % 5], 1);
        }
      }
      if (line) strip(line);
      if (now) sparks.forEach(function (s) {
        var p = (now - s.t0) / s.dur; if (p <= 0 || p >= 1) return;
        var e = 1 - Math.pow(1 - p, 3), a = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
        var sc = p < 0.55 ? 0.3 + 0.7 * (p / 0.55) : 1 - 0.3 * ((p - 0.55) / 0.45);
        cell(ctx, s.x + s.dx * e, s.y + s.dy * e, s.r * sc, S.tones[s.c], a);
      });
    }
    function burst(x, y, n, dMin, dSpan, dur, delay) {
      var t0 = performance.now() + delay;
      for (var k = 0; k < n; k++) {
        var angle = (k / n) * TAU + (k % 2 ? 0.18 : -0.12), dist = dMin + (k * 13) % dSpan;
        sparks.push({ x: x, y: y, dx: Math.cos(angle) * dist, dy: Math.sin(angle) * dist, r: 6 + (k * 7) % 6, c: k % 5, t0: t0 + (k % 3) * 20, dur: dur });
      }
    }
    function animate() {
      cancelAnimationFrame(raf);
      (function frame() {
        var now = performance.now();
        sparks = sparks.filter(function (s) { return now < s.t0 + s.dur; });
        draw(lastLine, now);
        if (sparks.length) raf = requestAnimationFrame(frame);
      })();
    }
    function celebrate(line) {
      if (still) return;
      sparks = [];
      line.forEach(function (i, k) { var c = centre(i); burst(c.x, c.y, 8, 46, 30, 600, k * 130); });
      burst(300, 300, 26, 110, 120, 950, 420);
      animate();
    }
    function refresh(line) {
      lastLine = line; draw(line, 0);
      squares.forEach(function (s, i) { s.setAttribute('aria-label', label(i)); s.setAttribute('aria-disabled', board[i] || over ? 'true' : 'false'); });
    }
    function say(kind) { var list = t[kind]; var s = list[turn[kind] % list.length]; turn[kind]++; return s; }
    function end(w, before) {
      over = true;
      var kind = w.who === 'x' ? 'win' : w.who === 'o' ? 'lose' : 'draw';
      status.textContent = say(kind);
      note.textContent = kind === 'lose' ? say(hard ? 'hard_lost' : 'medium_lost') : (hard ? t.hard : t.medium);
      live.textContent = (before ? before + ' ' : '') + status.textContent + ' ' + note.textContent;
      starter = kind === 'draw' ? (starter === 'x' ? 'o' : 'x') : w.who;
      if (w.line) stripTone = wins++;
      refresh(w.line);
      if (kind === 'win') celebrate(w.line);
    }
    function reply() {
      var k = cellsMove(board, hard);
      board[k] = 'o'; marks[k] = turnO++;
      busy = false;
      var w = winner(board), played = label(k) + '.';
      if (w) end(w, played); else { status.textContent = t.your_turn; live.textContent = played + ' ' + t.your_turn; refresh(null); }
    }
    function play(i) {
      if (over || busy || board[i]) return;
      board[i] = 'x';
      var w = winner(board);
      if (w) { end(w, ''); return; }
      busy = true; status.textContent = t.cells_turn; refresh(null);
      if (still) reply(); else wait = setTimeout(reply, 520);
    }
    function start() {
      cancelAnimationFrame(raf); clearTimeout(wait); sparks = [];
      board = ['', '', '', '', '', '', '', '', '']; marks = {}; turnO = Math.floor(Math.random() * 5);
      over = false; busy = false;
      hard = Math.random() < 0.5;
      note.textContent = '';
      if (starter === 'o') {
        busy = true; status.textContent = t.cells_start; live.textContent = t.cells_start; refresh(null);
        if (still) reply(); else wait = setTimeout(reply, 700);
      } else { status.textContent = t.your_turn; live.textContent = ''; refresh(null); }
    }
    for (var i = 0; i < 9; i++) (function (i) {
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'ttt-sq';
      b.addEventListener('click', function () { play(i); });
      b.addEventListener('keydown', function (ev) {
        var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[ev.key];
        if (!d) return;
        if ((d === -1 && i % 3 === 0) || (d === 1 && i % 3 === 2)) return;
        var n = i + d; if (n < 0 || n > 8) return;
        ev.preventDefault(); squares[n].focus();
      });
      grid.appendChild(b); squares.push(b);
    })(i);
    $('[data-again]').addEventListener('click', function () { start(); squares[4].focus(); });
    Array.prototype.forEach.call(box.querySelectorAll('[data-close]'), function (c) { c.addEventListener('click', onClose); });
    start();
    if (window.SiteArt) window.SiteArt.lines(function (drawn) {
      paths = drawn.map(function (d) { try { return new Path2D(d); } catch (e) { return null; } });
      if (!sparks.length) draw(lastLine, 0);
    });
    return { squares: squares, redraw: function () { draw(lastLine, 0); }, stop: function () { cancelAnimationFrame(raf); clearTimeout(wait); } };
  }
  var openNow = null;
  function open(opener) {
    if (openNow) return;
    var back = doc.createElement('div'); back.className = 'ttt-back';
    var box = doc.createElement('div'); box.className = 'ttt';
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'ttt-title');
    box.lang = LANG; box.dir = LANG === 'en' ? 'ltr' : 'rtl';
    back.appendChild(box); doc.body.appendChild(back);
    var behind = Array.prototype.filter.call(doc.body.children, function (el) { return el !== back && !el.hasAttribute('inert') && /^(HEADER|MAIN|FOOTER|A|DIV)$/.test(el.tagName); });
    behind.forEach(function (el) { el.setAttribute('inert', ''); });
    var game;
    function close() {
      game.stop(); openNow = null;
      behind.forEach(function (el) { el.removeAttribute('inert'); });
      back.parentNode.removeChild(back);
      doc.removeEventListener('keydown', key, true);
      if (scheme && scheme.removeEventListener) scheme.removeEventListener('change', game.redraw);
      if (opener && opener.focus) opener.focus();
    }
    function key(ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); close(); return; }
      if (ev.key !== 'Tab') return;
      var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
      if (!box.contains(doc.activeElement)) { ev.preventDefault(); first.focus(); }
      else if (ev.shiftKey && doc.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && doc.activeElement === last) { ev.preventDefault(); first.focus(); }
    }
    doc.addEventListener('keydown', key, true);
    var pressed = null;
    back.addEventListener('pointerdown', function (ev) { pressed = ev.target; });
    back.addEventListener('click', function (ev) { if (ev.target === back && pressed === back) close(); });
    game = build(box, close);
    var scheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (scheme && scheme.addEventListener) scheme.addEventListener('change', game.redraw);
    openNow = close;
    game.squares[4].focus();
  }
  window.SiteGame = { open: open };
})();
