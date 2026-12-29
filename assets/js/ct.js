(function () {
  'use strict';
  var doc = document, game = doc.querySelector ? doc.querySelector('[data-cg]') : null;
  if (!game) return;
  var here = (doc.currentScript && doc.currentScript.src) || '';
  function bring() {
    var s = doc.createElement('script');
    s.src = here.replace(/ct\.js(\?.*)?$/, 'ct-game.js');
    s.onerror = function () { game.parentNode.classList.add('is-bare'); };
    doc.head.appendChild(s);
  }
  if (!window.IntersectionObserver) { bring(); return; }
  var eye = new IntersectionObserver(function (list) {
    if (list.some(function (e) { return e.isIntersecting; })) { eye.disconnect(); bring(); }
  }, { rootMargin: '1200px 0px' });
  eye.observe(game);
})();
