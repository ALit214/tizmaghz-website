(function () {
'use strict';
if (!document.querySelector || !document.querySelector('[data-cg]')) return;
function makeChest(hidden) {
  'use strict';
  var SOFTER = 0, sq = Math.sqrt, abs = Math.abs, min = Math.min, max = Math.max, exp = Math.exp, PITCH = 27, SOFT = 50, FAT = -98, LUNG = -815, TOP = 142;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function cov(d, w) { var c = 0.5 - d / (w + SOFTER); return c < 0 ? 0 : c > 1 ? 1 : c; }
  function ell(x, y, a, b) { var u = x / a, v = y / b, k0 = sq(u * u + v * v), k1 = sq(u * u / (a * a) + v * v / (b * b));
    return k1 < 1e-9 ? -min(a, b) : k0 * (k0 - 1) / k1; }
  function ball(x, y, z, a, b, c) {
    var u = x / a, v = y / b, w = z / c, k0 = sq(u * u + v * v + w * w), k1 = sq(u * u / (a * a) + v * v / (b * b) + w * w / (c * c));
    return k1 < 1e-9 ? -min(a, b, c) : k0 * (k0 - 1) / k1; }
  function smin(a, b, k) { var h = k - abs(a - b); return min(a, b) - (h > 0 ? h * h / (4 * k) : 0); }
  function seg(x, y, z, s) {
    var px = x - s[0], py = y - s[1], pz = z - s[2], dx = s[3] - s[0], dy = s[4] - s[1], dz = s[5] - s[2],
        h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz));
    px -= dx * h; py -= dy * h; pz -= dz * h; return sq(px * px + py * py + pz * pz) - (s[6] + (s[7] - s[6]) * h);
  }
  var KEYS = [[-140, 160, 108, 101, 0, 2.5], [-60, 166, 111, 103, 0, 2.5], [0, 173, 115, 106, 0, 2.5], [60, 184, 115, 108, 0, 2.5], [106, 196, 107, 107, 0, 2.5], [128, 200, 97, 104, 0, 2.5], [142, 199, 92, 102, 0, 2.5]];
  var Z0 = -140, LINE = [];
  (function () {
    for (var z = Z0, i = 0; z <= 142; z += 0.5) {
      while (i < KEYS.length - 2 && z > KEYS[i + 1][0]) i++;
      var p0 = KEYS[max(0, i - 1)], p1 = KEYS[i], p2 = KEYS[i + 1], p3 = KEYS[min(KEYS.length - 1, i + 2)], h = p2[0] - p1[0], t = (z - p1[0]) / h, row = [];
      for (var k = 1; k < 6; k++) { var m1 = (p2[k] - p0[k]) / max(1, p2[0] - p0[0]) * h, m2 = (p3[k] - p1[k]) / max(1, p3[0] - p1[0]) * h, t2 = t * t,
          t3 = t2 * t;
        row.push((2 * t3 - 3 * t2 + 1) * p1[k] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[k] + (t3 - t2) * m2); }
      LINE.push(row);
    }
  })();
  function step(z, a, b) { var t = clamp((z - a) / (b - a)); return t * t * (3 - 2 * t); }
  function boxy(x, y, a, b) { var u = abs(x) / a, w = abs(y) / b, s = Math.cbrt(u * u * u + w * w * w), l = sq(x * x + y * y);
    return s > 1e-6 ? (s - 1) * l / s : -min(a, b); }
  function round(x, y, a, b) { var u = abs(x) / a, w = abs(y) / b, s = Math.pow(u * u * sq(u) + w * w * sq(w), 0.4), l = sq(x * x + y * y);
    return s > 1e-6 ? (s - 1) * l / s : -min(a, b); }
  function lower(x, y, z) {
    var knee = step(z, -655, -825), a = 160 - 8 * step(z, -140, -640) - 16 * knee, up = -108 + 8 * step(z, -140, -420) + 89 * knee, low = 101,
        mid = 0.5 * (up + low), half = 0.5 * (low - up), ease = step(z, -140, -260);
    var yc = mid * ease, v = y - yc, b = v < 0 ? half + (1 - ease) * (108 - half) : half + (1 - ease) * (101 - half),
        d = ease >= 1 ? boxy(x, v, a, b) : round(x, v, a, b) * (1 - ease) + (ease > 0 ? boxy(x, v, a, b) * ease : 0);
    if (z < -760 && y < 40) d += 13 * exp(-x * x / 220) * step(z, -760, -900);
    if (z < -1080) { d = max(d, -1205 - z);
      var fx = abs(abs(x) - 71) - 57, fy = abs(y + 8.5) - 109.5, fz = abs(z + 1197) - 47, r = 26, qx = max(fx + r, 0), qy = max(fy + r, 0), qz = max(fz + r, 0);
      d = smin(d, sq(qx * qx + qy * qy + qz * qz) + min(max(fx, fy, fz) + r, 0) - r, 16); }
    return d;
  }
  var BALL = [0, -1, 264, 93.5];
  function skin(x, y, z, far) {
    if (z < -140) return lower(x, y, z);
    var bz = z - BALL[2], by = y - BALL[1], ball = far || z < 150 ? 99 : sq(x * x + by * by + bz * bz) - BALL[3]; if (z > 230) return ball;
    var L = LINE[((min(142, z) - Z0) * 2) | 0], a = L[0], v = y - L[3], b = v < 0 ? L[1] : L[2], ax = abs(x);
    if (z < 150) { if (v < 0) { var q = (ax - 74) / 44, r = (z - 62) / 52, low = clamp((z + 138) / 40);
        b += 7 * exp(-q * q - r * r) - 5 * low * exp(-x * x / 500); } else b -= 6 * clamp((z + 138) / 40) * exp(-x * x / 260); }
    var u = ax / a, w = abs(v) / b; if ((u > 1.08 || w > 1.08) && !far) return min(12, ball);
    var s = Math.pow(u * u * sq(u) + w * w * sq(w), 0.4), len = sq(x * x + v * v), d = s > 1e-6 ? (s - 1) * len / s : -min(a, b);
    if (z > 122) { var end = z - 173, h = 50 - abs(d - end); d = max(d, end) + (h > 0 ? h * h / 200 : 0); if (ball < d) d = ball; } return d;
  }
  var TREE = [], seed = 23; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function grow(p, d, len, r, deep, hub) {
    var l = sq(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), u = [d[0] / l, d[1] / l, d[2] / l], q = [p[0] + u[0] * len, p[1] + u[1] * len, p[2] + u[2] * len];
    TREE.push([p[0], p[1], p[2], q[0], q[1], q[2], r, r * 0.8]); if (!deep) return;
    var out = [q[0] - hub[0], q[1] - hub[1], q[2] - hub[2]], o = sq(out[0] * out[0] + out[1] * out[1] + out[2] * out[2]);
    for (var i = 0; i < 2; i++) { var e = []; for (var k = 0; k < 3; k++) e.push(u[k] * 0.8 + out[k] / o * 0.45 + (rnd() - 0.5) * 1.35);
      grow(q, e, len * (0.76 + 0.2 * rnd()), max(0.95, r * (0.68 + 0.12 * rnd())), deep - 1, hub); }
  }
  [-1, 1].forEach(function (s) {
    var hub = [s * 31 + (s > 0 ? 9 : 0), 14, 2];
    [[1, -0.7, 0.25], [1, 0.5, 0.3], [0.7, 0.35, -0.9], [0.8, -0.35, -0.8], [0.6, -0.2, 1], [0.7, 0.5, 0.9], [1, 0.05, -0.2], [0.55, 0.9, -0.35], [0.5, -0.9, -0.1]].forEach(function (d) {
      grow([hub[0], hub[1] + d[1] * 6, hub[2] + d[2] * 8], [s * d[0], d[1], d[2]], 25, 4.6, 5, hub); });
  });
  function wall(z) { return z > 10 ? 1 - 0.40 * Math.pow((z - 10) / 125, 1.8) : 1 + 0.045 * clamp((10 - z) / 160); }
  var BLADE = [[70, 90, 128], [152, 60, 124], [94, 93, 34]], COLLAR = [[17, -76, 113, 84, -66, 131, 5.5, 5], [84, -66, 131, 152, -18, 139, 5, 6]],
      AIRWAY = [[-1, 14, 40, -40, 15, 10, 6.8, 5], [-1, 14, 40, 48, 17, 8, 6.2, 4.6]];
  var bn = (function () { var a = BLADE[0], b = BLADE[1], c = BLADE[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = sq(n[0] * n[0] + n[1] * n[1] + n[2] * n[2]);
    return n.map(function (k) { return k / l; }); })();
  function blade(ax, y, z) {
    var e = -1e9, a = BLADE; for (var i = 0; i < 3; i++) {
      var p = a[i], q = a[(i + 1) % 3], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], l = sq(dx * dx + dy * dy + dz * dz),
          cx = (dy * bn[2] - dz * bn[1]) / l, cy = (dz * bn[0] - dx * bn[2]) / l, cz = (dx * bn[1] - dy * bn[0]) / l;
      e = max(e, (ax - p[0]) * cx + (y - p[1]) * cy + (z - p[2]) * cz); }
    return max(e - 3, abs((ax - a[0][0]) * bn[0] + (y - a[0][1]) * bn[1] + (z - a[0][2]) * bn[2] + 4 * Math.sin((z - 34) / 30)) - 3.2);
  }
  var P = { d: 0, lung: 0, bone: 0, gristle: 0, blood: 0, air: 0 };
  function base(x, y, z) {
    P.lung = P.bone = P.gristle = P.blood = P.air = 0; var d = P.d = skin(x, y, z); if (d > 2) return z < TOP + 60 ? table(x, y) : -1000;
    var ax = abs(x), s = x < 0 ? -1 : 1, v = -1000 + (FAT + 1000) * cov(d, 1.8); if (d > -5) v += (15 - v) * cov(abs(d + 1.3) - 0.9, 1.4);
    if (z > TOP) { v += (SOFT - v) * cov(d + 9, 2);
      if (z < 236) { var t = 9 - 2 * clamp((z - TOP) / 40), ty = 14 - 24 * clamp((z - TOP) / 60); P.air = cov(ell(x, y - ty, t, t), 1.6);
        v += (-990 - v) * P.air; }
      spine(x, y, z); if (P.bone) v += (700 - v) * P.bone; return v; }
    var w = wall(z), A = 148 * w, B = 97 * w, hoop = ell(x, y, A, B), ang = Math.atan2(y, ax), inner = hoop + 7;
    if (d < -7 && inner > 0) {
      var m = max(d + 11 + 3 * Math.sin(3 * ang + 0.6), -hoop - 30); v += (SOFT + 8 - v) * cov(m, 2.4);
      if (hoop > 3) {
        var deep = cov(-hoop + 5, 4), cleft = min(abs(ang + 0.62 + 0.004 * hoop) * 120 - 0.5, abs(ang - 0.42 - 0.012 * hoop) * 125 - 0.6, abs(ang - 1.02 + 0.007 * hoop) * 118 - 0.4),
            sheet = min(abs(hoop - 11 - 1.8 * Math.sin(4 * ang)) - 0.8, abs(hoop - 21 - 2.6 * Math.sin(3 * ang + 1)) - 0.7);
        v += (FAT + 22 - v) * 0.85 * deep * cov(min(cleft, sheet), 2.2);
        if (z > 70) v += (FAT + 6 - v) * 0.92 * clamp((z - 70) / 14) * cov(ell(ax - 128, y - 4, 15, 26), 6);
      }
    }
    if (inner < 3) {
      v = SOFT + 4 * clamp((-60 - z) / 10);
      var dome = -64 - (s > 0 ? 10 : 0) - 46 * (Math.pow((ax - 66) / 82, 2) + Math.pow((y + 6) / 100, 2)),
          high = 126 - 0.0125 * (Math.pow(ax - 58 * w, 2) + 0.8 * Math.pow(y - 8, 2));
      var hx = x - 24, hy = y + 32, hz = z + 34 - 0.35 * hx, r0 = hx * 0.86 + hy * 0.5, r1 = -hx * 0.5 + hy * 0.86,
          k0 = sq(r0 * r0 / 4356 + r1 * r1 / 2209 + hz * hz / 3249), heart = (k0 - 1) * 50 + 3.4 * Math.sin(2 * Math.atan2(r1, r0) + 0.4) * clamp(k0 * 2);
      var wide = z > 0 ? 31 : 31 - 7 * clamp(-z / 25), mid = smin(ell(x - 4, y - 6, wide, 50), ell(x, y - 84, 33, 30), 26);
      mid = smin(mid, ell(x + 2, y + 84 * w, 13, 32), 24); if (z < 30) mid = smin(mid, heart, 14); if (z < 62) mid = smin(mid, ell(x - 21, y - 47, 13, 13), 5);
      var lg = max(inner, -mid, (dome - z) * 0.8, (z - high) * 0.8), lung = P.lung = cov(lg, 2);
      if (lung > 0) { v += (LUNG + 60 * clamp((y + 10) / 100) + 14 * Math.sin(x * 0.11 + z * 0.07) * Math.sin(y * 0.09 - z * 0.05) - v) * lung;
        var cleaves = abs(z + 6 + 0.75 * (y + 10) - (s > 0 ? 6 : 0)); if (cleaves < 3) v += 260 * lung * cov(cleaves - 0.5, 1.6); }
      if (z < 40 && heart < 12) {
        var hc = cov(heart, 2) * (1 - lung); if (z < dome + 26) hc *= clamp((z - dome + 6) / 10 + 0.0); P.blood = hc;
        v += (FAT + 12 - v) * cov(abs(heart - 4.4) - 1.7, 2) * (1 - lung) * 0.85 * clamp((40 - y) / 30);
        if (hc > 0) { v += (57 - v) * hc;
          var left = ball(r0 - 20, r1 - 8, hz + 2, 30, 17, 27), right = max(ball(r0 - 6, r1 + 15, hz, 42, 20, 34), -left - 0 + 0, 9 - left),
              back = ball(r0 + 34, r1 - 4, hz - 8, 20, 24, 26);
          v += (36 - v) * hc * cov(min(left, right, back), 4); var ditch = max(abs(r0 + 10 - 0.25 * r1) - 2.4, abs(heart + 5) - 7);
          v += (FAT + 25 - v) * 0.8 * hc * cov(ditch, 2.5); }
      }
      if (lung < 1) {
        if (z > 0) v += (FAT + 28 - v) * 0.75 * clamp(z / 16) * (1 - lung) * cov(max(ell(x - 4, y - 6, wide - 5, 45), 3 - ell(x - 9, y + 13, 14, 14), 3 - ell(x - 21, y - 47, 12.5, 12.5), 3 - ell(x + 24, y + 6, 9, 9)), 5);
        if (z > -12) { var g = cov(ell(x - 9, y + 13, 14, 14), 1.8) * clamp((64 - z) / 6) * clamp((z + 12) / 10),
            e = cov(ell(x + 24 + 0.1 * max(0, z - 40), y + 6, 9 - 0.05 * max(0, z - 40), 9 - 0.05 * max(0, z - 40)), 1.8) * clamp((z + 12) / 10) * clamp((104 - z) / 14);
          v += (44 - v) * max(g, e); P.blood = max(P.blood, g, e); }
        if (z < 62) { var ao = ell(x - 21, y - 47, 12.5, 12.5), f = cov(ao, 1.8); v += (FAT + 40 - v) * 0.7 * (1 - lung) * cov(abs(ao - 1.8) - 0.6, 2);
          v += (44 - v) * f; P.blood = max(P.blood, f); }
        else if (z < 106) { var q0 = sq((y - 17) * (y - 17) + (z - 60) * (z - 60)) - 30, q1 = x - 15 - 0.2 * (y - 17),
            arch = cov(sq(q0 * q0 + q1 * q1) - 12.5, 1.8);
          v += (44 - v) * arch; P.blood = max(P.blood, arch); }
        var pipe = z > 38 ? cov(ell(x + 1, y - 14, 9, 8), 1.6) : z > -2 ? cov(min(seg(x, y, z, AIRWAY[0]), seg(x, y, z, AIRWAY[1])), 1.6) : 0;
        if (pipe) { v += (-988 - v) * pipe; P.air = pipe; }
        if (z < dome) {
          if (x < 34 - 0.3 * (y + 20)) { v += (62 - v) * 0.9;
            v += (44 - v) * cov(abs(Math.sin(x * 0.045 + y * 0.02) * 40 + y * 0.6 - z * 0.3 + 20) - 2.2, 3) * clamp((-inner - 14) / 12); } else {
            var st = ball(x - 74, y + 26, z + 112, 44, 40, 30); v += (22 - v) * cov(st, 2.5); v += (-960 - v) * cov(max(st + 3, y + 34), 2); }
        }
      }
    }
    if (y > 40 && ax < 54) { spine(x, y, z);
      if (P.bone) { v += (92 - v) * P.gristle; v += (860 - v) * P.bone; v += (300 + 55 * Math.sin(x * 1.25 + y * 0.4) * Math.sin(y * 1.15 + z) - v) * P.core;
        } else v += (92 - v) * P.gristle;
      v += (28 - v) * cov(ell(x, y - 96, 8.8, 8), 1.8); }
    if (hoop > -8 && hoop < 9) {
      var sn = (y / B) / sq(x * x / (A * A) + y * y / (B * B) + 1e-9), zr = z + 47 * (1 - sn) + 9, rz = (zr - PITCH * Math.round(zr / PITCH)) * 0.86,
          rib = (sq(hoop * hoop / 15 + rz * rz / 42) - 1) * 3.9, soft = clamp((-sn - 0.46) / 0.12), ends = z + 62 + 0.62 * ax;
      if (sn < 0.1 && ends < 0) rib = max(rib, -ends * 0.8);
      if (!(ax < 22 && y > 0) && !(y < 0 && ax < 15)) {
        var r = cov(rib, 1.5); v += ((900 - 800 * soft) - v) * r; v += ((260 - 160 * soft) - v) * cov(rib + 2.4, 1.6); if (soft < 0.5) P.bone = max(P.bone, r);
        else P.gristle = max(P.gristle, r); }
    }
    if (y < -56 * w && ax < 34) { var up = clamp((z - 70) / 24), low = clamp((-8 - z) / 34),
        sb = max(Math.pow(Math.pow(ax / (16 + 11 * up - 11 * low), 3) + Math.pow(abs(y + 95 * w + 1) / 6, 3), 1 / 3) * 6 - 6, abs(z - 34) - 76),
            q2 = cov(sb, 1.6);
      v += (780 - v) * q2; v += (240 - v) * cov(sb + 2.2, 1.8); P.bone = max(P.bone, q2); }
    if (z > 24 && ax > 56 && y > 40 && hoop > 6) { var bl = cov(blade(ax, y, z), 1.6); if (bl) { v += (760 - v) * bl; P.bone = max(P.bone, bl); } }
    if (z > 96) { var cl = min(seg(ax, y, z, COLLAR[0]), seg(ax, y, z, COLLAR[1])), hu = ball(ax - 163, y - 6, z - 120, 21, 22, 22), c1 = cov(min(cl, hu), 1.6);
      if (c1) { v += (860 - v) * c1; v += (280 - v) * cov(min(cl + 1.9, hu + 2.6), 1.8); P.bone = max(P.bone, c1); } }
    return v;
  }
  function spine(x, y, z) {
    var up = clamp((z - 110) / 90), k = 1 - 0.34 * up, yc = 74 - 46 * up * up * (3 - 2 * up), X = x / k, Y = (y - yc) / k + 74, pitch = PITCH * (1 - 0.25 * up),
        zz = (z - pitch * Math.round(z / pitch)) / (1 - 0.25 * up), ab = abs(X);
    P.core = 0; if (ab > 48 || Y < 54 || z > 240) return;
    var wst = 1 + 0.0011 * zz * zz, body = max(ell(X, Y - 74, 20 * wst, 16.5), abs(zz) - 10); P.gristle = max(P.gristle, cov(ell(X, Y - 74, 20, 15.5), 1.8));
    var arch = min(max(smin(ell(ab - 15, Y - 93, 7, 9), abs(ell(X, Y - 96, 13, 12)) - 3.2, 5), abs(zz + 1) - 9), max(ell(X, Y - 117, 4, 13), abs(zz + 6) - 7), seg(ab, Y, zz, [15, 97, 1, 40, 106, 5, 5.4, 4.2])),
        bone = min(body, arch);
    P.bone = max(P.bone, cov(bone, 1.6)); P.core = cov(bone + 2.4, 1.9);
  }
  function table(x, y) { return -1000 + 640 * cov(abs(y - 127 + 0.00062 * x * x) - 1.5, 1.8) * (abs(x) < 196 ? 1 : 0); }
  function cut(w, h, o, du, dv, out, tint, inside) {
    out = out || new Float32Array(w * h); var L = new Float32Array(w * h), n = 0, i, j;
    for (j = 0; j < h; j++) for (i = 0; i < w; i++, n++) {
      out[n] = base(o[0] + i * du[0] + j * dv[0], o[1] + i * du[1] + j * dv[1], o[2] + i * du[2] + j * dv[2]); L[n] = P.lung;
      if (inside) inside[n] = cov(P.d + SOFTER * 0.3, 1.6); if (tint) tint[n] = P.bone > 0.5 ? 3 : P.blood > 0.5 ? 2 : P.lung > 0.5 ? 1 : 0; }
    var U = du[0] * du[0] + du[1] * du[1] + du[2] * du[2], V = dv[0] * dv[0] + dv[1] * dv[1] + dv[2] * dv[2],
        N = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], nl = sq(N[0] * N[0] + N[1] * N[1] + N[2] * N[2]);
    function lay(p) { var a = p[0] - o[0], b = p[1] - o[1], c = p[2] - o[2];
      return [(a * du[0] + b * du[1] + c * du[2]) / U, (a * dv[0] + b * dv[1] + c * dv[2]) / V, (a * N[0] + b * N[1] + c * N[2]) / nl]; }
    function each(p, q, r, f) {
      var A = lay(p), B = lay(q); if (min(A[2], B[2]) > r + 2 || max(A[2], B[2]) < -r - 2) return;
      var ru = (r + 2) / sq(U), rv = (r + 2) / sq(V), i0 = max(0, Math.floor(min(A[0], B[0]) - ru)), i1 = min(w - 1, Math.ceil(max(A[0], B[0]) + ru)),
          j0 = max(0, Math.floor(min(A[1], B[1]) - rv)), j1 = min(h - 1, Math.ceil(max(A[1], B[1]) + rv));
      for (var jj = j0; jj <= j1; jj++) for (var ii = i0; ii <= i1;
      ii++) f(jj * w + ii, o[0] + ii * du[0] + jj * dv[0], o[1] + ii * du[1] + jj * dv[1], o[2] + ii * du[2] + jj * dv[2]);
    }
    TREE.forEach(function (s) { each([s[0], s[1], s[2]], [s[3], s[4], s[5]], s[6], function (k, x, y, z) {
        if (L[k] > 0) out[k] += (SOFT - 15 - out[k]) * cov(seg(x, y, z, s), 1.7) * L[k]; }); });
    hidden.forEach(function (q) { each([q.x, q.y, q.z], [q.x, q.y, q.z], q.r, function (k, x, y, z) {
        var m = sq((x - q.x) * (x - q.x) + (y - q.y) * (y - q.y) + (z - q.z) * (z - q.z)); out[k] += (q.body - out[k]) * cov(m - q.r, 1.4);
        out[k] += (q.core - out[k]) * cov(m - q.r * 0.38, 1.4); }); });
    return out;
  }
  return { cut: cut, base: base, soften: function (v) { SOFTER = v; }, parts: P, tree: TREE, seg: seg, cov: cov, skin: skin, ball: BALL, top: TOP };
}
function makePerson(chest) {
  'use strict';
  var YAW = 0.95, PITCH = 0.4, c = Math.cos(YAW), s = Math.sin(YAW), p = Math.cos(PITCH), q = Math.sin(PITCH), LX = -s * p, LY = q, LZ = c * p,
      sqrt = Math.sqrt,
      skin = chest.skin, BALL = chest.ball, TABLE = 110;
  function unit(a) { var l = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]); return [a[0] / l, a[1] / l, a[2] / l]; } var SUN = unit([0.16, -0.9, -0.4]);
  function tone(nx, ny, nz, y, out, k) {
    var light = nx * SUN[0] + ny * SUN[1] + nz * SUN[2], v = 0.5 + 0.5 * light, t = (v - 0.52) / 0.48, low = y > 56 ? (y - 56) / 60 : 0;
    t = t < -0.6 ? -0.6 : t;
    t -= 0.34 * low * low;
    if (t > 0) { out[k] = 164 + 38 * t; out[k + 1] = 149 + 41 * t; out[k + 2] = 204 + 27 * t; } else {
      out[k] = 164 + 62 * t; out[k + 1] = 149 + 64 * t; out[k + 2] = 204 + 48 * t; }
  }
  function view(mm, u0, v0, u1, v1, deep) {
    var W = Math.ceil((u1 - u0) / mm), H = Math.ceil((v1 - v0) / mm), n = W * H;
    return { mm: mm, u0: u0, v0: v0, W: W, H: H, at: 0, rgb: new Uint8ClampedArray(n * 4), z: new Float32Array(n), shade: new Uint8Array(n), near: deep ? new Float32Array(n) : null,
        far: deep ? new Float32Array(n) : null, deep: deep }; }
  var EDGE = 142, ARM = [[104, 0, 130, 46], [196, 26, 330, 42], [120, 42, 520, 34]];
  function bone(x, y, z, A, B) {
    var a = B[0] - A[0], b = B[1] - A[1], e = B[2] - A[2], h = ((x - A[0]) * a + (y - A[1]) * b + (z - A[2]) * e) / (a * a + b * b + e * e);
    h = h < 0 ? 0 : h > 1 ? 1 : h; x -= A[0] + a * h; y -= A[1] + b * h; z -= A[2] + e * h;
    return sqrt(x * x + y * y + z * z) - A[3] - (B[3] - A[3]) * h;
  }
  function melt(a, b, k) { var h = k - Math.abs(a - b); return Math.min(a, b) - (h > 0 ? h * h / (4 * k) : 0); }
  function rest(x, y, z) {
    var ax = Math.abs(x), by = y - BALL[1], bz = z - BALL[2], d = melt(bone(ax, y, z, ARM[0], ARM[1]), bone(ax, y, z, ARM[1], ARM[2]), 16);
    if (z < 215) d = melt(d, skin(x, y, z, true), 40);
    return Math.min(d, sqrt(x * x + by * by + bz * bz) - BALL[3]);
  }
  function piece(V) {
    var m = V.mm, u1 = 0, v0 = -175, v1 = 0;
    [1, -1].forEach(function (side) {
      ARM.concat([BALL]).forEach(function (w) {
        var u = side * w[0] * c + w[2] * s, v = w[1] * p - (w[2] * c - side * w[0] * s) * q; u1 = Math.max(u1, u + w[3] + 48); v0 = Math.min(v0, v - w[3] - 3);
        v1 = Math.max(v1, v + (TABLE - w[1]) * p + 45); }); });
    var i = Math.floor((4 - V.u0) / m), j = Math.floor((v0 - V.v0) / m), R = view(m, V.u0 + i * m, V.v0 + j * m, u1, v1, false); R.i = i; R.j = j; return R;
  }
  function pieceRow(V, j) {
    var mm = V.mm, v = V.v0 + (j + 0.5) * mm, k = j * V.W;
    for (var i = 0; i < V.W; i++, k++) {
      var u = V.u0 + (i + 0.5) * mm, ox = u * c + v * s * q, oy = v * p, oz = u * s - v * c * q, e = k * 4, tt = (TABLE - oy) / LY, sx = Math.abs(ox + tt * LX),
          sz = oz + tt * LZ, t = (EDGE - oz) / LZ, end = Math.min(tt + 2, (640 - oz) / LZ), least = 99, close = t, d;
      if (sz > 100) { d = Math.min(bone(sx, 0, sz, [ARM[0][0], 0, ARM[0][2], ARM[0][3] - 18], [ARM[1][0], 0, ARM[1][2], ARM[1][3] - 14]), bone(sx, 0, sz, [ARM[1][0], 0, ARM[1][2], ARM[1][3] - 14], [ARM[2][0], 0, ARM[2][2], ARM[2][3] - 12]));
        var wx = Math.max(0, sx - 149), wz = Math.max(0, sz - 123),
            b = Math.min(sqrt(wx * wx + wz * wz) - 50, sqrt(sx * sx + (sz - BALL[2]) * (sz - BALL[2])) - 62);
        V.shade[k] = Math.max(0, 150 * (d < 0 ? 1 : Math.exp(-d / 17)) - 150 * (b < 0 ? 1 : Math.exp(-b / 17))); }
      var flat = 0.5 - rest(ox + t * LX, oy + t * LY, EDGE) / mm; flat = flat < 0 ? 0 : flat > 1 ? 1 : flat;
      if (flat < 1) { while (t < end) {
          d = rest(ox + t * LX, oy + t * LY, oz + t * LZ); if (d < least) { least = d; close = t; } if (d < 0.05) break; t += d < 0.7 ? 0.5 : d * 0.7; }
        var a = least < 0.05 ? 1 : 0.5 - least / mm; if (a < 0.01) a = 0; if (!a && !flat) continue;
        if (a) { var X = ox + close * LX, Y = oy + close * LY, Z = Math.max(EDGE + 1, oz + close * LZ), nx = rest(X + 1, Y, Z) - rest(X - 1, Y, Z),
            ny = rest(X, Y + 1, Z) - rest(X, Y - 1, Z), nz = rest(X, Y, Z + 1) - rest(X, Y, Z - 1), l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
          tone(nx / l, ny / l, nz / l, Y, V.rgb, e); V.z[k] = close; } else flat = 1;
        V.rgb[e + 3] = 255 * Math.max(a > 1 ? 1 : a, flat); } else V.rgb[e + 3] = 255;
      if (flat > 0.5) V.z[k] = (EDGE - oz) / LZ;
      if (flat) { V.rgb[e] += (150 - V.rgb[e]) * flat; V.rgb[e + 1] += (134 - V.rgb[e + 1]) * flat; V.rgb[e + 2] += (200 - V.rgb[e + 2]) * flat; }
    }
  }
  function row(V, j) {
    var mm = V.mm, v = V.v0 + (j + 0.5) * mm, k = j * V.W, was = -1, out = -1;
    for (var i = 0; i < V.W; i++, k++) {
      var u = V.u0 + (i + 0.5) * mm, ox = u * c + v * s * q, oy = v * p, oz = u * s - v * c * q, e = k * 4;
      var tt = (TABLE - oy) / LY, sx = ox + tt * LX, sz = oz + tt * LZ, sd = 99;
      if (sx > -270 && sx < 270 && sz > -1300 && sz < 400) {
        var wx = Math.max(0, Math.abs(sx) - 149), wz = Math.max(0, sz - 123); sd = sz > 122 ? sqrt(wx * wx + wz * wz) - 50 : skin(sx, 84, sz, true);
        var hd = sqrt(sx * sx + (sz - BALL[2]) * (sz - BALL[2])) - 62; if (hd < sd) sd = hd; }
      V.shade[k] = sd < 0 ? 150 : 150 * Math.exp(-sd / 17);
      var a = (206 - ox) / LX, t1 = (-206 - ox) / LX, y0 = (-126 - oy) / LY, y1 = (112 - oy) / LY, z0 = (-1250 - oz) / LZ, z1 = (EDGE - oz) / LZ,
          t = Math.max(a, y0, z0), end = Math.min(t1, y1, z1), least = 99, hit = 0, d = 99, back = t, close = t, g;
      if (was > 0 && (d = skin(ox + (was - 14) * LX, oy + (was - 14) * LY, oz + (was - 14) * LZ, true)) > 0 && was - 14 > t) t = back = was - 14; was = -1;
      while (t < end) { d = skin(ox + t * LX, oy + t * LY, oz + t * LZ, true); if (d < least) { least = d; close = t; } if (d < 0.05) { hit = 1; break; }
        back = t; g = d * 0.62; t += g < 0.5 ? 0.5 : g > 60 ? 60 : g; }
      if (!hit) { var cover = 0.5 - least / mm; if (cover <= 0.01) continue; hit = cover; t = close; } else {
        var lo = back, hi = t; for (var n = 0; n < 5; n++) {
          var h = (lo + hi) / 2; if (skin(ox + h * LX, oy + h * LY, oz + h * LZ, true) < 0) hi = h; else lo = h; }
        t = hi; if (V.deep || oz + t * LZ > -980) was = t;
        if (V.near) { V.near[k] = t; var x = t + 2, deepest = 0;
          if (out > t + 30 && skin(ox + (out - 14) * LX, oy + (out - 14) * LY, oz + (out - 14) * LZ, true) < 0) {
            x = out - 14; deepest = -9; } while (x < end) {
            d = skin(ox + x * LX, oy + x * LY, oz + x * LZ, true); if (d > 0) break; if (d < deepest) deepest = d; g = -d * 0.7; x += g < 0.8 ? 0.8 : g; }
          V.far[k] = out = Math.min(x, z1); if (deepest > -mm / 2) hit = Math.min(1, 0.5 - deepest / mm); }
      }
      if (hit < 1 && V.near && !V.near[k]) { V.near[k] = close - 1; V.far[k] = close + 1; }
      var X = ox + t * LX, Y = oy + t * LY, Z = oz + t * LZ, d0 = skin(X, Y, Z, true), nx = skin(X + 2, Y, Z, true) - skin(X - 2, Y, Z, true),
          ny = skin(X, Y + 2, Z, true) - skin(X, Y - 2, Z, true), nz = (skin(X, Y, Z + 5, true) - skin(X, Y, Z - 5, true)) * 0.4,
              l = sqrt(nx * nx + ny * ny + nz * nz) || 1;
      tone(nx / l, ny / l, nz / l, Y, V.rgb, e); V.rgb[e + 3] = 255 * hit; V.z[k] = t;
    }
  }
  function liner(A, B, wide) {
    var W = A.W, H = A.H, STEP = 16, z = new Float32Array(W * H), d = new Float32Array(W * H), at = 0;
    function less(k, m, by) { if (d[m] + by < d[k] && Math.abs(z[k] - z[m]) < STEP) d[k] = d[m] + by; }
    function sweep(j, up) {
      for (var n = 0; n < W; n++) { var i = up ? W - 1 - n : n, k = j * W + i, s = up ? 1 : -1, r = k + s * W;
        if (n) less(k, k + s, 1); if (up ? j < H - 1 : j) { less(k, r, 1); if (i) less(k, r - 1, 1.41); if (i < W - 1) less(k, r + 1, 1.41); } }
    }
    function paint(V, j, di, dj) {
      if (j >= V.H || j + dj < 0 || j + dj >= H) return;
      for (var i = Math.max(0, -di), e = (j * V.W + i) * 4, k = (j + dj) * W + i + di; i < V.W && i + di < W; i++, k++, e += 4) {
        var a = wide - d[k]; if (a > 0) { a = 0.7 * (a > 1 ? 1 : a); V.rgb[e] += (236 - V.rgb[e]) * a; V.rgb[e + 1] += (224 - V.rgb[e + 1]) * a; V.rgb[e + 2] += (255 - V.rgb[e + 2]) * a; } }
    }
    var PASS = [
      function (j) { for (var i = 0, k = j * W, y = j - B.j; i < W; i++, k++) { var x = i - B.i, m = y * B.W + x; d[k] = 99;
        z[k] = A.rgb[k * 4 + 3] > 127 ? A.z[k] : x >= 0 && y >= 0 && x < B.W && y < B.H && B.rgb[m * 4 + 3] > 127 ? B.z[m] : 1e6; } },
      function (j) { for (var i = 0, k = j * W; i < W; i++, k++) { var a = i < W - 1 ? z[k + 1] - z[k] : 0, b = j < H - 1 ? z[k + W] - z[k] : 0;
        if (a > STEP || b > STEP) d[k] = 0; if (a < -STEP) d[k + 1] = 0; if (b < -STEP) d[k + W] = 0; } },
      function (j) { sweep(j); }, function (j) { sweep(H - 1 - j, true); }, function (j) { paint(A, j, 0, 0); paint(B, j, B.i, B.j); }];
    return function () { PASS[at / H | 0](at % H); return ++at === PASS.length * H; };
  }
  function sheet(V) { var k = document.createElement('canvas'); k.width = V.W; k.height = V.H; return k; }
  function lay(V, data) { var k = sheet(V); k.getContext('2d').putImageData(new ImageData(data, V.W, V.H), 0, 0); return k; }
  function dim(V) { var o = new Uint8ClampedArray(V.W * V.H * 4);
    for (var k = 0; k < V.shade.length; k++) { o[k * 4] = 20; o[k * 4 + 1] = 11; o[k * 4 + 2] = 38; o[k * 4 + 3] = V.shade[k]; } return lay(V, o); }
  var whole, chestView, far, by, cut, cutData, dark, darkData, last = '';
  function size(a, b) { whole = view(a, -1110, -236, 560, 440, false); chestView = view(b, -400, -215, 400, 235, true); far = piece(whole);
    by = piece(chestView); }
  function join(V, list) { var k = sheet(V), g = k.getContext('2d'); list.forEach(function (w) { g.drawImage(w[0], w[1] || 0, w[2] || 0); }); return k; }
  function work(ms) {
    var t = Date.now(); if (!whole) size(1.25, 0.9);
    function made(V, line) { while (V.at < V.H) { line(V, V.at++); if (Date.now() - t > ms) return false; } return true; }
    function lined(A, B, mm) { if (A.paper) return true; if (!A.line) A.line = liner(A, B, mm / A.mm);
      while (!A.line()) if (Date.now() - t > ms) return false;
      [A, B].forEach(function (V) { V.paper = lay(V, V.rgb); V.dark = dim(V); V.z = null; }); A.line = null; return true; }
    if (!made(far, pieceRow) || !made(whole, row) || !lined(whole, far, 3.4)) return false;
    if (!whole.all) { whole.all = join(whole, [[far.paper, far.i, far.j], [whole.paper]]); whole.dark = join(whole, [[whole.dark], [far.dark, far.i, far.j]]); }
    if (!made(by, pieceRow) || !made(chestView, row) || !lined(chestView, by, 1.5)) return false;
    if (!cut) { cut = sheet(chestView); cutData = cut.getContext('2d').createImageData(chestView.W, chestView.H); dark = sheet(chestView);
      darkData = dark.getContext('2d').createImageData(chestView.W, chestView.H);
      for (var i = 0; i < darkData.data.length; i += 4) { darkData.data[i] = 20; darkData.data[i + 1] = 11; darkData.data[i + 2] = 38; } last = ''; }
    return true;
  }
  function camera(cx, cy, scale, mid) {
    mid = mid || [0, 0, 0]; var f = function (x, y, z) {
      x -= mid[0]; y -= mid[1]; z -= mid[2]; return [cx + scale * (x * c + z * s), cy + scale * (y * p - (z * c - x * s) * q)]; };
    f.ax = [scale * c, scale * s * q]; f.ay = [0, scale * p]; f.az = [scale * s, -scale * c * q]; f.scale = scale; f.o = f(0, 0, 0); return f;
  }
  function put(ctx, cam, V, paper) {
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(paper, cam.o[0] + V.u0 * cam.scale, cam.o[1] + V.v0 * cam.scale, V.W * V.mm * cam.scale, V.H * V.mm * cam.scale); }
  function open(n, d, low) {
    var V = chestView, key = n.join() + d.toFixed(2) + low; if (key === last) return cut; last = key;
    var o = cutData.data, h = darkData.data, nf = n[0] * LX + n[1] * LY + n[2] * LZ, nu = (n[0] * c + n[2] * s) / nf,
        nv = (n[0] * s * q + n[1] * p - n[2] * c * q) / nf, d0 = d / nf, lu = s / LZ, lv = -c * q / LZ, l0 = low / LZ, soft = 1 / (2 * V.mm), k = 0, e = 0,
            from = n[2] ? d : low, side = n[0] ? d : 999;
    for (var j = 0; j < V.H; j++) {
      var v = V.v0 + (j + 0.5) * V.mm, tt = (TABLE - v * p) / q, tx = v * s * q + tt * LX, tz = -v * c * q + tt * LZ;
      for (var i = 0; i < V.W; i++, k++, e += 4) {
      var u = V.u0 + (i + 0.5) * V.mm, sh = V.shade[k];
      if (sh) { var fz = (tz + u * s - from) / 26 + 0.7, fx = (side - tx - u * c) / 26 + 0.7;
        sh *= fz <= 0 || fx <= 0 ? 0 : (fz < 1 ? fz : 1) * (fx < 1 ? fx : 1); }
      h[e + 3] = sh;
      var a = V.rgb[e + 3]; if (!a) { o[e + 3] = 0; continue; } var t = d0 - u * nu - v * nv, tl = l0 - u * lu - v * lv; if (tl > t) t = tl;
      var near = V.near[k], far = V.far[k];
      if (near >= t) { o[e] = V.rgb[e]; o[e + 1] = V.rgb[e + 1]; o[e + 2] = V.rgb[e + 2]; o[e + 3] = a; } else {
        var w = (far - t) * soft; if (w <= 0) { o[e + 3] = 0; continue; } o[e] = 150; o[e + 1] = 134; o[e + 2] = 200; o[e + 3] = w > 1 ? a : a * w; }
    } }
    cut.getContext('2d').putImageData(cutData, 0, 0); dark.getContext('2d').putImageData(darkData, 0, 0); return cut;
  }
  return { work: work, size: size, camera: camera, ready: function (near) { return !!(near ? cut : whole && whole.all); },
    whole: function (ctx, cam) { if (whole && whole.all) put(ctx, cam, whole, whole.all); }, shadow: function (ctx, cam) {
      if (whole && whole.all) put(ctx, cam, whole, whole.dark); },
    open: open, dark: function (ctx, cam) { put(ctx, cam, chestView, dark); put(ctx, cam, by, by.dark); }, cut: function (ctx, cam) {
      put(ctx, cam, by, by.paper); put(ctx, cam, chestView, cut); }, yaw: YAW, pitch: PITCH, look: [LX, LY, LZ] };
}
(function () {
  'use strict';
  var doc = document, root = doc.querySelector('[data-cg]'); if (!root) return;
  var T = JSON.parse(doc.getElementById('site-data').textContent).cells, TAU = Math.PI * 2;
  var TEAL = [94, 214, 200], CORAL = [255, 138, 120], PINK = [240, 122, 190], GOLD = [230, 195, 106], VIOLET = [185, 140, 255], PEARL = [236, 226, 255];
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function $(s, el) { return (el || doc).querySelector(s); }
  function $all(s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); }
  function on(el, t, f) { if (el) el.addEventListener(t, f, false); }
  function num(n) { return String(n).replace(/\d/g, function (d) { return T.digits[+d]; }).replace('-', '\u2212'); }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function secs() { return performance.now() / 1000; }
  function sheet(w, h) { var c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }
  var live = $('[data-announce]'), saying = 0;
  function announce(text) { if (!live || !text) return; clearTimeout(saying); live.textContent = '';
    saying = setTimeout(function () { live.textContent = text; }, 150); }
  function stage(canvas, high, draw) {
    var ctx = canvas.getContext('2d'), asked = 0, near = !window.IntersectionObserver, me = { px: 1, ask: ask };
    function paint(now) {
      asked = 0; var css = canvas.clientWidth || 640, w = Math.max(320, Math.min(1920, Math.round(css * Math.min(3, window.devicePixelRatio || 1)))),
          h = Math.round(w * high / 640);
      me.px = 640 / css;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(w / 640, 0, 0, w / 640, 0, 0); ctx.clearRect(0, 0, 640, high); if (draw(ctx, now / 1000, w / 640)) ask();
    }
    function ask() { if (!asked) asked = near ? requestAnimationFrame(paint) : -1; }
    if (window.IntersectionObserver) new IntersectionObserver(function (list) {
      near = list[list.length - 1].isIntersecting; if (near && asked === -1) { asked = 0; ask(); } }, { rootMargin: '120px' }).observe(canvas);
    if (window.ResizeObserver) new ResizeObserver(ask).observe(canvas); else on(window, 'resize', ask);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(ask);
    ask(); return me;
  }
  function movers(start) {
    var all = {}, k; for (k in start) all[k] = { a: start[k], b: start[k], t: 0, d: 0 };
    return {
      set: function (n, to, d, wait) {
        var m = all[n], now = secs(); if (reduce.matches) { d = 0; wait = 0; }
        all[n] = { a: m ? this.get(n, now) : to, b: to, t: now + (wait || 0), d: d || 0 }; },
      get: function (n, now) { var m = all[n]; if (now >= m.t + m.d) return m.b; if (now <= m.t) return m.a; return mix(m.a, m.b, ease((now - m.t) / m.d)); },
      busy: function (now) { for (var n in all) if (now < all[n].t + all[n].d + 0.02) return true; return false; },
      end: function () { for (var n in all) { all[n].a = all[n].b; all[n].d = 0; all[n].t = 0; } }
    };
  }
  function cell(ctx, x, y, r, c, a) {
    if (r <= 0) return; ctx.save(); ctx.globalAlpha *= a == null ? 1 : a; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = rgba(c, 1);
    ctx.shadowColor = rgba(c, 0.9); ctx.shadowBlur = r * 1.6; ctx.fill(); ctx.shadowBlur = 0;
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(20,8,40,0.28)'); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.08, y + r * 0.1, r * 0.4, 0, TAU); ctx.fillStyle = 'rgba(24,10,44,0.5)'; ctx.fill(); ctx.restore();
  }
  function wording(el, text) {
    el.textContent = '';
    text.split(/\b([A-Za-z]-[A-Za-z]{2,})/).forEach(function (t, i) {
      var o = doc.createTextNode(t); if (i % 2) { o = doc.createElement('span'); o.className = 'nb'; o.textContent = t; } if (t) el.appendChild(o); });
  }
  function pop(since) { return since <= 0 ? 0 : since > 0.6 ? 1 : ease(since / 0.25) * (1 + 0.16 * Math.max(0, 1 - since / 0.6) * Math.sin(since * 13)); }
  function box(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function write(ctx, text, x, y, size, a, how, weight) {
    ctx.font = (weight || 600) + ' ' + size + 'px ' + T.font; ctx.textAlign = how || 'center'; ctx.textBaseline = 'middle'; ctx.direction = T.dir;
    ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.34; ctx.strokeStyle = 'rgba(16,8,32,' + 0.9 * a + ')'; ctx.strokeText(text, x, y);
    ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fillText(text, x, y); }
  function label(ctx, text, x, y, tx, ty, size, a, how) {
    if (a <= 0.01) return; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty); ctx.strokeStyle = 'rgba(255,255,255,' + 0.7 * a + ')'; ctx.lineWidth = 1.4;
    ctx.stroke(); ctx.beginPath(); ctx.arc(tx, ty, 2.8, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fill();
    write(ctx, text, x + (how === 'left' ? 5 : how === 'right' ? -5 : 0), y + (how === 'left' || how === 'right' ? 0 : ty > y ? -size * 0.72 : size * 0.72), size, a, how); }
  function placeRing(ctx, spots, put, r, px) {
    var b = doc.activeElement; if (!b || !spots.contains(b)) return; try { if (!b.matches(':focus-visible')) return; } catch (x) { }
    var q = b.getAttribute('data-xy').split(' ').map(Number), p = put(q[0], q[1]); r += Math.max(8, 5 * px);
    [[6, 'rgba(16,8,32,0.92)'], [3, '#E6C36A']].forEach(function (w) {
      ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.lineWidth = w[0] * px; ctx.strokeStyle = w[1]; ctx.stroke(); }); }
  function ringed(spots, pic) { spots.classList.add('is-drawn'); on(spots, 'focusin', function () { pic.ask(); });
    on(spots, 'focusout', function () { pic.ask(); }); }
  function rings(ctx, x, y, t, long) {
    if (t > long) return false; for (var k = 0; k < 2; k++) {
      var e = (t * 0.9 + k * 0.5) % 1; ctx.beginPath(); ctx.arc(x, y, 14 + 40 * (1 - e), 0, TAU);
      ctx.strokeStyle = 'rgba(255,255,255,' + 0.85 * e * clamp((long - t) / 0.4) + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    return true; }
  function press(group, b) { group.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); }
  function stars(el, n) { $all('.lx-star', el).forEach(function (s, i) { s.classList.toggle('is-on', i < n); }); }
  var Z = -27, LAST = { x: 92, y: 6, z: Z, r: 11, body: -330, core: 60, c: VIOLET };
  var HIDDEN = [{ key: 'lungs', x: -84, y: 22, z: Z, r: 8.5, body: -590, core: -400, c: TEAL }, {
    key: 'soft', x: 34, y: -42, z: Z, r: 8.5, body: 96, core: 118, c: CORAL }, { key: 'bones', x: 0, y: 74, z: Z, r: 7.6, body: 640, core: 900, c: GOLD }];
  var ROWS = [
    { key: 'across', c: GOLD, cells: [[-92, 22, 84], [-50, -10, 84], [-2, -27, 84], [46, -10, 84], [88, 22, 84]] },
    { key: 'front', c: TEAL, cells: [[-58, 36, 100], [-76, 36, 62], [-92, 36, 26], [-104, 36, -10], [-112, 36, -46]] },
    { key: 'side', c: CORAL, cells: [[84, -46, 66], [84, -20, 40], [84, 6, 14], [84, 32, -12], [84, 58, -38]] }];
  var chest = makeChest(HIDDEN), turned = makeChest([LAST]), plain = makeChest([]), person = makePerson(plain), wanted = 0;
  function build() { if (wanted) return; wanted = 1; person.size(1.25, window.devicePixelRatio > 1.4 ? 0.72 : 0.95); var had = 0;
    (function go() { var all = person.work(10), n = person.ready() + person.ready(true); if (!all) requestAnimationFrame(go);
      if (n !== had) { had = n; asks.forEach(function (f) { f(); }); } })(); }
  var asks = []; window.cgReady = function () { return person.ready() && person.ready(true); };
  function grain(v, amount) { var s = 7; for (var n = 0; n < v.length; n++) { s = (s * 16807) % 2147483647; v[n] += (s / 2147483647 - 0.5) * amount; }
    return v; }
  function expose(v, inside, img, lo, hi) {
    var d = img.data, k = 255 / (hi - lo);
    for (var n = 0, m = 0; n < v.length; n++, m += 4) {
      var g = (v[n] - lo) * k; g = g < 6 ? 6 : g > 250 ? 250 : g; d[m] = g * 0.985; d[m + 1] = g * 0.97; d[m + 2] = g + 3; d[m + 3] = 255 * inside[n]; } }
  function slab(o, u, v, w, h, mm, from) {
    var W = Math.round(w / mm), H = Math.round(h / mm), inside = new Float32Array(W * H), tint = new Uint8Array(W * H), body = from || chest, val;
    body.soften(mm > 1.2 ? mm - 0.6 : 0);
    val = body.cut(W, H, o, u.map(function (x) { return x * mm; }), v.map(function (x) { return x * mm; }), null, tint, inside); body.soften(0);
    return { W: W, H: H, v: grain(val, 22), inside: inside, tint: tint, paper: sheet(W, H) }; }
  function easel(o, u, v, w, h, mm) {
    var W = Math.round(w / mm), H = Math.round(h / mm), val = new Float32Array(W * H), inside = new Float32Array(W * H), tint = new Uint8Array(W * H),
        du = u.map(function (x) { return x * mm; }), dv = v.map(function (x) { return x * mm; }), at = 0;
    return {
      go: function (ms) { var t = performance.now();
        while (at < H) { var n = Math.min(6, H - at), a = at * W, b = a + n * W; chest.soften(mm > 1.2 ? mm - 0.6 : 0);
          chest.cut(W, n, o.map(function (x, i) { return x + at * dv[i]; }), du, dv, val.subarray(a, b), tint.subarray(a, b), inside.subarray(a, b));
          chest.soften(0); at += n; if (performance.now() - t > ms) break; }
        return at >= H; },
      slab: function () { return { W: W, H: H, v: grain(val, 22), inside: inside, tint: tint, paper: sheet(W, H) }; }
    };
  }
  function print(s, lo, hi) { var c = s.paper.getContext('2d'); if (!s.img) s.img = c.createImageData(s.W, s.H); expose(s.v, s.inside, s.img, lo, hi);
    c.putImageData(s.img, 0, 0); return s.paper; }
  var OUTLINE = []; (function () {
    for (var k = 0; k < 160; k++) {
      var a = TAU * k / 160, c = Math.cos(a), s = Math.sin(a), lo = 20, hi = 230;
      for (var i = 0; i < 18; i++) { var m = (lo + hi) / 2; if (chest.skin(c * m, s * m, Z) < 0) lo = m; else hi = m; } OUTLINE.push([c * lo, s * lo]); } })();
  function look(cx, cy, scale, yaw, pitch, mid) {
    var c = Math.cos(yaw), s = Math.sin(yaw), p = Math.cos(pitch), q = Math.sin(pitch), f = function (x, y, z) {
      x -= mid[0]; y -= mid[1]; z -= mid[2]; return [cx + scale * (x * c + z * s), cy + scale * (y * p - (z * c - x * s) * q)]; };
    f.ax = [scale * c, scale * s * q]; f.ay = [0, scale * p]; f.az = [scale * s, -scale * c * q]; f.scale = scale; return f; }
  function into(ctx, cam, z) { var p = cam(0, 0, z); ctx.transform(cam.ax[0], cam.ax[1], cam.ay[0], cam.ay[1], p[0], p[1]); }
  function pathIn(ctx, cam, z, f) { ctx.save(); into(ctx, cam, z); ctx.beginPath(); f(ctx); ctx.restore(); }
  function ringLine(ctx, cam, z, r) { ctx.save(); into(ctx, cam, z); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.restore(); }
  function drum(ctx, cam, z, out, bore, deep, part) {
    var n = deep > 2 ? Math.max(6, Math.round(deep * cam.scale / 3)) : 0, k; ctx.save();
    if (part) { ctx.save(); into(ctx, cam, z); ctx.beginPath(); ctx.arc(0, 0, bore, 0, TAU); if (part > 0) ctx.rect(4000, -4000, -8000, 8000); ctx.restore();
      ctx.clip('evenodd'); }
    for (k = n; k >= (part < 0 ? 1 : 0); k--) {
      pathIn(ctx, cam, z + deep * k / Math.max(1, n), function (q) {
        q.arc(0, 0, out, 0, TAU); q.arc(0, 0, bore, 0, TAU, true); q.fillStyle = k ? '#2F2560' : '#3E3170'; q.fill('evenodd'); });
      if (!k || k === n) [out, bore].forEach(function (r) {
        ringLine(ctx, cam, z + deep * k / Math.max(1, n), r); ctx.strokeStyle = 'rgba(233,217,255,' + (k ? 0.28 : 0.6) + ')'; ctx.lineWidth = 1.6;
        ctx.stroke(); }); }
      ctx.restore();
  }
  function gear(ctx, cam, z, o) {
    var p, n = (o.bright.length - 1) / 2, step = o.wide / n, r = o.d + o.thick / 2 + 1;
    pathIn(ctx, cam, z, function (c) {
      c.globalAlpha = o.alpha; for (var k = -n; k <= n; k++) {
        var b = Math.PI / 2 + o.beta - k * step, v = Math.pow(clamp(o.bright[k + n] * o.beam), 1.3); c.beginPath();
        c.arc(0, 0, r, b - step * 0.4, b + step * 0.4); c.lineWidth = o.thick; c.strokeStyle = '#140B26'; c.stroke();
        if (v > 0.02) { c.strokeStyle = 'rgba(239,232,248,' + v + ')'; c.stroke(); } }
      c.beginPath(); c.arc(0, 0, r + o.thick / 2 + 2, Math.PI / 2 + o.beta - o.wide - step, Math.PI / 2 + o.beta + o.wide + step); c.lineWidth = 3;
      c.strokeStyle = 'rgba(233,217,255,0.55)'; c.stroke(); });
    p = cam(Math.sin(o.beta) * o.d * 1.08, -Math.cos(o.beta) * o.d * 1.08, z); var k = cam.scale; ctx.save();
    ctx.transform(cam.ax[0] / k, cam.ax[1] / k, cam.ay[0] / k, cam.ay[1] / k, p[0], p[1]); ctx.rotate(o.beta); ctx.scale(o.size, o.size);
    ctx.globalAlpha = o.alpha; box(ctx, -44, -22, 88, 34, 12); ctx.fillStyle = '#5A4A96'; ctx.fill(); ctx.strokeStyle = 'rgba(233,217,255,0.85)';
    ctx.lineWidth = 2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(14, 12); ctx.lineTo(10, 26); ctx.lineTo(-10, 26); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -5, 6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,' + (0.4 + 0.6 * o.beam) + ')'; ctx.fill();
    (o.rings || []).forEach(function (q) { tubeEdge(ctx, q.out); ctx.lineJoin = 'round'; ctx.lineWidth = q.wide; ctx.strokeStyle = q.color; ctx.stroke(); });
    ctx.restore();
  }
  function tubeEdge(ctx, d) {
    var r = 12 + d, e = 0.75 * d; ctx.beginPath(); ctx.moveTo(-32, -22 - d); ctx.arc(32, -10, r, -Math.PI / 2, 0); ctx.arc(32, 0, r, 0, Math.PI / 2);
    ctx.lineTo(14 + e, 12 + d); ctx.lineTo(10 + e, 26 + d); ctx.lineTo(-10 - e, 26 + d); ctx.lineTo(-14 - e, 12 + d);
    ctx.arc(-32, 0, r, Math.PI / 2, Math.PI); ctx.arc(-32, -10, r, Math.PI, 1.5 * Math.PI); ctx.closePath();
  }
  function outline(ctx) { OUTLINE.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
  var won = [0, 0, 0];
  function panel(el, step, restart) {
    var say = $('[data-say]', el), go = $('[data-go]', el), again = $('[data-again]', el), box = $('.feedback', el), point = $('.cg-point', el),
        tally = $('[data-stars]', el), next = null, me = {};
    me.say = function (t, quiet) { wording(say, t); if (!quiet) announce(t); };
    me.room = function (t) { say.style.minHeight = ''; if (!t) return; var c = say.cloneNode(false); c.removeAttribute('data-say'); c.removeAttribute('id');
      c.style.cssText = 'position:absolute;visibility:hidden;width:' + say.offsetWidth + 'px'; wording(c, t); say.parentNode.appendChild(c);
      say.style.minHeight = c.offsetHeight + 'px'; c.remove(); };
    me.tell = function (t, result, quiet) {
      wording($('p', box), t); if (result) box.setAttribute('data-result', result); else box.removeAttribute('data-result'); box.classList.add('is-shown');
      if (!quiet) announce(t); };
    me.hush = function () { box.classList.remove('is-shown'); };
    me.lead = function (t, f) { go.hidden = !t; next = f || null; if (t) go.textContent = t; };
    me.show = function (names) { $all('[data-part]', el).forEach(function (p) { p.hidden = names.indexOf(p.getAttribute('data-part')) < 0; }); };
    me.point = function (yes) { point.hidden = !yes; };
    me.touched = function () { again.hidden = false; };
    me.stars = function (n) { won[step] = n; stars(tally, n); tally.setAttribute('aria-label', T.stars.replace('{n}', num(n))); ending(); };
    me.settle = function () { var a = doc.activeElement; if (a && a !== doc.body && el.contains(a) && a.offsetParent !== null) return;
      var all = $all('.cg-part:not([hidden]) button, .cg-part:not([hidden]) input, [data-tube]:not([hidden])', el).filter(function (b) {
        return b.offsetParent !== null; });
      ((go.hidden ? null : go) || all.filter(function (b) { return b.classList.contains('is-called'); })[0] || all[0] || say).focus({ preventScroll: true }); };
    var frame = $('.mx-game-pic', el), held = false, fresh = null;
    function seen(node, twice) {
      if (!frame || !node.offsetParent || getComputedStyle(frame).position !== 'sticky') return;
      var r = node.getBoundingClientRect(), p = frame.getBoundingClientRect(); if (r.left >= p.right - 4 || r.right <= p.left + 4) return;
      var part = $('.cg-part:not([hidden])', el), up = Math.min(r.top, part ? part.getBoundingClientRect().top : r.top) - p.bottom - 8,
          down = r.bottom - (window.innerHeight - 76);
      var by = down > up ? up : Math.max(down, Math.min(0, up)); if (Math.abs(by) < 4) return;
      window.scrollBy({ top: by, behavior: reduce.matches ? 'auto' : 'smooth' });
      if (!twice) setTimeout(function () { if (!held) seen(node, true); }, 700);
    }
    function bring() { var n = fresh; if (n && !held) { fresh = null; seen(n); } }
    function letGo() { held = false; setTimeout(bring, 60); }
    on(el, 'pointerdown', function () { held = true; });
    on(window, 'pointerup', letGo);
    on(window, 'pointercancel', function (e) { if (e.pointerType !== 'touch' || !('ontouchend' in window)) letGo(); });
    on(window, 'touchend', function (e) { if (held && !e.touches.length) letGo(); });
    on(window, 'touchcancel', function () { held = false; fresh = null; });
    [['say', say, 1], ['tell', box, 2]].forEach(function (w) { var f = me[w[0]];
      me[w[0]] = function () { f.apply(me, arguments); if (!arguments[w[2]]) { fresh = w[1]; setTimeout(bring, 0); } }; });
    on(go, 'click', function () { me.touched(); if (!(next && next() === 'on')) me.settle(); });
    on(again, 'click', function () { me.hush(); me.point(false); me.stars(0); again.hidden = true; restart(); me.settle(); });
    return me;
  }
  var closing = $('[data-end]'); function ending() {
    var all = won[0] + won[1] + won[2] === 9;
    if (closing && closing.hidden === all) { closing.hidden = !all; if (all) setTimeout(function () { announce(closing.textContent); }, 2500); } }
  function onward(k) {
    return function () {
      var to = $('[data-cg' + k + ']'), h = $('h3', to); h.tabIndex = -1; h.focus({ preventScroll: true });
      to.scrollIntoView({ block: 'start', behavior: reduce.matches ? 'auto' : 'smooth' }); return 'on';
    };
  }
  ['pointerdown', 'keydown'].forEach(function (t) {
    doc.addEventListener(t, function (e) { doc.documentElement.style.overflowAnchor = root.contains(e.target) ? 'none' : ''; }, true); });
  function call(b, yes) { if (b) b.classList.toggle('is-called', !!yes); }
  (function () {
    var el = $('[data-cg1]'), canvas = $('canvas', el), handle = $('[data-tube]', el), shineB = $('[data-shine]', el), hintB = $('[data-hint]', el),
        counts = $all('[data-count]', el), line = $('[data-line]', el), spots = $('[data-spots]', el), X = T.s1;
    var U = 0.775, D = 271.4, RING = 331, BORE = 251, CX = 320, CY = 278, HIGH = 556, DET = 27, WIDE = 77 / 180 * Math.PI,
        HUES = [TEAL, CORAL, GOLD, VIOLET, PINK, PEARL];
    var ONE = [[[-62, 38, 18]], [[76, -34, 18]], [[-34, -56, 17]], [[94, 26, 18]]],
        TWO = [[[-54.3, 77.1, 17.9], [70, -54.3, 17.9]], [[-92, -18, 18], [44, 52, 18]], [[28, -66, 17], [98, 30, 18]], [[-100, 34, 18], [-6, -60, 17]]];
    var VIEWS = 225, MM = 1.3;
    var round = 0, turnNo = 0, at = 0, want = 0, was = 0, hold = null, sides = [], cells = [], comps = [], sets = [], mark = null, ghost = null, ray = null,
        shone = -99, over = null, hint = 0;
    var taken = new Uint8Array(VIEWS), count = 0, queue = [], movedAt = -99, last = { got: 0 };
    var m = movers({ turn: 0, names: 1, ways: 0, closed: 0, slice: 0 });
    function tube(a) { return [Math.sin(a) * D, -Math.cos(a) * D]; }
    function place(a, k, r) { var b = a + Math.PI - k / DET * WIDE; return [Math.sin(b) * (r || D), -Math.cos(b) * (r || D)]; }
    function gap(a, b) { var d = ((a - b) % TAU + TAU) % TAU; return d > Math.PI ? d - TAU : d; }
    function through(a, k) { var s = tube(a), p = place(a, k), dx = p[0] - s[0], dy = p[1] - s[1], l = Math.hypot(dx, dy), v = 1;
      cells.forEach(function (q) { var e = Math.abs((q.x - s[0]) * dy - (q.y - s[1]) * dx) / l;
        if (e < q.r) v *= 1 - 0.97 * Math.pow(1 - e * e / (q.r * q.r), 0.35); });
      return v; }
    function sight(a, x, y) { var s = tube(a), dx = x - s[0], dy = y - s[1], ux = -s[0] / D, uy = -s[1] / D;
      return { f: Math.atan2(ux * dy - uy * dx, ux * dx + uy * dy), l: Math.hypot(dx, dy) }; }
    function stripes(a) { var b = [],
        all = cells.map(function (q) { var e = sight(a, q.x, q.y), h = Math.asin(q.r / e.l); return [e.f - h, e.f + h]; }).sort(function (p, q) {
          return p[0] - q[0]; });
      all.forEach(function (s) { var o = b[b.length - 1]; if (o && s[0] <= o[1]) o[1] = Math.max(o[1], s[1]); else b.push(s); }); return b; }
    function which(side, x, y) { var f = sight(side.a, x, y).f; for (var i = 0; i < side.b.length; i++) if (f >= side.b[i][0] && f <= side.b[i][1]) return i;
      return -1; }
    var GRID = 4, NX = 92, NY = 66, INSIDE = null, LONG = 96;
    function gx(n) { return -182 + (n % NX) * GRID; } function gy(n) { return -130 + Math.floor(n / NX) * GRID; }
    function judge() {
      var n, on = new Uint8Array(NX * NY);
      if (!INSIDE) { INSIDE = new Uint8Array(NX * NY); for (n = 0; n < NX * NY; n++) INSIDE[n] = plain.skin(gx(n), gy(n), Z) < -4 ? 1 : 0; }
      var old = comps.filter(function (c) { return c.got; }); comps = []; sets = []; if (!sides.length) return;
      for (n = 0; n < NX * NY; n++) if (INSIDE[n]) { var x = gx(n), y = gy(n); on[n] = sides.every(function (s) { return which(s, x, y) >= 0; }) ? 1 : 0; }
      for (n = 0; n < NX * NY; n++) if (on[n]) {
        var c = { p: [], x: 0, y: 0 }, todo = [n]; on[n] = 0;
        while (todo.length) { var k = todo.pop(), i = k % NX; c.p.push(k);
          [i > 0 ? k - 1 : -1, i < NX - 1 ? k + 1 : -1, k - NX, k + NX].forEach(function (q) {
            if (q >= 0 && q < NX * NY && on[q]) { on[q] = 0; todo.push(q); } }); }
        comps.push(c); }
      comps = comps.filter(function (c) {
        c.p.forEach(function (k) { c.x += gx(k) / c.p.length; c.y += gy(k) / c.p.length; });
        c.long = 0; for (var t = 0; t < 24; t++) {
          var e = Math.PI * t / 24, ux = Math.cos(e), uy = Math.sin(e), lo = 1e9, hi = -1e9;
          c.p.forEach(function (k) { var v = gx(k) * ux + gy(k) * uy; if (v < lo) lo = v; if (v > hi) hi = v; });
          if (hi - lo > c.long) { c.long = hi - lo; c.way = [ux, uy, lo, hi]; } }
        c.r = 99; sides.forEach(function (s) {
          var e = sight(s.a, c.x, c.y), i = which(s, c.x, c.y); if (i >= 0) c.r = Math.min(c.r, e.l * Math.sin((s.b[i][1] - s.b[i][0]) / 2)); });
        c.on = sides.map(function (s) { return which(s, c.x, c.y); });
        c.got = cells.some(function (q) { return q.got && Math.hypot(q.x - c.x, q.y - c.y) < 26; });
        return c.p.length * GRID * GRID > 0.35 * Math.PI * Math.min(c.r, 18) * Math.min(c.r, 18);
      });
      function explains(set) { return sides.every(function (s, j) {
          return s.b.every(function (b, i) { return set.some(function (c) { return c.on[j] === i; }); }); }); }
      comps.forEach(function (c, i) {
        if (explains([c])) sets.push([c]); if (cells.length > 1) comps.slice(i + 1).forEach(function (d) { if (explains([c, d])) sets.push([c, d]); }); });
      if (cells.length > 1 && sets.some(function (s) { return s.length > 1; })) sets = sets.filter(function (s) { return s.length > 1; });
    }
    function sure(c) { return c.long <= LONG && sets.length > 0 && sets.every(function (s) { return s.indexOf(c) >= 0; }); }
    function track(c) {
      var ux = c.way[0], uy = c.way[1], bins = {}, list = [];
      c.p.forEach(function (k) { var x = gx(k), y = gy(k), b = Math.round((x * ux + y * uy) / 6), v = -x * uy + y * ux, o = bins[b] || (bins[b] = {
          lo: 1e9, hi: -1e9 });
        if (v < o.lo) o.lo = v; if (v > o.hi) o.hi = v; });
      Object.keys(bins).map(Number).sort(function (a, b) { return a - b; }).forEach(function (b) {
        var o = bins[b], v = (o.lo + o.hi) / 2, u = b * 6, r = (o.hi - o.lo) / 2 + 1.5; list.push({ x: u * ux - v * uy, y: u * uy + v * ux, r: r }); });
      return list.filter(function (p, i) { return p.r > 7 && Math.min(i, list.length - 1 - i) * 6 >= p.r * 0.75 && plain.skin(p.x, p.y, Z) < -p.r * 0.7; });
    }
    var scan = null; function theScan() { return scan || (scan = makeScan()); }
    function makeScan() {
      var s = slab([-182, -128, Z], [1, 0, 0], [0, 1, 0], 364, 256, MM, turned), W = s.W, H = s.H, mu = new Float32Array(W * H), n, NU = 332,
          U0 = -(NU - 1) / 2 * MM, ramp = [], tables = [], raw = [], at = [], xs = [], ys = [], sum = new Float32Array(W * H), img = null, paper = sheet(W, H);
      for (n = 0; n < W * H; n++) { mu[n] = s.inside[n] > 0.02 ? Math.max(0, (s.v[n] + 1000) / 1000) * s.inside[n] : 0;
        if (s.inside[n] > 0.02) { at.push(n); xs.push(-182 + (n % W) * MM); ys.push(-128 + Math.floor(n / W) * MM); } }
      for (n = 0; n < NU; n++) ramp.push(n === 0 ? 1 / (4 * MM * MM) : n % 2 ? -1 / (Math.PI * Math.PI * n * n * MM * MM) : 0);
      function view(k) {
        if (tables[k]) return; var a = TAU * k / VIEWS, sn = Math.sin(a), cs = Math.cos(a), sx = sn * D, sy = -cs * D, p = new Float32Array(NU),
            w = new Float32Array(NU), q = new Float32Array(NU + 1), i, j;
        for (i = 0; i < NU; i++) { var u = U0 + i * MM, dx = u * cs - sx, dy = u * sn - sy, l = Math.sqrt(dx * dx + dy * dy); dx /= l; dy /= l;
          var v = 0, x = (sx + dx * (D - 196) + 182) / MM, y = (sy + dy * (D - 196) + 128) / MM;
          for (j = 0; j < 302; j++, x += dx, y += dy) {
            if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) continue; var xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, m = yi * W + xi;
            v += (mu[m] * (1 - fx) + mu[m + 1] * fx) * (1 - fy) + (mu[m + W] * (1 - fx) + mu[m + W + 1] * fx) * fy; }
          p[i] = v * MM; w[i] = p[i] * D / Math.sqrt(D * D + u * u); }
        for (i = 0; i < NU; i++) { var t = 0; for (j = 0; j < NU; j++) { var e = ramp[i > j ? i - j : j - i]; if (e) t += w[j] * e; } q[i] = t * MM; }
        for (i = NU - 2; i > 0; i--) w[i] = q[i - 1] * 0.25 + q[i] * 0.5 + q[i + 1] * 0.25; tables[k] = w; raw[k] = p;
      }
      function lay(k) { view(k); var a = TAU * k / VIEWS, sn = Math.sin(a), cs = Math.cos(a), q = tables[k];
        for (var n = 0; n < at.length; n++) {
          var x = xs[n], y = ys[n], g = D / (D - x * sn + y * cs), u = ((x * cs + y * sn) * g - U0) / MM, i = u | 0; if (i < 0 || i >= NU - 1) continue; u -= i;
          sum[at[n]] += (q[i] * (1 - u) + q[i + 1] * u) * g * g; } }
      return {
        clear: function () { sum.fill(0); }, lay: lay, view: view, paper: paper, W: W, H: H, known: function (k) { return !!tables[k]; },
        develop: function (count) { var c = paper.getContext('2d'); if (!img) img = c.createImageData(W, H); var d = img.data, k = Math.PI / count;
          for (var n = 0; n < at.length; n++) {
            var v = (sum[at[n]] * k - 1) * 1000, g = (v + 1060) / 1660 * 255, m = at[n] * 4; g = g < 6 ? 6 : g > 250 ? 250 : g; d[m] = g * 0.985;
            d[m + 1] = g * 0.97; d[m + 2] = g + 3; d[m + 3] = 255 * s.inside[at[n]]; }
          c.putImageData(img, 0, 0); },
        light: function (k, u) { view(k); var i = Math.round((u - U0) / MM); return i < 0 || i >= NU ? 1 : Math.pow(Math.exp(-0.019 * raw[k][i]), 0.3); }
      };
    }
    function clearScan() { theScan().clear(); taken.fill(0); count = 0; queue = []; }
    function pass(a, b) { var i = Math.round(a / TAU * VIEWS), j = Math.round(b / TAU * VIEWS), s = j < i ? -1 : 1;
      for (;; i += s) { var k = ((i % VIEWS) + VIEWS) % VIEWS; if (!taken[k]) { taken[k] = 1; queue.push(k); } if (i === j) break; } }
    function develop() { if (!queue.length) return false; var t = performance.now();
      while (queue.length && performance.now() - t < 11) { theScan().lay(queue.shift()); count++; } scan.develop(count); told();
      if (count > 110 && !last.got && !spots.firstChild) places(); return true; }
    var MARKS = [8, 30, 70, 111, 150, 200, 224];
    function told() { put(count); var i = 0; while (i < MARKS.length && count > MARKS[i]) i++; var t = X.lines[i];
      if (line.textContent !== t) line.textContent = t; }
    var PERSON = window.Path2D ? new Path2D('M475,179.2 L478.5,183.4 L482.9,186.9 L487.9,189.3 L493.3,190.8 L498.8,191.1 L504.3,190.3 L509.6,188.4 L514.3,185.4 L518.3,181.6 L521.5,177 L523.7,171.9 L524.9,166.5 L524.9,160.9 L523.7,155.5 L521.5,150.4 L518.3,145.8 L514.3,142 L509.6,139 L504.3,137.1 L498.8,136.3 L493.3,136.6 L487.9,138 L482.9,140.5 L478.5,144 L475,148.2 L471.6,149.3 L462.7,138.1 L461.8,137.1 L460.8,136.3 L459.7,135.7 L458.4,135.2 L457.2,134.9 L455.9,134.8 L226.3,134.8 L224.1,135 L221.9,135.4 L219.8,136.1 L217.8,137.1 L215.9,138.3 L189,158.5 L187.7,159.3 L186.4,160 L185,160.4 L183.5,160.7 L182,160.8 L89.7,160.8 L88.9,160.8 L88.1,160.6 L87.3,160.3 L86.6,159.9 L86,159.5 L85.4,158.9 L84.9,158.3 L84.5,157.6 L84.2,156.8 L84,156.1 L80.2,135 L79.9,134 L79.5,133.1 L79,132.2 L78.4,131.4 L77.7,130.7 L76.9,130.1 L76,129.7 L75,129.3 L74.1,129.1 L73.1,129.1 L63.2,129.1 L62.2,129.1 L61.2,129.4 L60.2,129.7 L59.3,130.2 L58.5,130.8 L57.8,131.6 L57.1,132.4 L56.7,133.3 L56.3,134.2 L56.1,135.3 L56,136.3 L56,194 L471.6,194 L471.6,178.1Z') : null;
    function lying(ctx, x, y, k, a) {
      if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-394, -164);
      box(ctx, 38, 206, 76, 118, 10); ctx.fillStyle = '#3E3170'; ctx.fill(); ctx.strokeStyle = 'rgba(233,217,255,0.45)'; ctx.lineWidth = 1.5; ctx.stroke();
      box(ctx, 26, 320, 100, 10, 5); ctx.fillStyle = '#3E3170'; ctx.fill();
      box(ctx, 30, 194, 508, 12, 6); ctx.fillStyle = '#6C5AA8'; ctx.fill(); ctx.strokeStyle = 'rgba(233,217,255,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
      if (PERSON) { ctx.fillStyle = 'rgba(216,204,245,0.94)'; ctx.fill(PERSON); } ctx.restore();
    }
    function wedge(ctx, a, b, from) {
      var s = tube(a), c0 = Math.atan2(-s[1], -s[0]), far = [];
      for (var i = 0; i < 5; i++) { var t = c0 + b[0] + (b[1] - b[0]) * i / 4, c = Math.cos(t), v = Math.sin(t); far.push([c, v, -2 * (s[0] * c + s[1] * v)]); }
      far.forEach(function (f, i) { var x = s[0] + f[0] * f[2], y = s[1] + f[1] * f[2]; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      far.reverse().forEach(function (f) { ctx.lineTo(s[0] + f[0] * f[2] * from, s[1] + f[1] * f[2] * from); }); ctx.closePath();
    }
    function hole(ctx) { ctx.beginPath(); ctx.arc(CX, CY, BORE * U - 1, 0, TAU); ctx.clip(); }
    function tick(now) {
      var d = Math.min(0.05, now - was); was = now; var go = gap(want, at); if (Math.abs(go) < 1e-4) { at = want; return false; }
      var before = at, most = (reduce.matches ? 1e3 : 3.4) * d; at += Math.abs(go) <= most ? go : most * (go < 0 ? -1 : 1); if (round === 3) pass(before, at);
      movedAt = now; settleTube(); return true;
    }
    function draw(ctx, now) {
      var moving = tick(now), added = round === 3 && develop(), g = function (n) {
        return m.get(n, now); }, busy = m.busy(now) || moving || added || queue.length > 0, turn = g('turn'), open = 1 - turn, flat = turn > 0.999,
            scale = mix(0.345, U, turn), cam = look(mix(441, CX, turn), mix(268, CY, turn), scale, 1.224 * open, 0, [0, 0, Z]), grow = mix(1.4, 1, turn),
                wide = look(mix(441, CX, turn), mix(268, CY, turn), scale * grow, 1.224 * open, 0, [0, 0, Z]);
      var closed = g('closed'), shown = g('slice'), small = function (n) {
        return Math.max(n, 11.5 * pic.px); }, k, i, p, since = now - shone, here = sides.filter(function (s) { return Math.abs(gap(s.a, at)) < 0.01; })[0];
      var lit = round === 0 ? 1 : round === 3 ? (now - movedAt < 0.4 ? 1 : count ? 0.55 : 0.2) : here ? (since < 0.3 ? since / 0.3 : since < 2.2 ? 1 : mix(1, 0.4, clamp((since - 2.2) / 0.6))) : 0.2,
          seen = round === 0 || round === 3 ? (round === 3 && !count ? 0 : 1) : here ? clamp(since / 0.3) : 0, haze = round === 0 ? 1.5 : round === 3 ? 0.8 : 1;
      if (since < 2.9) busy = true; if (round === 3 && now - movedAt < 0.5) busy = true;
      var aside = clamp(open * 3.2 - 2.2), OUT = mix(530, RING + 17, turn), IN = mix(290, BORE, turn), deep = 118 * open;
      if (flat) drum(ctx, cam, Z, OUT, IN, 0, 0);
      else { var mx = mix(441, CX, turn), my = mix(268, CY, turn), big = 1.176 * scale / 0.345; drum(ctx, cam, Z, OUT, IN, deep, -1); ctx.save();
        ctx.beginPath(); ctx.rect(mx - 0.5, 0, 900, HIGH); ctx.clip(); lying(ctx, mx, my, big, aside); ctx.restore(); drum(ctx, cam, Z, OUT, IN, deep, 1);
        ctx.save(); ctx.beginPath(); ctx.rect(-900, 0, mx + 900, HIGH); ctx.clip(); lying(ctx, mx, my, big, aside); ctx.restore(); }
      if (round === 3 && shown > 0.01) {
        ctx.save(); hole(ctx); for (k = 0; k < 60; k++) {
          if (!taken[Math.round(k * VIEWS / 60) % VIEWS]) continue;
          for (i = -1; i <= 1; i += 2) { var a0 = TAU * k / 60, s0 = tube(a0), dir = a0 + TAU / 4 + i * 0.735,
              x1 = s0[0] + Math.cos(dir) * 2 * D * Math.cos(0.735), y1 = s0[1] + Math.sin(dir) * 2 * D * Math.cos(0.735), A = cam(s0[0], s0[1], Z),
                  B = cam(x1, y1, Z);
            ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.strokeStyle = rgba([TEAL, CORAL, PINK, GOLD, VIOLET][Math.floor(k / 12)], 0.3);
            ctx.lineWidth = 0.9; ctx.stroke(); } }
        ctx.restore(); }
      var view = Math.round((((at % TAU) + TAU) % TAU) / TAU * VIEWS) % VIEWS, bright = [];
      for (k = -DET; k <= DET; k++) bright.push(round === 0 || round === 3 ? theScan().light(view, D * Math.tan(k / DET * WIDE / 2)) : here ? 0.94 * through(at, k) : 1);
      var s = tube(at), q0 = place(at, -DET), q1 = place(at, DET), L = 900;
      pathIn(ctx, wide, Z, function (c) {
        var d = [-Math.sin(at), Math.cos(at)], n = [d[1], -d[0]]; c.save(); c.beginPath(); c.moveTo(n[0] * L, n[1] * L); c.lineTo(-n[0] * L, -n[1] * L);
        c.lineTo(-n[0] * L - d[0] * L, -n[1] * L - d[1] * L); c.lineTo(n[0] * L - d[0] * L, n[1] * L - d[1] * L); c.closePath(); c.clip(); c.beginPath();
        c.moveTo(s[0], s[1]); c.lineTo(q0[0], q0[1]); c.arc(0, 0, D, Math.atan2(q0[1], q0[0]), Math.atan2(q1[1], q1[0]), true); c.closePath();
        c.fillStyle = rgba(VIOLET, 0.24 * lit * haze); c.fill(); c.restore();
        c.save(); c.beginPath(); c.moveTo(n[0] * L, n[1] * L); c.lineTo(-n[0] * L, -n[1] * L); c.lineTo(-n[0] * L + d[0] * L, -n[1] * L + d[1] * L);
        c.lineTo(n[0] * L + d[0] * L, n[1] * L + d[1] * L); c.closePath(); c.clip();
        for (var k = -DET; k < DET; k++) {
          var b = (bright[k + DET] + bright[k + DET + 1]) / 2, u = place(at, k), w = place(at, k + 1); if (b < 0.05) continue; c.beginPath();
          c.moveTo(s[0], s[1]); c.lineTo(u[0], u[1]); c.lineTo(w[0], w[1]); c.closePath(); c.fillStyle = rgba(VIOLET, 0.24 * lit * haze * b); c.fill(); }
        c.restore(); });
      if (!reduce.matches && flat && here && since < 2.6) for (k = -24; k <= 24; k += 3) for (i = 0; i < 4; i++) {
        var e = place(at, k), t = (now * 0.62 + i / 4 + ((k * 37) % 11) / 11) % 1; if (t > 0.5 && bright[k + DET] < 0.5) continue;
        p = cam(mix(s[0], e[0], t), mix(s[1], e[1], t), Z); ctx.beginPath(); ctx.arc(p[0], p[1], 1.9, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,' + 0.8 * clamp((2.6 - since) / 0.6) * Math.sin(Math.PI * t) + ')'; ctx.fill(); }
      if (!flat) { pathIn(ctx, cam, Z, function (c) { outline(c); c.fillStyle = 'rgba(255,255,255,' + 0.55 * open + ')'; c.fill(); }); ctx.save();
        p = cam(0, 0, Z); ctx.transform(cam.ax[0], cam.ax[1], cam.ay[0], cam.ay[1], p[0], p[1]); ctx.beginPath(); outline(ctx); ctx.restore();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.6; ctx.stroke(); }
      if (closed > 0.01) pathIn(ctx, cam, Z, function (c) {
        outline(c); c.globalAlpha = closed; c.fillStyle = '#2B2250'; c.fill(); c.strokeStyle = '#D8CCF5'; c.lineWidth = 3.2; c.stroke(); });
      if (shown > 0.01 && scan && count) {
        p = cam(-182, -128, Z); ctx.save(); ctx.globalAlpha = shown; ctx.imageSmoothingQuality = 'high';
        pathIn(ctx, cam, Z, function (c) { outline(c); c.globalAlpha = shown; c.fillStyle = '#0C0618'; c.fill(); });
        ctx.drawImage(scan.paper, p[0], p[1], 364 * U, 256 * U);
        pathIn(ctx, cam, Z, function (c) { outline(c); c.globalAlpha = shown; c.strokeStyle = '#D8CCF5'; c.lineWidth = 2; c.stroke(); }); ctx.restore(); }
      if (round === 1 || round === 2) {
        var thin = Math.min(1, 3.4 / Math.max(1, sides.length));
        sides.forEach(function (o) { var w = reduce.matches ? 1 : ease((now - o.t - 0.55) / 0.85); if (w < 1) busy = true; if (w <= 0) return;
          o.b.forEach(function (b) { ctx.save(); hole(ctx); ctx.globalCompositeOperation = 'lighter';
            pathIn(ctx, cam, Z, function (c) {
              wedge(c, o.a, b, 1 - 0.93 * w); c.fillStyle = rgba(o.c, 0.42 * thin); c.fill(); c.strokeStyle = rgba(o.c, 0.85 * Math.max(0.5, thin));
              c.lineWidth = 1.4; c.stroke(); });
            ctx.restore(); }); }); }
      if (flat || turn > 0.6) pathIn(ctx, cam, Z, function (c) {
        for (var x = -196; x <= 196; x += 14) { if (x > -196) c.lineTo(x, 133 - 0.00062 * x * x); else c.moveTo(x, 133 - 0.00062 * x * x); }
        c.lineCap = 'round';
        c.globalAlpha = clamp(turn * 4 - 3); c.strokeStyle = '#D8CCF5'; c.lineWidth = 14; c.stroke(); c.strokeStyle = '#6C5AA8'; c.lineWidth = 11;
        c.stroke(); });
      if (round === 1 || round === 2) sides.forEach(function (o) {
        p = cam(Math.sin(o.a) * D * 1.08, -Math.cos(o.a) * D * 1.08, Z); ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, TAU); ctx.fillStyle = rgba(o.c, 1);
        ctx.fill(); ctx.strokeStyle = 'rgba(20,11,38,0.8)'; ctx.lineWidth = 1.5; ctx.stroke(); });
      gear(ctx, wide, Z, { beta: at, beam: seen, bright: bright, d: D, wide: WIDE, thick: mix(26, 18, turn), size: mix(0.86, 0.72, turn), alpha: 1, rings: tubeRings(now) });
      if (flat && round) arrows(ctx, now);
      if (handle.classList.contains('is-called') && !reduce.matches) busy = true;
      if (ray) { var r0 = tube(ray.a), rt = reduce.matches ? 1 : ease((now - ray.t) / 0.6), dx = ray.x - r0[0], dy = ray.y - r0[1], rl = Math.hypot(dx, dy),
          far = -2 * (r0[0] * dx + r0[1] * dy) / rl;
        p = cam(r0[0], r0[1], Z); var pe = cam(r0[0] + dx / rl * far * rt, r0[1] + dy / rl * far * rt, Z); ctx.save(); hole(ctx); ctx.beginPath();
        ctx.moveTo(p[0], p[1]); ctx.lineTo(pe[0], pe[1]); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.setLineDash([9, 6]); ctx.stroke(); ctx.restore();
        if (rt >= 1) { ctx.beginPath(); ctx.arc(pe[0], pe[1], 8, 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill(); } else busy = true; }
      if (ghost) busy = haunt(ctx, now) || busy;
      cells.forEach(function (q) { if (!q.got) return; p = cam(q.x, q.y, Z);
        cell(ctx, p[0], p[1], (q.r * U + 1) * pop(reduce.matches ? 9 : now - q.got), q.c, 1); if (now - q.got < 1) busy = true; });
      if (round === 3 && last.got) { p = cam(LAST.x, LAST.y, Z); cell(ctx, p[0], p[1], (LAST.r * U + 2) * pop(reduce.matches ? 9 : now - last.got), LAST.c, 1);
        ctx.beginPath(); ctx.arc(p[0], p[1], LAST.r * U + 9, 0, TAU); ctx.strokeStyle = rgba(LAST.c, 0.95); ctx.lineWidth = 1.8; ctx.stroke();
        if (now - last.got < 1) busy = true; }
      if (mark && !mark.ok) { p = cam(mark.x, mark.y, Z); ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, TAU); ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
        if (mark.no) { ctx.beginPath(); ctx.moveTo(p[0] - 6, p[1] - 6); ctx.lineTo(p[0] + 6, p[1] + 6); ctx.moveTo(p[0] + 6, p[1] - 6);
          ctx.lineTo(p[0] - 6, p[1] + 6); ctx.lineWidth = 2.6; ctx.stroke(); } }
      if (flat && round) placeRing(ctx, spots, function (x, y) { return cam(x, y, Z); }, (round === 3 ? LAST.r : 18) * U, pic.px);
      if (over && flat && round && !hold) {
        p = cam(over.x, over.y, Z); ctx.beginPath(); ctx.arc(p[0], p[1], round === 3 ? 13 : 15, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1.4; ctx.stroke(); }
      if (hint) { var hp = cam(hint.x, hint.y, Z); if (!rings(ctx, hp[0], hp[1], now - hint.t, 2.6)) hint = 0; else busy = true; }
      var names = g('names') * (1 - clamp(turn * 5));
      if (names > 0.01) { var f = small(18), t0 = wide(0, -D * 1.1, Z), e0 = wide(0, D * 1.05, Z), c1 = cam(0, -112, Z);
        label(ctx, X.names.tube, 288, t0[1] - 6, t0[0] - 13, t0[1] + 2, f, names, 'right');
        label(ctx, X.names.det, 288, e0[1] + 38, e0[0] - 10, e0[1], f, names, 'right');
        label(ctx, X.names.slice, 288, c1[1] - 44, c1[0] - 4, c1[1] + 4, f, names, 'right'); }
      var ways = g('ways'), f1 = small(17);
      if (ways > 0.01) { write(ctx, X.names.front, CX, CY - 118 * U - f1 * 0.9, f1, ways); write(ctx, X.names.table, CX, CY + 141 * U + f1 * 0.95, f1, ways); }
      if (round === 1 && sides.length === 1 && here && since > 0.5) {
        var q = cells[0], a1 = sight(at, q.x, q.y).f + Math.atan2(-s[1], -s[0]), l1 = -2 * (s[0] * Math.cos(a1) + s[1] * Math.sin(a1)),
            e1 = cam(s[0] + Math.cos(a1) * l1, s[1] + Math.sin(a1) * l1, Z), v1 = clamp((since - 0.5) / 0.4), lx = CX + (e1[0] < CX ? 1 : -1) * 34;
        ctx.beginPath(); ctx.moveTo(lx + (e1[0] < lx ? -1 : 1) * f1 * 2, e1[1] - 34); ctx.lineTo(e1[0], e1[1] - 3);
        ctx.strokeStyle = 'rgba(255,255,255,' + 0.75 * v1 + ')'; ctx.lineWidth = 1.4; ctx.stroke(); write(ctx, X.names.shadow, lx, e1[1] - 34, f1, v1); }
      return busy;
    }
    function haunt(ctx, now) {
      var t = now - ghost.t, a = clamp(t / 0.3), p;
      if (ghost.track) { var n = ghost.track.length; if (!n) return false;
        var put = function (i, v) { var q = ghost.track[Math.max(0, Math.min(n - 1, Math.round(i)))]; p = [CX + q.x * U, CY + q.y * U];
          cell(ctx, p[0], p[1], q.r * U * 0.97, PEARL, v); };
        if (reduce.matches || t > 6.6) { [0.06, 0.5, 0.94].forEach(function (v) { put(v * (n - 1), 0.62); }); return false; }
        put((0.5 - 0.5 * Math.cos(t * TAU / 3.2)) * (n - 1), 0.9 * a); return true; }
      var S = ghost.sets, k = reduce.matches || t > 1.4 + S.length * 3.2 ? -1 : t < 3 ? 0 : Math.floor((t - 1.4) / 1.6) % S.length;
      (k < 0 ? S.reduce(function (o, s) { return o.concat(s); }, []) : S[k]).forEach(function (c) {
        if (c.got) return; cell(ctx, CX + c.x * U, CY + c.y * U, Math.min(20, Math.sqrt(c.p.length * GRID * GRID / Math.PI)) * U * 0.92, PEARL, k < 0 ? 0.55 : 0.88 * a); });
      return k >= 0;
    }
    function tubeRings(now) {
      var rings = [], e = (now / 1.5) % 1, key = false; if (handle.hidden) return rings;
      try { key = handle.matches(':focus-visible'); } catch (x) { }
      if (handle.classList.contains('is-called')) { rings.push({ out: 1, wide: 3.4, color: '#FFFFFF' });
        if (!reduce.matches) rings.push({ out: 2 + 20 * e * (2 - e), wide: 2.6, color: 'rgba(255,255,255,' + 0.85 * (1 - e) + ')' }); }
      if (key) rings.push({ out: 1.4, wide: 4, color: '#E6C36A' });
      return rings; }
    function arrows(ctx, now) { var called = handle.classList.contains('is-called'), v = called ? (reduce.matches ? 1 : 0.62 + 0.38 * Math.sin(now * 5)) : 0.5;
      if (hold) v = 0.9; ctx.save(); [-1, 1].forEach(function (d) {
        var r = D * 1.08 * U, a0 = at + d * 0.17, a1 = at + d * 0.33, b = a1, x = CX + Math.sin(b) * r, y = CY - Math.cos(b) * r, tx = Math.cos(b) * d,
            ty = Math.sin(b) * d, nx = Math.sin(b), ny = -Math.cos(b);
        ctx.beginPath(); ctx.arc(CX, CY, r, a0 - Math.PI / 2, a1 - Math.PI / 2, d < 0); ctx.strokeStyle = 'rgba(255,255,255,' + v + ')'; ctx.lineWidth = 3;
        ctx.lineCap = 'round'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + tx * 8, y + ty * 8); ctx.lineTo(x + nx * 6.5 - tx * 1, y + ny * 6.5 - ty * 1);
        ctx.lineTo(x - nx * 6.5 - tx * 1, y - ny * 6.5 - ty * 1); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); });
      ctx.restore(); }
    var pic = stage(canvas, HIGH, draw); asks.push(pic.ask);
    function dirName() { return X.dirs[Math.round((((at % TAU) + TAU) % TAU) / TAU * 8) % 8]; }
    function settleTube() { handle.style.left = (CX + Math.sin(at) * D * 1.08 * U) / 6.4 + '%';
      handle.style.top = (CY - Math.cos(at) * D * 1.08 * U) / HIGH * 100 + '%'; var d = Math.round((((at % TAU) + TAU) % TAU) / TAU * 360) % 360;
      handle.setAttribute('aria-valuenow', d);
      handle.setAttribute('aria-valuetext', X.from.replace('{side}', dirName()) + (round === 3 ? '. ' + X.shadows + ' ' + num(count) : '')); }
    function moved() { if (round === 3 && !last.got) { mark = null; P.hush(); } }
    function turnBy(d) { var a = at; at = want = at + d; moved(); if (round === 3) pass(a, at); movedAt = secs(); call(handle, false); settleTube();
      pic.ask(); }
    function turnTo(a) { want = at + gap(a, at); moved(); call(handle, false); was = secs(); pic.ask(); }
    function put(n) { counts.forEach(function (c) { c.textContent = num(n); c.parentNode.style.visibility = n ? '' : 'hidden'; }); }
    function tell() { put(sides.length); }
    function shine() {
      if (round !== 1 && round !== 2) return; P.touched(); at = want; settleTube(); call(shineB, false);
      if (cells.every(function (q) { return q.got; })) return;
      if (sides.some(function (s) { return Math.abs(gap(s.a, at)) < 0.14; })) { P.tell(X.same); call(handle, true); pic.ask(); return; }
      sides.push({ a: at, c: HUES[sides.length % HUES.length], t: secs(), b: stripes(at) }); shone = secs(); mark = ghost = ray = null; hint = 0;
      m.set('ways', 0, 0.2); judge(); tell(); places(); var n = comps.length;
      P.tell(sides.length === 1 ? (round === 1 ? X.first : sides[0].b.length > 1 ? X.first2 : X.behind) : round === 1 ? X.more : n < 2 || comps.some(function (c) {
        return c.long > LONG; }) ? X.together : n > 2 ? X.crossings.replace('{n}', num(n)) : X.left, null); pic.ask();
    }
    function guess(x, y) {
      P.touched(); if (plain.skin(x, y, Z) > 2) { P.tell(X.outside); return; } if (round === 3) { inChest(x, y); return; }
      if (cells.every(function (q) { return q.got; })) return;
      mark = { x: x, y: y, t: secs() }; ghost = ray = null; hint = 0; if (!sides.length) { P.tell(X.unshone); call(shineB, true); pic.ask(); return; }
      var c = null, d = 13; comps.forEach(function (o) {
        o.p.forEach(function (k) { var e = Math.hypot(gx(k) - x, gy(k) - y); if (e < d) { d = e; c = o; } }); });
      if (!c) {
        var worst = null, by = -1; sides.forEach(function (s) {
          var f = sight(s.a, x, y).f, e = Math.min.apply(null, s.b.map(function (b) { return f < b[0] ? b[0] - f : f > b[1] ? f - b[1] : 0; }));
          if (e > by) { by = e; worst = s; } });
        if (by > 0.012) { ray = { a: worst.a, x: x, y: y, t: secs() }; mark.no = 1; P.tell(sides.length === 1 ? X.clear1 : X.clear, 'wrong'); } else {
          mark.no = 1; P.tell(X.edge, 'wrong'); }
        pic.ask(); return;
      }
      if (c.got) { mark = null; P.tell(X.have); pic.ask(); return; }
      if (sure(c)) { found(c); return; } call(handle, true); call(shineB, false);
      if (c.long > LONG) { ghost = { track: track(c), t: secs() }; var two = sides.length === 2 && Math.abs(gap(sides[0].a, sides[1].a));
        P.tell(sides.length === 1 ? X.along : two && two > 2.45 ? X.across : X.close); }
      else { var mine = sets.filter(function (s) { return s.indexOf(c) >= 0; });
        if (mine.length) { ghost = { sets: mine.concat(sets.filter(function (s) { return s.indexOf(c) < 0; })), t: secs() };
          P.tell(X.many.replace('{n}', num(comps.length))); } else {
          mark.no = 1; P.tell(X.chance, 'wrong'); }
        } pic.ask();
    }
    function found(c) {
      var q = cells.filter(function (q) { return !q.got; }).sort(function (a, b) {
        return Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y); })[0];
      q.got = secs(); c.got = true; mark = ghost = ray = null; call(handle, false); places();
      if (cells.some(function (q) { return !q.got; })) P.tell(X.one, 'right');
      else { P.stars(round); P.tell((round === 1 ? X.found1 : X.found2).replace('{n}', num(sides.length)), 'right'); P.show([]);
        handle.hidden = hintB.hidden = true; if (round === 1) P.lead(X.next2, function () { to(2); }); else P.lead(X.next3, function () { to(3); }); P.settle();
        } pic.ask();
    }
    function inChest(x, y) { if (last.got) return; mark = null; var d = Math.hypot(x - LAST.x, y - LAST.y);
      if (!count) { P.tell(X.unturned); call(handle, true); return; }
      if (d < 24) { if (count < 60) { P.tell(X.early); call(handle, true); return; } last.got = secs(); hintB.hidden = true; P.stars(3);
        P.tell(X.found3.replace('{n}', num(count)), 'right'); P.point(true); P.lead(X.on, onward(2));
        announce(X.found3.replace('{n}', num(count)) + ' ' + $('.cg-point', el).textContent); places(); pic.ask(); return; }
      mark = { x: x, y: y, t: secs(), no: 1 }; P.tell(count < 120 ? X.notyet : X.notcell, 'wrong'); pic.ask(); }
    ringed(spots, pic);
    function places() {
      var list = round === 3 ? (count > 110 && !last.got ? [{ x: LAST.x, y: LAST.y, name: X.roundcell }] : []) : comps.filter(function (c) {
        return !c.got; }).map(function (c, i, all) {
        return { x: c.x, y: c.y, name: all.length === 1 ? X.onlyplace : X.place.replace('{n}', num(i + 1)).replace('{total}', num(all.length)) }; });
      var had = spots.contains(doc.activeElement); spots.textContent = '';
      if (cells.length && cells.every(function (q) { return q.got; }) && round < 3) list = [];
      list.forEach(function (q) { var b = doc.createElement('button'); b.type = 'button'; b.className = 'cg-place'; b.setAttribute('aria-label', q.name);
        b.setAttribute('data-xy', q.x + ' ' + q.y); b.style.left = (CX + q.x * U) / 6.4 + '%'; b.style.top = (CY + q.y * U) / HIGH * 100 + '%';
        on(b, 'click', function () { guess(q.x, q.y); }); spots.appendChild(b); });
      if (had) { var f = $('button', spots); if (f) f.focus({ preventScroll: true }); else P.settle(); }
    }
    function to(k) {
      round = k; sides = []; comps = []; sets = []; mark = ghost = ray = null; hint = 0; shone = -99; over = null; last = { got: 0 }; P.hush(); P.point(false);
      P.lead(''); call(handle, false); call(shineB, false); handle.hidden = hintB.hidden = k === 0; at = want = 0;
      cells = (k === 1 ? ONE[turnNo % ONE.length] : k === 2 ? TWO[turnNo % TWO.length] : []).map(function (c, i) {
        return { x: c[0], y: c[1], r: c[2], c: k === 1 ? GOLD : [PINK, VIOLET][i], got: 0 }; });
      m.set('turn', k ? 1 : 0, k === 1 ? 1.9 : 0.8); m.set('names', k ? 0 : 1, 0.4, k ? 0 : 0.5); m.set('closed', k === 0 ? 0 : 1, 0.6, k === 1 ? 1.3 : 0);
      m.set('slice', k === 3 ? 1 : 0, 0.3); m.set('ways', k === 1 ? 1 : 0, 0.4, k === 1 ? 1.9 : 0);
      if (k === 3) { clearScan(); told(); call(handle, true); P.show(['turn']); P.say(X.r3); } else if (k) {
        tell(); P.show(['shine']); P.say(k === 1 ? X.r1 : X.r2); call(shineB, true); } else {
        P.show([]); P.say(X.m1, true); P.lead(X.go1, function () { to(1); }); }
      settleTube(); places(); pic.ask();
    }
    function hinted() {
      P.touched(); if (round === 3) {
        if (last.got) return; if (count < 200) { P.tell(X.hint3); call(handle, true); } else { hint = { x: LAST.x, y: LAST.y, t: secs() }; P.tell(X.hintcell); }
        pic.ask(); return; }
      if (!sides.length) { P.tell(X.hint0); call(shineB, true); return; } var c = comps.filter(function (c) { return !c.got && sure(c); })[0];
      if (c) { hint = { x: c.x, y: c.y, t: secs() }; P.tell(X.hintplace); pic.ask(); return; }
      var best = 0, far = -1; for (var i = 0; i < 72; i++) {
        var a = TAU * i / 72, d = Math.min.apply(null, sides.map(function (s) { var e = Math.abs(gap(s.a, a)); return Math.min(e, Math.PI - e); }));
        if (d > far + 1e-6) { far = d; best = a; } }
      turnTo(best); P.tell(X.hintside); call(shineB, true); pic.ask();
    }
    function spotOf(e) { var r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width * 640 - CX) / U, y: ((e.clientY - r.top) / r.height * HIGH - CY) / U }; }
    on(shineB, 'click', shine); on(hintB, 'click', hinted);
    on(canvas, 'click', function (e) {
      if (!round) return; var p = spotOf(e), r = Math.hypot(p.x, p.y);
      if (r > BORE * 0.985) { if (r < RING * 1.12 && !handle.hidden) { P.touched(); turnTo(Math.atan2(p.x, -p.y)); } } else guess(p.x, p.y); });
    on(canvas, 'pointermove', function (e) {
      if (e.pointerType === 'touch' || !round) return; var p = spotOf(e), inside = plain.skin(p.x, p.y, Z) < 2;
      canvas.style.cursor = inside ? 'crosshair' : Math.hypot(p.x, p.y) > BORE * 0.985 && Math.hypot(p.x, p.y) < RING * 1.12 ? 'pointer' : '';
      var o = inside ? p : null; if (o || over) { over = o; pic.ask(); } });
    on(canvas, 'pointerleave', function () { if (over) { over = null; pic.ask(); } });
    on(handle, 'pointerdown', function (e) {
      if (e.button) return; P.touched(); hold = { id: e.pointerId, far: 0, a: null }; try { handle.setPointerCapture(e.pointerId); } catch (x) { }
      var p = spotOf(e); hold.a = Math.atan2(p.x, -p.y); want = at; handle.classList.add('is-held'); handle.focus({ preventScroll: true }); e.preventDefault();
      pic.ask(); });
    on(handle, 'pointermove', function (e) {
      if (!hold || e.pointerId !== hold.id) return; var p = spotOf(e); if (Math.hypot(p.x, p.y) < 40) return; var a = Math.atan2(p.x, -p.y), d = gap(a, hold.a);
      hold.a = a; hold.far += Math.abs(d); if (d) turnBy(d); });
    function letGo(e) { if (!hold || e.pointerId !== hold.id) return; var tap = hold.far < 0.03; hold = null; handle.classList.remove('is-held');
      if (e.type === 'pointerup') { if (tap) shine(); else if (round === 1 || round === 2) call(shineB, true); else if (round === 3) places(); } pic.ask(); }
    on(handle, 'pointerup', letGo); on(handle, 'pointercancel', letGo); on(handle, 'focus', function () { pic.ask(); });
    on(handle, 'blur', function () { pic.ask(); });
    on(handle, 'keydown', function (e) {
      var k = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 45, PageDown: -45 }[e.key];
      if (k) { P.touched(); turnBy(k / 360 * TAU); if (round === 3) places(); else call(shineB, true); e.preventDefault();
        } else if (e.key === 'Enter' || e.key === ' ') {
        shine(); e.preventDefault(); } });
    var P = panel(el, 0, function () { turnNo++; to(1); });
    to(0); window.cg1 = { to: to, shine: shine, guess: guess, turnTo: turnTo, turnBy: turnBy, pic: pic, state: function () {
        return { round: round, at: at, sides: sides, cells: cells, comps: comps, sets: sets, count: count, queue: queue.length, sure: sure, last: last,
            long: LONG }; },
            puzzle: function (list, r) {
        to(r || (list.length === 1 ? 1 : 2)); cells = list.map(function (c, i) { return { x: c[0], y: c[1], r: c[2], c: [PINK, VIOLET][i], got: 0 }; }); } };
    function ahead() { var k = 0; (function go() {
        var t = performance.now(); while (k < VIEWS && performance.now() - t < 9) theScan().view(k++); if (k < VIEWS) setTimeout(go, 40); })(); }
    if (window.IntersectionObserver) {
      var eye = new IntersectionObserver(function (list) {
        if (list.some(function (e) { return e.isIntersecting; })) { eye.disconnect(); build(); setTimeout(ahead, 1500); } }, { rootMargin: '600px' });
      eye.observe(root); } else {
      build(); ahead(); }
  })();
  (function () {
    var el = $('[data-cg2]'), canvas = $('canvas', el), level = $('[data-level]', el), bar = $('[data-scale]', el), frame = $('.cg-window', el),
        pointer = $('[data-mark]', el), line = $('[data-line]', el), spots = $('[data-spots]', el), hintB = $('[data-hint]', el), X = T.s2;
    var HIGH = 424, S = 1.5, CX = 320, CY = 206, WIDE = 300, START = -250, HUE = {
      lung: TEAL, heart: CORAL, vessel: CORAL, bone: GOLD }, REACH = 3.8, near = null;
    var BEST = { lungs: -700, soft: 60, bones: 680 }, ROUND = { lungs: -796, soft: 45, bones: 300 };
    var s = null, mid = START, from = null, since = 0, to = START, drawn = '', got = {}, spot = null, hint = null, held = null, moved = false, zone = '';
    function make() { if (!s) s = slab([-200, -136, Z], [1, 0, 0], [0, 1, 0], 400, 268, 0.8, chest); }
    function at(x, y) { return [CX + x * S, CY + y * S]; }
    function gray(v, c) { return clamp((v - (c - WIDE / 2)) / WIDE); }
    function shows(q) { var g = gray(ROUND[q.key], mid); return Math.max(Math.abs(gray(q.body, mid) - g), Math.abs(gray(q.core, mid) - g)) >= 0.1; }
    function draw(ctx, now) {
      make(); var busy = false; if (from !== null) {
        var p = reduce.matches ? 1 : ease((now - since) / 0.9); mid = mix(from, to, p); if (p >= 1) from = null; else busy = true; }
      var key = Math.round(mid) + '';
      if (key !== drawn) { print(s, mid - WIDE / 2, mid + WIDE / 2); drawn = key;
        bar.style.setProperty('--lo', clamp((mid - WIDE / 2 + 1000) / 2000) * 100 + '%');
        bar.style.setProperty('--hi', clamp((mid + WIDE / 2 + 1000) / 2000) * 100 + '%'); }
      ctx.beginPath(); for (var x = -200; x <= 200; x += 10) {
        var q = at(x, 131 - 0.00062 * x * x); if (x > -200) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }
      ctx.strokeStyle = 'rgba(233,217,255,0.5)'; ctx.lineWidth = 3.4; ctx.stroke();
      ctx.save(); ctx.translate(CX, CY); ctx.scale(S, S); ctx.beginPath(); outline(ctx); ctx.restore(); ctx.strokeStyle = 'rgba(233,217,255,0.75)';
      ctx.lineWidth = 3; ctx.stroke(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s.paper, CX - 200 * S, CY - 136 * S, 400 * S, 268 * S);
      HIDDEN.forEach(function (q) { if (!got[q.key]) return; var w = at(q.x, q.y), r = q.r * S, t = now - got[q.key];
        cell(ctx, w[0], w[1], (r + 2) * pop(reduce.matches ? 9 : t), q.c, 1); ctx.beginPath(); ctx.arc(w[0], w[1], r + 8, 0, TAU);
        ctx.strokeStyle = rgba(q.c, 0.95); ctx.lineWidth = 1.8; ctx.stroke(); if (t < 1) busy = true; });
      if (spot) {
        var v = at(spot.x, spot.y), h = HUE[spot.name] || PEARL, size = Math.max(19, 13 * pic.px), text = num((spot.v > 0 ? '+' : '') + spot.v);
        ctx.beginPath();
        ctx.arc(v[0], v[1], 7, 0, TAU); ctx.strokeStyle = 'rgba(16,8,32,0.9)'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = rgba(h, 1);
        ctx.lineWidth = 2.4; ctx.stroke();
        ctx.font = '700 ' + size + 'px ' + T.font;
        var wide = ctx.measureText(text).width + size, bx = Math.min(640 - wide - 6, Math.max(6, v[0] - wide / 2)), by = v[1] - size * 2.5;
        if (by < 6) by = v[1] + size; box(ctx, bx, by, wide, size * 1.7, size * 0.6); ctx.fillStyle = 'rgba(16,8,32,0.94)'; ctx.fill();
        ctx.strokeStyle = rgba(h, 1); ctx.lineWidth = 2; ctx.stroke(); ctx.direction = 'ltr'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
        ctx.textBaseline = 'middle'; ctx.fillText(text, bx + wide / 2, by + size * 0.88);
      }
      placeRing(ctx, spots, at, 8.5 * S, pic.px);
      if (hint) { var o = at(hint.x, hint.y); if (!rings(ctx, o[0], o[1], now - hint.t, 2.6)) hint = null; else busy = true; }
      return busy;
    }
    var pic = stage(canvas, HIGH, draw);
    ringed(spots, pic);
    function count() { return HIDDEN.filter(function (q) { return got[q.key]; }).length; }
    function zoneOf(c) { return c < -880 ? 'air' : c < -455 ? 'lungs' : c < -175 ? 'none' : c < 230 ? 'soft' : 'bones'; }
    function told(quiet) { var k = moved ? zoneOf(to) : 'start'; if (k !== zone) { zone = k; line.textContent = moved ? X.lines[k] : X.scale; } k = zoneOf(to);
      level.value = to; level.setAttribute('aria-valuetext', X.range.replace('{a}', num(Math.round(to - WIDE / 2))).replace('{b}', num(Math.round(to + WIDE / 2))) + '. ' + X.lines[k]);
      places(); if (!quiet) pic.ask(); }
    function setTo(c, slow) { c = Math.max(-850, Math.min(850, c)); P.touched(); moved = true; call(frame, false);
      if (slow) { from = mid; since = secs(); to = c; } else { from = null; mid = to = c; } told(); }
    function patch(x, y, k) {
      make(); var i = Math.round((x + 200) / 0.8), j = Math.round((y + 136) / 0.8), v = 0, c = 0, lo = 1e9, hi = -1e9, a, b;
      for (b = -k; b <= k; b++) for (a = -k; a <= k; a++) {
        var n = (j + b) * s.W + i + a, o = i + a >= 0 && i + a < s.W && j + b >= 0 && j + b < s.H && s.inside[n] > 0.5 ? s.v[n] : -1000; v += o; c++;
        lo = Math.min(lo, o); hi = Math.max(hi, o); }
      return { v: Math.max(-1000, Math.round(v / c)), wide: hi - lo };
    }
    function part(x, y, v) {
      chest.base(x, y, Z); var p = chest.parts; if (p.bone > 0.5) return 'bone'; if (Math.hypot(x - 21, y - 47) < 13) return 'vessel';
      if (p.blood > 0.5) return v < 0 ? 'fat' : 'heart'; if (p.lung > 0.5) return 'lung';
      if (Math.hypot(x / 8.8, (y - 96) / 8) < 1) return 'canal'; if (p.gristle > 0.5) return 'gristle';
      return v < -900 ? 'air' : v < -50 ? 'fat' : Math.hypot(x / 146, y / 94) < 0.92 ? 'soft' : 'muscle';
    }
    function measure(x, y, q) {
      var a, b, d, at = null, best = -0.6; if (q) return { x: q.x, y: q.y, v: patch(q.x, q.y, 2).v, name: part(q.x, q.y) };
      if (!near) near = chest.tree.filter(function (t) { return Math.min(t[2], t[5]) < Z + 6 && Math.max(t[2], t[5]) > Z - 6; });
      function each(f) { for (a = -REACH; a <= REACH; a += 0.8) for (b = -REACH; b <= REACH; b += 0.8) if (a * a + b * b <= REACH * REACH) f(x + a, y + b); }
      each(function (u, w) { d = near.reduce(function (m, t) { return Math.min(m, chest.seg(u, w, Z, t)); }, 9);
        if (d < best) { chest.base(u, w, Z); if (chest.parts.lung > 0.8) { best = d; at = [u, w]; } } });
      if (at) return { x: at[0], y: at[1], v: patch(at[0], at[1], 0).v, name: 'vessel' };
      best = 1e9; at = [x, y, patch(x, y, 2).v];
      each(function (u, w) { if (chest.skin(u, w, Z) > -1) return; var p = patch(u, w, 2), e = p.wide + 6 * Math.hypot(u - x, w - y);
        if (e < best) { best = e; at = [u, w, p.v]; } });
      return { x: at[0], y: at[1], v: at[2], name: part(at[0], at[1], at[2]) };
    }
    function tryAt(x, y) {
      P.touched(); hint = null; var q = HIDDEN.filter(function (q) { return Math.hypot(q.x - x, q.y - y) < q.r + 7 + 4 * pic.px; })[0];
      if (q && got[q.key]) { spot = null; pointer.hidden = true; P.tell(X.have); pic.ask(); return; }
      if (q && shows(q)) { got[q.key] = secs(); spot = null; pointer.hidden = true; var n = count(); P.stars(n); P.tell(X.found[q.key], 'right'); places();
        if (n === 3) { hintB.hidden = true; P.point(true); P.lead(X.on, onward(3)); announce(X.found[q.key] + ' ' + $('.cg-point', el).textContent); }
        pic.ask(); return; }
      if (plain.skin(x, y, Z) > 0) { P.tell(X.outside); return; }
      spot = measure(x, y, q); pointer.style.setProperty('--at', clamp((spot.v + 1000) / 2000) * 100 + '%'); pointer.hidden = false;
      var t = X.read[spot.name].replace('{n}', '\u2066' + num((spot.v > 0 ? '+' : '') + spot.v) + '\u2069'); P.tell(t + ' ' + (q ? X.odd : X.miss)); pic.ask();
    }
    function places() { $all('button', spots).forEach(function (b) {
        var k = b.getAttribute('data-place'), q = HIDDEN.filter(function (h) { return h.key === b.getAttribute('data-holds'); })[0];
        b.setAttribute('aria-label', X.places[k] + (q ? got[q.key] ? ', ' + X.got : shows(q) ? ', ' + X.shows : '' : '')); }); }
    function spotOf(e) { var r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width * 640 - CX) / S, ((e.clientY - r.top) / r.height * HIGH - CY) / S]; }
    on(canvas, 'click', function (e) { var p = spotOf(e); tryAt(p[0], p[1]); });
    $all('button', spots).forEach(function (b) {
      on(b, 'click', function (e) { var p = e.detail ? spotOf(e) : b.getAttribute('data-xy').split(' ').map(Number);
        if (e.detail === 0) { var q = HIDDEN.filter(function (h) { return h.key === b.getAttribute('data-holds'); })[0];
          if (q && !shows(q) && !got[q.key]) p = b.getAttribute('data-read').split(' ').map(Number); }
        tryAt(p[0], p[1]); }); });
    function numberAt(e) { var r = bar.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 2000 - 1000; }
    on(bar, 'pointerdown', function (e) {
      if (e.button) return; var n = numberAt(e); held = { id: e.pointerId, off: Math.abs(n - to) < WIDE / 2 + 40 ? n - to : 0 };
      try { bar.setPointerCapture(e.pointerId); } catch (x) { } if (!held.off && Math.abs(n - to) > 1) setTo(n, true); frame.classList.add('is-held');
      e.preventDefault(); });
    on(bar, 'pointermove', function (e) { if (held && e.pointerId === held.id) setTo(numberAt(e) - held.off); });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      on(bar, t, function (e) { if (held && e.pointerId === held.id) { held = null; frame.classList.remove('is-held'); } }); });
    on(level, 'input', function () { setTo(+level.value); });
    on(hintB, 'click', function () {
      P.touched(); var q = HIDDEN.filter(function (q) { return !got[q.key] && shows(q); })[0];
      if (q) { hint = { x: q.x, y: q.y, t: secs() }; P.tell(X.hintplace); pic.ask(); return; } q = HIDDEN.filter(function (q) { return !got[q.key]; })[0];
      if (!q) return; spot = null; pointer.hidden = true; setTo(BEST[q.key], true); P.tell(X.hint[q.key]); });
    function begin() { P.lead(''); got = {}; moved = false; hintB.hidden = false; spot = hint = null; pointer.hidden = true; from = null; mid = to = START;
      call(frame, true); told(); }
    var P = panel(el, 1, begin); P.show(['grays']); P.say(X.m, true); begin();
    window.cg2 = { setTo: setTo, tryAt: tryAt, shows: shows, got: function () { return got; }, pic: pic, at: function () { return mid; } };
  })();
  (function () {
    var el = $('[data-cg3]'), canvas = $('canvas', el), X = T.s3, HIGH = 652, LO = -960, HI = 640, STEPS = 48, SLICES = 53, way = 'across',
        state = {}, s = null,
        fine = '', LOW = -120, TOP = 140, PACE = (TOP - LOW) / (SLICES - 1), m = movers({ near: 0 }), cap = null, SCENE = 326;
    var WAY = {
      across: { u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1], w: 412, h: 268, o: [-206, -136], a: TOP, b: LOW, k: 1.02 }, front: {
        u: [1, 0, 0], v: [0, 0, -1], n: [0, 1, 0], w: 412, h: TOP - LOW, o: [-206, -TOP], a: -96, b: 96, k: 1.05 }, side: {
        u: [0, 0, 1], v: [0, 1, 0], n: [1, 0, 0], w: TOP - LOW, h: 268, o: [LOW, -136], a: -166, b: 166, k: 1.03 }
    };
    var slide = $('[data-slide]', el), taken = $('[data-taken]', el), ways = $all('[data-way]', el), range = $('[data-cut]', el),
        ends = $all('[data-part=cut] .mx-stops li', el), line = $('[data-line]', el), rows = $all('[data-row]', el), hintB = $('[data-hint]', el);
    var phase = 0, ringAt = TOP, goal = TOP, least = TOP + 1, done = false, was = 0, got = {}, asked = 0;
    ROWS.forEach(function (r) { r.cells = r.cells.map(function (c) { return { x: c[0], y: c[1], z: c[2], r: 9 }; }); });
    function steps() { return way === 'across' ? SLICES - 1 : STEPS; }
    function reset() { glide = fresh = false; stir = -9; sharp = null; state = { across: SLICES - 1, front: 12, side: 15 }; got = {}; way = 'across';
      ringAt = goal = TOP; least = TOP + 1; done = false; phase = 0; m.set('near', 0, 0); s = null; fine = ''; slide.value = 0; asked = 0; }
    function dot(a, q) { return a[0] * q.x + a[1] * q.y + a[2] * q.z; }
    function depth() { var w = WAY[way]; return w.a + (w.b - w.a) * state[way] / steps(); }
    function slice(z) { return Math.round((TOP - z) / PACE); }
    function corner(w, d) { return [0, 1, 2].map(function (i) { return w.n[i] * d + w.u[i] * w.o[0] + w.v[i] * w.o[1]; }); }
    function shot(w, d, mm) { var t = slab(corner(w, d), w.u, w.v, w.w, w.h, mm); print(t, LO, HI); return t; }
    var deck = [], hand = null, sharp = null, stir = -9, glide = false, fresh = false, pressed = 0;
    function card(n) { return deck[n] || (deck[n] = shot(WAY.across, TOP - n * PACE, 1.9)); }
    function deal() { var n = 0, w = WAY.across; while (deck[n]) n++; if (n >= SLICES) { hand = null; return; }
      if (!hand || hand.n !== n) { hand = easel(corner(w, TOP - n * PACE), w.u, w.v, w.w, w.h, 1.9); hand.n = n; }
      if (hand.go(8)) { deck[n] = hand.slab(); print(deck[n], LO, HI); hand = null; } setTimeout(deal, 30); }
    function rest(d) {
      var w = WAY[way], key = way + d.toFixed(2) + '/0.9'; if (key === fine) return false;
      if (!sharp || sharp.key !== key) { sharp = easel(corner(w, d), w.u, w.v, w.w, w.h, 0.9); sharp.key = key; }
      if (!sharp.go(8)) return true; s = sharp.slab(); print(s, LO, HI); fine = key; sharp = null; return false;
    }
    function make(d, mm) { var key = way + d.toFixed(2) + '/' + mm; if (key === fine) return; fine = key; s = shot(WAY[way], d, mm); }
    function lay(ctx, cam, t, w, d) {
      var P = cam.apply(null, [0, 1, 2].map(function (i) { return w.n[i] * d + w.u[i] * w.o[0] + w.v[i] * w.o[1]; })), a = [cam.ax, cam.ay, cam.az],
          ux = [0, 1].map(function (i) { return w.u[0] * a[0][i] + w.u[1] * a[1][i] + w.u[2] * a[2][i]; }),
              vy = [0, 1].map(function (i) { return w.v[0] * a[0][i] + w.v[1] * a[1][i] + w.v[2] * a[2][i]; });
      ctx.transform(ux[0], ux[1], vy[0], vy[1], P[0], P[1]); ctx.imageSmoothingQuality = 'high'; if (t) ctx.drawImage(t.paper, 0, 0, w.w, w.h); }
    var FX = 320, FY = 495;
    function seen(q, d) { var w = WAY[way], off = dot(w.n, q) - d, r = q.r * q.r - off * off;
      return r > 4 ? { x: FX + (dot(w.u, q) - w.o[0] - w.w / 2) * w.k, y: FY + (dot(w.v, q) - w.o[1] - w.h / 2) * w.k, r: Math.sqrt(r) * w.k } : null; }
    var edges = {}, LK = person.look;
    function edge(z) { var k = Math.round(z); if (edges[k]) return edges[k];
      for (var o = [], n = 0; n < 120; n++) {
        var a = TAU * n / 120, c = Math.cos(a), t = Math.sin(a), lo = 10, hi = 240;
        for (var i = 0; i < 14; i++) { var q = (lo + hi) / 2; if (chest.skin(c * q, t * q, k, true) < 0) lo = q; else hi = q; } o.push([c * lo, t * lo]); }
      o.faces = o.map(function (p, i) { var a = o[(i + 119) % 120], b = o[(i + 1) % 120]; return (b[1] - a[1]) * LK[0] - (b[0] - a[0]) * LK[1] < 0; });
      return (edges[k] = o); }
    function band(ctx, cam, z, maxX, minY) {
      var o = edge(z), first = 0, pen = false, was = null, i; for (i = 0; i < 120; i++) if (o.faces[i] && !o.faces[(i + 119) % 120]) first = i; ctx.beginPath();
      for (i = 0; i < 120; i++) { var p = o[(first + i) % 120]; if (!o.faces[(first + i) % 120]) break; var ok = p[0] <= maxX && p[1] >= minY, q = p;
        if (was && ok !== was.ok) { var t = was.p[0] > maxX || p[0] > maxX ? (maxX - was.p[0]) / (p[0] - was.p[0]) : (minY - was.p[1]) / (p[1] - was.p[1]);
          q = [mix(was.p[0], p[0], t), mix(was.p[1], p[1], t)]; var e = cam(q[0], q[1], z); if (pen) ctx.lineTo(e[0], e[1]); else ctx.moveTo(e[0], e[1]);
          pen = ok; }
        if (ok) { var f = cam(p[0], p[1], z); if (pen) ctx.lineTo(f[0], f[1]); else ctx.moveTo(f[0], f[1]); pen = true; } was = { p: p, ok: ok }; }
    }
    function lines(ctx, cam, from, step, a, maxX, minY) {
      for (var z = TOP; z > from; z -= step) {
        band(ctx, cam, z, maxX == null ? 1e9 : maxX, minY == null ? -1e9 : minY); ctx.strokeStyle = 'rgba(92,74,150,' + a + ')'; ctx.lineWidth = 1;
        ctx.stroke(); } }
    function table(ctx, cam, from, to, shade, open) {
      function way3(list, shut) { ctx.beginPath();
        list.forEach(function (p, i) { var q = cam(p[0], p[1], p[2]); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
        if (shut) ctx.closePath(); }
      var W = 226, A = 110, B = 134;
      way3([[-W, A, from], [-W, A, to], [W, A, to], [W, A, from]], true); ctx.fillStyle = '#6C5AA8'; ctx.fill(); ctx.save(); ctx.clip(); shade(ctx, cam);
      ctx.restore(); way3([[W, A, from], [W, A, to], [W, B, to], [W, B, from]], true); ctx.fillStyle = '#4A3C80'; ctx.fill();
      way3([[-W, A, from], [W, A, from], [W, B, from], [-W, B, from]], true); ctx.fill();
      ctx.strokeStyle = 'rgba(233,217,255,0.5)'; ctx.lineWidth = 1.2; ctx.lineJoin = 'round';
      way3([[-W, A, to], [-W, A, from], [W, A, from], [W, A, to]], !open); ctx.stroke(); way3([[-W, A, from], [-W, B, from], [W, B, from], [W, B, to]]);
      ctx.stroke(); way3([[W, A, from], [W, B, from]]); ctx.stroke(); if (!open) { way3([[W, A, to], [W, B, to]]); ctx.stroke(); }
    }
    function before(ctx, cam, z) { var o = edge(z).map(function (p) { return cam(p[0], p[1], z); }), d = [-cam.az[0], -cam.az[1]], n = [-d[1], d[0]],
        a = 0, b = 0;
      o.forEach(function (p, i) { var v = p[0] * n[0] + p[1] * n[1]; if (v < o[a][0] * n[0] + o[a][1] * n[1]) a = i;
        if (v > o[b][0] * n[0] + o[b][1] * n[1]) b = i; });
      ctx.beginPath(); var far = 1500, i = a,
          up = (function () { var k = (a + 1) % 120; return (o[k][0] - o[a][0]) * d[0] + (o[k][1] - o[a][1]) * d[1] < 0 ? 1 : 119; })();
      ctx.moveTo(o[a][0] + d[0] * far, o[a][1] + d[1] * far); for (;;) { ctx.lineTo(o[i][0], o[i][1]); if (i === b) break; i = (i + up) % 120; }
      ctx.lineTo(o[b][0] + d[0] * far, o[b][1] + d[1] * far); ctx.closePath(); }
    var RX = 428, RY = 156, SMALL = 0.3256, OUT = 430, IN = 266, GEAR = 340, DEEP = 104, WIDE = 77 / 180 * Math.PI, NX = 232, NY = 168, BIG = 0.82,
        even = [], n;
    for (n = 0; n < 55; n++) even.push(1);
    function follow(now) { var most = 170 * Math.min(0.05, now - was), go = goal - ringAt; was = now; if (!glide) return now - stir < 0.13;
      if (Math.abs(go) <= most) { ringAt = goal; glide = false; stir = now; } else ringAt += most * (go < 0 ? -1 : 1);
      slide.value = (TOP - ringAt) / (TOP - LOW) * 100; scanned(); return true; }
    function scanned() { if (ringAt < least) least = ringAt; counted(); }
    function counted() { var n = least > TOP ? 0 : Math.min(SLICES, Math.round((TOP - least) / (TOP - LOW) * (SLICES - 1)) + 1);
      taken.textContent = X.slices.replace('{n}', num(n)).replace('{total}', num(SLICES)); slide.setAttribute('aria-valuetext', taken.textContent);
      if (n === SLICES && !done) { done = true; P.say(X.m1b); P.lead(X.go, open); } }
    function cutThrough(r, d) { var w = WAY[way]; return r.cells.filter(function (q) { return Math.abs(dot(w.n, q) - d) < q.r * 0.8; }); }
    function draw(ctx, now) {
      var moving = follow(now), near = m.get('near', now), first = phase === 0, z = ringAt, busy = m.busy(now) || moving, w = WAY[way],
          d = first ? TOP - slice(z) * PACE : depth(), f = Math.max(16, 11 * pic.px);
      if (first) { way = 'across'; w = WAY.across; if (least <= TOP) { if (moving || !s) { s = card(slice(z)); fine = ''; } else if (rest(d)) busy = true; }
        } else if (!moving && rest(d)) busy = true;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 640, SCENE); ctx.clip();
      if (near < 0.999 && person.ready()) {
        var far = 1 - near, k = mix(SMALL, BIG, near), mid = [0, 0, mix(z, 60, near)], cam = person.camera(mix(RX, NX, near), mix(RY, NY, near), k, mid),
            wide = look(cam(0, 0, z)[0], cam(0, 0, z)[1], k * GEAR / 271.4, person.yaw, person.pitch, [0, 0, z]), ring = clamp(1 - near * 2.2),
                beta = reduce.matches ? 0 : (TOP - z) / 58 * TAU;
        ctx.globalAlpha = clamp(far * 1.6);
        if (ring > 0) { ctx.save(); ctx.globalAlpha *= ring; drum(ctx, cam, z, OUT, IN, DEEP, -1); ctx.restore(); }
        table(ctx, cam, -1262, 590, person.shadow); person.whole(ctx, cam); if (least <= TOP) lines(ctx, cam, least, 13, 0.6);
        if (ring > 0) {
          ctx.save(); ctx.globalAlpha *= ring;
          pathIn(ctx, wide, z, function (c) {
            var D = 271.4, x = Math.sin(beta) * D, y = -Math.cos(beta) * D, a = Math.PI / 2 + beta; c.moveTo(x, y); c.arc(0, 0, D, a - WIDE, a + WIDE);
            c.closePath(); c.fillStyle = rgba(VIOLET, 0.34); c.fill(); });
          drum(ctx, cam, z, OUT, IN, DEEP, 1); gear(ctx, wide, z, { beta: beta, beam: 1, bright: even, d: 271.4, wide: WIDE, thick: 26, size: 0.62, alpha: 1 });
          table(ctx, cam, -1262, z, person.shadow, true); ctx.save(); before(ctx, cam, z); ctx.clip(); ctx.save(); person.whole(ctx, cam); ctx.restore();
          ctx.restore(); band(ctx, cam, z, 1e9, -1e9); ctx.strokeStyle = '#FF8A78'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        }
      }
      if (near > 0.001 && person.ready(true)) {
        var c2 = person.camera(mix(RX, NX, near), mix(RY, NY, near), mix(SMALL, BIG, near), [0, 0, mix(z, 60, near)]); if (first) { d = LOW; }
        person.open(w.n, d, LOW); ctx.save(); ctx.globalAlpha = clamp(near * 1.6 - 0.6); table(ctx, c2, -1262, 590, person.dark); person.cut(ctx, c2);
        var side = way === 'side' ? d : 1e9, front = way === 'front' ? d : -1e9; lines(ctx, c2, way === 'across' ? d + 3 : LOW, 10, 0.5, side, front);
        if (way !== 'across') { if (!cap) cap = shot(WAY.across, LOW + 1, 1.2); ctx.save(); ctx.save(); lay(ctx, c2, null, WAY.across, LOW); ctx.beginPath();
          if (way === 'front') ctx.rect(0, d + 136, 412, 300); else ctx.rect(0, 0, d + 206, 300); ctx.restore(); ctx.clip(); ctx.save();
          lay(ctx, c2, cap, WAY.across, LOW); ctx.restore(); ctx.restore(); }
        ctx.save(); lay(ctx, c2, s, w, d); ctx.restore(); ctx.save(); lay(ctx, c2, null, w, d); if (way === 'across') box(ctx, -3, 11, w.w + 6, 232, 54);
        else if (way === 'front') box(ctx, -3, -8, w.w + 6, w.h + 16, 30); else box(ctx, -8, 11, w.w + 16, 232, 30); ctx.restore(); ctx.strokeStyle = '#FF8A78';
        ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
        if (!first) ROWS.forEach(function (r) { cutThrough(r, d).forEach(function (q) { var p = c2(q.x, q.y, q.z); cell(ctx, p[0], p[1], 7.6, r.c, 1); }); });
        ctx.restore();
      }
      var fade = ctx.createLinearGradient(0, SCENE - 16, 0, SCENE); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
      ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = fade; ctx.fillRect(0, SCENE - 16, 640, 16); ctx.restore();
      box(ctx, 62, 356, 516, 286, 16); ctx.fillStyle = 'rgba(10,5,22,0.92)'; ctx.fill(); ctx.strokeStyle = rgba(CORAL, 0.85); ctx.lineWidth = 2; ctx.stroke();
      if (s) { ctx.save(); box(ctx, 62, 356, 516, 286, 16); ctx.clip(); ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(s.paper, FX - w.w * w.k / 2, FY - w.h * w.k / 2, w.w * w.k, w.h * w.k);
        ROWS.forEach(function (r) {
          var on = cutThrough(r, d).map(function (q) { return seen(q, d); });
          if (on.length === 5) { ctx.beginPath(); on.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); });
            ctx.strokeStyle = rgba(r.c, 0.75); ctx.lineWidth = 3; ctx.stroke(); }
          var t = got[r.key] ? now - got[r.key] : 9; if (t < 1.2) busy = true;
          on.forEach(function (p, i) { cell(ctx, p.x, p.y, Math.max(6, p.r) * (on.length === 5 && !reduce.matches ? pop(clamp(t - i * 0.12) || 0.001) : 1), r.c, 1); });
        }); ctx.restore(); }
      write(ctx, first ? least > TOP ? X.cap.none : X.cap.slice.replace('{n}', num(slice(z) + 1)) : X.cap.pic, T.dir === 'rtl' ? 574 : 66, 340, f, 0.95, T.dir === 'rtl' ? 'right' : 'left');
      return busy;
    }
    var pic = stage(canvas, HIGH, draw); asks.push(pic.ask);
    on(window, 'resize', function () { if (!phase) P.room(X.m1b); });
    function open() { phase = 1; P.room(''); glide = false; ringAt = goal; state.across = slice(goal); m.set('near', 1, 1.3); P.lead(''); P.say(X.m2);
      P.show(['cut']); hintB.hidden = false; choose(way, true); }
    function tally() {
      var d = depth(), all = 0, words = [];
      ROWS.forEach(function (r) { var n = cutThrough(r, d).length, el = rows.filter(function (o) { return o.getAttribute('data-row') === r.key; })[0];
        var have = got[r.key] || n === 5; $all('i', el).forEach(function (b, i) { b.classList.toggle('is-on', have || i < n); });
        $('b', el).textContent = have ? X.got : X.of.replace('{n}', num(n)).replace('{total}', num(5));
        words.push(X.rows[r.key] + ' ' + (have ? X.got : num(n)));
        if (n === 5 && !got[r.key]) { got[r.key] = secs(); el.classList.add('is-found'); asked = 0;
          var k = ROWS.filter(function (o) { return got[o.key]; }).length; P.stars(k); P.tell(X.found[r.key] + (k < 3 ? ' ' + X.left[k] : ''), 'right');
          if (k === 3) { hintB.hidden = true; P.point(true); announce(X.found[r.key] + ' ' + $('.cg-point', $('[data-cg3]')).textContent); } } });
      range.setAttribute('aria-valuetext', X.cut.replace('{n}', num(+range.value + 1)).replace('{total}', num(steps() + 1)) + '. ' + words.join(T.dir === 'rtl' ? '، ' : ', '));
    }
    function move() { P.touched(); state[way] = +range.value; if (way === 'across') { s = card(state.across); fine = ''; } else make(depth(), 1.9); tally();
      stir = secs(); pic.ask(); }
    function choose(k, quiet) { way = k; press(ways, ways.filter(function (b) { return b.getAttribute('data-way') === k; })[0]); range.max = steps();
      range.value = state[k]; var from = k === 'across' ? 1 : 0; ends[0].textContent = X.ends[k][from]; ends[1].textContent = X.ends[k][1 - from];
      line.textContent = X.lines[k]; make(depth(), 0.9); tally(); pic.ask(); if (!quiet) announce(X.lines[k]); }
    ways.forEach(function (b) { on(b, 'click', function () { P.touched(); asked = 0; choose(b.getAttribute('data-way')); }); }); on(range, 'input', move);
    slide.step = 'any';
    ['pointerdown', 'keydown', 'pointermove'].forEach(function (t) { on(slide, t, function () { fresh = t !== 'pointermove'; }); });
    on(slide, 'input', function () {
      if (phase) return; P.touched(); call(slide, false); build(); if (least > TOP) least = TOP; goal = mix(TOP, LOW, slide.value / 100);
      if (fresh && !reduce.matches && Math.abs(goal - ringAt) > 12) {
        glide = true; pressed = goal; was = secs(); } else if (Math.abs(goal - pressed) > 7) glide = false;
      fresh = false;
      if (glide) slide.value = (TOP - ringAt) / (TOP - LOW) * 100; else { ringAt = goal; stir = secs(); } scanned(); pic.ask();
    });
    asks.push(function () { if (person.ready(true) && !deck.length) { deck.length = SLICES; setTimeout(deal, 2500); } });
    on(hintB, 'click', function () {
      P.touched(); var r = ROWS.filter(function (r) { return !got[r.key]; })[0]; if (!r) return;
      if (way !== r.key) { asked = 0; choose(r.key, true); P.tell(X.hintway[r.key]); return; } if (!asked) { asked = 1; P.tell(X.hintslow); return; }
      var w = WAY[way], q = r.cells[2]; state[way] = Math.round((dot(w.n, q) - w.a) / (w.b - w.a) * steps()); choose(way, true); });
    function begin() { reset(); rows.forEach(function (o) { o.classList.remove('is-found'); }); hintB.hidden = true; P.lead(''); P.show(['scan']);
      P.say(X.m1, true); P.room(X.m1b); counted(); call(slide, true); pic.ask(); }
    var P = panel(el, 2, begin); begin();
    window.cg3 = { ask: pic.ask, choose: choose, open: open, pic: pic, set: function (k, v) { choose(k, true); range.value = v; move(); }, state: function () {
        return { phase: phase, z: ringAt, way: way, at: state, got: got, done: done }; } };
  })();
})();
})();
