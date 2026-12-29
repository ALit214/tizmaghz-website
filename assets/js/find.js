(function () {
  'use strict';
  var doc = document, win = window, root = doc.documentElement, WORDS = {"en":{"near":"Perhaps you meant:","back":"Back","forward":"Forward","reload":"Refresh","open":"Search this site","hint":"A word or a web address","private":"What you type is not sent anywhere.","count":"Results: {n}","count_en":"Results on the English pages: {n}","count_fa":"Results on the Persian pages: {n}","count_ar":"Results on the Arabic pages: {n}","more":"Show all {n} results","some":"With only some of these words:","none":"Nothing found for “{words}”. A shorter word, or another one, often helps.","lost":"No page has this address.","go":"Open {address}","keys":"Ctrl K to search, ↑ ↓ to choose, Enter to open, Esc to close","fail":"The search could not be loaded. Please try again when you are online.","moment":"One moment …","close":"Close"},"fa":{"near":"شاید منظورتان این بوده است:","back":"صفحهٔ قبل","forward":"صفحهٔ بعد","reload":"بارگذاری دوباره","open":"جست‌وجو در سایت","hint":"واژه یا نشانی صفحه","private":"آنچه می‌نویسید به جایی فرستاده نمی‌شود.","count":"{n} نتیجه","count_en":"{n} نتیجه در صفحات انگلیسی","count_fa":"{n} نتیجه در صفحات فارسی","count_ar":"{n} نتیجه در صفحات عربی","more":"نمایش همهٔ {n} نتیجه","some":"صفحه‌هایی که فقط برخی از این واژه‌ها را دارند:","none":"چیزی برای «{words}» پیدا نشد. واژه‌ای کوتاه‌تر، یا واژه‌ای دیگر، اغلب کمک می‌کند.","lost":"صفحه‌ای با این نشانی پیدا نشد.","go":"باز کردن {address}","keys":"Ctrl K جست‌وجو، ↑ ↓ انتخاب، Enter باز کردن، Esc بستن","fail":"جست‌وجو بارگذاری نشد. لطفاً وقتی به اینترنت وصل هستید دوباره امتحان کنید.","moment":"یک لحظه …","close":"بستن"},"ar":{"near":"ربما كان المقصود:","back":"الصفحة السابقة","forward":"الصفحة التالية","reload":"إعادة التحميل","open":"البحث في الموقع","hint":"كلمة أو عنوان صفحة","private":"ما يُكتب هنا لا يُرسَل إلى أي مكان.","count":"النتائج: {n}","count_en":"نتائج الصفحات الإنجليزية: {n}","count_fa":"نتائج الصفحات الفارسية: {n}","count_ar":"نتائج الصفحات العربية: {n}","more":"عرض كل النتائج ({n})","some":"صفحات فيها بعض هذه الكلمات فقط:","none":"لا نتائج عن «{words}». كثيرًا ما تفيد كلمة أقصر، أو كلمة أخرى.","lost":"لا توجد صفحة بهذا العنوان.","go":"فتح {address}","keys":"Ctrl K للبحث، ↑ ↓ للاختيار، Enter للفتح، Esc للإغلاق","fail":"تعذّر تحميل البحث. يمكن المحاولة من جديد عند الاتصال بالإنترنت.","moment":"لحظة …","close":"إغلاق"}}, CSS = ".rb { position: fixed; z-index: 36; display: flex; gap: 6px; bottom: calc(12px + var(--rb-lift, 0px) + env(safe-area-inset-bottom, 0px)); inset-inline-start: max(12px, env(safe-area-inset-left, 0px)); transition: opacity 0.28s ease; } [dir=\"rtl\"] .rb { inset-inline-start: max(12px, env(safe-area-inset-right, 0px)); } .rb-btn { position: relative; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; border: 1.5px solid var(--ink); background: var(--paper); color: var(--ink); cursor: pointer; box-shadow: 0 2px 10px rgba(10, 7, 26, 0.28); } .rb-btn::after { content: ''; position: absolute; inset: -5px -3px; } .rb-btn:hover { background: var(--bg); } .rb-btn svg { display: block; } [dir=\"rtl\"] .rb-back svg, [dir=\"rtl\"] .rb-forward svg { transform: scaleX(-1); } .rb-btn[aria-disabled=\"true\"] { cursor: default; border-color: var(--rule); box-shadow: none; } .rb-btn[aria-disabled=\"true\"] svg { opacity: 0.34; } .rb-btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; } .rb-fade { position: fixed; z-index: 29; inset: auto 0 0; height: calc(88px + var(--rb-lift, 0px) + env(safe-area-inset-bottom, 0px)); pointer-events: none; background: linear-gradient(to top, var(--bg) 0, var(--bg) calc(100% - 38px), transparent); transition: opacity 0.28s ease; } .rb-off .rb:not(.is-kept), .rb-off .rb-fade { opacity: 0; pointer-events: none; } .rb-off .rb:not(.is-kept) .rb-btn { pointer-events: none; } :root[data-rb] body { padding-bottom: calc(60px + env(safe-area-inset-bottom, 0px)); } @media print { .rb, .rb-fade, .sf { display: none !important; } :root[data-rb] body { padding-bottom: 0; } } .sf { position: fixed; inset: calc(var(--sf-top, 0px) + clamp(8px, 7.6vh, 64px)) 0 auto; width: min(640px, calc(100vw - 24px)); max-width: none; margin: 0 auto; padding: 0; max-height: calc(var(--sf-h, 100dvh) - clamp(8px, 7.6vh, 64px) - 12px); border: 1px solid var(--rule); border-radius: var(--round-m); background: var(--paper); color: var(--ink); box-shadow: 0 18px 44px rgba(44, 31, 85, 0.28); font-family: var(--font-text); font-size: 16px; line-height: 1.5; overflow: hidden; } .sf[open] { display: flex; } .sf::backdrop { background: rgba(23, 18, 43, 0.5); } [dir=\"rtl\"] .sf { line-height: 1.75; } .sf-in { flex: 1; min-width: 0; display: flex; flex-direction: column; margin: 0; padding: 16px 16px 6px; } .sf-top { position: relative; flex: none; display: flex; align-items: center; gap: 4px; } .sf-top > svg { position: absolute; inset-inline-start: 16px; pointer-events: none; } .sf-field { appearance: none; -webkit-appearance: none; flex: 1; min-width: 0; height: 48px; margin: 0; padding: 0 16px; padding-inline-start: 44px; border: 2px solid var(--focus); border-radius: 24px; background: var(--paper); color: var(--ink); font: 500 17px/1.3 var(--font-text); } .sf-field::placeholder { color: var(--muted); opacity: 1; } .sf-field::-webkit-search-cancel-button, .sf-field::-webkit-search-decoration { appearance: none; -webkit-appearance: none; } .sf-field:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; } .sf-x { flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin-inline-end: -8px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--ink); cursor: pointer; } .sf-x:hover { background: var(--tint); } .sf-x:focus-visible, .sf-list a:focus-visible, .sf-go:focus-visible, .sf-more:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; border-radius: 12px; } .sf-x:focus-visible { border-radius: 50%; } .sf-say { flex: none; margin: 10px 0 8px; font-size: 14px; line-height: 1.5; color: var(--muted); overflow-wrap: anywhere; } .sf-say:empty { margin: 5px 0; } .sf-list { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; margin-inline: -16px; padding-inline: 16px; scroll-padding-block: 52px 14px; } .sf-list:empty { display: none; } .sf-page { margin: 0; padding-top: 6px; border-top: 1px solid var(--rule); font-family: var(--font-ui); font-size: 16.5px; font-weight: 700; line-height: 1.4; } .sf-list a { display: flex; align-items: center; gap: 10px; text-decoration: none; } .sf-list a > span { flex: 1; min-width: 0; } .sf-list svg { flex: none; } [dir=\"rtl\"] .sf-list svg { transform: scaleX(-1); } .sf-page a { min-height: 40px; color: var(--ink); } .sf-page a > span { flex: 0 1 auto; } .sf-page a { margin-inline: -8px; padding-inline: 8px; border-radius: 12px; } .sf-list ul { margin: 2px 0 12px; padding: 0; list-style: none; display: grid; gap: 6px; } .sf-list li a { padding: 8px 12px; border-radius: 12px; background: var(--bg); font-size: 14.5px; color: var(--muted); } .sf-list li svg { color: var(--ink); } .sf-list li a:hover, .sf-list a:focus-visible, .sf-more:focus-visible { background: var(--page-soft); } .sf-page a:hover > span, .sf-list a:hover .sf-part { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 3px; } .sf-box[lang=\"fa\"] { --box: #494754; --box-fg: #FFFFFF; --box-line: #9B9AA1; --box-bg: #EDEDEE; } .sf-box[lang=\"en\"] { --box: #72707F; --box-fg: #FFFFFF; --box-line: #B1B0B9; --box-bg: #F1F1F2; } .sf-box[lang=\"ar\"] { --box: #CCCBD5; --box-fg: #17122B; --box-line: #E3E2E8; --box-bg: #F4F4F6; } @media (prefers-color-scheme: dark) { :root:not([data-theme=\"light\"]) .sf-box[lang=\"fa\"] { --box-line: #3E3B4C; --box-bg: #28233D; } :root:not([data-theme=\"light\"]) .sf-box[lang=\"en\"] { --box-line: #504C62; --box-bg: #2B2642; } :root:not([data-theme=\"light\"]) .sf-box[lang=\"ar\"] { --box-line: #6C687E; --box-bg: #302B47; } } :root[data-theme=\"dark\"] .sf-box[lang=\"fa\"] { --box-line: #3E3B4C; --box-bg: #28233D; } :root[data-theme=\"dark\"] .sf-box[lang=\"en\"] { --box-line: #504C62; --box-bg: #2B2642; } :root[data-theme=\"dark\"] .sf-box[lang=\"ar\"] { --box-line: #6C687E; --box-bg: #302B47; } .sf-box { margin: 0 0 14px; padding: 0 12px 2px; border: 1.5px solid var(--box-line); border-radius: 16px; background: var(--box-bg); overflow: clip; } .sf-where { position: sticky; top: 0; z-index: 1; margin: 0 -12px 2px; padding: 7px 14px; background: var(--box); font: 700 14.5px/1.6 'Instrument Sans', 'Vazirmatn', Tahoma, sans-serif; color: var(--box-fg); } .sf-box .sf-where + .sf-page { border-top: 0; } .sf-box li a { background: var(--paper); } .sf-tongue { font-family: var(--font-text); line-height: 1.75; --font-text: 'Vazirmatn', 'Vazirmatn Found', Tahoma, 'Segoe UI', sans-serif; --font-ui: 'Noto Kufi Arabic', var(--font-text); } .sf-tongue[lang=\"en\"] { line-height: 1.5; --font-text: 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', sans-serif; --font-ui: var(--font-text); } .sf-list .sf-tongue[dir=\"ltr\"] svg { transform: none; } .sf-list .sf-tongue[dir=\"rtl\"] svg { transform: scaleX(-1); } .sf-tag { flex: none; padding: 0 9px; border: 1px solid var(--rule); border-radius: 999px; font: 600 12.5px/1.7 'Instrument Sans', 'Vazirmatn Switch', 'Vazirmatn', Tahoma, sans-serif; color: var(--muted); } .sf-some { margin: 4px 0 8px; font-size: 14px; color: var(--muted); } .sf-part { font-weight: 600; color: var(--ink); } .sf mark { padding: 1px 1px; border-radius: 4px; background: var(--page-soft); color: var(--ink); } .sf-list li a:hover mark, .sf-list a:focus-visible mark { background: var(--paper); } .sf.by-keys .sf-list li a:hover:not(:focus) { background: var(--bg); } .sf.by-keys .sf-box li a:hover:not(:focus) { background: var(--paper); } .sf.by-keys .sf-list li a:hover:not(:focus) mark { background: var(--page-soft); } .sf.by-keys a:hover:not(:focus) > span, .sf.by-keys .sf-list a:hover:not(:focus) .sf-part { text-decoration: none; } .sf-more { display: block; margin: 2px -8px 14px; padding: 8px; border: 0; border-radius: 12px; background: none; color: var(--ink); font: 600 15px/1.4 var(--font-ui); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; cursor: pointer; text-align: start; } .sf-go { flex: none; display: flex; align-items: center; gap: 10px; min-height: 48px; margin-top: 2px; padding: 6px 0; border-top: 1.5px solid var(--ink); color: var(--ink); font: 600 15px/1.4 var(--font-ui); text-decoration: none; } .sf-go svg { flex: none; } [dir=\"rtl\"] .sf-go svg { transform: scaleX(-1); } .sf-go > span { min-width: 0; overflow-wrap: anywhere; } .sf-go:hover > span { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 3px; } .sf-go[hidden] { display: none; } .sf-keys { display: none; flex: none; margin: 4px 0 0; padding: 7px 0 4px; border-top: 1px solid var(--rule); font: 500 13px/1.5 var(--font-ui); color: var(--muted); } .sf-keys kbd { display: inline-block; min-width: 20px; margin-inline-end: 3px; padding: 0 5px; border: 1px solid var(--rule); border-radius: 5px; font: inherit; text-align: center; color: var(--ink); } @media (hover: hover) and (pointer: fine) { .sf-keys { display: block; } } .sf:has(.sf-list :focus-visible, .sf-go:focus-visible) .sf-field { border-color: var(--muted); } @media (forced-colors: active) { .sf mark { background: Mark; color: MarkText; } }", NAME = "";
  if (win.siteFind || !doc.currentScript) return;
  var HERE = new URL('../../', doc.currentScript.src).href, FILES = { en: 'words-en.js', fa: 'words-fa.js', ar: 'words-ar.js' };
  var ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>', forward: '<path d="M9 5l7 7-7 7"/>',
    reload: '<path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4"/><path d="M19.8 3.6v4.2h-4.2"/>',
    open: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.6 15.6L20 20"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  var MAC = /Mac|iP(hone|ad|od)/.test(win.navigator.platform || '');
  function lang() { return WORDS[root.lang] ? root.lang : 'en'; }
  var TONGUES = { en: 'English', fa: '\u0641\u0627\u0631\u0633\u06cc', ar: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629' }, NEXT = { en: ['fa', 'ar'], fa: ['en', 'ar'], ar: ['en', 'fa'] };
  var tongue = null;
  function through() { return tongue || lang(); }
  function svg(name, size, line) {
    return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="currentColor" stroke-width="' + (line || 2.3) +
      '" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>';
  }
  function el(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function digits(x) { x = String(x); var l = lang(); return l === 'en' ? x : x.replace(/\d/g, function (d) { return (l === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '٠١٢٣٤٥٦٧٨٩')[d]; }); }
  function media(q) { return !!(win.matchMedia && win.matchMedia(q).matches); }
  var bar, back, forth;
  function button(name, act) {
    var b = el('button', 'rb-btn rb-' + name); b.type = 'button'; b.setAttribute('data-name', name); b.innerHTML = svg(name, 20);
    b.addEventListener('click', function () { if (b.getAttribute('aria-disabled') !== 'true') act(b); });
    bar.appendChild(b);
    return b;
  }
  function names() {
    bar.querySelectorAll('button').forEach(function (b) { var w = WORDS[lang()][b.getAttribute('data-name')]; b.setAttribute('aria-label', w); b.title = w; });
  }
  function pale() {
    var n = win.navigation;
    if (!back || !n || typeof n.canGoBack !== 'boolean') return;
    back.setAttribute('aria-disabled', String(!n.canGoBack)); forth.setAttribute('aria-disabled', String(!n.canGoForward));
  }
  function buttons() {
    var mast = doc.querySelector('.masthead'), home = doc.querySelector('footer') || doc.body;
    if (media('(hover: hover) and (pointer: fine)')) return;
    bar = el('div', 'rb');
    home.appendChild(el('div', 'rb-fade'));
    back = button('back', function () { win.history.back(); });
    forth = button('forward', function () { win.history.forward(); });
    button('reload', function () {
      try { doc.dispatchEvent(new CustomEvent('tz:keep')); } catch (e) {   }
      win.location.reload();
    });
    button('open', open);
    names(); pale(); home.appendChild(bar);
    root.setAttribute('data-rb', '4');
    new MutationObserver(names).observe(root, { attributes: true, attributeFilter: ['lang'] });
    if (win.navigation && win.navigation.addEventListener) win.navigation.addEventListener('currententrychange', pale);
    win.addEventListener('pageshow', pale);
    bar.addEventListener('focusin', function (e) { var seen; try { seen = e.target.matches(':focus-visible'); } catch (x) { seen = true; } bar.classList.toggle('is-kept', seen); });
    bar.addEventListener('focusout', function () { bar.classList.remove('is-kept'); });
    if (!mast) return;
    var stay = true, follow = function () { root.classList.toggle('rb-off', (!stay && mast.classList.contains('is-hidden')) || !!mast.querySelector('.site-menu.open')); };
    var came = function () { stay = true; follow(); }, goes = function () { if (stay) { stay = false; follow(); } };
    new MutationObserver(follow).observe(mast, { attributes: true, attributeFilter: ['class'], subtree: true });
    doc.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="#"]'); if (a && plain(a.href) === plain(win.location.href)) came(); });
    doc.addEventListener('tz:found', came); doc.addEventListener('tz:room', goes);
    ['touchmove', 'wheel'].forEach(function (t) { win.addEventListener(t, goes, { passive: true }); });
    follow();
  }
  var LIKE = {}, MARK = /[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/, LETTER = /[\p{L}\p{N}]/u, OTHER = /[\u0600-\u06ff]/,
    PRE = /^[\u0648\u0641]?(?:[\u0628\u0644\u0643]?\u0627\u0644|\u0644\u0644|[\u0628\u0644\u0643])?$/;
  '\u0623\u0625\u0622\u0671=\u0627 \u0624=\u0648 \u0626\u0649\u06cc=\u064a \u06a9=\u0643 \u0629\u06c0\u06c2\u06d5=\u0647'.split(' ').forEach(function (x) { x = x.split('='); x[0].split('').forEach(function (c) { LIKE[c] = x[1]; }); });
  '۰۱۲۳۴۵۶۷۸۹'.split('').forEach(function (c, n) { LIKE[c] = String(n); });
  '٠١٢٣٤٥٦٧٨٩'.split('').forEach(function (c, n) { LIKE[c] = String(n); });
  '\u0020\u00a0\u202f\u2009\u002d\u2010\u2011\u2012\u2013\u2014\u2212\u0640\u00ad\u200b\u200c\u200d\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069\u0027\u2018\u2019\u0022\u201c\u201d\u00ab\u00bb\u066c'.split('').forEach(function (c) { LIKE[c] = ''; });
  LIKE['\u066b'] = '.';
  function fold(s, map) {
    var out = '', c, d, i, k;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i); d = LIKE[c];
      if (d === undefined) {
        if (MARK.test(c) || (c === ',' && /\d/.test(s.charAt(i - 1)) && /\d/.test(s.charAt(i + 1)))) d = '';
        else d = c < '\u0080' ? c.toLowerCase() : c < '\u0600' ? c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') : c;
      }
      for (k = 0; k < d.length; k++) { out += d.charAt(k); if (map) map.push(i); }
    }
    return out;
  }
  var data = {}, coming = {}, failed = {};
  function bring(l) {
    var s, t;
    if (data[l] || coming[l]) return;
    coming[l] = true; s = el('script'); t = setTimeout(bad, 25000);
    function bad() { clearTimeout(t); s.onload = s.onerror = null; s.remove(); coming[l] = false; failed[l] = true; if (box) run(); }
    s.onload = function () {
      var d = win.SiteWords && win.SiteWords[l];
      if (!d) { bad(); return; }
      clearTimeout(t); coming[l] = failed[l] = false;
      data[l] = d.pages.map(function (p) {
        return { lang: l, title: line(p[0]), path: p[1], parts: p[2].map(function (a) { return { id: a[0], head: line(a[1]), lines: a[2] ? a[2].split('\n').map(line) : [] }; }) };
      });
      data[l].all = { n: 0, text: '' };
      data[l].forEach(function (p) { p.parts.forEach(function (a) { data[l].all.n += a.lines.length + 1; data[l].all.text += a.head.f + '\n' + a.lines.map(function (x) { return x.f; }).join('\n') + '\n'; }); });
      if (box) { if (l === lang()) meant(); run(); }
    };
    s.onerror = bad; s.src = HERE + 'assets/js/' + FILES[l];
    doc.head.appendChild(s);
  }
  function line(t) { return { t: t, f: fold(t) }; }
  function find(x, w, gaps) {
    var k = -1, map = null, loose = OTHER.test(w) && w.length > 2, i, e, b, inner, spare = null;
    while ((k = x.f.indexOf(w, k + 1)) >= 0) {
      if (!map) { map = []; fold(x.t, map); }
      i = map[k];
      for (b = i; b > 0 && (LETTER.test(x.t.charAt(b - 1)) || MARK.test(x.t.charAt(b - 1))) && LETTER.test(x.t.charAt(i)); b--);
      inner = b < i && !(through() === 'ar' && PRE.test(fold(x.t.slice(b, i))));
      if (inner && !loose) continue;
      e = map[k + w.length - 1] + 1;
      if ((x.t.slice(i, e).match(/\s+/g) || []).length > (gaps || 0) && LETTER.test(x.t.charAt(e))) continue;
      if (OTHER.test(x.t.charAt(i))) {
        while (i > 0 && inside(x.t.charAt(i - 1))) i--;
        while (e < x.t.length && inside(x.t.charAt(e))) e++;
      } else while (e < x.t.length && MARK.test(x.t.charAt(e))) e++;
      b = { from: i, to: e, whole: !LETTER.test(x.t.charAt(e)), inner: inner };
      if (!inner) return b;
      spare = spare || b;
    }
    return spare;
  }
  function inside(c) { return LETTER.test(c) || MARK.test(c) || c === '\u200c'; }
  var SMALL = {};
  ('a an the of in on at to for from by with as and or is are was be do does did can could should will would what when where which who whom why how much many i me my you your it its this that there any if then no not have has had will he she they we us them ' +
   'از به در با که را و یا تا هم این آن است هست بود شد شود می‌شود چه چی چیه چیست چند چقدر چه‌قدر قدر چرا چطور چگونه کجا کی آیا برای من شما ما یک اگر وقتی باید کنم کنیم کنید کرد کردن دارم دارد دارید باشد باشم داخل درون توی روی ' +
   'من في على إلى عن مع أو أن إن هل ما ماذا كيف متى أين لماذا هو هي هذا هذه ذلك كم لي يا إذا لو قد كان كنت يكون عند عندما داخل أفعل نفعل يمكن يمكنني يجب لا').split(' ').forEach(function (w) { SMALL[fold(w)] = 1; });
  function gist(q) {
    var words = q.split(/[\s\u200c]+/).map(function (w) { return w.replace(/^["“«(]+|["”»)?!.,;:؟،؛]+$/g, ''); }).filter(function (w) { return fold(w); });
    var big = words.filter(function (w) { w = fold(w); return !SMALL[w] && (w.length > 1 || /\d/.test(w)); });
    return big.length ? big : words;
  }
  function split(q) { return gist(q).map(fold1); }
  function fold1(w) { return fold(w); }
  function rare(words) {
    var all = data[through()].all;
    return words.map(function (w) { return Math.log(all.n / all.text.split(w).length); });
  }
  function plain(url) { return url.split('#')[0].replace(/index\.html$/, ''); }
  function here(p) { return plain(HERE + p.path) === plain(win.location.href); }
  function yes(y) { return y; }
  function telling(a, b) { return b.says - a.says; }
  function look(q) {
    var whole = fold(q), gaps = (q.match(/[\s\u200c-]+/g) || []).length, words = split(q), says = rare(words), all = 0, pages = [], exact = false, better = false, named = 0;
    data[through()].forEach(function (p) {
      var hits = [], name = find(p.title, whole, gaps), top = 0, about = 0, sum = 0, own = words.map(function (w, i) { var y = find(p.title, w), is = !!y && !y.inner; sum += says[i]; if (is) about += says[i]; return is; });
      if (name && name.inner) name = null;
      p.parts.forEach(function (a) {
        var m = find(a.head, whole, gaps), h = null, n, k, best = 0, most = 0, seen, mine;
        for (k = 0; k < a.lines.length && !h; k++) if ((n = find(a.lines[k], whole, gaps))) h = { at: k, marks: [n] };
        if (m || h) {
          k = m && !m.inner ? m : h && !h.marks[0].inner ? h.marks[0] : null;
          hits.push({ part: a, head: m ? [m] : [], line: h, score: !k ? 1.5 : (k === m ? 3 : 2) + (k.whole ? 0.5 : 0) });
          if (k && k === m && a.id === 'top') top = 10;
          if (k) better = true;
          exact = true; return;
        }
        if (words.length < 2) return;
        seen = words.map(function (w) { return !!find(a.head, w); });
        mine = seen.map(function (y, i) { return y || own[i]; });
        a.lines.forEach(function (x, k) {
          var worth = 0, marks = words.map(function (w, i) { var y = find(x, w); if (y) { seen[i] = true; worth += mine[i] ? says[i] / 2 : says[i]; y.says = says[i]; } return y; }).filter(yes).sort(telling);
          if (worth > best) { best = worth; h = { at: k, marks: marks }; }
          most = Math.max(most, marks.length);
        });
        k = words.map(function (w) { return find(a.head, w); }).filter(function (y) { return y; });
        if (seen.every(function (y) { return y; }) && most + k.length > 1) hits.push({ part: a, head: k, line: h, score: 1 });
      });
      if (!hits.length && !name) return;
      if (name && !hits.length) { top = 10; exact = better = true; }
      hits.forEach(function (x, k) { x.k = k; });
      hits.sort(function (a, b) { return b.score - a.score || a.k - b.k; });
      pages.push({ page: p, name: name, hits: hits, top: top, about: sum ? about / sum : 0, here: here(p) ? 1 : 0, k: pages.length });
    });
    named = pages.reduce(function (n, g) { return Math.max(n, g.about); }, 0);
    pages = pages.filter(function (g) {
      if (exact) g.hits = g.hits.filter(function (x) { return x.score > (better ? 1.5 : 1); });
      all += Math.max(g.hits.length, g.name && !g.hits.length ? 1 : 0);
      g.score = g.top + (g.hits[0] || { score: 3 }).score + (g.about < named ? 0 : g.here) + (exact ? 0 : g.about * 0.9);
      return g.hits.length || g.name;
    });
    pages.sort(function (a, b) { return b.score - a.score || b.here - a.here || b.hits.length - a.hits.length || a.k - b.k; });
    return { n: all, pages: pages, own: better };
  }
  function known(words) {
    return words.map(function (w) {
      var f = fold(w), least = OTHER.test(f) ? 3 : 4, bare = through() === 'ar' ? f.replace(/^(?:[وفبك]?ال|لل)/, '') : f, forms = [], k;
      if (look(w).own) return w;
      [f, bare].forEach(function (g, i) { for (k = i && bare !== f ? 0 : 1; k <= 3; k++) if (g.length - k >= least) forms.push(g.slice(0, g.length - k)); });
      if (bare !== f) forms.sort(function (a, b) { return (b === bare) - (a === bare); });
      return forms.filter(function (g) { return look(g).own; })[0] || w;
    });
  }
  function some(q, shown) {
    var words = split(q), says = rare(words), n = 0, count = words.map(function () { return 0; }), pages = [], most = 0, weight;
    if (words.length < 2) return [];
    function own(x, w) { var y = find(x, w); if (y) y.says = says[words.indexOf(w)]; return y && !y.inner ? y : null; }
    data[through()].forEach(function (p, k) {
      var g = { page: p, k: k, hits: [], names: words.map(function (w) { return own(p.title, w); }) };
      p.parts.forEach(function (a) {
        var head = words.map(function (w) { return own(a.head, w); }), rows = [], has = head.map(function (y) { return !!y; });
        a.lines.forEach(function (x, i) { var m = words.map(function (w, j) { var y = own(x, w); if (y) has[j] = true; return y; }); if (m.some(function (y) { return y; })) rows.push({ at: i, all: m }); });
        n += 1;
        has.forEach(function (y, j) { if (y) count[j] += 1; });
        if (has.some(function (y) { return y; })) g.hits.push({ part: a, all: head, rows: rows, has: has });
      });
      if (g.hits.length || g.names.some(function (y) { return y; })) pages.push(g);
    });
    weight = count.map(function (c) { return c ? Math.log(n / c) : 0; });
    function sum(list) { return list.reduce(function (s, y, j) { return s + (y ? weight[j] : 0); }, 0); }
    pages = pages.filter(function (g) { return shown.indexOf(g.page) < 0; });
    pages.forEach(function (g) {
      g.hits.forEach(function (h, k) {
        h.k = k; h.score = sum(h.has); h.head = h.all.filter(yes);
        h.rows.forEach(function (r) { r.score = sum(r.all); r.marks = r.all.filter(yes).sort(telling); });
        h.rows.sort(function (a, b) { return b.score - a.score || a.at - b.at; });
        h.line = h.rows[0] || null;
      });
      g.hits.sort(function (a, b) { return b.score - a.score || a.k - b.k; });
      g.hits = g.hits.filter(function (h) { return h.score > 1 && h.score > g.hits[0].score * 0.6; });
      g.score = 2 * sum(g.names) + (g.hits[0] ? g.hits[0].score : 0); most = Math.max(most, g.score);
    });
    return pages.filter(function (g) { return g.score > 1.5 && g.score > most * 0.5; }).sort(function (a, b) { return b.score - a.score || a.k - b.k; }).slice(0, 3);
  }
  function foreign(q) { return lang() === 'en' ? OTHER.test(q) && !/[a-z]/i.test(q) : /[a-z]{2}/i.test(q) && !OTHER.test(q); }
  function elsewhere(q, l, close) {
    var found, rest = gist(q).join(' ');
    tongue = l;
    try {
      found = look(q);
      if (!found.n && rest !== q) found = look(rest);
      if (!found.n && close) found = look(known(gist(q)).join(' '));
    } finally { tongue = null; }
    return found;
  }
  var box, form, field, say, list, last, opener, timer;
  function marked(into, text, marks) {
    var at = 0, plain = function (s) { into.appendChild(doc.createTextNode(s.replace(/([?!:.؟])?\t/, function (all, end) { return end ? end + ' ' : ': '; }))); };
    marks.slice().sort(function (a, b) { return a.from - b.from; }).forEach(function (m) {
      if (m.from < at || m.to > text.length) return;
      plain(text.slice(at, m.from)); into.appendChild(el('mark', '', text.slice(m.from, m.to))); at = m.to;
    });
    plain(text.slice(at));
    return into;
  }
  function piece(t, marks) {
    var first = marks[0] || { from: 0, to: 0 }, a = first.from > 52 ? first.from - 40 : 0, b = Math.min(t.length, Math.max(first.to + 76, a + 120));
    if (a) { while (a < first.from && !/\s/.test(t.charAt(a))) a++; while (a < first.from && /\s/.test(t.charAt(a))) a++; }
    if (b < t.length) { while (b > first.to && !/\s/.test(t.charAt(b))) b--; }
    return { from: a, to: b, text: t.slice(a, b), marks: marks.filter(function (m) { return m.from >= a && m.to <= b; }).map(function (m) { return { from: m.from - a, to: m.to - a }; }) };
  }
  function named(t, marks, l) {
    var end = marks.reduce(function (n, m) { return Math.max(n, m.to); }, 0), k = t.length > 72 ? t.indexOf(' ', Math.max(58, end)) : -1;
    return marked(own(t, 'sf-part', l), k > 0 && k < t.length - 12 ? t.slice(0, k).replace(/[\s,;:–—-]+$/, '') + ' …' : t, marks);
  }
  function own(t, cls, l) { var b = el('bdi', cls); b.dir = (l || lang()) !== 'en' && OTHER.test(t) ? 'rtl' : 'ltr'; return b; }
  function link(a, p, hit) {
    var id = hit ? hit.part.id : 'top', h = hit && hit.line, m = h && h.marks[0], f;
    a.href = HERE + p.path + (id === 'top' ? '' : '#' + id); a.setAttribute('data-id', id);
    a.addEventListener('click', function (e) {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      f = { page: plain(a.href), id: id };
      if (m) { f.line = hit.part.lines[h.at].t; f.from = m.from; f.to = m.to; }
      if (f.page !== plain(win.location.href)) {
        try { win.sessionStorage.setItem('found', JSON.stringify(f)); } catch (x) { return; }
        e.preventDefault(); win.location.href = a.href.split('#')[0];
        return;
      }
      e.preventDefault(); opener = null; shut();
      try { win.history.pushState(null, '', a.href); } catch (x) {   }
      try { m = new CustomEvent('tz:found', { detail: f, cancelable: true }); } catch (x) { m = null; }
      if (!m || doc.dispatchEvent(m)) win.location.hash = id;
    });
    return a;
  }
  function group(g, n, few, whole, tag) {
    var p = g.page, out = doc.createDocumentFragment(), name = el('p', 'sf-page'), a = link(el('a'), p), ul = el('ul'), quote = p.lang === 'en' ? ['“', '”'] : ['«', '»'], parts = {}, first = [], more = [], b0;
    name.id = 'sf-page-' + n; ul.setAttribute('aria-labelledby', name.id);
    if (g.url) a.href = g.url;
    a.appendChild(marked(el('span'), p.title.t, g.name ? [g.name] : (g.names || []).filter(function (y) { return y; }))); a.insertAdjacentHTML('beforeend', svg('go', 17, 2.3));
    if (tag) { b0 = el('bdi', 'sf-tag', TONGUES[tag]); b0.lang = tag; a.appendChild(b0); }
    name.appendChild(a); out.appendChild(name);
    g.hits.forEach(function (h) { var t = h.part.head.t; (parts[t] && !whole ? more : first).push(h); parts[t] = 1; });
    first.concat(more).slice(0, few).forEach(function (h) {
      var b = link(el('a'), p, h), li = el('li'), into = el('span'), x = h.line ? h.part.lines[h.line.at] : h.part.lines[0], s, said, both;
      if (h.part.id !== 'top' || h.part.head.t !== p.title.t) { into.appendChild(named(h.part.head.t, h.head, p.lang)); if (x) into.appendChild(doc.createTextNode(': ')); }
      if (x) {
        s = piece(x.t, h.line ? h.line.marks : []); said = own(s.text, '', p.lang);
        if (s.from) said.appendChild(doc.createTextNode('… '));
        marked(said, s.text, s.marks); said.appendChild(doc.createTextNode(s.to < x.t.length ? ' …' : ''));
        both = !/^[“«"][^”»"]*[”»"]$/.test(s.text);
        if (both) into.appendChild(doc.createTextNode(quote[0]));
        into.appendChild(said);
        if (both) into.appendChild(doc.createTextNode(quote[1]));
      } else if (!into.firstChild) into.appendChild(named(h.part.head.t, h.head, p.lang));
      b.appendChild(into); b.insertAdjacentHTML('beforeend', svg('forward', 16, 2.4)); li.appendChild(b); ul.appendChild(li);
    });
    if (ul.firstChild) out.appendChild(ul);
    return out;
  }
  function draw(found, whole, few, l, tag) {
    var left = 0, n = list.querySelectorAll('.sf-page').length, into = list, here = lang(), h;
    few = whole ? 1e4 : few || 3;
    if (l) {
      into = el('div', l === here ? 'sf-box' : 'sf-box sf-tongue'); into.lang = l; into.dir = l === 'en' ? 'ltr' : 'rtl';
      h = el('p', 'sf-where', WORDS[here]['count_' + l].replace('{n}', digits(found.n))); h.id = 'sf-where-' + l; h.lang = here; h.dir = here === 'en' ? 'ltr' : 'rtl';
      into.setAttribute('role', 'group'); into.setAttribute('aria-labelledby', h.id); into.appendChild(h); list.appendChild(into);
      if (l !== here) letters(into.dir);
    }
    found.pages.forEach(function (g) { left += Math.max(0, g.hits.length - few); into.appendChild(group(g, n++, few, whole, tag)); });
    return found.n ? left : 0;
  }
  function all(n) {
    var more = el('button', 'sf-more', WORDS[lang()].more.replace('{n}', digits(n))); more.type = 'button';
    more.addEventListener('click', function () { run(true); list.scrollTop = 0; var a = list.querySelector('a'); if (a) a.focus(); });
    list.appendChild(more);
  }
  function letters(dir) {
    if (dir !== 'rtl' || lang() !== 'en' || letters.there) return;
    letters.there = el('style', '', "@font-face{font-family:'Vazirmatn Found';src:url('" + HERE + "assets/fonts/vazirmatn-arabic.woff2') format('woff2');font-weight:400 800;font-display:swap;unicode-range:U+0600-06FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFC}");
    doc.head.appendChild(letters.there);
  }
  function target(q) {
    var name = NAME || win.location.host, bare = name.replace(/^www\./, '').toLowerCase(), l = lang(), s = q.replace(/^\s*(?:https?:)?\/\//i, '').replace(/^www\./i, ''), ours = s.toLowerCase().indexOf(bare) === 0, page = null, path, tongue, url;
    if (ours) s = s.slice(bare.length);
    s = s.trim().replace(/^[\/\\\s]+/, '').replace(/\s+/g, '-').replace(/[\ud800-\udfff]/g, '');
    path = s.toLowerCase().replace(/(index\.html)?[#?].*$/, '').replace(/index\.html$/, '').replace(/\/+$/, '');
    tongue = (/^(en|fa|ar)(?=\/|$)/.exec(path) || [''])[0]; path = path.slice(tongue.length).replace(/^\//, '');
    (data[l] || []).forEach(function (p) { if (bald(p) === path) page = p; });
    if (page) url = tongue ? (tongue === 'en' ? '' : tongue + '/') + page.path.replace(/^(fa|ar)\//, '') : page.path;
    else try { url = NAME ? '404.html' : encodeURI(s); } catch (x) { url = '404.html'; }
    return { show: name + '/' + s, url: HERE + url, path: path, page: page, tongue: tongue, sure: !/\s/.test(q.trim()) && (/^\s*(?:https?:|www\.|\/)/i.test(q) || ours || (!!page && path.indexOf('/') > 0)) };
  }
  function bald(p) { return p.path.replace(/index\.html$/, '').replace(/^(fa|ar)(\/|$)/, '').replace(/\/+$/, ''); }
  function alike(path) {
    var last = path.split('/').pop(), w, pages;
    try { last = decodeURIComponent(last); } catch (x) {   }
    last = last.replace(/\.[a-z0-9]{2,5}$/i, ''); w = fold(last.replace(/_/g, ' '));
    if (w.length < 2) return [];
    pages = data[lang()].filter(function (p) { var o = fold(bald(p).split('/').pop()); return o.length > 1 && (o === w || (w.length > 3 && o.indexOf(w) >= 0) || (o.length > 2 && w.indexOf(o) >= 0)); }).map(function (p) { return { page: p, hits: [] }; });
    return pages.length ? pages.slice(0, 3) : look(last.replace(/[-_]+/g, ' ')).pages.slice(0, 3);
  }
  function door(t) {
    var bits = WORDS[lang()].go.split('{address}'), b = el('bdi', '', t.show);
    if (plain(t.url) === plain(win.location.href)) return;
    b.dir = 'ltr'; last.href = t.url; last.lastChild.textContent = bits[0]; last.lastChild.appendChild(b); last.lastChild.appendChild(doc.createTextNode(bits[1] || ''));
    last.hidden = false;
  }
  function run(whole) {
    var q = field.value.trim(), l = lang(), W = WORDS[l], t = q ? target(q) : null, found, rest, others, waits, n, left, f;
    list.textContent = ''; list.scrollTop = 0; last.hidden = true;
    if ((fold(q).length < 2 || !gist(q).length) && !(t && t.sure)) { say.textContent = W.private; return; }
    if (!data[l]) { say.textContent = failed[l] && !coming[l] ? W.fail : W.moment; if (failed[l] && t.sure) door(t); if (!failed[l]) bring(l); return; }
    if (t.sure) {
      rest = t.page ? [{ page: t.page, hits: [], url: t.url }] : alike(t.path);
      say.textContent = t.page ? '' : W.lost + (rest.length ? ' ' + W.near : '');
      draw({ n: 0, pages: rest }, false, 1, null, t.page && t.tongue && t.tongue !== l ? t.tongue : null); door(t);
      return;
    }
    found = look(q); rest = gist(q).join(' ');
    if (!found.n && rest !== q) found = look(rest);
    if (!found.n) { rest = known(gist(q)).join(' '); found = look(rest); } else rest = q;
    rest = found.n < 3 && !found.pages.some(function (g) { return g.name; }) ? some(rest, found.pages.map(function (g) { return g.page; })) : [];
    n = found.n; others = []; waits = [];
    if (foreign(q) || (!n && !rest.length)) NEXT[l].forEach(function (o) {
      var f;
      if (!data[o]) { if (!failed[o]) { waits.push(o); bring(o); } return; }
      f = elsewhere(q, o, !n); n += f.n;
      if (f.pages.length) others.push([o, f]);
    });
    say.textContent = n ? W.count.replace('{n}', digits(n)) : rest.length ? W.some : waits.length ? W.moment : '';
    if (!say.firstChild) {
      f = W.none.split('{words}'); say.appendChild(doc.createTextNode(f[0])); say.appendChild(el('bdi', '', q)); say.appendChild(doc.createTextNode(f[1]));
    }
    left = found.pages.length ? draw(found, whole === true, 0, others.length ? l : null) : 0;
    others.forEach(function (o) { left += draw(o[1], whole === true, 2, o[0]); });
    if (left) all(n);
    if (rest.length) { if (n) list.appendChild(el('p', 'sf-some', W.some)); draw({ n: 0, pages: rest }, false, 2); }
    if (!n && !rest.length && /[.\/]/.test(q) && !/\s/.test(q)) door(t);
  }
  function meant() {
    var top = new URL(HERE).pathname, path = win.location.pathname;
    if (NAME || !doc.querySelector('.nf-block') || !data[lang()] || field.value || path.indexOf(top) !== 0 || /(^|\/)404\.html$/.test(path)) return;
    try { path = decodeURIComponent(path); } catch (x) {   }
    path = '/' + path.slice(top.length);
    var t = target(path);
    if (!t.page && alike(t.path).length) { field.value = path; field.select(); }
  }
  function tall() {
    var v = win.visualViewport;
    if (box && v) { box.style.setProperty('--sf-h', Math.round(v.height) + 'px'); box.style.setProperty('--sf-top', Math.max(0, Math.round(v.offsetTop)) + 'px'); }
  }
  function rows() {
    return [].slice.call(form.querySelectorAll('.sf-list a, .sf-list button, .sf-go:not([hidden])')).filter(function (a) {
      var name = a.closest('.sf-page');
      return !name || !!a.querySelector('mark') || !name.nextElementSibling || name.nextElementSibling.tagName !== 'UL';
    });
  }
  function step(e) {
    var all = rows(), at = all.indexOf(doc.activeElement), k = e.key, to;
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || !all.length) return;
    if (k === 'ArrowDown' && !e.shiftKey) to = all[at + 1] || field;
    else if (k === 'ArrowUp' && !e.shiftKey) to = at < 0 ? all[all.length - 1] : all[at - 1] || field;
    else if (at < 0) return;
    else if (k === 'Home') to = all[0];
    else if (k === 'End') to = all[all.length - 1];
    else {
      if (k === 'Backspace') { field.focus(); field.setSelectionRange(field.value.length, field.value.length); } else if (k && k.length === 1 && k !== ' ') { field.focus(); field.select(); }
      return;
    }
    e.preventDefault(); box.classList.add('by-keys'); to.focus({ preventScroll: true });
    if (to === all[0] || to === field) list.scrollTop = 0; else if (to.scrollIntoView) to.scrollIntoView({ block: 'nearest' });
  }
  function point(e) {
    if (!e.movementX && !e.movementY) return;
    box.classList.remove('by-keys');
    var row = e.target.closest && e.target.closest('.sf-list a, .sf-list button, .sf-go'), here = doc.activeElement;
    if (row && row !== here && rows().indexOf(here) >= 0) row.focus({ preventScroll: true });
  }
  function shortcut(e) {
    var other = doc.querySelector('dialog[open]');
    if (!(MAC ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) || e.altKey || e.shiftKey || (e.code !== 'KeyK' && String(e.key).toLowerCase() !== 'k')) return;
    if (e.defaultPrevented || (other && other !== box) || (box && box.open && doc.activeElement === field)) return;
    e.preventDefault();
    if (box && box.open) { field.focus(); field.select(); } else open(doc.activeElement === doc.body ? null : doc.activeElement);
  }
  function shut() { if (box.close) box.close(); else { box.removeAttribute('open'); closed(); } }
  function closed() { var o = opener; opener = null; field.value = ''; run(); if (o) o.focus({ preventScroll: true }); }
  function make() {
    var W = WORDS[lang()], keys = el('p', 'sf-keys'), top = el('div', 'sf-top'), x = el('button', 'sf-x');
    if (box) box.remove();
    form = el('form', 'sf-in');
    box = el('dialog', 'sf'); box.lang = lang(); box.dir = root.dir; box.setAttribute('aria-label', W.open);
    form.setAttribute('role', 'search'); form.setAttribute('action', '#');
    field = el('input', 'sf-field'); field.type = 'search'; field.placeholder = W.hint; field.setAttribute('aria-label', W.open + ': ' + W.hint);
    [['autocomplete', 'off'], ['autocapitalize', 'off'], ['autocorrect', 'off'], ['spellcheck', 'false'], ['enterkeyhint', 'search'], ['maxlength', '120']].forEach(function (a) { field.setAttribute(a[0], a[1]); });
    x.type = 'button'; x.setAttribute('aria-label', W.close); x.innerHTML = svg('close', 20, 2.2); x.addEventListener('click', shut);
    top.innerHTML = svg('open', 20); top.appendChild(field); top.appendChild(x);
    say = el('p', 'sf-say'); say.setAttribute('role', 'status');
    list = el('div', 'sf-list'); last = el('a', 'sf-go'); last.innerHTML = svg('go', 18, 2.2); last.appendChild(el('span')); last.hidden = true;
    keys.setAttribute('aria-hidden', 'true');
    W.keys.split(/(Ctrl K|\u2191|\u2193|Enter|Esc)/).forEach(function (s, i) { if (s) keys.appendChild(i % 2 ? el('kbd', '', MAC && s === 'Ctrl K' ? '\u2318K' : s) : doc.createTextNode(s)); });
    [top, say, list, last, keys].forEach(function (n) { form.appendChild(n); });
    form.addEventListener('keydown', step); box.addEventListener('mousemove', point);
    form.addEventListener('submit', function (e) {
      e.preventDefault(); clearTimeout(timer); run();
      var q = field.value.trim(), t = q && target(q), first = rows()[0];
      if (t && t.sure && t.page && !last.hidden) last.click(); else if (first) first.focus(); else if (!last.hidden) last.focus();
    });
    field.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); shut(); } });
    field.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { failed = {}; run(); }, 140); });
    last.addEventListener('click', function () {
      if (NAME && /404\.html$/.test(last.href)) try { win.sessionStorage.setItem('lost', '/' + target(field.value.trim()).path); } catch (x) {   }
      if (last.href.split('#')[0] === win.location.href.split('#')[0]) shut();
    });
    box.addEventListener('click', function (e) { if (e.target === box) shut(); });
    box.addEventListener('close', closed);
    box.appendChild(form); doc.body.appendChild(box);
  }
  function open(from) {
    opener = from || null;
    if (!box || box.lang !== lang()) make();
    if (!box.open) { if (box.showModal) box.showModal(); else box.setAttribute('open', ''); }
    failed = {}; tall(); meant(); run(); field.focus(); if (field.value) field.select(); bring(lang());
  }
  var style = el('style'); style.textContent = CSS; doc.head.appendChild(style);
  if (win.visualViewport) { win.visualViewport.addEventListener('resize', tall); win.visualViewport.addEventListener('scroll', tall); }
  doc.querySelectorAll('[data-find]').forEach(function (b) { b.addEventListener('click', function () { open(b); }); });
  doc.addEventListener('keydown', shortcut);
  if (NAME || win.navigator.standalone === true || media('(display-mode: standalone)')) buttons();
  win.siteFind = open;
})();
