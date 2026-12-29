(function () {
  'use strict';
  var doc = document;
  if (!doc.querySelector || !doc.querySelector('[data-xg]')) return;
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function on(el, type, fn) { if (el) el.addEventListener(type, fn, false); }
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var announcer = $('[data-announce]');
  var saying = 0;
  function announce(text) {
    if (!announcer || !text) return;
    clearTimeout(saying);
    announcer.textContent = '';
    saying = setTimeout(function () { announcer.textContent = text; }, 150);
  }
  function bring(el, by, calm) { try { doc.dispatchEvent(new CustomEvent('tz:show', { detail: { el: el, by: by, calm: calm } })); } catch (e) {   } }
  var s1 = $('[data-xg1]');
  if (s1) {
    var RIGHT = JSON.parse(s1.getAttribute('data-answers'));
    var PARTS = Object.keys(RIGHT);
    var box1 = $('[data-xg1-feedback]', s1);
    var verdict1 = $('[data-xg1-verdict]', s1);
    var picked = {};
    var clear1 = function () {
      s1.removeAttribute('data-done');
      box1.classList.remove('is-shown');
      $all('.xg-shade', s1).forEach(function (b) {
        b.removeAttribute('data-state');
        $('[data-xg-said]', b).textContent = '';
      });
    };
    var judge1 = function () {
      var all = true;
      PARTS.forEach(function (part) {
        var ok = picked[part] === RIGHT[part];
        var b = $('.xg-shade[data-part="' + part + '"][data-shade="' + picked[part] + '"]', s1);
        if (!ok) all = false;
        b.setAttribute('data-state', ok ? 'right' : 'wrong');
        $('[data-xg-said]', b).textContent = ', ' + s1.getAttribute(ok ? 'data-said-right' : 'data-said-wrong');
      });
      s1.setAttribute('data-done', all ? 'right' : 'wrong');
      verdict1.textContent = box1.getAttribute(all ? 'data-right' : 'data-wrong');
      box1.setAttribute('data-result', all ? 'right' : 'wrong');
      box1.classList.add('is-shown');
      announce(verdict1.textContent);
    };
    $all('.xg-shade', s1).forEach(function (b) {
      on(b, 'click', function () {
        var part = b.getAttribute('data-part');
        clear1();
        picked[part] = b.getAttribute('data-shade');
        $all('.xg-shade[data-part="' + part + '"]', s1).forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        s1.setAttribute('data-' + part, picked[part]);
        if (PARTS.every(function (k) { return picked[k]; })) { judge1(); bring(box1, b, true); }
      });
    });
    on($('[data-xg1-again]', s1), 'click', function () {
      picked = {};
      clear1();
      PARTS.forEach(function (part) { s1.removeAttribute('data-' + part); });
      $all('.xg-shade', s1).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      var first = $('.xg-shade', s1);
      if (first) first.focus();
    });
  }
  var s2 = $('[data-xg2]');
  if (s2) {
    var right2 = s2.getAttribute('data-right');
    var turn = $('[data-xg2-turn]', s2);
    var box2 = $('[data-xg2-feedback]', s2);
    var counts = $all('[data-xg-count]', s2);
    var answer = null;
    var shown = 0;
    counts.forEach(function (b) {
      on(b, 'click', function () {
        if (s2.getAttribute('data-view') === 'side') return;
        answer = b.getAttribute('data-xg-count');
        counts.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        turn.setAttribute('aria-disabled', 'false');
      });
    });
    on(turn, 'click', function () {
      if (turn.getAttribute('aria-disabled') === 'true') return;
      var side = s2.getAttribute('data-view') !== 'side';
      clearTimeout(shown);
      s2.setAttribute('data-view', side ? 'side' : 'front');
      turn.textContent = turn.getAttribute(side ? 'data-front' : 'data-side');
      bring($('svg', s2), turn);
      if (side) {
        var ok = answer === right2;
        counts.forEach(function (o) {
          o.setAttribute('aria-disabled', 'true');
          if (o.getAttribute('data-xg-count') === right2) o.setAttribute('data-state', ok ? 'right' : 'answer');
          else if (o.getAttribute('aria-pressed') === 'true') o.setAttribute('data-state', 'wrong');
        });
        $('.verdict', box2).textContent = box2.getAttribute(ok ? 'data-right' : 'data-wrong');
        box2.setAttribute('data-result', ok ? 'right' : 'wrong');
        shown = setTimeout(function () { box2.classList.add('is-shown'); announce(box2.textContent); bring(box2, turn); }, reduce.matches ? 0 : 1300);
      } else {
        answer = null;
        turn.setAttribute('aria-disabled', 'true');
        box2.classList.remove('is-shown');
        counts.forEach(function (o) { o.removeAttribute('aria-disabled'); o.removeAttribute('data-state'); o.setAttribute('aria-pressed', 'false'); });
      }
    });
  }
  var s3 = $('[data-xg3]');
  if (s3) {
    var range = $('input[type=range]', s3);
    var SPOTS = JSON.parse(s3.getAttribute('data-spots'));
    var F = 8, R = 18, X0 = 100, XD = 580, Y = 200;
    var rays = $all('.xg3-ray', s3);
    var ENDS = [[Y - F, Y - R], [Y + F, Y - R], [Y - F, Y + R], [Y + F, Y + R]];
    var lines = $all('[data-xg3-lines] [data-when]', s3);
    var draw = function (i) {
      var o = window.slides.between(SPOTS, i), k = (XD - X0) / (o - X0), full = i % 1 ? function (n) { return n.toFixed(1); } : Math.round;
      var outer = (R + F) * k - F, inner = (R - F) * k + F;
      $('.xg3-cell', s3).setAttribute('transform', 'translate(' + +(o - 360).toFixed(1) + ',0)');
      ENDS.forEach(function (e, n) {
        rays[n].setAttribute('d', 'M' + X0 + ',' + e[0] + ' L' + XD + ',' + (e[0] + (e[1] - e[0]) * k).toFixed(1));
      });
      var blur = $('.xg3-blur', s3), core = $('.xg3-core', s3);
      blur.setAttribute('y', (Y - outer).toFixed(1)); blur.setAttribute('height', (2 * outer).toFixed(1));
      core.setAttribute('y', (Y - inner).toFixed(1)); core.setAttribute('height', (2 * inner).toFixed(1));
      $('[data-xg3-size]', s3).style.width = Math.min(100, full(100 * outer / 160)) + '%';
      $('[data-xg3-sharp]', s3).style.width = full(100 * inner / outer) + '%';
    };
    var tell = function (i) {
      var when = i <= 1 ? 'tube' : (i >= 3 ? 'det' : 'mid');
      var now = '';
      lines.forEach(function (p) {
        var is = p.getAttribute('data-when') === when;
        p.classList.toggle('is-current', is);
        if (is) now = p.textContent;
      });
      range.setAttribute('aria-valuetext', now);
    };
    window.slides.go(range, draw, tell);
  }
})();
