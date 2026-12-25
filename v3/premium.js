/* Premium motion layer (prototype v3). Pairs with premium.css.
   Runs in <head>: sets the html classes at once so the intro starts from a black screen.
   It only animates elements the page already has. It never changes what React renders,
   except the text of the stat numbers while they count (restored exactly at the end). */
(function () {
  var d = document.documentElement;
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  var finePointer = false;
  try { finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) {}
  d.classList.add('pm');
  // coming from another page of the site (header-keep.js): Home opens at once, without the black opening
  var inside = d.hasAttribute('data-hdr-kept');
  if (!reduce) d.classList.add('pm-motion');
  if (!reduce && !inside) d.classList.add('pm-intro');

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var EXPO = 'cubic-bezier(.16,1,.3,1)';

  /* ---------- 1. Intro: the GWM logo lights up and fades (first page of the visit only),
     then, once the first hero picture is loaded, the picture opens and the headline rises ---------- */
  var withLogo = false;
  // the logo screen plays only on the first open of the site in this tab, not when coming back via the logo
  var seen = false;
  try { seen = sessionStorage.getItem('gwm.splash') === '1'; sessionStorage.setItem('gwm.splash', '1'); } catch (e) {}
  withLogo = !reduce && !seen;
  if (withLogo) d.classList.add('pm-logo');
  function showLogo(done) {
    if (!withLogo) return done();
    var el = document.createElement('div');
    el.className = 'pm-logo-screen';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="pm-logo-mark"></span>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-on'); }); });
    setTimeout(function () { el.classList.add('is-out'); }, 1700);   // shown for ~1.1 s after fading in
    setTimeout(function () { d.classList.remove('pm-logo'); done(); }, 2400);
    setTimeout(function () { el.remove(); }, 3200);
  }
  function startIntro() {
    var started = false, logoDone = false, picReady = false;
    var play = function () {
      if (started || !logoDone || !picReady) return; started = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (!inside) d.classList.add('pm-go');
        setTimeout(function () { d.classList.remove('pm-intro', 'pm-go'); }, 4600);
      }); });
    };
    var go = function () { picReady = true; play(); };
    showLogo(function () { logoDone = true; play(); });
    var wait = function () {
      if (window.scrollY > 80) return go(); // reopened mid-page: the hero is off screen
      var slide = $('.gwm-hero-slide'), h1 = $('.gwm-hero-content h1');
      if (!slide || !h1) return setTimeout(wait, 50);
      var src = (getComputedStyle(slide).backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1];
      if (!src) return go();
      var img = new Image();
      img.onload = img.onerror = go;
      img.src = src;
      if (img.complete) go();
    };
    wait();
    setTimeout(go, 3000); // never wait for the picture longer than this
  }

  /* ---------- Shared change watcher: one MutationObserver on the page instead of timers.
     React re-renders blocks after load, so every check looks its element up again; the checks run
     at most once per frame and only when the page content actually changed. ---------- */
  var onChange = [], pending = false;
  function runChecks() { pending = false; onChange.forEach(function (fn) { fn(); }); }
  function changed(fn) { onChange.push(fn); }
  function startWatching() {
    new MutationObserver(function () { if (!pending) { pending = true; requestAnimationFrame(runChecks); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
    runChecks();
  }

  /* ---------- 2. New slide: the tag, headline and button leave, then the new ones rise in. ---------- */
  function watchSlides() {
    var last = null;
    changed(function () {
      var live = $('.gwm-hero-content [aria-live]');
      if (!live) return;
      var h1 = $('.gwm-hero-h1', live), txt = h1 ? h1.textContent : '';
      if (last === null) { last = txt; return; }
      if (txt === last) return;
      last = txt;
      if (reduce) return;
      // switched while the intro is still playing (a tap on the slide lines right after load): end the intro now,
      // otherwise its !important styles hide the new slide's animation
      if (d.classList.contains('pm-intro')) { if (!d.classList.contains('pm-go')) return; d.classList.remove('pm-intro', 'pm-go'); }
      $$('.gwm-hl-in', live).forEach(function (ln) {
        var i = Array.prototype.indexOf.call(ln.parentNode.parentNode.children, ln.parentNode);
        ln.animate([{ translate: '0 115%', filter: 'blur(6px)' }, { translate: '0 0', filter: 'blur(0)' }],
          { duration: 1300, delay: 120 + i * 120, easing: EXPO, fill: 'backwards' });
      });
      var tag = $('.gwm-hero-tag', live), btn = $('a.gwm-btn-glass', live) || $('a', live);
      if (tag) tag.animate([{ opacity: 0, translate: '0 14px', letterSpacing: '.4em', filter: 'blur(4px)' }, { opacity: 1, translate: '0 0', letterSpacing: '0em', filter: 'blur(0)' }],
        { duration: 1100, delay: 40, easing: EXPO, fill: 'backwards' });
      var lede = $('.pm-hero-lede', live);
      if (lede) lede.animate([{ opacity: 0, translate: '0 14px', filter: 'blur(4px)' }, { opacity: 1, translate: '0 0', filter: 'blur(0)' }],
        { duration: 1000, delay: 360, easing: EXPO, fill: 'backwards' });
      if (btn) btn.animate([{ opacity: 0, translate: '0 22px', scale: .94, filter: 'blur(4px)' }, { opacity: 1, translate: '0 0', scale: 1, filter: 'blur(0)' }],
        { duration: 1000, delay: 480, easing: EXPO, fill: 'backwards' });
    });
  }

  /* ---------- 3, 4. Scroll: glass header that steps aside while reading down.
     (The hero sinking and the big pictures growing are CSS scroll timelines in premium.css.) ---------- */
  function watchScroll() {
    // Hysteresis: the header hides only after ~80 px of steady scrolling down and returns after ~40 px up,
    // so trackpad wobble and momentum bounces can't toggle it back and forth (that read as blinking).
    var lastY = window.scrollY, turnY = lastY, dir = 0, ticking = false;
    var set = function (name, on) { if (d.hasAttribute(name) !== on) { if (on) d.setAttribute(name, ''); else d.removeAttribute(name); } };
    var update = function () {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight, dy = y - lastY;
      set('data-pm-scrolled', y > 24);
      var atEnd = y + vh >= document.documentElement.scrollHeight - 160; // the dock comes back at the end of the page
      if (Math.abs(dy) > 400) { turnY = y; dir = 0; }                    // big jumps (reload, anchors) are not the reader scrolling
      else if (dy !== 0) {
        var nd = dy > 0 ? 1 : -1;
        if (nd !== dir) { dir = nd; turnY = lastY; }
        if (y <= 520 || atEnd) set('data-pm-hide', false);
        else if (dir > 0 && y - turnY > 80) set('data-pm-hide', true);
        else if (dir < 0 && turnY - y > 40) set('data-pm-hide', false);
      }
      if (y <= 520 || atEnd) set('data-pm-hide', false);
      lastY = y;
    };
    var ask = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    update();
    setTimeout(update, 600);
  }

  /* ---------- 6, 10. Mouse: cursor light, card tilt + sheen (buttons stay still) ---------- */
  function watchPointer() {
    if (reduce || !finePointer) return;
    var raf = 0, ev = null, wm = null;
    var frame = function () {
      raf = 0;
      var e = ev;
      if (!wm || !wm.isConnected) wm = $('.gwm-watermark');
      if (wm) { wm.style.setProperty('--pm-mx', String(e.clientX)); wm.style.setProperty('--pm-my', String(e.clientY)); }
      var card = e.target.closest && e.target.closest('.gwm-home a.gwm-on-photo');
      if (card) {
        var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--pm-rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        card.style.setProperty('--pm-ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        card.style.setProperty('--pm-sx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--pm-sy', (y * 100).toFixed(1) + '%');
      }
    };
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      ev = e;
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* ---------- 9. Models stage: the car drives in from the side it came from, the big name slides behind it ---------- */
  function watchModels() {
    var stage = null, last = '', lastI = 0;
    var flip = function () { return d.dir === 'rtl' ? -1 : 1; };
    var key = function () { var n = $('.gwm-stage-name', stage); return n ? n.textContent : ''; };
    var idx = function () { return +stage.getAttribute('data-idx') || 0; };
    var drive = function (dir) {
      if (reduce || !stage) return;
      var car = $('.gwm-stage-car > span', stage), ghost = $('.gwm-stage-ghost', stage), copy = $('.gwm-stage-copy', stage);
      var x = 220 * dir * flip();
      if (car) car.animate([
        { transform: 'translateX(' + x + 'px) scale(.94)', filter: 'blur(12px)', opacity: 0 },
        { transform: 'none', filter: 'blur(0px)', opacity: 1 }
      ], { duration: 1300, easing: EXPO });
      if (ghost) ghost.animate([
        { transform: 'translateX(' + (x * .45) + 'px)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 1600, easing: EXPO });
      if (copy) copy.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 900, delay: 150, easing: EXPO, fill: 'backwards' });
    };
    // React may replace the stage after its first render: a new element is adopted without animating.
    changed(function () {
      var el = $('.gwm-stage');
      if (!el) return;
      if (el !== stage) { stage = el; last = key(); lastI = idx(); return; }
      var k = key(), i = idx();
      if (k === last) return;
      drive(i < lastI ? -1 : 1);
      last = k; lastI = i;
    });
    // the giant name never runs past the grid: measured at its final letter spacing, the type shrinks to fit the box
    var fitName = function () {
      var g = $('.gwm-stage-ghost'), t = g && $('.gwm-stage-ghost-t', g);
      if (!t) return;
      g.style.fontSize = ''; g.style.letterSpacing = '-.03em';
      var full = parseFloat(getComputedStyle(g).fontSize), need = t.getBoundingClientRect().width, room = g.clientWidth;
      g.style.letterSpacing = '';
      if (need > room) g.style.fontSize = Math.floor(full * room / need) + 'px';
    };
    var fitKey = '';
    changed(function () { var g = $('.gwm-stage-ghost'); var k = g ? g.textContent + '|' + d.dir : ''; if (k !== fitKey) { fitKey = k; fitName(); } });
    window.addEventListener('resize', fitName);
    // a web font (Cairo in Arabic) can arrive after the first fit and widen the letters: fit again then
    if (document.fonts) { document.fonts.ready.then(fitName); document.fonts.addEventListener('loadingdone', fitName); }
    // first entrance is a soft CSS reveal (the car is hidden until then, so nothing jumps)
    whenSeen('.gwm-stage', 0.2, function () { d.classList.add('pm-stage-in'); });
  }

  /* ---------- 12. Stats: each column comes up and counts as it enters the view ---------- */
  function countUp(item) {
    if (reduce) return;
    $$('.gwm-num-n', item).forEach(function (s) {
      // the number may sit inside one or more wrapper elements: go down to its single text node
      var t = s;
      while (t && t.nodeType === 1 && t.childNodes.length === 1) t = t.firstChild;
      if (!t || t.nodeType !== 3) return;
      var m = /^(\d+)(\D*)$/.exec(t.data.trim());
      if (!m) return;
      var end = +m[1], suffix = m[2], full = t.data, t0 = performance.now() + 200, dur = 2200;
      var step = function (now) {
        var p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(2, -10 * p);
        t.data = p < 1 ? Math.round(end * e) + suffix : full;
        if (p < 1) requestAnimationFrame(step);
      };
      t.data = '0' + suffix;
      requestAnimationFrame(step);
    });
  }
  /* Reveal-on-view with IntersectionObserver: the browser reports when an element crosses the line
     `share` of the viewport height above the bottom edge, so nothing is measured on scroll.
     Every element matching sel is observed, including copies React renders later (found by the shared
     change watcher). An element that was revealed keeps its class even if a re-render drops it. */
  var THRESHOLDS = [0, 0.25, 0.5, 0.75, 1];
  function reveal(sel, share, fn, target) {
    var seen = new WeakSet(), done = new WeakSet();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var el = en.target.__pmItem || en.target;
        if (done.has(el) || !en.isIntersecting) return;
        if (target && en.boundingClientRect.bottom > en.rootBounds.bottom) return; // the whole value must be in
        done.add(el); io.unobserve(en.target); fn(el);
      });
    }, { rootMargin: '0px 0px -' + (share * 100) + '% 0px', threshold: THRESHOLDS });
    changed(function () {
      $$(sel).forEach(function (el) {
        if (done.has(el)) { if (!el.classList.contains('pm-in')) el.classList.add('pm-in'); return; }
        if (seen.has(el)) return;
        seen.add(el);
        var t = (target && el.querySelector(target)) || el;
        t.__pmItem = el;
        io.observe(t);
      });
    });
  }
  function watchIn(sel, share) { reveal(sel, share, function (el) { el.classList.add('pm-in'); }); }
  function watchStats() { reveal('.gwm-num', 0.1, function (el) { el.classList.add('pm-in'); countUp(el); }, '.gwm-num-v'); }
  // runs fn once, the first time an element matching sel is that far into the viewport
  function whenSeen(sel, share, fn) {
    var fired = false;
    reveal(sel, share, function (el) { if (!fired) { fired = true; fn(el); } });
  }

  /* ---------- 13. Leaving: the page sinks and fades, then the next page opens ---------- */
  function watchLeave() {
    if (reduce || 'onpagereveal' in window) return; // there the browser melts one page into the next (header-keep.js)
    window.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$/.test(url.pathname) || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault();
      d.classList.add('pm-leave');
      setTimeout(function () { location.href = url.href; }, 520);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) d.classList.remove('pm-leave'); });
  }

  var boot = function () {
    if (!reduce) startIntro();
    watchSlides(); watchScroll(); watchPointer(); watchModels(); watchStats(); watchIn('.gwm-home [data-name="About GWM"]', 0.3); watchIn('.pm-tc', 0.15); watchIn('.pm-bb-grid', 0.2); watchLeave();
    startWatching();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
