/*
 * Keeps the header still when the visitor goes from page to page (prototype only: here every page is built from scratch in the browser).
 * On leaving a page its header is remembered; the next page shows that copy at once, with the new section marked,
 * and swaps it for the real header when that one is complete (language button and fonts included).
 * In the real site the header lives in the shared layout, so none of this is needed there.
 */
(function () {
  var KEY = 'gwm.hdr', CSS = 'gwm.hdr.css', d = document.documentElement;
  var file = function (p) { return p.split(/[?#]/)[0].split('/').pop(); };
  var page = file(location.pathname);

  function real() {
    var all = document.querySelectorAll('.gwm-hdr');
    for (var i = 0; i < all.length; i++) if (!all[i].closest('#gwm-hdr-keep')) return all[i];
    return null;
  }
  // the light line of Find a Dealer goes on from the same point instead of starting over
  function line(root) {
    if (!root || !root.getAnimations) return null;
    return root.getAnimations({ subtree: true }).filter(function (a) {
      return a.effect && a.effect.pseudoElement === '::before' && a.effect.target.classList.contains('gwm-cta') && a.animationName;
    })[0] || null;
  }

  // The stylesheet is remembered with the header: the next page can draw it without waiting for the network.
  // The two web fonts go along under names of their own, so the copy never shows in a fallback font
  function styleLink() { var l = document.querySelectorAll('link[rel="stylesheet"][href*="styles.css"]'); return l[l.length - 1] || null; }
  function rememberFonts(url) {
    return fetch(url, { cache: 'force-cache' }).then(function (x) { return x.text(); }).then(function (t) {
      var blocks = t.split('/* ').filter(function (b) { return /font-weight: 600/.test(b) && (/^latin \*/.test(b) || (/^arabic \*/.test(b) && /Cairo/.test(b))); });
      return Promise.all(blocks.map(function (b) {
        var src = b.match(/url\(([^)]+)\)/)[1];
        return fetch(src, { cache: 'force-cache' }).then(function (x) { return x.blob(); }).then(function (blob) {
          return new Promise(function (ok, no) { var fr = new FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = no; fr.readAsDataURL(blob); });
        }).then(function (data) {
          return b.slice(b.indexOf('@font-face')).replace(src, data).replace(/font-family: '([^']+)'/, "font-family: 'Keep $1'");
        });
      }));
    }).then(function (f) {
      return f.join('\n') + '#gwm-hdr-keep{--font:"Keep Montserrat",Montserrat,sans-serif}#gwm-hdr-keep[data-lang="ar"]{--font:"Keep Cairo",Cairo,sans-serif}';
    });
  }
  function rememberCss() {
    var l = styleLink(), href = l && l.getAttribute('href');
    if (!href) return;
    try { if ((JSON.parse(sessionStorage.getItem(CSS)) || {}).href === href) return; } catch (e) {}
    var get = function (u) { return fetch(u, { cache: 'force-cache' }).then(function (x) { if (!x.ok) throw 0; return x.text(); }); };
    get(href).then(function (text) {
      var fonts = '', parts = [];
      text = text.replace(/^@import url\('([^']+)'\);\s*$/gm, function (m, u) { if (/^https:/.test(u)) fonts = u; else parts.push(u); return ''; })
        .replace(/^@import '([^']+)';\s*$/gm, function (m, u) { parts.push(u); return ''; });
      return Promise.all([Promise.all(parts.map(get)), rememberFonts(fonts)]).then(function (p) {
        sessionStorage.setItem(CSS, JSON.stringify({ href: href, text: p[0].join('\n') + '\n' + text + '\n' + p[1] }));
      });
    }).catch(function () {});
  }
  window.addEventListener('load', function () { setTimeout(rememberCss, 1200); });

  window.addEventListener('pagehide', function () {
    try {
      var h = real(), root = h && h.closest('[data-theme][data-lang]');
      if (!root || !h.querySelector('.gwm-lang-btn')) return;
      var c = h.cloneNode(true), a = line(h);
      c.querySelectorAll('.gwm-srch, .gwm-srch-scrim, .gwm-lang-dd').forEach(function (e) { e.remove(); });
      c.querySelectorAll('[aria-expanded]').forEach(function (e) { e.setAttribute('aria-expanded', 'false'); });
      c.querySelectorAll('[data-play]').forEach(function (e) { e.removeAttribute('data-play'); });
      sessionStorage.setItem(KEY, JSON.stringify({
        html: c.outerHTML, theme: root.dataset.theme, lang: root.dataset.lang, dir: root.dir,
        bg: getComputedStyle(root).backgroundColor, css: styleLink().getAttribute('href'), t: a ? a.currentTime : 0
      }));
    } catch (e) {}
  });

  var s = null, splash = true;
  try { s = JSON.parse(sessionStorage.getItem(KEY)); splash = page === 'Home.dc.html' && sessionStorage.getItem('gwm.splash') !== '1'; } catch (e) {}
  // nothing remembered, page still locked, or the opening logo screen is about to play
  if (!s || splash || d.style.visibility === 'hidden') return;

  var st = document.createElement('style');
  st.textContent =
    '#gwm-hdr-keep{position:fixed;inset:0 0 auto 0;z-index:60;visibility:hidden}' +
    '#gwm-hdr-keep.on{visibility:visible}' +
    'html[data-hdr-keep]{overflow-y:scroll}' +
    'html[data-hdr-keep="wait"] body{visibility:hidden}' + // the page never shows before its header
    'html[data-hdr-keep]:not(.pm-intro),html[data-hdr-keep]:not(.pm-intro) body{background-color:var(--keep-bg)!important}' +
    'html[data-hdr-keep] body .gwm-hdr{visibility:hidden}' +
    // Home: the header is already there, so its entrance is skipped
    'html[data-hdr-kept].pm-intro .gwm-home > div[style*="sticky"]:has(.gwm-hdr){translate:none!important;opacity:1!important;transition:none!important}';
  document.head.appendChild(st);
  var kept = null, css = null;
  try { kept = JSON.parse(sessionStorage.getItem(CSS)); } catch (e) {}
  var addLink = function (href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); };
  if (kept && kept.href === s.css) {
    css = document.createElement('style'); css.textContent = kept.text; document.head.appendChild(css);
  } else addLink(s.css);

  var box = document.createElement('div');
  box.id = 'gwm-hdr-keep';
  box.setAttribute('aria-hidden', 'true');
  box.dataset.theme = s.theme; box.dataset.lang = s.lang; box.dir = s.dir;
  box.innerHTML = s.html;
  // mark the section of the page being opened
  var links = Array.prototype.slice.call(box.querySelectorAll('.gwm-dnav-item')).map(function (it) {
    return { link: it.querySelector('.gwm-dnav-link'), files: Array.prototype.map.call(it.querySelectorAll('a[href]'), function (a) { return file(a.getAttribute('href')); }) };
  });
  links.forEach(function (n) {
    var on = n.files.indexOf(page) > -1 ||
      (/^Owners-/.test(page) && n.files.indexOf('Owners-Aftersales.dc.html') > -1) ||
      (page === 'Careers.dc.html' && n.files.indexOf('About.dc.html') > -1);
    if (on) n.link.setAttribute('aria-current', 'true'); else n.link.removeAttribute('aria-current');
  });
  d.style.setProperty('--keep-bg', s.bg);
  d.setAttribute('data-hdr-keep', 'wait');
  d.setAttribute('data-hdr-kept', '');
  d.appendChild(box);

  var t0 = performance.now(), shown = false, asked = {};
  var family = s.lang === 'ar' ? 'Cairo' : 'Montserrat', sample = s.lang === 'ar' ? 'العلامات GWM' : 'Brands';
  // check() also says yes while the font is not declared yet, so the declaration is looked up first
  function fontReady(name) {
    var known = false;
    document.fonts.forEach(function (f) { if (f.family.replace(/["']/g, '') === name) known = true; });
    if (!known) return false;
    var face = '600 14px "' + name + '"';
    if (!asked[name]) { asked[name] = true; document.fonts.load(face, sample); }
    return document.fonts.check(face, sample);
  }
  function step() {
    var late = performance.now() - t0, styled = getComputedStyle(box).getPropertyValue('--fg').trim() !== '';
    if (!shown && ((styled && fontReady(css ? 'Keep ' + family : family)) || late > 400)) {
      shown = true; d.setAttribute('data-hdr-keep', 'on');
      if (styled) box.classList.add('on');
      var a = line(box); if (a && s.t) a.currentTime = s.t;
    }
    var h = real();
    var own = styleLink();
    if ((h && h.querySelector('.gwm-lang-btn') && own && own.sheet && fontReady(family)) || late > 6000) {
      var from = line(box), to = line(h);
      if (from && to) to.currentTime = from.currentTime;
      box.remove(); if (css) css.remove(); d.removeAttribute('data-hdr-keep'); d.style.removeProperty('--keep-bg');
      return;
    }
    requestAnimationFrame(step);
  }
  step();
})();
