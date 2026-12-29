(function () {
  var b = document.querySelector('[data-keep]'), at = document.currentScript && document.currentScript.src, busy, sw;
  if (!b) return;
  try { sw = window.caches && navigator.serviceWorker; } catch (x) {   }
  var text = b.querySelector('span'), why = b.nextElementSibling, line = text.textContent, note = why.textContent;
  function look() {
    if (!sw || !at) return;
    sw.getRegistration().then(function (r) {
      return r && r.active ? caches.match(new URL('../../kept.mark', at).href) : null;
    }).then(function (m) {
      if (m && !document.querySelector('link[rel="manifest"]')) {
        var l = document.createElement('link'); l.rel = 'manifest'; l.href = new URL('../app/' + document.documentElement.lang + '.webmanifest', at).href; document.head.appendChild(l);
      }
      text.textContent = m ? b.getAttribute('data-kept') : line; b.toggleAttribute('data-on', !!m); why.hidden = !!m;
    }, function () {});
  }
  function say(x) { why.textContent = x; why.hidden = false; }
  look();
  if (at && (b.hasAttribute('data-round') || navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches))) {
    var f = document.createElement('script'); f.src = new URL('find.js', at).href; document.head.appendChild(f);
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.keepIcon = e; });
  window.addEventListener('appinstalled', function () { window.keepIcon = null; });
  window.keepLook = look;
  document.addEventListener('visibilitychange', function () { if (!document.hidden) look(); });
  why.setAttribute('role', 'status');
  b.addEventListener('click', function () {
    if (window.keepSite) { window.keepSite(b); return; }
    if (busy) return;
    var s = busy = document.createElement('script'), t = setTimeout(none, 20000);
    function none() { clearTimeout(t); if (busy === s) { busy = null; s.remove(); say(b.getAttribute('data-nonet')); } }
    s.src = new URL('keep.js', at).href;
    s.onload = function () { clearTimeout(t); if (busy !== s) return; busy = null; why.textContent = note; if (window.keepSite) window.keepSite(b); else say(b.getAttribute('data-nonet')); };
    s.onerror = none;
    document.head.appendChild(s);
  });
})();
