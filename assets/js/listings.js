/* ==========================================================================
   ACREON — listings page
   ========================================================================== */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var DATA = [
    { name: '黑曜石宅邸', loc: '加州马里布', type: 'Villa', status: 'For Sale', price: 14500000, priceLabel: '1450 万美元', beds: 5, baths: 6, area: '6,200', img: 'property-1', alt: 'item-pool', tags: ['新上', '海滨'], featured: 9 },
    { name: '静谧别墅', loc: '加州比佛利山', type: 'Villa', status: 'For Sale', price: 9800000, priceLabel: '980 万美元', beds: 4, baths: 5, area: '5,100', img: 'property-2', alt: 'item-skylight', tags: ['山景'], featured: 8 },
    { name: '玻璃之屋', loc: '科罗拉多州阿斯彭', type: 'Estate', status: 'For Rent', price: 28000, priceLabel: '2.8 万美元/月', beds: 6, baths: 7, area: '7,400', img: 'property-3', alt: 'item-cabinetry', tags: ['精选'], featured: 10 },
    { name: '天际顶层公寓', loc: '纽约翠贝卡', type: 'Penthouse', status: 'For Sale', price: 21200000, priceLabel: '2120 万美元', beds: 3, baths: 4, area: '4,300', img: 'property-4', alt: 'item-bathroom', tags: ['新上', '整层'], featured: 9 },
    { name: '玻璃亭宅邸', loc: '加州棕榈泉', type: 'New Development', status: 'For Sale', price: 6400000, priceLabel: '640 万美元', beds: 4, baths: 4, area: '3,800', img: 'item-building', alt: 'item-balcony', tags: ['新开发'], featured: 7 },
    { name: '阳光之家', loc: '加州棕榈泉', type: 'Villa', status: 'For Sale', price: 4950000, priceLabel: '495 万美元', beds: 4, baths: 4, area: '3,600', img: 'cta-terrace', alt: 'item-spa', tags: ['沙漠现代'], featured: 6 },
    { name: '亚麻之屋', loc: '纽约汉普顿', type: 'Estate', status: 'For Sale', price: 18750000, priceLabel: '1875 万美元', beds: 6, baths: 7, area: '8,200', img: 'interior-bedroom', alt: 'item-sauna', tags: ['临海沙丘'], featured: 8 },
    { name: '工坊阁楼', loc: '纽约苏荷', type: 'New Development', status: 'For Rent', price: 12400, priceLabel: '1.24 万美元/月', beds: 2, baths: 2, area: '2,100', img: 'item-skylight', alt: 'studio', tags: ['可商住'], featured: 5 },
    { name: '露台住宅', loc: '意大利科莫湖', type: 'Estate', status: 'For Sale', price: 11300000, priceLabel: '1130 万美元', beds: 5, baths: 5, area: '6,100', img: 'item-balcony', alt: 'cta-terrace', tags: ['湖景'], featured: 7 },
    { name: '四号庭院', loc: '纽约翠贝卡', type: 'Penthouse', status: 'For Sale', price: 16800000, priceLabel: '1680 万美元', beds: 4, baths: 5, area: '5,200', img: 'item-bathroom', alt: 'property-2', tags: ['历史保护'], featured: 8 },
    { name: '水疗之屋', loc: '加州马里布', type: 'Villa', status: 'For Rent', price: 34000, priceLabel: '3.4 万美元/月', beds: 5, baths: 6, area: '5,900', img: 'item-spa', alt: 'item-pool', tags: ['养生'], featured: 6 },
    { name: '雪松亭', loc: '科罗拉多州阿斯彭', type: 'Estate', status: 'For Sale', price: 8900000, priceLabel: '890 万美元', beds: 5, baths: 5, area: '5,400', img: 'item-sauna', alt: 'interior-bedroom', tags: ['滑雪入户'], featured: 6 }
  ];

  var state = { filter: 'all', sort: 'featured', visible: 6, query: {} };
  var results = $('[data-results]');
  if (!results) return;

  function icon(kind) {
    var icons = {
      bed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5M3 18h18M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/></svg>',
      bath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0"/></svg>',
      pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
      heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.35-7-9a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 4.65-7 9-7 9z"/></svg>',
      arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 17 17 7M8 7h9v9"/></svg>'
    };
    return icons[kind];
  }

  function card(p, index) {
    var statusLabel = p.status === 'For Rent' ? '出租' : '在售';
    return '<article class="prop-card" style="animation-delay:' + (index % 6) * 60 + 'ms" data-cursor="view" data-cursor-text="查看">' +
      '<div class="prop-card__media">' +
        '<a href="property.html" aria-label="' + p.name + '">' +
          '<img class="img-main" src="assets/images/' + p.img + '.jpg" alt="' + p.name + '，' + p.loc + '" loading="lazy">' +
          '<img class="img-alt" src="assets/images/' + p.alt + '.jpg" alt="" aria-hidden="true" loading="lazy">' +
        '</a>' +
        '<div class="prop-card__tags"><span class="tag ' + (p.status === 'For Rent' ? 'tag--dark' : 'tag--accent') + '">' + statusLabel + '</span>' +
          (p.tags[0] ? '<span class="tag">' + p.tags[0] + '</span>' : '') + '</div>' +
        '<button class="fav-btn" aria-label="收藏' + p.name + '">' + icon('heart') + '</button>' +
        '<span class="prop-card__view">查看' + icon('arrow') + '</span>' +
      '</div>' +
      '<div class="prop-card__body">' +
        '<a href="property.html"><h3 class="prop-card__title">' + p.name + '</h3></a>' +
        '<span class="prop-card__loc">' + icon('pin') + p.loc + '</span>' +
        '<div class="prop-card__meta">' +
          '<span>' + icon('bed') + p.beds + ' 卧</span>' +
          '<span>' + icon('bath') + p.baths + ' 卫</span>' +
          '<span class="prop-card__price">' + p.priceLabel + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function matches(p) {
    var f = state.filter;
    if (f !== 'all') {
      var parts = f.split(':');
      if (parts[0] === 'type' && p.type !== parts[1]) return false;
      if (parts[0] === 'status' && p.status !== parts[1]) return false;
    }
    if (state.query.type && state.query.type !== 'Any type' && p.type !== state.query.type) return false;
    if (state.query.status && p.status !== state.query.status) return false;
    if (state.query.location && state.query.location !== 'Any location' && p.loc.indexOf(state.query.location) === -1) return false;
    if (state.query.beds && p.beds < parseInt(state.query.beds, 10)) return false;
    if (state.query.price) {
      var range = state.query.price.split('-');
      if (p.price < parseFloat(range[0]) || p.price > parseFloat(range[1])) return false;
    }
    return true;
  }

  function sortList(list) {
    var copy = list.slice();
    if (state.sort === 'price-desc') copy.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'price-asc') copy.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'beds-desc') copy.sort(function (a, b) { return b.beds - a.beds; });
    if (state.sort === 'featured') copy.sort(function (a, b) { return b.featured - a.featured; });
    return copy;
  }

  function render() {
    var list = sortList(DATA.filter(matches));
    var shown = list.slice(0, state.visible);

    results.innerHTML = shown.map(card).join('');

    var num = $('[data-count-num]');
    var total = $('[data-total]');
    if (num) num.textContent = shown.length;
    if (total) total.textContent = list.length;

    var empty = $('[data-empty]');
    if (empty) empty.classList.toggle('is-on', list.length === 0);

    var more = $('[data-load-more]');
    if (more) more.style.display = list.length > state.visible ? '' : 'none';

    bindFavs();
  }

  function bindFavs() {
    $$('.fav-btn', results).forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.toggle('is-on');
        Acreon.toast(btn.classList.contains('is-on') ? '已加入你的私人收藏' : '已从收藏中移除');
      });
    });
  }

  /* filters */
  $$('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      chip.classList.add('is-active');
      state.filter = chip.getAttribute('data-filter');
      state.visible = 6;
      render();
    });
  });

  /* sort */
  var sortWrap = $('[data-sort]');
  if (sortWrap) {
    var sortBtn = $('button', sortWrap);
    var sortLabel = $('[data-sort-label]');
    sortBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !sortWrap.classList.contains('is-open');
      sortWrap.classList.toggle('is-open', open);
      sortBtn.setAttribute('aria-expanded', String(open));
    });
    $$('[data-sort-value]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.sort = btn.getAttribute('data-sort-value');
        sortLabel.textContent = btn.textContent;
        $$('[data-sort-value]').forEach(function (b) { b.classList.remove('is-on'); });
        btn.classList.add('is-on');
        sortWrap.classList.remove('is-open');
        sortBtn.setAttribute('aria-expanded', 'false');
        render();
      });
    });
    document.addEventListener('click', function () {
      sortWrap.classList.remove('is-open');
      sortBtn.setAttribute('aria-expanded', 'false');
    });
  }

  /* load more */
  var more = $('[data-load-more]');
  if (more) more.addEventListener('click', function () { state.visible += 6; render(); });

  /* read query string */
  var params = new URLSearchParams(location.search);
  state.query = {
    type: params.get('type') || '',
    status: params.get('status') || '',
    location: params.get('location') || '',
    beds: params.get('beds') || '',
    price: params.get('price') || ''
  };
  if (params.get('intent') === 'buy') state.query.status = 'For Sale';
  if (params.get('intent') === 'rent') state.query.status = 'For Rent';

  var presetChip = null;
  if (state.query.status) presetChip = $('.chip[data-filter="status:' + state.query.status + '"]');
  if (!presetChip && state.query.type) presetChip = $('.chip[data-filter="type:' + state.query.type + '"]');
  if (presetChip) {
    $$('.chip').forEach(function (c) { c.classList.remove('is-active'); });
    presetChip.classList.add('is-active');
    state.filter = presetChip.getAttribute('data-filter');
  }

  var clearBtn = document.createElement('button');
  clearBtn.className = 'chip';
  clearBtn.textContent = '清除筛选';
  clearBtn.style.display = 'none';
  var chipsWrap = $('.chips');
  if (chipsWrap) chipsWrap.appendChild(clearBtn);
  var hasFilters = ['type', 'status', 'location', 'beds', 'price', 'intent'].some(function (key) {
    return params.get(key);
  });
  if (hasFilters) {
    clearBtn.style.display = '';
    clearBtn.addEventListener('click', function () {
      state.query = {};
      state.filter = 'all';
      $$('.chip').forEach(function (c) { c.classList.remove('is-active'); });
      var all = $('.chip[data-filter="all"]');
      if (all) all.classList.add('is-active');
      history.replaceState({}, '', 'listings.html');
      render();
    });
  }

  render();
  Acreon.onReady = function () { Acreon.refreshReveal(); };
})();
