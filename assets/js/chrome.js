/* ==========================================================================
   ACREON — 公共结构（页头、超级菜单、全屏菜单、页脚）
   在解析阶段同步注入，保证各页面结构一致。
   ========================================================================== */
(function () {
  'use strict';

  if (document.querySelector('.site-header')) return; // 页面已内联结构

  var page = document.body.getAttribute('data-page') || '';
  var active = function (key) { return page === key ? ' is-active' : ''; };
  var dark = document.body.getAttribute('data-header') === 'dark';

  var arrowNE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  var header = '\n' +
  '<header class="site-header' + (dark ? ' site-header--on-dark' : '') + '">' +
    '<div class="header-inner">' +
      '<nav class="nav-left" aria-label="主导航">' +
        '<a class="nav-link' + active('home') + '" href="index.html">首页</a>' +
        '<a class="nav-link' + active('about') + '" href="about.html">关于</a>' +
        '<a class="nav-link" href="#pages" data-mega-trigger aria-expanded="false">页面 ' +
          '<svg class="nav-link__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg>' +
        '</a>' +
        '<a class="nav-link' + active('listings') + '" href="listings.html">房源</a>' +
      '</nav>' +
      '<a class="brand" href="index.html" aria-label="Acreon 首页">Acreon<span class="brand__dot"></span></a>' +
      '<div class="nav-right">' +
        '<a class="nav-pill" href="listings.html">房源 ' + arrowNE + '</a>' +
        '<button class="menu-btn" aria-label="打开菜单" aria-expanded="false"><span></span><span></span></button>' +
      '</div>' +
    '</div>' +
  '</header>';

  var megaLinks = function (items) {
    return items.map(function (item) {
      return '<a class="mega__link" href="' + item[1] + '" data-preview="' + item[2] + '" data-caption="' + item[3] + '">' +
        '<span>' + item[0] + '</span>' + arrowNE + '</a>';
    }).join('');
  };

  var mega = '\n' +
  '<div class="mega" id="pages" aria-hidden="true"><div class="wrap"><div class="mega__grid">' +
    '<div><p class="mega__col-title">探索</p>' + megaLinks([
      ['首页', 'index.html', 'p1', '纽约私人宅邸'],
      ['关于我们', 'about.html', 'p2', 'Acreon 工作室'],
      ['全部房源', 'listings.html', 'p3', '黑曜石宅邸，马里布'],
      ['志', 'journal.html', 'p4', '志 · 第十四期'],
      ['联系我们', 'contact.html', 'p5', '来工作室坐坐']
    ]) + '</div>' +
    '<div><p class="mega__col-title">房源</p>' + megaLinks([
      ['在售 <i>24</i>', 'listings.html?status=For+Sale', 'p3', '在售 — 24 套宅邸'],
      ['出租 <i>11</i>', 'listings.html?status=For+Rent', 'p6', '出租 — 长租宅邸'],
      ['顶层公寓', 'listings.html?type=Penthouse', 'p7', '曼哈顿天际顶层公寓'],
      ['别墅与庄园', 'listings.html?type=Villa', 'p1', '静谧别墅，比佛利山'],
      ['新开发项目', 'listings.html?type=New+Development', 'p8', '2026 年新开发项目']
    ]) + '</div>' +
    '<div><p class="mega__col-title">资源</p>' + megaLinks([
      ['购房指南', 'journal.html', 'p4', '建筑专题'],
      ['委托出售', 'journal.html', 'p5', '走进工作室'],
      ['私人顾问', 'contact.html', 'p6', '与顾问交谈'],
      ['预约看房', 'contact.html', 'p2', '到访纽约工作室']
    ]) + '</div>' +
    '<figure class="mega__preview">' +
      '<img data-key="p1" class="is-active" src="assets/images/property-1.jpg" alt="静谧别墅">' +
      '<img data-key="p2" src="assets/images/studio.jpg" alt="Acreon 工作室">' +
      '<img data-key="p3" src="assets/images/property-3.jpg" alt="玻璃之屋">' +
      '<img data-key="p4" src="assets/images/item-skylight.jpg" alt="建筑天窗">' +
      '<img data-key="p5" src="assets/images/team-1.jpg" alt="Acreon 顾问">' +
      '<img data-key="p6" src="assets/images/item-balcony.jpg" alt="公寓露台">' +
      '<img data-key="p7" src="assets/images/property-4.jpg" alt="顶层公寓室内">' +
      '<img data-key="p8" src="assets/images/item-building.jpg" alt="新开发项目">' +
      '<figcaption>纽约私人宅邸</figcaption>' +
    '</figure>' +
  '</div></div></div>';

  var menuItems = [
    ['首页', 'index.html', '01'],
    ['关于', 'about.html', '02'],
    ['房源', 'listings.html', '03'],
    ['志', 'journal.html', '04'],
    ['联系', 'contact.html', '05']
  ];

  var menu = '\n' +
  '<div class="menu" aria-hidden="true"><div class="menu__grid">' +
    '<nav class="menu__list" aria-label="菜单">' +
      menuItems.map(function (m) {
        return '<div class="menu__item"><a class="menu__link" href="' + m[1] + '">' +
          '<span class="menu__link-word">' + m[0] + '</span><small>' + m[2] + '</small></a></div>';
      }).join('') +
    '</nav>' +
    '<div class="menu__side">' +
      '<h4>到访</h4><div class="menu__contacts">' +
        '<p>纽约格林威治街 412 号<br>NY 10013</p>' +
        '<a href="tel:+12125550142">+1 212 555 0142</a>' +
        '<a href="mailto:studio@acreon.com">studio@acreon.com</a>' +
      '</div>' +
      '<h4>关注</h4><div class="menu__socials">' +
        '<a href="#">Instagram</a><a href="#">Pinterest</a><a href="#">LinkedIn</a><a href="#">ArchDaily</a>' +
      '</div>' +
    '</div>' +
  '</div>' +
  '<div class="menu__foot"><span>私人地产 · 始于 1996</span>' +
  '<span>纽约 — 马里布 — 阿斯彭 — 棕榈泉</span></div></div>';

  var footer = '\n' +
  '<footer class="site-footer"><div class="wrap">' +
    '<div class="footer-top">' +
      '<div class="footer-brand">' +
        '<a class="footer-brand__logo" href="index.html">Acreon<span class="brand__dot"></span></a>' +
        '<p>一家私人地产机构，代理建筑宅邸，也照顾那些懂得照料它们的人。</p>' +
      '</div>' +
      '<div class="footer-col"><h5>探索</h5><ul>' +
        '<li><a href="index.html">首页</a></li><li><a href="about.html">关于我们</a></li>' +
        '<li><a href="listings.html">房源</a></li><li><a href="journal.html">志</a></li>' +
        '<li><a href="contact.html">联系我们</a></li></ul></div>' +
      '<div class="footer-col"><h5>服务</h5><ul>' +
        '<li><a href="listings.html">购房</a></li><li><a href="listings.html">委托出售</a></li>' +
        '<li><a href="contact.html">私人顾问</a></li><li><a href="contact.html">软装工作室</a></li>' +
        '<li><a href="contact.html">媒体合作</a></li></ul></div>' +
      '<div class="footer-col footer-news"><h5>Acreon 月信</h5>' +
        '<p>每月一封邮件：新房源、非公开记录，以及关于建筑的文章。</p>' +
        '<form class="news-form" data-news-form><input type="email" required placeholder="你的邮箱地址" aria-label="邮箱地址">' +
        '<button type="submit" aria-label="订阅">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' +
        '</button></form>' +
        '<p class="news-note">订阅即表示你同意我们的隐私政策。</p>' +
      '</div>' +
    '</div>' +
    '<div class="footer-wordmark" aria-hidden="true"><span>Acreon</span></div>' +
    '<div class="footer-bottom">' +
      '<span>© <span data-year>2026</span> Acreon 私人地产</span>' +
      '<div class="footer-bottom__links"><a href="#">隐私政策</a><a href="#">使用条款</a><a href="#">无障碍</a></div>' +
      '<a class="to-top" href="#top">回到顶部 ' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 19V5M6 11l6-6 6 6"/></svg></a>' +
    '</div>' +
  '</div></footer>';

  document.body.id = document.body.id || 'top';
  document.body.insertAdjacentHTML('afterbegin', header + mega + menu);
  document.body.insertAdjacentHTML('beforeend', footer);
})();
