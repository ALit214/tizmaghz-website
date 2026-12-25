(function () {
  'use strict';
  var doc = document;
  if (!window.matchMedia || !doc.querySelectorAll || !window.getComputedStyle) return;
  function all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function cell(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
           '<circle cx="' + (x - r * 0.18).toFixed(1) + '" cy="' + (y - r * 0.18).toFixed(1) + '" r="' + (r * 0.36).toFixed(1) + '"/>';
  }
  function drawing(cls, box, inside) {
    return '<svg class="' + cls + '" viewBox="' + box + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false">' + inside + '</svg>';
  }
  var FIBRE = drawing('fill-cells', '0 0 520 200', '<path d="M6,138 C96,52 196,186 306,104 S 452,58 514,96"/>' +
      '<path d="M6,166 C120,108 236,204 356,142 S 470,128 514,150" opacity="0.5"/>' +
      cell(98, 100, 27) + cell(196, 150, 17) +
      '<path d="M306,82 a23,23 0 1 0 0,44"/><path d="M306,82 a23,23 0 1 1 0,44"/><path d="M306,84 L306,124" opacity="0.6"/>' +
      '<circle cx="290" cy="100" r="7.5"/><circle cx="322" cy="100" r="7.5"/>' +
      cell(414, 78, 15) + cell(468, 132, 9.5) + cell(40, 150, 11));
  var RTL = doc.documentElement.dir === 'rtl';
  function path(d, faint) { return '<path d="' + d + '"' + (faint ? ' opacity="0.5"' : '') + '/>'; }
  function dots(list) { return list.map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '"/>'; }).join(''); }
  var CORNERS = [
    path('M4 17 C 24 10, 38 37, 60 36 S 84 13, 101 17 C 114 21, 119 33, 111 40 C 104 46, 93 43, 91 34') + path('M8 41 C 18 36, 27 43, 38 43', 1) + cell(102, 31, 5.6) + cell(42, 17, 3.6),
    path('M4 26 C 20 16, 34 33, 50 38.5 S 86 40.5, 117 40.5') + path('M92.6 18.4 A 11 11 0 1 0 92.6 29.4') + path('M92.6 18.4 A 11 11 0 1 1 92.6 29.4') + dots([[81.4, 23.2, 3.6], [103.4, 23.2, 3.6]]) +
      path('M8 37 C 16 33, 24 38.5, 34 41.5', 1) + cell(54, 24, 4),
    path('M4 28.5 C 11.5 11, 19.5 11, 27 28.5 S 42.5 46, 50 28.5 S 65.5 11, 73 28.5 S 88.5 46, 96 28.5 S 110 13, 116 17.5') +
      path('M4 28.5 C 11.5 46, 19.5 46, 27 28.5 S 42.5 11, 50 28.5 S 65.5 46, 73 28.5 S 88.5 11, 96 28.5 S 110 44, 116 39.5') +
      path('M11 20V37M15.5 17V40M20 20V37M34 20V37M38.5 17V40M43 20V37M57 20V37M61.5 17V40M66 20V37M80 20V37M84.5 17V40M89 20V37M103 20V37M107.5 17.5V39.5M112 18V39', 1),
    path('M66.5 30.4H33.4A8.7 8.7 0 0 1 33.4 13H84.6A8.7 8.7 0 0 1 91.8 26.6') + '<rect x="65" y="26.6" width="51" height="17.4" rx="8.7"/>' +
      dots([[35, 21.8, 3], [45.4, 18.6, 1.9], [47, 26, 1.7], [56.4, 21.6, 3.2], [67.4, 18.4, 1.8], [77.6, 20.4, 2.6], [75, 35.6, 3], [85.6, 32.6, 1.8], [86.6, 39.4, 1.7], [96, 35, 3.2], [106.6, 36, 2.2]]) +
      path('M4 26 C 9 23, 13 25, 18 27', 1),
    '<path stroke-linejoin="round" d="' + (RTL ? 'M4 29 H 24.6 L 27.1 25 L 31.6 43 L 38.1 14 L 42.6 29 H 45.6 C 48.6 29, 49.6 24, 52.1 24 S 55.6 29, 58.6 29 H 90.6' :
      'M4 29 H 36 C 39 29, 40 24, 42.5 24 S 46 29, 49 29 H 52 L 56.5 14 L 63 43 L 67.5 25 L 70 29 H 90.6') + '"/>' + cell(102.6, 29, 12),
    path('M4 34 C 26 37, 44 32, 60 29 C 76 26, 82 17, 101 17.5') + path('M52 30.6 C 70 29, 82 39, 98 39.5') + path('M26 35 C 36 33, 42 38.6, 52 39.6', 1) + cell(108.5, 18.5, 6.4) + cell(103.4, 39.4, 4.8) + cell(56, 40.4, 3),
    path('M24 41.5 C 47 18, 82 9.5, 117 16.5') + path('M40 41.5 C 58 25, 86 18, 117 24.5', 1) + cell(97, 34.6, 6.2) + cell(77, 37.4, 4) + cell(112, 36, 3)
  ];
  function small(k) { return drawing('fill-cells', '2 11 115.5 35', CORNERS[k % CORNERS.length]); }
  var visit = 0;
  try { visit = parseInt(window.sessionStorage.getItem('visit'), 10) || 0; } catch (e) {   }
  var WIDTHS = [1.3, 1.3, 1.3, 1.3, 1, 1, 1, 1.4, 1.2, 1];
  function dish(lines) {
    return '<svg viewBox="60 90 480 430" fill="none" stroke="currentColor" stroke-linecap="round" aria-hidden="true" focusable="false">' +
      lines.map(function (d, i) { return '<path d="' + d + '" stroke-width="' + WIDTHS[i] + '" vector-effect="non-scaling-stroke"/>'; }).join('') + '</svg>';
  }
  var me = doc.currentScript || doc.querySelector('script[src$="fill.js"]'), asked = false, waiting = [];
  function lines(then) {
    if (window.SiteDish) { then(window.SiteDish); return; }
    waiting.push(then);
    if (asked || !me || !me.src) return;
    asked = true;
    var s = doc.createElement('script');
    s.src = me.src.replace(/fill\.js(\?.*)?$/, 'dish-lines.js');
    s.onload = function () { waiting.splice(0).forEach(function (f) { if (window.SiteDish) f(window.SiteDish); }); };
    s.onerror = function () { asked = false; waiting = []; };
    doc.head.appendChild(s);
  }
  function corner(drawn, small) {
    return drawing(small ? 'gl-art-sm' : 'gl-art', small ? '0 40 136 60' : '0 0 260 100',
      '<path d="M258 30 C 222 24, 196 80, 150 78 S 96 50, 66 62 C 50 69, 46 88, 32 94 C 22 98, 14 94, 13 85"/>' +
      '<path d="M258 56 C 224 50, 200 98, 158 96 S 112 78, 86 86" opacity="0.5"/>' +
      cell(150, 78, 7) + cell(206, 46, 4.6) + cell(96, 54, 3.4) + (drawn ? cell(29, 85, 5.5) : ''));
  }
  window.SiteArt = { lines: lines, cell: cell, fibre: FIBRE, corner: corner, small: small };
  function make(tag, cls, html) {
    var el = doc.createElement(tag);
    el.className = cls; el.setAttribute('aria-hidden', 'true'); el.innerHTML = html;
    return el;
  }
  function rowFills() {
    all('ul.doors, ul.lx-checks').forEach(function (list) {
      var kids = Array.prototype.filter.call(list.children, function (k) { return k.getBoundingClientRect().width > 0; });
      var cols = getComputedStyle(list).gridTemplateColumns.split(' ').map(parseFloat).filter(function (x) { return x > 0; }).length;
      if (cols < 2 || !kids.length) return;
      var rest = kids.length < cols ? cols - kids.length : (cols - kids.length % cols) % cols;
      if (!rest) return;
      var li = make('li', 'row-fill', FIBRE);
      li.style.gridColumn = 'span ' + rest;
      list.appendChild(li);
    });
  }
  var PAGE = doc.documentElement.getAttribute('data-tone') || 'violet';
  function partColour(band) {
    var own = /(?:^|\s)tone-(\w+)/.exec(band.className);
    return 'var(--' + (own ? own[1] : band.getAttribute('data-art-tone') || PAGE) + ')';
  }
  function bandArt() {
    all('main .band').forEach(function (band) {
      var art = make('div', 'band-art', small(visit));
      art.style.color = partColour(band);
      band.appendChild(art);
    });
  }
  function marginArt(drawn) {
    var DISH = dish(drawn);
    all('main .band').forEach(function (band) {
      var wrap = band.querySelector('.wrap'), title = band.querySelector('h2');
      if (!wrap || !title) return;
      var b = band.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      var margin = wr.left + parseFloat(getComputedStyle(wrap).paddingLeft) - b.left;
      var size = Math.round(margin * 1.2);
      if (margin < 100 || b.height < size) return;
      var rtl = getComputedStyle(band).direction === 'rtl';
      var art = make('div', 'margin-art', DISH), svg = art.firstChild;
      art.style.color = partColour(band);
      art.style.width = Math.round(margin) + 'px';
      svg.style.width = svg.style.height = size + 'px';
      svg.style.top = Math.round(136 - size / 2) + 'px';
      svg.style[rtl ? 'left' : 'right'] = Math.round(margin * 0.28 - size / 2) + 'px';
      if (!rtl) svg.style.transform = 'scaleX(-1)';
      band.appendChild(art);
    });
  }
  function cornerArt() {
    all('footer.site-footer').forEach(function (foot) {
      var door = !!foot.querySelector('.gl-door');
      var box = make('div', 'corner-art', corner(!door, false) + corner(!door, true));
      box.style.color = 'var(--' + PAGE + ')';
      foot.appendChild(box);
    });
  }
  var wide = window.matchMedia('(min-width: 900px)'), far = window.matchMedia('(min-width: 1700px)');
  var timer = null, round = 0;
  function layout() {
    var mine = ++round;
    all('.row-fill, .margin-art').forEach(function (el) { el.parentNode.removeChild(el); });
    if (wide.matches) rowFills();
    if (far.matches) lines(function (drawn) { if (mine === round) marginArt(drawn); });
  }
  function start() { cornerArt(); bandArt(); layout(); }
  function later() { clearTimeout(timer); timer = setTimeout(layout, 160); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('resize', later);
  window.addEventListener('load', later);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(later);
})();
