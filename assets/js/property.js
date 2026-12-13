/* ==========================================================================
   ACREON — property detail
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* gallery */
  var gallery = $('[data-gallery]');
  if (gallery) {
    var mainImgs = $$('.gallery__main img', gallery);
    var thumbs = $$('.gallery__thumb', gallery);
    var counter = $('[data-gallery-index]');

    function show(i) {
      mainImgs.forEach(function (img) { img.classList.toggle('is-active', Number(img.getAttribute('data-index')) === i); });
      thumbs.forEach(function (t) { t.classList.toggle('is-active', Number(t.getAttribute('data-thumb')) === i); });
      if (counter) counter.textContent = String(i + 1).padStart(2, '0');
    }

    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { show(Number(t.getAttribute('data-thumb'))); });
      t.addEventListener('mouseenter', function () { show(Number(t.getAttribute('data-thumb'))); });
    });

    var idx = 0;
    window.addEventListener('keydown', function (e) {
      if (e.target.matches('input, textarea')) return;
      if (e.key === 'ArrowRight') { idx = (idx + 1) % mainImgs.length; show(idx); }
      if (e.key === 'ArrowLeft') { idx = (idx - 1 + mainImgs.length) % mainImgs.length; show(idx); }
    });

    show(0);
  }

  /* subnav scroll spy */
  var links = $$('.subnav-link');
  var sections = links.map(function (l) { return document.querySelector(l.getAttribute('href')); });

  function spy() {
    var offset = 200;
    var current = 0;
    sections.forEach(function (sec, i) {
      if (!sec) return;
      if (sec.getBoundingClientRect().top <= offset) current = i;
    });
    links.forEach(function (l, i) { l.classList.toggle('is-active', i === current); });
  }
  window.addEventListener('scroll', spy, { passive: true });
  spy();

  /* inquiry */
  $$('[data-inquiry]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#inq-name');
      var email = $('#inq-email');
      if (name && !name.value.trim()) { name.focus(); Acreon.toast('请填写你的姓名'); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) { email.focus(); Acreon.toast('请填写有效的邮箱地址'); return; }
      Acreon.toast('看房请求已发送，我们会尽快与你联系');
      form.reset();
    });
  });

  Acreon.onReady = function () { Acreon.refreshReveal(); };
})();
