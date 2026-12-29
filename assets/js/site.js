(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var dataEl = doc.getElementById('site-data');
  if (!dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);
  var T = DATA.t;
  var LANG = DATA.lang;
  function $(sel, el) { return (el || doc).querySelector(sel); }
  function $all(sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); }
  function on(el, type, fn, opts) { if (el) el.addEventListener(type, fn, opts || false); }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {   } }
  };
  var session = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {   } },
    remove: function (k) { try { window.sessionStorage.removeItem(k); } catch (e) {   } }
  };
  function media(q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; }
  function onMediaChange(mq, fn) {
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }
  var DIGITS = { fa: '۰۱۲۳۴۵۶۷۸۹', ar: '٠١٢٣٤٥٦٧٨٩' };
  function digits(n) {
    var s = String(n);
    if (!DIGITS[LANG]) return s;
    return s.replace(/[0-9]/g, function (d) { return DIGITS[LANG].charAt(+d); });
  }
  function fill(tpl, vals) {
    return tpl.replace(/\{(\w+)\}/g, function (m, k) {
      if (!(k in vals)) return m;
      return typeof vals[k] === 'number' ? digits(vals[k]) : vals[k];
    });
  }
  var reduceMotion = media('(prefers-reduced-motion: reduce)');
  if (/"fresh"/.test(session.get('resume'))) $all('input').forEach(function (i) {
    i.checked = i.defaultChecked;
    if (!/^(radio|checkbox|button|submit)$/.test(i.type)) i.value = i.defaultValue;
  });
  function jumpTo(y) {
    var style = doc.documentElement.style, before = style.scrollBehavior;
    style.scrollBehavior = 'auto';
    window.scrollTo(0, y);
    style.scrollBehavior = before;
  }
  var themeButtons = $all('[data-theme-choice]');
  function showThemeChoice(choice) {
    themeButtons.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-theme-choice') === choice ? 'true' : 'false'); });
  }
  var savedTheme = store.get('theme');
  showThemeChoice(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'system');
  themeButtons.forEach(function (b) {
    on(b, 'click', function () {
      var choice = b.getAttribute('data-theme-choice');
      if (choice === 'light' || choice === 'dark') root.setAttribute('data-theme', choice);
      else root.removeAttribute('data-theme');
      store.set('theme', choice);
      showThemeChoice(choice);
    });
  });
  var keyboardUser = false;
  on(doc, 'keydown', function (ev) { if (!/^(Shift|Control|Alt|Meta)$/.test(ev.key)) keyboardUser = true; }, true);
  on(doc, 'pointerdown', function () { keyboardUser = false; }, true);
  on(doc, 'wheel', function () { keyboardUser = false; }, { passive: true });
  on(doc, 'touchstart', function () { keyboardUser = false; }, { passive: true });
  var menuToggle = $('.menu-toggle');
  var menu = doc.getElementById('site-menu');
  var compact = media('(max-width: 759.98px)');
  function menuOpen() { return !!(menu && menu.classList.contains('open')); }
  function setMenu(open) {
    if (!menuToggle || !menu) return;
    if (open) {
      markHere(true);
      var ex = $('.nav-explore', menu);
      if (ex && ex.classList.contains('is-here') && !ex.classList.contains('open')) {
        ex.classList.add('open');
        var b = $('.nav-explore-toggle', ex);
        if (b) b.setAttribute('aria-expanded', 'true');
      }
    }
    menu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  on(menuToggle, 'click', function () { setMenu(!menuOpen()); });
  on(menu, 'click', function (ev) {
    if (compact.matches && ev.target.closest && ev.target.closest('.site-nav a')) setMenu(false);
  });
  on(doc, 'pointerdown', function (ev) {
    if (menuOpen() && !menu.contains(ev.target) && !menuToggle.contains(ev.target)) setMenu(false);
  }, true);
  on(doc, 'keydown', function (ev) {
    if ((ev.key === 'Escape' || ev.key === 'Esc') && menuOpen()) {
      var inside = menu.contains(doc.activeElement);
      setMenu(false);
      if (inside) menuToggle.focus();
    }
  });
  on(menu, 'focusout', function (ev) {
    var to = ev.relatedTarget;
    if (menuOpen() && to && !menu.contains(to) && to !== menuToggle) setMenu(false);
  });
  onMediaChange(compact, function () { setMenu(false); });
  var menuY = 0;
  on(menu, 'touchstart', function (ev) { if (ev.touches.length === 1) menuY = ev.touches[0].clientY; }, { passive: true });
  on(menu, 'touchmove', function (ev) {
    if (!compact.matches || !menuOpen() || ev.touches.length !== 1) return;
    var y = ev.touches[0].clientY, dy = y - menuY;
    menuY = y;
    var canUp = menu.scrollTop > 0;
    var canDown = menu.scrollTop + menu.clientHeight < menu.scrollHeight - 1;
    if (((dy > 0 && !canUp) || (dy < 0 && !canDown)) && ev.cancelable) ev.preventDefault();
  }, { passive: false });
  var subItem = $('.nav-explore');
  var subToggle = $('.nav-explore-toggle');
  function subOpen() { return !!(subItem && subItem.classList.contains('open')); }
  function setSub(open) {
    if (!subItem || !subToggle) return;
    subItem.classList.toggle('open', open);
    subToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function subAtFirst() { setSub(!!(subItem && subItem.classList.contains('is-current'))); }
  if (compact.matches) subAtFirst();
  on(subToggle, 'click', function () { setSub(!subOpen()); });
  on(subItem, 'click', function (ev) {
    if (!compact.matches && ev.target.closest && ev.target.closest('.nav-sub a')) setSub(false);
  });
  on(doc, 'pointerdown', function (ev) {
    if (!compact.matches && subOpen() && !subItem.contains(ev.target)) setSub(false);
  }, true);
  on(doc, 'keydown', function (ev) {
    if (!compact.matches && (ev.key === 'Escape' || ev.key === 'Esc') && subOpen()) {
      var inside = subItem.contains(doc.activeElement);
      setSub(false);
      if (inside) subToggle.focus();
    }
  });
  on(subItem, 'focusout', function (ev) {
    var to = ev.relatedTarget;
    if (!compact.matches && subOpen() && to && !subItem.contains(to)) setSub(false);
  });
  onMediaChange(compact, function () { if (compact.matches) subAtFirst(); else setSub(false); });
  var Masthead = (function () {
    var mast = $('.masthead');
    if (!mast) return { settle: function () {}, away: function () {}, bottom: function () { return 0; }, height: function () { return 0; }, strip: function () { return 0; } };
    var lastY = window.pageYOffset;
    var down = 0;
    var up = 0;
    var ticking = false;
    var jumping = false;
    var jumpTimer = 0;
    function endJump() { jumping = false; lastY = window.pageYOffset; down = 0; up = 0; }
    function update() {
      ticking = false;
      var y = window.pageYOffset;
      if (jumping) {
        lastY = y;
        mast.classList.toggle('is-stuck', y > 8);
        mast.classList.toggle('is-hidden', y >= 140);
        clearTimeout(jumpTimer);
        jumpTimer = setTimeout(endJump, 200);
        return;
      }
      if (y > lastY) { down += y - lastY; up = 0; } else if (y < lastY) { up += lastY - y; down = 0; }
      lastY = y;
      mast.classList.toggle('is-stuck', y > 8);
      var keep = y < 140 || menuOpen() || (subOpen() && !compact.matches) || (keyboardUser && mast.contains(doc.activeElement));
      if (keep || up > 12) mast.classList.remove('is-hidden');
      else if (down > 24) mast.classList.add('is-hidden');
    }
    on(window, 'scroll', function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }, { passive: true });
    on(mast, 'focusin', function () { mast.classList.remove('is-hidden'); });
    if (lastY >= 140) mast.classList.add('is-hidden');
    update();
    return {
      settle: function () {
        lastY = window.pageYOffset; down = 0; up = 0;
        mast.classList.remove('is-hidden');
        mast.classList.toggle('is-stuck', lastY > 8);
      },
      away: function () {
        jumping = true;
        mast.classList.add('is-hidden');
        clearTimeout(jumpTimer);
        jumpTimer = setTimeout(endJump, 1200);
      },
      bottom: function () { return mast.classList.contains('is-hidden') ? 0 : Math.max(0, mast.getBoundingClientRect().bottom); },
      height: function () { return mast.offsetHeight; },
      strip: function () { var h = doc.documentElement; return h.getAttribute('data-rb') === '4' && !h.classList.contains('rb-off') ? 60 : 0; }
    };
  })();
  $all('.site-nav a[href^="#"]:not([href="#top"])').forEach(function (a) {
    on(a, 'click', function (ev) {
      if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || keyboardUser) return;
      Masthead.away();
    });
  });
  var SECTION_IDS = (function () {
    var main = $('main[data-sections]');
    return main ? main.getAttribute('data-sections').split(' ') : ['top', 'work', 'expertise', 'experience', 'explore', 'contact'];
  })();
  var BLOCKS = 'h1, h2, h3, h4, p, li, fieldset, figure';
  var BOXES = '.activity, .subactivity, .quiz, .lx-journey, .mx-game, .mx-zones';
  function readingPosition() {
    var root = doc.documentElement;
    if (window.pageYOffset < 2) return { at: 'start' };
    if (window.pageYOffset + window.innerHeight >= root.scrollHeight - 2) return { at: 'end' };
    var line = Masthead.bottom() + 8;
    var first = null;
    for (var s = 0; s < SECTION_IDS.length; s++) {
      var section = doc.getElementById(SECTION_IDS[s]);
      if (!section || section.getBoundingClientRect().bottom <= line) continue;
      var blocks = $all(BLOCKS, section);
      var pos = { section: SECTION_IDS[s], block: -1, frac: 0, gap: 0 };
      for (var i = 0; i < blocks.length; i++) {
        var r = blocks[i].getBoundingClientRect();
        if (r.height < 2 || r.bottom <= line) continue;
        if (r.top <= line) { pos.block = i; pos.frac = (line - r.top) / r.height; continue; }
        if (pos.block < 0) { pos.block = i; pos.gap = r.top - line; }
        break;
      }
      if (pos.block >= 0) return pos;
      first = first || pos;
    }
    return first || { at: 'start' };
  }
  function scrollTarget(pos) {
    var root = doc.documentElement;
    if (pos.at === 'start') return 0;
    if (pos.at === 'end') return Math.max(0, root.scrollHeight - window.innerHeight);
    var box = pos.box >= 0 && $all(BOXES)[pos.box];
    if (box && box.getBoundingClientRect().height > 2) return Math.max(0, Math.round(box.getBoundingClientRect().top + window.pageYOffset - pos.top));
    var section = doc.getElementById(pos.section);
    if (!section) return null;
    var el = pos.block >= 0 ? $all(BLOCKS, section)[pos.block] : null;
    var r = el && el.getBoundingClientRect();
    var frac = pos.frac || 0;
    var gap = pos.gap || 0;
    if (!r || r.height < 2) { r = section.getBoundingClientRect(); frac = 0; gap = 0; }
    var y = r.top + window.pageYOffset + (frac ? frac * r.height : -gap) - (Masthead.height() + 8);
    return Math.max(0, Math.round(y));
  }
  var HERE_ITEMS = { top: 'nav-home', work: 'nav-work', expertise: 'nav-expertise', experience: 'nav-experience',
                     explore: 'nav-sub-activities', contact: 'nav-contact' };
  var hereNow = null;
  function placeNow() {
    var root = doc.documentElement;
    if (window.pageYOffset < 2) return 'top';
    if (window.pageYOffset + window.innerHeight >= root.scrollHeight - 2) return 'contact';
    var line = Masthead.bottom() + 8;
    for (var s = 0; s < SECTION_IDS.length; s++) {
      var section = doc.getElementById(SECTION_IDS[s]);
      if (section && section.getBoundingClientRect().bottom > line) return SECTION_IDS[s];
    }
    return null;
  }
  function markHere(fresh) {
    if (!menu || $('main[data-sections]')) return;
    var id = placeNow();
    if (id === hereNow && !fresh) return;
    hereNow = id;
    $all('.is-here', menu).forEach(function (li) { li.classList.remove('is-here'); });
    $all('a[aria-current="location"]', menu).forEach(function (a) { a.removeAttribute('aria-current'); });
    var li = HERE_ITEMS[id] && $('.site-nav .' + HERE_ITEMS[id], menu);
    if (!li) return;
    li.classList.add('is-here');
    var a = $('a', li);
    if (a && !a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'location');
    if (id === 'explore') { var ex = $('.nav-explore', menu); if (ex) ex.classList.add('is-here'); }
  }
  var hereTicking = false;
  on(window, 'scroll', function () {
    if (hereTicking) return;
    hereTicking = true;
    window.requestAnimationFrame(function () { hereTicking = false; markHere(); });
  }, { passive: true });
  on(window, 'resize', function () { markHere(); });
  on(window, 'load', function () { markHere(); });
  markHere();
  (function () {
    var dish = $('.dish');
    if (!dish) return;
    var view = $('.dish-view', dish);
    var still = $('.dish-still', dish);
    var anim = $('.dish-anim:not(.dish-anim-still)', dish);
    var animStill = $('.dish-anim-still', dish);
    var video = $('.dish-video', dish);
    var canvas = $('.dish-canvas', dish);
    var button = $('.dish-pause', dish);
    var HOLD_START = parseFloat(view.getAttribute('data-hold-start')) || 0;
    var HOLD_END = parseFloat(view.getAttribute('data-hold-end')) || 0;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var userChoice = null;
    var mode = pickMode();
    var player = null;
    var ready = false;
    var loading = false;
    var fallbackTimer = null;
    var stillShown = false;
    var onScreen = true;
    var gl = null;
    var drawing = false;
    var frameCallbacks = true;
    var lastAnnounced = 0;
    var emptyChecked = false;
    var stillReady = false;
    function transparentVideoWorks() {
      if (!video || !video.canPlayType) return false;
      var ua = navigator.userAgent;
      var apple = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      if (apple || !/Chrome\/|Chromium\/|Firefox\//.test(ua)) return false;
      return video.canPlayType('video/webm; codecs="vp9"') !== '';
    }
    function twoLayerVideoWorks() {
      if (!canvas || !window.WebGLRenderingContext) return false;
      var v = doc.createElement('video');
      return !!(v.canPlayType && v.canPlayType('video/mp4; codecs="avc1.4D401F"'));
    }
    function pickMode() { return transparentVideoWorks() ? 'video' : twoLayerVideoWorks() ? 'canvas' : 'image'; }
    function wantsMotion() { return userChoice === null ? !(reduceMotion.matches || saveData) : userChoice === 'play'; }
    function layer() { return mode === 'canvas' ? canvas : mode === 'video' ? video : anim; }
    function showOnly(el) { [still, anim, animStill, video, canvas].forEach(function (x) { if (x) x.hidden = x !== el; }); }
    function picture(el) { if (!el.getAttribute('src')) el.src = el.getAttribute('data-src'); showOnly(el); }
    function loaded(el) { return el.complete && el.naturalWidth > 0; }
    function pausePicture() { return mode === 'image' ? animStill : still; }
    function prepareStill() {
      var el = pausePicture();
      if (!el.getAttribute('src')) el.src = el.getAttribute('data-src');
      var done = function () { if (el === pausePicture() && loaded(el)) stillReady = true; };
      if (el.decode) el.decode().then(done, function () {   });
      else on(el, 'load', done);
    }
    function showStill() {
      if (player && !player.paused) player.pause();
      var el = mode === 'image' && userChoice === 'pause' ? animStill : still;
      if (el === animStill && !anim.hidden && !loaded(el)) {
        if (!el.getAttribute('src')) el.src = el.getAttribute('data-src');
        var swap = function () { if (!wantsMotion()) showOnly(el); };
        if (el.decode) el.decode().then(swap, swap); else on(el, 'load', swap);
        return;
      }
      picture(el);
    }
    function startImage() {
      showOnly(anim);
      anim.removeAttribute('src');
      anim.src = anim.getAttribute('data-src');
    }
    function playVideo() {
      if (ready) {
        if (player.seeking) on(player, 'seeked', function () { if (wantsMotion() && ready) showOnly(layer()); }, { once: true });
        else showOnly(layer());
      }
      var p = player.play();
      if (p && p.catch) p.catch(function (err) { if (err && err.name === 'NotAllowedError') useImageInstead(); });
    }
    function canJumpTo(t) {
      var s = player.seekable;
      for (var i = 0; s && i < s.length; i++) if (s.start(i) <= t && t <= s.end(i)) return true;
      return false;
    }
    function pauseOnFinishedLogo() {
      player.pause();
      var t = player.currentTime;
      if (t > HOLD_START + 0.1 && t < HOLD_END - 0.1) return;
      if (HOLD_END > HOLD_START && canJumpTo(HOLD_START + 0.4)) {
        try {
          player.currentTime = HOLD_START + 0.4;
          if (stillReady) showOnly(still);
          return;
        } catch (e) {   }
      }
      try { player.currentTime = 0; } catch (e) {   }
      showStill();
    }
    function stopPlayer() {
      if (!player) return;
      try { player.onerror = null; player.pause(); player.removeAttribute('src'); player.load(); } catch (e) {   }
      if (player !== video && player.parentNode) player.parentNode.removeChild(player);
      player = null;
    }
    function switchTo(next) {
      stopPlayer();
      video.hidden = true;
      canvas.hidden = true;
      mode = next;
      ready = false;
      loading = false;
      drawing = false;
      stillReady = false;
      render();
    }
    function useImageInstead() { if (mode !== 'image') switchTo('image'); }
    function checkTransparency() {
      setTimeout(function () {
        if (mode !== 'video' || video.hidden || video.readyState < 2) return;
        try {
          var c = doc.createElement('canvas');
          c.width = 16;
          c.height = 16;
          var ctx = c.getContext('2d');
          ctx.drawImage(video, 0, 0, 16, 16);
          if (ctx.getImageData(0, 0, 1, 1).data[3] > 200) switchTo(twoLayerVideoWorks() ? 'canvas' : 'image');
        } catch (e) {   }
      }, 1200);
    }
    var VERT = 'attribute vec2 p; varying vec2 uv;' +
      'void main() { uv = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5); gl_Position = vec4(p, 0.0, 1.0); }';
    var FRAG = 'precision mediump float; varying vec2 uv; uniform sampler2D t;' +
      'void main() {' +
      ' vec3 c = texture2D(t, vec2(uv.x, uv.y * 0.5)).rgb;' +
      ' float a = clamp((texture2D(t, vec2(uv.x, 0.5 + uv.y * 0.5)).g - 0.01) / 0.97, 0.0, 1.0);' +
      ' gl_FragColor = vec4(min(c, vec3(a)), a);' +
      '}';
    function startCanvas() {
      var opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false };
      try { gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
      if (!gl) return false;
      function shader(type, src) {
        var s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader');
        return s;
      }
      try {
        var prog = gl.createProgram();
        gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
        gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('program');
        gl.useProgram(prog);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
        var loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(prog, 't'), 0);
      } catch (e) { gl = null; return false; }
      on(canvas, 'webglcontextlost', function (ev) { ev.preventDefault(); gl = null; useImageInstead(); });
      return true;
    }
    function now() { return window.performance && performance.now ? performance.now() : +new Date(); }
    function drawFrame() {
      if (!gl || !player || player.readyState < 2) return;
      try {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, player);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        var t = player.currentTime;
        if (!emptyChecked && t > 1.5 && t < HOLD_END - 0.2) {
          emptyChecked = true;
          var row = new Uint8Array(canvas.width * 4);
          gl.readPixels(0, Math.round(canvas.width / 2), canvas.width, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
          var seen = false;
          for (var i = 3; i < row.length && !seen; i += 4) seen = row[i] > 0;
          if (!seen) useImageInstead();
        }
      } catch (e) { useImageInstead(); }
    }
    function drawOnRefresh(el) {
      drawing = true;
      var last = -1;
      var at = -1e9;
      function step(time) {
        if (el !== player) return;
        if (el.currentTime !== last && time - at > 30) { last = el.currentTime; at = time; drawFrame(); }
        if (el.paused) { drawing = false; return; }
        window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    }
    function drawWhilePlaying() {
      var el = player;
      if (!el) return;
      if (!drawing) {
        if (!el.requestVideoFrameCallback || !frameCallbacks) return drawOnRefresh(el);
        drawing = true;
        var tick = function () {
          if (el !== player || !frameCallbacks) return;
          lastAnnounced = now();
          drawFrame();
          if (el.paused) { drawing = false; return; }
          el.requestVideoFrameCallback(tick);
        };
        el.requestVideoFrameCallback(tick);
      }
      if (!frameCallbacks) return;
      var since = now();
      var from = el.currentTime;
      setTimeout(function check() {
        if (el !== player || !frameCallbacks || el.paused || lastAnnounced >= since) return;
        if (el.currentTime > from + 0.5) { frameCallbacks = false; drawOnRefresh(el); }
        else setTimeout(check, 1000);
      }, 1500);
    }
    function setSource(el, src) {
      function go() { if (wantsMotion() && onScreen && !doc.hidden) playVideo(); else el.load(); }
      function direct() { el.onerror = useImageInstead; el.src = src; go(); }
      if (!window.fetch || !window.URL || !URL.createObjectURL) { direct(); return; }
      fetch(src).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(function (b) {
          if (el !== player) return;
          el.onerror = function () { el.onerror = null; direct(); };
          el.src = URL.createObjectURL(b);
          go();
        }, function () { if (el === player) direct(); });
    }
    function load() {
      if (loading) return;
      loading = true;
      if (!fallbackTimer) fallbackTimer = setTimeout(function () {
        if (!ready && wantsMotion()) { picture(still); stillShown = true; }
      }, 2500);
      if (mode === 'image') {
        var loader = new Image();
        loader.onload = function () { ready = true; clearTimeout(fallbackTimer); if (wantsMotion()) startImage(); setTimeout(prepareStill, 400); };
        loader.onerror = function () { clearTimeout(fallbackTimer); showStill(); };
        loader.src = anim.getAttribute('data-src');
        return;
      }
      if (mode === 'canvas') {
        if (!startCanvas()) { switchTo('image'); return; }
        player = doc.createElement('video');
        player.className = 'dish-feed';
        player.muted = true;
        player.loop = true;
        player.playsInline = true;
        player.setAttribute('muted', '');
        player.setAttribute('loop', '');
        player.setAttribute('playsinline', '');
        player.setAttribute('aria-hidden', 'true');
        player.setAttribute('tabindex', '-1');
        view.insertBefore(player, view.firstChild);
        on(player, 'play', drawWhilePlaying);
        on(player, 'seeked', drawFrame);
      } else {
        player = video;
      }
      var el = player;
      var arrived = false;
      function started() {
        if (arrived || el !== player) return;
        arrived = true;
        clearTimeout(fallbackTimer);
        if (stillShown && HOLD_END > HOLD_START && canJumpTo(HOLD_START + 0.05)) {
          stillShown = false;
          try {
            el.currentTime = HOLD_START + 0.05;
            el.addEventListener('seeked', reveal, { once: true });
            setTimeout(reveal, 1500);
            return;
          } catch (e) {   }
        }
        reveal();
      }
      function reveal() {
        if (ready || el !== player) return;
        ready = true;
        setTimeout(prepareStill, 400);
        if (mode === 'canvas') drawFrame();
        if (wantsMotion() && onScreen && !doc.hidden) {
          showOnly(layer());
          if (mode === 'video') checkTransparency();
        }
      }
      on(el, 'loadeddata', started);
      on(el, 'playing', started);
      setSource(el, layer().getAttribute('data-src'));
    }
    function render() {
      var motion = wantsMotion();
      button.setAttribute('data-state', motion ? 'playing' : 'paused');
      button.setAttribute('aria-label', motion ? T.pause : T.play);
      if (!motion) {
        if (mode !== 'image' && ready && player && userChoice === 'pause' && !layer().hidden) pauseOnFinishedLogo();
        else showStill();
        return;
      }
      if (!ready) { load(); return; }
      if (mode === 'image') { if (anim.hidden) startImage(); }
      else if (onScreen && !doc.hidden) playVideo();
    }
    function syncVisibility() {
      if (mode === 'image' || !ready || !player) return;
      if (!onScreen || doc.hidden) { if (!player.paused) player.pause(); }
      else if (wantsMotion() && player.paused) playVideo();
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { onScreen = entries[0].isIntersecting; syncVisibility(); }).observe(dish);
    }
    on(doc, 'visibilitychange', syncVisibility);
    on(button, 'click', function () { userChoice = wantsMotion() ? 'pause' : 'play'; render(); });
    onMediaChange(reduceMotion, function () { if (userChoice === null) render(); });
    render();
    var hero = $('.hero');
    var frame = null;
    var target = { x: 0, y: 0 };
    function apply() { frame = null; dish.style.setProperty('--px', target.x.toFixed(3)); dish.style.setProperty('--py', target.y.toFixed(3)); }
    function move(ev) {
      if (reduceMotion.matches || !onScreen || doc.hidden) return;
      var r = dish.getBoundingClientRect();
      var x = (ev.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var y = (ev.clientY - (r.top + r.height / 2)) / (r.height / 2);
      target.x = Math.max(-1, Math.min(1, x));
      target.y = Math.max(-1, Math.min(1, y));
      if (!frame) frame = window.requestAnimationFrame(apply);
    }
    function rest() { target.x = 0; target.y = 0; if (!frame) frame = window.requestAnimationFrame(apply); }
    on(hero, 'pointermove', function (ev) { if (ev.pointerType !== 'touch') move(ev); }, { passive: true });
    on(hero, 'pointerleave', rest);
    on(dish, 'pointerdown', function (ev) { if (ev.pointerType === 'touch') move(ev); }, { passive: true });
    on(dish, 'pointermove', function (ev) { if (ev.pointerType === 'touch') move(ev); }, { passive: true });
    on(dish, 'pointerup', function (ev) { if (ev.pointerType === 'touch') rest(); });
    on(dish, 'pointercancel', rest);
  })();
  $all('[data-toggle-list]').forEach(function (button) {
    var list = doc.getElementById(button.getAttribute('aria-controls'));
    if (!list) return;
    on(button, 'click', function () {
      var open = !list.classList.contains('is-open');
      list.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
      button.textContent = open ? T.hideList : T.showList;
    });
  });
  var MAIL = DATA.mail && DATA.mail.length === 2 ? DATA.mail.join('@') : '';
  on(doc, 'click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[data-mail]') : null;
    if (!a || !MAIL) return;
    var subject = a.getAttribute('data-mail');
    a.setAttribute('href', 'mailto:' + MAIL + (subject ? '?subject=' + subject : ''));
  });
  (function () {
    var here = $('script[src*="js/site.js"]'), MAC = /Mac|iP(hone|ad|od)/.test(navigator.platform || ''), then = null;
    function bring(go) {
      if (window.siteFind) { go(); return; }
      if (then) return;
      then = go;
      var f = doc.createElement('script');
      f.onload = function () { var g = then; then = null; if (window.siteFind && g) g(); };
      f.onerror = function () { then = null; f.remove(); };
      f.src = new URL('find.js', here.src).href;
      doc.head.appendChild(f);
    }
    if (!here) return;
    $all('.find-door').forEach(function (b) {
      on(b, 'click', function () {
        if (b.classList.contains('find-line')) setMenu(false);
        bring(function () { window.siteFind(b.classList.contains('find-line') ? menuToggle : b); });
      });
      if (b.title && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        b.title += ' (' + (MAC ? '\u2318K' : 'Ctrl K') + ')';
        b.setAttribute('data-tip', b.title); b.setAttribute('aria-keyshortcuts', MAC ? 'Meta+K' : 'Control+K');
      }
    });
    on(doc, 'keydown', function (ev) {
      if (window.siteFind || ev.defaultPrevented || ev.altKey || ev.shiftKey || !(MAC ? ev.metaKey && !ev.ctrlKey : ev.ctrlKey && !ev.metaKey)) return;
      if ((ev.code !== 'KeyK' && String(ev.key).toLowerCase() !== 'k') || $('dialog[open]')) return;
      ev.preventDefault();
      bring(function () { window.siteFind(doc.activeElement === doc.body ? null : doc.activeElement); });
    });
  })();
  (function () {
    var types = ['pointerdown', 'touchstart', 'wheel', 'keydown'], timer = 0;
    function ring(subject) {
      clearTimeout(timer);
      $all('.topic.is-asked').forEach(function (t) { t.classList.remove('is-asked'); });
      subject.classList.add('is-asked');
      timer = setTimeout(function () { subject.classList.remove('is-asked'); }, 5000);
    }
    function whenStill(then) {
      var last = -1, still = 0, looks = 60;
      function look() {
        var y = window.pageYOffset;
        still = y === last ? still + 1 : 0;
        last = y; looks -= 1;
        if (still >= 4 || !looks) then(); else setTimeout(look, 50);
      }
      look();
    }
    $all('.chip a[data-subject]').forEach(function (a) {
      var subject = $('.topic[data-subject="' + a.getAttribute('data-subject') + '"]');
      if (!subject) return;
      on(a, 'click', function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
        var own = true;
        function mine() { own = false; types.forEach(function (t) { window.removeEventListener(t, mine, true); }); }
        ring(subject);
        types.forEach(function (t) { on(window, t, mine, { capture: true, passive: true }); });
        setTimeout(function () { whenStill(function () {
          if (!own) return;
          mine();
          try { subject.focus({ preventScroll: true }); } catch (e) { subject.focus(); }
          comeIn(subject);
        }); }, 60);
      });
    });
  })();
  (function () {
    var button = $('[data-copy]');
    var address = $('[data-email]');
    var status = $('[data-copy-status]');
    if (!button || !address || !status || !MAIL) return;
    function say(text, failed) {
      status.textContent = '';
      status.setAttribute('data-result', failed ? 'failed' : 'copied');
      setTimeout(function () { status.textContent = text; }, 30);
    }
    function selectAddress() {
      address.textContent = MAIL;
      address.hidden = false;
      try {
        var range = doc.createRange();
        range.selectNodeContents(address);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch (e) {   }
    }
    on(button, 'click', function () {
      var failed = function () { selectAddress(); say(T.copyFailed, true); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(MAIL).then(function () { say(T.copied, false); }, failed);
      } else {
        failed();
      }
    });
  })();
  (function () {
    var el = $('[data-year]');
    if (!el) return;
    var now = new Date();
    var year = String(now.getFullYear());
    if (LANG === 'fa') {
      try {
        var parts = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric' }).formatToParts(now);
        parts.forEach(function (p) { if (p.type === 'year') year = p.value.replace(/[^0-9]/g, ''); });
      } catch (e) { return; }
    }
    if (/^[0-9]{4}$/.test(year)) el.textContent = digits(year);
  })();
  var Sound = (function () {
    var button = $('[data-sound]');
    var stateEl = button ? $('.sound-state', button) : null;
    var enabled = store.get('sound') === 'on';
    var ctx = null;
    function render() {
      if (!button) return;
      button.setAttribute('aria-checked', enabled ? 'true' : 'false');
      stateEl.textContent = ': ' + (enabled ? T.soundOn : T.soundOff);
    }
    on(button, 'click', function () { enabled = !enabled; store.set('sound', enabled ? 'on' : 'off'); render(); if (enabled) play('right'); });
    render();
    function play(kind) {
      if (!enabled) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        if (!ctx) ctx = new Ctx();
        if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
        var t0 = ctx.currentTime + 0.02;
        var out = ctx.createGain();
        out.gain.value = 0.9;
        out.connect(ctx.destination);
        var note = function (freq, at, dur, type, peak, glideTo) {
          var o = ctx.createOscillator();
          var g = ctx.createGain();
          o.type = type;
          o.frequency.setValueAtTime(freq, t0 + at);
          if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t0 + at + dur);
          g.gain.setValueAtTime(0.0001, t0 + at);
          g.gain.exponentialRampToValueAtTime(peak, t0 + at + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
          o.connect(g);
          g.connect(out);
          o.start(t0 + at);
          o.stop(t0 + at + dur + 0.05);
        };
        if (kind === 'right') { note(659.25, 0, 0.16, 'sine', 0.16); note(987.77, 0.09, 0.26, 'sine', 0.13); }
        else if (kind === 'again') { note(311.13, 0, 0.28, 'triangle', 0.13, 261.63); }
        else { note(523.25, 0, 0.32, 'sine', 0.12); note(659.25, 0.09, 0.32, 'sine', 0.11); note(783.99, 0.18, 0.34, 'sine', 0.10); note(1046.5, 0.27, 0.6, 'sine', 0.09); }
      } catch (e) {   }
    }
    return { play: play };
  })();
  var announcer = $('[data-announce]');
  function announce(text) {
    if (!announcer || !text) return;
    announcer.textContent = '';
    setTimeout(function () { announcer.textContent = text; }, 150);
  }
  function spokenText(box) {
    var copy = box.cloneNode(true);
    $all('.source-link, button, [hidden]', copy).forEach(function (a) { if (a.parentNode) a.parentNode.removeChild(a); });
    $all('h1, h2, h3, h4, h5, h6', copy).forEach(function (h) {
      h.appendChild(doc.createTextNode(/[.:!?\u061F]\s*$/.test(h.textContent) ? ' ' : '. '));
    });
    $all('p, li', copy).forEach(function (el) { el.appendChild(doc.createTextNode(' ')); });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  }
  var BURST_REACH = 72;
  function burst(el) {
    if (!el || reduceMotion.matches || !el.animate) return;
    var mark = $('.mark-right', el);
    var r = (mark && mark.getBoundingClientRect().width ? mark : el).getBoundingClientRect();
    var x = r.left + r.width / 2 + window.pageXOffset;
    var pageY = r.top + r.height / 2 + window.pageYOffset;
    var top = Math.max(0, Math.round(pageY - BURST_REACH));
    var bottom = Math.min(doc.documentElement.scrollHeight, Math.round(pageY + BURST_REACH));
    var y = pageY - top;
    var layer = doc.createElement('div');
    layer.className = 'burst';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.top = top + 'px';
    layer.style.height = Math.max(0, bottom - top) + 'px';
    var tones = ['teal', 'coral', 'magenta', 'gold', 'violet'];
    var n = 14;
    for (var k = 0; k < n; k++) {
      var cell = doc.createElement('span');
      var size = 7 + (k * 7) % 6;
      var angle = (k / n) * Math.PI * 2 + (k % 2 ? 0.18 : -0.12);
      var dist = 30 + (k * 13) % 26;
      var dx = Math.cos(angle) * dist;
      var dy = Math.sin(angle) * dist;
      cell.className = 'burst-cell tone-' + tones[k % 5];
      cell.style.width = cell.style.height = size + 'px';
      cell.style.left = (x - size / 2) + 'px';
      cell.style.top = (y - size / 2) + 'px';
      layer.appendChild(cell);
      cell.animate([
        { transform: 'translate(0, 0) scale(0.3)', opacity: 1 },
        { transform: 'translate(' + (dx * 0.72) + 'px, ' + (dy * 0.72) + 'px) scale(1)', opacity: 1, offset: 0.55 },
        { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(0.7)', opacity: 0 }
      ], { duration: 600, delay: (k % 3) * 20, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'both' });
    }
    doc.body.appendChild(layer);
    setTimeout(function () { if (layer.parentNode) layer.parentNode.removeChild(layer); }, 760);
  }
  on(doc, 'tz:burst', function (ev) { burst(ev.detail); });
  var BURST_TIME = 600, calmEnds = null;
  function afterBurst(go) {
    var types = ['pointerdown', 'touchstart', 'wheel', 'keydown'], timer = 0;
    function end() {
      clearTimeout(timer);
      types.forEach(function (type) { window.removeEventListener(type, end, true); });
      if (calmEnds === end) calmEnds = null;
    }
    types.forEach(function (type) { on(window, type, end, { capture: true, passive: true }); });
    calmEnds = end;
    timer = setTimeout(function () { end(); go(); }, reduceMotion.matches ? 0 : BURST_TIME);
  }
  function comeIn(el, by, to, calm) {
    if (calmEnds) calmEnds();
    if (calm) { afterBurst(function () { comeIn(el, by, to); }); return; }
    if (!el || !el.getClientRects().length) return;
    var view = window.innerHeight || doc.documentElement.clientHeight, r = el.getBoundingClientRect();
    var b = by && by.getClientRects().length ? by.getBoundingClientRect() : r, top = Math.min(b.top, r.top) - 12;
    var t = to && to.getClientRects().length ? to.getBoundingClientRect() : null;
    var end = Math.min(r.bottom, r.top + 230) + 16, up = false, move, y;
    if (t && t.bottom + 24 - view <= Math.max(top, r.top - 16)) { end = Math.max(end, t.bottom + 24); top = Math.max(top, r.top - 16); }
    else if (t && t.top + 130 - view <= top) end = Math.max(end, t.top + 130);
    move = end - view;
    if (move > -Masthead.strip()) move = Math.min(Math.max(move, 0), top);
    else if (r.top < Masthead.bottom() + 12) {
      up = true;
      move = Math.max(Math.min(r.top - (window.pageYOffset + r.top > 200 ? 12 : Masthead.height() + 12), 0), b.bottom + 16 - view);
    } else return;
    y = Math.max(0, Math.round(window.pageYOffset + move));
    if (y >= 140) {
      Masthead.away();
      try { doc.dispatchEvent(new CustomEvent('tz:room')); } catch (e) {   }
    }
    if (Math.abs(move) < 4 || (up && move > 0)) return;
    if (reduceMotion.matches) jumpTo(y);
    else try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); } catch (e) { jumpTo(y); }
  }
  on(doc, 'tz:show', function (ev) { if (ev.detail) comeIn(ev.detail.el, ev.detail.by, ev.detail.to, ev.detail.calm); });
  function showFeedback(box, right, by) {
    box.setAttribute('data-result', right ? 'right' : 'wrong');
    var verdict = $('.verdict', box);
    if (verdict) verdict.textContent = right ? T.correct : T.notQuite;
    $all('[data-right-is]', box).forEach(function (s) { s.hidden = right; });
    box.classList.add('is-shown');
    announce(spokenText(box));
    if (by) comeIn(box, by, null, true);
  }
  var activities = {};
  (function () {
    var panel = $('#act-build');
    if (!panel) return;
    var box = $('.build', panel);
    var buttons = $all('[data-ingredient]', $('.ingredients', box));
    var steps = $all('.build-step', box);
    var log = $('.build-log', box);
    var result = $('[data-build-result]', box);
    var progress = $('[data-build-progress]', box);
    var reset = $('[data-build-reset]', box);
    var added = [];
    function into(list, res) { var li = doc.createElement('li'); li.appendChild(res); list.appendChild(li); return li; }
    function newestFirst(list, all, name, order, place, whole) {
      list.appendChild(place);
      order.forEach(function (id) { all.forEach(function (li) { if (li.getAttribute(name) === id) list.insertBefore(li, list.firstChild); }); });
      place.hidden = !whole;
      if (whole) list.insertBefore(place, list.firstChild.nextSibling);
    }
    var resultPlace = into(log, result);
    function slots() {
      var s = {};
      added.forEach(function (id) { buttons.forEach(function (b) { if (b.getAttribute('data-ingredient') === id) s[b.getAttribute('data-slot')] = id; }); });
      return s;
    }
    function render() {
      var s = slots();
      var count = Object.keys(s).length;
      box.setAttribute('data-cells', s.cells ? '1' : '0');
      box.setAttribute('data-signals', s.signals ? '1' : '0');
      box.setAttribute('data-scaffold', s.scaffold || '');
      box.classList.toggle('is-complete', count === 3);
      buttons.forEach(function (b) {
        var id = b.getAttribute('data-ingredient');
        var used = !!s[b.getAttribute('data-slot')];
        b.setAttribute('aria-disabled', used ? 'true' : 'false');
        if (s[b.getAttribute('data-slot')] === id) b.setAttribute('data-state', 'added'); else b.removeAttribute('data-state');
      });
      steps.forEach(function (li) { li.classList.toggle('is-added', added.indexOf(li.getAttribute('data-ingredient')) !== -1); });
      newestFirst(log, steps, 'data-ingredient', added, resultPlace, count === 3);
      progress.textContent = fill(T.buildProgress, { n: count, total: 3 });
      result.classList.toggle('is-shown', count === 3);
      reset.hidden = count === 0;
    }
    buttons.forEach(function (b) {
      on(b, 'click', function () {
        if (b.getAttribute('aria-disabled') === 'true') return;
        var id = b.getAttribute('data-ingredient');
        added.push(id);
        render();
        var done = Object.keys(slots()).length === 3;
        Sound.play(done ? 'done' : 'right');
        var step = steps.filter(function (li) { return li.getAttribute('data-ingredient') === id; })[0];
        announce((step ? spokenText(step) : '') + (done ? ' ' + spokenText(result) : ''));
        comeIn(step, b, done && result);
      });
    });
    on(reset, 'click', function () { added = []; render(); buttons[0].focus(); });
    var vessel = $('[data-vessel]', panel);
    var vgrid = vessel && $('.vessel-grid', vessel);
    var vbuttons = vessel ? $all('[data-vstep]', $('.ingredients', vessel)) : [];
    var vsteps = vessel ? $all('.vessel-step', vessel) : [];
    var vlog = vessel && $('.vessel-log', vessel);
    var vresult = vessel && $('[data-vessel-result]', vessel);
    var vprogress = vessel && $('[data-vessel-progress]', vessel);
    var vwait = vessel && $('[data-vessel-wait]', vessel);
    var vreset = vessel && $('[data-vessel-reset]', vessel);
    var vtitle = vessel && $('#vessel-title', vessel);
    var vresultPlace = vessel && into(vlog, vresult);
    var vstart = $('[data-vessel-start]', panel);
    var open = false;
    var done = [];
    function needs(b) { return (b.getAttribute('data-needs') || '').split(' ').filter(Boolean); }
    function renderVessel() {
      if (!vessel) return;
      vessel.classList.toggle('is-open', open);
      vbuttons.forEach(function (b) {
        var id = b.getAttribute('data-vstep');
        var has = done.indexOf(id) !== -1;
        vgrid.setAttribute('data-v-' + id, has ? '1' : '0');
        b.setAttribute('aria-disabled', has ? 'true' : 'false');
        if (has) b.setAttribute('data-state', 'added'); else b.removeAttribute('data-state');
      });
      vgrid.classList.toggle('is-complete', done.length === vbuttons.length);
      vsteps.forEach(function (li) { li.classList.toggle('is-added', done.indexOf(li.getAttribute('data-vstep')) !== -1); });
      newestFirst(vlog, vsteps, 'data-vstep', done, vresultPlace, done.length === vbuttons.length);
      vprogress.textContent = fill(T.vesselProgress, { n: done.length, total: vbuttons.length });
      vresult.classList.toggle('is-shown', done.length === vbuttons.length);
      vreset.hidden = done.length === 0;
    }
    vbuttons.forEach(function (b) {
      on(b, 'click', function () {
        if (b.getAttribute('aria-disabled') === 'true') return;
        var id = b.getAttribute('data-vstep');
        var missing = needs(b).filter(function (n) { return done.indexOf(n) === -1; });
        if (missing.length) {
          vwait.textContent = T.vesselWait[id] || '';
          vwait.hidden = false;
          Sound.play('again');
          announce(vwait.textContent);
          comeIn(vwait, b);
          return;
        }
        vwait.hidden = true;
        done.push(id);
        renderVessel();
        var complete = done.length === vbuttons.length;
        Sound.play(complete ? 'done' : 'right');
        var step = vsteps.filter(function (li) { return li.getAttribute('data-vstep') === id; })[0];
        announce((step ? spokenText(step) : '') + (complete ? ' ' + spokenText(vresult) : ''));
        comeIn(step, b, complete && vresult);
      });
    });
    on(vstart, 'click', function () {
      if (!vessel) return;
      open = true;
      renderVessel();
      try { vtitle.focus({ preventScroll: true }); } catch (e) { vtitle.focus(); }
      var margin = parseFloat(window.getComputedStyle(vessel).scrollMarginTop) || 0;
      var y = Math.max(0, Math.round(vessel.getBoundingClientRect().top + window.pageYOffset - margin - 16));
      if (reduceMotion.matches) jumpTo(y);
      else try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); } catch (e) { jumpTo(y); }
    });
    on(vreset, 'click', function () { done = []; vwait.hidden = true; renderVessel(); vbuttons[0].focus(); });
    render();
    renderVessel();
    activities.build = {
      state: function () { return { added: added.slice(), vessel: open, vsteps: done.slice() }; },
      restore: function (st) {
        if (!st) return;
        if (st.added) { added = st.added.filter(function (id) { return buttons.some(function (b) { return b.getAttribute('data-ingredient') === id; }); }); render(); }
        if (vessel && st.vessel) {
          open = true;
          done = [];
          (st.vsteps || []).forEach(function (id) {
            var b = vbuttons.filter(function (x) { return x.getAttribute('data-vstep') === id; })[0];
            if (b && done.indexOf(id) === -1 && needs(b).every(function (n) { return done.indexOf(n) !== -1; })) done.push(id);
          });
          renderVessel();
        }
      }
    };
  })();
  function slideWith(range, draw, tell) {
    var at = +range.value, from = at, to = at, goal = at, stop = null, since = 0, frame = 0, hand = false, fresh = false, both = false;
    function words(n, quiet) { if (n !== stop) { stop = n; tell(n, !!quiet); } }
    function put(v) { at = v; draw(v); }
    function halt() { if (frame) window.cancelAnimationFrame(frame); frame = 0; }
    function rest(n) { range.step = '1'; range.value = String(n); }
    function go() {
      var k = Math.min(1, (window.performance.now() - since) / 200);
      frame = 0;
      put(k < 1 ? from + (to - from) * k * (2 - k) : to);
      if (both) { range.value = String(at); words(Math.round(at)); }
      if (k < 1) frame = window.requestAnimationFrame(go); else if (both && !hand) rest(to);
    }
    function glide(v, thumbToo) {
      from = at; to = v; both = thumbToo; since = window.performance.now();
      if (!frame) frame = window.requestAnimationFrame(go);
    }
    on(range, 'pointerdown', function (ev) {
      if (ev.button || reduceMotion.matches) return;
      hand = true; fresh = true; goal = at; range.step = 'any';
    });
    on(range, 'pointermove', function () { fresh = false; });
    on(range, 'input', function () {
      var v = +range.value, far = fresh && Math.abs(v - at) > 0.5;
      if (!hand && frame && both) {
        range.value = String(at); glide(Math.round(v), true);
        return;
      }
      if (!hand) {
        to = Math.round(v); words(to);
        if (reduceMotion.matches) { halt(); put(to); } else glide(to, false);
        return;
      }
      fresh = false;
      if (far || (frame && both && Math.abs(v - goal) < 0.15)) {
        if (far) { goal = v; glide(v, true); }
        range.value = String(at);
        return;
      }
      goal = v; halt(); put(v); words(Math.round(v));
    });
    function letGo() { if (hand) { hand = false; glide(Math.round(goal), true); } }
    ['pointerup', 'pointercancel', 'touchend', 'touchcancel'].forEach(function (t) { on(window, t, letGo); });
    on(range, 'keydown', function () { if (frame && both && !hand) { halt(); put(to); rest(to); words(to); } });
    put(at);
    words(Math.round(at), true);
    return {
      stop: function () { return stop; },
      set: function (n) { halt(); hand = false; to = goal = n; rest(n); put(n); words(n, true); }
    };
  }
  function between(list, place) {
    var a = Math.max(0, Math.min(list.length - 1, Math.floor(place))), b = Math.min(list.length - 1, a + 1);
    return list[a] + (list[b] - list[a]) * (place - a);
  }
  window.slides = { go: slideWith, between: between };
  (function () {
    var panel = $('#act-wound');
    if (!panel) return;
    var box = $('.wound', panel);
    var slider = $('#wound-slider', panel);
    var panels = $all('.stage-panel', panel);
    var ticks = $all('.ticks li', panel);
    var PARTS = { gap: [1, 1, 1, 0], clot: [1, 1, 0, 0], immune: [0, 1, 0.35, 0], 'new': [0, 0, 1, 0], scab: [0, 0, 1, 0], scar: [0, 0, 0, 1] };
    var parts = Object.keys(PARTS).map(function (k) { return { el: $('.ws-' + k, box), shows: PARTS[k] }; });
    var slide = slideWith(slider, function (place) {
      parts.forEach(function (o) { if (o.el) o.el.style.opacity = place % 1 ? between(o.shows, place - 1).toFixed(3) : ''; });
    }, function (stage) {
      box.setAttribute('data-stage', String(stage));
      slider.setAttribute('aria-valuetext', DATA.wound[stage - 1]);
      panels.forEach(function (p, k) { p.classList.toggle('is-current', k === stage - 1); });
      ticks.forEach(function (t, k) { t.classList.toggle('is-current', k === stage - 1); });
    });
    activities.wound = {
      state: function () { return { step: slide.stop() }; },
      restore: function (st) { if (st && st.step) slide.set(Math.max(1, Math.min(4, Math.round(+st.step) || 1))); }
    };
  })();
  (function () {
    var panel = $('#act-lifecycle');
    if (!panel) return;
    var box = $('.lifecycle', panel);
    var panels = $all('.stage-panel', box);
    var prev = $('[data-lc-prev]', panel);
    var next = $('[data-lc-next]', panel);
    var progress = $('[data-lc-progress]', panel);
    var live = $('[data-lc-live]', panel);
    var total = panels.length;
    var step = 1;
    function render(announce) {
      box.setAttribute('data-step', String(step));
      panels.forEach(function (p, k) { p.classList.toggle('is-current', k === step - 1); });
      progress.textContent = fill(T.stageProgress, { n: step, total: total });
      prev.setAttribute('aria-disabled', step === 1 ? 'true' : 'false');
      next.setAttribute('aria-disabled', step === total ? 'true' : 'false');
      if (announce) live.textContent = progress.textContent + ': ' + DATA.lifecycle[step - 1];
    }
    on(prev, 'click', function () { if (step > 1) { step -= 1; render(true); } });
    on(next, 'click', function () { if (step < total) { step += 1; render(true); } });
    render(false);
    activities.lifecycle = {
      state: function () { return { step: step }; },
      restore: function (st) { if (st && st.step >= 1 && st.step <= total) { step = st.step; render(false); } }
    };
  })();
  $all('.subactivity .case').forEach(function (item) {
    var answer = item.getAttribute('data-answer');
    var choices = $all('.choice', item);
    var feedback = $('.feedback', item);
    choices.forEach(function (c) {
      on(c, 'click', function () {
        var right = c.getAttribute('data-choice') === answer;
        choices.forEach(function (o) {
          var isAnswer = o.getAttribute('data-choice') === answer;
          if (o === c) o.setAttribute('data-state', right ? 'right' : 'wrong');
          else if (isAnswer && !right) o.setAttribute('data-state', 'answer');
          else o.removeAttribute('data-state');
        });
        showFeedback(feedback, right, c);
        Sound.play(right ? 'right' : 'again');
        if (right) burst(c);
      });
    });
  });
    function sorter(root, data) {
      var card = $('[data-sort-card]', root);
      var itemEl = $('[data-sort-item]', root);
      var groupEl = $('[data-sort-group]', root);
      var nameEl = $('[data-sort-name]', root) || itemEl;
      var choicesEl = $('[data-sort-choices]', root);
      var choices = $all('.choice', choicesEl);
      var feedback = $('[data-sort-feedback]', root);
      var verdict = $('[data-sort-verdict]', root);
      var reason = $('[data-sort-reason]', root);
      var source = $('[data-sort-source]', root);
      var nextBtn = $('[data-sort-next]', root);
      var done = $('[data-sort-done]', root);
      var again = $('[data-sort-again]', root);
      var dots = $all('.sort-dots span', root);
      var items = data.items;
      var cats = data.categories;
      var index = 0;
      function show(focusItem) {
        card.hidden = index >= items.length;
        done.hidden = index < items.length;
        dots.forEach(function (d, k) { d.className = k < index ? 'is-done' : (k === index ? 'is-current' : ''); });
        if (index >= items.length) { if (focusItem) $('.sort-done-text', done).focus(); return; }
        if (groupEl) groupEl.textContent = items[index].group || '';
        nameEl.textContent = items[index].name;
        choices.forEach(function (o) { o.removeAttribute('data-state'); o.setAttribute('aria-disabled', 'false'); });
        feedback.hidden = true;
        feedback.classList.remove('is-shown');
        nextBtn.hidden = true;
        if (focusItem) itemEl.focus();
      }
      on(choicesEl, 'click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('.choice') : null;
        if (!b || b.getAttribute('aria-disabled') === 'true' || index >= items.length) return;
        var item = items[index];
        var picked = parseInt(b.getAttribute('data-choice'), 10);
        var right = picked === item.answer || picked === item.also;
        choices.forEach(function (o) {
          var c = parseInt(o.getAttribute('data-choice'), 10);
          var isAnswer = c === item.answer || c === item.also;
          if (o === b) o.setAttribute('data-state', right ? 'right' : 'wrong');
          else if (isAnswer && !right) o.setAttribute('data-state', 'answer');
          else o.removeAttribute('data-state');
          o.setAttribute('aria-disabled', 'true');
        });
        var shown = cats[(right ? picked : item.answer) - 1];
        if (item.also) verdict.textContent = (right ? fill(data.right, { 'class': shown }) : data.notQuite) + ' ' + data.both;
        else verdict.textContent = fill(right ? (data.right || T.sortRight) : (data.wrong || T.sortWrong), { category: shown, 'class': shown });
        reason.textContent = item.reason;
        if (source && item.source) source.setAttribute('href', item.source);
        feedback.setAttribute('data-result', right ? 'right' : 'wrong');
        feedback.hidden = false;
        feedback.classList.add('is-shown');
        nextBtn.hidden = false;
        announce(spokenText(feedback));
        Sound.play(right ? 'right' : 'again');
        if (right) burst(b);
        comeIn(feedback, b, nextBtn, true);
      });
      on(nextBtn, 'click', function () {
        index += 1;
        show(true);
        if (index >= items.length) Sound.play('done');
      });
      on(again, 'click', function () { index = 0; show(true); });
      show(false);
      return {
        step: function () { return index; },
        restore: function (step) { if (step >= 0 && step <= items.length) { index = step; show(false); } }
      };
    }
  (function () {
    var panel = $('#act-sort');
    if (!panel || !DATA.sort) return;
    var fda = sorter($('[data-sort-round="fda"]', panel), DATA.sort);
    var iranBox = $('[data-sort-iran]', panel);
    var iran = iranBox && DATA.sortIran ? sorter($('[data-sort-round="iran"]', iranBox), DATA.sortIran) : null;
    var iranTitle = iranBox && $('#sort-iran-title', iranBox);
    var iranStart = $('[data-sort-iran-start]', panel);
    var open = false;
    function renderIran() { if (iranBox) iranBox.classList.toggle('is-open', open); }
    on(iranStart, 'click', function () {
      if (!iran) return;
      open = true;
      renderIran();
      try { iranTitle.focus({ preventScroll: true }); } catch (e) { iranTitle.focus(); }
      var margin = parseFloat(window.getComputedStyle(iranBox).scrollMarginTop) || 0;
      var y = Math.max(0, Math.round(iranBox.getBoundingClientRect().top + window.pageYOffset - margin - 16));
      if (reduceMotion.matches) jumpTo(y);
      else try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); } catch (e) { jumpTo(y); }
    });
    renderIran();
    activities.sort = {
      state: function () { return { step: fda.step(), iran: open, istep: iran ? iran.step() : 0 }; },
      restore: function (st) {
        if (!st) return;
        fda.restore(st.step);
        if (iran && st.iran) { open = true; renderIran(); iran.restore(st.istep || 0); }
      }
    };
  })();
  (function () {
    var panel = $('#act-steril');
    if (!panel || !DATA.steril) return;
    var classes = sorter($('[data-sort-round="steril"]', panel), DATA.steril);
    var list = $('[data-st-steps]', panel);
    var box = list.closest('.st-journey');
    var check = $('[data-st-check]', box);
    var mixBtn = $('[data-st-mix]', box);
    var showBtn = $('[data-st-show]', box), SHOW = showBtn && showBtn.textContent;
    var feedback = $('[data-st-feedback]', box);
    var inOrder = $('.st-in-order', feedback);
    var notYet = $('.st-not-yet', feedback);
    var ORDER = $all('.st-step', list).map(function (li) { return li.getAttribute('data-step'); });
    var FIRST = [4, 6, 0, 7, 1, 2, 3, 5];
    var MARK = { right: list.getAttribute('data-mark-right'), wrong: list.getAttribute('data-mark-wrong') };
    var SEP = LANG === 'fa' || LANG === 'ar' ? '\u060C ' : ', ';
    function steps() { return $all('.st-step', list); }
    function order() { return steps().map(function (li) { return ORDER.indexOf(li.getAttribute('data-step')); }); }
    function disable(b, off) { if (b) b.setAttribute('aria-disabled', off ? 'true' : 'false'); }
    function buttons() {
      var all = steps();
      all.forEach(function (li, k) {
        disable($('[data-st-up]', li), k === 0);
        disable($('[data-st-down]', li), k === all.length - 1);
      });
    }
    function mark(li, state) {
      if (state) li.setAttribute('data-state', state); else li.removeAttribute('data-state');
      $('[data-st-state]', li).textContent = state ? SEP + MARK[state] : '';
    }
    function quiet() {
      feedback.classList.remove('is-shown');
      feedback.removeAttribute('data-result');
      steps().forEach(function (li) { mark(li, null); });
      if (showBtn) { list.removeAttribute('data-shown'); showBtn.textContent = SHOW; }
    }
    function arrange(o) {
      var by = {};
      steps().forEach(function (li) { by[li.getAttribute('data-step')] = li; });
      o.forEach(function (k) { list.appendChild(by[ORDER[k]]); });
      buttons();
      quiet();
    }
    function mixed() {
      var now = order().join();
      for (;;) {
        var o = ORDER.map(function (s, k) { return k; });
        for (var i = o.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = o[i]; o[i] = o[j]; o[j] = x; }
        if (o.every(function (k, i) { return k !== i; }) && o.join() !== now) return o;
      }
    }
    on(list, 'click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-st-up], [data-st-down]') : null;
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      var li = b.closest('.st-step');
      var up = b.hasAttribute('data-st-up');
      var other = up ? li.previousElementSibling : li.nextElementSibling;
      if (!other) return;
      var y = b.getBoundingClientRect().top;
      if (up) list.insertBefore(li, other); else list.insertBefore(other, li);
      try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); }
      buttons();
      quiet();
      y = b.getBoundingClientRect().top - y;
      if (y) { try { window.scrollBy({ top: y, behavior: 'instant' }); } catch (e) { window.scrollBy(0, y); } }
      announce(digits(steps().indexOf(li) + 1) + '. ' + $('h5', li).textContent);
    });
    on(check, 'click', function () {
      var n = 0;
      steps().forEach(function (li, k) {
        var ok = li.getAttribute('data-step') === ORDER[k];
        if (ok) n += 1;
        mark(li, ok ? 'right' : 'wrong');
      });
      var all = n === ORDER.length;
      inOrder.hidden = !all;
      notYet.hidden = all;
      if (!all) notYet.textContent = n ? fill(notYet.getAttribute('data-template'), { n: n }) : notYet.getAttribute('data-none');
      feedback.setAttribute('data-result', all ? 'right' : 'wrong');
      feedback.classList.add('is-shown');
      announce(all ? inOrder.textContent : notYet.textContent);
      Sound.play(all ? 'done' : 'again');
      if (all) burst(inOrder);
      comeIn(feedback, check);
    });
    if (showBtn) on(showBtn, 'click', function () {
      if (list.hasAttribute('data-shown')) { arrange(mixed()); announce($('.sub-intro', box).textContent); return; }
      arrange(ORDER.map(function (s, k) { return k; }));
      list.setAttribute('data-shown', '');
      showBtn.textContent = mixBtn.textContent;
      inOrder.hidden = false; notYet.hidden = true;
      feedback.setAttribute('data-result', 'right');
      feedback.classList.add('is-shown');
      announce(inOrder.textContent);
    });
    on(mixBtn, 'click', function () { arrange(mixed()); announce($('.sub-intro', box).textContent); });
    inOrder.hidden = true;
    arrange(FIRST);
    activities.steril = {
      state: function () { return { step: classes.step(), order: order() }; },
      restore: function (st) {
        if (!st) return;
        classes.restore(st.step);
        var o = st.order;
        if (o && o.length === ORDER.length && ORDER.every(function (s, k) { return o.indexOf(k) >= 0; })) arrange(o);
      }
    };
  })();
  (function () {
    var panel = $('#act-trials');
    if (!panel || !DATA.trials) return;
    var box = $('.trials', panel);
    var card = $('[data-tr-card]', panel);
    var question = $('[data-tr-question]', panel);
    var groups = $all('[data-tr-step]', panel);
    var feedback = $('[data-tr-feedback]', panel);
    var nextBtn = $('[data-tr-next]', panel);
    var done = $('[data-tr-done]', panel);
    var again = $('[data-tr-again]', panel);
    var progress = $('[data-tr-progress]', panel);
    var stages = $all('.tr-stage', panel);
    var art = $all('.tr-item', panel);
    var total = stages.length;
    var step = 0;
    var answered = false;
    function placed() { return answered ? step + 1 : step; }
    function render() {
      var n = placed();
      var finished = step >= total;
      box.setAttribute('data-placed', String(n));
      art.forEach(function (el) {
        var k = parseInt(el.getAttribute('data-tr'), 10);
        el.classList.toggle('is-on', k <= n);
        el.classList.toggle('is-next', !answered && !finished && k === step + 1);
      });
      stages.forEach(function (li, k) { li.classList.toggle('is-placed', k < n); });
      groups.forEach(function (g, k) { g.hidden = k !== step; });
      progress.textContent = fill(T.trProgress, { n: n, total: total });
      card.hidden = finished;
      done.hidden = !finished;
      if (finished) return;
      question.textContent = step === 0 ? T.trFirst : T.trNext;
      nextBtn.hidden = !answered;
      if (!answered) {
        feedback.classList.remove('is-shown');
        feedback.removeAttribute('data-result');
      }
    }
    function explain(k, right) {
      var p = $('p', feedback);
      var li = stages[k];
      p.textContent = '';
      var verdict = doc.createElement('span');
      verdict.className = 'verdict';
      verdict.textContent = right === null ? '' : (right ? T.correct : T.notQuite);
      var name = doc.createElement('strong');
      name.textContent = fill(T.trPlaced, { n: k + 1, stage: DATA.trials[k] });
      p.appendChild(verdict);
      if (right !== null) p.appendChild(doc.createTextNode(' '));
      p.appendChild(name);
      p.appendChild(doc.createTextNode(' ' + $('.tr-asks', li).textContent + ' '));
      Array.prototype.forEach.call($('.tr-text', li).childNodes, function (node) { p.appendChild(node.cloneNode(true)); });
      feedback.setAttribute('data-result', right === false ? 'wrong' : 'right');
      feedback.classList.add('is-shown');
    }
    function reset(g) {
      $all('.choice', g).forEach(function (o) { o.removeAttribute('data-state'); o.setAttribute('aria-disabled', 'false'); });
    }
    groups.forEach(function (g) {
      on(g, 'click', function (ev) {
        var b = ev.target.closest ? ev.target.closest('.choice') : null;
        if (!b || answered || b.getAttribute('aria-disabled') === 'true') return;
        var answer = String(step + 1);
        var right = b.getAttribute('data-choice') === answer;
        $all('.choice', g).forEach(function (o) {
          var isAnswer = o.getAttribute('data-choice') === answer;
          if (o === b) o.setAttribute('data-state', right ? 'right' : 'wrong');
          else if (isAnswer && !right) o.setAttribute('data-state', 'answer');
          else o.removeAttribute('data-state');
          o.setAttribute('aria-disabled', 'true');
        });
        answered = true;
        render();
        explain(step, right);
        announce(spokenText(feedback) + ' ' + progress.textContent);
        Sound.play(right ? 'right' : 'again');
        if (right) burst(b);
        if (g.contains(doc.activeElement)) {
          try { nextBtn.focus({ preventScroll: true }); } catch (e) { nextBtn.focus(); }
        }
        comeIn(feedback, b, nextBtn, true);
      });
    });
    on(nextBtn, 'click', function () {
      step += 1;
      answered = false;
      if (step < total) reset(groups[step]);
      render();
      if (step >= total) { Sound.play('done'); $('.tr-done-text', done).focus(); }
      else question.focus();
    });
    on(again, 'click', function () {
      step = 0;
      answered = false;
      groups.forEach(reset);
      render();
      question.focus();
    });
    render();
    activities.trials = {
      state: function () { return { step: step, answered: answered }; },
      restore: function (st) {
        if (!st || !(st.step >= 0) || st.step > total) return;
        step = st.step;
        answered = !!st.answered && step < total;
        groups.forEach(reset);
        render();
        if (answered) {
          $all('.choice', groups[step]).forEach(function (o) {
            if (o.getAttribute('data-choice') === String(step + 1)) o.setAttribute('data-state', 'answer');
            o.setAttribute('aria-disabled', 'true');
          });
          explain(step, null);
        }
      }
    };
  })();
  var Game = (function () {
    var asked = false, waiting = [];
    function fetch(then) {
      if (window.SiteGame) { if (then) then(); return; }
      if (then) waiting.push(then);
      var me = $('script[src$="site.js"]');
      if (asked || !me || !me.src) return;
      asked = true;
      var s = doc.createElement('script');
      s.src = me.src.replace(/site\.js(\?.*)?$/, 'game.js');
      s.onload = function () { waiting.splice(0).forEach(function (f) { if (window.SiteGame) f(); }); };
      s.onerror = function () { asked = false; waiting = []; };
      doc.head.appendChild(s);
    }
    on(doc, 'click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-game-open]') : null;
      if (b) fetch(function () { window.SiteGame.open(b); });
    });
    return { fetch: fetch };
  })();
  function Quiz(form) {
    var questions = $all('.question', form);
    var progress = $('[data-quiz-progress]', form);
    var reminder = $('[data-quiz-reminder]', form);
    var main = $('[data-quiz-main]', form);
    var actions = $('.quiz-actions', form);
    var result = $('[data-quiz-result]', form);
    var score = $('[data-quiz-score]', form);
    var restart = $('[data-quiz-restart]', form);
    var door = $('[data-game-door]', form);
    var total = questions.length;
    var current = 0;
    var correct = 0;
    var checked = false;
    function render() {
      var finished = current >= total;
      questions.forEach(function (q, k) { q.classList.toggle('is-current', k === current); });
      progress.hidden = finished;
      actions.hidden = finished;
      result.hidden = !finished;
      if (finished) {
        score.textContent = fill(T.result, { n: correct, total: total });
        if (door) { door.hidden = correct !== total; if (!door.hidden) Game.fetch(); }
        return;
      }
      progress.textContent = fill(T.questionProgress, { n: current + 1, total: total });
      main.textContent = checked ? (current === total - 1 ? T.seeResult : T.nextQuestion) : T.checkAnswer;
    }
    function begin(el, first) {
      if (!el) return;
      try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
      var bar = $('.masthead'), room = (bar ? bar.offsetHeight : 76) + 20, top = first.getBoundingClientRect().top;
      if (top < room || top > window.innerHeight * 0.6) jumpTo(Math.max(0, Math.round(top + window.pageYOffset - room)));
      var box = (el.closest && el.closest('.option')) || el;
      if (box.getBoundingClientRect().bottom > window.innerHeight && box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
    function resetQuestion(q) {
      $all('input', q).forEach(function (i) { i.checked = false; i.disabled = false; });
      $all('.option', q).forEach(function (o) { o.removeAttribute('data-state'); });
      var fb = $('.feedback', q);
      fb.classList.remove('is-shown');
      fb.removeAttribute('data-result');
    }
    on(form, 'submit', function (ev) {
      ev.preventDefault();
      if (current >= total) return;
      var q = questions[current];
      if (!checked) {
        var chosen = $('input:checked', q);
        if (!chosen) { reminder.hidden = false; return; }
        reminder.hidden = true;
        var focusInside = q.contains(doc.activeElement);
        var answer = q.getAttribute('data-answer');
        var right = chosen.value === answer;
        if (right) correct += 1;
        $all('.option', q).forEach(function (o) {
          var v = o.getAttribute('data-option');
          if (v === chosen.value) o.setAttribute('data-state', right ? 'right' : 'wrong');
          else if (v === answer) o.setAttribute('data-state', 'answer');
        });
        $all('input', q).forEach(function (i) { i.disabled = true; });
        showFeedback($('.feedback', q), right);
        checked = true;
        Sound.play(right ? 'right' : 'again');
        if (right) burst($('.option[data-option="' + chosen.value + '"]', q));
        render();
        comeIn($('.feedback', q), main, main, true);
        if (focusInside) main.focus();
        return;
      }
      current += 1;
      checked = false;
      render();
      if (current >= total) { Sound.play('done'); begin(score, result); }
      else begin($('input', questions[current]), progress);
    });
    on(form, 'change', function () { reminder.hidden = true; });
    on(restart, 'click', function () {
      questions.forEach(resetQuestion);
      current = 0; correct = 0; checked = false;
      render();
      begin($('input', questions[0]), progress);
    });
    render();
    return {
      state: function () { return { step: checked ? current + 1 : current, score: correct }; },
      restore: function (st) {
        if (!st || !(st.step >= 0) || st.step > total) return;
        questions.forEach(resetQuestion);
        current = st.step; correct = Math.min(st.score || 0, st.step); checked = false;
        render();
      }
    };
  }
  (function () {
    var panel = $('#act-quiz');
    if (panel) activities.quiz = Quiz($('[data-quiz]', panel));
    $all('form[data-quiz]').forEach(function (form) { if (!panel || !panel.contains(form)) Quiz(form); });
  })();
  (function () {
    var lines = $all('.has-tip');
    if (!lines.length) return;
    var current = null, opening = null, openTimer = null, closeTimer = null, hush = false;
    function button(l) { return $('.ed-info', l); }
    function hangs(l) { return l.classList.contains('has-note'); }
    function place(l, x) {
      var tip = $('.ed-tip', l), box = tip.offsetParent && tip.offsetParent.getBoundingClientRect(), i = button(l).getBoundingClientRect();
      if (!box) return;
      tip.style.left = Math.max(0, Math.min(box.width - tip.offsetWidth, (x || i.left + i.width / 2) - tip.offsetWidth / 2 - box.left)) + 'px';
      tip.style.top = i.bottom + 4 - box.top + 'px';
    }
    function set(l, state, x) {
      if (state) { clearTimeout(openTimer); opening = null; }
      if (state || current === l) clearTimeout(closeTimer);
      if (state && current && current !== l) set(current, '');
      l.classList.remove('is-open', 'is-pinned');
      if (state) l.classList.add(state);
      if (state && hangs(l)) place(l, x);
      button(l).setAttribute('aria-expanded', state ? 'true' : 'false');
      current = state ? l : (current === l ? null : current);
    }
    function pinned(l) { return l.classList.contains('is-pinned'); }
    lines.forEach(function (l) {
      var b = button(l), link = hangs(l) ? $('a', l) : null, x = 0;
      on(b, 'click', function () { set(l, pinned(l) ? '' : 'is-pinned'); });
      function rest(ev) {
        if (ev.pointerType !== 'mouse' || current === l) return;
        clearTimeout(openTimer);
        opening = l;
        openTimer = setTimeout(function () { opening = null; set(l, 'is-open', x); }, 350);
      }
      on(b, 'pointerenter', function (ev) { x = 0; rest(ev); });
      if (link) {
        on(link, 'pointerenter', function (ev) { x = ev.clientX; rest(ev); });
        on(link, 'pointermove', function (ev) { x = ev.clientX; });
        on(link, 'focus', function () { if (!hush && current !== l && link.matches(':focus-visible')) set(l, 'is-open'); });
        on(link, 'click', function () { if (current === l) set(l, ''); });
        copies(l);
      }
      on(l, 'pointerenter', function (ev) {
        if (ev.pointerType === 'mouse' && current === l) clearTimeout(closeTimer);
      });
      on(l, 'pointerleave', function (ev) {
        if (ev.pointerType !== 'mouse') return;
        if (opening === l) { clearTimeout(openTimer); opening = null; }
        if (current === l && !pinned(l)) {
          clearTimeout(closeTimer);
          closeTimer = setTimeout(function () { if (current === l && !pinned(l)) set(l, ''); }, 200);
        }
      });
      on(b, 'focus', function () { if (!hush && current !== l && b.matches(':focus-visible')) set(l, 'is-open'); });
      if (link) on(l, 'focusout', function (ev) { if (current === l && !pinned(l) && !l.contains(ev.relatedTarget)) set(l, ''); });
      else on(b, 'blur', function () { if (current === l && !pinned(l)) set(l, ''); });
    });
    function copies(l) {
      var b = $('.note-copy', l), status = $('[role="status"]', l), name = $('.note-name bdi', l), word = b.textContent, back = null;
      ['pointerenter', 'focusin'].forEach(function (t) { on(l, t, function () { if (doc.fonts && doc.fonts.load) doc.fonts.load('600 16px "Vazirmatn Names"', name.textContent); }); });
      function say(key) {
        var t = b.getAttribute(key); clearTimeout(back); status.textContent = ''; setTimeout(function () { status.textContent = t; }, 30);
        b.textContent = t; if (hangs(l) && current === l) b.classList.toggle('is-done', key === 'data-copied');
        back = setTimeout(function () { b.textContent = word; b.classList.remove('is-done'); status.textContent = ''; }, 4000);
      }
      function byHand() {
        var r = doc.createRange(), s = window.getSelection(), ok = false; r.selectNodeContents(name); s.removeAllRanges(); s.addRange(r);
        try { ok = doc.execCommand('copy'); } catch (e) {   }
        if (ok) s.removeAllRanges();
        say(ok ? 'data-copied' : 'data-failed');
      }
      on(b, 'click', function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(name.textContent).then(function () { say('data-copied'); }, byHand);
        else byHand();
      });
    }
    on(doc, 'keydown', function (ev) {
      if (ev.key === 'Escape' && current) { var l = current; set(l, ''); hush = true; button(l).focus(); hush = false; }
    });
    on(doc, 'pointerdown', function (ev) {
      if (current && !current.contains(ev.target) && !(ev.target.closest && ev.target.closest('.ed-info'))) set(current, '');
    });
  })();
  var Explore = (function () {
    var links = $all('.act-link');
    var panels = $all('.activity');
    if (!links.length) return { current: function () { return null; }, show: function () {} };
    var current = null;
    function show(key) {
      if (!activities[key] && !doc.getElementById('act-' + key)) return;
      current = key;
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-activity') !== key; });
      links.forEach(function (a) {
        if (a.getAttribute('data-activity') === key) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
    var phoneLayout = media('(max-width: 759.98px)');
    function bringIntoView(panel) {
      var rect = panel.getBoundingClientRect();
      var view = window.innerHeight || doc.documentElement.clientHeight;
      if (!phoneLayout.matches && rect.top >= Masthead.bottom() && rect.top <= view - 120) return;
      var margin = parseFloat(window.getComputedStyle(panel).scrollMarginTop) || 0;
      var y = Math.max(0, Math.round(rect.top + window.pageYOffset - margin));
      if (Math.abs(y - window.pageYOffset) < 4) return;
      Masthead.away();
      if (reduceMotion.matches) jumpTo(y);
      else try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); } catch (e) { jumpTo(y); }
    }
    links.forEach(function (a) {
      on(a, 'click', function (ev) {
        ev.preventDefault();
        var key = a.getAttribute('data-activity');
        show(key);
        var panel = doc.getElementById('act-' + key);
        try { if (location.hash !== '#act-' + key) history.pushState(null, '', '#act-' + key); } catch (e) {   }
        if (ev.detail && panel && !panel.hidden) bringIntoView(panel);
      });
    });
    var fromHash = (location.hash || '').replace(/^#act-/, '');
    show(fromHash && doc.getElementById('act-' + fromHash) ? fromHash : links[0].getAttribute('data-activity'));
    function named(id) { if (/^act-/.test(id) && doc.getElementById(id)) show(id.slice(4)); }
    on(doc, 'tz:goto', function (ev) { named(String(ev.detail || '')); });
    on(window, 'hashchange', function () { named(location.hash.slice(1)); });
    var box = $('.activities');
    if (box) box.classList.add('is-ready');
    return { current: function () { return current; }, show: show };
  })();
  $all('[data-goto]').forEach(function (a) {
    on(a, 'click', function (ev) {
      if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var key = a.getAttribute('data-goto');
      var panel = doc.getElementById('act-' + key);
      if (!panel) return;
      var named = doc.getElementById((a.getAttribute('href') || '').replace(/^#/, ''));
      var target = named && panel.contains(named) ? named : panel;
      ev.preventDefault();
      Explore.show(key);
      var title = target === panel ? $('h3', panel) : target;
      if (title) {
        if (!title.hasAttribute('tabindex')) title.setAttribute('tabindex', '-1');
        try { title.focus({ preventScroll: true }); } catch (e) { title.focus(); }
      }
      var margin = parseFloat(window.getComputedStyle(panel).scrollMarginTop) || 0;
      var y = Math.max(0, Math.round(target.getBoundingClientRect().top + window.pageYOffset - margin));
      if (reduceMotion.matches) jumpTo(y);
      else try { window.scrollTo({ top: y, left: 0, behavior: 'smooth' }); } catch (e) { jumpTo(y); }
    });
  });
  (function () {
    var grids = $all('.starts, .lx-checks, .lx-principles, .mx-hazards, .mx-labels, .mx-cases');
    if (!grids.length || !window.getComputedStyle) return;
    var timer = null;
    function even() {
      grids.forEach(function (g) {
        var side = getComputedStyle(g).gridTemplateColumns.split(' ').length > 1;
        g.classList.toggle('is-even', side);
        ['.lx-when', '.lx-check-who', '.mx-case h4'].forEach(function (sel) {
          var row = $all(sel, g), tallest = 0;
          row.forEach(function (t) { t.style.minHeight = ''; });
          if (!side) return;
          row.forEach(function (t) { tallest = Math.max(tallest, t.getBoundingClientRect().height); });
          row.forEach(function (t) { t.style.minHeight = tallest + 'px'; });
        });
      });
    }
    even();
    on(window, 'resize', function () { clearTimeout(timer); timer = setTimeout(even, 120); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(even);
  })();
  $all('.fam-map a[href^="#"], .fam-more a[href^="#"]').forEach(function (a) {
    on(a, 'click', function (ev) {
      if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      var target = doc.getElementById(a.getAttribute('href').slice(1));
      var head = target && (/^H[1-6]$/.test(target.tagName) ? target : $('h2, h3', target));
      if (!head) return;
      if (!head.hasAttribute('tabindex')) head.setAttribute('tabindex', '-1');
      setTimeout(function () { try { head.focus({ preventScroll: true }); } catch (e) {   } }, 0);
    });
  });
  $all('a[href="#top"]').forEach(function (a) {
    on(a, 'click', function (ev) {
      if (ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      setMenu(false);
      var name = doc.getElementById('name') || $('main h1');
      if (name) {
        if (!name.hasAttribute('tabindex')) name.setAttribute('tabindex', '-1');
        try { name.focus({ preventScroll: true }); } catch (e) { name.focus(); }
      }
      if (reduceMotion.matches) jumpTo(0);
      else try { window.scrollTo({ top: 0, left: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      try { if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) {   }
    });
  });
  var Found = (function () {
    var lit = null;
    function out() {
      if (window.CSS && CSS.highlights) CSS.highlights['delete']('found');
      if (lit) lit.classList.remove('is-found');
      lit = null;
    }
    function read(el) {
      var text = '', at = [], walk = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), n, i, c;
      while ((n = walk.nextNode())) {
        if (n.parentElement.closest('script, style, svg, button, .vh')) continue;
        for (i = 0; i < n.data.length; i++) {
          c = n.data.charAt(i);
          if (/\s/.test(c)) { if (!text || text.charAt(text.length - 1) === ' ') continue; c = ' '; }
          text += c; at.push([n, i]);
        }
      }
      return { text: text, at: at };
    }
    function range(f) {
      var el = doc.getElementById(f.id) || $('main'), r = el && read(el), line = f.line || '', r2 = null;
      if (!r || !(f.to > f.from)) return null;
      var from = line.lastIndexOf('\t', f.from) + 1, to = line.indexOf('\t', f.to);
      if (to < 0) to = line.length;
      [1e5, 40, 16, 0].some(function (more) {
        var a = Math.max(from, f.from - more), b = Math.min(to, f.to + more), k = r.text.indexOf(line.slice(a, b));
        if (k < 0) return false;
        var x = r.at[k + f.from - a], z = r.at[k + f.to - a - 1];
        r2 = doc.createRange(); r2.setStart(x[0], x[1]); r2.setEnd(z[0], z[1] + 1);
        return true;
      });
      return r2;
    }
    function show(f) {
      out();
      try { doc.dispatchEvent(new CustomEvent('tz:goto', { detail: f.id })); } catch (e) {   }
      var r = range(f), el = r ? r.startContainer.parentElement : doc.getElementById(f.id), up = el, box, y;
      if (!el) return false;
      for (; up; up = up.parentElement) {
        if (up.tagName === 'DETAILS') up.open = true;
        else if (up.id && !up.getClientRects().length && $('[aria-controls="' + up.id + '"][aria-expanded="false"]')) $('[aria-controls="' + up.id + '"]').click();
      }
      box = (r || el).getBoundingClientRect();
      if (!box.height) {
        r = null;
        while (el && !el.getClientRects().length) el = el.parentElement;
        if (!el) return false;
        box = el.getBoundingClientRect();
      }
      y = r ? box.top - window.innerHeight * 0.32 : box.top - (parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0);
      y = Math.max(0, Math.round(window.pageYOffset + y));
      if (y > 0) Masthead.away();
      jumpTo(y);
      if (r && window.CSS && CSS.highlights && window.Highlight) CSS.highlights.set('found', new window.Highlight(r));
      else if (r) { lit = el; el.classList.add('is-found'); }
      stand(el, !!r);
      return true;
    }
    function stand(el, words) {
      var to = el.closest('a[href], button, summary') || el, own = !to.matches('a[href], button, summary, [tabindex]');
      if (own) to.setAttribute('tabindex', '-1');
      if (words) to.setAttribute('data-found', '');
      on(to, 'blur', function gone() { to.removeEventListener('blur', gone); if (own) to.removeAttribute('tabindex'); to.removeAttribute('data-found'); });
      try { to.focus({ preventScroll: true }); } catch (e) {   }
    }
    on(doc, 'pointerdown', out, { passive: true });
    on(doc, 'keydown', function (ev) { if (ev.key === 'Escape' && !ev.defaultPrevented && !$('dialog[open]')) out(); });
    on(doc, 'tz:found', function (ev) { if (ev.detail && show(ev.detail)) ev.preventDefault(); });
    return { show: show };
  })();
  (function () {
    var id = '';
    try { id = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { return; }
    var target = id && doc.getElementById(id);
    var found = null;
    try { found = JSON.parse(session.get('found')); } catch (e) {   }
    session.remove('found');
    if (found && found.page !== location.href.split('#')[0].replace(/index\.html$/, '')) found = null;
    if (found) target = doc.getElementById(found.id) || $('main');
    if (!target || session.get('resume')) return;
    var nav = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (nav && nav.type !== 'navigate') return;
    var moved = false;
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (type) {
      on(window, type, function () { moved = true; }, { passive: true });
    });
    function settle() {
      if (moved || !target.getClientRects().length) return;
      if (found) { Found.show(found); return; }
      var margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
      var end = Math.max(0, doc.documentElement.scrollHeight - window.innerHeight);
      var y = Math.min(end, Math.max(0, Math.round(target.getBoundingClientRect().top + window.pageYOffset - margin)));
      if (Math.abs(y - window.pageYOffset) <= 4) return;
      if (y > 0) Masthead.away();
      jumpTo(y);
    }
    function later() {
      var last = window.pageYOffset, still = 0, waited = 0;
      (function watch() {
        setTimeout(function () {
          if (moved) return;
          var y = window.pageYOffset;
          waited += 100;
          still = y === last ? still + 100 : 0;
          last = y;
          if (waited >= 900 && still >= 200) settle();
          else if (waited < 5000) watch();
        }, 100);
      })();
    }
    if (found) {
      on(doc, 'DOMContentLoaded', function () { if (!moved) Found.show(found); });
      if (found.id !== 'top') on(window, 'load', function () {
        setTimeout(function () { try { if (!location.hash) history.replaceState(history.state, '', '#' + found.id); } catch (e) {   } }, 60);
      });
    }
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(later);
    on(window, 'load', later);
  })();
  (function () {
    var door = $('.gl-door'), cell = door && $('span', door);
    if (!door) return;
    on(door, 'click', function () { window.location.href = door.getAttribute('data-go'); });
    if (!cell || !window.IntersectionObserver) return;
    var watch = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        watch.disconnect();
        if (!reduceMotion.matches) setTimeout(function () { cell.classList.add('is-wobbling'); }, 300);
      });
    }, { threshold: 0.9 });
    watch.observe(door);
  })();
  $all('[data-lang-link]').forEach(function (a) {
    on(a, 'click', function () {
      store.set('lang', a.getAttribute('data-lang-link'));
      var pos = readingPosition();
      var key = Explore.current();
      var state = JSON.stringify({ pos: pos, activity: key, explore: key && activities[key] ? activities[key].state() : null });
      session.set('resume', state);
      var base = a.getAttribute('href').split('#')[0];
      var hash = '';
      if (session.get('resume') !== state) hash = pos.section === 'explore' && key ? 'act-' + key : (pos.section === 'top' ? '' : pos.section);
      a.setAttribute('href', base + (hash ? '#' + hash : ''));
    });
  });
  on(doc, 'tz:keep', function () {
    var line = Masthead.bottom() + 8, pos = readingPosition(), boxes = $all(BOXES);
    [line + 60, (line + window.innerHeight) / 2].forEach(function (y) {
      boxes.forEach(function (b, i) {
        var r = b.getBoundingClientRect();
        if (r.height > 2 && r.top <= y && r.bottom >= y) pos = { box: i, top: Math.round(Math.max(Masthead.height() + 8, r.top)) };
      });
    });
    session.set('resume', JSON.stringify({ fresh: 1, pos: pos, activity: Explore.current() }));
    try { if (session.get('resume')) history.scrollRestoration = 'manual'; } catch (e) {   }
  });
  (function resume() {
    var raw = session.get('resume');
    if (!raw) return;
    session.remove('resume');
    var state;
    try { state = JSON.parse(raw); } catch (e) { return; }
    if (state.activity) {
      Explore.show(state.activity);
      if (state.explore && activities[state.activity]) activities[state.activity].restore(state.explore);
    }
    var pos = state.pos || (state.section ? { section: state.section, block: -1 } : null);
    if (!pos) return;
    var moved = false;
    function place() {
      if (moved) return;
      var y = scrollTarget(pos);
      if (y === null) return;
      if (Math.abs(y - window.pageYOffset) > 1) jumpTo(y);
      Masthead.settle();
    }
    place();
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (type) {
      on(window, type, function () { moved = true; }, { passive: true });
    });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(place);
    on(window, 'load', function () { place(); setTimeout(function () { place(); try { history.scrollRestoration = 'auto'; } catch (e) {   } }, 300); });
  })();
})();
