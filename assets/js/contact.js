/* ==========================================================================
   ACREON — contact page
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var form = $('[data-contact-form]');
  if (!form) return;

  /* keep floating labels floating for select fields once used */
  $$('.ff select').forEach(function (select) {
    select.addEventListener('change', function () {
      select.closest('.ff').classList.toggle('is-filled', !!select.value);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#c-name');
    var email = $('#c-email');
    var message = $('#c-message');

    if (name && !name.value.trim()) {
      name.focus();
      Acreon.toast('请告诉我们你的名字');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
      email.focus();
      Acreon.toast('请检查邮箱地址');
      return;
    }
    if (message && message.value.trim().length < 10) {
      message.focus();
      Acreon.toast('再多写一点，能帮我们更好地回复');
      return;
    }

    var btn = $('button[type="submit"]', form);
    if (btn) {
      btn.style.opacity = '.6';
      btn.style.pointerEvents = 'none';
      btn.firstChild.textContent = '发送中 ';
    }
    setTimeout(function () {
      Acreon.toast('感谢你的来信 —— 我们将在一个工作日内回复');
      form.reset();
      $$('.ff', form).forEach(function (ff) { if (!ff.querySelector('select')) ff.classList.remove('is-filled'); });
      if (btn) {
        btn.style.opacity = '';
        btn.style.pointerEvents = '';
        btn.firstChild.textContent = '发送信息 ';
      }
    }, 900);
  });

  Acreon.onReady = function () { Acreon.refreshReveal(); };
})();
