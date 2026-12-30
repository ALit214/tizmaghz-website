'use strict';
const HERE = new URL('./', self.location).href, LIST = HERE + 'kept.json', MARK = HERE + 'kept.mark', TRIED = HERE + 'kept.tried', OPEN = HERE + 'kept.open', BY = HERE + 'kept.by', BESIDE = HERE + 'kept.line.js';
const STEP = 1000;
const WAIT = 4000;
const LONG = 10000;
const HUSH = 8000, NO = 2500;
const REST = 30000;
const SOON = 1200000, DAY = 86400000;
let away = 0, mute = 0, asked = 0, state = null, lists = new Map(), homes = null, filling = null, stopped = false;
let mum = 0;
let said = { at: 0 }, asking = null, since = 0, under = 0;
let newest = '', seen = 0;
let vain = 0, lost = 0;
let odd = 0;
const calm = new WeakSet();
const served = new WeakSet();
const newer = new Set();
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const print = async b => hex(await crypto.subtle.digest('SHA-256', b));
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const later = ms => new Promise(f => setTimeout(f, ms));
const json = x => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } });
const from = (name, url) => caches.match(url, { cacheName: name });
async function mark() {
  const s = state; if (s && await caches.has(s.name)) return s;
  let best = null;
  for (const n of await caches.keys()) if (n.startsWith('kept-')) {
    const m = await from(n, MARK);
    if (m) { const s = await m.json(); s.name = n; if (!best || s.turn > best.turn) best = s; }
  }
  return (state = best);
}
async function only(...names) {
  for (const n of await caches.keys()) if (n.startsWith('kept-') && !names.includes(n)) {
    if (names.length && !await from(names[0], MARK)) return;
    await caches.delete(n); lists.delete(n);
  }
}
async function listOf(name) {
  if (lists.has(name)) return lists.get(name);
  const own = await from(name, LIST), r = own || await from((await mark() || {}).name || name, LIST), l = r ? await r.json() : { files: [] };
  l.map = new Map(l.files.map(f => [f[0], f[1]])); l.words = l.words || {};
  if (own) lists.set(name, l);
  return l;
}
function list() {
  if (asking && Date.now() - since < 3000) return asking;
  const halt = new AbortController(), t = setTimeout(() => halt.abort(), 25000), how = under ? 'no-store' : 'no-cache', mine = (async () => {
    const a = await fetch(LIST, { cache: how, credentials: 'omit', signal: halt.signal });
    if (!a.ok) throw new Error('no list');
    const text = await a.arrayBuffer(), l = JSON.parse(new TextDecoder().decode(text)), name = l.off ? '' : 'kept-' + (await print(text)).slice(0, 16);
    mum = 0; newest = name; seen = Date.now();
    return (said = { at: seen, text, list: l, name });
  })();
  mine.catch(() => {}).then(() => { clearTimeout(t); under--; if (asking === mine) asking = null; });
  since = Date.now(); under++;
  return (asking = mine);
}
const lately = m => newest === m.name && Math.abs(Date.now() - seen) < 60000;
const behind = m => newest && newest !== m.name && Math.abs(Date.now() - seen) < 600000;
const slow = () => vain > 1 && Math.abs(Date.now() - lost) < REST;
async function bring(path, want, size) {
  const halt = new AbortController(), t = setTimeout(() => halt.abort(), 30000 + (size || 0) / 10);
  try {
    const a = await fetch(HERE + path, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: halt.signal });
    if (a.status >= 500) throw new Error(path + ' ' + a.status);
    const b = await a.arrayBuffer();
    if (!a.ok || await print(b) !== want) { const x = new Error(path + ' is not the one in the list'); x.other = true; throw x; }
    return new Response(b, { headers: { 'Content-Type': a.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(b.byteLength) } });
  } finally { clearTimeout(t); }
}
async function fill(name, text, files, m) {
  const there = async () => {
    if (!stopped && await from(m.name, MARK)) return;
    const x = new Error('taken away'); x.gone = true; throw x;
  };
  await there();
  const b = await caches.open(name), tried = await b.match(TRIED), wait = tried ? Number(await tried.text()) - Date.now() : 0;
  if (wait > 0 && wait <= DAY) throw new Error('not yet: the last try found the site still changing, or no room');
  const old = m.name !== name ? m.name : null, todo = files.slice(), me = String(Math.random());
  await only(m.name, name);
  try {
    await there();
    if (old) await b.put(BY, new Response(me));
    await b.put(LIST, new Response(text, { headers: { 'Content-Type': 'application/json' } }));
    await Promise.all([0, 1, 2, 3].map(async () => {
      for (let f; (f = todo.shift());) {
        const [path, want, size] = f, at = HERE + path;
        if (await b.match(at)) continue;
        const was = old && await from(old, at);
        const a = was && await print(await was.clone().arrayBuffer()) === want ? was : await bring(path, want, size);
        await there();
        await b.put(at, a);
      }
    }));
    await there();
    await b.delete(TRIED);
    await b.put(MARK, json({ version: JSON.parse(new TextDecoder().decode(text)).version, day: today(), turn: old ? m.turn + 1 : m.turn, by: me }));
    await there();
    await b.delete(BY);
  } catch (x) {
    todo.length = 0;
    const by = await from(name, BY), marked = await from(name, MARK);
    const mine = by && await by.text() === me && (!marked || (await marked.json()).by === me);
    if (x.gone) {
      if (mine || !(await (await caches.open(name)).keys()).length) await caches.delete(name);
      throw x;
    }
    const not = ms => new Response(String(Date.now() + ms));
    if (/Quota/.test(x.name) && mine && !stopped) {
      for (const q of await b.keys()) await b.delete(q);
      await b.put(TRIED, not(DAY));
    } else if (x.other && !stopped) await b.put(TRIED, not(SOON));
    throw x;
  }
  state = null; await mark();
}
async function tidy(name) {
  await only(name);
  const x = await from(name, OPEN);
  if (x) {
    const now = (await self.clients.matchAll({ includeUncontrolled: true })).map(c => c.id), still = (await x.json()).filter(i => now.includes(i)), b = await caches.open(name);
    homes = null;
    await (still.length ? b.put(OPEN, json(still)) : b.delete(OPEN));
  }
}
async function look(word, now) {
  const at = Date.now();
  if (stopped || filling || (!now && at >= asked && at - asked < 30000)) return;
  asked = at;
  let mine = null;
  try {
    if (!await mark()) return;
    await (word || list());
    const w = Math.abs(Date.now() - said.at) < 60000 ? said : await list();
    if (stopped || filling) return;
    filling = mine = (async () => {
      if (w.list.off) return gone();
      const m = await mark();
      if (!m || stopped) return;
      if (m.name === w.name) await tidy(w.name);
      if (m.name !== w.name || m.day !== today()) await fill(w.name, w.text, w.list.files, m);
    })();
    await mine;
  } catch (x) { asked = 0; } finally { if (mine) filling = null; }
}
async function gone() {
  stopped = true;
  await only();
  await self.registration.unregister();
}
self.addEventListener('message', e => {
  const say = x => { if (e.ports[0]) e.ports[0].postMessage(x); };
  if (e.data === 'again') { state = null; homes = null; stopped = false; e.waitUntil(mark().then(m => say(m && m.name))); }
  if (/^look/.test(e.data)) { newest = e.data.slice(5) || newest; seen = Date.now(); away = mute = mum = since = 0; say('heard'); e.waitUntil(Promise.race([look(null, true), later(180000)])); }
  if (e.data === 'stop') { stopped = true; e.waitUntil(Promise.race([Promise.resolve(filling).catch(() => {}), later(4000)]).then(() => say('stopped'))); }
});
async function kept(url, m) {
  const u = new URL(url);
  let at = u.origin + u.pathname;
  if (at.endsWith('/index.html')) at = at.slice(0, -10);
  if (at.startsWith(HERE + 'kept.')) return {};
  return { here: await from(m.name, at), folder: at.endsWith('/') ? null : await from(m.name, at + '/') };
}
function day(iso, lang) {
  const p = iso.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]);
  const how = { en: 'en-US', fa: 'fa-IR-u-ca-persian-nu-arabext', ar: 'ar-EG-u-ca-gregory-nu-arab' }[lang];
  try { return new Intl.DateTimeFormat(how, { day: 'numeric', month: 'long', year: 'numeric' }).format(d); } catch (x) { return iso; }
}
const SIGN = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l16 16.5M7.6 7.7a6 6 0 0 0-1.3 2.15 4.4 4.4 0 0 0 .7 8.75h11.1M10.35 6.1a6 6 0 0 1 7.55 5 3.8 3.8 0 0 1 2.6 5.46"/></svg>';
const safe = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
async function withLine(a, url, m, missing, wait, late) {
  const words = (await listOf(m.name)).words;
  let t = await a.text();
  const small = more => '<script src="' + new URL(BESIDE).pathname + '" defer' + more + '></script>\n</head>';
  if (missing) {
    for (const l of ['en', 'fa', 'ar'])
      t = t.replace(new RegExp('(<section class="nf-block" lang="' + l + '"[^>]*>.*?</h1>)<p>.*?</p>', 's'), (all, x) => x + '<p class="away-404">' + safe((words[l] || {}).away_404 || '') + '</p>');
    t = t.replace('</head>', () => small(' data-none'));
  } else {
    const l = (url.slice(HERE.length).match(/^(fa|ar)(\/|$)/) || [0, 'en'])[1];
    t = t.replace('<main', () => '<aside class="away-line" data-copy="' + m.name + '" data-wait="' + wait + '"' + (late ? ' data-late' : '') + (wait ? ' style="overflow:hidden;animation:away-line 1ms ' + wait + 'ms backwards!important"' : '') + '><span>' + SIGN
        + safe((words[l] || {}).away || '').replace(/^.*?\. /, x => '<span class="away-now">' + x + '</span>').replace('{date}', () => '<bdi>' + day(m.day, l) + '</bdi>') + '</span></aside>\n<main')
      .replace('</head>', () => '<style>@keyframes away-line{from{visibility:hidden;max-height:0;border-width:0}}</style>\n' + small(''));
  }
  return new Response(t, { status: missing ? 404 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}
async function out(id, name) {
  if (!homes) {
    const h = new Map();
    for (const n of await caches.keys()) if (n.startsWith('kept-')) { const x = await from(n, OPEN); if (x) for (const i of await x.json()) h.set(i, n); }
    homes = homes || h;
  }
  const all = homes;
  if (name && id && all.get(id) !== name) {
    all.set(id, name);
    try { if (await caches.has(name)) await (await caches.open(name)).put(OPEN, json([...all].filter(x => x[1] === name).map(x => x[0]).slice(-40))); }
    catch (x) {   }
  }
  return all.get(id);
}
function beside() {
  var doc = document, none = doc.currentScript.hasAttribute('data-none'), line = doc.querySelector('.away-line'), nav = navigator.serviceWorker, LIST = doc.currentScript.src.replace(/line\.js$/, 'json'), born = Date.now(), hid = doc.hidden ? born : 0, n = 0, open = 0, touched = false, going = false, done = false, next, due, wait, half;
  if (!(line || none) || !nav || !nav.controller) return;
  ['pointerdown', 'touchstart', 'touchmove', 'keydown', 'wheel', 'click', 'focusin'].concat(location.hash ? [] : 'scroll').forEach(function (k) { addEventListener(k, function () { touched = true; if (going && !none) { going = false; stop(); stays(); } }, { capture: true, passive: true, once: true }); });
  function pause(ms) { return new Promise(function (f) { setTimeout(f, ms); }); }
  function free() { return !touched && !doc.hidden && (none || Date.now() - born < 20000) && !doc.querySelector('.fw-night'); }
  function elsewhere() { return (doc.hidden || hid) && !touched; }
  function turn(on) {
    var main = doc.querySelector('main'), root = doc.documentElement, y = main.getBoundingClientRect().top, h;
    if (y < 0) {
      root.style.overflowAnchor = 'none'; root.style.scrollBehavior = 'auto';
      if (on) line.hidden = false; else off();
      scrollBy(0, main.getBoundingClientRect().top - y);
      requestAnimationFrame(function () { root.style.overflowAnchor = root.style.scrollBehavior = ''; });
      return;
    }
    line.hidden = false; h = line.offsetHeight;
    if (!line.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { if (!on) off(); return; }
    h = line.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 400, easing: 'ease', direction: on ? 'normal' : 'reverse' });
    if (!on) h.onfinish = off;
  }
  function off() { if (half) { line.hidden = true; half.remove(); } else line.remove(); }
  function stays() { setTimeout(function () { if (!none && line.hidden && line.isConnected) turn(true); }, 1500); }
  async function site() {
    var halt = new AbortController(), t = setTimeout(function () { halt.abort(); }, 25000);
    try {
      var a = await fetch(LIST, { cache: 'no-store', credentials: 'omit', signal: halt.signal });
      if (!a.ok) throw new Error('no list');
      var b = await a.arrayBuffer(); JSON.parse(new TextDecoder().decode(b));
      return 'kept-' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', b)), function (x) { return x.toString(16).padStart(2, '0'); }).join('').slice(0, 16);
    } finally { clearTimeout(t); }
  }
  function tell(word) {
    return new Promise(function (f) { var c = new MessageChannel(); c.port1.onmessage = f; setTimeout(f, 2000); nav.controller.postMessage(word, [c.port2]); });
  }
  function gap() { return Math.min(30000, 600 * Math.pow(1.5, Math.max(0, n - 4))); }
  function soon(ms) { clearTimeout(next); next = setTimeout(function () { ask(); }, ms); }
  function ask(now) {
    clearTimeout(next);
    if (done || doc.hidden) return;
    soon(Math.max(3000, gap()));
    if (open > 2 && !now) return;
    open++;
    site().then(function (name) { open--; if (!done && !doc.hidden) { done = true; clearTimeout(next); answered(name); } }, function () { open--; n++; if (!done) soon(gap()); });
  }
  async function answered(name) {
    var m, was;
    clearTimeout(due);
    if (!none) {
      if (name !== line.getAttribute('data-copy')) half = line.querySelector('.away-now');
      if (line.hidden) off(); else turn(false);
      if (name === line.getAttribute('data-copy')) return;
    }
    if (!nav.controller) return;
    await tell('look ' + name);
    was = (history.state || {}).anew; if (!was || Math.abs(Date.now() - was[2]) > 600000) was = ['', 0, Date.now()];
    if (!none && (line.hasAttribute('data-late') || was[0] === name)) while (!m && (free() || elsewhere())) { await pause(500); if (!doc.hidden) m = await caches.match(LIST.replace(/json$/, 'mark'), { cacheName: name }); }
    if (was[1] > 2) return stays();
    if (none && was[1]) await pause(was[1] * 5000);
    while (elsewhere()) await pause(500);
    if (!free()) return stays();
    history.replaceState(Object.assign({}, history.state, { anew: [name, was[1] + 1, was[2]] }), '');
    going = true; location.reload();
  }
  function show() { if (doc.hidden) due = setTimeout(show, 3000); else turn(true); }
  if (!none) {
    line.style.cssText = 'overflow:hidden'; wait = +line.getAttribute('data-wait');
    if (wait) { line.hidden = true; due = setTimeout(show, wait); }
  }
  addEventListener('online', function () { ask(true); });
  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) { hid = Date.now(); return; }
    if (hid) { born += Date.now() - hid; hid = 0; }
    if (done || !(none || line.isConnected)) return;
    if (!none && line.hidden) { clearTimeout(due); due = setTimeout(show, 4000); }
    ask(true);
  });
  ask();
}
async function whole(a) {
  const b = await a.arrayBuffer(), h = new Headers(a.headers); h.delete('Content-Encoding'); h.delete('Content-Length');
  return new Response(b, { status: a.status, statusText: a.statusText, headers: h });
}
function ask(e, word) {
  const at = Date.now(), opening = e.request.mode === 'navigate', quick = at < (opening ? away : Math.max(away, mute)), net = fetch(e.request);
  const all = net.then(a => a.status === 200 && !a.redirected ? whole(a) : a).then(a => { if (opening && (a.type === 'opaqueredirect' || a.status < 500)) away = mum = 0; return a; });
  const quiet = all.catch(() => { if (opening && !served.has(e)) mum = Math.min(mum || Date.now(), Date.now() - HUSH + NO); return null; }), silence = ms => later(ms).then(() => undefined);
  e.waitUntil(Promise.race([quiet, later(25000)]));
  if (opening) e.waitUntil(Promise.race([quiet.then(() => net).then(a => a.status < 500, () => true).then(x => x && look(word)), later(60000)]).catch(() => {}));
  const soon = async () => {
    if (quick) return null;
    let a = await Promise.race([net.then(() => true, () => null), silence(WAIT)]);
    if (a) a = await Promise.race([quiet, silence(LONG - WAIT)]);
    if (a === undefined) { if (!opening) mute = Date.now() + REST; else if (seen < at) away = Date.now() + REST; }
    return a || null;
  };
  return { soon: soon(), whole: quiet };
}
async function ours(a) {
  try { return html(a) && (await Promise.race([whole(a.clone()).then(b => b.text()), later(WAIT).then(() => '')])).includes('nf-block'); } catch (x) { return false; }
}
const html = a => /^text\/html/.test(a.headers.get('Content-Type') || '');
async function same(url, a, m) {
  let p = url.slice(HERE.length).split(/[?#]/)[0]; if (p.endsWith('index.html')) p = p.slice(0, -10);
  return (await listOf(m.name)).map.get(p) === await print(await a.arrayBuffer());
}
async function page(e) {
  const r = e.request, id = e.resultingClientId, has = k => k.here || k.folder;
  let m = await mark();
  if (!m) { calm.add(e); return fetch(r); }
  let k = await kept(r.url, m);
  const again = async () => {
    const n = await mark(), x = n && n.name !== m.name && await kept(r.url, n);
    if (x && (has(x) || !has(k))) { m = n; k = x; }
  };
  if (!has(k)) {
    calm.add(e);
    try { const a = await fetch(r); if (id && html(a) && (a.ok || a.status === 404)) newer.add(id); e.waitUntil(look()); return a; } catch (x) { await again(); }
  }
  if (!has(k)) {
    const nf = await from(m.name, HERE + '404.html');
    await out(id, m.name);
    return nf ? withLine(nf, r.url, m, true) : Response.error();
  }
  const began = Date.now(), strange = Math.abs(began - odd) < 600000;
  let a = null, known = null, word = null;
  if (!calm.has(e)) {
    if (!mum || began - since > REST) mum = began;
    word = list();
    const net = ask(e, word), was = m;
    e.waitUntil(word.then(w => { known = w; }, () => {}));
    e.waitUntil(Promise.race([net.whole.then(async a => { if (a && a.ok && html(a) && k.here && known && known.name === was.name && !await same(r.url, a.clone(), was)) odd = Date.now(); }).catch(() => {}), later(25000)]));
    let late = false;
    a = await Promise.race([net.soon, later(STEP).then(() => { if (!slow() && (strange || behind(m) || (known && known.name !== m.name))) return net.soon; late = true; return null; })]);
    if (a) { if (Math.abs(Date.now() - lost) > REST) vain = 0; }
    else if (Date.now() - began > WAIT - 50) { if (began > lost || lost > Date.now()) vain++; lost = Date.now(); }
    if (late && !a) away = Date.now() + REST;
    if (!a && !known) await Promise.race([word.catch(() => {}), later(Math.max(0, began + 300 - Date.now()))]);
  }
  if (!a) served.add(e);
  await again();
  if (a && (a.type === 'opaqueredirect' || a.ok || a.status === 304 || ((a.status === 404 || a.status === 410) && await ours(a)))) {
    if (id && a.ok && html(a) && k.here && !await same(r.url, a.clone(), m)) newer.add(id);
    return a;
  }
  if (!k.here) return Response.redirect(new URL(r.url).pathname + '/' + new URL(r.url).search, 302);
  if (!html(k.here)) return piece(r, k.here);
  await out(id, m.name);
  if (known && known.name === m.name && !strange) return k.here;
  if (known) e.waitUntil(Promise.race([look(word), later(60000)]));
  return withLine(k.here, r.url, m, false, a ? 0 : mum ? Math.min(HUSH, Math.max(0, HUSH - (Date.now() - mum))) : HUSH, !!known);
}
async function part(e) {
  if (e.request.url === BESIDE) return new Response('(' + beside + ')();', { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } });
  const r = e.request, m = await mark(), home = m && e.clientId ? await out(e.clientId) : null;
  const k = m && ((home && (await kept(r.url, { name: home })).here) || (await kept(r.url, m)).here);
  if (!k) { calm.add(e); return fetch(r); }
  if (home) return piece(r, k);
  if (e.clientId && newer.has(e.clientId) && calm.add(e)) {
    const a = await Promise.race([fetch(r).then(a => a.status === 200 && !a.redirected ? whole(a) : a), later(LONG)]).catch(() => null);
    return a && a.status < 400 ? a : piece(r, k);
  }
  let late = false;
  const net = ask(e).soon, a = await Promise.race([net, later(STEP).then(() => { if (!lately(m)) return net; late = true; return null; })]);
  if (late && !a) mute = Date.now() + REST;
  return a && a.status < 400 ? a : piece(r, k);
}
async function piece(r, k) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return k;
  const b = await k.arrayBuffer(), n = b.byteLength, s = m[1] ? +m[1] : Math.max(0, n - m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (s > z) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(s, z + 1), { status: 206, headers: { 'Content-Range': 'bytes ' + s + '-' + z + '/' + n, 'Content-Length': String(z - s + 1), 'Content-Type': k.headers.get('Content-Type') || '', 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
let guarded = 0;
function guard(e) {
  if (Date.now() - guarded < 60000) return;
  guarded = Date.now();
  e.waitUntil(later(3000).then(() => self.registration.update()).catch(() => {}));
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.mode === 'navigate') guard(e);
  if (r.method !== 'GET' || !r.url.startsWith(HERE) || r.cache === 'no-store' || r.cache === 'only-if-cached') return;
  if (r.url === LIST || r.url === HERE + 'sw.js') return;
  const plain = () => fetch(r), work = Promise.resolve().then(() => r.mode === 'navigate' ? page(e) : part(e)), at = r.url.split(/[?#]/)[0];
  const last = () => caches.match(at).then(a => a || caches.match(at + '/')).then(a => a || plain());
  let done = false;
  work.catch(() => {}).then(() => { done = true; });
  const late = later(12000).then(() => done || calm.has(e) ? work : plain());
  e.respondWith(Promise.race([work, late]).catch(() => Promise.race([plain(), later(8000).then(last)])).catch(last));
});
