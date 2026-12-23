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
})();
