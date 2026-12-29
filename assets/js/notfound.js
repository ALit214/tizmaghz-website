(function () {
  'use strict';
  var canvas = document.querySelector('.nf-cells');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var SIZE = 600;
  var TAU = Math.PI * 2;
  var COLORS = ['#5ED6C8', '#FF8A78', '#F07BBE', '#E6C36A', '#B98CFF'];
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var raf = null;
  var elapsed = 0;
  var last = 0;
  var REST = { x: 432, y: 438 }, REACH = 150, LEAN_MAX = 9, STRETCH_AT = 15;
  var off = { x: 0, y: 0 };
  var lean = { x: 0, y: 0 };
  var hopping = false;
  var home = 0, glowOn = false, glowA = 0;
  var moveRaf = null, onMove = null;
  function seeded(n) {
    return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
  }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function clamp01(p) { return p < 0 ? 0 : p > 1 ? 1 : p; }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function fit() {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var px = Math.round((canvas.clientWidth || SIZE) * ratio);
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    ctx.setTransform(px / SIZE, 0, 0, px / SIZE, 0, 0);
  }
  function cell(x, y, r, color, alpha) {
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
  var GLYPHS = {
    '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    '0': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.']
  };
  var grow = (function () {
    var STEP = 22, R = 8.5;
    var rnd = seeded(404);
    var targets = [];
    ['4', '0', '4'].forEach(function (g, k) {
      GLYPHS[g].forEach(function (row, r) {
        for (var c = 0; c < 5; c++) {
          if (row.charAt(c) === '#') {
            targets.push({ x: 300 + ((k * 6 + c) - 8) * STEP + (rnd() - 0.5) * 5, y: 300 + (r - 3) * STEP + (rnd() - 0.5) * 5 });
          }
        }
      });
    });
    var n = targets.length;
    var places = [];
    function size(i) { return i < n ? 1 + size(2 * i + 1) + size(2 * i + 2) : 0; }
    function assign(i, pts) {
      if (i >= n || !pts.length) return;
      var cx = 0, cy = 0;
      pts.forEach(function (q) { cx += q.x; cy += q.y; });
      cx /= pts.length; cy /= pts.length;
      var best = 0;
      pts.forEach(function (q, k) { if (Math.hypot(q.x - cx, q.y - cy) < Math.hypot(pts[best].x - cx, pts[best].y - cy)) best = k; });
      places[i] = pts[best];
      var rest = pts.filter(function (q, k) { return k !== best; });
      var xs = rest.map(function (q) { return q.x; }), ys = rest.map(function (q) { return q.y; });
      var wide = Math.max.apply(null, xs.concat([0])) - Math.min.apply(null, xs.concat([600])) >= Math.max.apply(null, ys.concat([0])) - Math.min.apply(null, ys.concat([600]));
      rest.sort(function (a, b) { return wide ? a.x - b.x : a.y - b.y; });
      var left = size(2 * i + 1);
      assign(2 * i + 1, rest.slice(0, left));
      assign(2 * i + 2, rest.slice(left));
    }
    assign(0, targets);
    var lost = n;
    places.push({ x: 432, y: 438 });
    var cells = places.map(function (t, i) {
      var gen = Math.floor(Math.log(i + 1) / Math.LN2);
      return {
        target: t,
        parent: i ? (i - 1) >> 1 : -1,
        born: 0.15 + gen * 0.2,
        arrive: i === lost ? 4.7 : 2.5 + rnd() * 1.0,
        split: rnd() * TAU,
        bend: (rnd() - 0.5) * 120,
        color: i === lost ? '#E6C36A' : COLORS[i % COLORS.length]
      };
    });
    var detour = [{ x: 220, y: 170 }, { x: 540, y: 250 }];
    function bez(a, b, c, d, p) {
      var q = 1 - p;
      return q * q * q * a + 3 * q * q * p * b + 3 * q * p * p * c + p * p * p * d;
    }
    var starts = [];
    function startOf(i) {
      if (starts[i]) return starts[i];
      var c = cells[i];
      if (!i) return (starts[i] = { x: 300, y: 300 });
      var from = at(c.parent, c.born);
      return (starts[i] = { x: from.x + Math.cos(c.split) * R * 1.6, y: from.y + Math.sin(c.split) * R * 1.6 });
    }
    function at(i, t) {
      var c = cells[i], s = startOf(i);
      var e = ease(clamp01((t - c.born) / (c.arrive - c.born)));
      if (i === lost) {
        return { x: bez(s.x, detour[0].x, detour[1].x, c.target.x, e), y: bez(s.y, detour[0].y, detour[1].y, c.target.y, e) };
      }
      var dx = c.target.x - s.x, dy = c.target.y - s.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var arc = Math.sin(Math.PI * e) * c.bend * Math.min(1, len / 200);
      return { x: s.x + dx * e - dy / len * arc, y: s.y + dy * e + dx / len * arc };
    }
    function lostAt() {
      if (home > 0) {
        var p = ease(home), u = 1 - p;
        return { x: u * u * REST.x + 2 * u * p * 420 + p * p * 300, y: u * u * REST.y + 2 * u * p * 330 + p * p * 300 };
      }
      return { x: REST.x + off.x + lean.x, y: REST.y + off.y + lean.y };
    }
    function lostCell() {
      var q = lostAt(), color = cells[lost].color;
      if (home > 0) {
        if (glowOn && home >= 1) halo(q.x, q.y, R, color, glowA);
        cell(q.x, q.y, R * (home < 1 ? 1 + 0.1 * Math.sin(home * 9) : 1), color, 1);
        return;
      }
      var m = Math.hypot(lean.x, lean.y), k = Math.min(1, m / STRETCH_AT), a = Math.atan2(lean.y, lean.x);
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(a); ctx.scale(1 + 0.16 * k, 1 - 0.07 * k); ctx.rotate(-a);
      cell(0, 0, R, color, 1);
      ctx.restore();
    }
    function frame(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      for (var i = 0; i < cells.length; i++) {
        var c = cells[i];
        if (t < c.born) continue;
        if (i === lost && t >= 5) { lostCell(); continue; }
        var q = at(i, t);
        var grown = clamp01((t - c.born) / 0.35);
        var since = t - c.arrive;
        var swell = since >= 0 ? 1 + 0.12 * Math.max(0, 1 - since / 0.5) * Math.sin(since * 14) : 1;
        cell(q.x, q.y, R * (0.55 + 0.45 * grown) * swell, c.color, 0.35 + 0.65 * grown);
      }
    }
    var hopTo = (function () {
      var list = places.slice(0, n).map(function (pl) { return { p: pl, a: Math.atan2(pl.y - REST.y, pl.x - REST.x) }; });
      list.sort(function (a, b) { return a.a - b.a; });
      var picks = [];
      for (var k = 0; k < 6; k++) picks.push(list[Math.floor((k + 0.5) * list.length / 6)].p);
      return [picks[3], picks[0], picks[5], picks[1], picks[4], picks[2]];
    })();
    var named = cells.slice(0, n).map(function (c) { return { x: c.target.x, y: c.target.y, r: R, color: c.color, from: c.arrive + 0.5 }; });
    return { duration: 5.0, frame: frame, lostAt: lostAt, hopTo: hopTo, places: places.slice(0, n), named: named };
  })();
  function halo(x, y, r, color, a) {
    if (a <= 0.01) return;
    var g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 4.2);
    g.addColorStop(0, rgba(color, 0.7 * a)); g.addColorStop(0.45, rgba(color, 0.28 * a)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 4.2, 0, TAU); ctx.fill();
  }
  function drawn() { return elapsed >= grow.duration || reduce; }
  function redraw() {
    fit();
    grow.frame(drawn() ? grow.duration : Math.min(elapsed, grow.duration));
    if (onMove) onMove(grow.lostAt());
  }
  function move(dur, step, then) {
    if (moveRaf) window.cancelAnimationFrame(moveRaf);
    var t0 = 0;
    (function tickMove(now) {
      if (!t0) t0 = now || window.performance.now();
      var e = ((now || t0) - t0) / 1000;
      step(Math.min(e, dur));
      redraw();
      if (e < dur) moveRaf = window.requestAnimationFrame(tickMove);
      else { moveRaf = null; if (then) then(); }
    })(window.performance.now());
  }
  function tick(now) {
    raf = null;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    elapsed += dt;
    fit();
    grow.frame(Math.min(elapsed, grow.duration));
    if (onMove) onMove(grow.lostAt());
    if (elapsed < grow.duration) raf = window.requestAnimationFrame(tick);
  }
  function start() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = null;
    elapsed = 0;
    last = 0;
    off = { x: 0, y: 0 }; lean = { x: 0, y: 0 }; hopping = false; home = 0; glowOn = false; glowA = 0;
    fit();
    if (reduce || !window.requestAnimationFrame) { elapsed = grow.duration; redraw(); return; }
    grow.frame(0);
    raf = window.requestAnimationFrame(tick);
  }
  window.addEventListener('resize', function () { if (!raf) redraw(); });
  window.notFoundAnimation = {
    play: start,
    reduce: reduce,
    rest: REST, reach: REACH, leanMax: LEAN_MAX,
    drawn: drawn,
    ready: function () { return drawn() && !hopping && !raf && home === 0; },
    at: function () { return grow.lostAt(); },
    watch: function (fn) { onMove = fn; if (fn) fn(grow.lostAt()); },
    lean: function (x, y) { lean = { x: x, y: y }; if (!raf && !moveRaf) redraw(); },
    leaning: function () { return { x: lean.x, y: lean.y }; },
    isHome: function () { return home >= 1; },
    places: grow.places,
    named: grow.named, now: function () { return reduce ? grow.duration : elapsed; }, duration: grow.duration,
    hop: function (j, then) {
      if (reduce || home > 0 || !drawn()) { if (then) then(); return; }
      var to = grow.hopTo[j % 6], f = [0.42, 0.48, 0.54, 0.6, 0.66, 0.72][j % 6], dur = 0.62 + 0.04 * (j % 6);
      var dx = (to.x - REST.x) * f, dy = (to.y - REST.y) * f;
      hopping = true; lean = { x: 0, y: 0 };
      move(dur, function (e) {
        var p = e / dur, s = Math.sin(Math.PI * p), shake = p > 0.38 && p < 0.62 ? 6 * Math.sin((p - 0.38) / 0.24 * 3 * Math.PI) : 0;
        off = { x: dx * s + shake, y: dy * s - 26 * s };
      }, function () { off = { x: 0, y: 0 }; hopping = false; redraw(); if (then) then(); });
    },
    goHome: function () {
      off = { x: 0, y: 0 }; lean = { x: 0, y: 0 }; glowOn = true;
      if (reduce || !drawn()) { elapsed = grow.duration; home = 1; glowA = 1; redraw(); return; }
      move(2.4, function (e) { home = clamp01(e / 1.6) || 0.0001; glowA = clamp01((e - 1.6) / 0.8); },
           function () { home = 1; glowA = 1; redraw(); });
    }
  };
  start();
})();
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, nf = window.notFoundAnimation;
  var dish = doc.querySelector('.nf-dish'), view = doc.querySelector('.nf-dish-view'), dataEl = doc.getElementById('nf-data');
  if (!nf || !dish || !view || !dataEl || !window.requestAnimationFrame) return;
  var DATA = JSON.parse(dataEl.textContent);
  function words() { var d = DATA[root.getAttribute('data-nf') || 'en'] || DATA.en; return d && d.gold; }
  if (!words()) return;
  var reduce = nf.reduce;
  var door = doc.createElement('button');
  door.type = 'button'; door.className = 'lost-door';
  var said = doc.createElement('span'); said.className = 'vh'; said.id = 'lost-door-leans';
  var live = doc.createElement('p'); live.className = 'vh'; live.setAttribute('aria-live', 'polite');
  dish.appendChild(door); dish.appendChild(said); dish.appendChild(live);
  nf.watch(function (q) { door.style.left = (q.x / 6) + '%'; door.style.top = (q.y / 6) + '%'; });
  var presses = 0, won = false, focused = false, pointerIn = false, lastAt = null, opening = false;
  function label() {
    var w = words();
    door.setAttribute('aria-label', won ? w.door_home : w.door);
    said.textContent = w.door_leans;
    if (reduce || won) door.removeAttribute('aria-describedby'); else door.setAttribute('aria-describedby', said.id);
    if (won) view.setAttribute('aria-label', w.picture_home);
  }
  label();
  if (window.MutationObserver) {
    new MutationObserver(function () { window.setTimeout(label, 0); }).observe(root, { attributes: true, attributeFilter: ['data-nf'] });
  }
  function speak(s) { live.textContent = ''; window.setTimeout(function () { live.textContent = s; }, 30); }
  var target = { x: 0, y: 0 }, leanRaf = null, leanLast = 0;
  function smooth(e0, e1, x) { var t = (x - e0) / (e1 - e0); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function leanFor(p) {
    var dx = p.x - nf.rest.x, dy = p.y - nf.rest.y, d = Math.hypot(dx, dy);
    if (d < 0.5 || d > nf.reach) return { x: 0, y: 0 };
    var g = smooth(nf.reach, nf.reach * 0.35, d) * Math.min(1, d / 18);
    return { x: dx / d * nf.leanMax * g, y: dy / d * nf.leanMax * g };
  }
  function leanForKey() {
    var dx = 300 - nf.rest.x, dy = 300 - nf.rest.y, d = Math.hypot(dx, dy);
    return { x: dx / d * nf.leanMax, y: dy / d * nf.leanMax };
  }
  function leanStep(now) {
    var dt = Math.min(0.05, (now - leanLast) / 1000 || 0.016); leanLast = now;
    var tg = nf.ready() && !reduce ? target : { x: 0, y: 0 };
    var L = nf.leaning(), back = !tg.x && !tg.y, k = 1 - Math.exp(-dt / (back ? 0.13 : 0.08));
    var x = L.x + (tg.x - L.x) * k, y = L.y + (tg.y - L.y) * k;
    if (Math.abs(tg.x - x) + Math.abs(tg.y - y) > 0.02) { nf.lean(x, y); leanRaf = window.requestAnimationFrame(leanStep); }
    else { nf.lean(tg.x, tg.y); leanRaf = null; }
  }
  function leanTo(t) {
    if (reduce || !nf.ready()) t = { x: 0, y: 0 };
    target = t;
    if (!leanRaf) { leanLast = window.performance.now(); leanRaf = window.requestAnimationFrame(leanStep); }
  }
  function toDish(ev) { var r = view.getBoundingClientRect(); return { x: (ev.clientX - r.left) / r.width * 600, y: (ev.clientY - r.top) / r.height * 600 }; }
  function aim(ev) { pointerIn = true; lastAt = toDish(ev); leanTo(leanFor(lastAt)); }
  function letGo() { pointerIn = false; leanTo(focused ? leanForKey() : { x: 0, y: 0 }); }
  function settle() { if (pointerIn && lastAt) leanTo(leanFor(lastAt)); else if (focused) leanTo(leanForKey()); }
  dish.addEventListener('pointermove', function (ev) { if (ev.pointerType !== 'touch' || ev.buttons) aim(ev); });
  dish.addEventListener('pointerdown', function (ev) { if (ev.pointerType === 'touch') aim(ev); });
  dish.addEventListener('pointerleave', letGo);
  dish.addEventListener('pointerup', function (ev) { if (ev.pointerType === 'touch') letGo(); });
  dish.addEventListener('pointercancel', letGo);
  door.addEventListener('focus', function () {
    focused = true;
    try { focused = door.matches(':focus-visible'); } catch (e) {   }
    if (focused && !pointerIn) leanTo(leanForKey());
  });
  door.addEventListener('blur', function () { focused = false; if (!pointerIn) leanTo({ x: 0, y: 0 }); });
  function closed(wonNow) {
    opening = false;
    if (wonNow && !won) { won = true; presses = 0; nf.goHome(); label(); }
    door.focus({ preventScroll: true });
  }
  function open() {
    if (opening) return;
    opening = true;
    if (window.GoldGame) { window.GoldGame.open(door, DATA, closed); return; }
    var me = doc.querySelector('script[src*="notfound.js"]');
    var s = doc.createElement('script');
    s.src = me ? me.src.replace(/notfound\.js(\?.*)?$/, 'gold.js') : 'assets/js/gold.js';
    s.onload = function () { if (window.GoldGame) window.GoldGame.open(door, DATA, closed); else opening = false; };
    s.onerror = function () { opening = false; };
    doc.head.appendChild(s);
  }
  door.addEventListener('click', function () {
    if (!nf.drawn()) return;
    if (nf.isHome() || won) { open(); return; }
    presses++;
    if (presses >= 7) { presses = 0; open(); return; }
    speak(words().door_hops[presses - 1]);
    nf.hop(presses - 1, settle);
  });
  window.notFoundDoor = { presses: function () { return presses; } };
})();
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var dataEl = doc.getElementById('nf-data');
  if (!dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);
  function store(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {   } }
  function each(sel, fn) { Array.prototype.forEach.call(doc.querySelectorAll(sel), fn); }
  function show(lang) {
    var d = DATA[lang];
    if (!d) return;
    root.setAttribute('data-nf', lang);
    root.lang = lang;
    root.dir = d.dir;
    doc.title = d.title;
    var home = doc.querySelector('[data-nf-home]');
    if (home) home.setAttribute('href', d.home);
    each('[data-nf-choose]', function (b) {
      var k = b.getAttribute('data-nf-choose');
      b.setAttribute('aria-pressed', k === lang ? 'true' : 'false');
      var says = b.querySelector('[data-nf-says]');
      if (says) says.textContent = ' ' + d.languageNames[k];
    });
    var langs = doc.querySelector('.nf-langs');
    if (langs) langs.setAttribute('aria-label', d.languageLabel);
    var themes = doc.querySelector('.theme-switch');
    if (themes) themes.setAttribute('aria-label', d.themeLabel);
    each('[data-theme-choice]', function (b, k) {
      b.setAttribute('aria-label', d.themes[k]);
      b.setAttribute('title', d.themes[k]);
    });
  }
  each('[data-nf-choose]', function (b) {
    b.addEventListener('click', function () {
      var lang = b.getAttribute('data-nf-choose');
      store('lang', lang);
      show(lang);
    });
  });
  function showTheme(choice) {
    each('[data-theme-choice]', function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-choice') === choice ? 'true' : 'false'); });
  }
  var saved = null;
  try { saved = window.localStorage.getItem('theme'); } catch (e) {   }
  showTheme(saved === 'light' || saved === 'dark' ? saved : 'system');
  each('[data-theme-choice]', function (b) {
    b.addEventListener('click', function () {
      var choice = b.getAttribute('data-theme-choice');
      if (choice === 'light' || choice === 'dark') root.setAttribute('data-theme', choice);
      else root.removeAttribute('data-theme');
      store('theme', choice);
      showTheme(choice);
    });
  });
  show(root.getAttribute('data-nf') || 'en');
  (function () {
    var path = window.location.pathname, word;
    try { path = window.sessionStorage.getItem('lost') || path; window.sessionStorage.removeItem('lost'); } catch (e) {   }
    try { path = decodeURIComponent(path); } catch (e) {   }
    function bare(s) { return s.toLowerCase().replace(/(index)?\.[a-z0-9]{2,5}$/, '').replace(/[-_\s\u200c]+/g, ''); }
    word = bare(path.replace(/\/+$/, '').split('/').pop());
    if (word.length < 3 || word === '404') return;
    each('[data-nf-near]', function (at) {
      var d = DATA[at.getAttribute('data-nf-near')];
      var hits = d.pages.filter(function (p) {
        var own = bare(p[1].replace(/index\.html$/, '').replace(/\/+$/, '').split('/').pop());
        return own === word || (word.length > 3 && (own.indexOf(word) >= 0 || word.indexOf(own) >= 0));
      }).slice(0, 2);
      if (!hits.length) return;
      at.textContent = d.near + ' ';
      hits.forEach(function (p, k) { var a = doc.createElement('a'); a.href = p[1]; a.textContent = p[0]; if (k) at.appendChild(doc.createTextNode(d.dir === 'rtl' ? '\u060c ' : ', ')); at.appendChild(a); });
      at.hidden = false; root.setAttribute('data-near', '');
    });
  })();
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  each('[data-year]', function (el) {
    var lang = el.getAttribute('data-year'), now = new Date(), year = String(now.getFullYear());
    if (lang === 'fa') {
      try {
        var parts = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' }).formatToParts(now);
        parts.forEach(function (p) { if (p.type === 'year') year = p.value.replace(/[^0-9]/g, ''); });
      } catch (e) { return; }
    }
    if (!/^[0-9]{4}$/.test(year)) return;
    el.textContent = DIGITS[lang] ? year.replace(/[0-9]/g, function (d) { return DIGITS[lang].charAt(+d); }) : year;
  });
})();
