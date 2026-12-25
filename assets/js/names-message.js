(function () {
  'use strict';
  var doc = document, TAU = Math.PI * 2;
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function cell(ctx, x, y, r, color, alpha) {
    var glow = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 2.4);
    glow.addColorStop(0, rgba(color, 0.42 * alpha));
    glow.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(color, 0.78 * alpha);
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 * alpha) + ')';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.62 * alpha) + ')';
    ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.18, r * 0.36, 0, TAU); ctx.fill();
  }
  function ease(u) { return u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u); }
  function heart(c, x, y, r) {
    c.beginPath(); c.moveTo(x, y + r * 0.95);
    c.bezierCurveTo(x - r * 1.7, y - r * 0.15, x - r * 0.75, y - r * 1.35, x, y - r * 0.4);
    c.bezierCurveTo(x + r * 0.75, y - r * 1.35, x + r * 1.7, y - r * 0.15, x, y + r * 0.95); c.closePath();
  }
  function star(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  }
  var GOLD = '#E6C36A';
  function boxArt(cv, flip, still, alive) {
    var ratio = Math.min(window.devicePixelRatio || 1, 2), w0 = cv.clientWidth || 360, h0 = 46;
    cv.width = Math.round(w0 * ratio); cv.height = Math.round(h0 * ratio);
    var ctx = cv.getContext('2d'); ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var marks = flip ? [[0.16, 'heart'], [0.38, 'star'], [0.6, 'heart'], [0.84, 'star']] : [[0.08, 'star'], [0.27, 'heart'], [0.47, 'star'], [0.68, 'heart'], [0.9, 'star']];
    function y(u, k, s) {
      var base = h0 / 2 + (k ? 7 : -5) * Math.sin(u * Math.PI * 2 * (k ? 1.05 : 0.8) + (k ? 1.4 : 0.2) + (flip ? 2 : 0));
      var a = s >= 5 ? 0 : 5.5 * Math.pow(1 - s / 5, 1.5);
      var v = base + a * Math.sin(u * Math.PI * 3.2 - s * Math.PI * 2 / 2.4 + k * 1.1);
      return flip ? h0 - v : v;
    }
    function draw(s) {
      ctx.clearRect(0, 0, w0, h0);
      [0, 1].forEach(function (k) {
        ctx.beginPath();
        for (var i = 0; i <= 80; i++) { var u = i / 80, x = 8 + u * (w0 - 16), yy = y(u, k, s); if (i) ctx.lineTo(x, yy); else ctx.moveTo(x, yy); }
        ctx.strokeStyle = k ? 'rgba(230,195,106,.32)' : 'rgba(230,195,106,.55)';
        ctx.lineWidth = 1.3; ctx.stroke();
      });
      marks.forEach(function (m, i) {
        var x = 8 + m[0] * (w0 - 16), yy = y(m[0], i % 2, s);
        ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 10; ctx.fillStyle = GOLD;
        if (m[1] === 'heart') heart(ctx, x, yy, 5); else star(ctx, x, yy, 6);
        ctx.fill(); ctx.restore();
      });
    }
    if (still) { draw(5); return; }
    var t0 = null;
    (function step(now) {
      if (!alive()) return;
      if (t0 === null) t0 = now;
      var s = (now - t0) / 1000; draw(Math.min(s, 5));
      if (s < 5) window.requestAnimationFrame(step);
    })(window.performance.now());
  }
  var LOOSE = { 4: [[6, 22], [46, 0], [80, 30], [114, 6]], 3: [[6, 6], [44, 30], [80, 2]], 2: [[8, 22], [56, 4]], 1: [[0, 0]] };
  function boxCell(n, i, cnt) {
    var at = (LOOSE[cnt] || LOOSE[1])[i] || [0, 0];
    return '<span class="bxc" style="--d:' + (i * 0.37 + 0.2).toFixed(2) + 's;--x:' + at[0] + 'px;--y:' + at[1] + 'px"><canvas width="80" height="80" data-tone="' + n.tone + '" aria-hidden="true"></canvas></span>';
  }
  window.namesMessage = function (o) {
    var host = o.host, g = o.group, w = o.words, LIT = o.lit, still = !!o.reduce, open = true;
    var whole = g === 'all' || g === 'all12', two = g === 'c';
    var ring = whole ? o.members.slice(0, 10) : o.members, elders = g === 'all12' ? o.elders : [];
    function alive() { return open; }
    host.classList.add('names-dim');
    var cv = doc.createElement('canvas'), ratio = Math.min(window.devicePixelRatio || 1, 2), px = Math.round((host.clientWidth || 300) * ratio);
    cv.className = 'names-gather'; cv.width = px; cv.height = px; cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    var ctx = cv.getContext('2d'); ctx.setTransform(px / 600, 0, 0, px / 600, 0, 0);
    var N = ring.length, R = N > 5 ? 128 : N > 3 ? 92 : two ? 0 : 74;
    var GAP = N > 5 ? 0.2 : 0.4, GROW = N > 5 ? 6 : 9, OUT = N > 5 ? 30 : 40, FONT = N > 5 ? 23 : 30;
    function place(n, i, to, a, startAt, span) {
      var f = o.from[n.key];
      var from = f ? { x: f.x, y: f.y } : (n.tone === 'white' ? { x: 300 + (i ? 40 : -40), y: 600 } : { x: 300 + Math.cos(a) * 250, y: 300 + Math.sin(a) * 250 });
      return { n: n, a: a, from: from, to: to, start: startAt, span: span };
    }
    var parts = ring.map(function (n, i) {
      var a = -Math.PI / 2 + (i + (N === 2 ? 0.5 : N === 10 ? 1 : 0)) * TAU / N, lastOne = i === N - 1;
      var to = two ? { x: 300 + (i ? 38 : -38), y: 300 } : { x: 300 + Math.cos(a) * R, y: 300 + Math.sin(a) * R };
      return place(n, i, to, two ? (i ? 0 : Math.PI) : a, lastOne ? 0.4 + GAP * (N - 1) + (N > 5 ? 0.3 : 0.5) : 0.4 + GAP * i, lastOne ? (N > 5 ? 1.1 : 1.5) : (N > 5 ? 1.0 : 1.2));
    });
    var END = parts[N - 1].start + parts[N - 1].span;
    elders.forEach(function (n, i) { parts.push(place(n, i, { x: 300 + (i ? 38 : -38), y: 300 }, i ? 0 : Math.PI, END - 0.3 + 0.15 * i, 1.0)); });
    var LAST = parts[parts.length - 1].start + parts[parts.length - 1].span, TOTAL = Math.min(5, LAST + 0.9);
    function letters(p, la) {
      var mid = p.n.tone === 'white' && (elders.length || two), lx, ly, c = Math.cos(p.a);
      ctx.save(); ctx.globalAlpha = la; ctx.fillStyle = '#EFE8F8'; ctx.direction = 'ltr';
      ctx.font = '500 ' + (mid ? 19 : FONT) + 'px "Bodoni Moda", "Times New Roman", serif';
      try { ctx.letterSpacing = '3px'; } catch (e) {   }
      if (mid) { lx = p.to.x; ly = p.to.y + 30; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; }
      else {
        lx = 300 + Math.cos(p.a) * (R + OUT); ly = 300 + Math.sin(p.a) * (R + OUT);
        ctx.textAlign = c > 0.3 ? 'left' : c < -0.3 ? 'right' : 'center';
        ctx.textBaseline = Math.sin(p.a) < -0.3 ? 'alphabetic' : Math.sin(p.a) > 0.3 ? 'top' : 'middle';
      }
      ctx.fillText(p.n.key, lx, ly); ctx.restore();
    }
    function draw(s) {
      ctx.clearRect(0, 0, 600, 600);
      var glow = ease((s - END) / 0.8) * (elders.length || two ? 0.55 : 1);
      if (glow > 0) {
        var gr = ctx.createRadialGradient(300, 300, 0, 300, 300, (R || 74) * 0.8);
        gr.addColorStop(0, 'rgba(255,240,200,' + 0.85 * glow + ')'); gr.addColorStop(0.35, 'rgba(230,195,106,' + 0.5 * glow + ')'); gr.addColorStop(1, 'rgba(230,195,106,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(300, 300, (R || 74) * 0.8, 0, TAU); ctx.fill();
      }
      parts.forEach(function (p) {
        if (s < p.start) return;
        var u = ease((s - p.start) / p.span), x = p.from.x + (p.to.x - p.from.x) * u, y = p.from.y + (p.to.y - p.from.y) * u;
        cell(ctx, x, y, 9 + GROW * u, LIT[p.n.tone], 1);
        var la = ease((s - p.start - p.span) / 0.5);
        if (la > 0) letters(p, la);
      });
    }
    var box = null;
    function card() {
      if (!open) return;
      var sent = '<p class="bx-says" aria-hidden="true"></p><p class="vh"></p>', inner;
      if (g === 'main') inner = sent + '<div class="bx-row"><div class="bx-one">' + boxCell(ring[4], 0, 1) + '</div><div class="bx-four">' + ring.slice(0, 4).map(function (n, i) { return boxCell(n, i, 4); }).join('') + '</div></div>';
      else if (!whole) inner = sent + '<div class="bx-grp n' + ring.length + '">' + ring.map(function (n, i) { return boxCell(n, i, ring.length); }).join('') + '</div>';
      else inner = sent;
      box = doc.createElement('div');
      box.className = 'names-box'; box.setAttribute('role', 'group'); box.setAttribute('data-group', g);
      box.innerHTML = '<canvas class="bxart" aria-hidden="true"></canvas><div class="bx">' + inner + '</div><canvas class="bxart" aria-hidden="true"></canvas>' +
        '<button type="button" class="names-close"></button>';
      box.querySelector('.bx-says').textContent = w[g];
      box.querySelector('.vh').textContent = w['heard_' + g];
      box.querySelector('.names-close').textContent = w.close;
      host.appendChild(box);
      Array.prototype.forEach.call(box.querySelectorAll('.bxc canvas'), function (c) {
        var x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); cell(x, 20, 20, 8, LIT[c.getAttribute('data-tone')], 1);
      });
      var arts = box.querySelectorAll('canvas.bxart');
      boxArt(arts[0], false, still, alive); boxArt(arts[1], true, still, alive);
      box.querySelector('.names-close').addEventListener('click', close);
      o.say(w['heard_' + g]);
      try { box.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); } catch (e) {   }
    }
    function close() {
      if (!open) return;
      open = false;
      var inside = box && box.contains(doc.activeElement);
      doc.removeEventListener('keydown', onKey);
      host.classList.remove('names-dim');
      if (cv.parentNode) cv.parentNode.removeChild(cv);
      if (box && box.parentNode) box.parentNode.removeChild(box);
      if (inside && o.button) o.button.focus();
      if (o.done) o.done();
    }
    function onKey(ev) { if (ev.key === 'Escape' || ev.key === 'Esc') close(); }
    doc.addEventListener('keydown', onKey);
    if (still) {
      draw(99); card();
      try { doc.fonts.load('500 30px "Bodoni Moda"').then(function () { if (open) draw(99); }, function () { }); } catch (e) {   }
      return close;
    }
    var t0 = null;
    function step(now) {
      if (!open) return;
      if (t0 === null) t0 = now;
      var s = (now - t0) / 1000; draw(Math.min(s, 99));
      if (s < TOTAL) window.requestAnimationFrame(step); else { draw(99); card(); }
    }
    var began = false;
    function begin() { if (!began) { began = true; window.requestAnimationFrame(step); } }
    try { doc.fonts.load('500 30px "Bodoni Moda"').then(begin, begin); } catch (e) { begin(); }
    window.setTimeout(begin, 1000);
    return close;
  };
})();
