/* ==========================================================================
   ACREON — journal page
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var rows = $$('.article-row');
  var preview = $('[data-preview]');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---- floating preview ---- */
  if (preview && rows.length && finePointer && !Acreon.reduced) {
    var images = {};
    rows.forEach(function (row) {
      var key = row.getAttribute('data-img');
      if (!key || images[key]) return;
      var img = document.createElement('img');
      img.src = 'assets/images/' + key + '.jpg';
      img.alt = '';
      img.setAttribute('data-key', key);
      preview.appendChild(img);
      images[key] = img;
    });

    var mx = 0, my = 0, px = 0, py = 0, visible = false, current = null;

    function loop() {
      px += (mx - px) * 0.12;
      py += (my - py) * 0.12;
      preview.style.transform = 'translate3d(' + (px + 28) + 'px,' + (py - 200) + 'px,0) scale(' + (visible ? 1 : 0.92) + ')';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (!visible) { px = mx; py = my; }
    }, { passive: true });

    rows.forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var key = row.getAttribute('data-img');
        if (!images[key]) return;
        if (current) current.classList.remove('is-active');
        current = images[key];
        current.classList.add('is-active');
        visible = true;
        preview.classList.add('is-on');
      });
      row.addEventListener('mouseleave', function () {
        visible = false;
        preview.classList.remove('is-on');
      });
    });

    document.addEventListener('mouseleave', function () { preview.classList.remove('is-on'); });
  }

  /* ---- category filter ---- */
  $$('.chip[data-cat]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.chip[data-cat]').forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      var cat = chip.getAttribute('data-cat');
      rows.forEach(function (row) {
        var match = cat === 'all' || row.getAttribute('data-cat') === cat;
        row.style.display = match ? '' : 'none';
        if (match) {
          row.style.animation = 'none';
          void row.offsetWidth;
          row.style.animation = 'articleIn .6s cubic-bezier(.22,1,.36,1) both';
        }
      });
    });
  });
})();
