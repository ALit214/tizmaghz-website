(function () {
  'use strict';
  var doc = document, win = window, nav = navigator, WORDS = {"en":{"line":"Keep this site on your device","line_kept":"This site is kept on your device","title":"This site without internet","what":"Keep the whole site on this device, and every page opens without internet, in all three languages: on a plane, in a hospital basement, or when the connection is cut.","cost":"It downloads about {down} MB, once, and takes about {room} MB of space.","fresh":"When the site changes, your copy is updated automatically on your next visit with internet, and only what has changed is downloaded. Links to other sites still need internet.","mac":"On a Mac, Safari clears a copy that has not been used for a week. Open the site once a week, or keep it in another browser, such as Edge, Chrome or Firefox.","private":"Only the site itself and the date of the copy are stored, on your device; nothing about you is sent. You can remove the copy here at any time. In a private window, the copy is gone once you close the window.","go":"Keep it","later":"Not now","part":"Part of the site is already here from an earlier try: {n} of {total} files.","moment":"One moment …","busy":"Saving: {n} of {total} files","busy_note":"Please leave this box open until it is done. On a slow connection this can take a few minutes. Your browser may ask whether the site is allowed to keep data on this device; if you allow it, the browser will not clear the copy by itself.","stop":"Stop","done":"The site is on your device.","done_note":"From now on it opens without internet too, at its usual address: {address}. With a bookmark, or an icon on your Home Screen, you will find it quickly when you need it.","icon":"Add an icon","close":"Close","kept":"The site is on your device.","kept_note":"Your copy shows the site as it was on {date}. It opens at the usual address, {address}, whenever the site does not answer.","remove":"Remove the copy","remove_ask":"Remove the copy from this device? The site will then open only with internet.","remove_yes":"Yes, remove it","remove_no":"No, keep it","removed":"The copy is gone from this device.","nonet":"The site is not answering right now. Please try again later.","broke":"The connection broke off. What has arrived stays. Once the connection is back, press “Try again”, and it goes on from there.","between":"The site is being updated right now. Please try again in ten minutes.","noroom":"There is not enough room on this device. The site needs about {room} MB: free some space, then try again.","wrong":"Something went wrong, and nothing was kept. Please try again. If it happens again, please email me.","again":"Try again","cannot":"The site cannot be kept from this window. That is so in some private windows, and in pages opened inside another app. Open {address} in your own browser, such as Edge, Chrome, Firefox or Safari, and try there.","nolock":"The site can be kept only from its secure address. Please open {address} and try there.","off":"Keeping the site is not possible at the moment. Please try again another day.","ios":"On an iPhone or iPad, first add the site to the Home Screen. Safari clears a copy that has not been used for a week; one kept through the icon on the Home Screen stays.","ios_1":"In Safari, tap the Share button, a square with an arrow pointing up. If you do not see it, tap the button with three dots first.","ios_2":"Scroll down and tap “Add to Home Screen”.","ios_3":"Leave “Open as Web App” on, if it is there, and tap “Add”.","ios_4":"Open the site from its new icon, go to the foot of the page and tap “{line}” there."},"fa":{"line":"ذخیرهٔ سایت روی دستگاه شما","line_kept":"سایت روی دستگاه شما ذخیره شده است","title":"این سایت بدون اینترنت","what":"کل سایت را روی این دستگاه ذخیره کنید تا تمام صفحاتش، به هر سه زبان، بدون اینترنت هم در دسترس باشند: در هواپیما، در زیرزمین بیمارستان، یا وقتی اینترنت قطع است.","cost":"یک بار حدود {down} مگابایت اینترنت مصرف می‌کند و حدود {room} مگابایت فضا اشغال می‌کند.","fresh":"هر زمان تغییری در سایت انجام گیرد، نسخهٔ شما در بازدید بعدی‌تان با اینترنت، به‌صورت خودکار به‌روزرسانی می‌شود و فقط بخش‌های تغییرکرده دانلود می‌شوند. باز کردن لینک سایت‌های دیگر همواره به اینترنت نیاز دارد.","mac":"در مک، سافاری نسخه‌ای را که یک هفته از آن استفاده نشود پاک می‌کند. هفته‌ای یک بار سایت را باز کنید، یا آن را در مرورگر دیگری، مانند اج، کروم یا فایرفاکس، ذخیره کنید.","private":"روی دستگاه شما، فقط خود سایت و تاریخ نسخه ذخیره می‌شود و هیچ چیزی دربارهٔ شما ارسال نمی‌شود. هر وقت بخواهید می‌توانید نسخه را از همین‌جا پاک کنید. در پنجرهٔ خصوصی، نسخه با بستن پنجره پاک می‌شود.","go":"ذخیره","later":"فعلاً نه","part":"بخشی از سایت از تلاش قبلی روی این دستگاه مانده است: {n} از {total} فایل.","moment":"یک لحظه …","busy":"در حال ذخیره: {n} از {total} فایل","busy_note":"لطفاً تا پایان کار این کادر را باز نگه دارید. با اینترنت کُند شاید چند دقیقه طول بکشد. ممکن است مرورگرتان بپرسد که آیا این سایت اجازه دارد داده‌ای را روی دستگاه شما نگه دارد یا خیر؛ اگر اجازه بدهید، مرورگر نسخه را خودسرانه پاک نمی‌کند.","stop":"توقف","done":"سایت روی دستگاه شما ذخیره شد.","done_note":"از این پس بدون اینترنت هم با همان نشانی همیشگی باز می‌شود: {address}. اگر آن را نشانک کنید یا آیکونش را به صفحهٔ اصلی تلفنتان بیفزایید، وقتِ نیاز زود پیدایش می‌کنید.","icon":"افزودن آیکون","close":"بستن","kept":"سایت روی دستگاه شماست.","kept_note":"نسخهٔ شما سایت را همان‌طور که در {date} بوده نشان می‌دهد. هر وقت سایت پاسخ ندهد، با همان نشانی همیشگی، {address}، باز می‌شود.","remove":"پاک کردن نسخه","remove_ask":"نسخه از این دستگاه پاک شود؟ پس از آن، سایت فقط با اینترنت باز می‌شود.","remove_yes":"بله، پاک شود","remove_no":"نه، بماند","removed":"نسخه از این دستگاه پاک شد.","nonet":"سایت اکنون پاسخ نمی‌دهد. لطفاً بعداً دوباره امتحان کنید.","broke":"ارتباط قطع شد. آنچه تاکنون دریافت شده باقی می‌ماند. پس از برقراری ارتباط، «تلاش دوباره» را بزنید تا ذخیره از همان‌جا ادامه یابد.","between":"سایت اکنون در حال به‌روزرسانی است. لطفاً ده دقیقهٔ دیگر دوباره امتحان کنید.","noroom":"روی این دستگاه فضای کافی وجود ندارد. سایت حدود {room} مگابایت فضای ذخیره‌سازی لازم دارد: کمی فضا خالی کنید و دوباره امتحان کنید.","wrong":"مشکلی پیش آمد و چیزی ذخیره نشد. لطفاً دوباره امتحان کنید. در صورت تکرار این خطا، لطفاً به من ایمیل بزنید.","again":"تلاش دوباره","cannot":"از این پنجره نمی‌شود سایت را ذخیره کرد. برخی پنجره‌های خصوصی و صفحه‌هایی که درون یک برنامهٔ دیگر باز می‌شوند این‌گونه‌اند. {address} را در مرورگر خودتان، مانند اج، کروم، فایرفاکس یا سافاری، باز کنید و آنجا امتحان کنید.","nolock":"ذخیرهٔ سایت فقط از نشانی امن آن ممکن است. لطفاً {address} را باز کنید و آنجا امتحان کنید.","off":"فعلاً نمی‌شود سایت را ذخیره کرد. لطفاً روز دیگری امتحان کنید.","ios":"در آیفون و آیپد، ابتدا باید سایت را به صفحهٔ اصلی دستگاه اضافه کنید. سافاری نسخه‌ای را که یک هفته از آن استفاده نشود پاک می‌کند؛ اما نسخه‌ای که از طریق آیکون روی صفحهٔ اصلی ذخیره شده باشد باقی می‌ماند.","ios_1":"در سافاری، دکمهٔ هم‌رسانی (Share) را بزنید: مربعی با پیکانی رو به بالا. اگر آن را نمی‌بینید، اول دکمهٔ سه‌نقطه را بزنید.","ios_2":"پایین‌تر بروید و «افزودن به صفحهٔ اصلی» (Add to Home Screen) را انتخاب کنید.","ios_3":"اگر گزینهٔ «باز شدن به‌شکل برنامه» (Open as Web App) را می‌بینید، مطمئن شوید که روشن است و «افزودن» (Add) را بزنید.","ios_4":"سایت را از طریق آیکون جدید باز کنید، به پایین صفحه بروید و آنجا «{line}» را بزنید."},"ar":{"line":"حفظ الموقع على جهازك","line_kept":"الموقع محفوظ على جهازك","title":"تصفّح الموقع من دون إنترنت","what":"بعد حفظ الموقع كلّه على هذا الجهاز تُفتح صفحاته جميعها، باللغات الثلاث، من دون إنترنت: في الطائرة، أو في قبو المستشفى، أو عند انقطاع الاتصال.","cost":"يُنزَّل نحو {down} ميغابايت مرةً واحدة، ويشغل ذلك نحو {room} ميغابايت من مساحة الجهاز.","fresh":"عندما يتغيّر الموقع، تُحدَّث نسختك تلقائيًا في زيارتك التالية مع توفّر الإنترنت، ولا يُنزَّل إلا ما تغيّر. أما الروابط إلى المواقع الأخرى فتظلّ بحاجة إلى الإنترنت.","mac":"على أجهزة ماك يحذف متصفّح سفاري النسخة التي لم تُستخدم أسبوعًا. لذا يُفضَّل فتح الموقع مرةً كل أسبوع، أو حفظه في متصفّح آخر، مثل إيدج أو كروم أو فايرفوكس.","private":"لا يُحفظ على جهازك سوى الموقع وتاريخ النسخة، ولا يُرسَل شيء عنك. ويمكن حذف النسخة من هنا في أي وقت. أما في النافذة الخاصة فتُحذف النسخة عند إغلاق النافذة.","go":"حفظ","later":"ليس الآن","part":"جزء من الموقع محفوظ هنا من محاولة سابقة (الملفات: {n} من {total}).","moment":"لحظة …","busy":"جارٍ حفظ الملفات: {n} من {total}","busy_note":"يُرجى إبقاء هذا المربّع مفتوحًا حتى يكتمل الحفظ. قد يستغرق ذلك بضع دقائق مع الاتصال البطيء. وقد يسأل المتصفّح إن كان يُسمح للموقع بالاحتفاظ ببيانات على هذا الجهاز؛ وعند السماح لن يحذف المتصفّح النسخة من تلقاء نفسه.","stop":"إيقاف","done":"حُفظ الموقع على جهازك.","done_note":"من الآن فصاعدًا يُفتح الموقع من دون إنترنت أيضًا، بعنوانه المعتاد: {address}. وبإشارة مرجعية، أو بأيقونة على الشاشة الرئيسية، يسهل الوصول إليه عند الحاجة.","icon":"إضافة أيقونة","close":"إغلاق","kept":"الموقع محفوظ على جهازك.","kept_note":"تعرض نسختك الموقع كما كان في {date}، وتُفتح بالعنوان المعتاد، {address}، كلّما لم يستجب الموقع.","remove":"حذف النسخة","remove_ask":"هل تُحذف النسخة من هذا الجهاز؟ بعد ذلك لن يُفتح الموقع إلا مع توفّر الإنترنت.","remove_yes":"نعم، تُحذف","remove_no":"لا، تبقى","removed":"حُذفت النسخة من هذا الجهاز.","nonet":"الموقع لا يستجيب الآن. يُرجى إعادة المحاولة لاحقًا.","broke":"انقطع الاتصال. يبقى ما وصل حتى الآن، وبعد عودة الاتصال تُكمل «إعادة المحاولة» الحفظ من حيث توقّف.","between":"يجري تحديث الموقع الآن. يُرجى إعادة المحاولة بعد عشر دقائق.","noroom":"لا توجد مساحة كافية على هذا الجهاز. يحتاج الموقع إلى نحو {room} ميغابايت. يُرجى إخلاء بعض المساحة، ثم إعادة المحاولة.","wrong":"حدث خطأ ولم يُحفظ شيء. يُرجى إعادة المحاولة. وإن تكرّر ذلك، فأرجو مراسلتي بالبريد الإلكتروني.","again":"إعادة المحاولة","cannot":"لا يمكن حفظ الموقع من هذه النافذة. يحدث ذلك في بعض النوافذ الخاصة، وفي الصفحات المفتوحة داخل تطبيق آخر. يمكن ذلك بعد فتح {address} في المتصفّح نفسه، مثل إيدج أو كروم أو فايرفوكس أو سفاري.","nolock":"لا يمكن حفظ الموقع إلا من عنوانه الآمن. يُرجى فتح {address} والمحاولة هناك.","off":"لا يمكن حفظ الموقع في الوقت الحالي. يُرجى المحاولة في يوم آخر.","ios":"على آيفون وآيباد يُضاف الموقع أولًا إلى الشاشة الرئيسية. فمتصفّح سفاري يحذف النسخة التي لم تُستخدم أسبوعًا، أما النسخة المحفوظة من خلال أيقونة الشاشة الرئيسية فتبقى.","ios_1":"في سفاري، النقر على زر المشاركة، وهو مربّع يخرج منه سهم إلى الأعلى. وإن لم يظهر، فعلى زر النقاط الثلاث أولًا.","ios_2":"التمرير إلى الأسفل، ثم النقر على «إضافة إلى الشاشة الرئيسية».","ios_3":"إبقاء «فتح كتطبيق ويب» مفعّلًا إن ظهر، ثم النقر على «إضافة».","ios_4":"فتح الموقع من أيقونته الجديدة، ثم النقر على «{line}» في أسفل الصفحة هناك."}};
  var HERE = new URL('../../', doc.currentScript.src).href, lang = doc.documentElement.lang, W = WORDS[lang] || WORDS.en;
  var ADDRESS = 'www.tizmaghz.com', box, opener, stop, again, asked, tries = 0, face = 0;
  function digits(x) { x = String(x); return lang === 'en' ? x : x.replace(/\d/g, function (d) { return (lang === 'fa' ? '۰۱۲۳۴۵۶۷۸۹' : '٠١٢٣٤٥٦٧٨٩')[d]; }); }
  function day(iso) {
    var p = iso.split('-').map(Number), how = { en: 'en-US', fa: 'fa-IR-u-ca-persian-nu-arabext', ar: 'ar-EG-u-ca-gregory-nu-arab' }[lang];
    try { return new Intl.DateTimeFormat(how, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(p[0], p[1] - 1, p[2])); } catch (x) { return iso; }
  }
  function el(tag, cls, text) { var n = doc.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function say(key, fill) {
    var p = el('p');
    W[key].split(/(\{\w+\}|\([A-Za-z ]+\))/).forEach(function (bit) {
      var m = /^\{(\w+)\}$/.exec(bit);
      if (bit[0] === '(') { p.appendChild(el('span', 'keep-name', bit)).dir = 'ltr'; return; }
      if (!m) { p.appendChild(doc.createTextNode(bit)); return; }
      var b = el(m[1] === 'address' ? 'bdi' : 'span', m[1] === 'address' ? 'keep-address' : '', m[1] === 'address' ? 'https://' + ADDRESS : m[1] === 'line' ? W.line : digits(fill[m[1]]));
      p.appendChild(b);
    });
    return p;
  }
  function button(key, solid, act) { var b = el('button', 'btn btn-small ' + (solid ? 'btn-solid' : 'btn-line'), W[key]); b.type = 'button'; b.addEventListener('click', act); return b; }
  function row() { var d = el('div', 'keep-row'); for (var i = 0; i < arguments.length; i++) if (arguments[i]) d.appendChild(arguments[i]); return d; }
  function show(title, parts, focus) {
    var t = box.querySelector('.keep-title'), body = box.querySelector('.keep-body');
    t.textContent = W[title]; body.textContent = '';
    parts.forEach(function (p) { if (p) body.appendChild(p); });
    var f = focus || t; f.focus({ preventScroll: true });
  }
  function shut() { if (stop) stop(); if (box.close) box.close(); else box.removeAttribute('open'); }
  function make() {
    box = el('dialog', 'keep'); box.setAttribute('aria-labelledby', 'keep-title'); box.lang = lang; box.dir = doc.documentElement.dir;
    var inner = el('div', 'keep-in'), t = el('h2', 'keep-title'); t.id = 'keep-title'; t.tabIndex = -1;
    var x = el('button', 'keep-x'); x.type = 'button'; x.setAttribute('aria-label', W.close);
    x.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
    x.addEventListener('click', shut);
    inner.appendChild(t); inner.appendChild(x); inner.appendChild(el('div', 'keep-body')); box.appendChild(inner);
    box.addEventListener('click', function (e) { if (e.target === box && !stop) shut(); });
    box.addEventListener('close', function () { if (stop) stop(); if (opener) opener.focus(); });
    doc.body.appendChild(box);
  }
  function apple() { return /iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1); }
  function mac() { return /Macintosh/.test(nav.userAgent) && /Version\/[\d.]+ Safari\//.test(nav.userAgent) && !fromIcon(); }
  function fromIcon() { return nav.standalone === true || win.matchMedia('(display-mode: standalone)').matches; }
  function able() { try { return !!(win.isSecureContext && nav.serviceWorker && win.caches) && !/; wv\)/.test(nav.userAgent); } catch (x) { return false; } }
  async function mine() { var r = await nav.serviceWorker.getRegistration(HERE); return r && r.scope === HERE && r.active ? r : null; }
  async function names() { return (await caches.keys()).filter(function (n) { return n.indexOf('kept-') === 0; }); }
  function marked(n) { return caches.match(HERE + 'kept.mark', { cacheName: n }); }
  async function copy() {
    var best = null, m;
    if (!await mine()) return null;
    for (var n of await names()) { m = await marked(n); if (m) { m = await m.json(); if (!best || m.turn > best.turn) best = m; } }
    return best;
  }
  function hex(b) { return Array.from(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
  async function print(b) { return hex(await crypto.subtle.digest('SHA-256', b)); }
  function trouble(name) { var e = new Error(name); e.keep = name; return e; }
  async function get(url, signal) {
    var ctl = new AbortController(), t, parts = [], halt = function () { ctl.abort(); }, alive = function () { clearTimeout(t); t = setTimeout(halt, 25000); };
    if (signal) { if (signal.aborted) halt(); signal.addEventListener('abort', halt); }
    alive();
    try {
      var a = await fetch(url, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: ctl.signal }), rd = a.body.getReader(), x;
      while (!(x = await rd.read()).done) { parts.push(x.value); alive(); }
      return { status: a.status, ok: a.ok, type: a.headers.get('Content-Type'), bytes: await new Blob(parts).arrayBuffer() };
    } finally { clearTimeout(t); if (signal) signal.removeEventListener('abort', halt); }
  }
  async function list() {
    var a, l;
    try { a = await get(HERE + 'kept.json'); } catch (x) { throw trouble('nonet'); }
    if (!a.ok) throw trouble('nonet');
    try { l = JSON.parse(new TextDecoder().decode(a.bytes)); } catch (x) { throw trouble('nonet'); }
    if (l.off) throw trouble('off');
    l.text = a.bytes; l.print = (await print(a.bytes)).slice(0, 16);
    return l;
  }
  async function bring(path, want, signal) {
    var a;
    for (var go = 0; ; go++) {
      try { a = await get(HERE + path, signal); if (a.status >= 500) throw 0; break; }
      catch (x) { if (signal.aborted) throw trouble('stopped'); if (go > 1) throw trouble('broke'); await new Promise(function (f) { setTimeout(f, 700 * (go + 1)); }); }
    }
    if (!a.ok || await print(a.bytes) !== want) throw trouble('between');
    return new Response(a.bytes, { headers: { 'Content-Type': a.type || 'application/octet-stream', 'Content-Length': String(a.bytes.byteLength) } });
  }
  function tell(w, what, ms) {
    return new Promise(function (f) { var c = new MessageChannel(), t = setTimeout(f, ms); c.port1.onmessage = function (e) { clearTimeout(t); f(e.data); }; w.postMessage(what, [c.port2]); });
  }
  async function program(l) {
    var r, w;
    try { r = await (asked = nav.serviceWorker.register(HERE + 'sw.js', { scope: HERE, updateViaCache: 'none' })); }
    catch (x) {
      var s = x.name === 'SecurityError' ? await get(HERE + 'sw.js').catch(function () { return {}; }) : {};
      throw s.ok && /javascript/.test(s.type) ? x : trouble('broke');
    }
    w = r.active || r.installing || r.waiting;
    if (w.state !== 'activated') await new Promise(function (f, no) {
      w.addEventListener('statechange', function () { if (w.state === 'activated') f(); else if (w.state === 'redundant') no(trouble('between')); });
    });
    if (await tell(w, 'again', 8000) !== 'kept-' + l.print) throw trouble('between');
  }
  async function undo(p, my) {
    var r = await p;
    if (my !== tries) return;
    for (var n of await names()) if (await marked(n)) return;
    await r.unregister();
  }
  async function allowed() {
    for (var go = 0; ; go++) {
      try { await (await nav.serviceWorker.register(HERE + 'sw.js', { scope: HERE + 'kept.try/', updateViaCache: 'none' })).unregister(); return; }
      catch (x) {
        var s = await get(HERE + 'sw.js').catch(function () { return {}; });
        if (!s.ok || !/javascript/.test(s.type)) throw trouble('broke');
        if (go) throw trouble('cannot');
      }
    }
  }
  async function keep(l, step, signal) {
    var name = 'kept-' + l.print, c, done = 0, todo = l.files.slice(), failed = null;
    try {
      await nav.serviceWorker.getRegistration(HERE); c = await caches.open(name); await c.delete(HERE + 'kept.by');
      await c.put(HERE + 'kept.json', new Response(l.text, { headers: { 'Content-Type': 'application/json' } }));
    } catch (x) { throw /Quota/.test(x.name) ? x : trouble('cannot'); }
    if (!await mine()) await Promise.race([allowed(), new Promise(function (f, no) { setTimeout(function () { no(trouble('broke')); }, 30000); })]);
    if (signal.aborted) throw trouble('stopped');
    var s = nav.storage && nav.storage.estimate ? await nav.storage.estimate().catch(function () { return {}; }) : {};
    if (s.quota) {
      var need = 0;
      for (var want of l.files) if (!await c.match(HERE + want[0])) need += want[2];
      if (s.quota - s.usage < need * 1.2) throw trouble('noroom');
    }
    await Promise.all([0, 1, 2, 3].map(async function () {
      try {
        for (var f; !failed && (f = todo.shift());) {
          if (!await caches.has(name)) throw trouble('stopped');
          if (!await c.match(HERE + f[0])) await c.put(HERE + f[0], await bring(f[0], f[1], signal));
          step(++done, l.files.length);
        }
      } catch (x) { failed = failed || x; }
    }));
    if (failed) throw failed;
    if (signal.aborted || !await caches.has(name)) throw trouble('stopped');
    await c.delete(HERE + 'kept.tried');
    var turn = 1, m;
    for (var n of await names()) if (n !== name) { m = await marked(n); if (m) turn = Math.max(turn, (await m.json()).turn + 1); }
    var d = new Date(), iso = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
    await c.put(HERE + 'kept.mark', new Response(JSON.stringify({ version: l.version, day: iso, turn: turn }), { headers: { 'Content-Type': 'application/json' } }));
    var my = ++tries;
    try { await Promise.race([program(l), new Promise(function (f, no) {
      var t = setTimeout(function () { no(trouble('broke')); }, 40000);
      signal.addEventListener('abort', function () { clearTimeout(t); no(trouble('stopped')); });
    })]); } catch (x) {
      if (await caches.has(name)) await c.delete(HERE + 'kept.mark');
      undo(asked, my).catch(function () {});
      throw x;
    }
    for (n of await names()) if (n !== name) await caches.delete(n);
  }
  async function remove() {
    var r = await nav.serviceWorker.getRegistration(HERE);
    if (r && r.scope !== HERE) r = null;
    if (r && r.active) await tell(r.active, 'stop', 5000);
    for (var n of await names()) await caches.delete(n);
    if (r) await Promise.race([r.unregister(), new Promise(function (f) { setTimeout(f, 3000); })]);
  }
  function label(on) {
    doc.querySelectorAll('[data-keep]').forEach(function (b) { b.querySelector('span').textContent = on ? W.line_kept : W.line; b.toggleAttribute('data-on', on); });
    doc.querySelectorAll('.foot-keep-why').forEach(function (s) { s.hidden = on; });
  }
  function note(key, fill) { var p = say(key, fill); p.className = 'keep-small'; return p; }
  async function here(l) {
    var name = 'kept-' + l.print, all = await names(), runs = await mine();
    for (var n of all) if (n !== name && !(runs && await marked(n))) await caches.delete(n);
    if (all.indexOf(name) < 0) return 0;
    return (await (await caches.open(name)).keys()).filter(function (x) { return x.url.indexOf(HERE + 'kept.') !== 0; }).length;
  }
  async function offer() {
    show('title', [say('moment')]);
    var l, n, m, mine = ++face, gone = function () { return !box.open || mine !== face; };
    try {
      m = await copy(); if (gone()) return;
      if (m) { kept(m); return; }
      l = await list(); if (gone()) return;
      n = await here(l);
    } catch (x) { if (!gone()) fail(x); return; }
    if (gone()) return;
    show('title', [say('what'), say('cost', { down: l.down, room: l.room }), n ? note('part', { n: n, total: l.files.length }) : null, note('fresh'), mac() ? note('mac') : null, note('private'),
      row(button('go', true, function () { start(l); }), button('later', false, shut), n ? button('remove', false, async function () { await remove(); offer(); }) : null)]);
  }
  async function start(l) {
    face++;
    var ctl = new AbortController(), p = el('p', 'keep-count'), bar = el('progress'), live = el('p', 'vh'), told = 0;
    live.setAttribute('role', 'status'); bar.max = l.files.length; bar.value = 0; bar.setAttribute('aria-labelledby', 'keep-title');
    stop = function () { ctl.abort(); stop = null; };
    function step(n, total) {
      bar.value = n; p.textContent = W.busy.replace('{n}', digits(n)).replace('{total}', digits(total));
      if (n / total >= told) { live.textContent = p.textContent; told += 0.25; }
    }
    step(0, l.files.length);
    show('title', [p, bar, live, note('busy_note'), row(button('stop', false, function () { if (stop) stop(); }))]);
    if (nav.storage && nav.storage.persist) nav.storage.persist().catch(function () {});
    try {
      await keep(l, step, ctl.signal); stop = null; label(true);
      if (win.keepLook) win.keepLook(); show('done', [say('done_note'), row(icon(), button('close', true, shut))]);
    } catch (x) { stop = null; again = function () { start(l); }; fail(x, l); }
  }
  async function fail(x, l) {
    var k = x.keep || (/Quota/.test(x.name) ? 'noroom' : x.name === 'SecurityError' ? 'cannot' : 'wrong');
    if (k === 'stopped') { if (box.open) offer(); return; }
    if (k === 'wrong' || k === 'noroom' || k === 'cannot' || k === 'off') { try { if (!await copy()) for (var n of await names()) await caches.delete(n); } catch (y) {   } }
    if (k === 'cannot' && !win.isSecureContext) k = 'nolock';
    if (k === 'cannot' || k === 'nolock' || k === 'off') { show('title', [say(k), row(button('close', true, shut))]); return; }
    var p = say(k, { room: l ? l.room : 10 }); p.setAttribute('role', 'alert');
    var part = (k === 'nonet' || k === 'broke') && (await names().catch(function () { return []; })).length;
    show('title', [p, row(button('again', true, function () { if (l && k !== 'between' && k !== 'nonet') again(); else offer(); }), button('close', false, shut),
      part ? button('remove', false, async function () { try { await remove(); } catch (y) { return fail(y); } show('title', [say('removed'), row(button('close', true, shut))]); }) : null)]);
  }
  function icon() {
    if (!win.keepIcon) return null;
    var b = button('icon', false, function () { var e = win.keepIcon; win.keepIcon = null; b.remove(); e.prompt(); }); b.classList.add('keep-icon'); return b;
  }
  win.addEventListener('beforeinstallprompt', function () {
    var r = box && box.open && (box.querySelector('.keep-title').textContent === W.done || box.querySelector('.keep-title').textContent === W.kept) && box.querySelector('.keep-row');
    if (r && !r.querySelector('.keep-icon')) setTimeout(function () { var b = icon(); if (b) r.insertBefore(b, r.firstChild); }, 0);
  });
  function kept(m) { show('kept', [say('kept_note', { date: day(m.day) }), row(icon(), button('remove', false, function () { ask(m); }), button('close', true, shut))]); }
  function ask(m) {
    show('kept', [say('remove_ask'), row(button('remove_yes', true, async function () {
      try { await remove(); } catch (x) {   }
      if ((await names().catch(function () { return ['?']; })).length) { kept(m); return; }
      label(false); show('title', [say('removed'), row(button('close', true, shut))]);
    }), button('remove_no', false, function () { kept(m); }))]);
  }
  function steps() {
    var ol = el('ol', 'keep-steps');
    ['ios_1', 'ios_2', 'ios_3', 'ios_4'].forEach(function (k) { var li = el('li'); Array.from(say(k).childNodes).forEach(function (n) { li.appendChild(n); }); ol.appendChild(li); });
    show('title', [say('ios'), ol, row(button('close', true, shut))]);
  }
  async function open(from) {
    opener = from;
    if (!box) make();
    if (!box.open) { if (box.showModal) box.showModal(); else box.setAttribute('open', ''); }
    show('title', [say('moment')]);
    if (apple() && !fromIcon()) return steps();
    if (!able()) return fail(trouble('cannot'));
    await offer();
  }
  win.keepSite = open;
})();
