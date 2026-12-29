(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var dataEl = doc.getElementById('cells-data');
  if (!dataEl || !window.requestAnimationFrame || !doc.querySelector || !window.JSON) return;
  function unfold(s) {
    var b = window.atob(s), k = 3110, out = '', i;
    for (i = 0; i < b.length; i++) { k = (k * 75 + 74) % 65537; out += '%' + ('0' + (b.charCodeAt(i) ^ (k & 255)).toString(16)).slice(-2); }
    return JSON.parse(decodeURIComponent(out));
  }
  var D, W = null;
  try { D = unfold(JSON.parse(dataEl.textContent)); } catch (e) { return; }
  var here = (doc.currentScript && doc.currentScript.src) || '';
  var NAMES = D.cells.map(function (n) { return { key: '', tone: n[0], group: n[1] }; });
  var MAIN = NAMES.filter(function (n) { return n.group === 'main'; });
  var AB = NAMES.filter(function (n) { return n.group === 'a' || n.group === 'b'; });
  var ELDERS = NAMES.filter(function (n) { return n.group === 'c'; });
  var LIT = { teal: [94, 214, 200], coral: [255, 138, 120], magenta: [240, 123, 190], gold: [230, 195, 106], violet: [185, 140, 255], white: [255, 255, 255] };
  var PICS = ['reading', 'standards', 'devices', 'linac', 'mri', 'ultrasound', 'xray', 'ct', 'accessibility', 'sitemap', 'notfound', 'firstdraft'];
  var CAN = { reading: 'teal coral magenta gold violet', standards: 'teal coral magenta gold violet white', devices: 'teal coral white',
              linac: 'teal', mri: 'teal coral magenta gold violet', ultrasound: 'teal coral magenta gold violet', xray: 'coral',
              ct: 'teal coral magenta gold violet white',
              accessibility: 'teal coral magenta gold violet white', sitemap: 'teal coral magenta gold violet',
              notfound: 'teal coral magenta gold violet', firstdraft: 'white' };
  var NEED = 21, QUICK = 450, PMIN = 700, PAUSE = 3000, WAIT = 800, LATE = 0.15, STEPS = 25;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {   } }
  function bag(store, k) { try { return JSON.parse(get(store, k) || '{}') || {}; } catch (e) { return {}; } }
  function lang() { return root.getAttribute('data-nf') || root.lang; }
  function words() { return W[lang()] || W.en; }
  var visit = parseInt(get('sessionStorage', 'visit'), 10);
  if (!(visit >= 0)) visit = 0;
  var seed = parseInt(get('sessionStorage', 'names-seed'), 10);
  if (!(seed > 0)) { seed = (Math.floor(Math.random() * 4294967295) >>> 0) || 1; set('sessionStorage', 'names-seed', String(seed)); }
  function rng(x) { return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function shuffled(n, rnd) {
    var a = [], i, j, k, t;
    for (i = 0; i < n; i++) a.push(i);
    for (j = n - 1; j > 0; j--) { k = Math.floor(rnd() * (j + 1)); t = a[j]; a[j] = a[k]; a[k] = t; }
    return a;
  }
  var list = [ELDERS[visit % ELDERS.length], AB[visit % AB.length]].concat(MAIN);
  var rnd = rng(seed), order = list.map(function () { return shuffled(PICS.length, rnd); }), at = {}, used = {}, found = null;
  (function fit(i) {
    if (i === list.length) { found = {}; Object.keys(at).forEach(function (k) { found[k] = at[k]; }); return; }
    for (var q = 0; q < PICS.length && !found; q++) {
      var p = order[i][q];
      if (used[p] || (' ' + CAN[PICS[p]] + ' ').indexOf(' ' + list[i].tone + ' ') < 0) continue;
      used[p] = 1; at[i] = p; fit(i + 1); used[p] = 0; delete at[i];
    }
  })(0);
  var picks = list.map(function () { return rnd(); });
  if (!found) return;
  var tools = window.pageArtTools, dish = window.pageArt, nf = window.notFoundAnimation, fd = window.firstDraftPicture;
  var canvas = doc.querySelector('canvas.page-cells[data-art]'), key = null, pic = null;
  function toneOf(c) {
    if (!c || c.length !== 3) return null;
    for (var t in LIT) if (Math.abs(c[0] - LIT[t][0]) + Math.abs(c[1] - LIT[t][1]) + Math.abs(c[2] - LIT[t][2]) < 24) return t;
    return null;
  }
  function fits(x, y, r, a) { var dx = x - 300, dy = y - 300; return a >= 0.9 && r >= 5 && r <= 14 && dx * dx + dy * dy <= 262 * 262; }
  if (canvas && dish && tools && tools.study && dish.now) {
    key = canvas.getAttribute('data-art');
    var studied = null;
    pic = {
      cells: function (tone) {
        studied = tools.study(key, (canvas.closest('[dir]') || root).getAttribute('dir') === 'rtl' ? -1 : 1, STEPS);
        if (!studied) return [];
        return studied.frames[STEPS].filter(function (c) { return toneOf(c[3]) === tone && fits(c[0], c[1], c[2], c[4]); })
                                    .map(function (c) { return { x: c[0], y: c[1], r: c[2], a: c[4] }; });
      },
      landed: function (c, then) {
        var at = 0, k;
        function drawn(q) { return Math.abs(q[0] - c.x) < 1 && Math.abs(q[1] - c.y) < 1 && Math.abs(q[2] - c.r) <= 0.03 * c.r && q[4] >= 0.97 * c.a; }
        for (k = STEPS; k >= 0; k--) {
          if (!studied.frames[k].some(drawn)) { at = Math.min(studied.duration, studied.duration * (k + 1) / STEPS); break; }
        }
        at = Math.min(at + LATE, dish.duration);
        studied = null;
        var seenNow = null, since = null;
        (function look() {
          var now = dish.now(), hit;
          if (now >= dish.duration) { tools.see(null); then(); return; }
          if (!seenNow && now >= at - 2 * LATE) { seenNow = []; tools.see(seenNow); }
          if (seenNow) {
            hit = seenNow.some(drawn); seenNow.length = 0;
            if (!hit) since = null; else if (since === null) since = now;
            if (now >= at && since !== null && now - since >= LATE - 0.001) { tools.see(null); then(); return; }
          }
          window.requestAnimationFrame(look);
        })();
      }
    };
  } else if (nf && nf.named && (canvas = doc.querySelector('canvas.nf-cells'))) {
    key = 'notfound';
    pic = {
      cells: function (tone) {
        return nf.named.filter(function (c) { return toneOf(hex(c.color)) === tone && fits(c.x, c.y, c.r, 1); })
                       .map(function (c) { return { x: c.x, y: c.y, r: c.r, a: 1, from: c.from }; });
      },
      landed: function (c, then) {
        (function look() {
          var now = nf.now();
          if (now >= Math.min(c.from + LATE, nf.duration)) { then(now); return; }
          window.requestAnimationFrame(look);
        })();
      }
    };
  } else if (fd && fd.named && (canvas = fd.canvas)) {
    key = 'firstdraft';
    pic = { cells: function (tone) { return fd.named(tone); }, landed: function (c, then) { fd.landed(then); }, waits: true };
  }
  function hex(s) { var n = parseInt(String(s).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  if (!pic) return;
  var host = canvas.closest ? canvas.closest('[data-story]') : null;
  var mine = -1;
  list.forEach(function (n, i) { if (PICS[found[i]] === key) mine = i; });
  if (!host || mine < 0) return;
  var n = list[mine], cells = pic.cells(n.tone), c = cells[Math.floor(picks[mine] * cells.length)];
  if (!c) return;
  var lit = 'rgb(' + LIT[n.tone].join(',') + ')';
  var b = doc.createElement('button'), ring = doc.createElement('i'), live = doc.createElement('p'), label = null;
  b.type = 'button'; b.className = 'nc';
  b.style.left = (c.x / 6) + '%'; b.style.top = (c.y / 6) + '%'; b.style.setProperty('--lit', lit);
  b.style.visibility = 'hidden';
  ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); b.appendChild(ring);
  live.className = 'vh nc-live'; live.setAttribute('aria-live', 'polite');
  host.appendChild(b); host.appendChild(live);
  function name() { b.setAttribute('aria-label', D[lang()] || D.en || D.fa || D.ar); if (label) label.lastChild.textContent = words().line; }
  name();
  if (window.MutationObserver) {
    new MutationObserver(function () { window.setTimeout(name, 0); }).observe(root, { attributes: true, attributeFilter: ['data-nf', 'lang'] });
  }
  function say(text) { live.textContent = ''; window.setTimeout(function () { live.textContent = text; }, 60); }
  function show(o) { ring.style.opacity = o; }
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2.1 0 3.5 1.2 4.3 2.4l1.3 1.9 1.3-1.9C14.1 6.2 15.5 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.8 6.4 7 .7-5.3 4.7 1.6 6.9L12 17.6l-6.1 3.6 1.6-6.9-5.3-4.7 7-.7z"/></svg>';
  function face() {
    try {
      var has = false, f;
      if (!doc.fonts || !window.FontFace) return;
      doc.fonts.forEach(function (x) { if (/Bodoni Moda/.test(x.family)) has = true; });
      if (has) return;
      f = new window.FontFace('Bodoni Moda', 'url(' + here.replace(/js\/names\.js.*$/, 'fonts/bodoni-moda-latin.woff2') + ')', { weight: '500 600', display: 'swap' });
      doc.fonts.add(f);
      f.load().then(null, function () {   });
    } catch (e) {   }
  }
  var asked = null, late = 0;
  function fetchWords() {
    if (asked) return;
    asked = doc.createElement('script');
    asked.src = here.replace(/names\.js(\?.*)?$/, 'names-words.js');
    asked.onload = function () {
      try { W = unfold(window.namesWords); window.namesWords = null; W.names.forEach(function (k, i) { NAMES[i].key = k; }); } catch (e) { W = null; }
      var inTime = late && window.performance.now() - late < 5000;
      late = 0;
      if (!W) { doc.head.removeChild(asked); asked = null; return; }
      if (inTime) open();
    };
    asked.onerror = function () { doc.head.removeChild(asked); asked = null; };
    doc.head.appendChild(asked);
  }
  var presses = 0, times = [], skip = 0, wait = null, soon = null;
  var met = bag('localStorage', 'names-met'), now = bag('sessionStorage', 'names-now');
  function everyMet(l) { return l.every(function (x) { return met[x.key]; }); }
  function group(g) {
    if (g === 'all' || g === 'all12') return W.ring.map(function (k) { return NAMES.filter(function (x) { return x.key === k; })[0]; }).concat(g === 'all12' ? ELDERS : []);
    return NAMES.filter(function (x) { return x.group === g; });
  }
  function isOpen() { return b.classList.contains('is-open'); }
  function close() {
    late = 0;
    if (!isOpen()) return;
    b.classList.remove('is-open'); show(0);
    if (label) { host.removeChild(label); label = null; }
  }
  function open() {
    wait = null;
    if (isOpen()) return;
    if (!W) { late = window.performance.now(); fetchWords(); return; }
    face();
    b.classList.add('is-open'); show(1);
    label = doc.createElement('span');
    label.className = 'nl' + (c.y > 430 ? ' up' : ''); label.setAttribute('aria-hidden', 'true');
    label.style.left = b.style.left; label.style.top = b.style.top; label.style.setProperty('--lit', lit);
    label.innerHTML = '<span class="nl-top"><i>' + HEART + '</i><b lang="en" dir="ltr"></b><i>' + STAR + '</i></span><small></small>';
    label.querySelector('b').textContent = n.key; label.lastChild.textContent = words().line;
    host.appendChild(label);
    var box = label.getBoundingClientRect(), wide = root.clientWidth;
    if (box.left < 8) label.style.marginLeft = (8 - box.left) + 'px';
    else if (box.right > wide - 8) label.style.marginLeft = (wide - 8 - box.right) + 'px';
    say(n.key.split('').join(', ') + ': ' + words().line);
    presses = 0; times = [];
    var had = everyMet(MAIN), g = null;
    now[n.key] = 1; set('sessionStorage', 'names-now', JSON.stringify(now));
    if (!met[n.key]) {
      met[n.key] = 1; set('localStorage', 'names-met', JSON.stringify(met));
      var ten = everyMet(group('all')), elders = everyMet(ELDERS);
      if (ten && elders) g = 'all12';
      else if (ten && n.group !== 'c') g = 'all';
      else if (everyMet(group(n.group))) g = n.group;
    } else if (had && n.group === 'main' && MAIN.every(function (x) { return now[x.key]; }) && get('sessionStorage', 'names-five') !== '1') g = 'main';
    if (g === 'main' || g === 'all' || g === 'all12') set('sessionStorage', 'names-five', '1');
    if (g) soon = window.setTimeout(function () { soon = null; message(g); }, 900);
  }
  function kind(gap) { return gap < QUICK ? 'Q' : gap >= PMIN && gap <= PAUSE ? 'P' : 'X'; }
  function knocked() {
    if (times.length < 7) return false;
    var s = times.slice(-7), want = 'QPQPQP';
    for (var i = 1; i < 7; i++) if (kind(s[i] - s[i - 1]) !== want.charAt(i - 1)) return false;
    return times.length < 8 || s[0] - times[times.length - 8] >= PMIN;
  }
  function input() {
    if (isOpen()) { close(); return; }
    presses++; times.push(window.performance.now()); if (times.length > 8) times.shift();
    window.clearTimeout(wait); wait = null; late = 0;
    if (presses > 3) fetchWords();
    if (knocked() || presses >= NEED) wait = window.setTimeout(open, WAIT);
  }
  b.addEventListener('keydown', function (ev) { if (ev.repeat) skip = window.performance.now() + 250; });
  b.addEventListener('click', function () { if (window.performance.now() < skip) return; input(); });
  b.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  doc.addEventListener('pointerdown', function (ev) { if (ev.isTrusted !== false && ev.target !== b) close(); }, true);
  doc.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' || ev.key === 'Esc') close(); });
  function hint(still) {
    b.style.visibility = '';
    show(still ? 0.6 : 0.62);
    window.setTimeout(function () { if (!isOpen()) show(0); }, still ? 2000 : 520);
  }
  if (reduce && !pic.waits) hint(true);
  else pic.landed(c, function () { hint(reduce); });
  var closeMessage = null;
  function message(g) {
    close(); face();
    var from = {}; from[n.key] = { x: c.x, y: c.y };
    function go() {
      if (!window.namesMessage) return;
      if (closeMessage) closeMessage();
      try { doc.body.dispatchEvent(new window.Event('pointerdown', { bubbles: true })); } catch (e) {   }
      closeMessage = window.namesMessage({ host: host, button: b, group: g, members: group(g), elders: ELDERS, words: words(), lit: LIT,
                                           from: from, reduce: reduce, say: say, done: function () { closeMessage = null; } });
    }
    if (window.namesMessage) { go(); return; }
    var s = doc.createElement('script');
    s.src = here.replace(/names\.js(\?.*)?$/, 'names-message.js');
    s.onload = go;
    doc.head.appendChild(s);
  }
})();
