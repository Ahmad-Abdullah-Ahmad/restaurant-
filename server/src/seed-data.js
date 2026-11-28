import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const token = () => crypto.randomBytes(6).toString('hex');
const hash = (p) => bcrypt.hashSync(p, 8);
const iso = (minsAgo = 0) => new Date(Date.now() - minsAgo * 60000).toISOString();

export function buildSeed() {
  const HQ = { lat: 31.5204, lng: 74.3587 }; // Lahore — change in Settings

  const users = [
    { id: 'u_admin', name: 'Ayesha Admin', username: 'admin', passwordHash: hash('admin123'), role: 'admin', active: true, phone: '0300-0000001', avatar: '👑' },
    { id: 'u_manager', name: 'Bilal Manager', username: 'manager', passwordHash: hash('manager123'), role: 'manager', active: true, phone: '0300-0000002', avatar: '🧠' },
    { id: 'u_waiter', name: 'Sara Waiter', username: 'waiter', passwordHash: hash('waiter123'), role: 'waiter', active: true, phone: '0300-0000003', avatar: '🛎️' },
    { id: 'u_kitchen', name: 'Chef Hamza', username: 'kitchen', passwordHash: hash('kitchen123'), role: 'kitchen', active: true, phone: '0300-0000004', avatar: '👨‍🍳' },
    { id: 'u_rider1', name: 'Ali Rider', username: 'rider', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000005', avatar: '🛵', riderCode: 'RDR-101', vehicle: 'Honda CD70 · LEB-1234', riderStatus: 'available', location: { lat: HQ.lat + 0.004, lng: HQ.lng - 0.003, updatedAt: iso(1) } },
    { id: 'u_rider2', name: 'Usman Rider', username: 'rider2', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000006', avatar: '🏍️', riderCode: 'RDR-102', vehicle: 'Yamaha YBR · LEC-5678', riderStatus: 'offline', location: { lat: HQ.lat - 0.006, lng: HQ.lng + 0.005, updatedAt: iso(30) } },
  ];

  const zones = ['Main Hall', 'Main Hall', 'Main Hall', 'Main Hall', 'Terrace', 'Terrace', 'Terrace', 'Family', 'Family', 'VIP'];
  const tables = zones.map((zone, i) => ({
    id: `t${i + 1}`,
    number: i + 1,
    name: `Table ${i + 1}`,
    seats: [2, 4, 4, 6, 2, 2, 4, 6, 8, 4][i],
    zone,
    token: token(),
    status: 'free',
    sessionId: null,
    sessionStartedAt: null,
  }));

  const categories = [
    { id: 'c_burgers', name: 'Burgers', emoji: '🍔' },
    { id: 'c_pizza', name: 'Pizza', emoji: '🍕' },
    { id: 'c_desi', name: 'Desi Grill', emoji: '🍢' },
    { id: 'c_bowls', name: 'Bowls & Pasta', emoji: '🍝' },
    { id: 'c_sides', name: 'Sides', emoji: '🍟' },
    { id: 'c_drinks', name: 'Drinks', emoji: '🧋' },
    { id: 'c_dessert', name: 'Desserts', emoji: '🍩' },
  ];

  const inventory = [
    { id: 'i_bun', name: 'Burger Buns', unit: 'pcs', stock: 120, minStock: 30, costPerUnit: 25, supplierId: 's_bakery' },
    { id: 'i_patty', name: 'Beef Patty', unit: 'pcs', stock: 80, minStock: 25, costPerUnit: 180, supplierId: 's_meat' },
    { id: 'i_chicken', name: 'Chicken', unit: 'kg', stock: 25, minStock: 8, costPerUnit: 750, supplierId: 's_meat' },
    { id: 'i_cheese', name: 'Mozzarella', unit: 'kg', stock: 12, minStock: 4, costPerUnit: 1800, supplierId: 's_dairy' },
    { id: 'i_dough', name: 'Pizza Dough', unit: 'pcs', stock: 40, minStock: 10, costPerUnit: 90, supplierId: 's_bakery' },
    { id: 'i_potato', name: 'Potatoes', unit: 'kg', stock: 30, minStock: 10, costPerUnit: 120, supplierId: 's_veg' },
    { id: 'i_pasta', name: 'Pasta', unit: 'kg', stock: 10, minStock: 3, costPerUnit: 600, supplierId: 's_veg' },
    { id: 'i_milk', name: 'Milk', unit: 'L', stock: 20, minStock: 6, costPerUnit: 220, supplierId: 's_dairy' },
    { id: 'i_tea', name: 'Boba Pearls', unit: 'kg', stock: 3, minStock: 2, costPerUnit: 2200, supplierId: 's_veg' },
    { id: 'i_choc', name: 'Chocolate', unit: 'kg', stock: 5, minStock: 2, costPerUnit: 2500, supplierId: 's_dairy' },
  ];

  const suppliers = [
    { id: 's_bakery', name: 'Golden Crust Bakery', phone: '042-111-222', email: 'orders@goldencrust.pk', category: 'Bakery' },
    { id: 's_meat', name: 'Prime Meats Co.', phone: '042-333-444', email: 'sales@primemeats.pk', category: 'Meat' },
    { id: 's_dairy', name: 'Fresh Valley Dairy', phone: '042-555-666', email: 'hello@freshvalley.pk', category: 'Dairy' },
    { id: 's_veg', name: 'Green Basket', phone: '042-777-888', email: 'supply@greenbasket.pk', category: 'Produce' },
  ];

  const m = (id, name, categoryId, price, emoji, prepTime, description, recipe = [], tags = []) => ({ id, name, categoryId, price, emoji, prepTime, description, recipe, tags, available: true });
  const menu = [
    m('m_smash', 'Double Smash Burger', 'c_burgers', 1150, '🍔', 12, 'Two smashed beef patties, cheddar, house sauce, pickles.', [{ inventoryId: 'i_bun', qty: 1 }, { inventoryId: 'i_patty', qty: 2 }], ['bestseller']),
    m('m_crispy', 'Crispy Zinger', 'c_burgers', 850, '🐔', 10, 'Crunchy fried chicken, slaw, spicy mayo.', [{ inventoryId: 'i_bun', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.18 }], ['spicy']),
    m('m_marg', 'Margherita', 'c_pizza', 1290, '🍕', 15, 'San Marzano tomato, fior di latte, basil.', [{ inventoryId: 'i_dough', qty: 1 }, { inventoryId: 'i_cheese', qty: 0.15 }], ['veg']),
    m('m_tikka', 'Chicken Tikka Pizza', 'c_pizza', 1490, '🌶️', 16, 'Desi tikka chunks, onions, jalapeños, mozzarella.', [{ inventoryId: 'i_dough', qty: 1 }, { inventoryId: 'i_cheese', qty: 0.15 }, { inventoryId: 'i_chicken', qty: 0.12 }], ['bestseller', 'spicy']),
    m('m_bbq', 'Malai Boti Platter', 'c_desi', 1350, '🍢', 18, 'Creamy malai boti, mint chutney, naan.', [{ inventoryId: 'i_chicken', qty: 0.3 }]),
    m('m_kabab', 'Seekh Kabab (4)', 'c_desi', 990, '🔥', 14, 'Charcoal grilled beef seekh, onion salad.', [{ inventoryId: 'i_patty', qty: 2 }]),
    m('m_alfredo', 'Truffle Alfredo', 'c_bowls', 1250, '🍝', 13, 'Fettuccine, parmesan cream, truffle oil.', [{ inventoryId: 'i_pasta', qty: 0.15 }, { inventoryId: 'i_cheese', qty: 0.05 }], ['veg']),
    m('m_bowl', 'Teriyaki Rice Bowl', 'c_bowls', 1090, '🍱', 11, 'Glazed chicken, sesame, pickled veg, jasmine rice.', [{ inventoryId: 'i_chicken', qty: 0.2 }]),
    m('m_fries', 'Loaded Fries', 'c_sides', 590, '🍟', 7, 'Cheese sauce, jalapeños, crispy onions.', [{ inventoryId: 'i_potato', qty: 0.25 }, { inventoryId: 'i_cheese', qty: 0.03 }], ['bestseller']),
    m('m_wings', 'Hot Wings (6)', 'c_sides', 790, '🍗', 10, 'Buffalo glaze, ranch dip.', [{ inventoryId: 'i_chicken', qty: 0.25 }], ['spicy']),
    m('m_boba', 'Brown Sugar Boba', 'c_drinks', 650, '🧋', 4, 'Tiger stripes, fresh milk, chewy pearls.', [{ inventoryId: 'i_milk', qty: 0.25 }, { inventoryId: 'i_tea', qty: 0.04 }], ['trending']),
    m('m_mojito', 'Mint Margarita', 'c_drinks', 390, '🍹', 3, 'Frozen mint & lime slush.'),
    m('m_latte', 'Iced Spanish Latte', 'c_drinks', 550, '🧊', 4, 'Double espresso, condensed milk, ice.', [{ inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_lava', 'Molten Lava Cake', 'c_dessert', 690, '🍫', 9, 'Gooey centre, vanilla scoop.', [{ inventoryId: 'i_choc', qty: 0.08 }], ['bestseller']),
    m('m_donut', 'Biscoff Donut Stack', 'c_dessert', 590, '🍩', 5, 'Three mini donuts, biscoff drizzle.'),
  ];

  const customers = [
    { id: 'cu1', name: 'Zara Khan', phone: '03001234567', email: 'zara@mail.com', visits: 12, totalSpent: 28450, points: 284, lastVisit: iso(60 * 24), tags: ['VIP', 'Boba lover'], notes: 'Prefers terrace.' },
    { id: 'cu2', name: 'Hassan Ali', phone: '03111234567', email: '', visits: 4, totalSpent: 7690, points: 76, lastVisit: iso(60 * 72), tags: ['Delivery'], notes: '' },
    { id: 'cu3', name: 'Mehak & Fahad', phone: '03211234567', email: '', visits: 7, totalSpent: 15300, points: 153, lastVisit: iso(60 * 30), tags: ['Couple', 'Date night'], notes: 'Anniversary in Dec.' },
  ];

  const feedback = [
    { id: 'f1', tableId: 't3', orderId: null, rating: 5, food: 5, service: 5, ambience: 4, comment: 'Smash burger was outstanding.', name: 'Zara', phone: '', redirectedToGoogle: true, createdAt: iso(300) },
    { id: 'f2', tableId: 't6', orderId: null, rating: 3, food: 4, service: 2, ambience: 4, comment: 'Food good but waited long for the bill.', name: 'Anon', phone: '', redirectedToGoogle: false, createdAt: iso(900) },
  ];

  // Some historical completed orders for charts
  const orders = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let code = 1000;
  for (let d = 6; d >= 0; d--) {
    const count = 6 + Math.floor(Math.random() * 8);
    for (let k = 0; k < count; k++) {
      const items = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => {
        const mi = pick(menu);
        return { id: token(), menuId: mi.id, name: mi.name, emoji: mi.emoji, price: mi.price, qty: 1 + Math.floor(Math.random() * 2), notes: '', done: true };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const tax = Math.round(subtotal * 0.16);
      const created = new Date(Date.now() - d * 86400000 - Math.random() * 8 * 3600000).toISOString();
      const type = pick(['dine-in', 'dine-in', 'dine-in', 'takeaway', 'delivery']);
      orders.push({
        id: 'o_hist_' + code, code: ++code, type, source: pick(['qr', 'pos']),
        tableId: type === 'dine-in' ? pick(tables).id : null, sessionId: null,
        customer: { name: pick(['Walk-in', 'Zara Khan', 'Hassan Ali', 'Guest']), phone: '', address: '', location: null },
        items, subtotal, tax, discount: 0, total: subtotal + tax,
        status: 'completed', statusHistory: [{ status: 'completed', at: created, by: 'system' }],
        paymentStatus: 'paid', paymentMethod: pick(['cash', 'card', 'wallet']),
        delay: null, delays: [], eta: created, riderId: null, publicToken: token(),
        notes: '', createdAt: created, updatedAt: created,
      });
    }
  }

  const expenses = [
    { id: 'e1', title: 'Electricity bill', amount: 45000, category: 'Utilities', date: iso(60 * 24 * 3) },
    { id: 'e2', title: 'Gas refill', amount: 12000, category: 'Utilities', date: iso(60 * 24 * 2) },
    { id: 'e3', title: 'Staff snacks', amount: 3500, category: 'Misc', date: iso(60 * 24) },
  ];

  const payroll = [
    { id: 'pr_1', userId: 'u_manager', month: new Date().toISOString().slice(0, 7), baseSalary: 85000, bonus: 5000, overtime: 0, deductions: 0, netPay: 90000, status: 'paid', paymentMethod: 'bank', paidAt: iso(60 * 24 * 2), paidBy: 'Ayesha Admin', notes: 'On-time monthly salary' },
    { id: 'pr_2', userId: 'u_kitchen', month: new Date().toISOString().slice(0, 7), baseSalary: 65000, bonus: 3000, overtime: 4000, deductions: 0, netPay: 72000, status: 'pending', paymentMethod: 'bank', paidAt: null, paidBy: null, notes: 'Weekend rush overtime' },
    { id: 'pr_3', userId: 'u_waiter', month: new Date().toISOString().slice(0, 7), baseSalary: 42000, bonus: 2500, overtime: 1500, deductions: 0, netPay: 46000, status: 'pending', paymentMethod: 'cash', paidAt: null, paidBy: null, notes: 'Top service rating bonus' },
    { id: 'pr_4', userId: 'u_rider1', month: new Date().toISOString().slice(0, 7), baseSalary: 38000, bonus: 2000, overtime: 2000, deductions: 0, netPay: 42000, status: 'pending', paymentMethod: 'wallet', paidAt: null, paidBy: null, notes: 'Fuel & delivery allowance' },
  ];

  const inMins = (m) => new Date(Date.now() + m * 60000).toISOString();
  const deals = [
    {
      id: 'd_smash_combo',
      title: 'Double Smash & Boba Combo',
      description: 'Double Smash Burger, Loaded Fries, and Brown Sugar Boba at a special bundle price.',
      badge: 'Combo Deal',
      items: [{ menuId: 'm_smash', qty: 1 }, { menuId: 'm_fries', qty: 1 }, { menuId: 'm_boba', qty: 1 }],
      dealPrice: 1890,
      image: '',
      active: true,
      scheduleEnabled: true,
      startAt: iso(30),
      endAt: inMins(60 * 6),
    },
    {
      id: 'd_date_night',
      title: 'Date Night Pizza & Lava Bundle',
      description: 'Chicken Tikka Pizza, 2 Iced Spanish Lattes, and Molten Lava Cake for two.',
      badge: 'Couples Special',
      items: [{ menuId: 'm_tikka', qty: 1 }, { menuId: 'm_latte', qty: 2 }, { menuId: 'm_lava', qty: 1 }],
      dealPrice: 2590,
      image: '',
      active: true,
      scheduleEnabled: true,
      startAt: inMins(45),
      endAt: inMins(60 * 8),
    },
  ];

  return {
    settings: {
      restaurantName: 'VibeDine',
      tagline: 'Modern Dining & Kitchen OS',
      currency: 'Rs',
      taxRate: 16,
      serviceCharge: 0,
      googlePlaceId: '',
      googleReviewUrl: '',
      publicBaseUrl: '',
      location: HQ,
      address: 'MM Alam Road, Gulberg III, Lahore',
      phone: '042-000-VIBE',
      deliveryFee: 150,
      wifi: 'VibeDine_Guest / eatvibe2026',
    },
    users, tables, categories, menu, deals, inventory, suppliers,
    stockMovements: [], orders, orderCounter: code,
    requests: [], feedback, customers, expenses, payroll,
  };
}
