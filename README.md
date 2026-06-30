# Refurbished Tech Hub — PHP + MySQL Backend Setup

Your original 37 files (HTML/CSS/JS) are **100% unchanged** except for one
single added line in each HTML file:

```html
<script src="../js/api.js"></script>   (or "js/api.js" in index.html)
```

That one line loads `js/api.js`, a new file that connects your existing
`RTH.auth`, `RTH.cart`, `RTH.wishlist`, `RTH.orders`, `RTH.disputes`
functions (already used throughout your HTML/app.js) to a real PHP + MySQL
backend instead of localStorage. No function names changed — your pages
work exactly as before, just backed by a real database now.

## Folder structure

```
rth/
├── index.html
├── css/style.css          (unchanged)
├── js/
│   ├── app.js              (unchanged)
│   ├── data.js              (unchanged)
│   └── api.js               (NEW — backend sync layer)
├── pages/                  (all 33 pages, unchanged except +1 script line)
├── api/                    (NEW — PHP endpoints)
│   ├── config.php
│   ├── seed.php
│   ├── auth.php
│   ├── products.php
│   ├── cart.php
│   ├── wishlist.php
│   ├── orders.php
│   └── disputes.php
└── database.sql            (NEW — MySQL schema + seed data)
```

## Setup steps (XAMPP example — WAMP/Laragon are nearly identical)

1. **Copy the `rth` folder** into your XAMPP `htdocs` directory:
   `C:\xampp\htdocs\rth\` (or `/Applications/XAMPP/htdocs/rth/` on Mac)

2. **Start Apache and MySQL** from the XAMPP Control Panel.

3. **Import the database**:
   - Open `http://localhost/phpmyadmin`
   - Click **Import** → choose `database.sql` → **Go**
   - This creates the `rth_db` database with all tables and demo products.

4. **Run the seed script once** (creates correctly-hashed demo passwords):
   - Visit `http://localhost/rth/api/seed.php` in your browser
   - You should see confirmation for 3 accounts.

5. **Check `api/config.php`** — defaults match standard XAMPP:
   ```php
   DB_HOST = 'localhost'
   DB_NAME = 'rth_db'
   DB_USER = 'root'
   DB_PASS = ''
   ```
   Change `DB_USER` / `DB_PASS` only if your MySQL has a custom login.

6. **Open the site**: `http://localhost/rth/index.html`

## Demo accounts (now real MySQL rows, password-hashed)

| Role   | Email           | Password  |
|--------|-----------------|-----------|
| Admin  | admin@rth.bd    | admin123  |
| Seller | seller@rth.bd   | seller123 |
| Buyer  | buyer@rth.bd    | buyer123  |

## What's now backed by MySQL

- **Register / Login** — real users table, passwords hashed with `password_hash()`
- **Cart** — persists per logged-in user in `cart_items` table
- **Wishlist** — persists per user in `wishlist_items`
- **Orders & escrow status** — `orders` table, full escrow lifecycle
- **Disputes** — `disputes` table, buyer + admin views
- **Seller "List product"** — `RTH.api.products.create()` available for new listing forms to call; inserts into `products` table as `pending` for admin approval

## What stays exactly as it was

- `js/data.js` (`RTH.PRODUCTS`, `RTH.CATEGORIES`) — your static catalog,
  still the source of truth for the storefront UI, untouched.
- `js/app.js` — untouched. Its `RTH.renderHeader`, `RTH.productCard`,
  `RTH.mountChrome`, icons, etc. all work as before.
- Every HTML file's structure, classes, and inline scripts — untouched
  apart from the one added `<script>` line.

## Notes

- `js/api.js` overrides `RTH.auth` / `RTH.cart` / `RTH.wishlist` /
  `RTH.orders` / `RTH.disputes` **after** app.js defines them, so the
  override takes effect cleanly with zero conflicts.
- Cart/wishlist reads (`RTH.cart.items()`, `.count()`, `.total()`) stay
  synchronous by reading from a small in-memory cache that's refreshed
  every time you add/remove/update — matching how your existing HTML
  already calls them (e.g. `cart.html`'s `render()` function).
- If `fetch()` to the API fails (e.g. MySQL not running), a toast error
  shows so you immediately know to check XAMPP.
