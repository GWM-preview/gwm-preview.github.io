/* Shared carousel controls: dots + prev/next arrows (same look as Home › Technology).
   Markup: a horizontal scroller with class "gwm-hscroll gwm-carousel", followed by an empty
   <div class="gwm-ctrls gwm-auto-ctrls"></div>. This script fills the controls and keeps them in sync. */
(function () {
  function track(sc) {
    var el = sc.firstElementChild;
    while (el && el.children.length === 1 && el.firstElementChild.children.length > 1 && getComputedStyle(el).display !== 'flex') el = el.firstElementChild;
    return el || sc;
  }
  function items(sc) {
    return Array.prototype.filter.call(track(sc).children, function (c) { return c.offsetWidth > 0; });
  }
  function rtl(sc) { return getComputedStyle(sc).direction === 'rtl'; }
  function setup(ctrl) {
    var sc = ctrl.previousElementSibling;
    if (!sc || !sc.classList.contains('gwm-carousel')) return;
    ctrl.dataset.ready = '1';
    var label = ctrl.getAttribute('data-label') || 'Slide';
    ctrl.innerHTML = '<div role="tablist" aria-label="Carousel slides" class="gwm-dots"></div>' +
      '<div class="gwm-ctrl-group"><button type="button" class="gwm-ctrl" aria-label="Previous"><span class="gwm-arrow is-prev"></span></button>' +
      '<button type="button" class="gwm-ctrl" aria-label="Next"><span class="gwm-arrow"></span></button></div>';
    var dots = ctrl.querySelector('.gwm-dots'), btns = ctrl.querySelectorAll('.gwm-ctrl');
    var n = 0, idx = 0;
    function max() { return Math.max(0, sc.scrollWidth - sc.clientWidth); }
    function go(i) {
      i = Math.max(0, Math.min(n - 1, i));
      var left = n > 1 ? max() * i / (n - 1) : 0;
      sc.scrollTo({ left: rtl(sc) ? -left : left, behavior: 'smooth' });
    }
    function build() {
      var count = max() > 4 ? items(sc).length : 1;
      if (count === n) return;
      n = count; dots.innerHTML = '';
      for (var i = 0; i < n; i++) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'gwm-dot-btn'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', label + ' ' + (i + 1));
        b.innerHTML = '<span class="gwm-dot"></span>';
        b.addEventListener('click', go.bind(null, i));
        dots.appendChild(b);
      }
      ctrl.style.display = n > 1 ? '' : 'none';
      paint();
    }
    function paint() {
      var m = max();
      idx = m > 0 && n > 1 ? Math.round(Math.abs(sc.scrollLeft) / m * (n - 1)) : 0;
      Array.prototype.forEach.call(dots.children, function (b, i) {
        var on = i === idx, d = b.firstChild;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        d.style.width = on ? '22px' : '6px';
        d.style.backgroundColor = on ? 'var(--fg)' : 'rgba(var(--fg-rgb),0.35)';
      });
      btns[0].disabled = idx <= 0; btns[1].disabled = idx >= n - 1;
    }
    btns[0].addEventListener('click', function () { go(idx - 1); });
    btns[1].addEventListener('click', function () { go(idx + 1); });
    sc.addEventListener('scroll', paint, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(build).observe(sc);
    window.addEventListener('resize', build);
    /* mouse drag to scroll */
    var down = null;
    sc.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) down = { x: e.clientX, l: sc.scrollLeft, moved: false }; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - down.x; if (Math.abs(dx) > 4) { down.moved = true; sc.style.scrollSnapType = 'none'; sc.scrollLeft = down.l - dx; } });
    window.addEventListener('pointerup', function () { if (!down) return; var moved = down.moved; down = null; sc.style.scrollSnapType = ''; if (moved) { go(idx); var stop = function (ev) { ev.preventDefault(); ev.stopPropagation(); sc.removeEventListener('click', stop, true); }; sc.addEventListener('click', stop, true); setTimeout(function () { sc.removeEventListener('click', stop, true); }, 0); } });
    build();
    /* item list can change (filters) */
    if (window.MutationObserver) new MutationObserver(function () { n = -1; build(); }).observe(track(sc), { childList: true });
  }
  function scan() {
    var list = document.querySelectorAll('.gwm-auto-ctrls');
    for (var i = 0; i < list.length; i++) if (!list[i].dataset.ready || !list[i].firstChild) setup(list[i]);
  }
  var t = null;
  function soon() { clearTimeout(t); t = setTimeout(scan, 60); }
  document.addEventListener('DOMContentLoaded', function () {
    scan();
    if (window.MutationObserver) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  });
})();

/* Slide counter ("1 of 4") next to the dots of every carousel, auto or page-driven.
   Reads the dots (aria-selected) so it stays in sync with any carousel. */
(function () {
  function lang(el) { var r = el.closest('[data-lang]'); return r ? r.getAttribute('data-lang') : 'en'; }
  function update(ctrl) {
    var dots = ctrl.querySelector('.gwm-dots'); if (!dots) return;
    var btns = dots.querySelectorAll('.gwm-dot-btn'), n = btns.length, cur = 0;
    for (var i = 0; i < n; i++) if (btns[i].getAttribute('aria-selected') === 'true') cur = i;
    var c = ctrl.querySelector(':scope > .gwm-count');
    if (!c) {
      c = document.createElement('span'); c.className = 'gwm-count';
      dots.parentNode.insertBefore(c, dots.nextSibling);
    }
    var t = n > 1 ? (lang(ctrl) === 'ar' ? (cur + 1) + ' من ' + n : (cur + 1) + ' of ' + n) : '';
    if (c.textContent !== t) c.textContent = t;
    c.style.display = n > 1 ? '' : 'none';
  }
  function scan() { var l = document.querySelectorAll('.gwm-ctrls'); for (var i = 0; i < l.length; i++) if (l[i].querySelector('.gwm-dots')) update(l[i]); }
  var t = null;
  function soon() { if (t) return; t = setTimeout(function () { t = null; scan(); }, 30); }
  function start() {
    scan();
    if (window.MutationObserver) new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) { var tg = list[i].target; if (tg.nodeType === 1 && tg.classList && tg.classList.contains('gwm-count')) continue; soon(); return; }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-selected', 'data-lang'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
