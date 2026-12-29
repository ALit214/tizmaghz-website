(function () {
  'use strict';
  var doc = document;
  if (!doc.querySelector || !doc.getElementById('journey')) return;
  var LANG = doc.documentElement.lang;
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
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
  var announcer = $('[data-announce]');
  var saying = 0;
  function announce(text) {
    if (!announcer || !text) return;
    clearTimeout(saying);
    announcer.textContent = '';
    saying = setTimeout(function () { announcer.textContent = text; }, 150);
  }
  function spoken(el) {
    var copy = el.cloneNode(true);
    $all('button, [aria-hidden="true"], [hidden]', copy).forEach(function (x) { x.parentNode.removeChild(x); });
    $all('h1, h2, h3, h4', copy).forEach(function (h) {
      h.appendChild(doc.createTextNode(/[.:!?؟]\s*$/.test(h.textContent) ? ' ' : '. '));
    });
    $all('p, li', copy).forEach(function (p) { p.appendChild(doc.createTextNode(' ')); });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }
  function disable(b, off) { if (b) b.setAttribute('aria-disabled', off ? 'true' : 'false'); }
  function celebrate(el) {
    try { doc.dispatchEvent(new CustomEvent('tz:burst', { detail: el })); } catch (e) {   }
  }
  function bring(el, by, to, calm) {
    try { doc.dispatchEvent(new CustomEvent('tz:show', { detail: { el: el, by: by, to: to, calm: calm } })); } catch (e) {   }
  }
  function onDemand(open) {
    function here() { open(location.hash.slice(1)); }
    here();
    on(window, 'hashchange', here);
    on(doc, 'tz:goto', function (ev) { open(String(ev.detail || '')); });
  }
  (function () {
    var box = $('.lx-room');
    if (!box) return;
    var spots = $all('.lx-spot', box);
    var parts = $all('.lx-room-part', box);
    var view = $('[data-lx-view]', box);
    var hint = box.getAttribute('data-goto') || '';
    var heads = parts.map(function (li) {
      var h = $('h3', li), plain = doc.createDocumentFragment();
      while (h.firstChild) plain.appendChild(h.firstChild);
      var b = doc.createElement('button'), t = doc.createElement('span'), vh = doc.createElement('span');
      b.type = 'button';
      b.className = 'lx-goto';
      b.setAttribute('data-part', li.getAttribute('data-part'));
      t.className = 'lx-goto-t';
      vh.className = 'vh';
      vh.textContent = ' (' + hint + ')';
      b.appendChild(t);
      b.appendChild(vh);
      return { h: h, plain: plain, b: b, t: t };
    });
    function titles(list) {
      heads.forEach(function (x) {
        if (list) {
          while (x.h.firstChild) x.t.appendChild(x.h.firstChild);
          if (!x.t.firstChild) x.t.appendChild(x.plain);
          x.h.appendChild(x.b);
        } else if (x.b.parentNode) {
          x.h.removeChild(x.b);
          while (x.t.firstChild) x.h.appendChild(x.t.firstChild);
        } else if (!x.h.firstChild) {
          x.h.appendChild(x.plain);
        }
      });
    }
    titles(false);
    var notes = $all('.lx-room-note[data-for]', box.parentNode);
    function noted(id) { notes.forEach(function (n) { n.classList.toggle('is-shown', n.getAttribute('data-for').split(' ').indexOf(id) >= 0); }); }
    function show(id, say) {
      spots.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-part') === id ? 'true' : 'false'); });
      parts.forEach(function (li) { li.classList.toggle('is-current', li.getAttribute('data-part') === id); });
      $all('.lx-lit', box).forEach(function (g) { g.setAttribute('class', 'lx-lit' + (g.getAttribute('data-for') === id ? ' is-lit' : '')); });
      noted(id);
      if (say) announce(spoken(doc.getElementById('room-' + id)));
    }
    function setView(list) {
      box.setAttribute('data-view', list ? 'list' : 'drawing');
      view.textContent = view.getAttribute(list ? 'data-drawing' : 'data-list');
      titles(list);
    }
    onDemand(function (id) { if (parts.some(function (li) { return li.id === id; })) show(id.slice(5)); });
    spots.forEach(function (b) { on(b, 'click', function () { var id = b.getAttribute('data-part'); show(id, true); bring(doc.getElementById('room-' + id), b); }); });
    on(view, 'click', function () {
      setView(box.getAttribute('data-view') !== 'list');
      announce(view.textContent);
    });
    heads.forEach(function (x) {
      on(x.b, 'click', function () {
        var id = x.b.getAttribute('data-part');
        setView(false);
        show(id, true);
        var top = box.getBoundingClientRect().top + (window.pageYOffset || 0) - 96;
        try { window.scrollTo({ top: Math.max(0, top), behavior: 'instant' }); } catch (e) { window.scrollTo(0, Math.max(0, top)); }
        var spot = $('.lx-spot[data-part="' + id + '"]', box);
        if (spot) { try { spot.focus({ preventScroll: true }); } catch (e) { spot.focus(); } }
      });
    });
  })();
  (function () {
    var box = $('.lx-journey');
    if (!box) return;
    var steps = $all('.lx-step', box);
    var marks = $all('.lx-mark', box);
    var parts = $all('.lx-part-art', box);
    var beams = $all('.lx-beam-art', box);
    var progress = $('[data-lx-progress]', box);
    var back = $('[data-lx-back]', box);
    var next = $('[data-lx-next]', box);
    var again = $('[data-lx-again]', box);
    var total = steps.length;
    var step = 1;
    function render(say) {
      var id = steps[step - 1].getAttribute('data-part');
      box.setAttribute('data-step', String(step));
      steps.forEach(function (li, k) { li.classList.toggle('is-current', k === step - 1); });
      var past = steps.slice(0, step - 1).map(function (li) { return li.getAttribute('data-part'); });
      function been(e) { var p = e.getAttribute('data-part'); e.classList.toggle('is-past', p !== id && past.indexOf(p) > -1); }
      marks.forEach(function (m) { m.classList.toggle('is-current', m.getAttribute('data-part') === id); been(m); });
      parts.forEach(function (g) { g.classList.toggle('is-lit', g.getAttribute('data-part') === id); been(g); });
      beams.forEach(function (g) { g.classList.toggle('is-on', +g.getAttribute('data-at') <= step); });
      progress.textContent = fill(progress.getAttribute('data-template'), { n: step, total: total });
      disable(back, step === 1);
      next.hidden = step === total;
      again.hidden = step !== total;
      if (say) announce(progress.textContent + ': ' + spoken(steps[step - 1]));
    }
    function place(b, e) { try { b.focus({ preventScroll: !!e.detail }); } catch (x) { b.focus(); } }
    function inView(e) {
      var li = steps[step - 1].getBoundingClientRect(), pic = $('.lx-journey-pic', box).getBoundingClientRect();
      if (!e.detail || li.top > 72) return;
      window.scrollBy(0, (li.top - pic.top > 60 && li.top - pic.top < window.innerHeight - 260 ? pic.top : li.top) - 96);
    }
    on(back, 'click', function (e) {
      if (step === 1) return;
      step -= 1;
      render(true);
      if (step === total - 1 && doc.activeElement === again) place(next, e);
      inView(e);
    });
    on(next, 'click', function (e) {
      if (step === total) return;
      step += 1;
      render(true);
      if (step === total) place(again, e);
      inView(e);
    });
    on(again, 'click', function (e) { step = 1; render(true); place(next, e); inView(e); });
    marks.forEach(function (m) {
      on(m, 'click', function () { steps.forEach(function (li, k) { if (li.getAttribute('data-part') === m.getAttribute('data-part')) { step = k + 1; render(true); bring(li, m); } }); });
    });
    render(false);
    onDemand(function (id) { steps.forEach(function (li, k) { if (li.id === id) { step = k + 1; render(false); } }); });
  })();
  (function () {
    var field = $('.lx-field');
    var box = field && field.closest('.lx-shape');
    if (!box) return;
    var STEPS = +field.getAttribute('data-steps');
    var M = +field.getAttribute('data-margin');
    var SPAN = STEPS + 2 * M;
    var FIELDS = JSON.parse(field.getAttribute('data-fields'));
    var T = JSON.parse(field.getAttribute('data-texts'));
    var leaves = $all('.lx-leaf', field);
    var arts = $all('.lx-field-art', field);
    var rays = $all('.lx-ray-row', field);
    var inBtn = $('[data-lx-in]', box), outBtn = $('[data-lx-out]', box), openBtn = $('[data-lx-open]', box);
    var beamBtn = $('[data-lx-beam]', box), goodBtn = $('[data-lx-good]', box), nextBtn = $('[data-lx-tumor]', box);
    var which = $('[data-lx-which]', box);
    var status = $('[data-lx-status]', box);
    var hint = $('[data-lx-hint]', status), result = $('[data-lx-result]', status);
    var current = 0, tried = false, lit = false, best = false, said = null;
    var tip = {};
    var chosen = null;
    var EPS = 1e-6;
    function name(l) { return l.getAttribute('data-row') + ' ' + l.getAttribute('data-side'); }
    function left(l) { return l.getAttribute('data-side') === 'left'; }
    function pct(v) { return (100 * v / SPAN).toFixed(3) + '%'; }
    function number(v, places) {
      var s = places ? v.toFixed(places) : String(v);
      if (LANG === 'fa' || LANG === 'ar') s = s.replace('.', '٫');
      return digits(s);
    }
    function range(l) {
      var row = l.getAttribute('data-row');
      return left(l) ? [0, tip[row + ' right']] : [tip[row + ' left'], STEPS];
    }
    function place(l) {
      var v = tip[name(l)];
      if (left(l)) { l.style.left = '0'; l.style.width = pct(v + M); } else { l.style.left = pct(v + M); l.style.width = pct(STEPS - v + M); }
      l.setAttribute('aria-valuenow', String(v));
    }
    function set(l, v) {
      var r = range(l);
      v = Math.max(r[0], Math.min(r[1], v));
      if (v === tip[name(l)]) return false;
      tip[name(l)] = v;
      place(l);
      return true;
    }
    function overlap(a, b, c, d) { return Math.max(0, Math.min(b, d) - Math.max(a, c)); }
    function measure() {
      var F = FIELDS[current], tumor = 0, organ = 0, organTotal = 0, open = 0;
      F.rows.forEach(function (r, i) {
        var L = tip[i + ' left'], R = tip[i + ' right'];
        open += Math.max(0, R - L);
        r[0].forEach(function (t) { tumor += overlap(L, R, t[0], t[1]); });
        if (r[1]) { organ += overlap(L, R, r[1][0], r[1][1]); organTotal += r[1][1] - r[1][0]; }
      });
      return { tumor: tumor / F.total, organ: organTotal ? organ / organTotal : 0, healthy: open - tumor - organ, least: F.least };
    }
    function verdict(m) {
      var covered = m.tumor >= 1 - EPS, clear = m.organ <= EPS, tight = m.healthy <= m.least + EPS;
      if (covered && clear) return tight ? [3, T.v3] : [2, T.v2];
      if (covered) return [1, T.v1_organ];
      if (clear) return [1, T.v1_tumor];
      return [0, T.v0];
    }
    function amount(m) {
      if (Math.abs(m.healthy - m.least) <= EPS) return T.least;
      if (m.healthy < m.least) return T.under;
      var x = m.healthy / m.least;
      return x < 1.15 ? T.little : fill(T.times, { n: number(x, 1) });
    }
    function rowWords(i) {
      var r = FIELDS[current].rows[i], L = tip[i + ' left'], R = tip[i + ' right'], words;
      if (r[0].length) {
        var all = r[0].every(function (t) { return L <= t[0] + EPS && R >= t[1] - EPS; });
        words = all ? T.row_in : T.row_part;
      } else words = R > L ? T.row_none_open : T.row_none_closed;
      var organ = r[1] ? (overlap(L, R, r[1][0], r[1][1]) > EPS ? T.row_organ_hit : T.row_organ_clear) : '';
      return fill(T.row, { n: i + 1, tumor: words, organ: organ });
    }
    function beam(on) {
      lit = on;
      field.classList.toggle('is-lit', on);
      rays.forEach(function (ray, i) {
        var L = tip[i + ' left'], R = tip[i + ' right'];
        ray.style.left = pct(L + M);
        ray.style.width = pct(Math.max(0, R - L));
      });
      var m = on ? measure() : null;
      field.classList.toggle('is-organ-hit', !!(m && m.organ > EPS));
      if (!on) return null;
      var v = verdict(m);
      best = v[0] === 3;
      $all('.lx-star', status).forEach(function (st, k) { st.classList.toggle('is-on', k < v[0]); });
      $('[data-lx-stars]', status).setAttribute('aria-label', fill(T.stars, { n: v[0] }));
      $('[data-lx-verdict]', status).textContent = v[1];
      $('[data-lx-fig="tumor"]', status).textContent = fill(T.fig_tumor, { n: number(Math.floor(100 * m.tumor + EPS)) });
      $('[data-lx-fig="organ"]', status).textContent = fill(T.fig_organ, { n: number(Math.ceil(100 * m.organ - EPS)) });
      $('[data-lx-fig="healthy"]', status).textContent = fill(T.fig_healthy, { amount: amount(m) });
      $('[data-lx-last]', status).hidden = !(best && current === FIELDS.length - 1);
      return v;
    }
    function show(words) {
      if (words) { hint.textContent = words; said = words; }
      hint.hidden = lit;
      result.hidden = !lit;
      if (lit) status.setAttribute('data-result', best ? 'right' : 'tried'); else status.removeAttribute('data-result');
      goodBtn.hidden = !tried;
      nextBtn.hidden = !(lit && best);
      nextBtn.textContent = current === FIELDS.length - 1 ? T.restart : T.next;
    }
    function render() {
      var r = chosen ? range(chosen) : null, v = chosen ? tip[name(chosen)] : 0;
      disable(inBtn, !chosen || v === (left(chosen) ? r[1] : r[0]));
      disable(outBtn, !chosen || v === (left(chosen) ? r[0] : r[1]));
    }
    function moved(l, say) {
      if (lit) { beam(false); show(T.off); } else if (said === T.good_note) show(T.hint);
      render();
      if (say) announce(rowWords(+l.getAttribute('data-row')));
    }
    function open() {
      leaves.forEach(function (l) { tip[name(l)] = left(l) ? 0 : STEPS; });
      leaves.forEach(place);
    }
    function choose(l) {
      if (chosen === l) return;
      if (chosen) chosen.classList.remove('is-chosen');
      chosen = l;
      l.classList.add('is-chosen');
      render();
    }
    function load(k) {
      current = k;
      arts.forEach(function (a, i) { if (i === k) a.removeAttribute('hidden'); else a.setAttribute('hidden', ''); });
      if (chosen) { chosen.classList.remove('is-chosen'); chosen = null; }
      which.textContent = T.which[k];
      tried = false;
      open();
      beam(false);
      show(T.hint);
      render();
    }
    leaves.forEach(function (l) {
      on(l, 'focus', function () { choose(l); });
      on(l, 'keydown', function (ev) {
        var r = range(l), v = tip[name(l)], to = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') to = v + 1;
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') to = v - 1;
        else if (ev.key === 'PageUp') to = v + 3;
        else if (ev.key === 'PageDown') to = v - 3;
        else if (ev.key === 'Home') to = r[0];
        else if (ev.key === 'End') to = r[1];
        if (to === null) return;
        ev.preventDefault();
        if (set(l, to)) moved(l, true);
      });
      on(l, 'pointerdown', function (ev) {
        if (ev.button) return;
        choose(l);
        try { l.focus({ preventScroll: true }); } catch (e) { l.focus(); }
        var dragged = false;
        l.classList.add('is-dragged');
        if (l.setPointerCapture) try { l.setPointerCapture(ev.pointerId); } catch (e) {   }
        function move(e) {
          var rect = field.getBoundingClientRect();
          var x = (e.clientX - rect.left) / rect.width * SPAN - M;
          if (set(l, Math.round(x))) { dragged = true; moved(l, false); }
        }
        function up() {
          l.classList.remove('is-dragged');
          l.removeEventListener('pointermove', move);
          l.removeEventListener('pointerup', up);
          l.removeEventListener('pointercancel', up);
          if (dragged) announce(rowWords(+l.getAttribute('data-row')));
        }
        on(l, 'pointermove', move);
        on(l, 'pointerup', up);
        on(l, 'pointercancel', up);
      });
    });
    function step(dir) {
      if (!chosen) return;
      if (set(chosen, tip[name(chosen)] + (left(chosen) ? dir : -dir))) moved(chosen, true);
    }
    on(inBtn, 'click', function () { if (inBtn.getAttribute('aria-disabled') !== 'true') step(1); });
    on(outBtn, 'click', function () { if (outBtn.getAttribute('aria-disabled') !== 'true') step(-1); });
    on(openBtn, 'click', function () { open(); beam(false); show(T.hint); render(); announce(T.hint); });
    on(beamBtn, 'click', function () {
      tried = true;
      var v = beam(true);
      show();
      if (v[0] === 3) celebrate($all('.lx-star', status)[1]);
      announce(fill(T.stars, { n: v[0] }) + '. ' + spoken(result));
      bring(status, beamBtn);
    });
    on(goodBtn, 'click', function () {
      FIELDS[current].fit.forEach(function (f, i) { tip[i + ' left'] = f[0]; tip[i + ' right'] = f[1]; });
      leaves.forEach(place);
      beam(false);
      show(T.good_note);
      render();
      announce(T.good_note);
    });
    on(nextBtn, 'click', function () {
      load((current + 1) % FIELDS.length);
      announce(T.which[current] + '. ' + T.hint);
      try { beamBtn.focus({ preventScroll: true }); } catch (e) { beamBtn.focus(); }
      bring(field, beamBtn);
    });
    load(0);
  })();
  (function () {
    var box = $('.lx-angles');
    if (!box) return;
    var beams = $all('.lx-beam', box);
    var counts = $all('.lx-count', box);
    var add = $('[data-lx-add]', box);
    var clear = $('[data-lx-clear]', box);
    var n = 0;
    function render(say) {
      var c = Math.min(n, counts.length - 1);
      box.setAttribute('data-beams', String(n));
      beams.forEach(function (b, k) { b.classList.toggle('is-on', k < n); });
      counts.forEach(function (p, k) { p.classList.toggle('is-current', k === c); });
      disable(add, n >= beams.length);
      disable(clear, n === 0);
      if (say) announce(counts[c].textContent);
    }
    on(add, 'click', function () { if (n < beams.length) { n += 1; render(true); } });
    on(clear, 'click', function () { if (n) { n = 0; render(true); } });
    render(false);
  })();
  (function () {
    var list = $('[data-lx-stages]');
    var box = list && list.closest('.lx-pathway');
    if (!box) return;
    var task = $('.lx-task', box);
    var check = $('[data-lx-check]', box);
    var mixBtn = $('[data-lx-mix]', box);
    var showBtn = $('[data-lx-show]', box), SHOW = showBtn && showBtn.textContent;
    var feedback = $('[data-lx-path-feedback]', box);
    var right = $('.lx-in-order', feedback);
    var notYet = $('.lx-not-yet', feedback);
    var ORDER = $all('.lx-stage', list).map(function (li) { return li.getAttribute('data-stage'); });
    var FIRST = { 6: [2, 5, 0, 4, 1, 3], 7: [2, 5, 0, 6, 1, 3, 4], 8: [4, 6, 0, 7, 1, 2, 3, 5] }[ORDER.length] ||
      ORDER.map(function (s, k) { return (k + 1) % ORDER.length; });
    function stages() { return $all('.lx-stage', list); }
    function placed() { return stages().filter(function (li, k) { return li.getAttribute('data-stage') === ORDER[k]; }).length; }
    function buttons() {
      var all = stages();
      all.forEach(function (li, k) {
        disable($('[data-lx-up]', li), k === 0);
        disable($('[data-lx-down]', li), k === all.length - 1);
      });
    }
    var MARK = { right: list.getAttribute('data-mark-right'), wrong: list.getAttribute('data-mark-wrong') };
    var SEP = LANG === 'fa' || LANG === 'ar' ? '، ' : ', ';
    function mark(li, state) {
      if (state) li.setAttribute('data-state', state); else li.removeAttribute('data-state');
      $('[data-lx-state]', li).textContent = state ? SEP + MARK[state] : '';
    }
    function quiet() {
      feedback.classList.remove('is-shown');
      feedback.removeAttribute('data-result');
      stages().forEach(function (li) { mark(li, null); });
      if (showBtn) { list.removeAttribute('data-shown'); showBtn.textContent = SHOW; }
    }
    function arrange(order) {
      var by = {};
      stages().forEach(function (li) { by[li.getAttribute('data-stage')] = li; });
      order.forEach(function (k) { list.appendChild(by[ORDER[k]]); });
      buttons();
      quiet();
    }
    function mixed() {
      var now = stages().map(function (li) { return ORDER.indexOf(li.getAttribute('data-stage')); });
      for (;;) {
        var o = ORDER.map(function (s, k) { return k; });
        for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; }
        if (o.every(function (k, i) { return k !== i; }) && o.join() !== now.join()) return o;
      }
    }
    on(list, 'click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-lx-up], [data-lx-down]') : null;
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      var li = b.closest('.lx-stage');
      var up = b.hasAttribute('data-lx-up');
      var other = up ? li.previousElementSibling : li.nextElementSibling;
      if (!other) return;
      var y = b.getBoundingClientRect().top;
      if (up) list.insertBefore(li, other); else list.insertBefore(other, li);
      try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); }
      buttons();
      quiet();
      y = b.getBoundingClientRect().top - y;
      if (y) { try { window.scrollBy({ top: y, behavior: 'instant' }); } catch (e) { window.scrollBy(0, y); } }
      announce(digits(stages().indexOf(li) + 1) + '. ' + $('h3', li).textContent);
    });
    on(check, 'click', function () {
      var n = placed(), ok = n === ORDER.length;
      stages().forEach(function (li, k) { mark(li, li.getAttribute('data-stage') === ORDER[k] ? 'right' : 'wrong'); });
      right.hidden = !ok;
      notYet.hidden = ok;
      if (!ok) notYet.textContent = n ? fill(notYet.getAttribute('data-template'), { n: n }) : notYet.getAttribute('data-none');
      feedback.setAttribute('data-result', ok ? 'right' : 'wrong');
      feedback.classList.add('is-shown');
      announce(ok ? $('span:last-child', right).textContent : notYet.textContent);
      if (ok) celebrate(check);
      bring(feedback, check, null, true);
    });
    if (showBtn) on(showBtn, 'click', function () {
      if (list.hasAttribute('data-shown')) { arrange(mixed()); announce(task.textContent); return; }
      arrange(ORDER.map(function (s, k) { return k; }));
      list.setAttribute('data-shown', '');
      showBtn.textContent = mixBtn.textContent;
      right.hidden = false; notYet.hidden = true;
      feedback.setAttribute('data-result', 'right');
      feedback.classList.add('is-shown');
      announce($('span:last-child', right).textContent);
    });
    on(mixBtn, 'click', function () { arrange(mixed()); announce(task.textContent); });
    $all('.lx-first a[href="#pathway"]').forEach(function (a) {
      on(a, 'click', function () { var b = $('[data-lx-show]', box); if (b && !list.hasAttribute('data-shown')) b.click(); });
    });
    right.hidden = true;
    arrange(FIRST);
  })();
  (function () {
    var pic = $('.lx-journey-pic');
    if (!pic || !window.matchMedia) return;
    var root = doc.documentElement, BAR = 76, GAP = 10, TOP = 112, timer = null;
    function fit() {
      root.style.removeProperty('--lx-stick');
      root.style.removeProperty('--lx-fit');
      if (!window.matchMedia('(min-width: 900px)').matches) return;
      var h = pic.getBoundingClientRect().height, win = window.innerHeight;
      if (!h || TOP + h <= win) return;
      var room = win - BAR - GAP;
      if (h <= room) { root.style.setProperty('--lx-stick', Math.floor(win - h) + 'px'); return; }
      root.style.setProperty('--lx-stick', (BAR + GAP) + 'px');
      root.style.setProperty('--lx-fit', Math.floor(room * 4 / 3) + 'px');
    }
    fit();
    on(window, 'resize', function () { clearTimeout(timer); timer = setTimeout(fit, 120); });
  })();
  (function () {
    var door = $('.lx-door');
    var toggle = door && $('.lx-door-toggle', door);
    var power = door && $('.lx-beam-on', door);
    if (!toggle || !power) return;
    var lines = $all('[data-when]', door);
    var toOpen = $('[data-label="open"]', toggle);
    var toClose = $('[data-label="close"]', toggle);
    function say(state) {
      var shown = null;
      lines.forEach(function (l) { l.hidden = l.getAttribute('data-when') !== state; if (!l.hidden) shown = l; });
      announce(shown.textContent);
    }
    function beam(lit) {
      door.setAttribute('data-beam', lit ? 'on' : 'off');
      power.setAttribute('aria-disabled', lit ? 'true' : 'false');
    }
    on(toggle, 'click', function () {
      var open = door.getAttribute('data-door') !== 'open';
      door.setAttribute('data-door', open ? 'open' : 'closed');
      if (open) beam(false);
      toOpen.hidden = open;
      toClose.hidden = !open;
      say(open ? 'open' : 'closed');
    });
    on(power, 'click', function () {
      if (power.getAttribute('aria-disabled') === 'true') return;
      if (door.getAttribute('data-door') === 'open') { say('blocked'); return; }
      beam(true);
      say('on');
    });
  })();
})();
