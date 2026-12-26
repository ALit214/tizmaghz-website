'use strict';
const HERE = new URL('./', self.location).href, LIST = HERE + 'kept.json', MARK = HERE + 'kept.mark', TRIED = HERE + 'kept.tried', OPEN = HERE + 'kept.open', BY = HERE + 'kept.by';
const WAIT = 4000;
const LONG = 10000;
const REST = 30000;
const SOON = 1200000, DAY = 86400000;
let away = 0, mute = 0, asked = 0, state = null, lists = new Map(), homes = null, filling = null, stopped = false;
const calm = new WeakSet();
const newer = new Set();
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const print = async b => hex(await crypto.subtle.digest('SHA-256', b));
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const later = ms => new Promise(f => setTimeout(f, ms));
const json = x => new Response(JSON.stringify(x), { headers: { 'Content-Type': 'application/json' } });
const from = (name, url) => caches.match(url, { cacheName: name });
async function mark() {
  if (state && await caches.has(state.name)) return state;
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
async function bring(path, want) {
  const a = await fetch(HERE + path, { cache: 'no-store', credentials: 'omit', redirect: 'error' });
  if (a.status >= 500) throw new Error(path + ' ' + a.status);
  const b = await a.arrayBuffer();
  if (!a.ok || await print(b) !== want) { const x = new Error(path + ' is not the one in the list'); x.other = true; throw x; }
  return new Response(b, { headers: { 'Content-Type': a.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(b.byteLength) } });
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
        const [path, want] = f, at = HERE + path;
        if (await b.match(at)) continue;
        const was = old && await from(old, at);
        const a = was && await print(await was.clone().arrayBuffer()) === want ? was : await bring(path, want);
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
async function look() {
  const now = Date.now();
  if (stopped || filling || (now >= asked && now - asked < 30000)) return;
  asked = now;
  filling = (async () => {
    if (!await mark()) return;
    const text = await Promise.race([fetch(LIST, { cache: 'no-cache', credentials: 'omit' }).then(a => { if (!a.ok) throw new Error('no list'); return a.arrayBuffer(); }),
      later(25000).then(() => { throw new Error('no list in time'); })]);
    const list = JSON.parse(new TextDecoder().decode(text));
    if (list.off) return gone();
    const name = 'kept-' + (await print(text)).slice(0, 16), m = await mark();
    if (!m || stopped) return;
    if (m.name === name) await tidy(name);
    if (m.name !== name || m.day !== today()) await fill(name, text, list.files, m);
  })();
  try { await filling; } catch (x) { asked = 0; } finally { filling = null; }
}
async function gone() {
  stopped = true;
  await only();
  await self.registration.unregister();
}
self.addEventListener('message', e => {
  const say = x => { if (e.ports[0]) e.ports[0].postMessage(x); };
  if (e.data === 'again') { state = null; homes = null; stopped = false; e.waitUntil(mark().then(m => say(m && m.name))); }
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
async function withLine(a, url, m, missing) {
  const words = (await listOf(m.name)).words;
  let t = await a.text();
  if (missing) for (const l of ['en', 'fa', 'ar'])
    t = t.replace(new RegExp('(<section class="nf-block" lang="' + l + '"[^>]*>.*?</h1>)<p>.*?</p>', 's'), (all, x) => x + '<p class="away-404">' + safe((words[l] || {}).away_404 || '') + '</p>');
  else {
    const l = (url.slice(HERE.length).match(/^(fa|ar)(\/|$)/) || [0, 'en'])[1];
    t = t.replace('<main', () => '<aside class="away-line"><span>' + SIGN + safe((words[l] || {}).away || '').replace('{date}', () => '<bdi>' + day(m.day, l) + '</bdi>') + '</span></aside>\n<main');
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
async function whole(a) {
  const parts = [], reader = a.body.getReader();
  for (;;) {
    const x = await Promise.race([reader.read(), later(WAIT).then(() => null)]);
    if (!x) { reader.cancel().catch(() => {}); const e = new Error('it stopped half way'); e.silent = true; throw e; }
    if (x.done) break;
    parts.push(x.value);
  }
  const h = new Headers(a.headers); h.delete('Content-Encoding'); h.delete('Content-Length');
  return new Response(new Blob(parts), { status: a.status, statusText: a.statusText, headers: h });
}
async function ask(e) {
  const opening = e.request.mode === 'navigate', quick = Date.now() < (opening ? away : Math.max(away, mute)), net = fetch(e.request);
  const all = net.then(a => a.ok && a.body && !a.redirected && a.status !== 206 ? whole(a) : a).then(a => { if (opening && (a.type === 'opaqueredirect' || a.status < 500)) away = 0; return a; });
  const quiet = all.catch(x => (x && x.silent ? undefined : null)), silence = ms => later(ms).then(() => undefined);
  e.waitUntil(Promise.race([quiet, later(25000)]));
  if (opening) e.waitUntil(Promise.race([quiet.then(() => net).then(a => a.status < 500, () => true).then(x => x && look()), later(60000)]).catch(() => {}));
  if (quick) return null;
  let a = await Promise.race([net.then(() => true, () => null), silence(WAIT)]);
  if (a) a = await Promise.race([quiet, silence(LONG - WAIT)]);
  if (a === undefined) { if (opening) away = Date.now() + REST; else mute = Date.now() + REST; }
  return a || null;
}
async function ours(a) {
  try { return html(a) && (await (await whole(a.clone())).text()).includes('nf-block'); } catch (x) { return false; }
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
    try { const a = await fetch(r); e.waitUntil(look()); return a; } catch (x) { await again(); }
  }
  if (!has(k)) {
    const nf = await from(m.name, HERE + '404.html');
    await out(id, m.name);
    return nf ? withLine(nf, r.url, m, true) : Response.error();
  }
  const a = calm.has(e) ? null : await ask(e);
  await again();
  if (a && (a.type === 'opaqueredirect' || a.ok || a.status === 304 || ((a.status === 404 || a.status === 410) && await ours(a)))) {
    if (id && a.ok && html(a) && k.here && !await same(r.url, a.clone(), m)) newer.add(id);
    return a;
  }
  if (!k.here) return Response.redirect(new URL(r.url).pathname + '/' + new URL(r.url).search, 302);
  if (!html(k.here)) return piece(r, k.here);
  await out(id, m.name);
  return withLine(k.here, r.url, m);
}
async function part(e) {
  const r = e.request, m = await mark(), home = m && e.clientId ? await out(e.clientId) : null;
  const k = m && ((home && (await kept(r.url, { name: home })).here) || (await kept(r.url, m)).here);
  if (!k) { calm.add(e); return fetch(r); }
  if (home) return piece(r, k);
  if (e.clientId && newer.has(e.clientId) && calm.add(e)) {
    const a = await Promise.race([fetch(r), later(LONG)]).then(a => a && a.ok && a.body && !a.redirected && a.status !== 206 ? whole(a) : a).catch(() => null);
    return a && a.status < 400 ? a : piece(r, k);
  }
  const a = await ask(e);
  return a && a.status < 400 ? a : piece(r, k);
}
async function piece(r, k) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(r.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return k;
  const b = await k.blob(), n = b.size, s = m[1] ? +m[1] : Math.max(0, n - m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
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
