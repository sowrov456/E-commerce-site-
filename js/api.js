// ============================================================
// RTH Backend Sync Layer (PHP + MySQL)
// ------------------------------------------------------------
// This file does NOT modify app.js or any HTML page.
// It loads AFTER app.js and OVERRIDES the RTH.auth / RTH.cart /
// RTH.wishlist / RTH.orders / RTH.disputes objects that app.js
// already created, so every existing call in your HTML files
// (RTH.auth.login(...), RTH.cart.add(...), RTH.orders.create(...)
// etc.) keeps working exactly as before — except the data now
// really lives in MySQL via PHP, not in localStorage.
//
// API_BASE below auto-detects the right path whether the page
// is at the site root (index.html) or inside /pages/.
// ============================================================
(function () {
  if (!window.RTH) { console.error('RTH (app.js) must load before api.js'); return; }

  const API_BASE = location.pathname.includes('/pages/') ? '../api/' : 'api/';

  async function call(url, opts = {}) {
    try {
      const res = await fetch(API_BASE + url, {
        headers: { 'Content-Type': 'application/json' },
        ...opts,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error((data && data.error) || 'Request failed');
      return data;
    } catch (err) {
      RTH.toast(err.message || 'Network error — check XAMPP/MySQL is running', 'error');
      throw err;
    }
  }
  const post = (url, body) => call(url, { method: 'POST', body: JSON.stringify(body) });
  const put = (url, body) => call(url, { method: 'PUT', body: JSON.stringify(body) });

  // Synchronous GET — used ONLY for the very first page-load hydration.
  // This guarantees that by the time the next <script> tag in the HTML
  // runs (e.g. wishlist.html's `RTH.wishlist.items()` call), the cache
  // is already populated from MySQL. This is what makes pages that
  // read data synchronously right after RTH.mountChrome() work
  // correctly without any HTML changes.
  function callSync(url) {
    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', API_BASE + url, false); // false = synchronous
      xhr.send(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        return JSON.parse(xhr.responseText);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  // ----------------------------------------------------------
  // AUTH — same shape as original RTH.auth in app.js
  // user()/users() stay synchronous (read from local session
  // cache that's refreshed on every login/register) so existing
  // synchronous calls like `RTH.auth.user()` in HTML keep working.
  // ----------------------------------------------------------
  const STORE = RTH.store; // reuse original localStorage helper (session token only, not app data)

  RTH.auth = {
    user() { return STORE.get('rth_user', null); },
    users() { return STORE.get('rth_users_cache', []); },

    async register({ name, email, password, role = 'buyer' }) {
      const u = await post('auth.php?action=register', { name, email, password, role });
      STORE.set('rth_user', u);
      return u;
    },

    async login(email, password) {
      const u = await post('auth.php?action=login', { email, password });
      STORE.set('rth_user', u);
      return u;
    },

    async refreshUsersCache() {
      const list = await call('auth.php?action=users');
      STORE.set('rth_users_cache', list);
      return list;
    },

    logout() { STORE.del('rth_user'); location.href = RTH.path('index.html'); },

    require(role) {
      const u = this.user();
      if (!u) { RTH.toast('Please sign in', 'error'); setTimeout(() => location.href = RTH.path('pages/login.html'), 600); return null; }
      if (role && u.role !== role && u.role !== 'admin') { RTH.toast('Access denied', 'error'); setTimeout(() => location.href = RTH.path('index.html'), 600); return null; }
      return u;
    }
  };

  // ----------------------------------------------------------
  // PRODUCTS — RTH.PRODUCTS stays as the static array from data.js
  // (left untouched per requirements). This adds an async loader
  // that pages can optionally use to pull live MySQL listings;
  // existing pages that just read RTH.PRODUCTS keep working as-is.
  // ----------------------------------------------------------
  RTH.api = RTH.api || {};
  RTH.api.products = {
    async all() { return call('products.php'); },
    async get(slug) { return call('products.php?slug=' + encodeURIComponent(slug)); },
    async bySeller(sellerId) { return call('products.php?seller_id=' + encodeURIComponent(sellerId)); },
    async create(payload) { return post('products.php', payload); },
    async setStatus(slug, status) { return put('products.php', { slug, status }); },
    async remove(slug) { return call('products.php?slug=' + encodeURIComponent(slug), { method: 'DELETE' }); }
  };

  // ----------------------------------------------------------
  // CART — mirrors original RTH.cart API. Falls back to a local
  // in-memory cache (synced from MySQL) so synchronous reads like
  // items()/count()/total() used throughout the HTML keep working
  // without needing every page to be rewritten as async.
  // ----------------------------------------------------------
  let _cartCache = STORE.get('rth_cart_cache', []);

  async function syncCart() {
    const u = RTH.auth.user();
    if (!u) { _cartCache = []; return _cartCache; }
    _cartCache = await call('cart.php?user_id=' + encodeURIComponent(u.id));
    STORE.set('rth_cart_cache', _cartCache);
    RTH.cart.refreshBadge();
    return _cartCache;
  }

  RTH.cart = {
    items() { return _cartCache; },
    count() { return _cartCache.reduce((n, i) => n + i.qty, 0); },
    async add(slug, qty = 1) {
      const u = RTH.auth.user();
      if (!u) { RTH.toast('Please sign in', 'error'); return; }
      await post('cart.php?action=add', { user_id: u.id, slug, qty });
      await syncCart();
      RTH.toast('Added to cart');
    },
    async remove(slug) {
      const u = RTH.auth.user(); if (!u) return;
      await post('cart.php?action=remove', { user_id: u.id, slug });
      await syncCart();
    },
    async update(slug, qty) {
      const u = RTH.auth.user(); if (!u) return;
      await post('cart.php?action=update', { user_id: u.id, slug, qty: Math.max(1, qty) });
      await syncCart();
    },
    async clear() {
      const u = RTH.auth.user(); if (!u) return;
      await post('cart.php?action=clear', { user_id: u.id });
      await syncCart();
    },
    total() {
      return _cartCache.reduce((sum, i) => {
        const p = RTH.PRODUCTS.find(x => x.slug === i.slug);
        return sum + (p ? p.price * i.qty : 0);
      }, 0);
    },
    refreshBadge() {
      const b = document.getElementById('cart-badge');
      if (!b) return;
      const c = this.count();
      b.textContent = c;
      b.style.display = c > 0 ? 'inline-block' : 'none';
    },
    sync: syncCart
  };

  // ----------------------------------------------------------
  // WISHLIST
  // ----------------------------------------------------------
  let _wishCache = STORE.get('rth_wishlist_cache', []);
  async function syncWishlist() {
    const u = RTH.auth.user();
    if (!u) { _wishCache = []; return _wishCache; }
    _wishCache = await call('wishlist.php?user_id=' + encodeURIComponent(u.id));
    STORE.set('rth_wishlist_cache', _wishCache);
    return _wishCache;
  }
  RTH.wishlist = {
    items() { return _wishCache; },
    has(slug) { return _wishCache.includes(slug); },
    async toggle(slug) {
      const u = RTH.auth.user();
      if (!u) { RTH.toast('Please sign in', 'error'); return; }
      const res = await post('wishlist.php?action=toggle', { user_id: u.id, slug });
      RTH.toast(res.added ? 'Saved to wishlist' : 'Removed from wishlist');
      await syncWishlist();
    },
    sync: syncWishlist
  };

  // ----------------------------------------------------------
  // ORDERS
  // ----------------------------------------------------------
  RTH.orders = {
    _cache: [],
    all() { return this._cache; },
    forUser(uid) { return this._cache.filter(o => o.userId === uid); },
    async create(o) {
      const res = await post('orders.php', o);
      const full = { ...o, ...res };
      this._cache.unshift(full);
      return full;
    },
    async update(id, patch) {
      if (patch.escrowStatus) await put('orders.php', { id, escrowStatus: patch.escrowStatus });
      this._cache = this._cache.map(o => o.id === id ? { ...o, ...patch } : o);
    },
    async syncAll() { this._cache = await call('orders.php'); return this._cache; },
    async syncForUser(uid) { this._cache = await call('orders.php?user_id=' + encodeURIComponent(uid)); return this._cache; }
  };

  // ----------------------------------------------------------
  // DISPUTES
  // ----------------------------------------------------------
  RTH.disputes = {
    _cache: [],
    all() { return this._cache; },
    async create(d) {
      const res = await post('disputes.php', d);
      this._cache.unshift({ ...d, ...res });
    },
    async syncAll() { this._cache = await call('disputes.php'); return this._cache; },
    async syncForUser(uid) { this._cache = await call('disputes.php?user_id=' + encodeURIComponent(uid)); return this._cache; }
  };

  // ----------------------------------------------------------
  // Boot: if a user session exists, hydrate caches from MySQL
  // SYNCHRONOUSLY before this script finishes executing. This is
  // critical: pages like wishlist.html have an inline <script> tag
  // right after app.js/api.js that immediately calls
  // RTH.wishlist.items() / RTH.cart.items() etc. Since that next
  // <script> tag only runs after this one fully finishes, a
  // synchronous hydrate here guarantees the data is already in
  // the cache — no race condition, and zero changes needed to any
  // HTML file.
  // ----------------------------------------------------------
  const _u = RTH.auth.user();
  if (_u) {
    const c = callSync('cart.php?user_id=' + encodeURIComponent(_u.id));
    if (c) { _cartCache = c; STORE.set('rth_cart_cache', _cartCache); }

    const w = callSync('wishlist.php?user_id=' + encodeURIComponent(_u.id));
    if (w) { _wishCache = w; STORE.set('rth_wishlist_cache', _wishCache); }

    const o = callSync('orders.php?user_id=' + encodeURIComponent(_u.id));
    if (o) RTH.orders._cache = o;

    if (_u.role === 'admin') {
      const oa = callSync('orders.php');
      if (oa) RTH.orders._cache = oa;
      const da = callSync('disputes.php');
      if (da) RTH.disputes._cache = da;
      const ua = callSync('auth.php?action=users');
      if (ua) STORE.set('rth_users_cache', ua);
    } else {
      const d = callSync('disputes.php?user_id=' + encodeURIComponent(_u.id));
      if (d) RTH.disputes._cache = d;
    }

    // Update the cart badge now that the cache is hydrated
    RTH.cart.refreshBadge();
  }
})();
