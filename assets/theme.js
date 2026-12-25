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
    // a format with its own photo shows it in the gallery when picked
    var grid = fs.closest('.rg-grid'), galMain = grid && $('[data-gallery-main]', grid);
    fs.addEventListener('change', function () {
      var c = $('input:checked', fs), src = c && c.getAttribute('data-media');
      if (!src || !galMain) return;
      galMain.src = src; galMain.removeAttribute('srcset');
      if (galMain.parentNode.classList.contains('rg-main')) galMain.parentNode.classList.remove('cov');
      $$('.rg-th', grid).forEach(function (t) { t.setAttribute('aria-pressed', t.getAttribute('data-src') === src ? 'true' : 'false'); });
    });
    fs.addEventListener('change', sync); sync();
  });

  // shop chips (physical: vinyl / cd / cassette / merch; digital: album / ep / single / kits) filter
  // the grid next to them; an item can be in several. ?c= opens on a category. Empty chips hide.
  $$('[data-chips]').forEach(function (nav) {
    var grid = (nav.closest('[data-panel]') || nav.parentNode).querySelector('[data-chips-grid]'); if (!grid) return;
    var items = function () { return Array.prototype.slice.call(grid.children).filter(function (x) { return x.hasAttribute('data-cats'); }); };
    var has = function (x, c) { return (' ' + x.getAttribute('data-cats') + ' ').indexOf(' ' + c + ' ') > -1; };
    var setC = function (c) {
      var btn = nav.querySelector('[data-cat="' + c + '"]');
      if (!btn && !items().some(function (x) { return has(x, c); })) { btn = nav.querySelector('[data-cat="all"]'); c = 'all'; }
      $$('[data-cat]', nav).forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
      items().forEach(function (x) { x.hidden = !(c === 'all' || has(x, c)); });
    };
    $$('[data-cat]', nav).forEach(function (x) {
      var c = x.getAttribute('data-cat');
      if (c !== 'all' && !items().some(function (i) { return has(i, c); })) x.hidden = true;
    });
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      setC(b.getAttribute('data-cat'));
      if (window.history.replaceState) {
        var u = new URL(window.location.href);
        if (b.getAttribute('data-cat') === 'all') u.searchParams.delete('c'); else u.searchParams.set('c', b.getAttribute('data-cat'));
        window.history.replaceState(window.history.state, '', u.toString());
      }
    });
    var qc = new URLSearchParams(window.location.search).get('c');
    if (qc && !nav.closest('[hidden]')) setC(qc);
  });

  // shop switch (Physical / Digital): both shop pages hold both views, so swap them in place
  // (no reload, no scroll jump) and update the address so links, reloads and Back still work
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
    if (window.history.replaceState) window.history.replaceState({ shopMode: current() }, '');
    modeNav.addEventListener('click', function (e) {
      var a = e.target.closest('[data-mode]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      var m = a.getAttribute('data-mode');
      if (!panels[m]) return;
      e.preventDefault();
      if (m === current()) return;
      showMode(m);
      if (window.history.pushState) window.history.pushState({ shopMode: m }, '', a.href);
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

  refresh();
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
