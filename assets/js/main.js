/* Cody Brown · Sin Fronteras */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = mqReduce.matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lang = root.getAttribute('data-lang') === 'en' ? 'en' : 'es';

  /* ---------- Language ---------- */
  var META = {
    es: { title: 'Cody Brown · Sin Fronteras', desc: 'Cody Brown, ciudadano estadounidense y activista anticorrupción en el Perú. Sus investigaciones, sus videos, su caso y cómo apoyar a Sin Fronteras.', copied: 'Enlace copiado', copyFail: 'No se pudo copiar. Copia la dirección del navegador.', shareText: 'Cody Brown · Sin Fronteras. Contra la corrupción y el abuso de poder.', close: 'Cerrar video', open: 'Abrir menú', shut: 'Cerrar menú', on: 'visibles', off: 'ocultas' },
    en: { title: 'Cody Brown · Sin Fronteras', desc: 'Cody Brown, US citizen and anticorruption activist in Peru. His investigations, his videos, his case and how to support Sin Fronteras.', copied: 'Link copied', copyFail: 'Could not copy. Copy the address from your browser.', shareText: 'Cody Brown · Sin Fronteras. Against corruption and the abuse of power.', close: 'Close video', open: 'Open menu', shut: 'Close menu', on: 'on', off: 'off' }
  };
  function swapAttr(el, attr, l) {
    var key = 'data-' + attr + '-en', store = 'data-' + attr + '-es';
    if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(attr) || '');
    el.setAttribute(attr, l === 'en' ? el.getAttribute(key) : el.getAttribute(store));
  }
  function setLang(l, save) {
    lang = l;
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    $$('[data-lang-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === l)); });
    ['alt', 'aria-label', 'href', 'title'].forEach(function (a) { $$('[data-' + a + '-en]').forEach(function (el) { swapAttr(el, a, l); }); });
    d.title = META[l].title;
    var md = $('meta[name="description"]'); if (md) md.setAttribute('content', META[l].desc);
    if (save) { try { localStorage.setItem('sf-lang', l); } catch (e) {} }
    syncBorderSwitch();
    syncBurger();
    d.dispatchEvent(new CustomEvent('sf:lang'));
  }
  $$('[data-lang-btn]').forEach(function (b) {
    b.addEventListener('click', function () { var l = b.getAttribute('data-lang-btn'); if (l !== lang) setLang(l, true); });
  });

  /* ---------- Nav ---------- */
  var nav = $('#nav'), burger = $('#burger'), menu = $('#menu'), menuOpen = false, lastY = window.scrollY;
  function syncBurger() { if (burger) burger.setAttribute('aria-label', menuOpen ? META[lang].shut : META[lang].open); }
  function toggleMenu(open) {
    menuOpen = open;
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    if ('inert' in menu) menu.inert = !open;
    burger.setAttribute('aria-expanded', String(open));
    d.body.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('is-hidden');
    syncBurger();
  }
  if (burger && menu) {
    if ('inert' in menu) menu.inert = true;
    burger.addEventListener('click', function () { toggleMenu(!menuOpen); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { toggleMenu(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (menuOpen && window.innerWidth > 1180) toggleMenu(false); });
  }
  function onNav(y) {
    nav.classList.toggle('is-solid', y > 24);
    if (!menuOpen) {
      if (y > lastY + 4 && y > 520) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 520) nav.classList.remove('is-hidden');
    }
    lastY = y;
  }
  var links = $$('.nav__links a');
  if ('IntersectionObserver' in window && links.length) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var secIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = map[e.target.id]; if (!a) return;
        if (e.isIntersecting) { links.forEach(function (x) { x.classList.remove('is-active'); }); a.classList.add('is-active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = d.getElementById(id); if (s) secIO.observe(s); });
  }

  /* ---------- Reveal ---------- */
  if ('IntersectionObserver' in window) {
    var rvIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rvIO.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.rv, .transcript li, .manifesto .stamp').forEach(function (el) { rvIO.observe(el); });
  } else {
    $$('.rv, .transcript li, .manifesto .stamp').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Topographic hero ---------- */
  var topo = (function () {
    var cv = $('.hero__topo'); if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d');
    var col = { a: 'rgba(233,195,115,0.3)', b: 'rgba(233,195,115,0.11)', wa: 1.35, wb: 1 }, off = false;
    function readCol() {   // each design sets --topo-rgb / --topo-a / --topo-b / --topo-w, or hides the canvas
      var cs = getComputedStyle(cv), v = (cs.getPropertyValue('--topo-rgb') || '').trim().split(/[\s,\/]+/);
      var a = parseFloat(cs.getPropertyValue('--topo-a')), b = parseFloat(cs.getPropertyValue('--topo-b')), w = parseFloat(cs.getPropertyValue('--topo-w'));
      var rgb = v.length >= 3 ? v.slice(0, 3).join(',') : '233,195,115';
      col.a = 'rgba(' + rgb + ',' + (isNaN(a) ? 0.3 : a) + ')'; col.b = 'rgba(' + rgb + ',' + (isNaN(b) ? 0.11 : b) + ')';
      col.wa = isNaN(w) ? 1.35 : w; col.wb = isNaN(w) ? 1 : w * 0.75;
      off = cs.display === 'none';
    }
    readCol();
    // simplex noise (3D), compact implementation
    var grad = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    var perm = new Uint8Array(512), pm12 = new Uint8Array(512), p = new Uint8Array(256), i;
    var seed = 20250301;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (i = 0; i < 256; i++) p[i] = i;
    for (i = 255; i > 0; i--) { var r = Math.floor(rnd() * (i + 1)), t = p[i]; p[i] = p[r]; p[r] = t; }
    for (i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; }
    var F3 = 1 / 3, G3 = 1 / 6;
    function n3(x, y, z) {
      var s = (x + y + z) * F3, ii = Math.floor(x + s), jj = Math.floor(y + s), kk = Math.floor(z + s);
      var t0 = (ii + jj + kk) * G3, x0 = x - ii + t0, y0 = y - jj + t0, z0 = z - kk + t0, i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) { if (y0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=1;k2=0; } else if (x0 >= z0) { i1=1;j1=0;k1=0;i2=1;j2=0;k2=1; } else { i1=0;j1=0;k1=1;i2=1;j2=0;k2=1; } }
      else { if (y0 < z0) { i1=0;j1=0;k1=1;i2=0;j2=1;k2=1; } else if (x0 < z0) { i1=0;j1=1;k1=0;i2=0;j2=1;k2=1; } else { i1=0;j1=1;k1=0;i2=1;j2=1;k2=0; } }
      var x1 = x0 - i1 + G3, y1 = y0 - j1 + G3, z1 = z0 - k1 + G3, x2 = x0 - i2 + 2 * G3, y2 = y0 - j2 + 2 * G3, z2 = z0 - k2 + 2 * G3, x3 = x0 - 1 + 3 * G3, y3 = y0 - 1 + 3 * G3, z3 = z0 - 1 + 3 * G3;
      var a = ii & 255, b = jj & 255, c = kk & 255, n = 0, tt, g;
      tt = .6 - x0*x0 - y0*y0 - z0*z0; if (tt > 0) { g = grad[pm12[a + perm[b + perm[c]]]]; tt *= tt; n += tt * tt * (g[0]*x0 + g[1]*y0 + g[2]*z0); }
      tt = .6 - x1*x1 - y1*y1 - z1*z1; if (tt > 0) { g = grad[pm12[a + i1 + perm[b + j1 + perm[c + k1]]]]; tt *= tt; n += tt * tt * (g[0]*x1 + g[1]*y1 + g[2]*z1); }
      tt = .6 - x2*x2 - y2*y2 - z2*z2; if (tt > 0) { g = grad[pm12[a + i2 + perm[b + j2 + perm[c + k2]]]]; tt *= tt; n += tt * tt * (g[0]*x2 + g[1]*y2 + g[2]*z2); }
      tt = .6 - x3*x3 - y3*y3 - z3*z3; if (tt > 0) { g = grad[pm12[a + 1 + perm[b + 1 + perm[c + 1]]]]; tt *= tt; n += tt * tt * (g[0]*x3 + g[1]*y3 + g[2]*z3); }
      return 32 * n;
    }
    var W = 0, H = 0, cell = 12, cols = 0, rows = 0, field = null, time = 7.3, last = 0, running = false, visible = true;
    var m = { x: -9999, y: -9999, tx: -9999, ty: -9999, a: 0, ta: 0 };
    var LV = []; for (var l = -1.05; l <= 1.25; l += 0.1) LV.push(Math.round(l * 100) / 100);
    function resize() {
      var rect = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height; if (!W || !H) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 760 ? 15 : 12;
      cols = Math.ceil(W / cell) + 2; rows = Math.ceil(H / cell) + 2;
      field = new Float32Array(cols * rows);
      if (!running) frame(0, true);
    }
    function sample() {
      var s1 = 0.0019, s2 = 0.0049, k, x, y, v, dx, dy, ma = m.a, mx = m.x, my = m.y, R2 = 2 * 160 * 160;
      for (var j = 0; j < rows; j++) {
        for (var i2 = 0; i2 < cols; i2++) {
          x = i2 * cell; y = j * cell;
          v = n3(x * s1, y * s1, time) * 0.74 + n3(x * s2 + 31.7, y * s2 + 11.3, time * 1.7) * 0.22;
          if (ma > 0.002) { dx = x - mx; dy = y - my; v += ma * 0.95 * Math.exp(-(dx * dx + dy * dy) / R2); }
          field[j * cols + i2] = v;
        }
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineJoin = 'round';
      for (var q = 0; q < LV.length; q++) {
        var lv = LV[q], major = (q % 5 === 0);
        ctx.beginPath();
        for (var j = 0; j < rows - 1; j++) {
          var y = j * cell, r0 = j * cols, r1 = r0 + cols;
          for (var i3 = 0; i3 < cols - 1; i3++) {
            var a = field[r0 + i3], b = field[r0 + i3 + 1], c = field[r1 + i3 + 1], e = field[r1 + i3];
            var idx = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (e > lv ? 1 : 0);
            if (idx === 0 || idx === 15) continue;
            var x = i3 * cell;
            var tX = x + cell * (lv - a) / (b - a), rY = y + cell * (lv - b) / (c - b), bX = x + cell * (lv - e) / (c - e), lY = y + cell * (lv - a) / (e - a);
            switch (idx) {
              case 1: case 14: ctx.moveTo(x, lY); ctx.lineTo(bX, y + cell); break;
              case 2: case 13: ctx.moveTo(bX, y + cell); ctx.lineTo(x + cell, rY); break;
              case 3: case 12: ctx.moveTo(x, lY); ctx.lineTo(x + cell, rY); break;
              case 4: case 11: ctx.moveTo(tX, y); ctx.lineTo(x + cell, rY); break;
              case 5: ctx.moveTo(tX, y); ctx.lineTo(x + cell, rY); ctx.moveTo(x, lY); ctx.lineTo(bX, y + cell); break;
              case 6: case 9: ctx.moveTo(tX, y); ctx.lineTo(bX, y + cell); break;
              case 7: case 8: ctx.moveTo(x, lY); ctx.lineTo(tX, y); break;
              case 10: ctx.moveTo(x, lY); ctx.lineTo(tX, y); ctx.moveTo(bX, y + cell); ctx.lineTo(x + cell, rY); break;
            }
          }
        }
        ctx.strokeStyle = major ? col.a : col.b;
        ctx.lineWidth = major ? col.wa : col.wb;
        ctx.stroke();
      }
    }
    function frame(now, force) {
      if (!force) {
        if (!running) return;
        requestAnimationFrame(frame);
        if (now - last < 33) return;
        last = now;
        time += 0.0022;
        m.x += (m.tx - m.x) * 0.14; m.y += (m.ty - m.y) * 0.14; m.a += (m.ta - m.a) * 0.06;
      }
      if (!field) return;
      sample(); draw();
    }
    function start() { if (running || reduce || !visible || off) return; running = true; requestAnimationFrame(frame); }
    function stop() { running = false; }
    var hero = $('.hero');
    hero.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect();
      if (m.a < 0.01) { m.x = e.clientX - r.left; m.y = e.clientY - r.top; }
      m.tx = e.clientX - r.left; m.ty = e.clientY - r.top; m.ta = e.pointerType === 'touch' ? 0.6 : 1;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { m.ta = 0; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else stop(); }).observe(hero);
    d.addEventListener('visibilitychange', function () { if (d.hidden) stop(); else start(); });
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
    d.addEventListener('sf:theme', function () { readCol(); if (off) stop(); else { resize(); start(); if (!running) frame(0, true); } });
    resize(); start();
    return { start: start, stop: stop };
  })();

  /* ---------- Lanyard swing + card tilt ---------- */
  (function () {
    var lan = $('.lanyard'), card = $('.idcard'); if (!lan || !card) return;
    var ang = 0, vel = 0, px = null, active = true, t0 = performance.now();
    if (!reduce) {
      window.addEventListener('pointermove', function (e) { if (px !== null && active) vel += clamp(e.clientX - px, -40, 40) * -0.0045; px = e.clientX; }, { passive: true });
      var loop = function (now) {
        if (active) {
          var idle = Math.sin((now - t0) / 1400) * 0.9;
          vel += (idle - ang) * 0.02; vel *= 0.93; ang = clamp(ang + vel, -16, 16);
          lan.style.setProperty('--swing', ang.toFixed(3) + 'deg');
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { active = es[0].isIntersecting; }).observe($('.hero'));
      d.addEventListener('sf:scroll', function (e) { if (active) vel += clamp(e.detail, -60, 60) * 0.006; });
    }
    if (finePointer && !reduce) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('is-tilting');
        card.style.setProperty('--ry', (x * 16).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
        card.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
        card.style.setProperty('--ha', (x * 220 + y * 120).toFixed(1) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.classList.remove('is-tilting');
        ['--ry', '--rx'].forEach(function (k) { card.style.setProperty(k, '0deg'); });
        card.style.setProperty('--gx', '50%'); card.style.setProperty('--gy', '0%');
      });
    }
  })();

  /* ---------- Count up ---------- */
  (function () {
    var els = $$('[data-count]'); if (!els.length || reduce || !('IntersectionObserver' in window)) return;
    var fmt = function (el, v) {
      var dec = +(el.getAttribute('data-dec') || 0), suf = el.getAttribute('data-suffix') || '';
      el.textContent = v.toFixed(dec) + suf;
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, end = parseFloat(el.getAttribute('data-count')), final = el.textContent, t0 = null, dur = 1700 + Math.random() * 400;
        var step = function (ts) {
          if (!t0) t0 = ts; var k = clamp((ts - t0) / dur, 0, 1), eased = 1 - Math.pow(1 - k, 4);
          if (k < 1) { fmt(el, end * eased); requestAnimationFrame(step); } else el.textContent = final;
        };
        fmt(el, 0); requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Tapes (scroll-reactive marquee) ---------- */
  var tapeVel = 0;
  (function () {
    var tapes = $$('.tape'); if (!tapes.length) return;
    var state = tapes.map(function (tape, k) {
      var track = $('.tape__track', tape), group = $('.tape__group', track);
      var reps = 0; while (group.scrollWidth < window.innerWidth * 1.2 && reps < 8) { group.innerHTML += group.innerHTML; reps++; }
      track.appendChild(group.cloneNode(true));
      return { track: track, group: group, x: k ? -group.scrollWidth : 0, dir: k ? 1 : -1, w: group.scrollWidth, on: true };
    });
    if (reduce) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { state.forEach(function (s) { if (s.track.parentNode === e.target) s.on = e.isIntersecting; }); }); });
      tapes.forEach(function (t) { io.observe(t); });
    }
    window.addEventListener('resize', function () { state.forEach(function (s) { s.w = s.group.scrollWidth; }); });
    var loop = function () {
      tapeVel *= 0.92;
      state.forEach(function (s) {
        if (!s.on) return;
        s.x += s.dir * (0.55 + Math.min(Math.abs(tapeVel), 40) * 0.22);
        if (s.x <= -s.w) s.x += s.w; if (s.x >= 0) s.x -= s.w;
        s.track.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,0,0)';
      });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  })();

  /* ---------- Manifesto word reveal ---------- */
  var splitEls = $$('.split');
  splitEls.forEach(function (el) {
    var walk = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          var parts = ch.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (pt) {
            if (!pt) return;
            if (/^\s+$/.test(pt)) frag.appendChild(d.createTextNode(pt));
            else { var s = d.createElement('span'); s.className = 'w'; s.textContent = pt; frag.appendChild(s); }
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(el);
  });
  function onSplit() {
    splitEls.forEach(function (el) {
      if (!el.offsetParent) return;
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var p = reduce ? 1 : clamp((vh * 0.88 - r.top) / (r.height + vh * 0.32), 0, 1);
      var ws = el._w || (el._w = $$('.w', el)), n = Math.round(p * ws.length);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
      (el._m || (el._m = $$('mark', el))).forEach(function (mk) {
        var mw = mk._w || (mk._w = $$('.w', mk));
        mk.classList.toggle('on', mw.length && mw[mw.length - 1].classList.contains('on'));
      });
    });
  }

  /* ---------- Story: horizontal on desktop ---------- */
  var story = $('.story'), sList = $('.story__list'), sTrack = $('.story__track'), sDist = 0;
  var mqH = window.matchMedia('(min-width: 1025px) and (min-height: 640px)');
  function setupStory() {
    if (!story) return;
    var on = mqH.matches && !reduce;
    story.classList.toggle('is-h', on);
    if (on) {
      sList.style.transform = '';
      sDist = Math.max(0, sList.scrollWidth - sTrack.clientWidth);
      story.style.height = (sDist + window.innerHeight * 1.15) + 'px';
      onStory();
    } else { story.style.height = ''; sList.style.transform = ''; }
  }
  function onStory() {
    if (!story || !story.classList.contains('is-h')) return;
    var r = story.getBoundingClientRect(), span = story.offsetHeight - window.innerHeight;
    var p = clamp(-r.top / (span || 1), 0, 1);
    sList.style.transform = 'translate3d(' + (-p * sDist).toFixed(1) + 'px,0,0)';
    story.style.setProperty('--sp', p.toFixed(4));
  }

  /* ---------- Hero border split ---------- */
  var heroEl = $('.hero'), hb = $('.hero__border');
  function onHero(y) { if (hb && !reduce) hb.style.setProperty('--p', clamp(y / (heroEl.offsetHeight * 0.75), 0, 1).toFixed(3)); }

  /* ---------- Scroll loop ---------- */
  var ticking = false, prevY = window.scrollY;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY, dy = y - prevY; prevY = y;
      tapeVel += dy * 0.35;
      onNav(y); onHero(y); onSplit(); onStory();
      d.dispatchEvent(new CustomEvent('sf:scroll', { detail: dy }));
      ticking = false;
    });
  }, { passive: true });
  var rs; window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { setupStory(); onSplit(); }, 150); });
  if (mqH.addEventListener) mqH.addEventListener('change', setupStory);
  d.addEventListener('sf:lang', function () { setTimeout(function () { setupStory(); onSplit(); }, 30); });

  /* ---------- Atlas ---------- */
  var atlas = $('.atlas'), bSwitch = $('#border-switch');
  function syncBorderSwitch() {
    if (!atlas || !bSwitch) return;
    var shown = !atlas.classList.contains('no-borders');
    bSwitch.setAttribute('aria-pressed', String(shown));
    var st = $('.switch__state', bSwitch); if (st) st.textContent = shown ? META[lang].on : META[lang].off;
  }
  (function () {
    if (!atlas) return;
    $$('.m-line', atlas).forEach(function (pth) { try { pth.style.setProperty('--len', Math.ceil(pth.getTotalLength()) + 'px'); } catch (e) {} });
    var trav = $('.m-traveler', atlas), main = $('.m-line--main', atlas);
    var userTouched = false;
    if (bSwitch) bSwitch.addEventListener('click', function () { userTouched = true; atlas.classList.toggle('no-borders'); syncBorderSwitch(); });
    var go = function () {
      atlas.classList.add('is-in');
      setTimeout(function () { if (!userTouched) { atlas.classList.add('no-borders'); syncBorderSwitch(); } }, reduce ? 0 : 2600);
      if (trav && main && !reduce) {
        var L = main.getTotalLength(), t0 = null;
        var run = function (ts) {
          if (!t0) t0 = ts; var k = ((ts - t0) / 5200) % 1, pt = main.getPointAtLength(L * k);
          trav.setAttribute('cx', pt.x.toFixed(1)); trav.setAttribute('cy', pt.y.toFixed(1));
          requestAnimationFrame(run);
        };
        setTimeout(function () { requestAnimationFrame(run); }, 2400);
      }
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); go(); } }, { threshold: 0.3 });
      io.observe($('.atlas__map', atlas));
    } else go();
    var hl = function (k, on) {
      $$('[data-pt="' + k + '"]', atlas).forEach(function (el) { el.classList.toggle('is-hl', on); });
    };
    $$('.legend li', atlas).forEach(function (li) {
      var k = li.getAttribute('data-pt');
      li.addEventListener('mouseenter', function () { hl(k, true); });
      li.addEventListener('mouseleave', function () { hl(k, false); });
    });
    $$('.m-pt', atlas).forEach(function (g) {
      var k = g.getAttribute('data-pt');
      g.addEventListener('mouseenter', function () { hl(k, true); });
      g.addEventListener('mouseleave', function () { hl(k, false); });
    });
    syncBorderSwitch();
  })();

  /* ---------- Video player ---------- */
  var player = $('#player'), frameBox = player ? $('.player__frame', player) : null, lastFocus = null;
  function openVideo(id, vertical) {
    if (!player || !player.showModal) return false;
    lastFocus = d.activeElement;
    player.classList.toggle('is-vertical', !!vertical);
    frameBox.innerHTML = '';
    var f = d.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
    f.title = 'YouTube';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.setAttribute('allowfullscreen', '');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    frameBox.appendChild(f);
    player.showModal();
    $('.player__close', player).focus({preventScroll: true, focusVisible: false});   /* keep focus out of the iframe, so Escape always closes */
    d.body.style.overflow = 'hidden';
    return true;
  }
  if (player) {
    player.addEventListener('close', function () { frameBox.innerHTML = ''; d.body.style.overflow = menuOpen ? 'hidden' : ''; if (lastFocus) lastFocus.focus(); });
    player.addEventListener('click', function (e) { if (e.target === player) player.close(); });
    $('.player__close', player).addEventListener('click', function () { player.close(); });
  }
  $$('[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      if (openVideo(a.getAttribute('data-yt'), a.hasAttribute('data-vertical'))) e.preventDefault();
    });
  });

  /* ---------- Copy + toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600); }
  function copyText(txt) {
    var done = function (ok) { toast(ok ? META[lang].copied : META[lang].copyFail); };
    var fallback = function () {
      var ta = d.createElement('textarea'); ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      d.body.appendChild(ta); ta.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) {} d.body.removeChild(ta); done(ok);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { done(true); }, fallback); else fallback();
  }
  /* Share: the phone's own share menu on touch screens, a copied link everywhere else */
  var pageUrl = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
  if (pageUrl) $$('[data-share-url]').forEach(function (el) { el.textContent = pageUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); });
  $$('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = (pageUrl || b.getAttribute('data-share')) + (lang === 'en' ? '?lang=en' : '');
      if (navigator.share && window.matchMedia && matchMedia('(pointer: coarse)').matches) { navigator.share({ title: META[lang].title, text: META[lang].shareText, url: url }).catch(function () {}); return; }
      copyText(url);
    });
  });

  /* ---------- Split-flap board ---------- */
  (function () {
    var board = $('.board'); if (!board) return;
    var PAIRS = [['JUSTICIA', 'JUSTICE'], ['VERDAD', 'TRUTH'], ['LIBERTAD', 'FREEDOM'], ['HOLA', 'HELLO'], ['AMIGO', 'FRIEND'], ['FRONTERA', 'BORDER'], ['VALIENTE', 'BRAVE']];
    var rows = $$('.board__tiles', board), N = 8, k = 0, on = true;
    rows.forEach(function (row) { for (var i = 0; i < N; i++) { var f = d.createElement('span'); f.className = 'flap'; f.textContent = ''; row.appendChild(f); } });
    var set = function (row, word, instant) {
      $$('.flap', row).forEach(function (f, i) {
        var ch = word[i] || '';
        if (f.textContent === ch) return;
        if (instant || reduce) { f.textContent = ch; return; }
        setTimeout(function () {
          f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
          setTimeout(function () { f.textContent = ch; }, 150);
        }, i * 45 + Math.random() * 40);
      });
    };
    set(rows[0], PAIRS[0][0], true); set(rows[1], PAIRS[0][1], true);
    if (reduce) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; }).observe(board);
    setInterval(function () {
      if (!on || d.hidden) return;
      k = (k + 1) % PAIRS.length;
      set(rows[0], PAIRS[k][0]);
      setTimeout(function () { set(rows[1], PAIRS[k][1]); }, 260);
    }, 3000);
  })();

  /* ---------- Footer spotlight ---------- */
  (function () {
    var big = $('.footer__big'), foot = $('.footer'); if (!big || !foot || !finePointer) return;
    foot.addEventListener('pointermove', function (e) {
      var r = big.getBoundingClientRect();
      big.style.setProperty('--x', (e.clientX - r.left).toFixed(0) + 'px');
      big.style.setProperty('--y', (e.clientY - r.top).toFixed(0) + 'px');
      big.classList.add('lit');
    });
    foot.addEventListener('pointerleave', function () { big.classList.remove('lit'); });
  })();

  /* ---------- Designs: 8 looks for the same site (header button "Diseño") ---------- */
  (function () {
    var dlg = $('#dz'); if (!dlg) return;
    var cssLink = $('link[href*="assets/css/style.css"]'), ver = cssLink ? (cssLink.getAttribute('href').split('v=')[1] || '') : '';
    var cur = root.getAttribute('data-theme') || 'original', opener = null, busy = false;
    var TXT = { es: { now: 'Diseño: ', fail: 'No se pudo cargar el diseño. Revisa tu conexión.' }, en: { now: 'Design: ', fail: 'The design could not load. Check your connection.' } };
    function btnFor(t) { return $('[data-theme-btn="' + t + '"]', dlg); }
    function mark() { $$('[data-theme-btn]', dlg).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-btn') === cur)); }); }
    function nameOf(t) { var b = btnFor(t), n = b && $('.dz__name', b); if (!n) return t; var s = $(lang === 'en' ? '.t-en' : '.t-es', n); return (s || n).textContent.replace(/^\d+/, '').trim(); }
    function meta(b) {
      var m = $('meta[name="theme-color"]'); if (m && b) m.setAttribute('content', b.getAttribute('data-tc'));
      var c = $('meta[name="color-scheme"]'); if (c && b) c.setAttribute('content', b.getAttribute('data-cs'));
    }
    function setUrl(t) {
      try { var u = new URL(location.href); if (t === 'original') u.searchParams.delete('diseno'); else u.searchParams.set('diseno', t); history.replaceState(history.state, '', u.toString()); } catch (e) {}
    }
    function apply(t) {
      if (t === cur || busy) return;
      var b = btnFor(t); if (!b) return;
      busy = true; dlg.setAttribute('aria-busy', 'true');
      var old = $('#theme-css'), link = null;
      function swap() {
        if (t === 'original') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
        if (old && old !== link && old.parentNode) old.parentNode.removeChild(old);
        if (link) link.id = 'theme-css';
        cur = t; mark(); meta(b);
      }
      function done() {
        var after = function () {
          busy = false; dlg.removeAttribute('aria-busy');
          window.dispatchEvent(new Event('resize'));
          d.dispatchEvent(new CustomEvent('sf:theme', { detail: t }));
          toast(TXT[lang].now + nameOf(t));
        };
        if (d.startViewTransition && !reduce) { try { d.startViewTransition(swap).finished.then(after, after); return; } catch (e) {} }
        swap(); after();
      }
      if (t !== 'original') {
        link = d.createElement('link'); link.rel = 'stylesheet'; link.href = 'assets/css/theme-' + t + '.css' + (ver ? '?v=' + ver : '');
        link.onload = function () { (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(done, done); };
        link.onerror = function () { if (link.parentNode) link.parentNode.removeChild(link); busy = false; dlg.removeAttribute('aria-busy'); toast(TXT[lang].fail); };
        d.head.appendChild(link);
      } else done();
      try { localStorage.setItem('sf-theme', t); } catch (e) {}
      setUrl(t);
    }
    function open(e) {
      opener = e && e.currentTarget || null;
      if (menuOpen) toggleMenu(false);
      mark();
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      var on = btnFor(cur); if (on) { on.focus({ preventScroll: true }); if (on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
    }
    function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }
    dlg.addEventListener('close', function () { if (opener && opener.focus && opener.offsetParent) opener.focus({ preventScroll: true }); });
    $$('[data-dz-open]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-dz-close]', dlg).forEach(function (b) { b.addEventListener('click', close); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });   // a tap next to the panel closes it
    $$('[data-theme-btn]', dlg).forEach(function (b) { b.addEventListener('click', function () { apply(b.getAttribute('data-theme-btn')); }); });
    var cp = $('[data-dz-copy]', dlg);
    if (cp) cp.addEventListener('click', function () {
      var u = new URL(location.href); u.hash = ''; u.searchParams.delete('lang');
      if (cur === 'original') u.searchParams.delete('diseno'); else u.searchParams.set('diseno', cur);
      copyText(u.toString());
    });
    if (/[?&]diseno=/.test(location.search)) setUrl(cur);   // keep the address in step with what is shown
    mark();
  })();

  /* ---------- Init ---------- */
  setLang(lang, false);
  setupStory();
  onNav(window.scrollY); onHero(window.scrollY); onSplit();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { setupStory(); onSplit(); });
  window.addEventListener('load', function () { setupStory(); onSplit(); });
  if (mqReduce.addEventListener) mqReduce.addEventListener('change', function (e) { reduce = e.matches; setupStory(); onSplit(); if (topo) { if (reduce) topo.stop(); else topo.start(); } });
})();
