(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  if (!doc.querySelectorAll || !window.addEventListener) return;
  var hosts = Array.prototype.slice.call(doc.querySelectorAll('[data-story]'));
  if (!hosts.length) return;
  var REST = 2500;
  var STILL = 8;
  var SLIP = 12;
  var GRACE = 250;
  var open = null;
  var timer = null;
  var anchor = null;
  var hold = null;
  var swallow = false;
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function cards(host) { return host.querySelectorAll('.story-card'); }
  function cardOf(host) {
    var list = cards(host);
    if (list.length < 2) return list[0] || null;
    var lang = root.getAttribute('data-nf') || root.lang;
    for (var i = 0; i < list.length; i++) if (list[i].getAttribute('lang') === lang) return list[i];
    return list[0];
  }
  function pick(card) {
    var n = card.querySelectorAll('p').length;
    var k = n > 1 ? parseInt(root.getAttribute('data-pick' + n), 10) : 0;
    return k >= 0 && k < n ? k : 0;
  }
  function prepare(host) {
    each(cards(host), function (card) {
      var k = pick(card);
      each(card.querySelectorAll('p'), function (p, i) { p.hidden = i !== k; });
    });
    var pic = host.querySelector('[data-story-pic]');
    var card = cardOf(host);
    if (!pic || !card) return;
    var p = card.querySelectorAll('p')[pick(card)];
    if (p) pic.setAttribute('aria-describedby', p.id);
    if (card.getAttribute('data-label')) pic.setAttribute('aria-label', card.getAttribute('data-label'));
  }
  function wait() { clearTimeout(timer); timer = null; }
  function close() {
    wait();
    if (!open) return;
    open.card.classList.remove('is-open');
    open = null;
  }
  function show(host, pinned) {
    wait();
    var card = cardOf(host);
    if (!card) return;
    if (open && open.card !== card) close();
    card.classList.add('is-open');
    open = { host: host, card: card, pinned: !!pinned };
  }
  function isOpen(host) { return !!open && open.host === host; }
  hosts.forEach(function (host) {
    var pic = host.querySelector('[data-story-pic]');
    if (!pic) return;
    prepare(host);
    pic.tabIndex = 0;
    function rest(ev) {
      if (ev.pointerType !== 'mouse' || isOpen(host)) return;
      if (anchor && Math.abs(ev.clientX - anchor.x) <= STILL && Math.abs(ev.clientY - anchor.y) <= STILL) return;
      anchor = { x: ev.clientX, y: ev.clientY };
      wait();
      timer = setTimeout(function () { show(host, false); }, REST);
    }
    pic.addEventListener('pointerenter', rest);
    pic.addEventListener('pointermove', function (ev) {
      if (ev.pointerType === 'mouse') { rest(ev); return; }
      if (hold && ev.pointerId === hold.id &&
          (Math.abs(ev.clientX - hold.x) > SLIP || Math.abs(ev.clientY - hold.y) > SLIP)) { hold = null; wait(); }
    });
    pic.addEventListener('pointerleave', function (ev) {
      if (ev.pointerType === 'mouse') { anchor = null; if (!isOpen(host)) wait(); }
    });
    host.addEventListener('pointerleave', function (ev) {
      if (ev.pointerType !== 'mouse' || !isOpen(host) || open.pinned) return;
      wait();
      timer = setTimeout(close, GRACE);
    });
    host.addEventListener('pointerenter', function (ev) {
      if (ev.pointerType === 'mouse' && isOpen(host)) wait();
    });
    pic.addEventListener('pointerdown', function (ev) {
      if (ev.pointerType === 'mouse' || isOpen(host)) return;
      hold = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
      wait();
      timer = setTimeout(function () { hold = null; show(host, true); swallow = true; }, REST);
    });
    each(['pointerup', 'pointercancel'], function (type) {
      pic.addEventListener(type, function (ev) {
        if (hold && ev.pointerId === hold.id) { hold = null; wait(); }
      });
    });
    pic.addEventListener('contextmenu', function (ev) {
      if (hold || isOpen(host)) ev.preventDefault();
    });
    pic.addEventListener('click', function () {
      if (swallow) { swallow = false; return; }
      if (isOpen(host)) close();
    });
    pic.addEventListener('focus', function () {
      var keyboard = true;
      try { keyboard = pic.matches(':focus-visible'); } catch (e) {   }
      if (!keyboard || isOpen(host)) return;
      wait();
      timer = setTimeout(function () { show(host, false); }, REST);
    });
    pic.addEventListener('blur', function () {
      if (isOpen(host) && !open.pinned) close();
      else if (!isOpen(host)) wait();
    });
    pic.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'Spacebar') return;
      ev.preventDefault();
      if (isOpen(host)) close();
      else show(host, false);
    });
  });
  doc.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Escape' || ev.key === 'Esc') && (open || timer)) close();
  });
  doc.addEventListener('pointerdown', function (ev) {
    swallow = false;
    if (open && !open.host.contains(ev.target)) close();
  }, true);
  if (window.MutationObserver && root.hasAttribute('data-nf')) {
    new MutationObserver(function () {
      close();
      hosts.forEach(prepare);
    }).observe(root, { attributes: true, attributeFilter: ['data-nf'] });
  }
})();
