(function () {
  'use strict';
  var doc = document;
  if (!doc.querySelector || !doc.querySelector('[data-mx-tuner], .mx-game, [data-mx-heads], .mx-loud, [data-mx-zones]')) return;
  var LANG = doc.documentElement.lang;
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  var SEP = LANG === 'fa' || LANG === 'ar' ? '، ' : ', ';
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function on(el, type, fn, opts) { if (el) el.addEventListener(type, fn, opts || false); }
  function digits(n) {
    var s = String(n);
    return DIGITS[LANG] ? s.replace(/[0-9]/g, function (d) { return DIGITS[LANG].charAt(+d); }) : s;
  }
  function fill(tpl, vals) {
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return k in vals ? (typeof vals[k] === 'number' ? digits(vals[k]) : vals[k]) : m; });
  }
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var announcer = $('[data-announce]');
  var saying = 0;
  function announce(text) {
    if (!announcer || !text) return;
    clearTimeout(saying);
    announcer.textContent = '';
    saying = setTimeout(function () { announcer.textContent = text; }, 150);
  }
  function sentence(text) { return /[.:!?؟]$/.test(text) ? text : text + '.'; }
  function spoken(el) {
    var copy = el.cloneNode(true);
    $all('button, svg, [aria-hidden="true"], [hidden]', copy).forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); });
    $all('h1, h2, h3, h4, p, li, .badge', copy).forEach(function (h) {
      h.appendChild(doc.createTextNode(/[.:!?؟]\s*$/.test(h.textContent) ? ' ' : '. '));
    });
    return sentence(copy.textContent.replace(/\s+/g, ' ').trim());
  }
  function celebrate(el) {
    try { doc.dispatchEvent(new CustomEvent('tz:burst', { detail: el })); } catch (e) {   }
  }
  function setSwitch(b, lit) {
    b.setAttribute('aria-checked', lit ? 'true' : 'false');
    var st = $('.mx-state', b);
    if (st) st.textContent = st.getAttribute(lit ? 'data-on' : 'data-off');
  }
  (function () {
    var tuner = $('[data-mx-tuner]');
    var range = tuner && $('.mx-range', tuner);
    if (!range) return;
    var STOPS = JSON.parse(tuner.getAttribute('data-stops'));
    var tpl = range.getAttribute('data-template');
    var marker = $('[data-mx-marker]', tuner);
    var stops = $all('.mx-stops li', tuner);
    var said = $all('[data-mx-say]', tuner);
    var wait = 0;
    var places = STOPS.map(function (v) { return v.at; });
    function render(k, quiet) {
      var v = STOPS[k];
      $all('[data-mx-v]', tuner).forEach(function (b) { b.textContent = v[b.getAttribute('data-mx-v')]; });
      stops.forEach(function (li, i) { li.classList.toggle('is-current', i === k); });
      range.setAttribute('aria-valuetext', fill(tpl, { t: v.t }));
      clearTimeout(wait);
      if (quiet) return;
      wait = setTimeout(function () { announce(said.map(spoken).join(' ')); }, 450);
    }
    var slide = window.slides.go(range, function (place) { if (marker) marker.style.left = (100 * window.slides.between(places, place)).toFixed(2) + '%'; }, render);
    var boxes = $all('.mx-readouts li', tuner), wide = 0;
    function numbers(v) { $all('[data-mx-v]', tuner).forEach(function (b) { b.textContent = v[b.getAttribute('data-mx-v')]; }); }
    function room() {
      var most = boxes.map(function (li) { li.style.minHeight = ''; return 0; });
      STOPS.forEach(function (v) { numbers(v); boxes.forEach(function (li, i) { most[i] = Math.max(most[i], Math.ceil(li.getBoundingClientRect().height)); }); });
      boxes.forEach(function (li, i) { li.style.minHeight = most[i] + 'px'; });
      numbers(STOPS[slide.stop()]);
      wide = tuner.offsetWidth;
    }
    room();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(room);
    on(window, 'resize', function () { if (tuner.offsetWidth !== wide) room(); });
  })();
  function bring(el, by, calm) {
    try { doc.dispatchEvent(new CustomEvent('tz:show', { detail: { el: el, by: by, calm: calm } })); } catch (e) {   }
  }
  (function () {
    var game = $('.mx-game');
    var sw = game && $('[data-mx-gradient]', game);
    if (!sw) return;
    var narrowBtn = $('[data-mx-narrow]', game);
    var bands = $all('.mx-band', game);
    var status = $('[data-mx-status]', game);
    var lines = $all('[data-when]', status);
    var after = $('[data-when="after"]', status);
    var lit = false, band = 0, narrow = false;
    function say(which) {
      var shown = null;
      if (which === 'after') after.textContent = fill(after.getAttribute('data-template'), { n: band });
      lines.forEach(function (l) { l.hidden = l.getAttribute('data-when') !== which; if (!l.hidden) shown = l; });
      return shown.textContent;
    }
    function render() {
      game.setAttribute('data-gradient', lit ? 'on' : 'off');
      game.setAttribute('data-band', String(band));
      game.setAttribute('data-w', narrow ? 'narrow' : 'wide');
      setSwitch(sw, lit);
      narrowBtn.setAttribute('aria-disabled', lit ? 'false' : 'true');
      narrowBtn.setAttribute('aria-pressed', narrow ? 'true' : 'false');
      bands.forEach(function (b) {
        b.setAttribute('aria-pressed', +b.getAttribute('data-band') === band ? 'true' : 'false');
        $('.mx-band-name', b).textContent = b.getAttribute(narrow ? 'data-narrow' : 'data-wide');
      });
    }
    on(sw, 'click', function () {
      lit = !lit;
      band = 0;
      render();
      announce(say(lit ? 'on' : 'off'));
      bring(status, sw);
    });
    bands.forEach(function (b) {
      on(b, 'click', function () {
        if (!lit) return;
        band = +b.getAttribute('data-band');
        render();
        announce(say('after'));
      });
    });
    $all('.mx-nums span', game).forEach(function (s, k) { on(s, 'click', function () { if (bands[k]) bands[k].click(); }); });
    on(narrowBtn, 'click', function () {
      if (narrowBtn.getAttribute('aria-disabled') === 'true') return;
      narrow = !narrow;
      render();
      if (band) announce(say('after'));
    });
    render();
    say('off');
  })();
  (function () {
    var list = $('[data-mx-heads]');
    if (!list) return;
    var answer = list.getAttribute('data-answer');
    var picks = $all('.mx-pick', list);
    var box = list.parentNode;
    var feedback = $('[data-mx-after]', box);
    var verdict = $('.verdict', feedback);
    picks.forEach(function (b) {
      on(b, 'click', function () {
        var right = b.getAttribute('data-choice') === answer;
        picks.forEach(function (o) {
          var isAnswer = o.getAttribute('data-choice') === answer;
          if (o === b) o.setAttribute('data-state', right ? 'right' : 'wrong');
          else if (isAnswer && !right) o.setAttribute('data-state', 'answer');
          else o.removeAttribute('data-state');
          $('.mx-reveal', o).hidden = false;
        });
        list.classList.add('is-answered');
        verdict.textContent = feedback.getAttribute(right ? 'data-right' : 'data-wrong');
        feedback.setAttribute('data-result', right ? 'right' : 'wrong');
        feedback.classList.add('is-shown');
        announce(spoken(feedback));
        if (right) celebrate(b);
        bring(feedback, b, true);
      });
    });
    $all('.mx-head-pic', list).forEach(function (pic) {
      on(pic, 'click', function () {
        var b = $('.mx-pick', pic.parentNode);
        if (b) { b.click(); try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
      });
    });
  })();
  (function () {
    var box = $('.mx-loud');
    var sw = box && $('[data-mx-knock]', box);
    if (!sw) return;
    on(sw, 'click', function () {
      var lit = sw.getAttribute('aria-checked') !== 'true';
      setSwitch(sw, lit);
      box.setAttribute('data-gradient', lit ? 'on' : 'off');
    });
  })();
  (function () {
    var grid = $('[data-mx-zones]');
    if (!grid) return;
    var picks = $all('.mx-item', grid);
    var list = $('[data-mx-verdicts]', grid);
    var answers = $all('.mx-verdict', list);
    var again = $('[data-mx-again]', grid);
    var door = $('.mz-door', grid);
    var tokens = {};
    $all('.mz-token', grid).forEach(function (t) { tokens[t.getAttribute('data-item')] = t; });
    function at(attr) { var xy = grid.getAttribute(attr).split(' '); return 'translate(' + xy[0] + 'px, ' + xy[1] + 'px)'; }
    var DOOR = at('data-door'), THROUGH = at('data-through');
    var timers = [], pending = null;
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function finish() {
      timers.forEach(clearTimeout);
      timers = [];
      if (pending) { var f = pending; pending = null; f(); }
    }
    function jump(t, where) {
      t.style.transition = 'none';
      t.style.transform = where;
      t.getBoundingClientRect();
      t.style.transition = '';
    }
    function home(t) { return t.style.getPropertyValue('--home'); }
    function end(t) { return t.style.getPropertyValue('--end'); }
    var pressed = null;
    function under(b) {
      pressed = b;
      if (list.parentNode === b.parentNode) b.parentNode.removeChild(list);
      var last = b, n;
      while ((n = last.nextElementSibling) && Math.abs(n.offsetTop - b.offsetTop) < 8) last = n;
      b.parentNode.insertBefore(list, last.nextSibling);
    }
    on(window, 'resize', function () { if (pressed) under(pressed); });
    function pick(b) {
      finish();
      var id = b.getAttribute('data-item');
      var t = tokens[id];
      var inside = b.getAttribute('data-pass') === 'in';
      var li = answers.filter(function (a) { return a.getAttribute('data-item') === id; })[0];
      answers.forEach(function (a) { a.classList.toggle('is-current', a === li); });
      list.classList.add('is-shown');
      list.setAttribute('data-result', inside ? 'in' : 'out');
      under(b);
      b.setAttribute('data-state', inside ? 'in' : 'out');
      $('[data-mx-state]', b).textContent = SEP + $('.mx-badge', li).textContent;
      again.hidden = false;
      announce(spoken(li));
      bring(list, b);
      if (!t) return;
      function done() {
        t.style.transform = inside ? end(t) : home(t);
        t.setAttribute('data-state', inside ? 'in' : 'out');
        if (door) door.classList.remove('is-open');
      }
      t.removeAttribute('data-state');
      if (reduce.matches) { jump(t, inside ? end(t) : home(t)); done(); return; }
      pending = done;
      later(function () { t.style.transform = DOOR; }, 30);
      if (inside) {
        later(function () { if (door) door.classList.add('is-open'); }, 620);
        later(function () { t.style.transform = THROUGH; }, 900);
        later(function () { pending = null; done(); }, 1350);
      } else {
        later(function () { t.setAttribute('data-state', 'out'); }, 650);
        later(function () { pending = null; done(); }, 1250);
      }
    }
    picks.forEach(function (b) { on(b, 'click', function () { pick(b); }); });
    on(again, 'click', function () {
      timers.forEach(clearTimeout);
      timers = [];
      pending = null;
      Object.keys(tokens).forEach(function (k) {
        var t = tokens[k];
        t.removeAttribute('data-state');
        if (reduce.matches) jump(t, home(t)); else t.style.transform = home(t);
      });
      if (door) door.classList.remove('is-open');
      picks.forEach(function (b) { b.removeAttribute('data-state'); $('[data-mx-state]', b).textContent = ''; });
      answers.forEach(function (a) { a.classList.remove('is-current'); });
      list.classList.remove('is-shown');
      list.removeAttribute('data-result');
      again.hidden = true;
      try { picks[0].focus({ preventScroll: true }); } catch (e) { picks[0].focus(); }
      announce(spoken(doc.getElementById('safety-zones-intro')));
    });
  })();
})();
