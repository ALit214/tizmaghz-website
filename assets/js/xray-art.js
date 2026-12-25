(function () {
  'use strict';
  var ideas = window.pageArtIdeas = window.pageArtIdeas || {};
  ideas.xray = function (ctx, dir, kit) {
  var SIZE = kit.SIZE, TAU = kit.TAU, COLORS = kit.COLORS, seeded = kit.seeded, ease = kit.ease, clamp01 = kit.clamp01, rgb = kit.rgb,
      rgba = kit.rgba, mix = kit.mix, bez = kit.bez, cell = kit.cell, colony = kit.colony, family = kit.family, outline = kit.outline,
      arcLine = kit.arcLine, spaced = kit.spaced;
  function xr3Box(x0, y0, x1, y1, r) {
    return outline([[(x0 + x1) / 2, y0], [x1, y0, r], [x1, y1, r], [x0, y1, r], [x0, y0, r]], true);
  }
  function xr3Len(line) {
    var t = 0;
    for (var i = 1; i < line.length; i++) t += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    return t;
  }
  function xr3Beads(F, places, line, n, o) { F.beads(places, line, xr3Len(line) / n, o); }
  function xr3Swell(since) { return since > 0 ? 1 + 0.14 * Math.max(0, 1 - since / 0.4) * Math.sin(since * 14) : 1; }
  function xr3Lying(x, y, s) {
    return arcLine(140, 312, 19, 0.6, TAU - 0.6).concat(outline([[158, 302], [166, 292, 6], [332, 292, 12],
      [356, 310, 8], [426, 310, 4], [430, 288, 5], [446, 288, 5], [446, 333], [158, 333], [158, 322]], false))
      .map(function (p) { return [x + (p[0] - 215) * s, y + (p[1] - 333) * s]; });
  }
  function xr5Along(line, targets, counts) {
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
  }
  function xr4Table(ctx, dir, full) {
    var F = family(ctx, dir, 'coral'), rnd = seeded(73), X = F.X, places = [], tubeLit = full === 'lit', bed = full === 'bed' || tubeLit, TH = bed ? 25 : 20;
    var BX = 385, SX = 225, PT = 338;
    var GALLOWS = F.flip(outline([[439, F.FLOOR], [439, 159, 3], [151, 159, 5], [151, 139, 5], [459, 139, 5], [459, F.FLOOR]], false));
    xr3Beads(F, places, F.flip([[449, 453], [449, 149]]), 19, { rnd: rnd, from: 1.4, span: 0.4, r: 5.6, kind: 'col' });
    xr3Beads(F, places, F.flip([[433, 149], [161, 149]]), 17, { rnd: rnd, from: 1.8, span: 0.3, r: 5.6, kind: 'col' });
    var HT = 172, HB = 222, HW = 36, ST = 172, SB = 266, SW = 62;
    var HEAD0 = xr3Box(BX - HW, HT, BX + HW, HB, 8), HEADB = F.flip(HEAD0);
    var COLL = F.flip(xr3Box(BX - 15, HB, BX + 15, HB + 18, 3)), HANG1 = F.flip(xr3Box(BX - 5, 159, BX + 5, HT, 0)), RODS = [];
    spaced(HEAD0, xr3Len(HEAD0) / 14, true).forEach(function (p, k) {
      if (full) {
        if (k === 1 || k === 13) RODS.push(p.x);
        if (k === 6) COLL = F.flip(outline([[BX, HB], [p.x, HB], [p.x, HB + 18, 3], [2 * BX - p.x, HB + 18, 3], [2 * BX - p.x, HB]], true));
      } else
      if (k === 0 || (k >= 6 && k <= 8)) return;
      places.push({ x: X(p.x), y: p.y, r: 5.4, color: F.MAIN, arrive: 1.9 + 0.25 * p.s + rnd() * 0.06, late: true, kind: 'head' });
    });
    var SCREEN0 = xr3Box(SX - SW, ST, SX + SW, SB, 9), SCREEN = F.flip(SCREEN0), HANG2 = [];
    spaced(SCREEN0, xr3Len(SCREEN0) / 26, true).forEach(function (p, k) {
      if (full) { if (k === 2 || k === 24) RODS.push(p.x); }
      else
      if (k === 2 || k === 24) { HANG2.push(F.flip(xr3Box(p.x - 4, 159, p.x + 4, ST, 0))); return; }
      places.push({ x: X(p.x), y: p.y, r: 5.6, color: F.MAIN, arrive: 1.85 + 0.35 * p.s + rnd() * 0.06, late: true, kind: 'screen' });
    });
    var PLANK = F.flip(xr3Box(93, PT, 415, PT + TH, 6));
    var COLUMN = F.flip(xr3Box(244, PT + TH, 264, F.FLOOR, 0)), FOOT = F.flip(xr3Box(228, 464, 280, F.FLOOR, 3));
    var TRAY = F.flip(xr3Box(BX - 24, PT + TH, BX + 24, PT + TH + 8, 2));
    xr3Beads(F, places, F.flip([[254, 453], [254, PT + TH + 10]]), 5, { rnd: rnd, from: 1.5, span: 0.2, r: 5.6, kind: 'couch' });
    xr3Beads(F, places, F.flip([[103, PT + TH / 2], [405, PT + TH / 2]]), 19, { rnd: rnd, from: 1.7, span: 0.3, r: 5.6, kind: 'couch' });
    var LX = BX - (438 - 215) * 0.9, CUT = 333 - 8 / 0.9, LY = full && !bed ? PT - 7.5 : PT;
    function lay(p) { return [LX + (p[0] - 215) * 0.9, LY + (p[1] - 333) * 0.9]; }
    var SKIN = F.flip(xr3Lying(LX, LY, 0.9));
    if (full) xr5Along(xr3Lying(LX, LY, 0.9), [[140 + 19 * Math.cos(1.2), 312 + 19 * Math.sin(1.2)], [140 + 19 * Math.cos(1.2), 312 - 19 * Math.sin(1.2)],
      [158, 302], [166, 292], [420, 310], [427.66, 300.85], [430, 288], [446, 288], [446, 333]].concat(bed ? [[161.2, 333], [158, 322]] : [[158, 333]]).map(lay),
      [6, 1, 1, 21, 1, 1, 1, 3, 23, 1].concat(bed ? [1] : [])).forEach(function (p) {
      places.push({ x: X(p.x), y: p.y, r: 3.6, color: F.PALE, arrive: 1.85 + 0.3 * p.s + rnd() * 0.06, late: true, kind: 'body' });
    });
    else
    [arcLine(140, 312, 19, Math.PI - Math.asin((CUT - 312) / 19), TAU - 0.7),
     outline([[172, 292], [332, 292, 12], [356, 310, 8], [418, 310]], false),
     outline([[428.4, 300], [430, 288, 5], [446, 288, 5], [446, CUT]], false)].forEach(function (row) {
      row = row.map(lay);
      xr3Beads(F, places, F.flip(row), Math.round(xr3Len(row) / 10.6), { rnd: rnd, from: 1.85, span: 0.3, r: 3.6, color: F.PALE, kind: 'body' });
    });
    var FOOTTOP = LY - 45 * 0.9;
    for (var k = 0; k < 5; k++) {
      places.push({ x: X(BX + (k - 2) * 11.5), y: (HT + HB) / 2, r: 4, color: F.TONES[k], arrive: 2.2 + 0.05 * k, late: true, kind: 'ray', k: k });
    }
    var cells = colony(places, { seed: 47, r0: 6.5, step: 0.16 });
    var CY = (ST + SB) / 2;
    var TOE = [[42, -22, 8.2, 4.4], [43, -10.5, 7.4, 3.6], [40.5, 0.5, 7.4, 3.6], [36.5, 11, 7.4, 3.6], [31.5, 21, 7.4, 3.6]];
    var SMALL = [[-14, -6.5], [-14, 6.5], [-4.5, -11.5], [-4.5, 0], [-4.5, 11.5]], HEEL = { x: -33, r: 14 };
    function meet(a, b) {
      var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), u = (d * d + a[2] * a[2] - b[2] * b[2]) / (2 * d), h = Math.sqrt(a[2] * a[2] - u * u);
      var x = a[0] + dx * u / d + dy * h / d, y = a[1] + dy * u / d - dx * h / d;
      return { x: x, y: y };
    }
    function footShape() {
      ctx.beginPath();
      ctx.moveTo(SX + HEEL.x, CY + HEEL.r);
      ctx.arc(SX + HEEL.x, CY, HEEL.r, Math.PI / 2, 3 * Math.PI / 2);
      ctx.bezierCurveTo(SX - 10, CY - 16, SX + 15, CY - 29.5, SX + TOE[0][0], CY + TOE[0][1] - TOE[0][2]);
      var from = -Math.PI / 2;
      TOE.forEach(function (o, i) {
        var to = Math.PI / 2, next = null;
        if (i < 4) { next = meet(o, TOE[i + 1]); to = Math.atan2(next.y - o[1], next.x - o[0]); }
        ctx.arc(SX + o[0], CY + o[1], o[2], from, to);
        if (next) from = Math.atan2(next.y - TOE[i + 1][1], next.x - TOE[i + 1][0]);
      });
      ctx.bezierCurveTo(SX + 12, CY + 30, SX - 12, CY + 16, SX + HEEL.x, CY + HEEL.r);
      ctx.closePath();
    }
    var GO = 2.65, GAP = 0.12, FALL = 0.4, SHOW = 3.35;
    function picture(t, pic) {
      ctx.save();
      if (dir < 0) { ctx.translate(600, 0); ctx.scale(-1, 1); }
      footShape();
      ctx.fillStyle = 'rgba(239,232,248,' + 0.09 * pic + ')'; ctx.fill();
      ctx.strokeStyle = 'rgba(239,232,248,' + 0.42 * pic + ')'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + 0.9 * pic + ')'; ctx.lineCap = 'round';
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(SX - 37.5, CY); ctx.lineTo(SX - 29, CY); ctx.stroke();
      ctx.lineWidth = 2.8;
      TOE.forEach(function (o, i) {
        var a = ease(clamp01((t - SHOW - 0.1 - 0.12 * i) / 0.35));
        if (a <= 0) return;
        var x0 = 4, y0 = (i - 2) * 7, L = Math.hypot(o[0] - x0, o[1] - y0), ux = (o[0] - x0) / L, uy = (o[1] - y0) / L;
        var end = L - (o[3] + 4.6), toe = 0.42 * end, long = end - toe - 5.8;
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.9 * a + ')';
        ctx.beginPath();
        ctx.moveTo(SX + x0, CY + y0); ctx.lineTo(SX + x0 + ux * long, CY + y0 + uy * long);
        ctx.moveTo(SX + x0 + ux * (end - toe), CY + y0 + uy * (end - toe)); ctx.lineTo(SX + x0 + ux * end, CY + y0 + uy * end);
        ctx.stroke();
      });
      ctx.restore();
      SMALL.forEach(function (c) { cell(ctx, X(SX + c[0]), CY + c[1], 3.2, F.WHITE, pic); });
    }
    function frame(t) { ctx.save(); draw(Math.max(0, Math.min(5, t))); ctx.restore(); }
    function draw(t) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      F.ground(t);
      var a1 = clamp01((t - 2.0) / 0.5), looks = cells.draw(ctx, t);
      F.part(GALLOWS, a1, { solid: 0.7, fill: 0.13, edge: 0.5, open: true });
      F.draw(looks, ['col']);
      if (full && a1 > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.5 * a1 + ')'; ctx.lineWidth = 2.2; ctx.lineCap = 'butt';
        RODS.forEach(function (x) { ctx.beginPath(); ctx.moveTo(X(x), 159); ctx.lineTo(X(x), HT); ctx.stroke(); });
      }
      if (!full) F.part(HANG1, a1, { solid: 0.8, fill: 0.14, edge: 0.4 });
      HANG2.forEach(function (g) { F.part(g, a1, { solid: 0.8, fill: 0.14, edge: 0.4 }); });
      F.part(COLL, a1, { solid: 0.85, fill: 0.2, edge: 0.55 });
      F.part(HEADB, a1, { solid: 0.85, fill: 0.16, edge: 0.55 });
      F.part(SCREEN, a1, { solid: 0.9, fill: 0.06, edge: 0.55 });
      var pic = ease(clamp01((t - SHOW) / 0.5));
      if (a1 > 0 && pic > 0) picture(t, pic);
      F.draw(looks, ['screen', 'head']);
      F.part(FOOT, a1, { solid: 0.8, fill: 0.12, edge: 0.4 });
      F.part(COLUMN, a1, { solid: 0.8, fill: 0.12, edge: 0.4 });
      F.part(TRAY, a1, { solid: 0.8, fill: 0.2, edge: 0.45 });
      F.part(PLANK, a1, { solid: 0.8, fill: 0.16, edge: 0.55 });
      F.draw(looks, ['couch']);
      if (a1 > 0) {
        F.trace(SKIN, true); ctx.fillStyle = 'rgba(16,8,32,' + 0.85 * a1 + ')'; ctx.fill();
        ctx.fillStyle = 'rgba(239,232,248,' + 0.07 * a1 + ')'; ctx.fill();
        F.trace(SKIN, false); ctx.strokeStyle = 'rgba(239,232,248,' + 0.5 * a1 + ')'; ctx.lineWidth = 1.4; ctx.stroke();
      }
      F.draw(looks, ['body'], null, F.PATIENT);
      var REACH = FOOTTOP - (full ? 8 : 7);
      looks.forEach(function (l) {
        if (l.target.kind !== 'ray') return;
        var k = l.target.k, c = l.color, p = clamp01((t - GO - GAP * k) / FALL), x = X(BX + (k - 2) * 6);
        if (tubeLit) c = mix(F.PALE, l.target.color, ease(clamp01((t - 2.3 - 0.04 * k) / 0.25)));
        var on = t - (SHOW + 0.1 + 0.12 * k + 0.3), y = l.y + (REACH - l.y) * p;
        if ((!tubeLit || p > 0) && y > HB + 19) {
          ctx.strokeStyle = rgba(c, 0.5 * (1 - 0.5 * clamp01(on / 0.4))); ctx.lineWidth = 1.3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x, HB + 19); ctx.lineTo(x, y); ctx.stroke();
        }
        if (on < 0) {
          if (p < 1) { if (y < HB - 10.5 || (tubeLit && p <= 0)) cell(ctx, l.x, y, l.r, c, l.alpha); else if (y > HB + 23) cell(ctx, x, y, l.r, c, l.alpha); }
          else { var lit = 1 - clamp01((t - GO - GAP * k - FALL) / 0.3); if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; F.glow(x, FOOTTOP - 3, 16, 0.5 * lit); ctx.restore(); } }
          return;
        }
        var o = TOE[k];
        cell(ctx, X(SX + o[0]), CY + o[1], o[3] * clamp01(on / 0.15) * xr3Swell(on - 0.15), c, 1);
      });
    }
    return { duration: 5.0, frame: frame };
  }
  return xr4Table(ctx, dir, 'lit');
  };
})();
