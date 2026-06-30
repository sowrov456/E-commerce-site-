
(function () {
  const STORE = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)) },
    del(k) { localStorage.removeItem(k) }
  };
  RTH.store = STORE;


  function ensureHost() {
    let h = document.getElementById('toast-host');
    if (!h) { h = document.createElement('div'); h.id = 'toast-host'; document.body.appendChild(h); }
    return h;
  }
  RTH.toast = function (msg, type = 'success') {
    const h = ensureHost();
    const t = document.createElement('div');
    t.className = 'toast ' + type; t.textContent = msg;
    h.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; setTimeout(() => t.remove(), 250) }, 2600);
  };


  RTH.auth = {
    user() { return STORE.get('rth_user', null) },
    users() { return STORE.get('rth_users', []) },
    register({ name, email, password, role = 'buyer' }) {
      const users = this.users();
      if (users.find(u => u.email === email)) throw new Error('Email already registered');
      const u = { id: crypto.randomUUID(), name, email, password, role, createdAt: Date.now() };
      users.push(u); STORE.set('rth_users', users);
      STORE.set('rth_user', { id: u.id, name: u.name, email: u.email, role: u.role });
      return u;
    },
    login(email, password) {
      const u = this.users().find(x => x.email === email && x.password === password);
      if (!u) throw new Error('Invalid email or password');
      STORE.set('rth_user', { id: u.id, name: u.name, email: u.email, role: u.role });
      return u;
    },
    logout() { STORE.del('rth_user'); location.href = RTH.path('index.html'); },
    require(role) {
      const u = this.user();
      if (!u) { RTH.toast('Please sign in', 'error'); setTimeout(() => location.href = RTH.path('pages/login.html'), 600); return null; }
      if (role && u.role !== role && u.role !== 'admin') { RTH.toast('Access denied', 'error'); setTimeout(() => location.href = RTH.path('index.html'), 600); return null; }
      return u;
    }
  };


  if (!STORE.get('rth_users')) {
    STORE.set('rth_users', [
      { id: 'u-admin', name: 'Admin User', email: 'admin@rth.bd', password: 'admin123', role: 'admin', createdAt: Date.now() },
      { id: 'u-seller', name: 'TechRefurb BD', email: 'seller@rth.bd', password: 'seller123', role: 'seller', createdAt: Date.now() },
      { id: 'u-buyer', name: 'Demo Buyer', email: 'buyer@rth.bd', password: 'buyer123', role: 'buyer', createdAt: Date.now() },
    ]);
  }


  RTH.cart = {
    items() { return STORE.get('rth_cart', []) },
    count() { return this.items().reduce((n, i) => n + i.qty, 0) },
    add(slug, qty = 1) {
      const items = this.items();
      const ex = items.find(i => i.slug === slug);
      if (ex) ex.qty += qty; else items.push({ slug, qty });
      STORE.set('rth_cart', items);
      RTH.toast('Added to cart');
      this.refreshBadge();
    },
    remove(slug) { STORE.set('rth_cart', this.items().filter(i => i.slug !== slug)); this.refreshBadge(); },
    update(slug, qty) {
      const items = this.items().map(i => i.slug === slug ? { ...i, qty: Math.max(1, qty) } : i);
      STORE.set('rth_cart', items); this.refreshBadge();
    },
    clear() { STORE.del('rth_cart'); this.refreshBadge(); },
    total() {
      return this.items().reduce((sum, i) => {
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
    }
  };


  RTH.wishlist = {
    items() { return STORE.get('rth_wishlist', []) },
    has(slug) { return this.items().includes(slug) },
    toggle(slug) {
      const items = this.items();
      const i = items.indexOf(slug);
      if (i >= 0) { items.splice(i, 1); RTH.toast('Removed from wishlist'); }
      else { items.push(slug); RTH.toast('Saved to wishlist'); }
      STORE.set('rth_wishlist', items);
    }
  };


  RTH.orders = {
    all() { return STORE.get('rth_orders', []) },
    forUser(uid) { return this.all().filter(o => o.userId === uid) },
    create(o) { const all = this.all(); all.unshift(o); STORE.set('rth_orders', all); return o },
    update(id, patch) {
      const all = this.all().map(o => o.id === id ? { ...o, ...patch } : o);
      STORE.set('rth_orders', all);
    }
  };


  RTH.disputes = {
    all() { return STORE.get('rth_disputes', []) },
    create(d) { const all = this.all(); all.unshift({ ...d, id: 'D-' + Date.now(), status: 'open', createdAt: Date.now() }); STORE.set('rth_disputes', all); }
  };


  RTH.path = function (p) {
    const depth = (location.pathname.split('/').filter(Boolean).length);

    const inPages = location.pathname.includes('/pages/');
    if (p.startsWith('http')) return p;
    if (inPages) {
      if (p.startsWith('pages/')) return p.replace('pages/', '');
      if (p === 'index.html') return '../index.html';
      return '../' + p;
    } else {
      return p;
    }
  };


  RTH.renderHeader = function (active = '') {
    const u = RTH.auth.user();
    const P = RTH.path;
    const navItems = [
      ['Marketplace', 'pages/products.html', 'shop'],
      ['Categories', 'pages/categories.html', 'categories'],
      ['About', 'pages/about.html', 'about'],
      ['FAQ', 'pages/faq.html', 'faq'],
    ];
    const authBlock = u
      ? `<a href="${P('pages/' + (u.role === 'admin' ? 'admin.html' : u.role === 'seller' ? 'seller-dashboard.html' : 'buyer-dashboard.html'))}" class="btn btn-outline btn-sm">${u.name.split(' ')[0]}</a>
         <button onclick="RTH.auth.logout()" class="btn btn-ghost btn-sm">Sign out</button>`
      : `<div class="auth-btns" style="display:flex;gap:.5rem;align-items:center">
           <a href="${P('pages/login.html')}" class="btn btn-ghost btn-sm">Sign in</a>
           <a href="${P('pages/register.html')}" class="btn btn-primary btn-sm shadow-glow">Get Started</a>
         </div>`;

    return `
    <header class="site-header">
      <div class="container inner">
        <a href="${P('index.html')}" class="logo">
          <span class="dot">${icon('shield', 18)}</span>
          <span>Refurbished<span class="brand-2"> Tech Hub</span></span>
        </a>
        <nav class="main" id="mainNav">
          ${navItems.map(([l, h, k]) => `<a href="${P(h)}" class="${active === k ? 'active' : ''}">${l}</a>`).join('')}
        </nav>
        <div class="header-spacer"></div>
        <a href="${P('pages/search.html')}" class="search-pill">
          ${icon('search', 16)} Search gadgets…
        </a>
        <a href="${P('pages/cart.html')}" class="icon-btn" aria-label="Cart">${icon('cart')}<span id="cart-badge" class="cart-badge">0</span></a>
        ${authBlock}
        <button class="icon-btn menu-toggle" onclick="document.getElementById('mainNav').classList.toggle('open')">${icon('menu')}</button>
      </div>
    </header>`;
  };


  RTH.renderFooter = function () {
    const P = RTH.path;
    const social = ['twitter', 'facebook', 'instagram', 'github'];
    return `
    <footer class="site-footer">
      <div class="container top">
        <div>
          <a href="${P('index.html')}" class="logo">
            <span class="dot">${icon('shield', 18)}</span>
            <span>Refurbished Tech Hub</span>
          </a>
          <p class="footer-blurb">Bangladesh's trust-centric marketplace for verified refurbished gadgets — escrow protected, professionally graded.</p>
        </div>
        <div>
          <h4>Marketplace</h4>
          <ul>
            <li><a href="${P('pages/products.html')}">All Products</a></li>
            <li><a href="${P('pages/categories.html')}">Categories</a></li>
            <li><a href="${P('pages/search.html')}">Search</a></li>
            <li><a href="${P('pages/seller-list-product.html')}">Become a Seller</a></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="${P('pages/about.html')}">About</a></li>
            <li><a href="${P('pages/contact.html')}">Contact</a></li>
            <li><a href="${P('pages/faq.html')}">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4>Legal</h4>
          <ul>
            <li><a href="${P('pages/terms.html')}">Terms</a></li>
            <li><a href="${P('pages/privacy.html')}">Privacy</a></li>
          </ul>
          <div class="footer-social">
            ${social.map(s => `<a href="#" aria-label="${s}">${icon(s, 16)}</a>`).join('')}
          </div>
        </div>
      </div>
      <div class="container bottom">© ${new Date().getFullYear()} Refurbished Tech Hub · Trust-Centric Marketplace</div>
    </footer>`;
  };


  RTH.productCard = function (p) {
    const P = RTH.path;
    const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    return `
    <a href="${P('pages/product.html')}?slug=${p.slug}" class="product-card">
      <div class="img-wrap">
        <img src="${p.image}" alt="${p.title}" loading="lazy"/>
        <span class="grade-badge grade-${p.grade}">Grade ${p.grade}</span>
        ${p.verified ? `<span class="verified">${icon('shield', 10)} Verified</span>` : ''}
      </div>
      <div class="body">
        <p class="brand">${p.brand}</p>
        <h3 class="title">${p.title}</h3>
        <div class="spec">
          ${icon('battery', 14)}
          <span>${p.batteryHealth || 100}% battery</span>
          <span>·</span>
          <span>${p.ageMonths}mo old</span>
        </div>
        <div class="meta">
          <div>
            <p class="price">৳${p.price.toLocaleString()}</p>
            <p class="old">৳${p.originalPrice.toLocaleString()}</p>
          </div>
          <span class="save">-${discount}%</span>
        </div>
      </div>
    </a>`;
  };


  function icon(name, size = 18) {
    const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    const paths = {
      search: `<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>`,
      cart: `<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>`,
      heart: `<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>`,
      menu: `<line x1="3" x2="21" y1="6" y2="6"/><line x1="3" x2="21" y1="12" y2="12"/><line x1="3" x2="21" y1="18" y2="18"/>`,
      shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
      check: `<polyline points="20 6 9 17 4 12"/>`,
      truck: `<path d="M14 18V6a2 2 0 0 0-2-2H2v13h2"/><polygon points="22 18 22 11 17 11 17 18"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>`,
      lock: `<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
      refresh: `<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>`,
      star: `<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>`,
      battery: `<rect x="2" y="7" width="16" height="10" rx="2"/><line x1="22" y1="11" x2="22" y2="13"/><line x1="6" y1="11" x2="6" y2="13"/><line x1="10" y1="11" x2="10" y2="13"/><line x1="14" y1="11" x2="14" y2="13"/>`,
      package: `<path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>`,
      user: `<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
      bell: `<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>`,
      list: `<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>`,
      grid: `<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>`,
      plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
      trash: `<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>`,
      dollar: `<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>`,
      twitter: `<path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2-3 0-5.6-2-6.5-4.8.9.2 1.8.1 2.6-.1C.8 11.4-1 8.5-.6 5.5c.9.5 1.9.8 3 .8C-.7 4 .7-.4 4 .4c1.8 1.9 4.4 3 7.3 3.1-.6-3 3-4.7 5.2-2.7 1-.2 2-.6 2.9-1.1-.3 1.1-1 2-1.9 2.6.9-.1 1.7-.3 2.5-.7z"/>`,
      facebook: `<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>`,
      instagram: `<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>`,
      github: `<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>`,
    };
    return `<svg ${s}>${paths[name] || ''}</svg>`;
  }
  RTH.icon = icon;


  RTH.mountChrome = function (active = '') {
    const hh = document.getElementById('hdr');
    const ff = document.getElementById('ftr');
    if (hh) hh.outerHTML = RTH.renderHeader(active);
    if (ff) ff.outerHTML = RTH.renderFooter();
    RTH.cart.refreshBadge();
  };


  RTH.qs = function (k) { return new URL(location.href).searchParams.get(k) };
})();
