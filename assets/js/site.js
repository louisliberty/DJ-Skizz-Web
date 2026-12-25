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

  // shop categories (store pages): chips filter their grid; ?c=music etc. from the menu.
  // Each shop page holds a physical and a digital view, each with its own chips and grid.
  $$('[data-shop]').forEach(function (shop) {
    var panel = shop.closest('[data-panel]') || shop.parentNode, shopGrid = $('[data-shop-grid]', panel);
    if (!shopGrid) return;
    var setCat = function (cat, push) {
      var btn = shop.querySelector('[data-cat="' + cat + '"]');
      var any = $$('.pc', shopGrid).some(function (c) { return (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') > -1; });
      if (!btn && !any) { btn = shop.querySelector('[data-cat="all"]'); cat = 'all'; }
      $$('[data-cat]', shop).forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      $$('.pc', shopGrid).forEach(function (c) {
        c.hidden = !(cat === 'all' || (' ' + c.getAttribute('data-cats') + ' ').indexOf(' ' + cat + ' ') > -1);
      });
      if (push && window.history.replaceState) {
        var u = new URL(window.location.href);
        if (cat === 'all') u.searchParams.delete('c'); else u.searchParams.set('c', cat);
        window.history.replaceState(window.history.state, '', u.toString());
      }
    };
    // hide a category chip while it has no products (same as the Shopify theme)
    $$('[data-cat]', shop).forEach(function (x) {
      var c = x.getAttribute('data-cat');
      if (c !== 'all' && !$$('.pc', shopGrid).some(function (p) { return (' ' + p.getAttribute('data-cats') + ' ').indexOf(' ' + c + ' ') > -1; })) x.hidden = true;
    });
    shop.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (b) setCat(b.getAttribute('data-cat'), true); });
    var q = new URLSearchParams(window.location.search).get('c');
    if (q && !panel.hidden) setCat(q, false);
  });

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

  // release page: the chosen format decides the button (add to cart, or buy on Bandcamp)
  $$('[data-formats]').forEach(function (fs) {
    var box = fs.parentNode, cartBtn = $('[data-buy-cart]', box), dig = $('[data-buy-digital]', box), note = $('[data-buy-note]', box);
    function sync() {
      var c = $('input:checked', fs), digital = !!c && c.getAttribute('data-kind') === 'digital';
      if (cartBtn) cartBtn.hidden = !c || digital;
      if (dig) dig.hidden = !digital;
      if (note) note.hidden = !digital;
    }
    // a format with its own photo shows it in the gallery when picked
    var grid = fs.closest('.rg-grid'), galMain = grid && $('[data-gallery-main]', grid);
    fs.addEventListener('change', function () {
      var c = $('input:checked', fs), src = c && c.getAttribute('data-media');
      if (!src || !galMain) return;
      galMain.src = src; galMain.removeAttribute('srcset');
      if (galMain.parentNode.classList.contains('rg-main')) galMain.parentNode.classList.remove('cov');
      $$('.rg-th', grid).forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-src') === src ? 'true' : 'false'); });
    });
    if (cartBtn) cartBtn.addEventListener('click', function () {
      var c = $('input:checked', fs); if (!c || c.getAttribute('data-kind') !== 'physical') return;
      add({ id: c.getAttribute('data-id'), name: c.getAttribute('data-name'), img: c.getAttribute('data-img') });
    });
    fs.addEventListener('change', sync); sync();
  });

  // shop switch (Physical / Digital): both shop pages hold both views, so swap them in place
  // (no reload, no scroll jump) and update the address (?view=) so reloads and Back still work
  var modeNav = $('[data-mode-nav]');
  if (modeNav) {
    var panels = { physical: $('[data-panel="physical"]'), digital: $('[data-panel="digital"]') };
    var shopH = $('[data-shop-h]'), modeNote = $('.mode-note');
    var current = function () { var a = $('[aria-current="page"]', modeNav); return a ? a.getAttribute('data-mode') : 'physical'; };
    var showMode = function (m) {
      if (!panels[m]) return false;
      var was = current();
      if (shopH && was) shopH.setAttribute('data-h-' + was, shopH.textContent);
      Object.keys(panels).forEach(function (k) { if (panels[k]) panels[k].hidden = k !== m; });
      $$('[data-mode]', modeNav).forEach(function (a) {
        if (a.getAttribute('data-mode') === m) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
      if (shopH && shopH.getAttribute('data-h-' + m)) shopH.textContent = shopH.getAttribute('data-h-' + m);
      if (modeNote && modeNote.getAttribute('data-note-' + m)) modeNote.textContent = modeNote.getAttribute('data-note-' + m);
      return true;
    };
    var initialMode = current();
    var qView = new URLSearchParams(window.location.search).get('view');
    if (qView && qView !== initialMode) showMode(qView);
    if (window.history.replaceState) window.history.replaceState({ shopMode: current() }, '');
    modeNav.addEventListener('click', function (e) {
      var a = e.target.closest('[data-mode]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      var m = a.getAttribute('data-mode');
      if (!panels[m]) return;
      e.preventDefault();
      if (m === current()) return;
      showMode(m);
      // preview: links on these pages are relative, so stay on the same address and mark the view
      if (window.history.pushState) {
        var u = new URL(window.location.href);
        u.searchParams.delete('c');
        if (m === initialMode) u.searchParams.delete('view'); else u.searchParams.set('view', m);
        window.history.pushState({ shopMode: m }, '', u.toString());
      }
    });
    window.addEventListener('popstate', function (e) { if (e.state && e.state.shopMode) showMode(e.state.shopMode); });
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
  // shop sort (Newest = page order; price low/high reads data-price on each card)
  Array.prototype.forEach.call(document.querySelectorAll('[data-sort]'), function (sel) {
    var panel = sel.closest('[data-panel]') || document, grid = panel.querySelector('[data-shop-grid],[data-chips-grid]');
    if (!grid) return;
    Array.prototype.forEach.call(grid.children, function (c, i) { c.setAttribute('data-i', i); });
    var price = function (c) { var el = c.hasAttribute('data-price') ? c : c.querySelector('[data-price]'); return el ? parseFloat(el.getAttribute('data-price')) || 0 : 0; };
    sel.addEventListener('change', function () {
      var items = Array.prototype.slice.call(grid.children), v = sel.value;
      items.sort(function (a, b) {
        if (v === 'new') return a.getAttribute('data-i') - b.getAttribute('data-i');
        var d = price(a) - price(b); return (v === 'hi' ? -d : d) || a.getAttribute('data-i') - b.getAttribute('data-i');
      });
      items.forEach(function (c) { grid.appendChild(c); });
    });
  });
  // format view: with Vinyl or CDs on, every album card shows its cover as a record or CD
  // (vinyl color read from the variant name), and that format's price and stock
  // (data-t-<fmt>, data-p-<fmt>, data-so-<fmt>). All, Cassettes and Merch show plain covers.
  var DISC = [['rose gold', '#C9958A'], ['pink', '#E58FB0'], ['red', '#B3261E'], ['yellow', '#E8C547'], ['orange', '#E07A2E'],
    ['blue', '#2F5FA8'], ['green', '#3F7A4A'], ['clear', 'rgba(236,231,222,.72)'], ['white', '#F4F1EA'], ['splatter', '#7D7266'], ['gold', '#C8A24A']];
  function discColor(t) { t = (t || '').toLowerCase(); for (var i = 0; i < DISC.length; i++) if (t.indexOf(DISC[i][0]) > -1) return DISC[i][1]; return '#161412'; }
  function fmtView(panel) {
    var on = panel.querySelector('.chip[aria-pressed="true"]'), cat = on ? on.getAttribute('data-cat') : 'all';
    Array.prototype.forEach.call(panel.querySelectorAll('.pc'), function (c) {
      var pr = c.querySelector('.pc-p'), box = c.querySelector('.pc-i');
      if (!pr || !box || !box.querySelector('img')) return;
      if (!c._o) c._o = { p: pr.innerHTML, so: c.classList.contains('pc-so') };
      var o = c._o, has = c.hasAttribute('data-p-' + cat);
      Array.prototype.forEach.call(box.querySelectorAll('.so-f,.fv-disc'), function (x) { x.remove(); });
      box.classList.remove('fv-vinyl', 'fv-cd');
      Array.prototype.forEach.call(box.querySelectorAll('.so,.pc-new'), function (t) { t.hidden = has; });
      if (has) {
        pr.textContent = c.getAttribute('data-p-' + cat);
        var so = c.getAttribute('data-so-' + cat) === '1';
        c.classList.toggle('pc-so', so);
        if (so) { var t = document.createElement('span'); t.className = 'm so so-f'; t.textContent = c.getAttribute('data-so-label') || 'Sold out'; box.insertBefore(t, box.firstChild); }
        if (cat === 'vinyl' || cat === 'cd') {
          var d = document.createElement('span'); d.className = 'fv-disc'; d.setAttribute('aria-hidden', 'true');
          if (cat === 'vinyl') d.style.setProperty('--disc', discColor(c.getAttribute('data-t-vinyl')));
          box.classList.add('fv-' + cat); box.appendChild(d);
        }
      } else { pr.innerHTML = o.p; c.classList.toggle('pc-so', o.so); }
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-panel]'), function (panel) {
    panel.addEventListener('click', function (e) { if (e.target.closest('.chip[data-cat]')) setTimeout(function () { fmtView(panel); }, 0); });
    setTimeout(function () { fmtView(panel); }, 0);
  });
  // preselect a format from the link (?variant=<id> on Shopify, ?format=<value>), e.g. from the
  // homepage price rows; on phones, scroll to the format list so the buy button is in view
  (function () {
    var q = new URLSearchParams(location.search), want = q.get('variant') || q.get('format');
    if (!want) return;
    var inp = Array.prototype.filter.call(document.querySelectorAll('input[name=fmt]'), function (i) { return i.value === want && !i.disabled; })[0];
    if (!inp) return;
    inp.checked = true; inp.dispatchEvent(new Event('change', { bubbles: true }));
    var fs = inp.closest('.rel-buy') || inp.closest('[data-formats]');
    if (fs && window.innerWidth <= 900) setTimeout(function () { fs.scrollIntoView({ block: 'start' }); }, 60);
  })();
  // "Hide sold out" switch: hides sold-out cards in the same panel's grid (CSS: .hide-so .pc-so)
  Array.prototype.forEach.call(document.querySelectorAll('[data-hide-so]'), function (t) {
    var panel = t.closest('[data-panel]') || document, grid = panel.querySelector('[data-shop-grid],[data-chips-grid]');
    if (!grid) return;
    var set = function () { grid.classList.toggle('hide-so', t.checked); };
    t.addEventListener('change', set); set();
  });
})();
