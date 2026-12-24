/* DJ Skizz theme: menu, discography filters, Shopify AJAX cart drawer. */
(function () {
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var T = window.theme || { routes: {}, strings: {} };
  var routes = T.routes;

  // mobile menu
  var mb = $('.menu-btn'), nav = $('#SiteNav');
  if (mb && nav) mb.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // discography filters
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]'); if (!b) return;
    var scope = b.closest('[data-filter-scope]'); if (!scope) return;
    var f = b.getAttribute('data-filter');
    $$('[data-filter]', scope).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    $$('.rel', scope).forEach(function (r) { r.hidden = !(f === 'all' || r.getAttribute('data-kind') === f); });
  });

  // money
  function money(cents) {
    try { return new Intl.NumberFormat(T.locale || 'en', { style: 'currency', currency: T.currency || 'USD' }).format(cents / 100); }
    catch (e) { return '$' + (cents / 100).toFixed(2); }
  }

  // cart drawer
  var drawer = $('[data-cart]');
  var lastFocus = null;
  function openCart() {
    if (!drawer) { window.location.href = routes.cart; return; }
    lastFocus = document.activeElement; drawer.hidden = false;
    var x = $('.x', drawer); if (x) x.focus();
  }
  function closeCart() { if (!drawer) return; drawer.hidden = true; if (lastFocus) lastFocus.focus(); }

  function render(cart) {
    $$('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
    var sub = $('[data-cart-subtotal]'); if (sub) sub.textContent = money(cart.total_price);
    var list = $('[data-cart-list]'); if (!list) return;
    list.innerHTML = '';
    cart.items.forEach(function (item) {
      var li = document.createElement('li');
      if (item.image) {
        var img = document.createElement('img');
        img.src = item.image.replace(/(\.[a-z]+)(\?|$)/i, '_120x$1$2'); img.alt = ''; img.width = 56; img.height = 56;
        li.appendChild(img);
      }
      var nm = document.createElement('span'); nm.className = 'nm';
      var a = document.createElement('a'); a.href = item.url; a.textContent = item.product_title; nm.appendChild(a);
      if (item.variant_title) { nm.appendChild(document.createElement('br')); var v = document.createElement('span'); v.className = 'muted small'; v.textContent = item.variant_title; nm.appendChild(v); }
      var pr = document.createElement('span'); pr.className = 'pr'; pr.textContent = (item.quantity > 1 ? item.quantity + ' × ' : '') + money(item.final_line_price);
      var rm = document.createElement('button'); rm.type = 'button'; rm.textContent = T.strings.remove || 'Remove';
      rm.addEventListener('click', function () { change(item.key, 0); });
      li.appendChild(nm); li.appendChild(pr); li.appendChild(rm); list.appendChild(li);
    });
    var empty = $('[data-cart-empty]'); if (empty) empty.hidden = cart.items.length > 0;
    var co = $('[data-checkout]'); if (co) co.hidden = cart.items.length === 0;
  }
  function getCart() { return fetch(routes.cart + '.js', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }); }
  function refresh() { return getCart().then(render).catch(function () {}); }
  function change(key, qty) {
    return fetch(routes.cartChange + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: qty }) })
      .then(function (r) { return r.json(); }).then(render);
  }
  function add(variantId, btn, msgEl) {
    if (btn) btn.disabled = true;
    return fetch(routes.cartAdd + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: [{ id: Number(variantId), quantity: 1 }] }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function () { return refresh(); })
      .then(function () { if (msgEl) msgEl.textContent = ''; openCart(); })
      .catch(function (err) { var m = (err && (err.description || err.message)) || T.strings.error; if (msgEl) msgEl.textContent = m; else alert(m); })
      .finally(function () { if (btn) btn.disabled = false; });
  }

  document.addEventListener('click', function (e) {
    var addBtn = e.target.closest('[data-add]');
    if (addBtn) { e.preventDefault(); add(addBtn.getAttribute('data-add'), addBtn); return; }
    if (e.target.closest('[data-cart-open]')) { e.preventDefault(); refresh(); openCart(); return; }
    if (e.target.closest('[data-cart-close]')) { closeCart(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer && !drawer.hidden) closeCart(); });

  // product form: add without leaving the page
  $$('[data-product-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = (form.querySelector('input[name="id"]:checked') || form.querySelector('[name="id"]')).value;
      add(id, form.querySelector('[type="submit"]'), form.querySelector('[data-form-msg]'));
    });
  });

  // release page: the chosen format decides the button (add to cart, or buy on Bandcamp)
  $$('[data-formats]').forEach(function (fs) {
    var box = fs.parentNode, cart = $('[data-buy-cart]', box), dig = $('[data-buy-digital]', box), note = $('[data-buy-note]', box);
    function sync() {
      var c = $('input:checked', fs), digital = !!c && c.getAttribute('data-kind') === 'digital';
      if (cart) { cart.hidden = !c || digital; if (c && !digital) cart.setAttribute('data-add', c.value); }
      if (dig) dig.hidden = !digital;
      if (note) note.hidden = !digital;
    }
    fs.addEventListener('change', sync); sync();
  });

  // digital shop: chips filter the grid (?c=kits opens on drum kits)
  var ds = $('[data-dshop]'), dg = $('[data-dshop-grid]');
  if (ds && dg) {
    var setC = function (c) {
      var btn = ds.querySelector('[data-cat="' + c + '"]') || ds.querySelector('[data-cat="all"]');
      c = btn.getAttribute('data-cat');
      $$('[data-cat]', ds).forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      $$('[data-cats]', dg).forEach(function (x) { x.hidden = !(c === 'all' || x.getAttribute('data-cats') === c); });
    };
    ds.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) setC(b.getAttribute('data-cat')); });
    var qc = new URLSearchParams(window.location.search).get('c'); if (qc) setC(qc);
  }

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

  refresh();
})();
