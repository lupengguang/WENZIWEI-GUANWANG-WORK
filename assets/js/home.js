/* ==========================================================================
   ACREON — home page
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- Transparent header over hero ---------------- */
  var header = $('.site-header');
  var hero = $('.hero');
  if (header && hero) {
    var syncHeader = function () {
      var limit = hero.offsetHeight - 140;
      header.classList.toggle('site-header--on-dark', window.scrollY < limit);
    };
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('resize', syncHeader);
    syncHeader();
  }

  /* ---------------- Search module ---------------- */
  var form = $('#searchForm');

  function initTabs() {
    var tabs = $$('.search-tab');
    var pill = $('.search-tabs__pill');
    var hint = $('[data-hint]');
    var hints = {
      buy: '本周新增 12 套宅邸',
      rent: '现有 11 套长租宅邸',
      sell: '48 小时内提供私人估值'
    };
    if (!tabs.length) return;

    function movePill(tab) {
      if (!pill) return;
      pill.style.width = tab.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.remove('is-active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('is-active');
        tab.setAttribute('aria-selected', 'true');
        movePill(tab);
        if (hint) hint.textContent = hints[tab.getAttribute('data-tab')] || '';
        if (form) form.setAttribute('data-intent', tab.getAttribute('data-tab'));
      });
    });

    var active = $('.search-tab.is-active') || tabs[0];
    active.classList.add('is-active');
    requestAnimationFrame(function () { movePill(active); });
    window.addEventListener('resize', function () { movePill($('.search-tab.is-active')); });
    window.addEventListener('load', function () { movePill($('.search-tab.is-active')); });
  }

  function initSelects() {
    var fields = $$('.field[data-select]');
    if (!fields.length) return;

    function closeAll(except) {
      fields.forEach(function (field) {
        if (field === except) return;
        field.classList.remove('is-open');
        var btn = $('.field__btn', field);
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
    }

    fields.forEach(function (field) {
      var btn = $('.field__btn', field);
      var panel = $('.select-panel', field);
      var label = $('.field__value', field);
      var hidden = $('input[type="hidden"]', field);

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !field.classList.contains('is-open');
        closeAll(field);
        field.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      });

      $$('button', panel).forEach(function (option) {
        option.addEventListener('click', function () {
          var value = option.getAttribute('data-option');
          label.textContent = option.textContent.trim();
          label.setAttribute('data-value', value);
          if (hidden) hidden.value = /^any/i.test(value) ? '' : value;
          $$('button', panel).forEach(function (b) { b.classList.remove('is-selected'); });
          option.classList.add('is-selected');
          field.classList.remove('is-open');
          btn.setAttribute('aria-expanded', 'false');
        });
      });
    });

    document.addEventListener('click', function () { closeAll(null); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll(null);
    });
  }

  function initSearchSubmit() {
    if (!form) return;
    form.addEventListener('submit', function (e) {
      var intent = form.getAttribute('data-intent') || 'buy';
      var params = new URLSearchParams();
      $$('input[type="hidden"]', form).forEach(function (input) {
        if (input.name && input.value) params.set(input.name, input.value);
      });
      params.set('intent', intent);

      if (form.getAttribute('action') === 'listings.html') {
        e.preventDefault();
        window.location.href = 'listings.html?' + params.toString();
      }
    });
  }

  /* ---------------- Carousel ---------------- */
  function initCarousel() {
    var el = $('[data-carousel]');
    if (!el) return;
    var prev = $('[data-carousel-prev]');
    var next = $('[data-carousel-next]');
    var progress = $('.carousel-progress i');
    var dragged = false;
    var startX = 0;
    var startScroll = 0;

    function step() {
      var card = el.firstElementChild;
      if (!card) return 320;
      var gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap) || 20;
      return card.getBoundingClientRect().width + gap;
    }

    function update() {
      var max = el.scrollWidth - el.clientWidth;
      var ratio = max > 0 ? el.scrollLeft / max : 0;
      if (progress) {
        progress.style.width = '34%';
        progress.style.transform = 'translateX(' + (ratio * (100 / 34) * 100) + '%)';
      }
      if (prev) prev.disabled = el.scrollLeft <= 2;
      if (next) next.disabled = el.scrollLeft >= max - 2;
    }

    if (prev) prev.addEventListener('click', function () { el.scrollBy({ left: -step(), behavior: 'smooth' }); });
    if (next) next.addEventListener('click', function () { el.scrollBy({ left: step(), behavior: 'smooth' }); });
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      dragged = false;
      startX = e.clientX;
      startScroll = el.scrollLeft;
      el.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', function (e) {
      if (!el.classList.contains('is-dragging')) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 6) dragged = true;
      el.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!el.classList.contains('is-dragging')) return;
      el.classList.remove('is-dragging');
      setTimeout(function () { dragged = false; }, 40);
    });
    el.addEventListener('click', function (e) {
      if (dragged) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    window.addEventListener('keydown', function (e) {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'ArrowRight' && next && document.activeElement === document.body) {
        /* keyboard friendly horizontal browse */
      }
    });

    update();
    requestAnimationFrame(update);
    setTimeout(update, 500);
  }

  /* ---------------- Quote slider ---------------- */
  function initQuotes() {
    var slides = $$('.quote-slide');
    var dots = $$('.quote-dot');
    if (!slides.length) return;
    var index = 0;
    var timer = null;
    var indexLabel = $('[data-quote-index]');

    function show(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.classList.toggle('is-active', n === index); });
      dots.forEach(function (d, n) { d.classList.toggle('is-on', n === index); });
      if (indexLabel) indexLabel.textContent = String(index + 1).padStart(2, '0');
    }

    function play() {
      clearInterval(timer);
      timer = setInterval(function () { show(index + 1); }, 6800);
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(parseInt(dot.getAttribute('data-quote'), 10) || 0);
        play();
      });
    });

    var wrap = $('.quote-wrap');
    if (wrap) {
      wrap.addEventListener('mouseenter', function () { clearInterval(timer); });
      wrap.addEventListener('mouseleave', play);
    }
    play();
  }

  /* ---------------- Blueprint tilt ---------------- */
  function initTilt() {
    if (Acreon.reduced) return;
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(1100px) rotateY(' + (px * 7).toFixed(2) + 'deg) rotateX(' +
          (-py * 7).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'perspective(1100px) rotateY(0) rotateX(0)';
      });
    });
  }

  /* ---------------- Dot rail ---------------- */
  function initRail() {
    var rail = $('.dot-rail');
    if (!rail) return;
    var dots = $$('i', rail);
    window.addEventListener('scroll', function () {
      var rect = rail.getBoundingClientRect();
      var progress = 1 - (rect.top + rect.height / 2) / window.innerHeight;
      var active = Math.round(Math.max(0, Math.min(0.999, progress)) * (dots.length - 1));
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === active); });
    }, { passive: true });
  }

  /* ---------------- Favourites & newsletter ---------------- */
  function initMicro() {
    $$('.fav-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.toggle('is-on');
        Acreon.toast(btn.classList.contains('is-on') ? '已加入你的私人收藏' : '已从收藏中移除');
      });
    });

    $$('[data-news-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = $('input', f);
        if (!input || !input.value) return;
        Acreon.toast('订阅成功 —— 欢迎加入 Acreon');
        f.reset();
      });
    });
  }

  Acreon.onReady = function () {
    setTimeout(function () {
      $$('.hero .line-mask').forEach(function (m, i) {
        m.style.setProperty('--d', (0.08 + i * 0.1) + 's');
        m.classList.add('is-in');
      });
    }, 80);
    initTabs();
    initSelects();
    initSearchSubmit();
    initCarousel();
    initQuotes();
    initTilt();
    initRail();
    initMicro();
  };

  /* hero headline is revealed once the page is ready */
})();
