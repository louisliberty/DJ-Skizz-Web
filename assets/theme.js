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

  // videos: YouTube thumbnails (fall back to the standard size if there's no HD one)
  // and play in place on click, with the privacy-enhanced player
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
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.vid-i[data-yt]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    var box = document.createElement('div');
    box.className = 'vid-i';
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(a.getAttribute('data-yt')) + '?autoplay=1&rel=0';
    f.title = a.getAttribute('aria-label') || 'YouTube video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    box.appendChild(f);
    a.parentNode.replaceChild(box, a);
    f.focus();
  });

  refresh();
})();
