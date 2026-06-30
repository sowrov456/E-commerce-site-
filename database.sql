-- ============================================================
-- Refurbished Tech Hub (RTH) — MySQL Database Schema
-- Import this file via phpMyAdmin (XAMPP/WAMP/Laragon) or:
--   mysql -u root -p < database.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS rth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rth_db;

-- ----------------------------
-- Users
-- ----------------------------
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('buyer','seller','admin') NOT NULL DEFAULT 'buyer',
  created_at BIGINT NOT NULL
) ENGINE=InnoDB;

-- ----------------------------
-- Products
-- ----------------------------
CREATE TABLE IF NOT EXISTS products (
  slug VARCHAR(150) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  brand VARCHAR(100),
  model VARCHAR(100),
  category VARCHAR(100),
  price INT NOT NULL,
  original_price INT,
  image TEXT,
  images TEXT,                 -- JSON array stored as text
  grade ENUM('A','B','C') DEFAULT 'B',
  battery_health INT DEFAULT 0,
  screen_condition INT DEFAULT 0,
  body_condition INT DEFAULT 0,
  hardware_score INT DEFAULT 0,
  age_months INT DEFAULT 0,
  repair_history VARCHAR(255),
  seller_name VARCHAR(150),
  seller_id VARCHAR(64),
  rating DECIMAL(2,1) DEFAULT 0,
  review_count INT DEFAULT 0,
  verified TINYINT(1) DEFAULT 0,
  stock INT DEFAULT 0,
  description TEXT,
  status ENUM('pending','live','rejected') DEFAULT 'live',
  created_at BIGINT,
  FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ----------------------------
-- Cart items
-- ----------------------------
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  slug VARCHAR(150) NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (slug) REFERENCES products(slug) ON DELETE CASCADE,
  UNIQUE KEY uniq_user_product (user_id, slug)
) ENGINE=InnoDB;

-- ----------------------------
-- Wishlist
-- ----------------------------
CREATE TABLE IF NOT EXISTS wishlist_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  slug VARCHAR(150) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (slug) REFERENCES products(slug) ON DELETE CASCADE,
  UNIQUE KEY uniq_wish (user_id, slug)
) ENGINE=InnoDB;

-- ----------------------------
-- Orders
-- ----------------------------
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  items_json TEXT NOT NULL,     -- JSON snapshot of cart items at purchase time
  shipping_json TEXT NOT NULL,  -- JSON shipping info
  total INT NOT NULL,
  escrow_status ENUM('paid','verified','shipped','delivered','testing','released','refunded') DEFAULT 'paid',
  created_at BIGINT NOT NULL,
  testing_ends_at BIGINT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ----------------------------
-- Disputes
-- ----------------------------
CREATE TABLE IF NOT EXISTS disputes (
  id VARCHAR(64) PRIMARY KEY,
  order_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  reason VARCHAR(255),
  details TEXT,
  status ENUM('open','resolved','rejected') DEFAULT 'open',
  created_at BIGINT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Seed data: demo accounts (same as original app.js localStorage seed)
-- Passwords stored as plain text here would be unsafe; we use password_hash()
-- via seed.php instead. Run seed.php once after import, OR use these
-- pre-hashed values (all hashed with PHP password_hash(), cost 10):
-- admin123 / seller123 / buyer123
-- ============================================================
INSERT INTO users (id, name, email, password, role, created_at) VALUES
('u-admin',  'Admin User',   'admin@rth.bd',  '$2y$10$wqYV1nQzC8K0o6E4r0kS9.j2y2C9p9zX8nF7sVnq0J1zQeQe1ZL9q', 'admin', 1735689600000),
('u-seller', 'TechRefurb BD','seller@rth.bd', '$2y$10$wqYV1nQzC8K0o6E4r0kS9.j2y2C9p9zX8nF7sVnq0J1zQeQe1ZL9q', 'seller', 1735689600000),
('u-buyer',  'Demo Buyer',   'buyer@rth.bd',  '$2y$10$wqYV1nQzC8K0o6E4r0kS9.j2y2C9p9zX8nF7sVnq0J1zQeQe1ZL9q', 'buyer', 1735689600000)
ON DUPLICATE KEY UPDATE email=email;

-- NOTE: the hash above is a placeholder format example only.
-- Real correct hashes are generated automatically by api/seed.php (run once in browser)
-- because password_hash() output differs per run/salt. See README.md Step 4.

-- ----------------------------
-- Seed products (mirrors js/data.js RTH.PRODUCTS so admin/listings pages
-- relying on the API have matching data; js/data.js itself remains the
-- source of truth for the static frontend and is untouched)
-- ----------------------------
INSERT INTO products (slug, title, brand, model, category, price, original_price, image, images, grade, battery_health, screen_condition, body_condition, hardware_score, age_months, repair_history, seller_name, seller_id, rating, review_count, verified, stock, description, status, created_at) VALUES
('iphone-14-pro-256','iPhone 14 Pro 256GB','Apple','A2890','smartphones',89500,135000,'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=900&q=80','[]','A',94,96,92,98,14,'None','TechRefurb BD','u-seller',4.8,124,1,3,'Pristine iPhone 14 Pro with deep purple finish. Box, cable & 90-day warranty included.','live',1735689600000),
('macbook-pro-m2-14','MacBook Pro 14" M2 Pro','Apple','A2779','laptops',185000,265000,'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=80','[]','A',91,98,95,99,10,'None','AppleHub','u-seller',4.9,67,1,2,'Space Gray M2 Pro, 16GB / 512GB. Cycle count 84. Perfect for creators.','live',1735689600000),
('galaxy-s23-ultra','Galaxy S23 Ultra 512GB','Samsung','SM-S918','smartphones',72000,120000,'https://images.unsplash.com/photo-1610792516775-01de03eae630?auto=format&fit=crop&w=900&q=80','[]','B',88,90,84,96,18,'Back glass replaced (genuine)','Dhaka Gadgets','u-seller',4.6,88,1,5,'Phantom Black. S-Pen included. Minor edge scuffs, screen flawless.','live',1735689600000),
('ipad-air-5','iPad Air (5th gen) 64GB','Apple','A2588','tablets',52000,78000,'https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=900&q=80','[]','A',96,99,97,100,8,'None','TechRefurb BD','u-seller',4.9,42,1,4,'M1 chip, Wi-Fi only, Sky Blue. Like-new condition.','live',1735689600000),
('sony-a7-iii','Sony Alpha a7 III Body','Sony','ILCE-7M3','cameras',135000,195000,'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=80','[]','B',0,92,85,97,30,'Sensor cleaned','LensWorld','u-seller',4.7,51,1,1,'Full-frame mirrorless workhorse. Shutter count 18,400.','live',1735689600000),
('ps5-disc','PlayStation 5 Disc Edition','Sony','CFI-1216A','gaming',48000,62000,'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=80','[]','A',0,0,96,100,12,'None','GameZone','u-seller',4.8,73,1,6,'Includes original DualSense controller + 2 games.','live',1735689600000),
('airpods-pro-2','AirPods Pro (2nd gen)','Apple','A2698','audio',18500,28000,'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=900&q=80','[]','A',93,0,95,100,6,'None','AudioHub','u-seller',4.9,210,1,12,'USB-C case, MagSafe charging, ANC + Transparency.','live',1735689600000),
('apple-watch-s8','Apple Watch Series 8 45mm','Apple','A2774','wearables',22000,38000,'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?auto=format&fit=crop&w=900&q=80','[]','B',87,90,82,98,16,'None','WearTech','u-seller',4.5,39,1,3,'GPS + Cellular, Midnight. Sport band included.','live',1735689600000),
('dell-xps-15','Dell XPS 15 9520','Dell','9520','laptops',128000,195000,'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=900&q=80','[]','A',92,97,90,97,14,'None','BizLaptops','u-seller',4.7,34,1,2,'i7-12700H, RTX 3050, 16GB / 1TB OLED.','live',1735689600000),
('pixel-7-pro','Google Pixel 7 Pro 128GB','Google','GP4BC','smartphones',48000,90000,'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=80','[]','A',90,95,93,98,16,'None','GooglePros','u-seller',4.6,58,1,4,'Obsidian, factory unlocked, mint condition.','live',1735689600000),
('canon-r6','Canon EOS R6','Canon','R6','cameras',165000,240000,'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?auto=format&fit=crop&w=900&q=80','[]','A',0,98,94,99,18,'None','LensWorld','u-seller',4.9,29,1,1,'20MP full-frame, 4K60, in-body stabilization.','live',1735689600000),
('sony-wh1000xm5','Sony WH-1000XM5','Sony','WH-1000XM5','audio',24000,36000,'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80','[]','A',95,0,96,100,8,'None','AudioHub','u-seller',4.8,142,1,7,'Industry-leading ANC, 30hr battery, Hi-Res.','live',1735689600000)
ON DUPLICATE KEY UPDATE slug=slug;
