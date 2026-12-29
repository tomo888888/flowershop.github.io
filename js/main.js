// スクロールすると、画面の上にメニューの細い帯を固定して出す。
// ヘッダーのメニュー（.site-nav）のリンクをそのまま写して作るので、ページごとの手直しは要らない。
(function () {
  var nav = document.querySelector('.site-nav');
  if (!nav) return;

  var bar = document.createElement('div');
  bar.className = 'sticky-nav';
  var title = document.createElement('span');
  title.className = 'sticky-nav-title';
  title.textContent = 'Flower Garden';
  var links = nav.cloneNode(true);
  links.className = 'sticky-nav-links';
  links.setAttribute('aria-label', 'メニュー（固定）');
  bar.appendChild(title);
  bar.appendChild(links);
  document.body.appendChild(bar);

  var shown = false;
  function update() {
    var past = window.scrollY > 180;
    if (past !== shown) {
      shown = past;
      bar.classList.toggle('is-shown', past);
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();
// スクロールして画面に入ったときに、要素をふわっと表示する。
// 各ページの <head> にある小さなスクリプトが <html> に "js" クラスを付け、
// css 側で「js クラスがあるときだけ、対象の要素を最初に隠す」ようにしている。
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    root.classList.remove('js'); // 動かせない環境では、最初から全部表示する
    return;
  }

  var targets = document.querySelectorAll(
    '.news-section, .product-intro, .product-card, ' +
    '.order-section h1, .lesson-section h1, .access-section h1, .product-section h1, ' +
    '.product-section h2, .site-form, ' +
    '.access-info, .access-shop-image, .access-map'
  );
  var vh = window.innerHeight;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el, i) {
    if (el.getBoundingClientRect().top < vh * 0.9) {
      // 最初から画面内にあるものは、動かさずにそのまま表示する
      el.classList.add('no-anim', 'is-visible');
      return;
    }
    // 横に並ぶ要素は少しずつ遅らせて表示する
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
    io.observe(el);
  });
})();
