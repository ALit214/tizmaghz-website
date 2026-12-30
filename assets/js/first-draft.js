(function () {
  'use strict';
  var doc = document, root = doc.documentElement, TAU = Math.PI * 2;
  var dataEl = doc.getElementById('fd-data'), draft = doc.querySelector('[data-fd-draft]'), host = doc.querySelector('[data-fd-pic]');
  if (!dataEl || !draft || !host || !window.addEventListener || !doc.querySelectorAll || !window.requestAnimationFrame) return;
  var DATA;
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) { return; }
  var canvas = host.querySelector('canvas'), pic = host.querySelector('[data-story-pic]');
  if (!canvas || !canvas.getContext || !pic) return;
  var LANGS = ['en', 'fa', 'ar'], ORDER = DATA.order, TOTAL = ORDER.length;
  var TONE = ['teal', 'coral', 'magenta', 'gold', 'violet'];
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  var TONES_DARK = [[94, 214, 200], [255, 138, 120], [240, 123, 190], [230, 195, 106], [185, 140, 255]], WHITE = [255, 255, 255];
  var DISH = { dish: ['#3A1E6E', '#1A0E33', '#0C0618'], contour: '#E6C36A', lineA: 0.29, contourK: 0.5, rimA: 0.95 };
  var TYPOS = { 'Selected': 'Selectd', 'Experience': 'Experiance' }, FOOT_TYPOS = { 'Accessibility': 'Accesibility', 'Back to top': 'Back 2top' };
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduce() { return !!(mq && mq.matches); }
  var lang = DATA.lang, fixed = {}, busy = 0, healing = 0, paths = [];
  var noteEl = doc.querySelector('[data-fd-note]'), helpBtn = doc.querySelector('[data-help]'), countEl = doc.querySelector('[data-fd-count]');
  var backEl = doc.querySelector('[data-fd-back]'), msgEl = doc.querySelector('[data-fd-msg]'), liveEl = doc.querySelector('[data-fd-live]');
  var titleEl = doc.querySelector('[data-fd-title]');
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function rgba(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + a + ')'; }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function clamp01(p) { return p < 0 ? 0 : p > 1 ? 1 : p; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;'); }
  function seeded(n) { return function () { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; }; }
  function w(k, l) { return DATA.langs[l || lang].w[k]; }
  function tt(k, l) { return DATA.langs[l || lang].t[k]; }
  function num(n, l) { l = l || lang; var s = String(n); return DIGITS[l] ? s.replace(/[0-9]/g, function (c) { return DIGITS[l].charAt(+c); }).replace('.', '٫') : s; }
  function count() { return Object.keys(fixed).length; }
  function countText(n) { return tt('count').replace('{n}', num(n)).replace('{m}', num(TOTAL)); }
  function store(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {   } }
  function stored(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function whole(u) { var a = doc.createElement('a'); a.href = u; return a.href; }
  var HOME = {}, HERE = {}, ACCESS = {}, MAP = {}, SECTIONS = DATA.sections;
  LANGS.forEach(function (l) { var a = DATA.langs[l]; HOME[l] = whole(a.home); HERE[l] = whole(a.here); ACCESS[l] = whole(a.access); MAP[l] = whole(a.map); });
  var me = doc.currentScript || doc.querySelector('script[src$="first-draft.js"]');
  var HAND = me && me.src ? me.src.replace(/first-draft\.js(\?.*)?$/, 'first-draft-hand-') : '';
  each(doc.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]'), function (l) { l.setAttribute('href', l.href); });
  var JOINS = 'بپتثجچحخسشصضطظعغفقکكگلمنهیيئـ';
  var DOTS = { 'ب': 'ت', 'ت': 'ث', 'ث': 'ب', 'ج': 'خ', 'خ': 'ح', 'ح': 'ج', 'ر': 'ز', 'ز': 'ر', 'س': 'ش', 'ش': 'س', 'ص': 'ض', 'ض': 'ص', 'ط': 'ظ', 'ظ': 'ط', 'ع': 'غ', 'غ': 'ع', 'ف': 'ق', 'ق': 'ف', 'د': 'ذ', 'ذ': 'د', 'ن': 'ت' };
  var FORMS = { fa: { 'ی': 'ي', 'ک': 'ك' }, ar: { 'ي': 'ی', 'ك': 'ک', 'ة': 'ه' } };
  var MARKS = ['\u064B', '\u0651', '\u0650', '\u064F'];
  function breakWord(s, k, l) {
    if (s.length < 3 || !/[\u0600-\u06FF]/.test(s)) return s;
    var r = (k * 7 + s.length * 3 + s.charCodeAt(1)) % 10, i, out = '';
    function joinsAt(j) { return JOINS.indexOf(s.charAt(j)) >= 0 && /[\u0600-\u06FF]/.test(s.charAt(j + 1)); }
    if (r === 0 || r === 1) {
      for (i = 0; i < s.length; i++) { out += s.charAt(i); if (r === 0 && i === Math.floor((s.length - 1) / 2) && joinsAt(i)) out += 'ــ'; }
      if (r === 1 && JOINS.indexOf(s.charAt(s.length - 1)) >= 0) out += 'ـ';
      return out;
    }
    if (r === 2) {
      for (i = 0; i < s.length; i++) { out += s.charAt(i); if (i < 2 && joinsAt(i)) out += '\u200C'; }
      return out;
    }
    if (r === 3) {
      var f = FORMS[l] || {};
      return s.replace(/[یکيكة]/, function (m) { return f[m] || m; });
    }
    if (r === 4) {
      for (i = 1; i < s.length; i++) if (DOTS[s.charAt(i)]) return s.slice(0, i) + DOTS[s.charAt(i)] + s.slice(i + 1);
      return s;
    }
    if (r === 5 && s.length >= 4 && s.charAt(1) !== '\u200C' && s.charAt(2) !== '\u200C') return s.charAt(0) + s.charAt(2) + s.charAt(1) + s.slice(3);
    if (r === 6) return s.slice(0, 2) + MARKS[(k + s.length) % MARKS.length] + s.slice(2);
    if (r === 7) { i = Math.floor(s.length / 2); return s.slice(0, i + 1) + s.charAt(i) + s.slice(i + 1); }
    return s;
  }
  function flipCase(c) { if (c === 't' || c === 'T') return 't'; if (c === 'i' || c === 'I') return 'i'; return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); }
  function brokenText(s, l) {
    if (l === 'en') {
      Object.keys(TYPOS).forEach(function (k) { s = s.split(k).join(TYPOS[k]); });
      return s.replace(/[A-Za-z]/g, flipCase);
    }
    var k = 0;
    return s.split(/(\s+)/).map(function (x) { return /\s/.test(x) ? x : breakWord(x, k++, l); }).join('');
  }
  function jumbleWord(s, k) {
    var a = Array.from ? Array.from(s) : s.split(''); if (a.length < 5) return s;
    var n = a.length - 3, i = 1 + ((k * 7 + a.length) % n), x;
    for (var j = 0; j < n && a[i] === a[i + 1]; j++) i = 1 + (i % n);
    x = a[i]; a[i] = a[i + 1]; a[i + 1] = x;
    return a.join('');
  }
  function jumbleText(s, k0) { var k = k0 || 0; return s.split(/(\s+)/).map(function (x) { return /\s/.test(x) ? x : jumbleWord(x, k++); }).join(''); }
  function eachWord(s, fn) {
    var k = 0, held = false;
    return s.split(/(\s+)/).map(function (x) {
      if (/^\s*$/.test(x)) return x;
      var opens = x.indexOf('\u27E6') >= 0, closes = x.indexOf('\u27E7') >= 0, keep = held || opens;
      if (opens) held = true; if (closes) held = false;
      x = x.replace(/[\u27E6\u27E7]/g, '');
      return keep ? x : fn(x, k++);
    }).join('');
  }
  function lightText(s, l) {
    return eachWord(s, function (x, k) {
      if (k % 3 !== 1) return x;
      if (l === 'en') {
        var m = /[A-Za-z]/.exec(x); if (!m || x.replace(/[^A-Za-z]/g, '').length < 3) return x;
        var i = m.index, c = x.charAt(i), f = flipCase(c);
        if (f !== c) return x.slice(0, i) + f + x.slice(i + 1);
        var j = x.search(/[A-Za-z][^A-Za-z]*$/); return x.slice(0, j) + x.charAt(j).toUpperCase() + x.slice(j + 1);
      }
      var a = x.replace(/[^\u0600-\u06FF\u200C]/g, ''); if (a.length < 4) return x;
      var mid = Math.floor((x.length - 1) / 2);
      for (var d = 0; d < 3; d++) {
        var p = mid + (d === 0 ? 0 : d === 1 ? -1 : 1);
        if (p > 0 && p < x.length - 1 && JOINS.indexOf(x.charAt(p)) >= 0 && (JOINS + 'اآأإدذرزژوؤةىء').indexOf(x.charAt(p + 1)) >= 0 && k % 2 === 1) return x.slice(0, p + 1) + 'ـ' + x.slice(p + 1);
      }
      return /[\u0600-\u06FF]/.test(x.charAt(mid)) && !/[\u064B-\u0652\u0670]/.test(x.charAt(mid + 1) || '') ? x.slice(0, mid + 1) + x.charAt(mid) + x.slice(mid + 1) : x;
    });
  }
  function cell(ctx, x, y, r, color, alpha) {
    if (alpha <= 0.01 || r <= 0.2) return;
    var glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
    glow.addColorStop(0, rgba(color, 0.42 * alpha)); glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(color, 0.78 * alpha); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * alpha) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.62 * alpha) + ')';
    ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.18, r * 0.36, 0, TAU); ctx.fill();
  }
  function prep(c, px) {
    var k = Math.min(window.devicePixelRatio || 1, 2), size = Math.round((px || 300) * k);
    if (c.width !== size || c.height !== size) { c.width = size; c.height = size; }
    var ctx = c.getContext('2d'); ctx.setTransform(size / 600, 0, 0, size / 600, 0, 0); return ctx;
  }
  function dish(ctx) {
    ctx.clearRect(0, 0, 600, 600);
    var g = ctx.createRadialGradient(300, 276, 0, 300, 300, 330);
    g.addColorStop(0, DISH.dish[0]); g.addColorStop(0.55, DISH.dish[1]); g.addColorStop(1, DISH.dish[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(300, 300, 290, 0, TAU); ctx.fill();
    var iri = ctx.createLinearGradient(0, 0, 600, 600);
    iri.addColorStop(0, '#B57BFF'); iri.addColorStop(0.35, '#5ED6C8'); iri.addColorStop(0.68, '#FF8A78'); iri.addColorStop(1, '#E6C36A');
    ctx.save(); ctx.beginPath(); ctx.arc(300, 300, 288, 0, TAU); ctx.clip(); ctx.lineCap = 'round';
    paths.forEach(function (p, i) {
      if (!p) return;
      if (i < 4) { ctx.strokeStyle = iri; ctx.lineWidth = 1.5; ctx.globalAlpha = DISH.lineA; }
      else { ctx.strokeStyle = DISH.contour; ctx.lineWidth = i < 7 ? 1 : 1.4; ctx.globalAlpha = DISH.contourK * [0.3, 0.2, 0.1, 0.3, 0.3, 0.2][i - 4]; }
      ctx.stroke(p);
    });
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.strokeStyle = iri; ctx.lineWidth = 4.5; ctx.globalAlpha = DISH.rimA;
    ctx.beginPath(); ctx.arc(300, 300, 290 - 2.25, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  function makeGlass(seed) {
    var rnd = seeded(seed), O = { x: 334, y: 236 }, NM = 5, i, j, k;
    function rOf(p) { return Math.hypot(p.x - O.x, p.y - O.y); }
    function toEdge(q) { var d = Math.hypot(q.x - 300, q.y - 300); return { x: 300 + (q.x - 300) * 289 / d, y: 300 + (q.y - 300) * 289 / d }; }
    function ray(a0, maxLen, from) {
      var a = a0, p = from || { x: O.x, y: O.y }, pts = [p], len = 0;
      for (var n = 0; n < 60; n++) {
        a = (a + (rnd() - 0.5) * 0.34) * 0.82 + a0 * 0.18;
        var st = 12 + rnd() * 18, q = { x: p.x + Math.cos(a) * st, y: p.y + Math.sin(a) * st };
        if (Math.hypot(q.x - 300, q.y - 300) >= 289) { pts.push(toEdge(q)); break; }
        pts.push(q); p = q; len += st;
        if (maxLen && len >= maxLen) break;
      }
      return pts;
    }
    var major = [];
    for (i = 0; i < NM; i++) { var a0 = -Math.PI + (i + 0.5) * TAU / NM + (rnd() - 0.5) * 0.5; major.push({ a: a0, pts: ray(a0, 0) }); }
    major.sort(function (p, q) { return p.a - q.a; });
    var lines = [];
    function addLine(pts, wd, kind, dl, du) {
      var al = [], len = 0;
      for (var s = 1; s < pts.length; s++) { len += Math.hypot(pts[s].x - pts[s - 1].x, pts[s].y - pts[s - 1].y); al.push(rnd() < 0.18 ? 1 : 0.28 + rnd() * 0.6); }
      lines.push({ pts: pts, w: wd, kind: kind, dl: dl, du: du, a: al, len: len, hue: rnd() < 0.5 ? Math.floor(rnd() * 5) : -1, hueAt: Math.floor(rnd() * Math.max(1, pts.length - 2)) });
    }
    major.forEach(function (m) { var L = 0; for (var s = 1; s < m.pts.length; s++) L += Math.hypot(m.pts[s].x - m.pts[s - 1].x, m.pts[s].y - m.pts[s - 1].y); addLine(m.pts, 2.1, 'ray', 0.8 + L / 600 * 0.8, 1.6 + L / 600 * 0.9); });
    for (i = 0; i < NM; i++) {
      var a1 = major[i].a + ((major[(i + 1) % NM].a - major[i].a + TAU) % TAU) * (0.35 + rnd() * 0.3);
      if (rnd() < 0.25) addLine(ray(a1, 40 + rnd() * 110), 1.3, 'thin', 0.3 + rnd() * 0.6, 1.0);
      var mp = major[i].pts; if (mp.length > 5 && rnd() < 0.4) {
        var at = 2 + Math.floor(rnd() * (mp.length - 4)), dir = Math.atan2(mp[at].y - mp[at - 1].y, mp[at].x - mp[at - 1].x) + (rnd() < 0.5 ? -1 : 1) * (0.45 + rnd() * 0.4);
        addLine(ray(dir, 26 + rnd() * 70, mp[at]), 1.1, 'thin', 0.4 + rnd() * 0.6, 1.1);
      }
    }
    function vAt(m, R) { var best = 0, bd = 1e9; m.pts.forEach(function (q, s) { var d = Math.abs(rOf(q) - R); if (d < bd) { bd = d; best = s; } }); return best; }
    var RADII = [34 + rnd() * 8, 84 + rnd() * 18, 150 + rnd() * 26], ring = [];
    RADII.forEach(function (R, kk) {
      ring[kk] = [];
      for (i = 0; i < NM; i++) {
        var on = kk === 1 && rnd() > 0.35;
        var m1 = major[i], m2 = major[(i + 1) % NM], ia = vAt(m1, R * (0.95 + rnd() * 0.1)), ib = vAt(m2, R * (0.95 + rnd() * 0.1));
        if (!on || ia === 0 || ib === 0 || ia >= m1.pts.length - 1 || ib >= m2.pts.length - 1) { ring[kk][i] = null; continue; }
        var A = m1.pts[ia], B = m2.pts[ib], pts = [A], bow = 0.08 + rnd() * 0.12;
        for (var q = 1; q < 4; q++) { var f = q / 4, x = A.x + (B.x - A.x) * f, y = A.y + (B.y - A.y) * f, b2 = Math.sin(Math.PI * f) * bow; pts.push({ x: x + (x - O.x) * b2 + (rnd() - 0.5) * 6, y: y + (y - O.y) * b2 + (rnd() - 0.5) * 6 }); }
        pts.push(B);
        ring[kk][i] = { ia: ia, ib: ib, pts: pts };
        addLine(pts, kk ? 1.2 : 1.6, 'ring', 0.05 + kk * 0.15 + rnd() * 0.3, 0.9 + rnd() * 0.3);
      }
    });
    function edgeArc(p, q) {
      var a = Math.atan2(p.y - 300, p.x - 300), b = Math.atan2(q.y - 300, q.x - 300), d = b - a, out = [];
      while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      for (var s = 1; s < 8; s++) out.push({ x: 300 + Math.cos(a + d * s / 8) * 289, y: 300 + Math.sin(a + d * s / 8) * 289 });
      return out;
    }
    var shards = [];
    for (i = 0; i < NM; i++) {
      var n1 = major[i], n2 = major[(i + 1) % NM], bands = [{ ia: 0, ib: 0, pts: null }];
      for (k = 0; k < RADII.length; k++) if (ring[k][i]) bands.push(ring[k][i]);
      bands.push({ ia: n1.pts.length - 1, ib: n2.pts.length - 1, edge: true });
      for (j = 0; j + 1 < bands.length; j++) {
        var lo = bands[j], hi = bands[j + 1], poly = [], s2;
        for (s2 = lo.ia; s2 <= hi.ia; s2++) poly.push(n1.pts[s2]);
        if (hi.edge) poly = poly.concat(edgeArc(n1.pts[hi.ia], n2.pts[hi.ib])); else poly = poly.concat(hi.pts.slice(1, -1));
        for (s2 = hi.ib; s2 >= lo.ib; s2--) poly.push(n2.pts[s2]);
        if (lo.pts) poly = poly.concat(lo.pts.slice(1, -1).reverse());
        var big = j > 0 ? 1 : 0.5;
        shards.push({ poly: poly, dx: (rnd() - 0.5) * 4.5 * big, dy: (rnd() - 0.5) * 4.5 * big, tint: rnd() < 0.55 ? 0.015 + rnd() * 0.035 : -(0.02 + rnd() * 0.05), sheen: rnd() < 0.35 });
      }
    }
    var crush = [];
    for (i = 0; i < 12; i++) { var ca = rnd() * TAU, c1 = 1 + rnd() * 6, c2 = c1 + 3 + rnd() * 11; crush.push([O.x + Math.cos(ca) * c1, O.y + Math.sin(ca) * c1, O.x + Math.cos(ca + (rnd() - 0.5) * 0.7) * c2, O.y + Math.sin(ca + (rnd() - 0.5) * 0.7) * c2]); }
    return { O: O, lines: lines, shards: shards, crush: crush };
  }
  var GLASS = makeGlass(61);
  function polyPath(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); }
  function partOf(L, f) {
    if (f >= 1) return L.pts; if (f <= 0) return [];
    var want = L.len * f, out = [L.pts[0]], got = 0;
    for (var s = 1; s < L.pts.length; s++) {
      var a = L.pts[s - 1], b = L.pts[s], d = Math.hypot(b.x - a.x, b.y - a.y);
      if (got + d >= want) { var u = (want - got) / d; out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }); return out; }
      out.push(b); got += d;
    }
    return out;
  }
  function glassFrame(c, base, h) {
    var ctx = prep(c, c.clientWidth || 300), W = c.width, k = W / 600, G = GLASS, tm = h * 4.2;
    if (h >= 1) { base(ctx); return; }
    var off = c._off || (c._off = doc.createElement('canvas'));
    if (off.width !== W || off.height !== W) { off.width = W; off.height = W; }
    var o = off.getContext('2d'); o.setTransform(k, 0, 0, k, 0, 0); base(o);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, W); ctx.drawImage(off, 0, 0);
    var slide = 1 - ease(clamp01((tm - 0.5) / 3.0));
    ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.beginPath(); ctx.arc(300, 300, 289, 0, TAU); ctx.clip();
    G.shards.forEach(function (s) {
      if (slide <= 0.01) return;
      ctx.save(); polyPath(ctx, s.poly); ctx.clip();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(off, s.dx * k * slide, s.dy * k * slide); ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.fillStyle = s.tint > 0 ? 'rgba(255,255,255,' + (s.tint * slide) + ')' : 'rgba(0,0,0,' + (-s.tint * slide) + ')'; ctx.fillRect(0, 0, 600, 600);
      if (s.sheen) { var p0 = s.poly[0], p1 = s.poly[Math.floor(s.poly.length / 2)], g = ctx.createLinearGradient(p0.x, p0.y, p1.x, p1.y); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + (0.045 * slide) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600); }
      ctx.restore();
    });
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    G.lines.forEach(function (L) {
      var f = 1 - clamp01((tm - L.dl) / L.du), pts = partOf(L, f);
      if (pts.length < 2) return;
      for (var s = 1; s < pts.length; s++) {
        var a = pts[s - 1], b = pts[s], al = L.a[Math.min(s - 1, L.a.length - 1)], nx = -(b.y - a.y), ny = b.x - a.x, nl = Math.hypot(nx, ny) || 1;
        nx /= nl; ny /= nl;
        ctx.strokeStyle = 'rgba(4,2,12,' + (0.3 * al + 0.08) + ')'; ctx.lineWidth = L.w * 1.3;
        ctx.beginPath(); ctx.moveTo(a.x + nx * 1.4, a.y + ny * 1.4); ctx.lineTo(b.x + nx * 1.4, b.y + ny * 1.4); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.95 * al) + ')'; ctx.lineWidth = L.w * (0.55 + 0.45 * al);
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (L.hue >= 0 && (s - 1 === L.hueAt || s - 2 === L.hueAt)) {
          ctx.strokeStyle = rgba(TONES_DARK[L.hue], 0.75); ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(a.x - nx * 1.6, a.y - ny * 1.6); ctx.lineTo(b.x - nx * 1.6, b.y - ny * 1.6); ctx.stroke();
          ctx.strokeStyle = rgba(TONES_DARK[(L.hue + 2) % 5], 0.55);
          ctx.beginPath(); ctx.moveTo(a.x - nx * 2.8, a.y - ny * 2.8); ctx.lineTo(b.x - nx * 2.8, b.y - ny * 2.8); ctx.stroke();
        }
      }
    });
    var cr = 1 - clamp01((tm - 3.2) / 0.8);
    if (cr > 0) {
      var O = G.O, gl = ctx.createRadialGradient(O.x, O.y, 0, O.x, O.y, 18);
      gl.addColorStop(0, 'rgba(255,255,255,' + (0.3 * cr) + ')'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(O.x, O.y, 18, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * cr) + ')'; ctx.lineWidth = 0.9;
      G.crush.forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); });
    }
    ctx.restore();
  }
  function smileyTargets() {
    var t = [], i, a;
    for (i = 0; i < 20; i++) { a = -Math.PI / 2 + i * TAU / 20; t.push([300 + Math.cos(a) * 196, 300 + Math.sin(a) * 196, 12, i % 5]); }
    t.push([248, 250, 16, -1], [352, 250, 16, -1]);
    for (i = 0; i <= 6; i++) { a = Math.PI * (0.2 + 0.6 * i / 6); t.push([300 - Math.cos(a) * 96, 312 + Math.sin(a) * 70, 11, -1]); }
    return t;
  }
  var TARGETS = smileyTargets();
  function smileyBase(ctx, p) {
    var rnd = seeded(77), t = TARGETS, i, cells = [];
    dish(ctx);
    for (i = 0; i < t.length; i++) {
      var hx = 160 + rnd() * 280, hy = 470 + rnd() * 50 - Math.abs(hx - 300) * 0.25, e = ease(clamp01(p * 1.6 - i * (0.6 / t.length)));
      cells.push({ x: hx + (t[i][0] - hx) * e, y: hy + (t[i][1] - hy) * e, r: 16 + (t[i][2] - 16) * e, col: t[i][3] >= 0 ? TONES_DARK[t[i][3]] : WHITE, white: t[i][3] < 0, k: i });
    }
    var back = cells.filter(function (q) { return q.white && q.k < t.length - 2; }), mid = cells.filter(function (q) { return !q.white; }), top = cells.filter(function (q) { return q.white && q.k >= t.length - 2; });
    back.concat(mid, top).forEach(function (q) { cell(ctx, q.x, q.y, q.r, q.col, 1); });
  }
  var picNow = { p: 0, h: 0 };
  var whenWhole = [];
  function smileyPic(p, h) {
    picNow.p = p; picNow.h = h; glassFrame(canvas, function (ctx) { smileyBase(ctx, p); }, h);
    if (p >= 1 && h >= 1 && whenWhole.length) whenWhole.splice(0).forEach(function (fn) { window.setTimeout(fn, 150); });
  }
  var HEAL = 2800;
  function healAndGather() {
    if (reduce()) { smileyPic(1, 1); return; }
    var t0 = performance.now();
    healing = t0 + HEAL;
    (function f() {
      var tm = performance.now() - t0;
      smileyPic(clamp01((tm - 330) / 1500), clamp01(tm / HEAL));
      if (tm < HEAL) window.requestAnimationFrame(f);
    })();
  }
  function redrawPic() { if (performance.now() > healing) smileyPic(fixed.pic ? 1 : 0, fixed.pic ? 1 : 0); }
  var STAIN = '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g fill="none" stroke="var(--stain)" stroke-linecap="round">' +
    '<circle cx="60" cy="60" r="43" stroke-width="5.5" opacity=".55"/><circle cx="61.5" cy="58.5" r="41" stroke-width="2" opacity=".5"/>' +
    '<path d="M22 70 C 18 84, 30 98, 44 101" stroke-width="3" opacity=".35"/></g><circle cx="60" cy="60" r="40" fill="var(--stain)" opacity=".07"/>' +
    '<circle cx="104" cy="96" r="5" fill="var(--stain)" opacity=".32"/><circle cx="112" cy="84" r="2.6" fill="var(--stain)" opacity=".3"/></svg>';
  var BALL = '<svg viewBox="0 0 60 60" aria-hidden="true" focusable="false"><ellipse cx="31" cy="52" rx="22" ry="5" fill="#000" opacity=".12"/>' +
    '<path d="M10 30 L16 13 L29 7 L44 10 L53 22 L51 39 L41 50 L24 51 L12 43 Z" fill="#F3F0E8" stroke="#B9B2A3" stroke-width="1.2" stroke-linejoin="round"/>' +
    '<path d="M16 13 L27 24 L29 7 M27 24 L44 10 M27 24 L36 34 L53 22 M36 34 L41 50 M36 34 L22 38 L12 43 M22 38 L24 51 M22 38 L27 24 M10 30 L22 38" fill="none" stroke="#C9C2B3" stroke-width="1" stroke-linejoin="round"/>' +
    '<path d="M27 24 L36 34 L22 38 Z" fill="#E2DCCF"/><path d="M36 34 L53 22 L51 39 L41 50 Z" fill="#E9E4D8"/>' +
    around([[10, 30], [16, 13], [29, 7], [44, 10], [53, 22], [51, 39], [41, 50], [24, 51], [12, 43]], 6.5) + '</svg>';
  function around(points, d) {
    var n = points.length, area = 0, s;
    points.forEach(function (p, i) { var q = points[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); s = area > 0 ? 1 : -1;
    function out(u, v) { var l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [s * (v[1] - u[1]) / l, s * (u[0] - v[0]) / l]; }
    return '<polygon class="paper-ring" points="' + points.map(function (p, i) {
      var a = out(points[(i + n - 1) % n], p), b = out(p, points[(i + 1) % n]), x = a[0] + b[0], y = a[1] + b[1], l = Math.max(0.5, (x * x + y * y) / 2);
      return (p[0] + x / l * d).toFixed(1) + ',' + (p[1] + y / l * d).toFixed(1);
    }).join(' ') + '"/>';
  }
  var FLY = '<svg viewBox="0 0 24 22" aria-hidden="true" focusable="false"><g class="w"><ellipse cx="7.5" cy="7" rx="6.5" ry="3.6" transform="rotate(-28 7.5 7)" fill="rgba(210,225,255,.55)" stroke="rgba(120,130,160,.8)" stroke-width=".7"/>' +
    '<ellipse cx="16.5" cy="7" rx="6.5" ry="3.6" transform="rotate(28 16.5 7)" fill="rgba(210,225,255,.55)" stroke="rgba(120,130,160,.8)" stroke-width=".7"/></g>' +
    '<ellipse cx="12" cy="13" rx="3.6" ry="5.6" fill="#24212E" stroke="rgba(255,255,255,.35)" stroke-width=".6"/><circle cx="12" cy="6.6" r="2.7" fill="#2E2A3A"/>' +
    '<circle cx="10.6" cy="6" r="1.1" fill="#8A2D2D"/><circle cx="13.4" cy="6" r="1.1" fill="#8A2D2D"/>' +
    '<path d="M9 11 L5 9 M9 14 L4.5 15 M9.5 17 L6 20 M15 11 L19 9 M15 14 L19.5 15 M14.5 17 L18 20" stroke="#24212E" stroke-width=".8" stroke-linecap="round"/></svg>';
  var NO_IMG = '<svg viewBox="0 0 40 32" focusable="false"><path d="M3 4 H37 V22 L31 17 L27 22 L23 18 L18 25 L12 19 L3 28 Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<circle cx="11" cy="11" r="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3 28 V30 H16 M24 30 H37 V26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  var ART = window.SiteArt || {};
  function weird(small) {
    function blob(x, y, rx, ry) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"/><ellipse cx="' + (x - rx * 0.2) + '" cy="' + (y - ry * 0.2) + '" rx="' + (rx * 0.36) + '" ry="' + (ry * 0.36) + '"/>'; }
    var d = '<path d="M258 30 C 228 26, 210 58, 194 64 L 184 50 L 172 80 C 150 80, 122 48, 98 56 S 72 66, 62 58 C 48 48, 52 30, 36 26 C 24 22, 15 30, 17 41"/>' +
      '<path d="M258 56 C 238 52, 222 70, 206 80 M188 92 C 170 98, 132 86, 112 80" opacity="0.5"/>' +
      blob(150, 79, 10, 4.5) + blob(206, 47, 3, 7) + blob(70, 93, 3.4, 3.4);
    return '<svg class="' + (small ? 'gl-art-sm' : 'gl-art') + ' gl-weird" viewBox="' + (small ? '0 40 136 60' : '0 0 260 100') + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false">' +
      '<g transform="translate(2.6 -2.2)" opacity="0.45" style="color:var(--coral)">' + d + '</g>' + d + '</svg>';
  }
  function cornerArt(done) { return done && ART.corner ? ART.corner(true, false) + ART.corner(true, true) : weird(false) + weird(true); }
  function verStr(n) {
    var steps = Math.floor(n / TOTAL * 6 + 1e-9), v = '\u22120.0000214';
    if (steps >= 1) v = v.slice(1);
    for (var z = 1; z < steps; z++) v = v.replace('0', '*');
    return v;
  }
  function numeral(s) { return '<bdi dir="ltr" class="bk-num">' + s.replace(/[*]+/g, '<span class="bk-star">$&</span>') + '</bdi>'; }
  function ltr(html) { return html.replace(/\u2212[0-9۰-۹٠-٩.٫]+|[*][*.٫0-9۰-۹٠-٩]+/, numeral); }
  var GLYPH = {
    '2': ['M3.5 9.5C3.2 4.2 9 1.8 13.2 3.6C17.2 5.4 16.4 10.4 12.6 14.2C9.6 17.2 6 20.6 3.4 24.8C7.8 24.4 12.6 24.6 17 24.2'],
    '1': ['M6.4 7.6C8 6.6 9.6 5 11 3.2C11.2 10.6 11 17.6 11.2 25'],
    'fa1': ['M11.8 3.6C11.6 10 10.4 18 8.2 25.2'],
    'ar1': ['M8.6 3.4C8.8 9.8 9.8 17.6 11.6 25.4'],
    '3': ['M4.2 6.4C7.4 2.2 15.6 2.4 15 8C14.6 11.2 11.4 12.8 8.4 13.2C13.2 12.8 17.4 16 16 20.8C14.6 25.6 7 26.4 3.4 23'],
    'ar3': ['M5.4 25.6C5.2 18.6 5.2 11.6 5.4 5.2C6.6 7.2 8.6 7.4 10.2 4.6C10.4 6.6 11.4 7 12.6 6.2C14.2 5.2 15.4 3.8 16.6 2.2'],
    'fa2': ['M12.6 9C12.4 4.8 6.8 3.2 4.6 6.4C3.4 8.6 6.8 12.4 9.8 15.6C12.4 18.4 14.6 21.6 16.6 25.2'],
    'fa3': ['M5 5.4C6 8 7.2 10 8.8 11.8C11 15.6 13.4 20.4 15.8 25.2', 'M13.2 4.2C12 7 10.6 9.6 8.8 11.8'],
    'ar2': ['M5.6 25.6C5.4 18.4 5.4 11 5.6 4.8C8.6 6.6 12.2 5.8 16 2.8'],
    '?': ['M5.6 8.4C5.4 3.8 12.8 2.6 13.6 7.4C14.2 11.2 9.8 12.2 9.6 17.6'],
    '/': ['M4.4 26.4C8 18.6 12 10.6 16 2.8'],
    '=': ['M3.4 12.6C7.6 11.8 12 11.4 16.4 11.2', 'M3.8 18.6C8 18 12.2 17.6 16.6 17.4']
  };
  var NARROW = { '1': 1, 'fa1': 1, 'ar1': 1 };
  var INK = '#2C3F94', PENCIL = '#55555C', FAINT = 0.44;
  var FIGS = { en: ['2', 'fa1', 'ar3'], fa: ['fa2', 'ar1', '3'], ar: ['ar2', '1', 'fa3'] };
  function wobbly(cx, cy, r, seed) {
    var rnd = seeded(seed), p = [], n = Math.max(12, Math.round(r * 1.8)), a0 = rnd() * TAU;
    for (var i = 0; i <= n + 1; i++) { var t = a0 + i / n * TAU, rr = r * (1 + (rnd() - 0.5) * 0.08); p.push((cx + Math.cos(t) * rr).toFixed(2) + ' ' + (cy + Math.sin(t) * rr).toFixed(2)); }
    return 'M' + p[0] + ' L' + p.slice(1).join(' L');
  }
  function noteSVG() {
    var f = FIGS[lang], pw = 1.7, x = 0, out = '';
    function stroke(d, t, wd) {
      return '<path' + (t ? ' transform="' + t + '"' : '') + ' d="' + d + '" stroke-width="' + (wd || pw) + '"/>' +
        '<path transform="translate(.35 .3)' + (t ? ' ' + t : '') + '" d="' + d + '" stroke-width="' + ((wd || pw) * 0.45) + '" opacity=".45"/>';
    }
    out += '<g class="sum" fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round">';
    [f[0], f[1], ' ', '/', ' ', f[2], ' ', '=', ' '].forEach(function (g) {
      if (g === ' ') { x += 7; return; }
      GLYPH[g].forEach(function (d) { out += stroke(d, 'translate(' + x + ' 0)'); });
      x += NARROW[g] ? 13 : 17;
    });
    var qx = x + 6;
    out += stroke(GLYPH['?'][0], 'translate(' + qx + ' 0)') +
      '<circle cx="' + (qx + 9.6) + '" cy="22.8" r="1.15" fill="' + INK + '" stroke="none"/>' +
      stroke(wobbly(qx + 9.6, 13.8, 14.8, 77), '', pw * 0.85) + '</g>';
    var cx = 30, cy = 46, groups = [2, 2, 2, 1];
    out += '<g class="seven">';
    groups.forEach(function (gn, gi) {
      for (var k = 0; k < gn; k++) {
        var dx = cx + k * 9.8, dy = cy - (gi + k) % 2 * 0.8;
        out += '<circle cx="' + dx + '" cy="' + dy + '" r="3.7" fill="none" stroke="' + INK + '" stroke-width="1.1"/><circle cx="' + (dx - 0.6) + '" cy="' + (dy - 0.6) + '" r="1.15" fill="' + INK + '"/>';
      }
      cx += gn * 9.8 + 6.5;
    });
    return out + '</g>';
  }
  function foldX(y) { return 96 + y * 0.06; }
  function foldY(x) { return 104 - x * 0.05; }
  function makeSheet(seed, dist, foldPts) {
    var rnd = seeded(seed), NX = 10, NY = 8, V = [], i, j, T = [];
    for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++) {
      var x = 6 + i * 188 / NX + (i && i < NX ? (rnd() - 0.5) * 12 : 0), y = 6 + j * 138 / NY + (j && j < NY ? (rnd() - 0.5) * 10 : 0);
      if (i === 0 || i === NX) x += (rnd() - 0.5) * 7; if (j === 0 || j === NY) y += (rnd() - 0.5) * 7;
      var f = dist(x, y), h = (rnd() - 0.5) * 9 - 7 * Math.exp(-f * f / 90) + (f > 0 ? 2.5 : 0);
      V.push({ x: x, y: y, h: h });
    }
    function v(a, b) { return V[b * (NX + 1) + a]; }
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
      var a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1);
      if (rnd() < 0.5) { T.push([a, b, c]); T.push([a, c, d]); } else { T.push([a, b, d]); T.push([b, c, d]); }
    }
    var L = [-0.45, -0.55, 0.70], ll = Math.hypot(L[0], L[1], L[2]); L = L.map(function (q) { return q / ll; });
    var faces = T.map(function (t) {
      var ux = t[1].x - t[0].x, uy = t[1].y - t[0].y, uz = t[1].h - t[0].h, wx = t[2].x - t[0].x, wy = t[2].y - t[0].y, wz = t[2].h - t[0].h;
      var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
      var nl = Math.hypot(nx, ny, nz), lit = (nx * L[0] + ny * L[1] + nz * L[2]) / nl;
      return { pts: t.map(function (q) { return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' '), k: Math.max(0.885, Math.min(1.015, 0.74 + 0.30 * lit)) };
    });
    var rim = [];
    for (i = 0; i <= NX; i++) rim.push(v(i, 0)); for (j = 1; j <= NY; j++) rim.push(v(NX, j));
    for (i = NX - 1; i >= 0; i--) rim.push(v(i, NY)); for (j = NY - 1; j > 0; j--) rim.push(v(0, j));
    var ridges = [];
    T.forEach(function (t) { for (var e = 0; e < 3; e++) { var p = t[e], q = t[(e + 1) % 3]; if (Math.abs(p.h - q.h) > 6.5 && rnd() < 0.55) ridges.push('M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'L' + q.x.toFixed(1) + ' ' + q.y.toFixed(1)); } });
    return { faces: faces, rim: rim.map(function (q) { return q.x.toFixed(1) + ',' + q.y.toFixed(1); }).join(' '), ring: around(rim.map(function (q) { return [q.x, q.y]; }), 3), ridges: ridges, fold: 'M' + foldPts.join(' L') };
  }
  var SHEETS = null;
  function sheets() {
    if (!SHEETS) SHEETS = {
      1: makeSheet(2112, function (x, y) { return x - foldX(y); }, (function () { var p = []; for (var y = 4; y <= 146; y += 9) p.push((foldX(y) + Math.sin(y * 0.4) * 0.8).toFixed(1) + ' ' + y); return p; })()),
      2: makeSheet(1207, function (x, y) { return y - foldY(x); }, (function () { var p = []; for (var x = 4; x <= 196; x += 10) p.push(x + ' ' + (foldY(x) + Math.sin(x * 0.35) * 0.8).toFixed(1)); return p; })())
    };
    return SHEETS;
  }
  function shade(k) { return 'rgb(' + [246, 242, 233].map(function (c) { return Math.round(c * k); }).join(',') + ')'; }
  function sheetBase(n, id) {
    var S0 = sheets()[n];
    return '<polygon points="' + S0.rim + '" transform="translate(3 4)" fill="#000" opacity=".13"/>' +
      '<g clip-path="url(#' + id + 'c)">' +
      S0.faces.map(function (f) { return '<polygon points="' + f.pts + '" fill="' + shade(f.k) + '" stroke="' + shade(f.k) + '" stroke-width=".35"/>'; }).join('') +
      '<g fill="none" stroke="#B4AC9B" stroke-width=".5" stroke-linecap="round" opacity=".6">' + S0.ridges.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>';
  }
  function pencilFilter(id) {
    return '<filter id="' + id + 'p" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale=".9" result="d"/><feComponentTransfer in="n" result="g"><feFuncA type="linear" slope="1.5" intercept="-.2"/></feComponentTransfer><feComposite in="d" in2="g" operator="in"/></filter>';
  }
  function inkFilter(id) {
    return '<filter id="' + id + 'b" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale=".6" result="d"/><feGaussianBlur in="d" stdDeviation=".18"/></filter>';
  }
  var SCRIBBLES = [
    [12, 28, 15, -7, '', 84], [131, 25, 16, 4, 'strike', 56], [116, 47, 9.5, -2, '', 76], [130, 66, 11.5, 6, '', 45],
    [124, 88, 17, 12, '', 34], [131, 117, 12.5, -18, 'tick', 44], [12, 113, 11.5, -13, '', 36], [50, 117, 9.5, -21, '', 62],
    [84, 121.5, 11, -17, 'under', 40], [9, 133.5, 11.5, 1, 'arrow', 72], [166, 134.5, 11, -3, '', 30]
  ];
  var OWN_PLACE = { fa: { 8: [80, 121, 11, -12, 'under', 47] } };
  var SKETCH_CELL = { x: 150, y: 126.5, r: 7.2 };
  var HAND_SIZE = { en: 1, fa: 0.86, ar: 1 };
  function scribblesSVG(id, H) {
    var out = '';
    function line(d) { return '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>'; }
    function n(v) { return v.toFixed(1); }
    SCRIBBLES.forEach(function (s, i) {
      var h = H && H.words[i]; if (!h) return;
      s = (OWN_PLACE[lang] || {})[i] || s;
      var z0 = s[2] * (HAND_SIZE[lang] || 1), z = Math.min(z0, s[5] * 1000 / h.w);
      if (s[4] === 'arrow' && z < z0) z = Math.max(z, Math.min(8.6, 118000 / h.w));
      var k = z / 1000, W = h.w * k;
      out += '<g transform="translate(' + s[0] + ' ' + s[1] + ') rotate(' + s[3] + ')" filter="url(#' + id + 'b)"><path transform="scale(' + k.toFixed(5) + ')" d="' + h.d + '" fill="' + INK + '"/>';
      if (s[4] === 'strike') out += line('M-2.5 ' + n(-0.26 * z) + 'C' + n(W * 0.3) + ' ' + n(-0.37 * z) + ' ' + n(W * 0.62) + ' ' + n(-0.18 * z) + ' ' + n(W + 2.2) + ' ' + n(-0.24 * z)) +
        line('M-1.4 ' + n(-0.1 * z) + 'C' + n(W * 0.34) + ' ' + n(-0.2 * z) + ' ' + n(W * 0.66) + ' ' + n(-0.02 * z) + ' ' + n(W + 1) + ' ' + n(-0.12 * z));
      if (s[4] === 'under') out += line('M-1 2.4C' + n(W / 3) + ' 1.5 ' + n(W * 2 / 3) + ' 3 ' + n(W + 1.2) + ' 1.9') + line('M.2 4.8C' + n(W / 3) + ' 4 ' + n(W * 2 / 3) + ' 5.4 ' + n(W + 0.4) + ' 4.5');
      if (s[4] === 'tick') out += line('M' + n(W + 2.6) + ' -4.4L' + n(W + 5.6) + ' -.8L' + n(W + 11.8) + ' -9.8');
      if (s[4] === 'arrow') {
        var tx = SKETCH_CELL.x - SKETCH_CELL.r - 2.6 - s[0], ty = SKETCH_CELL.y + 2 - s[1];
        out += line('M' + n(W + 3) + ' -3.6C' + n(W + 10) + ' -.6 ' + n(tx - 9) + ' ' + n(ty + 7) + ' ' + n(tx) + ' ' + n(ty)) + line('M' + n(tx - 5.6) + ' ' + n(ty - 0.4) + 'L' + n(tx) + ' ' + n(ty) + 'L' + n(tx - 2.4) + ' ' + n(ty + 5));
      }
      out += '</g>';
    });
    return out + '<g class="cell-sketch" fill="none" stroke="' + INK + '" stroke-width="1" stroke-linecap="round" filter="url(#' + id + 'b)">' +
      '<path d="' + wobbly(SKETCH_CELL.x, SKETCH_CELL.y, SKETCH_CELL.r, 31) + '"/><path d="' + wobbly(SKETCH_CELL.x - 2.2, SKETCH_CELL.y - 2, 2.7, 32) + '"/></g>';
  }
  function sketchesSVG(H) {
    var P = [], i;
    var g = 'M9 3.4L55 3.6C60 3.7 61.4 6 61.3 10L61 55C61 59.4 58.6 61.2 54.6 61.2L9.6 61C5 61 3.1 58.6 3.2 54L3.4 9C3.5 5 5.4 3.3 9 3.4' +
      'M11 6.6L53.4 6.8C56.8 6.9 58 8.2 57.9 11.2L57.6 53.4C57.5 56.4 56.2 57.8 53.2 57.8L11.4 57.6C8 57.6 6.6 56.2 6.7 53L6.9 10.8C7 7.8 8.2 6.5 11 6.6' +
      'M13 43L27.6 5.4L41.4 39M30.4 6.4L44.2 38.6M19.8 28.2L36.2 27.6M9.6 43.4L17.2 43.2M37.6 39.4L47 39.2' +
      'M30.6 35.2L60 34.2M44.8 35.2L44.6 57.6M48.6 35L48.4 57.4M40.4 57.8L53 57.6' +
      'M15 14C3 20 3 31 12 36C21 41 21 50 12 55.4M21 17.4C11 22.4 9.6 30.6 16.4 35.4M8.2 40.6L18.2 40.8M7.4 45.4L18.8 45.6M8.4 50.2L17.8 50.4' +
      'M43.2 14.6L45.4 17.6M49.8 11.8L48.6 16.8M50.4 21L55.8 22.4M49.4 22.8L51.2 25.2';
    P.push('<g transform="translate(66 30) scale(1.0)"><path d="' + g + '"/><path d="' + [wobbly(41, 13, 2.6, 41), wobbly(51, 9.5, 2.6, 42), wobbly(47, 20, 3.4, 43), wobbly(58.5, 23, 2.6, 44), wobbly(52.5, 27.6, 3, 45)].join('') + '"/></g>');
    P.push('<g transform="translate(12 12)"><path d="' + wobbly(15, 15, 13, 51) + 'M7 22L12 7L17 22M9 17L15 17M16 9L26 9M21 9L21 23M2 3.4L29 28M28 2.6L3 28.4"/></g>');
    P.push('<g transform="translate(152 12)"><path d="M4.4 3L26 3.4C28 3.5 28.6 4.6 28.5 6.5L28.2 25C28.1 27 27 27.8 25 27.8L5 27.6C3 27.6 2.4 26.4 2.5 24.6L2.8 5.2C2.9 3.6 3.4 3 4.4 3' +
      'M7 23L13.6 5.6L20.4 23M9.6 16L17.6 16M16.4 19.6L26.2 19.4M21.2 19.6L21 26M4.6 8C10.6 12 1 18 6.6 22.6"/></g>');
    P.push('<path d="' + wobbly(169, 72, 15, 61) + '"/>');
    P.push('<g transform="translate(159.4 67.4)"><path d="M4.2 0L.4 6.2L6 6.2M4.4.6L4.4 9.4"/><path transform="translate(7.4 0)" d="M3 0C5.6 0 6.2 3 6.2 4.6C6.2 7 5 9.2 3 9.2C1 9.2-.2 7-.2 4.6C-.2 2.4.6 0 3 0"/><path transform="translate(14.4 0)" d="M4.2 0L.4 6.2L6 6.2M4.4.6L4.4 9.4"/></g>');
    P.push('<path d="' + wobbly(177.6, 81.4, 1.6, 62) + '"/>');
    P.push('<path d="M14 136.6L62.4 136M17 136V115H22V136M22.6 136V119H27.1V136M27.7 136V112H33.7V136M34.3 136V117H38.8V136M39.4 136V113.6H44V136' +
      'M49 136L53.9 134.9L48.9 113.4L44 114.6Z"/>');
    var ring = ''; for (i = 0; i < 12; i++) { var t = i / 12 * TAU; ring += wobbly(160 + Math.cos(t) * 12.4, 121 + Math.sin(t) * 12.4, 1.7, 70 + i); }
    P.push('<path d="' + wobbly(160, 121, 14.8, 69) + wobbly(160, 121, 10, 68) + ring + 'M153.4 121.6L158.2 126.6L167.2 114.4"/>');
    P.push('<g class="sk-linac" transform="translate(9 50)"><path d="M2 4.2L2.2 36L13 36.2L13.2 4Z' +
      'M13 8.2L30 8C34 8 36 10 36.2 13L36 15.2L28 15L28 13.6L13.2 13.4M28.6 15.2L29.6 19.8L34.6 19.6L35.6 15.2' +
      'M32 20.8L32 22.4M32 23.6L32 25.2' +
      'M17 27.2L42 27L42.2 29.6L17.2 29.4ZM24 29.6L24.2 36M19 36.2L29.4 36' +
      'M21.6 26.6C26 24.4 34 24.4 38.6 26.4' + wobbly(40.4, 24.6, 1.8, 91) + '"/></g>');
    var LC = { x: 97, y: 124, R: 12.6, r: 4.4 }, life = '', NUM = [
      'M-.9 -1.4L.3 -2.7L.3 2.7', 'M-1.5 -1.5C-1.3 -3.1 1.5 -3.1 1.4 -1.3C1.3 0 -.6 1.2 -1.5 2.7L1.7 2.7',
      'M-1.4 -2.3C0 -3.3 1.6 -2.5 1.2 -1.1C.9 -.3 0 -.1 -.4 -.1C.8 -.1 1.8 .7 1.4 1.8C1 3 -.8 3.1 -1.6 2',
      'M.8 2.7L.8 -2.7L-1.7 1L1.9 1', 'M1.4 -2.7L-1 -2.7L-1.3 -.5C0 -1.1 1.6 -.5 1.5 1C1.4 2.6 -.6 3.1 -1.6 2'];
    for (i = 0; i < 5; i++) {
      var a0 = -Math.PI / 2 + i * TAU / 5, px = LC.x + Math.cos(a0) * LC.R, py = LC.y + Math.sin(a0) * LC.R;
      life += wobbly(px, py, LC.r, 80 + i);
      var b0 = a0 + 0.42, b1 = a0 + TAU / 5 - 0.42, q0 = [LC.x + Math.cos(b0) * LC.R, LC.y + Math.sin(b0) * LC.R], q1 = [LC.x + Math.cos(b1) * LC.R, LC.y + Math.sin(b1) * LC.R];
      var bm = (b0 + b1) / 2, qm = [LC.x + Math.cos(bm) * (LC.R + 1.1), LC.y + Math.sin(bm) * (LC.R + 1.1)], tn = b1 + Math.PI / 2;
      life += 'M' + q0[0].toFixed(1) + ' ' + q0[1].toFixed(1) + 'Q' + qm[0].toFixed(1) + ' ' + qm[1].toFixed(1) + ' ' + q1[0].toFixed(1) + ' ' + q1[1].toFixed(1) +
        'M' + (q1[0] - Math.cos(tn - 0.5) * 2.2).toFixed(1) + ' ' + (q1[1] - Math.sin(tn - 0.5) * 2.2).toFixed(1) + 'L' + q1[0].toFixed(1) + ' ' + q1[1].toFixed(1) + 'L' + (q1[0] - Math.cos(tn + 0.6) * 2.2).toFixed(1) + ' ' + (q1[1] - Math.sin(tn + 0.6) * 2.2).toFixed(1);
      P.push('<path transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" d="' + NUM[i] + '" stroke-width=".7"/>');
    }
    P.push('<path class="sk-life" d="' + life + '"/>');
    var by = 11.9, BW = 19, BH = 11.6, labels = [['EN', 11, 8.8], ['fa', 10.5, 9], ['ar', 10, 7.6], ['', 0, 0]], langs = '';
    labels.forEach(function (L, k) {
      var bx = 56 + k * 22.4, x1 = bx + BW, y1 = by + BH;
      langs += '<path d="M' + (bx + 2.6) + ' ' + by + 'L' + (x1 - 2.4) + ' ' + (by + 0.2) + 'C' + (x1 - 0.5) + ' ' + (by + 0.2) + ' ' + x1 + ' ' + (by + 1.2) + ' ' + x1 + ' ' + (by + 2.8) +
        'L' + (x1 - 0.2) + ' ' + (y1 - 2.6) + 'C' + (x1 - 0.2) + ' ' + (y1 - 0.7) + ' ' + (x1 - 1.1) + ' ' + y1 + ' ' + (x1 - 2.6) + ' ' + y1 +
        'L' + (bx + 2.8) + ' ' + (y1 - 0.2) + 'C' + (bx + 0.9) + ' ' + (y1 - 0.2) + ' ' + (bx + 0.2) + ' ' + (y1 - 1) + ' ' + (bx + 0.2) + ' ' + (y1 - 2.6) +
        'L' + (bx + 0.4) + ' ' + (by + 2.6) + 'C' + (bx + 0.4) + ' ' + (by + 0.9) + ' ' + (bx + 1.1) + ' ' + by + ' ' + (bx + 2.6) + ' ' + by + '"/>';
      if (!L[0]) {
        langs += '<path transform="translate(' + (bx + 4.7) + ' ' + (by + 1) + ') scale(.48)" stroke-width="1.9" d="M10 2.2L11 4.6M3 6.6L17 6.2M14 6.6C12.4 11.6 8.4 15.4 3.2 17.6M6.6 7.2C8.4 11.8 12.4 15.6 17.6 17.4"/>' +
          '<path class="sk-q" transform="translate(' + (bx + 6.4) + ' ' + (y1 + 1.6) + ') scale(.32)" stroke-width="2.6" d="' + GLYPH['?'][0] + '"/><circle cx="' + (bx + 6.4 + 9.6 * 0.32) + '" cy="' + (y1 + 1.6 + 22.8 * 0.32) + '" r=".55" fill="' + PENCIL + '" stroke="none"/>';
      } else if (H && H.short && H.short[L[0]]) {
        var h = H.short[L[0]], k2 = Math.min(L[1], (BW - 4) * 1000 / h.w) / 1000;
        langs += '<path transform="translate(' + (bx + (BW - h.w * k2) / 2).toFixed(2) + ' ' + (by + L[2]) + ') scale(' + k2.toFixed(5) + ')" d="' + h.d + '" fill="' + PENCIL + '" stroke="none"/>';
      }
    });
    P.push('<g class="sk-langs">' + langs + '</g>');
    return P.join('');
  }
  var sheetCount = 0;
  function sheetSVG(n, H) {
    var a = FAINT, id = 'fdp' + n + '-' + (++sheetCount), S0 = sheets()[n];
    var s = '<svg viewBox="0 0 200 150" aria-hidden="true" focusable="false"><defs>' + pencilFilter(id) + inkFilter(id) +
      '<clipPath id="' + id + 'c"><polygon points="' + S0.rim + '"/></clipPath>';
    if (n === 1) {
      s += '<linearGradient id="' + id + 's" x1="' + foldX(75) + '" y1="0" x2="' + (foldX(75) + 34) + '" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4f4632" stop-opacity=".26"/><stop offset=".6" stop-color="#4f4632" stop-opacity=".06"/><stop offset="1" stop-color="#4f4632" stop-opacity="0"/></linearGradient></defs>' +
        sheetBase(1, id) +
        '<g class="scribbles" opacity="' + a + '">' + scribblesSVG(id, H) + '</g>' +
        '<g class="the-note" opacity="' + a + '" filter="url(#' + id + 'b)"><g transform="translate(13 54) rotate(-4) scale(.6)">' + noteSVG() + '</g></g>' +
        '<rect x="' + foldX(0) + '" y="0" width="60" height="150" fill="url(#' + id + 's)" transform="skewX(' + (Math.atan(0.06) * 180 / Math.PI).toFixed(2) + ')"/>';
    } else {
      s += '<linearGradient id="' + id + 's" x1="0" y1="' + foldY(100) + '" x2="0" y2="' + (foldY(100) + 30) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4f4632" stop-opacity=".24"/><stop offset=".6" stop-color="#4f4632" stop-opacity=".05"/><stop offset="1" stop-color="#4f4632" stop-opacity="0"/></linearGradient></defs>' +
        sheetBase(2, id) +
        '<g class="sketches" opacity="' + Math.min(0.9, a * 1.35).toFixed(2) + '" fill="none" stroke="' + PENCIL + '" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + id + 'p)">' +
        sketchesSVG(H) + '</g>' +
        '<polygon points="0,' + foldY(0) + ' 200,' + foldY(200) + ' 200,150 0,150" fill="url(#' + id + 's)"/>';
    }
    return s + '<path d="' + S0.fold + '" fill="none" stroke="#9C9483" stroke-width="1" stroke-linecap="round"/></g>' +
      '<polygon points="' + S0.rim + '" fill="none" stroke="#B3AC9C" stroke-width=".9" stroke-linejoin="round"/>' + S0.ring + '</svg>';
  }
  var handWaiting = {}, handFailed = {};
  function hand(l, then) {
    var H = window.firstDraftHand;
    if (H && H[l]) { then(H[l]); return; }
    if (handFailed[l] || !HAND) { then(null); return; }
    if (handWaiting[l]) { handWaiting[l].push(then); return; }
    handWaiting[l] = [then];
    var s = doc.createElement('script');
    function done(ok) { var list = handWaiting[l] || []; handWaiting[l] = null; if (!ok) handFailed[l] = true; list.forEach(function (f) { f(ok && window.firstDraftHand ? window.firstDraftHand[l] || null : null); }); }
    s.src = HAND + l + '.js';
    s.onload = function () { done(true); };
    s.onerror = function () { done(false); };
    doc.head.appendChild(s);
  }
  var PAIR = 1000, presses = { 1: [], 2: [] }, openPaper = 0;
  function pageEl() { return draft.querySelector('.bk-page'); }
  function ballEl(n) { return draft.querySelector('[data-paper="' + n + '"]'); }
  function sheetEl(n) { return draft.querySelector('[data-sheet="' + n + '"]'); }
  function placeSheet(n) {
    var wrap = pageEl(), s = sheetEl(n), b = ballEl(n); if (!wrap || !s || !b) return;
    var cw = wrap.clientWidth, w0 = wrap.getBoundingClientRect(), r = b.getBoundingClientRect();
    var W = cw < 480 ? cw - 16 : 260, H = Math.round(W * 0.75);
    var bx = r.left + r.width / 2 - w0.left, by = r.top + r.height / 2 - w0.top;
    var left = n === 1 ? bx - W * 0.8 : bx - W * 0.45;
    if (root.dir === 'rtl') left = n === 1 ? bx - W * 0.2 : bx - W * 0.55;
    left = Math.max(8, Math.min(cw - W - 8, left));
    var top = Math.max(6, by - H + 8);
    s.style.left = left + 'px'; s.style.top = top + 'px'; s.style.width = W + 'px'; s.style.height = H + 'px';
    s.style.transformOrigin = (bx - left).toFixed(1) + 'px ' + (by - top).toFixed(1) + 'px';
  }
  function foldPaper(n, back) {
    var s = sheetEl(n), b = ballEl(n);
    openPaper = 0; presses[n] = [];
    if (s) s.hidden = true;
    if (!b) return;
    b.classList.remove('is-open');
    if (!reduce()) { b.classList.remove('back'); void b.offsetWidth; b.classList.add('back'); }
    if (back) b.focus({ preventScroll: true });
  }
  function openSheet(n, H) {
    var s = sheetEl(n), b = ballEl(n); if (!s || !b) return;
    if (openPaper) foldPaper(openPaper, false);
    var btn = s.querySelector('button');
    btn.innerHTML = sheetSVG(n, H);
    btn.setAttribute('aria-label', tt(n === 1 ? 'paper1_heard' : 'paper2_heard'));
    s.hidden = false; placeSheet(n); b.classList.remove('wobble'); b.classList.add('is-open'); openPaper = n;
    if (!reduce() && s.animate) s.animate([{ transform: 'scale(.17) rotate(-40deg)', opacity: 0.5 }, { transform: 'scale(1) rotate(0deg)', opacity: 1 }], { duration: 500, easing: 'cubic-bezier(.2,.8,.25,1)' });
    btn.focus({ preventScroll: true });
  }
  function pressBall(n) {
    var b = ballEl(n); if (!b || fixed.mess) return;
    finishTrick();
    var now = performance.now(), p = presses[n].filter(function (t) { return now - t < PAIR; }), l = lang;
    p.push(now); presses[n] = p;
    if (p.length >= 2) { presses[n] = []; hand(l, function (H) { if (lang === l && !fixed.mess && !openPaper) openSheet(n, H); }); return; }
    hand(l, function () { });
    if (!reduce()) { b.classList.remove('wobble'); void b.offsetWidth; b.classList.add('wobble'); }
    say(tt('rustle'));
  }
  function say(s) { if (!liveEl) return; liveEl.textContent = ''; window.setTimeout(function () { liveEl.textContent = s; }, 30); }
  function msg(s) { if (!msgEl) return; msgEl.textContent = s; window.clearTimeout(msgEl._t); msgEl._t = window.setTimeout(function () { msgEl.textContent = ''; }, 2600); }
  function two(s, cls, mix) {
    var eye = fixed.letters ? s : brokenText(s, mix || lang);
    return '<span class="eye' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + esc(eye) + '</span><span class="vh">' + esc(s) + '</span>';
  }
  function caps(s) { return '<span class="eye" aria-hidden="true">' + esc(fixed.letters ? s : s.toUpperCase()) + '</span><span class="vh">' + esc(s) + '</span>'; }
  function cellName(k) { return tt('names')[k] + ': ' + tt('press'); }
  function cellBtn(k) {
    if (fixed[k]) return '';
    return '<button type="button" class="bk-cell bk-c-' + k + ' tone-' + TONE[ORDER.indexOf(k) % 5] + '" data-fix="' + k + '" aria-label="' + esc(cellName(k)) + '"><span></span></button>';
  }
  function dead(inner, cls) { return '<a href="#main" class="bk-link' + (cls ? ' ' + cls : '') + '" data-broken-link>' + inner + '</a>'; }
  function link(inner, cls, to, more) { return count() < TOTAL ? dead(inner, cls) : '<a href="' + esc(to) + '" class="bk-link' + (cls ? ' ' + cls : '') + '"' + (more || '') + '>' + inner + '</a>'; }
  function part(id) { return HOME[lang] + '#' + id; }
  function otherLang() { return { en: 'fa', fa: 'ar', ar: 'en' }[lang]; }
  function footBlock() {
    var f = w('foot_links'), copy = w('copy'), fall = tt('fall'), n = count();
    var bat = !fixed.foot, jum = !fixed.jumble, k = 0;
    function words(s) { if (bat && lang === 'en') Object.keys(FOOT_TYPOS).forEach(function (x) { s = s.split(x).join(FOOT_TYPOS[x]); }); return jum ? jumbleText(s, k++ * 5) : s; }
    var vtxt = w('version').replace('{version}', num(verStr(n)));
    var vhtml = esc(vtxt).replace(/[\u22120-9۰-۹٠-٩*][0-9۰-۹٠-٩٫.*]*$/, numeral);
    var vsr = n === TOTAL ? tt('version_spoken') : vtxt;
    var m = copy.match(/^©\s*(\S+)\s+(.*)$/) || [0, '', copy], copyEye;
    if (bat) copyEye = '<span class="bk-rot">©</span> ' + m[1].split('').map(function (c, i) { return '<span class="bk-fall bk-fall' + i + '">' + esc(c) + '</span>'; }).join('') + ' ' + esc(words(m[2]));
    else copyEye = esc('© ' + m[1] + ' ') + esc(words(m[2]));
    var acc = words(f[0]);
    var accEye = bat ? esc(acc.slice(0, -1)) + '<span class="bk-brk">' + esc(acc.slice(-1)) + '</span>' : esc(acc);
    var topEye = (bat ? '↓ ' : '↑ ') + esc(words(f[2]));
    var privEye = bat ? esc(words(fall[0])) + '<span class="bk-gap"><span class="bk-fallen">' + esc(fall[1]) + '</span></span>' + esc(words(fall[2])) : esc(words(w('privacy')));
    var J = jum ? [' style="order:4;translate:0 -7px;rotate:-2deg"', ' style="order:6;translate:0 9px;rotate:3deg"', ' style="order:1;translate:0 5px"', ' style="order:3;translate:0 -4px;rotate:-4deg"', ' style="order:2;translate:0 10px;rotate:2deg"', ' style="order:5"'] : ['', '', '', '', '', ''];
    function eyed(eye, straight) { return '<span class="eye" aria-hidden="true">' + eye + '</span><span class="vh">' + esc(straight) + '</span>'; }
    return '<footer class="bk-foot' + (bat ? ' is-bad' : '') + (jum ? ' is-jumbled' : '') + '"><div class="spectrum" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' + cellBtn('foot') + cellBtn('jumble') +
      '<div class="bk-foot-in"><p' + J[0] + '>' + eyed(copyEye, copy) + '</p>' +
      '<p' + J[1] + '>' + link(eyed(accEye, f[0]), '', ACCESS[lang]) + '</p>' +
      '<p class="bk-late"' + J[3] + '>' + link(eyed(esc(words(f[1])), f[1]), '', MAP[lang]) + '</p>' +
      '<p class="bk-late"' + J[4] + '>' + link(eyed(topEye, f[2]), '', '#main', ' data-to-top') + '</p>' +
      '<p class="bk-priv"' + J[2] + '>' + eyed(privEye, w('privacy')) + '</p>' +
      '<p class="bk-ver"' + J[5] + '>' + eyed(vhtml, vsr) + '</p></div>' + cornerArt(n === TOTAL) + '</footer>';
  }
  function boxStyle(si, j) {
    if (fixed.boxes) return '';
    var r = seeded(31 + si * 17 + j * 7); r();
    return ' style="--bx:' + ((r() - 0.5) * 22).toFixed(1) + 'px;--by:' + ((r() - 0.5) * 16).toFixed(1) + 'px;--br:' + ((r() - 0.5) * 4.4).toFixed(2) + 'deg;--bw:' + (86 + r() * 22).toFixed(0) + '%;--bh:' + (54 + r() * 46).toFixed(0) + 'px"';
  }
  function langButtons() {
    var names = DATA.names[fixed.lang ? 'full' : 'short'];
    return LANGS.map(function (l) {
      var name = w('lang_names')[l];
      return '<button type="button" class="bk-lb bk-lb-' + l + '" data-lang-btn="' + l + '" lang="' + l + '"' + (l === lang ? ' aria-current="true"' : '') + '><span>' + esc(names[l]) + '</span>' +
        (name === names[l] ? '' : '<span class="vh" lang="' + lang + '"> ' + esc(name) + '</span>') + '</button>';
    }).join('');
  }
  function themeNow() { var m = root.getAttribute('data-theme'); return m === 'light' || m === 'dark' ? m : 'system'; }
  function build(mixLang) {
    var secs = w('secs'), nav = w('nav'), sub = w('sub'), n = count(), done = n === TOTAL;
    function mix(i) { return mixLang ? LANGS[(i + 1) % 3] : null; }
    if (openPaper) { openPaper = 0; presses = { 1: [], 2: [] }; }
    if (host.parentNode) host.parentNode.removeChild(host);
    var cls = ORDER.map(function (k) { return fixed[k] ? '' : ' bad-' + k; }).join('');
    var now = themeNow();
    var themes = '<span class="bk-theme" role="group" aria-label="' + esc(w('theme_label')) + '">' + w('themes').map(function (x, i) { var key = ['system', 'light', 'dark'][i]; return '<button type="button" data-theme-btn="' + key + '" aria-pressed="' + (key === now ? 'true' : 'false') + '">' + two(x) + '</button>'; }).join('') + '</span>';
    var langs = '<span class="bk-langs" role="group" aria-label="' + esc(w('lang_label')) + '">' + langButtons() + '</span>';
    var h = '<div class="bk-page"><div class="spectrum bk-bar" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>' + cellBtn('bar') +
      '<header class="bk-top"><span class="bk-name"><a href="' + esc(HOME[lang]) + '" class="bk-home">' + caps(w('name')) + '</a></span>' +
      (done ? '<button type="button" class="bk-menu-btn" data-menu-btn aria-expanded="false" aria-controls="bk-menu">' + two(w('menu_open')) + '</button>' : dead(two(w('menu_open')), 'bk-menu-btn')) +
      '<nav class="bk-nav" id="bk-menu"><a href="' + esc(HOME[lang]) + '" class="bk-home">' + caps(w('home')) + '</a>' +
      nav.map(function (x, i) { return link(two(x, '', mix(i + 1)), '', part(SECTIONS[i])); }).join('') + link(two(w('contact'), '', mix(9)), '', part(SECTIONS[4])) + '</nav>' +
      '<span class="bk-ctl">' + (done ? langs + themes : themes + langs) + '</span>' + cellBtn('under') +
      (done ? '' : '<div class="bk-drop"' + (fixed.menu ? ' hidden' : '') + '>' + sub.map(function (x) { return dead(two(x)); }).join('') + cellBtn('menu') + '</div>') + '</header>' +
      '<section class="bk-hero"><div class="bk-hero-text"><div class="bk-h"><h2>' + two(w('name'), '', mix(0)) + '</h2>' + cellBtn('head') + '</div>' +
      '<p class="bk-focus">' + two(w('focus'), '', mix(1)) + cellBtn('letters') + '</p><p class="bk-line">' + two(w('line')) + '</p>' +
      '<p class="bk-p">' + two(tt('para'), '', mix(2)) + cellBtn('text') + '</p>' +
      '<p class="bk-btns">' + link(two(w('b_work')), 'btn btn-solid', part(SECTIONS[0])) + ' ' + link(two(w('b_contact')), 'btn btn-line bk-flip', part(SECTIONS[4])) + cellBtn('btns') + '</p></div>' +
      '<div class="bk-pic-slot"></div>' +
      (fixed.mess ? '' : '<span class="bk-junk bk-stain bk-stain1" aria-hidden="true">' + STAIN + '</span>') + cellBtn('mess') + '</section>';
    secs.forEach(function (s, i) {
      var other = otherLang();
      var head = (i === 2 && !fixed.lang) ? '<span class="eye" aria-hidden="true"><bdi lang="' + other + '" dir="' + DATA.langs[other].dir + '">' + esc(w('secs', other)[2].h) + '</bdi></span><span class="vh">' + esc(s.h) + '</span>' : two(s.h, '', mix(i + 3));
      h += '<section class="bk-sec' + (i === 0 ? ' bk-sec-cards' : '') + ' bk-sec' + i + '"><div class="bk-h2"><h3>' + head + '</h3>' + (i === 2 ? cellBtn('lang') : '') + '</div>' + (i < 4 ? '<p class="bk-line">' + two(w('sec_lines')[i]) + '</p>' : '') +
        '<div class="bk-cards">' + (i === 0 ? cellBtn('cards') : '') + (i === 1 ? cellBtn('boxes') : '') + (s.titles.length ? s.titles : ['', '']).map(function (x, j) {
          var img = i === 3 && j === 0 ? '<span class="bk-img' + (fixed.img ? ' is-loaded' : '') + '" aria-hidden="true">' + (fixed.img ? (ART.fibre || '') : NO_IMG + '<span class="bk-img-alt">' + esc(tt('img_alt')) + '</span>') + '</span>' + cellBtn('img') : '';
          return '<div class="bk-card"' + (i > 0 ? boxStyle(i, j) : '') + '>' + img + (x ? '<p class="bk-ct">' + two(x) + '</p>' : '') + '<span class="sk"></span><span class="sk sk2"></span>' + (j === 0 ? '<p class="bk-later">' + two(tt('later')) + '</p>' : '') + '</div>';
        }).join('') + '</div>' +
        (fixed.mess ? '' : (i === 0 ? '<button type="button" class="pball pball1" data-paper="1" aria-label="' + esc(tt('paper')) + '">' + BALL + '</button>' : '') +
          (i === 2 ? '<span class="bk-junk bk-stain bk-stain2" aria-hidden="true">' + STAIN + '</span>' : '') +
          (i === 3 ? '<button type="button" class="pball pball2" data-paper="2" aria-label="' + esc(tt('paper')) + '">' + BALL + '</button>' : '')) + '</section>';
    });
    h += footBlock() + '<span class="bk-fly" aria-hidden="true" hidden>' + FLY + '</span>' +
      (fixed.mess ? '' : '<div class="sheet" data-sheet="1" hidden><button type="button" class="sheet-btn"></button></div><div class="sheet" data-sheet="2" hidden><button type="button" class="sheet-btn"></button></div>') + '</div>';
    draft.className = 'bk js-only' + cls + (done ? ' is-done' : '');
    draft.innerHTML = h;
    draft.querySelector('.bk-pic-slot').appendChild(host);
    host.hidden = false;
    var pc = host.querySelector('[data-fix="pic"]');
    if (pc) pc.setAttribute('aria-label', cellName('pic'));
    if (done) layTop();
    cards();
    placeFly();
  }
  var SMALL = window.matchMedia ? window.matchMedia('(max-width: 940px)') : null;
  var keys = false, lastY = 0, down = 0, up = 0, ticking = false, quiet = 0;
  function topEl() { return draft.querySelector('.bk-top'); }
  function menuBtn() { return draft.querySelector('[data-menu-btn]'); }
  function menuList() { return draft.querySelector('.bk-nav'); }
  function menuOpen() { var b = menuBtn(); return !!b && b.getAttribute('aria-expanded') === 'true'; }
  function setMenu(open, back) {
    var b = menuBtn(), list = menuList(); if (!b || menuOpen() === open) return;
    b.setAttribute('aria-expanded', open ? 'true' : 'false'); list.classList.toggle('is-open', open);
    if (back) b.focus({ preventScroll: true });
    if (!open) return;
    var over = list.getBoundingClientRect().bottom + 8 - window.innerHeight;
    if (over > 0) window.scrollBy(0, over);
  }
  function placeButtons() {
    var t = topEl(), c = draft.querySelector('.bk-ctl'); if (!t || !c || count() < TOTAL) return;
    if (SMALL && SMALL.matches) { if (c.parentNode === t) t.parentNode.insertBefore(c, t.nextSibling); } else if (c.parentNode !== t) t.appendChild(c);
  }
  function topPlace() { return draft.querySelector('.bk-bar').getBoundingClientRect().bottom + window.pageYOffset; }
  function moved() {
    ticking = false;
    var t = topEl(), y = window.pageYOffset, place;
    if (performance.now() < quiet) { down = 0; up = 0; } else if (y > lastY) { down += y - lastY; up = 0; } else if (y < lastY) { up += lastY - y; down = 0; }
    lastY = y;
    if (!t || count() < TOTAL) return;
    place = topPlace();
    t.classList.toggle('is-stuck', y > place);
    if (y < place + 140 || up > 12 || menuOpen() || (keys && t.contains(doc.activeElement))) t.classList.remove('is-hidden');
    else if (down > 24) t.classList.add('is-hidden');
  }
  function layTop() {
    var list = menuList(), y0 = 0;
    placeButtons();
    lastY = window.pageYOffset; down = 0; up = 0; quiet = performance.now() + 400;
    topEl().classList.toggle('is-stuck', lastY > topPlace());
    list.addEventListener('touchstart', function (ev) { if (ev.touches.length === 1) y0 = ev.touches[0].clientY; }, { passive: true });
    list.addEventListener('touchmove', function (ev) {
      if (!menuOpen() || ev.touches.length !== 1) return;
      var y = ev.touches[0].clientY, dy = y - y0; y0 = y;
      if (((dy > 0 && list.scrollTop <= 0) || (dy < 0 && list.scrollTop + list.clientHeight >= list.scrollHeight - 1)) && ev.cancelable) ev.preventDefault();
    }, { passive: false });
  }
  function toTop() {
    if (noteEl) { noteEl.tabIndex = -1; noteEl.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(moved); } }, { passive: true });
  doc.addEventListener('keydown', function (ev) {
    if (!/^(Shift|Control|Alt|Meta)$/.test(ev.key)) keys = true;
    if ((ev.key === 'Escape' || ev.key === 'Esc') && menuOpen()) setMenu(false, menuList().contains(doc.activeElement));
  }, true);
  doc.addEventListener('pointerdown', function (ev) {
    keys = false;
    if (menuOpen() && !menuList().contains(ev.target) && !menuBtn().contains(ev.target)) setMenu(false);
  }, true);
  ['wheel', 'touchstart'].forEach(function (type) { doc.addEventListener(type, function () { keys = false; }, { passive: true }); });
  draft.addEventListener('focusin', function (ev) { var t = topEl(); if (t && t.contains(ev.target)) t.classList.remove('is-hidden'); });
  draft.addEventListener('focusout', function (ev) {
    var to = ev.relatedTarget;
    if (menuOpen() && to && menuList().contains(ev.target) && !menuList().contains(to) && to !== menuBtn()) setMenu(false);
  });
  function otherWidth() { setMenu(false); placeButtons(); }
  if (SMALL) { if (SMALL.addEventListener) SMALL.addEventListener('change', otherWidth); else if (SMALL.addListener) SMALL.addListener(otherWidth); }
  function note() {
    var n = count(), done = n === TOTAL;
    if (noteEl) noteEl.innerHTML = ltr(esc(done ? tt('thanks').replace('{ver}', num(verStr(n))) : tt('note')));
    if (helpBtn) { helpBtn.textContent = tt('help'); helpBtn.disabled = done; }
    if (countEl) countEl.textContent = countText(n);
    if (backEl) { backEl.textContent = tt('back'); backEl.setAttribute('href', HOME[lang]); }
    if (titleEl) titleEl.textContent = tt('page_title').split(' | ')[0];
  }
  var opened = 0, watching = false;
  function storyCard(l) { return doc.getElementById('story-fd-' + l); }
  function standCard(l) { return doc.getElementById('standup-fd-' + l); }
  function marked(s, l) {
    (tt('straight', l) || []).forEach(function (x) { var i = s.indexOf(x); if (i >= 0) s = s.slice(0, i) + '\u27E6' + x + '\u27E7' + s.slice(i + x.length); });
    return s;
  }
  function standNow(l) {
    var card = standCard(l), n = card ? card.querySelectorAll('p').length : 0;
    if (!n) return 0;
    var first = n > 1 ? parseInt(root.getAttribute('data-pick' + n), 10) : 0;
    return ((first >= 0 && first < n ? first : 0) + opened) % n;
  }
  function cards() {
    var done = count() === TOTAL;
    LANGS.forEach(function (l) {
      var sc = storyCard(l), st = standCard(l);
      if (!sc || !st) return;
      if (!done) {
        var eye = sc.querySelector('.fd-eye');
        if (!eye) { eye = doc.createElement('div'); eye.className = 'fd-eye'; eye.setAttribute('aria-hidden', 'true'); sc.appendChild(eye); }
        var shown = null;
        each(sc.querySelectorAll('p'), function (p) { if (!p.hidden && !shown) shown = p; });
        if (shown) eye.textContent = lightText(marked(shown.textContent, l), l);
        sc.classList.toggle('fd-light', !fixed.letters);
        return;
      }
      sc.classList.remove('story-card', 'fd-light', 'is-open'); sc.hidden = true;
      st.classList.add('story-card'); st.hidden = false;
      var k = standNow(l);
      each(st.querySelectorAll('p'), function (p, i) { p.hidden = i !== k; });
      if (l === lang) { var p = st.querySelectorAll('p')[k]; if (p) pic.setAttribute('aria-describedby', p.id); }
    });
    if (done && !watching && window.MutationObserver) {
      watching = true;
      LANGS.forEach(function (l) {
        var st = standCard(l), was = false;
        if (!st) return;
        new MutationObserver(function () {
          var is = st.classList.contains('is-open');
          if (was && !is) { opened++; cards(); }
          was = is;
        }).observe(st, { attributes: true, attributeFilter: ['class'] });
      });
    }
  }
  if (window.MutationObserver) new MutationObserver(function () { cards(); }).observe(root, { attributes: true, attributeFilter: ['data-nf'] });
  var fly = { x: 0, y: 0, rot: 0, flying: false, gone: false, started: false, raf: 0 };
  function flyEl() { return draft.querySelector('.bk-fly'); }
  function placeFly() {
    var f = flyEl(); if (!f) return;
    f.hidden = fly.gone || !fly.started; f.classList.toggle('is-flying', fly.flying);
    f.style.transform = 'translate(' + fly.x.toFixed(1) + 'px,' + fly.y.toFixed(1) + 'px) rotate(' + fly.rot.toFixed(0) + 'deg)';
  }
  function spot(avoid) {
    var p = pageEl(), W = p.offsetWidth, H = p.offsetHeight, best = null;
    for (var i = 0; i < 12; i++) {
      var q = { x: 30 + Math.random() * (W - 60), y: 150 + Math.random() * Math.max(60, H - 260) };
      if (!avoid || Math.hypot(q.x - avoid.x, q.y - avoid.y) > 220) { best = q; break; }
      best = q;
    }
    return best;
  }
  function flyTo(to, dur, then) {
    window.cancelAnimationFrame(fly.raf);
    var from = { x: fly.x, y: fly.y }, t0 = performance.now(), wob = Math.random() * 10;
    var c1 = { x: from.x + (Math.random() - 0.5) * 300, y: from.y + (Math.random() - 0.5) * 200 }, c2 = { x: to.x + (Math.random() - 0.5) * 300, y: to.y + (Math.random() - 0.5) * 200 };
    fly.flying = true;
    (function step() {
      var p = clamp01((performance.now() - t0) / dur), u = 1 - p;
      var x = u * u * u * from.x + 3 * u * u * p * c1.x + 3 * u * p * p * c2.x + p * p * p * to.x + Math.sin(p * 31 + wob) * 7 * u;
      var y = u * u * u * from.y + 3 * u * u * p * c1.y + 3 * u * p * p * c2.y + p * p * p * to.y + Math.cos(p * 27 + wob) * 6 * u;
      if (Math.hypot(x - fly.x, y - fly.y) > 0.5) fly.rot = Math.atan2(y - fly.y, x - fly.x) * 180 / Math.PI + 90;
      fly.x = x; fly.y = y;
      if (p >= 1) { fly.flying = false; placeFly(); if (then) then(); return; }
      placeFly(); fly.raf = window.requestAnimationFrame(step);
    })();
  }
  function flyStart() {
    if (fly.started || fly.gone) return;
    fly.started = true;
    var land = spot();
    if (reduce()) { fly.x = land.x; fly.y = land.y; fly.rot = 20; placeFly(); return; }
    fly.x = -30; fly.y = 160 + Math.random() * 120;
    flyTo(land, 1700, function () { flyTo(spot(), 1800); });
  }
  function flyAway() {
    if (fly.gone) return;
    if (reduce()) { fly.gone = true; placeFly(); return; }
    var W = pageEl().offsetWidth;
    flyTo({ x: fly.x < W / 2 ? -60 : W + 60, y: Math.max(-40, fly.y - 260) }, 1300, function () { fly.gone = true; placeFly(); });
  }
  function nearFly(ev) {
    if (reduce() || fly.flying || fly.gone || !fly.started) return;
    var p = pageEl(); if (!p) return;
    var r = p.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    if (Math.hypot(x - fly.x, y - fly.y) < 70) flyTo(spot({ x: x, y: y }), 1200);
  }
  draft.addEventListener('pointermove', nearFly);
  draft.addEventListener('pointerdown', nearFly);
  function nextFocus() {
    var nx = draft.querySelector('[data-fix]') || noteEl;
    if (!nx || !nx.focus) return;
    if (nx === noteEl) nx.tabIndex = -1;
    nx.focus({ preventScroll: true });
  }
  function fix(k, byHelp) {
    if (fixed[k]) return;
    finishTrick();
    fixed[k] = true;
    var n = count(), done = n === TOTAL;
    if (done) { try { doc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (e) {   } }
    var b = draft.querySelector('[data-fix="' + k + '"]'), hadFocus = b && doc.activeElement === b;
    draft.classList.remove('bad-' + k);
    if (b) b.parentNode.removeChild(b);
    if (k === 'pic') healAndGather();
    if (k === 'mess' && openPaper) foldPaper(openPaper, false);
    if (k === 'mess' && !done) {
      each(draft.querySelectorAll('.pball'), function (p) { p.tabIndex = -1; p.setAttribute('aria-hidden', 'true'); });
      window.setTimeout(function () { if (fixed.mess) each(draft.querySelectorAll('.pball, .bk-junk, .sheet'), function (p) { if (p.parentNode) p.parentNode.removeChild(p); }); }, reduce() ? 0 : 950);
    }
    if (k === 'menu') { var drop = draft.querySelector('.bk-drop'); if (drop) drop.hidden = true; }
    if (k === 'letters' || k === 'foot' || k === 'jumble' || k === 'lang' || k === 'img' || done) build();
    else { var ve = draft.querySelector('.bk-ver'); if (ve) { var tmp = doc.createElement('div'); tmp.innerHTML = footBlock(); ve.innerHTML = tmp.querySelector('.bk-ver').innerHTML; } }
    if (k === 'letters') cards();
    if (done && window.pageYOffset >= topPlace() + 140) topEl().classList.add('is-hidden');
    note();
    say(tt('names')[k] + ': ' + tt('right') + ' ' + countText(n) + (done ? '. ' + tt('thanks').replace('{ver}', num(verStr(n))) + ' ' + tt('done') : ''));
    if (done) flyAway();
    if (byHelp) { if (helpBtn && !helpBtn.disabled) helpBtn.focus({ preventScroll: true }); else window.setTimeout(nextFocus, 0); }
    else if (hadFocus || done) window.setTimeout(nextFocus, done && k === 'pic' && !reduce() ? HEAL + 300 : 0);
  }
  var pending = null;
  function finishTrick() { if (!pending) return; var f = pending; pending = null; window.clearTimeout(busy); f(); }
  function trick(steps, after) {
    finishTrick();
    if (reduce() || fixed.btns) { after(); return; }
    var i = 0;
    pending = after;
    (function next() { if (i < steps.length) { steps[i++](); busy = window.setTimeout(next, 420); } else { pending = null; after(); } })();
  }
  function showLang(l, mixed) {
    lang = l; root.lang = l; root.dir = DATA.langs[l].dir;
    note(); build(mixed);
  }
  var fontsAsked = false;
  function chooseLang(want) {
    if (!fontsAsked && doc.fonts && doc.fonts.forEach) {
      fontsAsked = true;
      doc.fonts.forEach(function (f) { try { f.load(); } catch (e) {   } });
    }
    var others = LANGS.filter(function (l) { return l !== want; });
    function to(l) { return function () { showLang(l, true); }; }
    trick([to(others[0]), to(others[1]), to(others[0])], function () {
      root.setAttribute('data-nf', want);
      showLang(want, false);
      doc.title = tt('page_title');
      store('lang', want);
      try { if (window.history && history.replaceState) history.replaceState(null, '', HERE[want]); } catch (e) {   }
      var nb = draft.querySelector('[data-lang-btn="' + want + '"]'); if (nb) nb.focus({ preventScroll: true });
    });
  }
  function chooseTheme(want) {
    var other = want === 'dark' ? 'light' : 'dark';
    function split(k) { return function () { draft.classList.toggle('bk-split', k === 1); draft.classList.toggle('bk-split2', k === 2); }; }
    function wholeTheme(th) { return function () { split(0)(); root.setAttribute('data-theme', th); }; }
    trick(want === 'system' ? [split(1), split(2), split(1)] : [split(1), wholeTheme(want), split(2), wholeTheme(other)], function () {
      draft.classList.remove('bk-split', 'bk-split2');
      if (want === 'light' || want === 'dark') root.setAttribute('data-theme', want); else root.removeAttribute('data-theme');
      store('theme', want);
      each(draft.querySelectorAll('[data-theme-btn]'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-btn') === want ? 'true' : 'false'); });
    });
  }
  function closest(el, sel) { while (el && el !== draft && el.nodeType === 1) { if (el.matches(sel)) return el; el = el.parentNode; } return null; }
  draft.addEventListener('click', function (ev) {
    var t = ev.target, el;
    if ((el = closest(t, '[data-fix]'))) { fix(el.getAttribute('data-fix')); return; }
    if ((el = closest(t, '[data-broken-link]'))) {
      ev.preventDefault();
      if (!reduce()) { el.classList.remove('bk-shake'); void el.offsetWidth; el.classList.add('bk-shake'); }
      msg(tt('link')); say(tt('link'));
      return;
    }
    if (closest(t, '[data-menu-btn]')) { setMenu(!menuOpen()); return; }
    if (closest(t, '.bk-nav a')) { setMenu(false); return; }
    if (closest(t, '[data-to-top]')) { if (!(ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)) { ev.preventDefault(); toTop(); } return; }
    if ((el = closest(t, '[data-theme-btn]'))) { chooseTheme(el.getAttribute('data-theme-btn')); return; }
    if ((el = closest(t, '[data-lang-btn]'))) { chooseLang(el.getAttribute('data-lang-btn')); return; }
    if ((el = closest(t, '[data-paper]'))) { pressBall(+el.getAttribute('data-paper')); return; }
    if ((el = closest(t, '.sheet-btn')) && openPaper) foldPaper(openPaper, true);
  });
  if (helpBtn) helpBtn.addEventListener('click', function () {
    for (var i = 0; i < TOTAL; i++) if (!fixed[ORDER[i]]) { fix(ORDER[i], true); return; }
  });
  doc.addEventListener('keydown', function (ev) { if ((ev.key === 'Escape' || ev.key === 'Esc') && openPaper) { ev.preventDefault(); foldPaper(openPaper, true); } });
  doc.addEventListener('pointerdown', function (ev) {
    var n = openPaper, s = n && sheetEl(n), b = n && ballEl(n);
    if (!n || !s || s.contains(ev.target) || (b && b.contains(ev.target))) return;
    foldPaper(n, s.contains(doc.activeElement));
  }, true);
  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    if (openPaper) placeSheet(openPaper);
    window.clearTimeout(resizeTimer); resizeTimer = window.setTimeout(redrawPic, 160);
  });
  var picCell = doc.createElement('button');
  picCell.type = 'button'; picCell.className = 'bk-cell bk-c-pic tone-' + TONE[ORDER.indexOf('pic') % 5];
  picCell.setAttribute('data-fix', 'pic'); picCell.innerHTML = '<span></span>';
  host.insertBefore(picCell, pic.nextSibling);
  build();
  note();
  smileyPic(0, 0);
  if (ART.lines) ART.lines(function (drawn) { paths = drawn.map(function (d) { try { return new Path2D(d); } catch (e) { return null; } }); redrawPic(); });
  flyStart();
  window.firstDraftPicture = {
    canvas: canvas,
    named: function (tone) {
      return tone !== 'white' ? [] : TARGETS.filter(function (q) { return q[3] < 0 && q[2] >= 5 && q[2] <= 14; })
                                            .map(function (q) { return { x: q[0], y: q[1], r: q[2], a: 1 }; });
    },
    landed: function (then) { if (picNow.p >= 1 && picNow.h >= 1) then(); else whenWhole.push(then); }
  };
  window.firstDraft = { order: ORDER.slice(), fixed: function () { return ORDER.filter(function (k) { return fixed[k]; }); }, heal: HEAL, pair: PAIR, picture: function () { return { p: picNow.p, h: picNow.h }; } };
})();
