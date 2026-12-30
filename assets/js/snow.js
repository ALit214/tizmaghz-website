(function () {
  'use strict';
  var doc = document, win = window, root = doc.documentElement, body = doc.body, TAU = Math.PI * 2, OWN = (doc.currentScript || {}).src || '', born = Date.now();
  var WORDS = {"en":{"label":"For the holiday","snow_stop":"Stop the snow","snow_start":"Start the snow","stopped":"The snow is stopped.","keep":"Keep it stopped:","visit":"Only this visit","season":"Until the season ends","note":"Remembered only in this browser, without cookies.","refused":"This browser lets no site remember a choice, so the snow will be back on your next visit.","greeting":"A greeting from the cells","cells":"The five cells","cell":"Celebrate, cell {n} of 5","celebrate":"The cells celebrate.","close":"Close","fire_start":"Start the fireworks","fire_back":"Back to the page","fire_said":"The cells celebrate with fireworks, in peace and quiet.","day":"New Year’s Day, {date}","coming":"The New Year is coming!","here":"Happy New Year!","wish":"From all of us cells who live here, from the bottom of our nuclei: a healthy, happy and curious {year} to you and your loved ones.","date":"January 1, {year}"},"fa":{"label":"به‌مناسبت این روزها","snow_stop":"توقف برف","snow_start":"بارش برف","stopped":"برف بند آمد.","keep":"تا کی نبارد؟","visit":"فقط در این بازدید","season":"تا پایان روزهای برفی","note":"فقط در همین مرورگر به خاطر سپرده می‌شود، بدون کوکی.","refused":"این مرورگر اجازه نمی‌دهد هیچ سایتی انتخابی را به خاطر بسپارد؛ برای همین، برف در بازدید بعدی‌تان دوباره می‌بارد.","greeting":"پیام تبریک سلول‌ها","cells":"پنج سلول","cell":"جشن بگیرید، سلول {n} از ۵","celebrate":"سلول‌ها جشن می‌گیرند.","close":"بستن","fire_start":"شروع آتش‌بازی","fire_back":"بازگشت به صفحه","fire_said":"سلول‌ها با آتش‌بازی در سکوت و آرامش جشن می‌گیرند.","day":"{date}، برابر با ۱ ژانویهٔ {year}، آغاز سال نوی میلادی","coming":"سال نوی میلادی در راه است!","here":"سال نوی میلادی مبارک!","wish":"همهٔ ما سلول‌ها، ساکنان اینجا، از ته هسته‌هایمان آرزو می‌کنیم سال {year} برای شما و عزیزانتان سرشار از سلامتی، شادی و کنجکاوی باشد.","date":"{pd} دی {py}"},"ar":{"label":"بمناسبة هذه الأيام","snow_stop":"إيقاف الثلج","snow_start":"تشغيل الثلج","stopped":"توقّف الثلج.","keep":"يبقى متوقّفًا:","visit":"في هذه الزيارة فقط","season":"حتى نهاية أيام الثلج","note":"يُحفظ في هذا المتصفّح وحده، من دون ملفات تعريف الارتباط.","refused":"لا يسمح هذا المتصفّح لأي موقع بحفظ اختيار، لذا سيعود الثلج في زيارتك القادمة.","greeting":"تهنئة من الخلايا","cells":"الخلايا الخمس","cell":"احتفال مع الخليّة {n} من ٥","celebrate":"الخلايا تحتفل.","close":"إغلاق","fire_start":"إطلاق الألعاب النارية","fire_back":"العودة إلى الصفحة","fire_said":"الخلايا تحتفل بالألعاب النارية في صمت وهدوء.","day":"رأس السنة الميلادية، {date}","coming":"العام الجديد على الأبواب!","here":"عام جديد سعيد!","wish":"منّا جميعًا، نحن الخلايا الساكنة هنا، ومن أعماق أنويتنا: نتمنّى لك ولأحبّتك في {year} عامًا مفعمًا بالصحة والفرح وحبّ الاستطلاع.","date":"١ يناير {year}"}}, CSS = ".sn-sky { --sn-edge: rgba(92, 84, 150, 0.85); --sn-heart: rgba(92, 84, 150, 0.5); --sn-arm: rgba(96, 88, 168, 0.95); position: fixed; inset: 0; z-index: 35; overflow: hidden; pointer-events: none; contain: strict; } .sn-sky i { position: absolute; left: 0; top: 0; display: block; border-radius: 50%; opacity: 0; will-change: transform, opacity; } .sn-dot, .sn-white { border: 1.1px solid var(--sn-edge); background: #FFFFFF; } .sn-white { background: radial-gradient(circle at 39% 40%, var(--sn-heart) 0 18%, transparent 21%), #FFFFFF; } .sn-star6 svg { display: block; width: 100%; height: 100%; fill: none; stroke: var(--sn-arm); stroke-width: 1.2; stroke-linecap: round; } .sn-star6 path { vector-effect: non-scaling-stroke; } @media (prefers-color-scheme: dark) { :root:not([data-theme=\"light\"]) .sn-sky { --sn-edge: rgba(196, 190, 236, 0.9); --sn-heart: rgba(150, 140, 205, 0.8); --sn-arm: rgba(255, 255, 255, 0.95); } } :root[data-theme=\"dark\"] .sn-sky { --sn-edge: rgba(196, 190, 236, 0.9); --sn-heart: rgba(150, 140, 205, 0.8); --sn-arm: rgba(255, 255, 255, 0.95); } .sn-ledge, .sn-cap { position: absolute; pointer-events: none; } .sn-cap { width: 0; height: 0; } :where(.sn-host) { position: relative; } .sn-ledge { left: 0; bottom: 0; width: 100%; height: 9px; } .sn-drift { left: 0; top: -18px; width: 100%; height: 14px; } .sn-fine { top: -13px; } :focus-visible > .sn-drift { visibility: hidden; } .sn-below { top: -9px; bottom: auto; } .mt-foot { position: relative; } @media (max-width: 940px) { .bk.is-done .bk-top:not(.is-stuck) > .sn-ledge { visibility: hidden; } } .sn-shelf { position: relative; height: 0; } .sn-logo { position: relative; display: block; flex: none; width: 38px; height: 38px; margin-inline-end: 5px; } :root[data-season] .sn-logo img { margin: 0; } .sn-hat, .sn-sym { position: absolute; line-height: 0; pointer-events: none; } .sn-hat { top: -10px; inset-inline-start: -5px; width: 23.4px; height: 21.6px; } .sn-sym { bottom: 1px; inset-inline-end: -5px; width: 14px; height: 18px; } .sn-logo .sn-hat img, .sn-logo .sn-sym img { position: absolute; max-width: none; margin: 0; border: 0; border-radius: 0; } .sn-logo .sn-hat img { left: -3.2px; top: -2.9px; width: 29.2px; height: 27.5px; filter: drop-shadow(0 0.6px 0.7px rgba(10, 6, 30, 0.45)); } .sn-logo .sn-sym img { left: -2.5px; top: -2.5px; width: 19px; height: 23px; } :root[dir=\"rtl\"] .sn-hat img { transform: scaleX(-1); left: auto; right: -3.2px; } .sn-corner { position: fixed; z-index: 36; display: flex; gap: 6px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); inset-inline-end: max(12px, env(safe-area-inset-right, 0px)); } .sn-btn { position: relative; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border-radius: 50%; border: 1.5px solid var(--ink); background: var(--paper); color: var(--ink); cursor: pointer; box-shadow: 0 2px 10px rgba(10, 7, 26, 0.28); } .sn-btn::after { content: ''; position: absolute; inset: -5px -3px; } .sn-btn:hover { background: var(--bg); } .sn-btn svg { display: block; } .sn-twinkle svg { animation: sn-twinkle 1.6s ease-in-out 1; } @keyframes sn-twinkle { 0% { transform: scale(0.55) rotate(-24deg); opacity: 0.25; } 40% { transform: scale(1.28) rotate(8deg); opacity: 1; } 70% { transform: scale(0.94); } 100% { transform: none; } } .sn-boxes { position: absolute; bottom: calc(100% + 12px); inset-inline-end: 0; display: grid; width: min(324px, 100vw - 24px); pointer-events: none; } .sn-box { grid-area: 1 / 1; display: flex; flex-direction: column; visibility: hidden; transition-property: none; max-height: calc(100vh - 76px); overflow: auto; padding: 14px 16px 12px; border: 1px solid var(--rule); border-radius: var(--round-s, 16px); background: var(--paper); color: var(--ink); box-shadow: 0 10px 30px rgba(10, 7, 26, 0.3); font-size: 15.5px; line-height: 1.5; } .sn-box.is-open { visibility: visible; pointer-events: auto; } .sn-box p { margin: 0; } .sn-cells { display: flex; gap: 3px; margin: 0 0 6px -3px; } :root[dir=\"rtl\"] .sn-cells { margin: 0 -3px 6px 0; } .sn-cell { display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%; background: transparent; } button.sn-cell { cursor: pointer; } .sn-cell i { display: block; width: 18px; height: 18px; border-radius: 50%; transition: transform 0.15s; background: radial-gradient(circle at 34% 34%, rgba(255, 255, 255, 0.85) 0 18%, rgba(255, 255, 255, 0) 30%), var(--tone); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.55); } button.sn-cell:hover i { transform: scale(1.14); } .sn-pale { --tone: #C9C4DA; } .sn-day { font-size: 13px; color: var(--muted); } .sn-box .sn-title { margin: 2px 0 4px; font-family: var(--font-h3); font-weight: var(--w-h3); font-size: var(--size-h3-l, 24px); line-height: 1.25; text-wrap: balance; } .sn-foot { margin-top: auto; padding-top: 10px; } .sn-pill { min-height: 32px; margin-inline-end: 6px; padding: 2px 12px; border-radius: 999px; border: 1.5px solid var(--ink); background: transparent; color: var(--ink); font-size: 13.5px; font-weight: 600; cursor: pointer; } .sn-pill + .sn-pill { margin-top: 6px; } .sn-pill:hover { background: var(--tint); } .sn-box .sn-note { margin-top: 8px; font-size: 13px; line-height: 1.4; color: var(--muted); } :root[dir=\"rtl\"] .sn-box { font-size: 15.5px; line-height: 1.75; } :root[dir=\"rtl\"] .sn-box .sn-title { line-height: 1.5; } :root[dir=\"rtl\"] .sn-box .sn-note { line-height: 1.6; } :root[data-season] { scroll-padding-bottom: 60px; } @media (prefers-reduced-motion: reduce) { .sn-twinkle svg { animation: none; } .sn-cell i { transition: none; } } @media print { .sn-sky, .sn-ledge, .sn-cap, .sn-hat, .sn-sym, .sn-corner { display: none !important; } }", PICS = {"santa":"data:image/webp;base64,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","tree":"data:image/webp;base64,UklGRjIKAABXRUJQVlA4WAoAAAAQAAAAQgAAUAAAQUxQSAYEAAARoMb8/yFJ+v7yr/RMZm3bts62bdu2fes927Zt27fmoEfb2UnPpavzr39+3xe9Xd1VdX4VEROA/23KnwHkT6ANJGkGt0yEJAxIP49Kz5PEiJfCQMtpAGASIgBwCPn9abOfeKIjJAmCscde/2aGjiR3hiAZm6wgqdRAd4SHZApwSobKgBcghaQawUSlOj4MkxgYjCepDPpCEuNhBzrS8hZ4SRHBTXR0fO2ISiTVYH8q6fgRJDEiqcVU0vEemMRgaGuB8nl4kpDUeb9RSVKzgwBJhOANWpJU5p9/qw8kEVWz6QpI5ZLuSRCkvqJyo8qa8RAkYUqmGB2vgJcAg3NpGeI4QGJncDTDKl8b3wUSN0H/ac9n/CJ0yv3hxQ0egIXUIvSfHgCJHXqe+mC2mPUXdwcg8RKckyWpLKpMX3btQEjMzrXWKkOqkjvBxGyQMrQyvWsPEYmZPPZZK7UYHT8AAImRYK/33lzO0Mr0/FcXbwKJj8EhLF3pfz8iRoKKZ2ldKKW9visAQYzaLaazocgg+94ecRIAw79ZTw1H0n9oPCQmgk6bDbjS5lmqktXDYWKzhe83rH3elqD86Iwtx3aExCNlcB2/qGapyvrvs8wOgcQCuGAFy6tccnS7OAjGX3OR0pZF79pvECCIg7xNkjlbmjL/5BHzt4NEB0Hbw3aYtvVsSy2FSpLvVkCiA7Dlww9/nKGytMC56id6xUHQ6YtvlnyTLouSv1VCEAcATwd5ljO/nroDKjwTlQC9LvwiQ7LZlqL84mVyhSByQZ83SFKpK1wpVJKO809bcKJENe2p52/ZZzGVJSupJNWSN7aFRAEBgCkNVGopwR852halHleF6FOoaqKynL9k668aNHnbjjCRCTb5hlQtB9evfxlxFIMrsw2/tlpbFjJT/eAmuw73ohGB2WGzU6oDlldtdUvrqtbPukAiEKDt8DsWO5ZRN5Jj0LLhSEkhQsEm89dakhpCi1ALXPVLP67aAxKFwQXLHz3oO2epQeBUXaAsVNKnc6q0Tc3HIRqg+yb7nbGSVJINLKy2pJIt13zls9BumL9ld0gEBmcxnWXesumB65+0/nsPXND2FgbMNTyLyjueywVkenGTXbUFpHxAn6HSdnLX7lNHA+jSB2jT9glafnDSIWPaAv3bDhiZQveB03pGs9H+M3e64I67brnlsW8bcnkWrV+54oPZV157/FQAEEQpmLDwpTzLqAz50wNDIzuOhc73fT9vAw0ZWJv3fUuyaeuIIBi6/60frVKWveXlKzpBELEAgDfmoBvvffrV57+ot60tzTbncrWfvXHf3NnnbN0FgEHk4nmC4u369+zecVCfoX2qUFRSgniKeJ5njBGEFON5nmcE8ZeQ+DcdVlA4IAYGAABwHgCdASpDAFEAPj0ci0QiIaETy21kIAPEsQBpjBSW/tZ9okWjrsnNeKB0uvMB+wH7M+8B6LfQA/ZbrCvQA8s39vfgk/a/9xvajzQD+gdUDwR72vjr2qzjP2V/Y8IPutya7oTj/9S+0D1a/ln+p4wPql5mnEDeAewB/K/7X6pv8P/xfuZ9ln5n/dP+p/kPgE/kn9K/2f9v/JH5kPYf6H368sZozDrNmsqGfcGDCyjXCKS9lT/fnTRChTTcz5wVcPiOnAGzGsxquTjxgSU14Vbhsh/C0UJ0rfYn95XcFZAp3m5rncDrMMvkbkksZOO+ewnN6pCFvr8a9tk8m4AA/v8NaI//JOT3/9Ux6/h42/HGC4tNC+qZexKAs9+/oP+eTo9G8IpL7C4u+EpvT72jPFZkGhf3/+8l5n6mSdjcMRThe+tf2GREcAvKpNq4V5ZWMtJUur/10+MJo/pSNd5EDR1EFAkRVOxV7LdaYO9mEi0JTovk7eTZQCrmTVGLHEEkqH35f/R4U82PxLg8nK/BYVo5sH7DGcwFlzgDeqdVb5BAj4//abHOolFoFpu37WAzG7B//1f3ms//8NJlK5guGdPbiuX+j6nltyza/hZ99LzvzxWqNq5+ACFOktTm8sp9dxkmR06i1/HdMgdrAQd3HAS8xuju0d/i1EU+LC2KqPvdwJRcwBa9sHsnX9r+wVTQ4QRr2VjXpdGlWxHrXGjje1he9B7Fic68pxO2D3xf27UG1Rby5XMsDgagig9X1dyaEPyVJiuS7rTvoPRNQCji1LQADTBvDg6VR77dGaeAFdlkB8qbGtOsGu/uWEwe5+QzZI0zY4VLzeT5/PkXT7aA5XEQZ1ZHd9xwiiRaOAU7DPhb1z/m/h5vYRi+/gxwRCdHdmmRagXwultJCmw7Dhgj8LH8HEomFRJ/O3f9fiCwxROvuZ/Rs6B2eaW2ur4w7ubY+C6R/vGGFXn523BZO0wsL691HiIo238w9JhD/wuL31C2TCAGftIHFphV6WIMcz6EI8oaqjh3TY77FbYcdOFm4NM5xpUFXhVXZGbGd7aT3/3ne3tscURVz6k8kv2IWgdD4D0SzR6vhq7VX/BjYXNOcUOvVf3DH7LSWq4HsPVFHP78bYlp/gnkBJIXjjvzu2/VEobwGj6GJCoIoPJOzP7mZ6RIerKW3+URvYtpEz5+dc73dh4vpXwg8Z8K2Nffc4mECh7a+YUL6Zb+WG3H1pUZk9OrZQuiwNW8N1moMtCPuyTdQ/k1PlIen7RJYOWH2r6pagOdFgiTxoqx0OwzD9bHIYRt8DG/iWz4qRM89pkfM0+KQJqLFz59KZmFJdHcpBfuOc932ADNrzk/vd7yesR+lMSrdvpomOhqCoyUXbTeStjjHIFnp8cJh0h4hN9OXthL44EtPuVkvHCaVwQGBQ6yTIDxOj0y1frPhPqu85OoWJmou7X8KP15KeHztgzQd7pK9/uZtygP798JawzjdnxPfRHG8hd3ZAtescerTHLfF3PLabIQ+Dj670Yam3o9/hDLiF/vJJ0QqsTfBE518+862+ZOFxy51eyUuz34F4lF4FNLFcRHUh6c7mcz1CPiv1680O+9BQXRGHccTsCuQbHTbWv6XebgILc2knRGTP/ddcxdMfrGFgaLL2REwM8F5xByTdyaGSWKpUq0/zryTJ4N/B5e7KNJ/EmSw0XmmiM/fGvtE5YXzKNXPJr72Sm3m7El7RM2msoaHHLPTxgO+BivJ/K3PW/RZXvB8ol+RIfEBqVDiNvCuouCCE4er86oY9RTE06v73tUkV+E5o7o8+qVj/tapIg0oOfIZbw26dKG5bdQZjzOkhZOtupUhotrTeR3go/apg7IP1jPiHUvIkY/UI8TYXtQ11Jb1tpBsUN72n49JoHz/LDq0QPy02s+ZxSsrnfmS7voMPcUvq3Apr6L8va7uZNP42MKwJ3A4UKQo7D8ypA3F9FeGfNy/6+jhabSYkHmCxXwjkv1b8gykSxq7U3LC//dQb+LGMSQUzgUe94v32teJL2bpIn8y8XQlG5e/6E+AAAAAAA=","winter":"data:image/webp;base64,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","snowman":"data:image/webp;base64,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"};
  var quiet = win.matchMedia('(prefers-reduced-motion: reduce)'), night = win.matchMedia('(prefers-color-scheme: dark)');
  if (!win.Set || !root.closest || doc.querySelector('.sn-corner')) return;
  function dayOf(now) {
    var m = now.getMonth(), d = now.getDate();
    if (!(m === 11 && d > 23) && !(m === 0 && d < 3)) return null;
    return { key: m * 100 + d, year: now.getFullYear() + (m === 11 ? 1 : 0), coming: m === 11, santa: m === 11 && d < 27 };
  }
  var day = dayOf(new Date());
  if (!day) return;
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function make(tag, cls, into, html) {
    var el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (html) el.innerHTML = html;
    if (into) into.appendChild(el);
    return el;
  }
  function decor(tag, cls, into) { var el = make(tag, cls, into); el.setAttribute('aria-hidden', 'true'); return el; }
  function dark() { var t = root.getAttribute('data-theme'); return t === 'dark' || (t !== 'light' && night.matches); }
  function words() { return WORDS[root.lang] || WORDS.en; }
  function digits(s, lang) {
    var zero = { fa: 0x6F0, ar: 0x660 }[lang];
    return zero ? String(s).replace(/\d/g, function (c) { return String.fromCharCode(zero + +c); }) : String(s);
  }
  function read(where) { try { return win[where].getItem('snow'); } catch (e) { return null; } }
  function save(where, v) { try { if (v === null) win[where].removeItem('snow'); else win[where].setItem('snow', v); return true; } catch (e) { return false; } }
  var tabs = null, CARRIED = 'snow-off';
  try { tabs = new win.BroadcastChannel('snow'); } catch (e) {   }
  function tell(what) { if (tabs) try { tabs.postMessage(what); } catch (e) {   } }
  function visitOff() { return read('sessionStorage') === 'off' || win.name === CARRIED; }
  function carry(stop, kept) { if (stop && !kept) win.name = CARRIED; else if (win.name === CARRIED) win.name = ''; }
  function pic(name) { return '<img src="' + PICS[name] + '" alt="" decoding="async" draggable="false">'; }
  make('style', '', doc.head).textContent = CSS;
  var plain = body.classList.contains('mt');
  var draft = doc.querySelector('[data-fd-draft]');
  var bar = doc.querySelector('.masthead, .nf-top, .bk-top'), logo = bar && bar.querySelector('.brand img');
  var sky = decor('div', 'sn-sky', body);
  var hat, sym, ledges = [], W = 0, H = 0, K = 1;
  if (logo) {
    var seat = make('span', 'sn-logo');
    logo.parentNode.insertBefore(seat, logo);
    seat.appendChild(logo);
    hat = decor('span', 'sn-hat', seat);
    sym = decor('span', 'sn-sym', seat);
  }
  if (bar) {
    var shelf = bar;
    if (bar.classList.contains('nf-top')) { shelf = decor('div', 'sn-shelf'); bar.parentNode.insertBefore(shelf, bar.nextSibling); }
    ledges.push({ el: decor('canvas', 'sn-ledge', shelf), snow: 0.3, drawn: -1, base: 8.5, seed: 2.3, line: function () { return bar.getBoundingClientRect().bottom - 2; } });
  }
  var strip = doc.querySelector('.site-footer > .spectrum, .mt-foot > .spectrum');
  if (strip) ledges.push({ el: decor('canvas', 'sn-ledge sn-below', strip.parentNode), snow: 0.3, drawn: -1, base: 12, seed: 4.1, line: function () { return strip.getBoundingClientRect().top; } });
  var pics = all('[data-story] .dish-art').map(function (svg) {
    return { svg: svg, el: decor('canvas', 'sn-cap', svg.closest('[data-story]')), snow: 0.3, drawn: -1, rim: 0.47 };
  });
  function ground(svg) { var v = svg.viewBox.baseVal; return v && all('rect[rx]', svg).filter(function (q) { return +q.getAttribute('width') === v.width; })[0]; }
  var BOXES = '.lx-room-pic, .lx-journey-pic, .lx-angles-pic, .lx-frame';
  var frames = all('main svg').filter(function (e) { return !e.closest(BOXES + ', [data-story]') && ground(e); }).concat(all(BOXES)).map(function (box, i) {
    var host = box.tagName === 'svg' ? box.parentNode : box;
    host.classList.add('sn-host');
    return { box: box, el: decor('canvas', 'sn-cap', host), snow: 0.3, drawn: -1, seed: i * 1.9 };
  });
  var LINES = '.entry, .roles, .background-list, .email-block, .door a, .start, .lx-room-part, .lx-principle, .lx-iran, .lx-role, .lx-way, .mx-hazard, .mx-collapse, .ux-list, .ux-habit, .xx-box, .nf-foot';
  var TOPS = '.activity, .lx-box, .lx-check';
  var lines = all(LINES).concat(all(TOPS)).map(function (row, i) {
    var set = row.closest('.lx-roles, .lx-ways, .lx-room-parts, .lx-checks'), host = set ? set.parentNode : row.matches(TOPS) ? row.parentNode : row, fine = row.classList.contains('nf-foot');
    host.classList.add('sn-host');
    return { row: row, host: host, el: decor('canvas', 'sn-cap sn-drift' + (fine ? ' sn-fine' : ''), host), snow: 0.3, drawn: -1, seed: fine ? 4 : i, fine: fine, at: '' };
  });
  var kept = [];
  function settle() {
    bar = draft.querySelector('.bk-top') || bar;
    kept.forEach(function (k) {
      var place = draft.querySelectorAll(k.sel)[k.i];
      if (!place) { if (k.el.parentNode) k.el.parentNode.removeChild(k.el); return; }
      if (k.el.parentNode === place) return;
      place.classList.add('sn-host');
      place.appendChild(k.el);
      if (k.cap) k.cap.row = k.cap.host = place;
    });
  }
  if (draft && bar) {
    var never = function () { return -1; };
    kept.push({ sel: '.bk-top', i: 0, el: ledges[0].el });
    ledges.push({ el: decor('canvas', 'sn-ledge'), snow: 0.3, drawn: -1, base: 8.5, seed: 2.3, of: ledges[0], line: never });
    kept.push({ sel: '.bk-top + .bk-ctl', i: 0, el: ledges[1].el });
    ['.bk-bar', '.bk-foot > .spectrum'].forEach(function (sel, k) {
      var first = null, i, cap;
      function top() { var s = draft.querySelector(sel); return s ? s.getBoundingClientRect().bottom - 8 : -1; }
      for (i = 0; i < 5; i++) {
        cap = { el: decor('canvas', 'sn-ledge sn-below'), snow: 0.3, drawn: -1, base: 12, seed: 4.1 + k * 3, of: first, piece: i, line: i ? never : top };
        first = first || cap;
        ledges.push(cap);
        kept.push({ sel: sel + ' > span', i: i, el: cap.el });
      }
    });
    pics.push({ svg: doc.querySelector('.bk-pic-view'), el: decor('canvas', 'sn-cap', doc.querySelector('.bk-pic')), snow: 0.3, drawn: -1, rim: 0.4833 });
    for (var part = 0; part < 5; part++) {
      lines.push({ row: null, host: null, el: decor('canvas', 'sn-cap sn-drift sn-fine'), snow: 0.3, drawn: -1, seed: 4 + part * 3, fine: true, at: '' });
      kept.push({ sel: '.bk-sec', i: part, el: lines[lines.length - 1].el, cap: lines[lines.length - 1] });
    }
    settle();
  }
  var strips = doc.querySelector('.strips'), piles = null;
  if (strips) { strips.parentNode.classList.add('sn-host'); piles = { el: decor('canvas', 'sn-cap sn-piles', strips.parentNode), snow: 0.3, drawn: -1 }; }
  var list = [], boxes = [], unread = true, at = { x: 0, y: 0, bar: 0 };
  var WHOLE = '.sn-logo, .sn-hat, .sn-sym, button, input, select, textarea, summary, .btn, .chip, .story-card, .names-box, .nl, main svg[class*="-art"]:not(.dish-art), main .cg-frame';
  var range = doc.createRange();
  function gather() {
    var met = new Set(), y = win.pageYOffset, walk = doc.createTreeWalker(body, 4, null), n;
    unread = false;
    list = [];
    function note(el, whole) {
      if (!el || met.has(el)) return;
      met.add(el);
      var r = el.getBoundingClientRect(), drawn = el.tagName === 'svg' || el.classList.contains('cg-frame');
      if (r.width) list.push({ el: el, whole: whole, bar: !!bar && bar.contains(el), still: !!el.closest('.sn-corner'), drawn: drawn, top: r.top + y, end: r.bottom + y, from: r.left, wide: r.width });
    }
    all(WHOLE).forEach(function (el) { note(el, true); });
    while ((n = walk.nextNode())) if (/\S/.test(n.nodeValue)) note(n.parentElement, false);
  }
  var soon = 0;
  new MutationObserver(function (news) {
    unread = true;
    if (draft && news.some(function (m) { return m.type === 'childList' && draft.contains(m.target); })) settle();
    if (!raf) { clearTimeout(soon); soon = win.setTimeout(caps, 120); }
  }).observe(body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-expanded'] });
  if (win.ResizeObserver) new ResizeObserver(function () { unread = true; }).observe(body);
  function seen(el) {
    if (el.checkVisibility) return el.checkVisibility({ visibilityProperty: true, opacityProperty: true });
    return getComputedStyle(el).visibility !== 'hidden';
  }
  function measure() {
    var y = win.pageYOffset;
    boxes = [];
    at = { x: win.pageXOffset, y: y, bar: bar ? bar.getBoundingClientRect().top : 0 };
    list.forEach(function (k) {
      var far = k.bar || k.still || k.drawn ? 0 : Math.max(k.top - y - H, y - k.end);
      if (far > 480) return;
      if (far > 60) { boxes.push({ x: k.from, y: k.top - y - 12, w: k.wide, h: k.end - k.top + 24, k: k }); return; }
      function add(r) { if (r.width > 3 && r.height > 3 && r.top < H + 480 && r.bottom > -480) boxes.push({ x: r.left, y: r.top, w: r.width, h: r.height, k: k }); }
      if (!seen(k.el)) return;
      if (k.whole) { add(k.el.getBoundingClientRect()); return; }
      for (var n = k.el.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && /\S/.test(n.nodeValue)) { range.selectNodeContents(n); Array.prototype.forEach.call(range.getClientRects(), add); }
    });
    pics.forEach(function (p) { var r = p.svg.getBoundingClientRect(); p.r = r.width * p.rim; p.x = r.left + r.width / 2; p.y = r.top + r.height / 2; });
  }
  var dx = 0, dy = 0, db = 0;
  function moved() {
    dx = at.x - win.pageXOffset; dy = at.y - win.pageYOffset;
    db = bar ? bar.getBoundingClientRect().top - at.bar : 0;
  }
  function clear(x, y, reach) {
    var m = 1;
    for (var i = 0; i < boxes.length && m > 0; i++) {
      var q = boxes[i], bx = q.k.still || q.k.bar ? q.x : q.x + dx, by = q.k.still ? q.y : q.y + (q.k.bar ? db : dy);
      var ex = Math.max(bx - x, 0, x - bx - q.w), ey = Math.max(by - y, 0, y - by - q.h);
      if (ex < 28 && ey < 28) m = Math.min(m, Math.max(0, (Math.sqrt(ex * ex + ey * ey) - reach) / 16));
    }
    return m;
  }
  var flakes = [], raf = 0, last = 0, since = 0, readAt = 0, off = false, pressed = false, resting = false, shown = 1;
  function wants() { return quiet.matches ? pressed : !off; }
  function fresh(f, top) {
    var cell = Math.random() < 0.3;
    f.r = cell ? 2.6 + Math.random() * 2.2 : 1.1 + Math.random() * 2.4;
    f.x = f.sx = Math.random() * W; f.y = top ? -8 - Math.random() * 50 : Math.random() * H;
    f.vy = (cell ? 15 : 19) + f.r * 7 + Math.random() * 8;
    f.amp = 6 + Math.random() * 14; f.ph = Math.random() * TAU; f.fr = 0.4 + Math.random() * 0.6; f.rot = Math.random() * TAU;
    f.rim = Math.random() < 0.5; f.edge = Math.random() < 0.18;
    f.star = !cell && f.r > 2.5;
    f.reach = f.star ? f.r * 1.5 + 1 : f.r + 1;
    f.el = f.el || make('i', '', sky);
    f.el.className = f.star ? 'sn-star6' : cell ? 'sn-white' : 'sn-dot';
    f.el.innerHTML = f.star ? '<svg viewBox="-6 -6 12 12"><path d="M0-5V5M-4.33-2.5L4.33 2.5M4.33-2.5L-4.33 2.5"/></svg>' : '';
    f.el.style.width = f.el.style.height = f.reach * 2 + 'px';
    f.a = -1;
    return f;
  }
  function size() {
    W = root.clientWidth; H = win.innerHeight; K = Math.min(win.devicePixelRatio || 1, 2);
    var n = !wants() ? 0 : W < 600 ? 18 : 44;
    while (flakes.length > n) flakes.pop().el.remove();
    while (flakes.length < n) flakes.push(fresh({}, false));
    pics.concat(frames, lines, piles || [], ledges).forEach(function (c) { c.drawn = -1; });
  }
  function step(dt) {
    var lows = ledges.map(function (l) { return l.line(); });
    flakes.forEach(function (f) {
      var y0 = f.y, landed = false;
      f.y += f.vy * dt; f.ph += f.fr * dt; f.rot += dt * 0.5; f.sx = f.x + Math.sin(f.ph) * f.amp;
      if (f.edge) ledges.forEach(function (l, i) { if (lows[i] > 0 && y0 < lows[i] && f.y >= lows[i]) { l.snow += 0.02; landed = true; } });
      if (!landed && f.rim) pics.forEach(function (p) {
        var ox = f.sx - p.x - dx, top = p.y + dy - Math.sqrt(Math.max(0, p.r * p.r - ox * ox));
        if (Math.abs(ox) < p.r * 0.8 && y0 < top && f.y >= top) { p.snow += 0.035; landed = true; }
      });
      if (landed || f.y > H + 10) fresh(f, true);
    });
    ledges.forEach(function (l) { l.snow = Math.min(1, l.snow + dt / 40); });
    pics.concat(frames, lines, piles || []).forEach(function (p) { p.snow = Math.min(1, p.snow + dt / 55); });
  }
  function draw() {
    flakes.forEach(function (f) {
      var a = Math.round(clear(f.sx, f.y, f.reach) * shown * 20) / 20;
      if (a !== f.a) f.el.style.opacity = f.a = a;
      if (a) f.el.style.transform = 'translate(' + (f.sx - f.reach).toFixed(1) + 'px,' + (f.y - f.reach).toFixed(1) + 'px)' + (f.star ? ' rotate(' + f.rot.toFixed(2) + 'rad)' : '');
    });
  }
  function bump(t, seed) { return 0.72 + 0.28 * Math.sin(t * 7.3 + seed) * Math.sin(t * 2.9 + seed * 1.7); }
  function brush(el, w, h) {
    var c = el.getContext('2d'), d = dark();
    el.width = Math.round(w * K); el.height = Math.round(h * K);
    c.setTransform(K, 0, 0, K, 0, 0);
    c.fillStyle = d ? 'rgba(255,255,255,.96)' : '#fff'; c.strokeStyle = d ? 'rgba(190,186,230,.55)' : 'rgba(92,84,150,.7)'; c.lineWidth = d ? 0.6 : 1;
    if (!d) { c.shadowColor = 'rgba(70,62,130,.38)'; c.shadowBlur = 4 * K; c.shadowOffsetY = K; }
    return c;
  }
  function caps() {
    ledges.concat(pics).forEach(function (cap) {
      var f = quiet.matches ? 1 : (cap.of || cap).snow, c, i;
      if (Math.abs(f - cap.drawn) < 0.02 && !(f === 1 && cap.drawn < 1)) return;
      cap.drawn = f;
      if (cap.line) {
        var w = cap.el.clientWidth, steps = Math.max(20, Math.round(w / 9));
        if (!w) { cap.drawn = -1; return; }
        c = brush(cap.el, w, 9);
        if (f < 0.02) return;
        var from = cap.piece === undefined ? 0 : (root.dir === 'rtl' ? 4 - cap.piece : cap.piece) * w;
        c.beginPath(); c.moveTo(-2, cap.base);
        for (i = 0; i <= steps; i++) { var x = i / steps * w; c.lineTo(x, 8.5 - 3 * f * bump((from + x) / 46, cap.seed)); }
        c.lineTo(w + 2, cap.base); c.closePath(); c.fill(); c.stroke();
        return;
      }
      var r = cap.svg.getBoundingClientRect(), host = cap.el.parentNode.getBoundingClientRect(), R = r.width * cap.rim, A = 1.02;
      if (r.width < 40) { cap.drawn = -1; return; }
      var T = Math.min(6, Math.max(3, R * 0.07)) * f, cw = r.width, ch = r.width / 2 - R * Math.cos(A) + 14, mid = cw / 2, top = r.width / 2 + 10;
      cap.el.style.cssText = 'left:' + (r.left - host.left) + 'px;top:' + (r.top - host.top - 10) + 'px;width:' + cw + 'px;height:' + ch + 'px';
      c = brush(cap.el, cw, ch);
      if (f < 0.02) return;
      c.beginPath();
      for (i = 0; i <= 40; i++) { var u = i / 40, a = -Math.PI / 2 - A + u * 2 * A, q = R + T * Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI)), 0.7) * bump(u * 6, 1); c.lineTo(mid + Math.cos(a) * q, top + Math.sin(a) * q); }
      c.arc(mid, top, R - 0.5, -Math.PI / 2 + A, -Math.PI / 2 - A, true); c.closePath(); c.fill(); c.stroke();
    });
    frames.forEach(function (cap) {
      var f = quiet.matches ? 1 : cap.snow;
      if (Math.abs(f - cap.drawn) < 0.02 && !(f === 1 && cap.drawn < 1)) return;
      var r = cap.box.getBoundingClientRect(), host = cap.el.parentNode.getBoundingClientRect();
      if (r.width < 40) { cap.drawn = -1; return; }
      cap.drawn = f;
      var R = round(cap.box, r.width), A = 0.9, T = Math.min(5, r.width * 0.014 + 1.6) * f, w = r.width, bend = R * A, len = 2 * bend + w - 2 * R, steps = Math.round(len / 4), i;
      cap.el.style.cssText = 'left:' + (r.left - host.left - 8) + 'px;top:' + (r.top - host.top - 10) + 'px;width:' + (w + 16) + 'px;height:' + (R + 14) + 'px';
      var c = brush(cap.el, w + 16, R + 14);
      if (f < 0.02) return;
      function at(s, out) {
        var a = s < bend ? -Math.PI / 2 - (bend - s) / R : s > len - bend ? -Math.PI / 2 + (s - len + bend) / R : -Math.PI / 2;
        var x = s < bend ? R : s > len - bend ? w - R : R + s - bend;
        c.lineTo(8 + x + Math.cos(a) * (R + out), 10 + R + Math.sin(a) * (R + out));
      }
      c.beginPath();
      for (i = 0; i <= steps; i++) { var s = i / steps * len, e = Math.min(1, s / 34, (len - s) / 34); at(s, T * Math.pow(e, 0.6) * bump(s / 46, 1 + cap.seed)); }
      for (i = steps; i >= 0; i--) at(i / steps * len, -0.5);
      c.closePath(); c.fill(); c.stroke();
    });
    drifts();
  }
  function chance(k) { var v = Math.sin(k * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function drift(x, w, seed, flat) {
    var n = Math.max(1, Math.round(w / 360)), cell = (w - 2 * flat) / n, j = Math.floor((x - flat) / cell), k = seed * 9 + j;
    if (j < 0 || j >= n) return 0;
    var long = cell * (0.4 + 0.36 * chance(k)), u = (x - flat - cell * j - (cell - long) * chance(k + 0.31)) / long;
    var v = Math.max(0, u < 0.62 ? u / 0.62 : (1 - u) / 0.38);
    return Math.pow(v * v * (3 - 2 * v), 0.8) * (0.66 + 0.34 * chance(k + 0.57)) * (0.88 + 0.12 * Math.sin(x / 15 + seed * 2.4)) * Math.min(1, long / 100);
  }
  function drifts() {
    lines.forEach(function (cap) {
      var r = cap.row.getBoundingClientRect(), w = r.width, f = quiet.matches ? 1 : cap.snow, o, to;
      if (cap.host !== cap.row) {
        o = cap.host.getBoundingClientRect();
        to = w ? 'left:' + (r.left - o.left - cap.host.clientLeft).toFixed(1) + 'px;top:' + (r.top - o.top - cap.host.clientTop - 12).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px' : 'display:none';
        if (to !== cap.at) cap.el.style.cssText = cap.at = to;
      }
      if (!w || (Math.abs(f - cap.drawn) < 0.07 && !(f === 1 && cap.drawn < 1) && Math.abs(w - cap.w) < 1)) return;
      if (wants() && (r.top > H + 480 || r.top < -480)) return;
      cap.drawn = f; cap.w = w;
      if (cap.flat === undefined) { cap.flat = parseFloat(getComputedStyle(cap.row).borderTopLeftRadius) || 0; cap.flat += cap.flat ? 4 : 0; }
      lay(brush(cap.el, w, 14), 0, w, cap.fine ? 11.9 : 12.4, (cap.fine ? (w < 600 ? 4.4 : 5) : w < 600 ? 7.5 : 9) * (0.35 + 0.65 * f), cap.seed, cap.flat, above(cap.row, r), cap.fine);
    });
    if (piles) scaffolds();
  }
  function above(row, r) {
    var out = [], walk = row.previousElementSibling && doc.createTreeWalker(row.previousElementSibling, 4, null), n;
    while (walk && (n = walk.nextNode())) if (/\S/.test(n.nodeValue)) {
      range.selectNodeContents(n);
      Array.prototype.forEach.call(range.getClientRects(), function (q) { if (q.width > 3 && q.bottom > r.top - 13) out.push([q.left - r.left - 6, q.right - r.left + 6, r.top - q.bottom - 1.5]); });
    }
    return out;
  }
  function scaffolds() {
    var r = strips.getBoundingClientRect(), h = strips.parentNode.getBoundingClientRect(), f = quiet.matches ? 1 : piles.snow, low = 0, c;
    if (!r.width || (Math.abs(f - piles.drawn) < 0.05 && !(f === 1 && piles.drawn < 1))) return;
    piles.drawn = f;
    var each = all('.strip', strips).map(function (e) { return e.getBoundingClientRect(); }).filter(function (q) { return q.width && q.right > r.left && q.left < r.right; });
    each.forEach(function (q) { low = Math.max(low, q.top - r.top); });
    piles.el.style.cssText = 'left:' + (r.left - h.left) + 'px;top:' + (r.top - h.top - 16) + 'px;width:' + r.width + 'px;height:' + (low + 20) + 'px';
    c = brush(piles.el, r.width, low + 20);
    each.forEach(function (q, i) {
      var from = null, end = q.right - q.height / 2 - 4, x;
      for (x = q.left + q.height / 2 + 4; x < end + 3; x += 3) {
        if (x < end && !each.some(function (o) { return o !== q && q.top > o.top - 10 && q.top < o.bottom && x > o.left - 4 && x < o.right + 4; })) { if (from === null) from = x; }
        else if (from !== null) {
          if (x - from > 80) lay(c, from - r.left, x - from, q.top - r.top + 16.4, (r.width < 600 ? 8 : 12) * (0.35 + 0.65 * f), 71 + i, 0, []);
          from = null;
        }
      }
    });
  }
  function lay(c, x0, w, y, T, seed, flat, low, fine) {
    var top = [], high = 0, x, h;
    for (x = 0; x < w + 3; x += 3) {
      h = x > w ? 0 : T * drift(x, w, seed, flat);
      if (h > 0.35) { top.push([x0 + x, y - h]); high = Math.max(high, h); }
      else if (top.length) {
        if (!low.some(function (q) { return q[0] < x && q[1] > top[0][0] - x0 && high > q[2]; })) heap(c, top, y, seed, fine);
        top = []; high = 0;
      }
    }
  }
  function heap(c, top, y, seed, fine) {
    var a = top[0][0] - 3, b = top[top.length - 1][0] + 3, shade = c.shadowColor, x;
    function along() { c.beginPath(); c.moveTo(a, y); top.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.lineTo(b, y); }
    along();
    if (!fine) for (x = b - 3; x > a; x -= 3) c.lineTo(x, y + Math.min(1, (x - a) / 24, (b - x) / 24) * (1 + 0.6 * Math.sin(x / 7 + seed)));
    c.closePath(); c.fill();
    c.shadowColor = 'transparent'; along(); c.stroke(); c.shadowColor = shade;
  }
  function round(box, w) {
    var r = box.tagName === 'svg' ? ground(box).getAttribute('rx') * w / box.viewBox.baseVal.width : parseFloat(getComputedStyle(box).borderTopLeftRadius);
    return Math.max(6, r || 0);
  }
  function frame(now) {
    raf = 0;
    if (!wants() || doc.hidden) return;
    raf = win.requestAnimationFrame(frame);
    if (W < 600 && now - last < 30) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now; since += dt; shown = Math.max(0, Math.min(1, shown + (resting ? -dt : dt) / 1.2));
    if (since > 1 && unread) { since = 0; gather(); }
    if (now - readAt > 330 || Math.abs(win.pageYOffset - at.y) > 300) { readAt = now; measure(); caps(); }
    moved(); step(dt); draw();
  }
  function sync() {
    if (unread) gather();
    size(); measure(); caps();
    if (wants() && !doc.hidden) { last = 0; if (!raf) raf = win.requestAnimationFrame(frame); }
    else { if (raf) win.cancelAnimationFrame(raf); raf = 0; }
  }
  var TONES = ['teal', 'coral', 'magenta', 'gold', 'violet'];
  var BARS = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M6 5h4.2v14H6zM13.8 5H18v14h-4.2z" fill="currentColor"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d="M8 5.2L19 12L8 18.8Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  var corner = make('aside', 'sn-corner'), snowBtn = make('button', 'sn-btn sn-snow', corner), starBtn, live, twins, ask, card, refused = false;
  snowBtn.type = 'button';
  if (!plain) {
    starBtn = make('button', 'sn-btn sn-star', corner, '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M12 1C12.9 7.2 16.8 11.1 23 12C16.8 12.9 12.9 16.8 12 23C11.1 16.8 7.2 12.9 1 12C7.2 11.1 11.1 7.2 12 1Z"/></svg>');
    starBtn.type = 'button'; starBtn.setAttribute('aria-expanded', 'false');
    twins = make('div', 'sn-boxes', corner);
    ask = make('div', 'sn-box sn-ask', twins); ask.setAttribute('role', 'group');
    card = make('div', 'sn-box sn-card', twins); card.setAttribute('role', 'dialog'); card.tabIndex = -1;
  }
  live = make('p', 'vh', corner); live.setAttribute('role', 'status');
  var main = doc.querySelector('main');
  main.parentNode.insertBefore(corner, main);
  function say(s) { live.textContent = ''; win.setTimeout(function () { live.textContent = s; }, 60); }
  function name(el, s) { el.setAttribute('aria-label', s); if (el.tagName === 'BUTTON') el.title = s; }
  function isOpen(b) { return !!b && b.classList.contains('is-open'); }
  function show(box) {
    [ask, card].forEach(function (b) { if (b) b.classList.toggle('is-open', b === box); });
    if (starBtn) starBtn.setAttribute('aria-expanded', String(box === card));
    readAt = 0;
    if (fire) fire.opened(box === card);
  }
  function cells(pale, w) {
    return '<div class="sn-cells"' + (pale || quiet.matches ? ' aria-hidden="true">' : ' role="group" aria-label="' + w.cells + '">') + TONES.map(function (t, i) {
      return pale || quiet.matches ? '<span class="sn-cell ' + (pale ? 'sn-pale' : 'tone-' + t) + '"><i></i></span>' :
        '<button type="button" class="sn-cell tone-' + t + '" aria-label="' + w.cell.replace('{n}', digits(i + 1, root.lang)) + '"><i></i></button>';
    }).join('') + '</div>';
  }
  function paint() {
    var w = words(), d = dark(), lang = root.lang;
    var year = digits(day.year, lang), date = w.date.replace('{year}', year);
    if (/\{py\}/.test(date)) {
      var p = {};
      new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', day: 'numeric' }).formatToParts(new Date(day.year, 0, 1, 12)).forEach(function (x) { p[x.type] = x.value; });
      date = date.replace('{py}', digits(parseInt(p.year || p.relatedYear, 10), lang)).replace('{pd}', digits(p.day, lang));
    }
    function fill(s) { return s.replace('{year}', year).replace('{date}', date); }
    name(corner, w.label);
    var kind = day.santa ? 'santa' : day.key === 1 && PICS.party ? 'party' : 'winter';
    if (hat && hat.kind !== kind && !(kind === 'winter' && day.key === 1 && awaited)) { hat.kind = kind; hat.innerHTML = pic(kind); sym.innerHTML = pic({ santa: 'tree', winter: 'snowman', party: 'balloons' }[kind]); sym.classList.toggle('is-tall', kind === 'party'); }
    name(snowBtn, wants() ? w.snow_stop : w.snow_start); snowBtn.innerHTML = wants() ? BARS : PLAY;
    if (plain) return;
    name(starBtn, w.greeting); name(card, w.greeting); name(ask, w.stopped);
    starBtn.querySelector('path').setAttribute('fill', d ? '#F2BE4E' : '#9A6A00');
    card.innerHTML = cells(false, w) + '<p class="sn-day">' + fill(w.day) + '</p><p class="sn-title">' + fill(day.coming ? w.coming : w.here) + '</p><p>' + fill(w.wish) +
      '</p><div class="sn-foot"><button type="button" class="sn-pill" data-do="close">' + w.close + '</button></div>';
    ask.innerHTML = cells(true, w) + '<p class="sn-title">' + w.stopped + '</p><p>' + (refused ? w.refused : w.keep) + '</p><div class="sn-foot">' +
      (refused ? '<button type="button" class="sn-pill" data-do="close">' + w.close + '</button>' :
        '<button type="button" class="sn-pill" data-do="visit">' + w.visit + '</button><button type="button" class="sn-pill" data-do="season">' + w.season + '</button><p class="sn-note">' + w.note + '</p>') + '</div>';
    if (fire) fire.dress();
  }
  function burst(el) {
    var r = el.getBoundingClientRect(), x = r.left + r.width / 2 + win.pageXOffset, y = r.top + r.height / 2 + win.pageYOffset;
    var top = Math.max(0, Math.round(y - 72)), layer = decor('div', 'burst', body);
    layer.style.top = top + 'px'; layer.style.height = Math.min(root.scrollHeight, Math.round(y + 72)) - top + 'px';
    for (var k = 0; k < 14; k++) {
      var c = make('span', 'burst-cell tone-' + TONES[k % 5], layer), s = 7 + (k * 7) % 6, a = k / 14 * TAU + (k % 2 ? 0.18 : -0.12), far = 30 + (k * 13) % 26, bx = Math.cos(a) * far, by = Math.sin(a) * far;
      c.style.width = c.style.height = s + 'px'; c.style.left = x - s / 2 + 'px'; c.style.top = y - top - s / 2 + 'px';
      if (c.animate) c.animate([{ transform: 'translate(0, 0) scale(0.3)', opacity: 1 }, { transform: 'translate(' + bx * 0.72 + 'px, ' + by * 0.72 + 'px) scale(1)', opacity: 1, offset: 0.55 },
        { transform: 'translate(' + bx + 'px, ' + by + 'px) scale(0.7)', opacity: 0 }], { duration: 600, delay: (k % 3) * 20, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'both' });
    }
    win.setTimeout(function () { layer.remove(); }, 760);
  }
  snowBtn.addEventListener('click', function () {
    var stopping = wants();
    pressed = !stopping; off = stopping;
    var kept = save('sessionStorage', stopping ? 'off' : 'on');
    carry(stopping, kept); tell(stopping ? 'off' : 'on');
    if (!stopping) save('localStorage', null);
    refused = stopping && !kept;
    anew(); show(null);
    if (stopping && ask && !quiet.matches) { show(ask); say(words().stopped + ' ' + (refused ? words().refused : words().keep)); }
    else if (stopping) say(words().stopped);
  });
  if (!plain) {
    starBtn.addEventListener('click', function () { var open = !isOpen(card); show(open ? card : null); if (open) card.focus(); });
    twins.addEventListener('click', function (ev) {
      var b = ev.target.closest('button');
      if (!b || (fire && fire.pressed(b))) return;
      var what = b.getAttribute('data-do');
      if (!what) { burst(b); say(words().celebrate); return; }
      if (what === 'season') save('localStorage', String(day.year));
      var back = isOpen(card) ? starBtn : snowBtn;
      show(null); back.focus();
    });
    doc.addEventListener('click', function (ev) { if (!corner.contains(ev.target)) show(null); });
    doc.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape' || !(isOpen(card) || isOpen(ask))) return;
      var back = isOpen(card) ? starBtn : snowBtn;
      ev.preventDefault(); show(null); back.focus();
    });
  }
  var fire = null, sent = false, awaited = day.key === 1 && !plain && !!root.animate && !!OWN;
  function turn() { var d = dayOf(new Date()); if (d && d.key !== day.key) { day = d; paint(); } }
  function fireworks() {
    var now = new Date(), due = day.key === 1 || (day.key === 1131 && now.getHours() * 60 + now.getMinutes() > 1429), s;
    if (!due || sent || plain || !root.animate || !OWN) return;
    sent = true; s = make('script', '', doc.head);
    s.onload = function () {
      awaited = false;
      if (win.cellsNight) fire = win.cellsNight({ pics: PICS, make: make, decor: decor, card: card, digits: digits, words: words, say: say, show: show, paint: paint, turn: turn, tell: tell, born: born,
        day: function () { return day; }, still: function () { return quiet.matches; }, off: function () { return off; }, open: function () { return isOpen(card); }, rest: function (is) { resting = is; } });
      paint();
    };
    s.onerror = function () { var was = awaited; sent = awaited = false; if (was) paint(); };
    s.src = OWN.replace('snow.js', 'fireworks.js');
  }
  if (read('localStorage') !== String(day.year)) save('localStorage', null);
  else off = true;
  if (visitOff()) off = true;
  paint();
  function anew() { paint(); sync(); if (fire) fire.watch(); }
  function follow(stop) {
    if (stop === off || quiet.matches) return;
    off = stop; pressed = false; show(null); anew();
  }
  if (tabs) tabs.onmessage = function (ev) {
    if (ev.data === '?') { if (visitOff()) tell('off'); return; }
    if (ev.data === 'fireworks') { if (fire) fire.seen(); else try { win.sessionStorage.setItem('fireworks', 'seen' + day.year); } catch (e) {   } return; }
    if (ev.data === 'off' || ev.data === 'on') { carry(ev.data === 'off', save('sessionStorage', ev.data)); follow(ev.data === 'off'); }
  };
  win.addEventListener('pageshow', function (ev) { if (ev.persisted) follow(visitOff() || read('localStorage') === String(day.year)); });
  if (tabs && !off && read('sessionStorage') === null) { tell('?'); win.setTimeout(sync, 90); }
  else sync();
  if (starBtn && !quiet.matches && read('sessionStorage') === null) {
    starBtn.classList.add('sn-twinkle');
    win.setTimeout(function () { starBtn.classList.remove('sn-twinkle'); }, 1700);
    save('sessionStorage', off ? 'off' : 'on');
  }
  var again = 0;
  function later() { clearTimeout(again); again = win.setTimeout(sync, 160); }
  win.addEventListener('resize', later);
  doc.addEventListener('visibilitychange', sync);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(later);
  [quiet, night].forEach(function (q) { if (q.addEventListener) q.addEventListener('change', function () { pressed = false; anew(); }); });
  new MutationObserver(anew).observe(root, { attributes: true, attributeFilter: ['lang', 'dir', 'data-theme'] });
  fireworks();
  win.setInterval(function () {
    if (dayOf(new Date())) { turn(); fireworks(); return; }
    off = true; pressed = false; if (raf) win.cancelAnimationFrame(raf);
    all('.sn-sky, .sn-ledge, .sn-shelf, .sn-cap, .sn-hat, .sn-sym, .sn-corner').forEach(function (el) { el.remove(); });
    all('.sn-host').forEach(function (el) { el.classList.remove('sn-host'); });
    root.removeAttribute('data-season');
  }, 60000);
})();
