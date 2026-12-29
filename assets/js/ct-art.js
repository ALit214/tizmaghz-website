(function () {
  'use strict';
  var ideas = window.pageArtIdeas = window.pageArtIdeas || {};
  function tools(kit) {
    var outline = kit.outline, H = {};
    H.box = function (x0, y0, x1, y1, r) {
      return outline([[(x0 + x1) / 2, y0], [x1, y0, r], [x1, y1, r], [x0, y1, r], [x0, y0, r]], true);
    };
    H.len = function (line) {
      var t = 0;
      for (var i = 1; i < line.length; i++) t += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
      return t;
    };
    H.swell = function (since) { return since > 0 ? 1 + 0.14 * Math.max(0, 1 - since / 0.4) * Math.sin(since * 14) : 1; };
    H.along = function (line, targets, counts) {
      var loop = line.concat([line[0]]), lens = [], total = 0, i, out = [];
      for (i = 1; i < loop.length; i++) { var l = Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]); lens.push(l); total += l; }
      function at(d) {
        d = ((d % total) + total) % total;
        var j = 0, acc = 0;
        while (j < lens.length - 1 && acc + lens[j] < d) { acc += lens[j]; j++; }
        var f = lens[j] ? (d - acc) / lens[j] : 0;
        return [loop[j][0] + (loop[j + 1][0] - loop[j][0]) * f, loop[j][1] + (loop[j + 1][1] - loop[j][1]) * f];
      }
      var where = targets.map(function (t) {
        var best = 0, bd = 1e9, acc = 0;
        for (var i = 0; i < lens.length; i++) {
          var ax = loop[i][0], ay = loop[i][1], dx = loop[i + 1][0] - ax, dy = loop[i + 1][1] - ay;
          var f = lens[i] ? Math.max(0, Math.min(1, ((t[0] - ax) * dx + (t[1] - ay) * dy) / (lens[i] * lens[i]))) : 0;
          var d = Math.hypot(ax + dx * f - t[0], ay + dy * f - t[1]);
          if (d < bd) { bd = d; best = acc + lens[i] * f; }
          acc += lens[i];
        }
        return best;
      });
      var n = 0, all = counts.reduce(function (a, b) { return a + b; }, 0);
      where.forEach(function (w, i) {
        var next = where[(i + 1) % where.length];
        if (next <= w) next += total;
        for (var k = 0; k < counts[i]; k++) { var p = at(w + (next - w) * k / counts[i]); out.push({ x: p[0], y: p[1], s: n++ / all }); }
      });
      return out;
    };
    return H;
  }
  function pieces(l, s0, s1, shapes, within) {
    var cuts = [s0, s1], out = [];
    shapes.forEach(function (line) {
      for (var i = 0; i < line.length; i++) {
        var a = line[i], b = line[(i + 1) % line.length], ex = b[0] - a[0], ey = b[1] - a[1], d = l.ux * ey - l.uy * ex;
        if (Math.abs(d) < 1e-9) continue;
        var ax = a[0] - l.P.x, ay = a[1] - l.P.y, along = (ax * ey - ay * ex) / d, f = (ax * l.uy - ay * l.ux) / d;
        if (f >= 0 && f <= 1 && along > s0 && along < s1) cuts.push(along);
      }
    });
    cuts.sort(function (a, b) { return a - b; });
    for (var k = 1; k < cuts.length; k++) {
      var m = (cuts[k - 1] + cuts[k]) / 2, x = l.P.x + l.ux * m, y = l.P.y + l.uy * m;
      var hidden = shapes.some(function (line) { return inside(line, x, y); });
      if (cuts[k] - cuts[k - 1] > 0.01 && hidden === !!within) out.push([cuts[k - 1], cuts[k]]);
    }
    return out;
  }
  function inside(line, x, y) {
    var on = false;
    for (var i = 0, j = line.length - 1; i < line.length; j = i++) {
      if ((line[i][1] > y) !== (line[j][1] > y) && x < (line[j][0] - line[i][0]) * (y - line[i][1]) / (line[j][1] - line[i][1]) + line[i][0]) on = !on;
    }
    return on;
  }
  ideas.ct = function (ctx, dir, kit) {
    var TAU = kit.TAU, clamp01 = kit.clamp01, ease = kit.ease, rgba = kit.rgba, cell = kit.cell, mix = kit.mix;
    var F = kit.family(ctx, dir, 'coral'), H = tools(kit), X = F.X, places = [], rnd = kit.seeded(29), k;
    var K = 0.5, C = { x: 300, y: 266 }, R = 178, RT = 151, DEPTH = 40, N = 60, HOP = 19, HALFWAY = TAU * HOP / N, RF = RT * Math.cos(HALFWAY / 2),
        BORE = RF - 1;
    var LONG = 1.1, THICK = 41 * LONG, TOP = C.y + THICK / 2, UNDER = TOP + 20, MIDY = C.y, OUT = 113, FROM = 72, END = OUT + 325 * LONG + 10;
    function on(r, a) { return [C.x + Math.sin(a) * r * K, C.y - Math.cos(a) * r]; }
    function oval(cx, r, a0, a1) { var pts = [], n = Math.ceil(Math.abs(a1 - a0) * 26);
      for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push([cx + Math.cos(a) * r * K, C.y + Math.sin(a) * r]); } return pts; }
    function put(p, r, color, arrive, kind) { places.push({ x: X(p.x), y: p.y, r: r, color: color, arrive: arrive + rnd() * 0.05, late: true, kind: kind }); }
    function lay(p) { return [OUT + (p[0] - 121) * LONG, TOP + (p[1] - 333) * LONG]; }
    var SKIN = kit.arcLine(140, 312, 19, 0.6, TAU - 0.6).concat(kit.outline([[158, 302], [166, 292, 6], [332, 292, 12], [356, 310, 8], [426, 310, 4], [430, 288, 5], [446, 288, 5], [446, 333], [158, 333], [158, 322]], false)).map(lay);
    var PLANK = H.box(OUT - 6, TOP, END, UNDER, 5), RAIL = H.box(400, UNDER + 3, 520, UNDER + 11, 3),
        LEG = [[456, UNDER + 11], [456, F.FLOOR], [502, F.FLOOR], [502, UNDER + 11]], FOOT = H.box(446, 463, 512, F.FLOOR, 3);
    var up = TOP - THICK, low = lay([0, 310])[1],
        AROUND = [[OUT, up - 7.4], [lay([335, 0])[0], up - 7.4], [lay([361, 0])[0], low - 7.4], [lay([421, 0])[0], low - 7.4], [lay([425, 0])[0], up - 12], [END + 8, up - 12], [END + 8, UNDER + 4.6], [OUT, UNDER + 4.6]];
    var FRONT = oval(C.x, R, -Math.PI / 2, 1.5 * Math.PI), BACK = oval(C.x - DEPTH, R, -Math.PI / 2, -1.5 * Math.PI);
    function free(x, y, r) { return !(x > C.x && y > (x > lay([350, 0])[0] ? low : up) - r - 4 && y < UNDER + r + 3.8); }
    var RIM = kit.spaced(FRONT, H.len(FRONT) / 52, true), REAR = kit.spaced(BACK, H.len(BACK) / 27, false);
    function nearest(all, x, y) { return all.slice().sort(function (a, b) { return Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y); })[0]; }
    RIM.forEach(function (p) { if (free(p.x, p.y, 5.8)) put(p, 5.8, F.MAIN, 1.42 + 0.4 * p.s, p.x > C.x + 1 ? 'far' : 'near'); });
    REAR.forEach(function (p) { put(p, 4.6, F.MAIN, 1.45 + 0.4 * p.s, 'near'); });
    var MIDX = C.x - DEPTH / 2, A = nearest(REAR, MIDX - 60, 408), B = nearest(RIM, MIDX + 62, 418),
        STAND = [[A.x, A.y], [MIDX - 84, F.FLOOR], [MIDX + 84, F.FLOOR], [B.x, B.y]];
    [-1, 1].forEach(function (s) { for (k = 0; k < 3; k++) put({ x: MIDX + s * (40 + 14.4 * k), y: 457.5 }, 5, F.MAIN, 1.42, 'stand'); });
    [467.5, 490.5].forEach(function (x) {
      kit.spaced([[x, UNDER + 26], [x, 451]], 14.4, false).forEach(function (p) { put(p, 4.8, F.MAIN, 1.45 + 0.2 * p.s, 'base'); }); });
    function edge(cx, r, y) { return cx - Math.sqrt(1 - Math.pow((y - C.y) / r, 2)) * r * K; }
    function gap(y, r) { return { out: edge(C.x - DEPTH, R, y) - 4.6 - 3.6 - r, back: edge(C.x - DEPTH, R, y) + r + 1.5, end: edge(C.x, BORE, y) - r - 1.5,
        on: edge(C.x, BORE, y) + r + 4 }; }
    function row(p, q, step, f) { var n = Math.max(1, Math.round((q - p) / step)); for (var i = 0; i <= n; i++) f(p + (q - p) * i / n); }
    var g = gap(TOP + 10.5, 4.2); function mine(x) { put({ x: x + FROM, y: TOP + 10.5 }, 4.2, F.MAIN, 1.5 + 0.0004 * x, 'moves'); }
    row(OUT + 7, g.out, 14.2, mine); row(g.back + 8, g.end - 4, 14.2, mine); row(g.on, END - 13, 14.2, mine);
    var gu = gap(up, 3.2), gl = gap(TOP, 3.2),
        MARKS = [lay([121, 312]), [gu.out, up + 1.5], [gu.back + 2, up], [gu.end, up], [gu.on, up], lay([446, 288]), lay([446, 333]), [gl.on, TOP], [gl.end, TOP], [gl.back + 2, TOP], lay([158, 333]), [lay([0, 0])[0] + 166.2, TOP - 6.4]],
            loop = SKIN.concat([SKIN[0]]), counts = [];
    function length(p, q) {
      var best = [[1e9, 0], [1e9, 0]], d = 0;
      for (var i = 1; i < loop.length; i++) {
        var l = Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]);
        [p, q].forEach(function (m, j) {
          var dx = loop[i][0] - loop[i - 1][0], dy = loop[i][1] - loop[i - 1][1],
              f = l ? clamp01(((m[0] - loop[i - 1][0]) * dx + (m[1] - loop[i - 1][1]) * dy) / (l * l)) : 0,
                  e = Math.hypot(loop[i - 1][0] + dx * f - m[0], loop[i - 1][1] + dy * f - m[1]);
          if (e < best[j][0]) best[j] = [e, d + l * f]; }); d += l; }
      return ((best[1][1] - best[0][1]) % d + d) % d;
    }
    MARKS.forEach(function (m, i) {
      counts.push(i === 1 || i === 3 || i === 7 || i === 9 || i === 10 ? 1 : Math.max(1, Math.round(length(m, MARKS[(i + 1) % MARKS.length]) / 10.9) - (i === 4 ? 1 : 0))); });
    H.along(SKIN, MARKS, counts).forEach(function (p) { put({ x: p.x + FROM, y: p.y }, 3.2, F.PALE, 1.65 + 0.3 * p.s, 'moves'); });
    var SIX = [{ x: OUT + 19 * LONG, y: lay([0, 312])[1], color: F.WHITE, r: 6.6 }].concat(F.TONES.map(function (c, k) {
      return { x: C.x + (k - 2) * 15.4, y: MIDY, color: c, r: 5.6 }; }));
    function tone(a) { return F.TONES[((Math.round(a / TAU * 5) % 5) + 5) % 5]; }
    var LINES = [];
    for (k = 0; k < N; k++) LINES.push({
      p: on(RT, TAU * k / N), q: on(RT, TAU * (k + HOP) / N), at: TAU * Math.min(k, (k + HOP) % N) / N, color: tone(TAU * (k + HOP / 2) / N) });
    var cells = kit.colony(places, { seed: 41, r0: 6.5, step: 0.16 });
    var QUICK = 1.4, GO = 1.5, TURN = 2.75, DONE = GO + TURN;
    function glide(p, q) { var v = 1 / (1 - q); return p < q ? v * p * p / (2 * q) : p > 1 - q ? 1 - v * (1 - p) * (1 - p) / (2 * q) : v * (p - q / 2); }
    function frame(t) { ctx.save(); draw(Math.max(0, Math.min(5, t))); ctx.restore(); }
    function draw(t) {
      ctx.clearRect(0, 0, kit.SIZE, kit.SIZE);
      var w = Math.min(5, t * QUICK); F.ground(w);
      var a1 = clamp01((w - 1.9) / 0.45), looks = cells.draw(ctx, w), f = glide(clamp01((t - GO) / TURN), 0.12), a = TAU * f,
          lit = clamp01((t - GO + 0.12) / 0.15), rest = ease(clamp01((t - DONE) / 0.35)), go = FROM * (1 - f);
      var around = AROUND.map(function (p) { return [p[0] + go, p[1]]; });
      function along(line) { return F.flip(line.map(function (p) { return [p[0] + go, p[1]]; })); }
      function face(near) {
        if (a1 <= 0) return;
        var body = near ? oval(C.x, R, Math.PI / 2, 1.5 * Math.PI) : oval(C.x, R, -Math.PI / 2, Math.PI / 2),
            hole = near ? oval(C.x, BORE, 1.5 * Math.PI, Math.PI / 2) : oval(C.x, BORE, Math.PI / 2, -Math.PI / 2);
        F.trace(F.flip(body.concat(hole)), true); ctx.fillStyle = 'rgba(24,13,38,' + a1 + ')'; ctx.fill(); ctx.fillStyle = rgba(F.MAIN, 0.09 * a1); ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,255,255,' + 0.5 * a1 + ')'; if (near) { F.trace(F.flip(body), false); ctx.stroke(); }
        else { var part = []; body.concat([null]).forEach(function (p) {
            if (p && !inside(around, p[0], p[1])) { part.push(p); return; } if (part.length > 1) { F.trace(F.flip(part), false); ctx.stroke(); }
            part = []; }); }
        if (f < 1) { ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(255,255,255,' + 0.55 * a1 * (1 - f) + ')'; F.trace(F.flip(hole), false); ctx.stroke(); }
      }
      function wall() {
        if (a1 <= 0) return;
        F.trace(F.flip(oval(C.x - DEPTH, R, Math.PI / 2, 1.5 * Math.PI).concat(oval(C.x, R, 1.5 * Math.PI, Math.PI / 2))), true);
        ctx.fillStyle = 'rgba(16,8,32,' + a1 + ')'; ctx.fill(); ctx.fillStyle = rgba(F.MAIN, 0.07 * a1); ctx.fill();
        ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,255,255,' + 0.42 * a1 + ')'; F.trace(F.flip(BACK), false); ctx.stroke();
      }
      function half(p, q, near, style, wd) {
        var L = Math.hypot(q[0] - p[0], q[1] - p[1]), l = {
          P: { x: p[0], y: p[1] }, ux: (q[0] - p[0]) / L, uy: (q[1] - p[1]) / L }, m = Math.abs(l.ux) < 1e-6 ? null : (C.x - p[0]) / l.ux, bits = [];
        (m != null && m > 0 && m < L ? [[0, m], [m, L]] : [[0, L]]).forEach(function (b) {
          if ((p[0] + l.ux * (b[0] + b[1]) / 2 < C.x) === near) bits = bits.concat(near ? [b] : pieces(l, b[0], b[1], [around])); });
        ctx.strokeStyle = style; ctx.lineWidth = wd;
        bits.forEach(function (b) { ctx.beginPath(); ctx.moveTo(X(p[0] + l.ux * b[0]), p[1] + l.uy * b[0]);
          ctx.lineTo(X(p[0] + l.ux * b[1]), p[1] + l.uy * b[1]); ctx.stroke(); });
      }
      function lace(near) {
        if (lit <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
        LINES.forEach(function (l) { if (l.at > a + 1e-6) return; var fresh = Math.max(0, 1 - (a - l.at) / 0.5) * (1 - rest);
          half(l.p, l.q, near, rgba(mix(l.color, F.WHITE, 0.6 * fresh), 0.6 + 0.4 * fresh), 1 + 0.9 * fresh); });
        if (rest < 1) {
          var p = on(RT, a), v = lit * (1 - rest), now = mix(tone(a), F.WHITE, 0.25), gr = ctx.createRadialGradient(X(p[0]), p[1], 8, X(p[0]), p[1], 280);
          gr.addColorStop(0, rgba(now, 0.45 * v)); gr.addColorStop(0.45, rgba(now, 0.15 * v)); gr.addColorStop(1, rgba(now, 0.05 * v));
          ctx.save(); if (near) { F.trace(F.flip(oval(C.x, R, Math.PI / 2, 1.5 * Math.PI).concat(oval(C.x, BORE, 1.5 * Math.PI, Math.PI / 2))), true);
            ctx.clip(); }
          ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(X(p[0]), p[1]);
          for (var z = 0; z <= 30; z++) { var e = on(RT, a + HALFWAY + (TAU - 2 * HALFWAY) * z / 30); ctx.lineTo(X(e[0]), e[1]); } ctx.closePath(); ctx.fill();
          ctx.restore();
          half(p, on(RT, a + HALFWAY), near, rgba(F.WHITE, 0.8 * v), 1.5); half(p, on(RT, a - HALFWAY), near, rgba(F.WHITE, 0.8 * v), 1.5);
        }
        var wave = clamp01((t - DONE) / 0.55); if (wave > 0 && wave < 1) {
          var rr = RT + 14 - (RT + 14 - RF + 8) * wave; LINES.forEach(function (l) {
            for (var i = 0, n = 26; i < n; i++) {
              var m0 = i / n, m1 = (i + 1) / n, mx = l.p[0] + (l.q[0] - l.p[0]) * (m0 + m1) / 2, my = l.p[1] + (l.q[1] - l.p[1]) * (m0 + m1) / 2,
                  hot = 1 - Math.abs(Math.hypot((mx - C.x) / K, my - C.y) - rr) / 16;
              if (hot > 0) half([l.p[0] + (l.q[0] - l.p[0]) * m0, l.p[1] + (l.q[1] - l.p[1]) * m0], [l.p[0] + (l.q[0] - l.p[0]) * m1, l.p[1] + (l.q[1] - l.p[1]) * m1], near, 'rgba(255,255,255,' + 0.85 * hot + ')', 1.5); }
          });
        }
        ctx.restore();
      }
      function places_(near) {
        if (a1 <= 0) return;
        for (var i = 0; i < N; i++) {
          var b = TAU * i / N, m = on(RT, b), d = Math.abs(((b - a) % TAU + TAU * 1.5) % TAU - Math.PI), catches = d > HALFWAY - 0.02;
          if ((m[0] < C.x + 0.01) !== near || d < 0.22 || !near && inside(around, m[0], m[1])) continue;
          var been = lit > 0 && b <= a + 1e-6, r = (catches ? 3.2 : 2.7) * (0.7 + 0.3 * Math.abs(Math.sin(b)));
          cell(ctx, X(m[0]), m[1], r, catches ? F.WHITE : been ? tone(b) : F.PALE, a1 * (catches ? 0.45 + 0.55 * lit : been ? 1 : 0.4));
        }
        var tp = on(RT, a), hw = 11 + 6 * Math.abs(Math.cos(a)); if ((tp[0] < C.x + 0.5) !== near) return;
        F.part(H.box(X(tp[0]) - hw, tp[1] - 11.5, X(tp[0]) + hw, tp[1] + 11.5, 5), a1, { solid: 0.98, fill: 0.22, edge: 0.55, width: 1.2 });
        [[-1, -0.3], [-0.62, -1], [0, -1], [0.62, -1], [1, -0.3]].forEach(function (q) {
          cell(ctx, X(tp[0]) + q[0] * hw, tp[1] + q[1] * 11.5, 2.5, F.MAIN, a1); });
        cell(ctx, X(tp[0]), tp[1], 4.8, F.WHITE, a1 * (0.45 + 0.55 * lit));
      }
      F.part(F.flip(STAND), a1, { solid: 0.7, fill: 0.12, edge: 0.4, open: true }); F.draw(looks, ['stand']);
      F.trace(F.flip(oval(C.x, BORE, 0, TAU)), true); if (a1 > 0) { ctx.fillStyle = 'rgba(12,6,24,' + 0.85 * a1 + ')'; ctx.fill(); }
      face(false); lace(false); F.draw(looks, ['far']); places_(false);
      F.part(F.flip(FOOT), a1, { solid: 0.8, fill: 0.12, edge: 0.4 }); F.part(F.flip(LEG), a1, { solid: 0.9, fill: 0.12, edge: 0.4, open: true });
      F.draw(looks, ['base']); F.part(F.flip(RAIL), a1, { solid: 0.9, fill: 0.2, edge: 0.45 });
      if (a1 > 0) { F.trace(along(SKIN), true); ctx.fillStyle = 'rgba(16,8,32,' + 0.97 * a1 + ')'; ctx.fill();
        ctx.fillStyle = 'rgba(239,232,248,' + 0.08 * a1 + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(239,232,248,' + 0.5 * a1 + ')'; ctx.lineWidth = 1.4;
        ctx.stroke(); }
      F.part(along(PLANK), a1, { solid: 0.97, fill: 0.16, edge: 0.55 });
      F.draw(looks, ['moves'], function (l) { return { x: l.x - dir * (FROM - go) * clamp01((l.e - 0.999) * 1000), y: l.y, r: l.r, color: l.color }; });
      SIX.forEach(function (q, i) { var since = i ? t - GO - TURN * (0.14 + 0.17 * i) : t - DONE - 0.3, big = ease(clamp01(since / 0.25));
        if (big > 0) cell(ctx, X(q.x + go), q.y, q.r * big * H.swell(since), q.color, 1); });
      wall(); face(true); lace(true); F.draw(looks, ['near']); places_(true);
    }
    return { duration: 5.0, frame: frame };
  };
})();
