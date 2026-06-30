
window.RTH = window.RTH || {};

RTH.CATEGORIES = [
  { slug: 'smartphones', name: 'Smartphones', icon: '📱', count: 48, blurb: 'iPhones, Samsung, Pixel & more' },
  { slug: 'laptops', name: 'Laptops', icon: '💻', count: 36, blurb: 'MacBook, Dell XPS, ThinkPad' },
  { slug: 'tablets', name: 'Tablets', icon: '📲', count: 22, blurb: 'iPads, Galaxy Tabs' },
  { slug: 'cameras', name: 'Cameras', icon: '📷', count: 18, blurb: 'DSLRs, mirrorless, lenses' },
  { slug: 'gaming', name: 'Gaming', icon: '🎮', count: 24, blurb: 'Consoles, controllers, headsets' },
  { slug: 'audio', name: 'Audio', icon: '🎧', count: 30, blurb: 'Headphones, earbuds, speakers' },
  { slug: 'wearables', name: 'Wearables', icon: '⌚', count: 16, blurb: 'Apple Watch, Galaxy Watch' },
  { slug: 'accessories', name: 'Accessories', icon: '🔌', count: 42, blurb: 'Chargers, cables, cases' },
];


const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

const IMAGES = {
  iphone14: [u('photo-1592750475338-74b7b21085ab'), u('photo-1511707171634-5f897ff02aa9'), u('photo-1556656793-08538906a9f8')],
  mbp14: [u('photo-1517336714731-489689fd1ca8'), u('photo-1496181133206-80ce9b88a853')],
  s23u: [u('photo-1610792516775-01de03eae630'), u('photo-1567581935884-3349723552ca')],
  ipadair: [u('photo-1561154464-82e9adf32764'), u('photo-1585790050230-5dd28404ccb9')],
  a7iii: [u('photo-1502920917128-1aa500764cbd'), u('photo-1516035069371-29a1b244cc32')],
  ps5: [u('photo-1606813907291-d86efa9b94db'), u('photo-1607853202273-797f1c22a38e')],
  airpods: [u('photo-1606220945770-b5b6c2c55bf1'), u('photo-1572569511254-d8f925fe2cbb')],
  aw8: [u('photo-1551816230-ef5deaed4a26'), u('photo-1579586337278-3befd40fd17a')],
  xps15: [u('photo-1593642632559-0c6d3fc62b89'), u('photo-1525547719571-a2d4ac8945e2')],
  pixel7p: [u('photo-1598327105666-5b89351aff97'), u('photo-1574944985070-8f3ebc6b79d2')],
  canonr6: [u('photo-1606983340126-99ab4feaa64a'), u('photo-1502982720700-bfff97f2ecac')],
  xm5: [u('photo-1583394838336-acd977736f90'), u('photo-1546435770-a3e426bf472b')],
};

RTH.PRODUCTS = [
  { slug: 'iphone-14-pro-256', title: 'iPhone 14 Pro 256GB', brand: 'Apple', model: 'A2890', category: 'smartphones', price: 89500, originalPrice: 135000, image: IMAGES.iphone14[0], images: IMAGES.iphone14, grade: 'A', batteryHealth: 94, screenCondition: 96, bodyCondition: 92, hardwareScore: 98, ageMonths: 14, repairHistory: 'None', sellerName: 'TechRefurb BD', rating: 4.8, reviewCount: 124, verified: true, stock: 3, description: 'Pristine iPhone 14 Pro with deep purple finish. Box, cable & 90-day warranty included.' },
  { slug: 'macbook-pro-m2-14', title: 'MacBook Pro 14" M2 Pro', brand: 'Apple', model: 'A2779', category: 'laptops', price: 185000, originalPrice: 265000, image: IMAGES.mbp14[0], images: IMAGES.mbp14, grade: 'A', batteryHealth: 91, screenCondition: 98, bodyCondition: 95, hardwareScore: 99, ageMonths: 10, repairHistory: 'None', sellerName: 'AppleHub', rating: 4.9, reviewCount: 67, verified: true, stock: 2, description: 'Space Gray M2 Pro, 16GB / 512GB. Cycle count 84. Perfect for creators.' },
  { slug: 'galaxy-s23-ultra', title: 'Galaxy S23 Ultra 512GB', brand: 'Samsung', model: 'SM-S918', category: 'smartphones', price: 72000, originalPrice: 120000, image: IMAGES.s23u[0], images: IMAGES.s23u, grade: 'B', batteryHealth: 88, screenCondition: 90, bodyCondition: 84, hardwareScore: 96, ageMonths: 18, repairHistory: 'Back glass replaced (genuine)', sellerName: 'Dhaka Gadgets', rating: 4.6, reviewCount: 88, verified: true, stock: 5, description: 'Phantom Black. S-Pen included. Minor edge scuffs, screen flawless.' },
  { slug: 'ipad-air-5', title: 'iPad Air (5th gen) 64GB', brand: 'Apple', model: 'A2588', category: 'tablets', price: 52000, originalPrice: 78000, image: IMAGES.ipadair[0], images: IMAGES.ipadair, grade: 'A', batteryHealth: 96, screenCondition: 99, bodyCondition: 97, hardwareScore: 100, ageMonths: 8, repairHistory: 'None', sellerName: 'TechRefurb BD', rating: 4.9, reviewCount: 42, verified: true, stock: 4, description: 'M1 chip, Wi-Fi only, Sky Blue. Like-new condition.' },
  { slug: 'sony-a7-iii', title: 'Sony Alpha a7 III Body', brand: 'Sony', model: 'ILCE-7M3', category: 'cameras', price: 135000, originalPrice: 195000, image: IMAGES.a7iii[0], images: IMAGES.a7iii, grade: 'B', batteryHealth: 0, screenCondition: 92, bodyCondition: 85, hardwareScore: 97, ageMonths: 30, repairHistory: 'Sensor cleaned', sellerName: 'LensWorld', rating: 4.7, reviewCount: 51, verified: true, stock: 1, description: 'Full-frame mirrorless workhorse. Shutter count 18,400.' },
  { slug: 'ps5-disc', title: 'PlayStation 5 Disc Edition', brand: 'Sony', model: 'CFI-1216A', category: 'gaming', price: 48000, originalPrice: 62000, image: IMAGES.ps5[0], images: IMAGES.ps5, grade: 'A', batteryHealth: 0, screenCondition: 0, bodyCondition: 96, hardwareScore: 100, ageMonths: 12, repairHistory: 'None', sellerName: 'GameZone', rating: 4.8, reviewCount: 73, verified: true, stock: 6, description: 'Includes original DualSense controller + 2 games.' },
  { slug: 'airpods-pro-2', title: 'AirPods Pro (2nd gen)', brand: 'Apple', model: 'A2698', category: 'audio', price: 18500, originalPrice: 28000, image: IMAGES.airpods[0], images: IMAGES.airpods, grade: 'A', batteryHealth: 93, screenCondition: 0, bodyCondition: 95, hardwareScore: 100, ageMonths: 6, repairHistory: 'None', sellerName: 'AudioHub', rating: 4.9, reviewCount: 210, verified: true, stock: 12, description: 'USB-C case, MagSafe charging, ANC + Transparency.' },
  { slug: 'apple-watch-s8', title: 'Apple Watch Series 8 45mm', brand: 'Apple', model: 'A2774', category: 'wearables', price: 22000, originalPrice: 38000, image: IMAGES.aw8[0], images: IMAGES.aw8, grade: 'B', batteryHealth: 87, screenCondition: 90, bodyCondition: 82, hardwareScore: 98, ageMonths: 16, repairHistory: 'None', sellerName: 'WearTech', rating: 4.5, reviewCount: 39, verified: true, stock: 3, description: 'GPS + Cellular, Midnight. Sport band included.' },
  { slug: 'dell-xps-15', title: 'Dell XPS 15 9520', brand: 'Dell', model: '9520', category: 'laptops', price: 128000, originalPrice: 195000, image: IMAGES.xps15[0], images: IMAGES.xps15, grade: 'A', batteryHealth: 92, screenCondition: 97, bodyCondition: 90, hardwareScore: 97, ageMonths: 14, repairHistory: 'None', sellerName: 'BizLaptops', rating: 4.7, reviewCount: 34, verified: true, stock: 2, description: 'i7-12700H, RTX 3050, 16GB / 1TB OLED.' },
  { slug: 'pixel-7-pro', title: 'Google Pixel 7 Pro 128GB', brand: 'Google', model: 'GP4BC', category: 'smartphones', price: 48000, originalPrice: 90000, image: IMAGES.pixel7p[0], images: IMAGES.pixel7p, grade: 'A', batteryHealth: 90, screenCondition: 95, bodyCondition: 93, hardwareScore: 98, ageMonths: 16, repairHistory: 'None', sellerName: 'GooglePros', rating: 4.6, reviewCount: 58, verified: true, stock: 4, description: 'Obsidian, factory unlocked, mint condition.' },
  { slug: 'canon-r6', title: 'Canon EOS R6', brand: 'Canon', model: 'R6', category: 'cameras', price: 165000, originalPrice: 240000, image: IMAGES.canonr6[0], images: IMAGES.canonr6, grade: 'A', batteryHealth: 0, screenCondition: 98, bodyCondition: 94, hardwareScore: 99, ageMonths: 18, repairHistory: 'None', sellerName: 'LensWorld', rating: 4.9, reviewCount: 29, verified: true, stock: 1, description: '20MP full-frame, 4K60, in-body stabilization.' },
  { slug: 'sony-wh1000xm5', title: 'Sony WH-1000XM5', brand: 'Sony', model: 'WH-1000XM5', category: 'audio', price: 24000, originalPrice: 36000, image: IMAGES.xm5[0], images: IMAGES.xm5, grade: 'A', batteryHealth: 95, screenCondition: 0, bodyCondition: 96, hardwareScore: 100, ageMonths: 8, repairHistory: 'None', sellerName: 'AudioHub', rating: 4.8, reviewCount: 142, verified: true, stock: 7, description: 'Industry-leading ANC, 30hr battery, Hi-Res.' },
];

RTH.ESCROW_FLOW = [
  { key: 'paid', label: 'Payment held', desc: 'Funds in escrow' },
  { key: 'verified', label: 'Verified', desc: 'Listing audited' },
  { key: 'shipped', label: 'Shipped', desc: 'Tracked dispatch' },
  { key: 'delivered', label: 'Delivered', desc: 'Buyer receives' },
  { key: 'testing', label: 'Testing', desc: '7-day inspection' },
  { key: 'released', label: 'Released', desc: 'Seller paid out' },
];

RTH.calculateGrade = function (p) {
  const inputs = [p.batteryHealth, p.screenCondition, p.bodyCondition, p.hardwareScore].filter(v => v > 0);
  const avg = inputs.reduce((a, b) => a + b, 0) / inputs.length;
  let score = Math.round(avg - Math.min(p.ageMonths / 2, 8));
  if (p.hasMajorRepair) score -= 6;
  score = Math.max(0, Math.min(100, score));
  const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : 'C';
  const summary = grade === 'A' ? 'Pristine — like new condition' : grade === 'B' ? 'Good — light cosmetic wear' : 'Fair — visible wear but fully functional';
  return { score, grade, summary };
};

RTH.gradeDescriptions = { A: 'Excellent', B: 'Good', C: 'Fair' };
