/* ==========================================================================
   ACREON — shared application behaviour
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var clamp = function (v, min, max) { return Math.max(min, Math.min(max, v)); };
  var lerp = function (a, b, n) { return a + (b - a) * n; };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  window.Acreon = window.Acreon || {};
  window.Acreon.reduced = reduced;

  /* ---------------- Toast ---------------- */
  var toastEl = null;
  var toastTimer = null;
  window.Acreon.toast = function (message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 6 9 17l-5-5"/></svg><span></span>';
      document.body.appendChild(toastEl);
    }
    toastEl.querySelector('span').textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  };

  /* ---------------- Scroll progress ---------------- */
  function initProgress() {
    var bar = document.createElement('div');
    bar.style.cssText =
      'position:fixed;left:0;top:0;height:2px;width:100%;transform:scaleX(0);transform-origin:0 50%;' +
      'background:var(--accent);z-index:9400;pointer-events:none;opacity:.9;';
    document.body.appendChild(bar);
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------------- Loader ---------------- */
  var visited = false;
  try { visited = !!sessionStorage.getItem('acreon-visited'); } catch (err) { visited = false; }

  function initLoader() {
    var loader = $('.loader');
    if (!loader) { document.body.classList.remove('is-loading'); boot(); return; }

    var count = $('.loader__count', loader);
    var fill = $('.loader__bar i', loader);
    var duration = visited ? 620 : 1320;
    var start = performance.now();
    var finished = false;

    function finish() {
      if (finished) return;
      finished = true;
      if (count) count.textContent = '100';
      if (fill) fill.style.transform = 'scaleX(1)';
      loader.classList.add('is-done');
      document.body.classList.remove('is-loading');
      try { sessionStorage.setItem('acreon-visited', '1'); } catch (err) {}
      boot();
      setTimeout(function () { loader.style.display = 'none'; }, 1300);
    }

    function frame(now) {
      if (finished) return;
      var t = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      if (count) count.textContent = String(Math.round(eased * 100)).padStart(3, '0');
      if (fill) fill.style.transform = 'scaleX(' + eased + ')';
      if (t < 1) requestAnimationFrame(frame);
      else setTimeout(finish, 160);
    }
    requestAnimationFrame(frame);

    /* 兜底：无论动画帧是否被浏览器暂停，都保证在限定时间内解锁页面 */
    setTimeout(finish, duration + 260);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
      window.addEventListener(type, finish, { once: true, passive: true });
    });
    if (reduced) finish();
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    document.documentElement.classList.add('is-ready');
    revealScan();
    if (window.Acreon.onReady) window.Acreon.onReady();
  }

  /* ---------------- Reveal ---------------- */
  var revealObserver = null;
  function revealScan() {
    if (reduced || !('IntersectionObserver' in window)) {
      $$('[data-reveal], .img-reveal, .line-mask').forEach(function (el) { el.classList.add('is-in'); });
      $$('.blueprint').forEach(function (el) { el.classList.add('is-drawing'); });
      $$('[data-count]').forEach(setFinalCount);
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = el.getAttribute('data-delay');
          if (delay) el.style.setProperty('--d', delay + 'ms');
          el.classList.add('is-in');
          if (el.classList.contains('blueprint')) {
            requestAnimationFrame(function () { el.classList.add('is-drawing'); });
          }
          if (el.hasAttribute('data-count')) animateCount(el);
          revealObserver.unobserve(el);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    }
    $$('[data-reveal], .img-reveal, .line-mask, .blueprint, [data-count]').forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      revealObserver.observe(el);
    });
  }
  window.Acreon.refreshReveal = revealScan;

  /* stagger children automatically */
  function autoStagger() {
    $$('[data-stagger]').forEach(function (group) {
      var step = parseInt(group.getAttribute('data-stagger'), 10) || 80;
      $$('[data-reveal]', group).forEach(function (child, i) {
        if (!child.hasAttribute('data-delay')) child.setAttribute('data-delay', String(i * step));
      });
    });
  }

  /* ---------------- Counters ---------------- */
  function setFinalCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var out = target % 1 !== 0 ? target.toFixed(1) : String(target);
    if (el.getAttribute('data-format') === 'comma') out = Number(out).toLocaleString('en-US');
    el.textContent = out + suffix;
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var comma = el.getAttribute('data-format') === 'comma';
    var dur = 1700;
    var start = performance.now();
    function step(now) {
      var t = clamp((now - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - t, 4);
      var val = target * eased;
      var out = target % 1 !== 0 ? val.toFixed(1) : Math.round(val).toString();
      if (comma) out = Number(out).toLocaleString('en-US');
      el.textContent = out + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- Custom cursor ---------------- */
  function initCursor() {
    if (!finePointer || reduced) return;
    var ring = document.createElement('div');
    ring.className = 'cursor';
    ring.innerHTML = '<span class="cursor__label"></span>';
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my;
    var visible = false;

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!visible) {
        visible = true;
        ring.classList.remove('is-hidden');
        dot.classList.remove('is-hidden');
      }
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      ring.classList.add('is-hidden'); dot.classList.add('is-hidden');
      visible = false;
    });

    function loop() {
      rx = lerp(rx, mx, 0.16);
      ry = lerp(ry, my, 0.16);
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    var label = $('.cursor__label', ring);
    var state = '';

    function setState(next, text) {
      if (state === next) {
        if (text && label.textContent !== text) label.textContent = text;
        return;
      }
      ring.classList.remove('is-view', 'is-link', 'is-drag');
      state = next;
      if (next) ring.classList.add('is-' + next);
      if (text) label.textContent = text;
    }

    document.addEventListener('mouseover', function (e) {
      var owner = e.target.closest('[data-cursor]');
      if (owner && owner.getAttribute('data-cursor')) {
        setState(owner.getAttribute('data-cursor'), owner.getAttribute('data-cursor-text') || '');
        return;
      }
      var interactive = e.target.closest('a, button');
      if (interactive) setState('link', '');
      else setState('');
    });

    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget) setState('');
    });
  }

  /* ---------------- Header ---------------- */
  function initHeader() {
    var header = $('.site-header');
    if (!header) return;

    function onScroll() {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    window.Acreon.header = header;
  }

  /* ---------------- Mega menu ---------------- */
  function initMega() {
    var trigger = $('[data-mega-trigger]');
    var mega = $('.mega');
    if (!trigger || !mega) return;
    var timer = null;
    var previews = $$('.mega__preview img', mega);
    var caption = $('.mega__preview figcaption', mega);

    function open() {
      clearTimeout(timer);
      mega.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }
    function close() {
      timer = setTimeout(function () {
        mega.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      }, 160);
    }

    trigger.addEventListener('mouseenter', open);
    trigger.addEventListener('focus', open);
    trigger.addEventListener('mouseleave', close);
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      if (mega.classList.contains('is-open')) {
        mega.classList.remove('is-open');
        trigger.setAttribute('aria-expanded', 'false');
      } else {
        open();
      }
    });
    mega.addEventListener('mouseenter', open);
    mega.addEventListener('mouseleave', close);

    $$('.mega__link', mega).forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        var key = link.getAttribute('data-preview');
        if (!key) return;
        previews.forEach(function (img) { img.classList.toggle('is-active', img.getAttribute('data-key') === key); });
        if (caption) caption.textContent = link.getAttribute('data-caption') || '';
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') mega.classList.remove('is-open');
    });
    document.addEventListener('click', function (e) {
      if (!mega.contains(e.target) && !trigger.contains(e.target)) mega.classList.remove('is-open');
    });
  }

  /* ---------------- Menu overlay ---------------- */
  function initMenu() {
    var menu = $('.menu');
    var btn = $('.menu-btn');
    if (!menu || !btn) return;
    var links = $$('.menu__link', menu);
    var open = function () {
      document.body.classList.add('menu-open', 'is-locked');
      menu.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      links.forEach(function (l, i) { l.style.transitionDelay = (0.12 + i * 0.06) + 's'; });
    };
    var close = function () {
      document.body.classList.remove('menu-open', 'is-locked');
      menu.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      links.forEach(function (l) { l.style.transitionDelay = '0s'; });
    };
    btn.addEventListener('click', function () {
      if (document.body.classList.contains('menu-open')) close(); else open();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-open')) close();
    });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', close); });
  }

  /* ---------------- Page transitions ---------------- */
  function initTransitions() {
    var fade = document.createElement('div');
    fade.className = 'page-fade';
    fade.innerHTML = '<span class="page-fade__brand">Acreon</span>';
    document.body.appendChild(fade);

    var leaving = false;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || a.target === '_blank' || a.hasAttribute('download')) return;
      if (href.indexOf('#') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
      if (/^https?:\/\//i.test(href) && href.indexOf(location.host) === -1) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;

      var url = new URL(href, location.href);
      if (url.pathname === location.pathname && url.hash) return;

      e.preventDefault();
      if (leaving) return;
      leaving = true;
      fade.classList.add('is-covering');
      setTimeout(function () { location.href = url.href; }, 620);
    });

    window.addEventListener('pageshow', function (ev) {
      if (ev.persisted) { fade.classList.remove('is-covering'); leaving = false; }
    });
  }

  /* ---------------- Parallax ---------------- */
  function initParallax() {
    var items = $$('[data-parallax]');
    if (!items.length || reduced) return;

    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      items.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom < -vh * 0.5 || rect.top > vh * 1.5) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        var center = rect.top + rect.height / 2;
        var delta = (center - vh / 2) * speed;
        var limit = el.getAttribute('data-parallax-limit');
        if (limit) delta = clamp(delta, -parseFloat(limit), parseFloat(limit));
        el.style.transform = 'translate3d(0,' + delta.toFixed(2) + 'px,0)';
      });
      ticking = false;
    }
    function request() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    update();
  }

  /* ---------------- Magnetic ---------------- */
  function initMagnetic() {
    if (!finePointer || reduced) return;
    $$('[data-magnetic]').forEach(function (el) {
      var strength = parseFloat(el.getAttribute('data-magnetic')) || 0.24;
      var limit = 16;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = clamp((e.clientX - (r.left + r.width / 2)) * strength, -limit, limit);
        var dy = clamp((e.clientY - (r.top + r.height / 2)) * strength, -limit, limit);
        el.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
        el.style.transform = 'translate3d(0,0,0)';
        setTimeout(function () { el.style.transition = ''; }, 620);
      });
    });
  }

  /* ---------------- Accordion ---------------- */
  function initAccordions() {
    $$('.acc-item').forEach(function (item) {
      var trigger = $('.acc-trigger', item);
      var panel = $('.acc-panel', item);
      if (!trigger || !panel) return;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.addEventListener('click', function () {
        var isOpen = item.classList.contains('is-open');
        var siblings = item.parentElement.querySelectorAll('.acc-item.is-open');
        siblings.forEach(function (sib) {
          if (sib === item) return;
          sib.classList.remove('is-open');
          var p = $('.acc-panel', sib);
          if (p) p.style.height = '0px';
          var t = $('.acc-trigger', sib);
          if (t) t.setAttribute('aria-expanded', 'false');
        });
        if (isOpen) {
          item.classList.remove('is-open');
          panel.style.height = '0px';
          trigger.setAttribute('aria-expanded', 'false');
        } else {
          item.classList.add('is-open');
          panel.style.height = panel.scrollHeight + 'px';
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
    window.addEventListener('resize', function () {
      $$('.acc-item.is-open .acc-panel').forEach(function (p) { p.style.height = p.scrollHeight + 'px'; });
    });
  }

  /* ---------------- Smooth in-page anchors ---------------- */
  function initAnchors() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h'), 10) || 86;
      var subnav = document.querySelector('.detail-subnav');
      var extra = subnav ? 60 : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerH - extra - 20;
      window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  /* ---------------- Year ---------------- */
  function initYear() {
    $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    autoStagger();
    initCursor();
    initHeader();
    initMega();
    initMenu();
    initTransitions();
    initParallax();
    initMagnetic();
    initAccordions();
    initAnchors();
    initProgress();
    initYear();
    initLoader();
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  });
})();
