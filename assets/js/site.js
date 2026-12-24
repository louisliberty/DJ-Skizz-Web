/* DJ Skizz · small site behaviours: menu, filters, cart, tracklist.
   The cart is a front-end preview only; checkout hands off to the Shopify store. */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // year
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // mobile menu
  var mb = $('.menu-btn'), nav = $('#nav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // discography filters
  $$('.chips').forEach(function (group) {
    var grid = group.closest('section').querySelector('[data-disco]');
    if (!grid) return;
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[data-filter]'); if (!b) return;
      var f = b.getAttribute('data-filter');
      $$('[data-filter]', group).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.rel', grid).forEach(function (r) { r.hidden = !(f === 'all' || r.getAttribute('data-kind') === f); });
    });
  });

  // shop categories (store page): chips filter the grid; ?c=music etc. from the menu
  var shop = $('[data-shop]'), shopGrid = $('[data-shop-grid]'), shopTitle = $('[data-shop-title]');
  if (shop && shopGrid) {
    var setCat = function (cat, push) {
      var btn = shop.querySelector('[data-cat="' + cat + '"]') || shop.querySelector('[data-cat="all"]');
      cat = btn.getAttribute('data-cat');
      $$('[data-cat]', shop).forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      $$('.pc', shopGrid).forEach(function (c) {
        c.hidden = !(cat === 'all' || (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') > -1);
      });
      if (shopTitle) shopTitle.textContent = cat === 'all' ? 'Everything' : btn.textContent;
      if (push && window.history.replaceState) {
        var u = new URL(window.location.href);
        if (cat === 'all') u.searchParams.delete('c'); else u.searchParams.set('c', cat);
        window.history.replaceState(null, '', u.toString());
      }
    };
    // hide a category chip while it has no products (same as the Shopify theme)
    $$('[data-cat]', shop).forEach(function (x) {
      var c = x.getAttribute('data-cat');
      if (c !== 'all' && !$$('.pc', shopGrid).some(function (p) { return (' ' + p.getAttribute('data-cats') + ' ').indexOf(' ' + c + ' ') > -1; })) x.hidden = true;
    });
    shop.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) setCat(b.getAttribute('data-cat'), true); });
    var q = new URLSearchParams(window.location.search).get('c');
    if (q) setCat(q, false);
  }

  // contact form (preview only): check required fields, then show the sent state
  var pf = $('[data-preview-form]');
  if (pf) pf.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('[required]', pf).filter(function (x) { return !x.value.trim() || (x.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x.value)); });
    $$('[required]', pf).forEach(function (x) { x.removeAttribute('aria-invalid'); });
    if (bad.length) { bad.forEach(function (x) { x.setAttribute('aria-invalid', 'true'); }); bad[0].focus(); return; }
    pf.hidden = true; var ok = pf.parentNode.querySelector('.cform-ok'); ok.hidden = false; ok.focus();
  });

  // cart (stored per browser)
  var KEY = 'djskizz-cart';
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
  var cart = load();
  var drawer = $('[data-cart]');
  function render() {
    var n = cart.reduce(function (a, i) { return a + i.qty; }, 0);
    $$('[data-cart-count]').forEach(function (el) { el.textContent = n; });
    var list = $('[data-cart-list]'); if (!list) return;
    list.innerHTML = '';
    cart.forEach(function (i, idx) {
      var li = document.createElement('li');
      var img = document.createElement('img'); img.src = i.img; img.alt = '';
      var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = i.name + (i.qty > 1 ? ' × ' + i.qty : '');
      var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = 'Remove';
      rm.addEventListener('click', function () { cart.splice(idx, 1); save(cart); render(); });
      li.appendChild(img); li.appendChild(nm); li.appendChild(rm); list.appendChild(li);
    });
    $('[data-cart-empty]').hidden = cart.length > 0;
  }
  function add(item) {
    var ex = cart.find(function (i) { return i.id === item.id; });
    if (ex) ex.qty += 1; else cart.push(Object.assign({ qty: 1 }, item));
    save(cart); render(); openCart();
  }
  var lastFocus = null;
  function openCart() { if (!drawer) return; lastFocus = document.activeElement; drawer.hidden = false; var x = $('.x', drawer); if (x) x.focus(); }
  function closeCart() { if (!drawer) return; drawer.hidden = true; if (lastFocus) lastFocus.focus(); }
  $$('[data-cart-open]').forEach(function (b) { b.addEventListener('click', openCart); });
  $$('[data-cart-close]').forEach(function (b) { b.addEventListener('click', closeCart); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && !drawer.hidden) closeCart(); });
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () {
      add({ id: b.getAttribute('data-id'), name: b.getAttribute('data-name'), img: b.getAttribute('data-img') });
    });
  });
  $$('[data-add-variant]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = $('input[name=fmt]:checked'); if (!r) return;
      add({ id: r.getAttribute('data-id'), name: r.getAttribute('data-name'), img: b.getAttribute('data-img') });
    });
  });
  $$('[data-add-fmt]').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = $('input[name=fmt]:checked');
      add({ id: 'rose-gold-' + r.value, name: r.getAttribute('data-name'), img: b.getAttribute('data-img') });
    });
  });
  render();

  // tracklist play state (wire real audio previews here)
  var np = $('[data-np]');
  $$('.trk').forEach(function (t) {
    t.addEventListener('click', function () {
      var on = t.getAttribute('aria-pressed') !== 'true';
      $$('.trk').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (np) { np.hidden = !on; $('[data-np-name]').textContent = t.getAttribute('data-track') + ' · CRIMEAPPLE & DJ Skizz'; }
    });
  });
  var npb = $('[data-np-buy]');
  if (npb) npb.addEventListener('click', function () { var b = $('[data-add-fmt]'); if (b) b.click(); });

  // release page: the chosen format decides the button (add to cart, or buy on Bandcamp)
  $$('[data-formats]').forEach(function (fs) {
    var box = fs.parentNode, cartBtn = $('[data-buy-cart]', box), dig = $('[data-buy-digital]', box), note = $('[data-buy-note]', box);
    function sync() {
      var c = $('input:checked', fs), digital = !!c && c.getAttribute('data-kind') === 'digital';
      if (cartBtn) cartBtn.hidden = !c || digital;
      if (dig) dig.hidden = !digital;
      if (note) note.hidden = !digital;
    }
    if (cartBtn) cartBtn.addEventListener('click', function () {
      var c = $('input:checked', fs); if (!c || c.getAttribute('data-kind') !== 'physical') return;
      add({ id: c.getAttribute('data-id'), name: c.getAttribute('data-name'), img: c.getAttribute('data-img') });
    });
    fs.addEventListener('change', sync); sync();
  });

  // shop switch (Physical / Digital): open the other page with the switch at the same spot on screen
  var MODE_KEY = 'djskizz-mode-y';
  $$('.mode a').forEach(function (a) {
    a.addEventListener('click', function () {
      try { sessionStorage.setItem(MODE_KEY, String(Math.round(a.closest('.mode').getBoundingClientRect().top))); } catch (e) {}
    });
  });
  var modeNav = $('.mode');
  if (modeNav) {
    var modeY = null;
    try { modeY = sessionStorage.getItem(MODE_KEY); sessionStorage.removeItem(MODE_KEY); } catch (e) {}
    if (modeY !== null) {
      if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
      var placeMode = function () { window.scrollTo(0, Math.max(0, modeNav.getBoundingClientRect().top + window.pageYOffset - Number(modeY))); };
      var modeMoved = false, stopMode = function () { modeMoved = true; };
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stopMode, { once: true, passive: true }); });
      var replaceMode = function () { if (!modeMoved) placeMode(); };
      placeMode();
      // web fonts and images can shift the page after the first jump: settle again unless the visitor has scrolled
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(replaceMode);
      window.addEventListener('load', replaceMode);
    }
  }

  // product page gallery: thumbnails swap the main image
  $$('[data-gallery]').forEach(function (g) {
    var main = g.parentNode.querySelector('[data-gallery-main]');
    if (!main) return;
    g.addEventListener('click', function (e) {
      var b = e.target.closest('.rg-th'); if (!b) return;
      main.src = b.getAttribute('data-src');
      if (b.getAttribute('data-srcset')) main.srcset = b.getAttribute('data-srcset'); else main.removeAttribute('srcset');
      main.alt = b.getAttribute('data-alt') || '';
      if (main.parentNode.classList.contains('rg-main')) main.parentNode.classList.toggle('cov', b.classList.contains('cov'));
      $$('.rg-th', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  });

  // videos: YouTube thumbnails (fall back to the standard size if there's no HD one)
  var hq = function (img) {
    if (img.dataset.ytThumb === 'hq') return;
    img.dataset.ytThumb = 'hq';
    img.src = img.src.replace('maxresdefault', 'hqdefault');
  };
  $$('img[data-yt-thumb]').forEach(function (img) {
    var check = function () { if (img.naturalWidth && img.naturalWidth <= 120) hq(img); };
    if (img.complete) check();
    img.addEventListener('load', check);
    img.addEventListener('error', function () { hq(img); });
  });
  // videos: open in a large pop-up player (privacy-enhanced YouTube embed)
  var S = (window.theme && window.theme.strings) || {};
  var vm = null, vmFrom = null;
  var closeVideo = function () {
    if (!vm) return;
    vm.parentNode.removeChild(vm);
    vm = null;
    document.documentElement.classList.remove('vm-open');
    if (vmFrom) vmFrom.focus();
  };
  var openVideo = function (a) {
    var id = a.getAttribute('data-yt');
    var card = a.closest('.vid');
    var tEl = card && (card.querySelector('.feat-h') || card.querySelector('.rel-t'));
    var sEl = card && card.querySelector('.rel-a');
    var title = tEl ? tEl.textContent : (a.getAttribute('aria-label') || '');
    vmFrom = a;
    vm = document.createElement('div');
    vm.className = 'vmodal';
    vm.setAttribute('role', 'dialog');
    vm.setAttribute('aria-modal', 'true');
    vm.setAttribute('aria-label', title);
    vm.tabIndex = -1;
    vm.innerHTML =
      '<div class="vmodal-in">' +
        '<button type="button" class="vmodal-x"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="vmodal-v"></div>' +
        '<div class="vmodal-cap"><div><p class="rel-t"></p><p class="rel-a"></p></div>' +
        '<a class="m vmodal-yt" target="_blank" rel="noopener"></a></div>' +
      '</div>';
    var x = vm.querySelector('.vmodal-x');
    x.setAttribute('aria-label', S.closeVideo || 'Close video');
    vm.querySelector('.rel-t').textContent = title;
    vm.querySelector('.rel-a').textContent = sEl ? sEl.textContent : '';
    var yt = vm.querySelector('.vmodal-yt');
    yt.href = 'https://www.youtube.com/watch?v=' + encodeURIComponent(id);
    yt.textContent = (S.watchOnYoutube || 'Watch on YouTube') + ' \u2197';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
    f.title = title;
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    vm.querySelector('.vmodal-v').appendChild(f);
    vm.addEventListener('click', function (e) { if (e.target === vm || e.target.closest('.vmodal-x')) closeVideo(); });
    vm.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeVideo(); return; }
      if (e.key !== 'Tab') return;
      var first = x, last = yt;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.body.appendChild(vm);
    document.documentElement.classList.add('vm-open');
    x.focus();
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.vid-i[data-yt]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    openVideo(a);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && vm) closeVideo(); });
  // A click in the YouTube player moves keyboard focus into it, and then Esc never
  // reaches the page. Take focus back right away (clicks in the player still work).
  window.addEventListener('blur', function () {
    setTimeout(function () {
      if (vm && !document.fullscreenElement && document.activeElement && document.activeElement.tagName === 'IFRAME') {
        vm.focus({ preventScroll: true });
      }
    }, 0);
  });
})();
