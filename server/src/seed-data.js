import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const token = () => crypto.randomBytes(6).toString('hex');
const hash = (p) => bcrypt.hashSync(p, 8);
const iso = (minsAgo = 0) => new Date(Date.now() - minsAgo * 60000).toISOString();

export function buildSeed() {
  // Street 9, Shop 9, Sector C, DHA Phase 6, Lahore, 54000, Pakistan
  const HQ = { lat: 31.4625, lng: 74.4458 };

  const users = [
    { id: 'u_admin', name: 'Ayesha Admin', username: 'admin', passwordHash: hash('admin123'), role: 'admin', active: true, phone: '+92 322 4466644', avatar: 'A' },
    { id: 'u_manager', name: 'Bilal Manager', username: 'manager', passwordHash: hash('manager123'), role: 'manager', active: true, phone: '0300-0000002', avatar: 'B' },
    { id: 'u_waiter', name: 'Sara Barista', username: 'waiter', passwordHash: hash('waiter123'), role: 'waiter', active: true, phone: '0300-0000003', avatar: 'S' },
    { id: 'u_kitchen', name: 'Chef Hamza', username: 'kitchen', passwordHash: hash('kitchen123'), role: 'kitchen', active: true, phone: '0300-0000004', avatar: 'H' },
    { id: 'u_rider1', name: 'Ali Rider', username: 'rider', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000005', avatar: 'R', riderCode: 'RDR-101', vehicle: 'Honda CD70 · LEB-1234', riderStatus: 'available', location: { lat: HQ.lat + 0.004, lng: HQ.lng - 0.003, updatedAt: iso(1) } },
    { id: 'u_rider2', name: 'Usman Rider', username: 'rider2', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000006', avatar: 'U', riderCode: 'RDR-102', vehicle: 'Yamaha YBR · LEC-5678', riderStatus: 'offline', location: { lat: HQ.lat - 0.006, lng: HQ.lng + 0.005, updatedAt: iso(30) } },
  ];

  const zones = ['Coffee Bar', 'Coffee Bar', 'Coffee Bar', 'Indoor Nook', 'Indoor Nook', 'Indoor Nook', 'Outdoor Patio', 'Outdoor Patio', 'Roastery Corner', 'Community Table'];
  const tables = zones.map((zone, i) => ({
    id: `t${i + 1}`,
    number: i + 1,
    name: `Table ${i + 1}`,
    seats: [2, 2, 4, 4, 4, 6, 2, 4, 6, 4][i],
    zone,
    token: `ydc_table_${i + 1}`,
    status: 'free',
    sessionId: null,
    sessionStartedAt: null,
  }));

  // Official Tribal Cafe Menu Categories (tribal.cafe/menu/)
  const categories = [
    { id: 'c_basics', name: 'The Basics', emoji: '' },
    { id: 'c_v60', name: 'V60 · Pour Over', emoji: '' },
    { id: 'c_signatures', name: 'Signatures', emoji: '' },
    { id: 'c_rituals', name: 'The Rituals', emoji: '' },
    { id: 'c_winter', name: 'Winter Specials', emoji: '' },
    { id: 'c_matcha', name: 'Matcha Fusions', emoji: '' },
    { id: 'c_non_coffee', name: 'Non-Coffee', emoji: '' },
    { id: 'c_deli', name: 'Deli', emoji: '' },
    { id: 'c_desserts', name: 'Desserts', emoji: '' },
    { id: 'c_gift_shop', name: 'Gift Shop', emoji: '' },
  ];

  const inventory = [
    { id: 'i_beans', name: 'In-House Roasted Specialty Espresso Beans', unit: 'kg', stock: 22, minStock: 5, costPerUnit: 4600, supplierId: 's_roaster' },
    { id: 'i_single', name: 'Costa Rican Single Origin Beans', unit: 'kg', stock: 10, minStock: 3, costPerUnit: 6200, supplierId: 's_roaster' },
    { id: 'i_milk', name: 'Fresh Whole Milk', unit: 'L', stock: 48, minStock: 12, costPerUnit: 230, supplierId: 's_dairy' },
    { id: 'i_coconut', name: 'Coconut Milk & Coconut Water', unit: 'L', stock: 16, minStock: 4, costPerUnit: 540, supplierId: 's_dairy' },
    { id: 'i_matcha', name: 'Ceremonial Grade Matcha', unit: 'kg', stock: 3.5, minStock: 1, costPerUnit: 9800, supplierId: 's_roaster' },
    { id: 'i_choc', name: 'Artisanal Dark & Milk Chocolate', unit: 'kg', stock: 10, minStock: 2, costPerUnit: 2900, supplierId: 's_bakery' },
    { id: 'i_syrup', name: 'House Syrups, Saffron & Pistachio Paste', unit: 'L', stock: 16, minStock: 4, costPerUnit: 2100, supplierId: 's_roaster' },
    { id: 'i_bread', name: 'Sourdough & Seeded House Bagels', unit: 'pcs', stock: 42, minStock: 12, costPerUnit: 190, supplierId: 's_bakery' },
    { id: 'i_cheese', name: 'Artisan Melting Cheese Blend', unit: 'kg', stock: 12, minStock: 3, costPerUnit: 1650, supplierId: 's_kitchen' },
    { id: 'i_tea', name: 'Assam Karak Tea & Herbal Infusions', unit: 'kg', stock: 8, minStock: 2, costPerUnit: 1800, supplierId: 's_kitchen' },
  ];

  const suppliers = [
    { id: 's_roaster', name: 'Tribal In-House Roastery', phone: '+92 322 4466644', email: 'operations@tribal.cafe', category: 'Roastery & Matcha' },
    { id: 's_dairy', name: 'Fresh Valley Dairy', phone: '042-555-666', email: 'hello@freshvalley.pk', category: 'Dairy' },
    { id: 's_bakery', name: 'Tribal Artisanal Bakehouse', phone: '+92 322 4466644', email: 'operations@tribal.cafe', category: 'Bakery & Desserts' },
    { id: 's_kitchen', name: 'Prime Deli Provisions', phone: '042-333-444', email: 'supply@primeprovisions.pk', category: 'Deli & Tea' },
  ];

  const m = (id, name, categoryId, price, prepTime, image, description, recipe = [], tags = []) => ({
    id, name, categoryId, price, emoji: '', prepTime, image, description, recipe, tags, available: true,
  });

  // Official Tribal Cafe Complete Menu (All 58 Items, Exact PKR Prices, Official Descriptions & Photos from tribal.cafe)
  const menu = [
    // ── THE BASICS (Classic Espresso Drinks) ──
    m('m_espresso', 'Espresso', 'c_basics', 450, 3, '/tribal/items/espresso.webp', '36 grams. No compromise. The whole cup in two sips.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_americano', 'Americano', 'c_basics', 550, 3, '/tribal/items/americano.webp', 'Espresso and water. Steam rising. Nothing else needed.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_cortado', 'Cortado', 'c_basics', 650, 4, '/tribal/items/cortado.webp', 'Equal parts espresso. Equal parts milk. Nothing tipped either way.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.12 }]),
    m('m_flat_white', 'Flat White', 'c_basics', 750, 4, '/tribal/items/flat-white.webp', "Stronger than a latte. Smaller than you'd expect. Exactly right.", [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }]),
    m('m_cappuccino', 'Cappuccino', 'c_basics', 750, 4, '/tribal/items/cappuccino.webp', 'Bold underneath. Cloud on top. The classic for a reason.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }], ['bestseller']),
    m('m_latte', 'Latte', 'c_basics', 750, 4, '/tribal/items/latte.webp', "The one everyone comes back to. There's a reason for that.", [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),

    // ── V60 · POUR OVER ──
    m('m_costa_rican_v60', 'Costa Rican Single Origin', 'c_v60', 1100, 6, '/tribal/items/costa-rican-single-origin.webp', 'Single origin. Single focus. Every variable dialled in.', [{ inventoryId: 'i_single', qty: 0.022 }], ['single origin']),

    // ── SIGNATURES ──
    m('m_pistachio_saffron_latte', 'Pistachio Saffron Latte', 'c_signatures', 800, 5, '/tribal/items/pistachio-saffron-latte.webp', 'Crushed pistachios. Saffron threads. A latte that means it.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['bestseller']),
    m('m_shaken_espresso', 'The Shaken Espresso', 'c_signatures', 900, 4, '/tribal/items/the-shaken-espresso.webp', 'Double espresso, shaken hard. Milk poured slow. Let it drip.', [{ inventoryId: 'i_beans', qty: 0.025 }, { inventoryId: 'i_milk', qty: 0.18 }], ['bestseller']),
    m('m_tribal_special', 'The Tribal Special', 'c_signatures', 800, 5, '/tribal/items/the-tribal-special.webp', 'Pistachio, saffron & cinnamon with steamed milk and a double shot. Our secret, served hot.', [{ inventoryId: 'i_beans', qty: 0.025 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['signature']),
    m('m_orange_honey_espresso', 'Orange Honey Espresso', 'c_signatures', 900, 4, '/tribal/items/orange-honey-espresso.webp', 'Double espresso over honey, fresh orange juice and sparkling water. Iced, layered, alive.', [{ inventoryId: 'i_beans', qty: 0.025 }, { inventoryId: 'i_syrup', qty: 0.02 }], ['trending']),
    m('m_coconut_espresso', 'Coconut Espresso', 'c_signatures', 680, 4, '/tribal/items/coconut-espresso.webp', 'The tropics meet the shot. Double shot of espresso poured over cool coconut water, served on ice.', [{ inventoryId: 'i_beans', qty: 0.025 }, { inventoryId: 'i_coconut', qty: 0.2 }]),

    // ── THE RITUALS (Flavoured Lattes) ──
    m('m_spanish_latte', 'Spanish Latte', 'c_rituals', 750, 4, '/tribal/items/spanish-latte.webp', 'Condensed milk at the base. Espresso on top. Nothing in between needs fixing.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_cookie_butter_latte', 'Cookie Butter Latte', 'c_rituals', 750, 5, '/tribal/items/cookie-butter-latte.webp', 'Spiced, buttery, and completely impossible to put down.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['trending']),
    m('m_mocha', 'Mocha', 'c_rituals', 750, 4, '/tribal/items/mocha.webp', 'Espresso and chocolate. The partnership that never fails.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_saffron_latte', 'Saffron Latte', 'c_rituals', 850, 5, '/tribal/items/saffron-latte.webp', 'Floral, warm, and unlike anything else on the menu.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_butterscotch_latte', 'Butterscotch Latte', 'c_rituals', 850, 4, '/tribal/items/butterscotch-latte.webp', 'Golden, buttery, and warm all the way through.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_hazelnut_latte', 'Hazelnut Latte', 'c_rituals', 850, 4, '/tribal/items/hazelnut-latte.webp', 'Toasted, nutty, and smooth from the very first sip.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_toffee_nut_latte', 'Toffee Nut Latte', 'c_rituals', 850, 4, '/tribal/items/toffee-nut-latte.webp', 'Buttery toffee. Toasted nut. A latte that commits fully.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_french_vanilla_latte', 'French Vanilla Latte', 'c_rituals', 850, 4, '/tribal/items/french-vanilla-latte.webp', 'Smooth, sweet, and familiar in all the right ways.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_cinnamon_latte', 'Cinnamon Latte', 'c_rituals', 850, 4, '/tribal/items/cinnamon-latte.webp', "Warm spice, cold cup. The kind of comfort that doesn't ask permission.", [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.02 }]),

    // ── WINTER SPECIALS ──
    m('m_gingerbread_latte', 'Gingerbread Latte', 'c_winter', 1200, 5, '/tribal/items/gingerbread-latte.webp', 'Rich espresso, velvety milk, and warm gingerbread spices.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['seasonal']),
    m('m_coconut_latte', 'Coconut Latte', 'c_winter', 1000, 5, '/tribal/items/coconut-latte.webp', 'Rich espresso, creamy milk, and delicate coconut. Lightly tropical.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_coconut', qty: 0.22 }]),
    m('m_salted_caramel_latte', 'Salted Caramel Latte', 'c_winter', 1000, 5, '/tribal/items/salted-caramel-latte.webp', 'Buttery caramel, steamed milk, and a touch of sea salt.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['bestseller']),
    m('m_hot_chocolate', 'Hot Chocolate', 'c_winter', 1200, 5, '/tribal/items/hot-chocolate.webp', 'Chocolate and warm, creamy milk. Smooth and indulgent.', [{ inventoryId: 'i_milk', qty: 0.24 }, { inventoryId: 'i_choc', qty: 0.045 }], ['bestseller']),

    // ── MATCHA FUSIONS (Premium Ceremonial Matcha) ──
    m('m_classic_matcha', 'The Classic Matcha', 'c_matcha', 900, 4, '/tribal/items/the-classic-matcha.webp', 'Hot or iced. Latte art or ice cold. Matcha, done right.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_coconut_cloud_matcha', 'Coconut Cloud Matcha', 'c_matcha', 1100, 5, '/tribal/items/coconut-cloud-matcha.jpg', 'Vivid green on top. Coconut water all the way down.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_coconut', qty: 0.22 }], ['trending']),
    m('m_pistachio_saffron_matcha', 'Pistachio & Saffron Matcha', 'c_matcha', 1000, 5, '/tribal/items/pistachio-saffron-matcha.webp', 'Three of the most distinct flavours in the world. One cold cup.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['signature']),
    m('m_berry_matcha', 'Berry Matcha', 'c_matcha', 1000, 5, '/tribal/items/berry-matcha.webp', 'Bold berries. Ceremonial matcha. Bright from the first sip.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_rose_honey_matcha', 'Rose & Honey Matcha', 'c_matcha', 1000, 5, '/tribal/items/rose-honey-matcha.webp', 'Floral rose. Raw honey. Matcha underneath it all.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_mango_matcha', 'Mango Matcha', 'c_matcha', 1000, 5, '/tribal/items/mango-matcha.webp', 'Tropical fruit. Ceremonial matcha. Louder than it looks.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_lavender_matcha', 'Lavender Matcha', 'c_matcha', 1000, 5, '/tribal/items/lavender-matcha.webp', 'Floral, earthy, and quietly unlike anything else.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_vanilla_matcha', 'Vanilla Matcha', 'c_matcha', 1000, 4, '/tribal/items/vanilla-matcha.webp', 'Earthy matcha. Soft vanilla. Two things that needed to meet.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.02 }]),

    // ── NON-COFFEE (Iced Teas & Karak Chai) ──
    m('m_karak_chai', 'Tribal Karak Chai', 'c_non_coffee', 450, 5, '/tribal/items/tribal-karak-chai.webp', 'Strong tea, whole milk, spice that stays. The street in a glass.', [{ inventoryId: 'i_tea', qty: 0.015 }, { inventoryId: 'i_milk', qty: 0.2 }], ['bestseller']),
    m('m_lemongrass_iced_tea', 'Lemongrass Iced Tea', 'c_non_coffee', 700, 3, '/tribal/items/lemongrass-iced-tea.webp', "Light, cold, and faintly herbal. The cleanse you didn't plan for.", [{ inventoryId: 'i_tea', qty: 0.012 }, { inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_peach_iced_tea', 'Peach Iced Tea', 'c_non_coffee', 700, 3, '/tribal/items/peach-iced-tea.webp', 'Cold, fruity, and quietly refreshing.', [{ inventoryId: 'i_tea', qty: 0.012 }, { inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── DELI (Gourmet Café Food) ──
    m('m_cheese_toasty', 'House Special Cheese Toasty', 'c_deli', 375, 7, '/tribal/items/house-special-cheese-toasty.webp', "Toasted until golden. Cheese until it runs. That's the whole brief.", [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_cheese', qty: 0.08 }], ['bestseller']),
    m('m_house_bagel', 'House Bagel', 'c_deli', 550, 6, '/tribal/items/house-bagel.webp', 'Golden, seeded, and baked the way a bagel should be.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_cheese', qty: 0.05 }], ['bestseller']),

    // ── DESSERTS (Artisanal Café Sweets) ──
    m('m_fudge_cake', 'Triple Chocolate Fudge Cake', 'c_desserts', 1000, 4, '/tribal/items/triple-chocolate-fudge-cake.webp', 'Three layers. Three chocolates. The one you order for a reason.', [{ inventoryId: 'i_choc', qty: 0.07 }], ['bestseller']),
    m('m_fudge_brownie', 'Chocolate Fudge Brownie', 'c_desserts', 650, 4, '/tribal/items/chocolate-fudge-brownie.webp', 'Dense, dark, and unapologetically rich.', [{ inventoryId: 'i_choc', qty: 0.05 }], ['bestseller']),
    m('m_espresso_brownie', 'Espresso Brownie', 'c_desserts', 650, 4, '/tribal/items/espresso-brownie.webp', 'The brownie for coffee people. Dark, bold, and completely serious.', [{ inventoryId: 'i_choc', qty: 0.05 }, { inventoryId: 'i_beans', qty: 0.01 }]),
    m('m_nutella_brownie', 'Nutella Brownie', 'c_desserts', 650, 4, '/tribal/items/nutella-brownie.webp', 'A proper brownie. Then Nutella drizzled over it without apology.', [{ inventoryId: 'i_choc', qty: 0.05 }]),
    m('m_triple_choc_cookie', 'Triple Chocolate Cookie', 'c_desserts', 650, 3, '/tribal/items/triple-chocolate-cookie.webp', 'Three chocolates. One cookie. No holding back.', [{ inventoryId: 'i_choc', qty: 0.04 }]),
    m('m_choc_chip_cookie', 'Chocolate Chip Cookie', 'c_desserts', 650, 3, '/tribal/items/chocolate-chip-cookie.webp', 'Thick, golden, and loaded with chocolate. The one that started it all.', [{ inventoryId: 'i_choc', qty: 0.04 }], ['bestseller']),
    m('m_original_donut', 'Original Glazed Donut', 'c_desserts', 450, 3, '/tribal/items/original-glazed-donut.webp', 'No extras. No toppings. Just the donut, done perfectly.', []),
    m('m_choc_donut', 'Chocolate Glazed Donut', 'c_desserts', 450, 3, '/tribal/items/chocolate-glazed-donut.webp', 'Everything the original is. Then chocolate happened.', [{ inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_nutella_donut', 'Nutella Drizzled Original Donut', 'c_desserts', 450, 3, '/tribal/items/nutella-drizzled-original-donut.webp', 'The original, but Nutella got involved. No complaints.', [{ inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_oreo_donut', 'Oreo Donut', 'c_desserts', 450, 3, '/tribal/items/oreo-donut.webp', 'Soft dough, Oreo all over it. The crowd pleaser, every time.', [], ['trending']),

    // ── GIFT SHOP (Tribal Coffee Club Merch) ──
    m('m_tee_back', 'Tribal Coffee Club Back Print Tee', 'c_gift_shop', 4000, 2, '/tribal/items/tribal-coffee-club-back-print-tee.webp', 'Our café on your back. Olive green, cream print, club members only.', []),
    m('m_tee_emb', 'Tribal Coffee Club Embroidered Tee', 'c_gift_shop', 4000, 2, '/tribal/items/tribal-coffee-club-embroidered-tee.webp', 'Small logo. Big club energy. Soft brown, stitched with care.', []),
    m('m_crew_espresso', 'The Espresso Society Embroidered Crewneck', 'c_gift_shop', 6500, 2, '/tribal/items/espresso-society-embroidered-crewneck.webp', 'Deep green. Soft and heavy. One espresso more.', []),
    m('m_crew_more', 'More Coffee Crewneck', 'c_gift_shop', 6500, 2, '/tribal/items/more-coffee-crewneck.webp', 'Bold words. A cheeky cup. For anyone who wants more.', []),
    m('m_crew_ritual', 'The Daily Ritual Back Print Crewneck', 'c_gift_shop', 6500, 2, '/tribal/items/the-daily-ritual-back-print-crewneck.webp', 'Your daily coffee, worn on your back. Rich brown, cream print.', []),
    m('m_cap_meet', 'Meet Me at Tribal, Obviously Cap', 'c_gift_shop', 3500, 2, '/tribal/items/meet-me-at-tribal-obviously-cap.webp', 'Where else would we meet? Obviously, Tribal.', []),
    m('m_cap_decaf', "Decaf? I Don't Know Her Cap", 'c_gift_shop', 3500, 2, '/tribal/items/decaf-i-dont-know-her-cap.webp', 'For people who only drink the real thing.', []),
    m('m_cap_espresso', 'Espresso Yourself Cap', 'c_gift_shop', 3500, 2, '/tribal/items/espresso-yourself-cap.webp', 'Forest green. Stitched slogan. Say it with your cap.', []),
    m('m_cup_carrier', 'The Usual, Please Cup Carrier', 'c_gift_shop', 3000, 2, '/tribal/items/the-usual-please-cup-carrier.webp', 'Your usual order, with a strap. Carry it in style.', []),
    m('m_everyday_tote', 'Tribal Everyday Tote', 'c_gift_shop', 4500, 2, '/tribal/items/tribal-everyday-tote.webp', 'Soft sage green. Big Tribal logo. Made for everyday carrying.', []),
  ];

  const customers = [
    { id: 'cu1', name: 'Mahnoor Khan', phone: '03001234567', email: 'mahnoor@mail.com', visits: 14, totalSpent: 24800, points: 248, lastVisit: iso(60 * 24), tags: ['VIP', 'DHA Phase 6'], notes: 'Loves winter coffee & outdoor patio.' },
    { id: 'cu2', name: 'Moosa Saeed', phone: '03111234567', email: '', visits: 8, totalSpent: 14250, points: 142, lastVisit: iso(60 * 48), tags: ['Takeaway Regular'], notes: 'Orders Shaken Espresso to go.' },
    { id: 'cu3', name: 'Reem Shafaqat', phone: '03211234567', email: '', visits: 9, totalSpent: 16900, points: 169, lastVisit: iso(60 * 30), tags: ['Double Shot', 'Matcha'], notes: 'Prefers Pistachio Saffron Latte & Brownies.' },
  ];

  const feedback = [
    { id: 'f1', tableId: 't3', orderId: null, rating: 5, food: 5, service: 5, ambience: 5, comment: 'Love Tribal Cafe for their coffee and service. Very friendly staff and love the interior & outdoor area.', name: 'Mahnoor Khan', phone: '', redirectedToGoogle: true, createdAt: iso(300) },
    { id: 'f2', tableId: 't6', orderId: null, rating: 5, food: 5, service: 5, ambience: 5, comment: 'Great vibe and such a nice place to hang with friends and family in DHA Phase 6!', name: 'Moosa Saeed', phone: '', redirectedToGoogle: true, createdAt: iso(900) },
  ];

  // Historical completed orders for analytics charts
  const orders = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const coreMenu = menu.filter((x) => x.categoryId !== 'c_gift_shop');
  let code = 1000;
  for (let d = 6; d >= 0; d--) {
    const count = 6 + Math.floor(Math.random() * 8);
    for (let k = 0; k < count; k++) {
      const items = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => {
        const mi = pick(coreMenu);
        return { id: token(), menuId: mi.id, name: mi.name, emoji: '', image: mi.image || '', price: mi.price, qty: 1 + Math.floor(Math.random() * 2), notes: '', done: true };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const tax = Math.round(subtotal * 0.16);
      const created = new Date(Date.now() - d * 86400000 - Math.random() * 8 * 3600000).toISOString();
      const type = pick(['dine-in', 'dine-in', 'takeaway', 'takeaway', 'delivery']);
      orders.push({
        id: 'o_hist_' + code, code: ++code, type, source: pick(['qr', 'pos']),
        tableId: type === 'dine-in' ? pick(tables).id : null, sessionId: null,
        customer: { name: pick(['Walk-in', 'Mahnoor Khan', 'Moosa Saeed', 'Reem Shafaqat']), phone: '', address: '', location: null },
        items, subtotal, tax, discount: 0, total: subtotal + tax,
        status: 'completed', statusHistory: [{ status: 'completed', at: created, by: 'system' }],
        paymentStatus: 'paid', paymentMethod: pick(['cash', 'card', 'wallet']),
        delay: null, delays: [], eta: created, riderId: null, publicToken: token(),
        notes: '', createdAt: created, updatedAt: created,
      });
    }
  }

  const expenses = [
    { id: 'e1', title: 'La Marzocco espresso maintenance', amount: 18500, category: 'Equipment', date: iso(60 * 24 * 3) },
    { id: 'e2', title: 'DHA Phase 6 Sector C utilities', amount: 42000, category: 'Utilities', date: iso(60 * 24 * 2) },
    { id: 'e3', title: 'Insulated takeaway cups & lids', amount: 16500, category: 'Packaging', date: iso(60 * 24) },
  ];

  const payroll = [
    { id: 'pr_1', userId: 'u_manager', month: new Date().toISOString().slice(0, 7), baseSalary: 85000, bonus: 5000, overtime: 0, deductions: 0, netPay: 90000, status: 'paid', paymentMethod: 'bank', paidAt: iso(60 * 24 * 2), paidBy: 'Ayesha Admin', notes: 'On-time monthly salary' },
    { id: 'pr_2', userId: 'u_kitchen', month: new Date().toISOString().slice(0, 7), baseSalary: 65000, bonus: 3000, overtime: 4000, deductions: 0, netPay: 72000, status: 'pending', paymentMethod: 'bank', paidAt: null, paidBy: null, notes: 'Late-night shift overtime' },
    { id: 'pr_3', userId: 'u_waiter', month: new Date().toISOString().slice(0, 7), baseSalary: 42000, bonus: 2500, overtime: 1500, deductions: 0, netPay: 46000, status: 'pending', paymentMethod: 'cash', paidAt: null, paidBy: null, notes: 'Head barista rating bonus' },
    { id: 'pr_4', userId: 'u_rider1', month: new Date().toISOString().slice(0, 7), baseSalary: 38000, bonus: 2000, overtime: 2000, deductions: 0, netPay: 42000, status: 'pending', paymentMethod: 'wallet', paidAt: null, paidBy: null, notes: 'DHA Phase 6 delivery allowance' },
  ];

  const inMins = (m) => new Date(Date.now() + m * 60000).toISOString();
  const deals = [
    {
      id: 'd_dha_takeaway_run',
      title: 'DHA Phase 6 Takeaway Run',
      description: 'The Shaken Espresso paired with our warm seeded House Bagel — built to travel cleanly on the go.',
      badge: 'Takeaway Duo',
      items: [{ menuId: 'm_shaken_espresso', qty: 1 }, { menuId: 'm_house_bagel', qty: 1 }],
      dealPrice: 1250,
      image: '/tribal/items/the-shaken-espresso.webp',
      active: true,
      scheduleEnabled: false,
      startAt: null,
      endAt: null,
    },
    {
      id: 'd_tribal_signature_ritual',
      title: 'Tribal Signature & Fudge Ritual',
      description: 'Pistachio Saffron Latte, The Tribal Special, and a Chocolate Fudge Brownie.',
      badge: 'House Favourite',
      items: [{ menuId: 'm_pistachio_saffron_latte', qty: 1 }, { menuId: 'm_tribal_special', qty: 1 }, { menuId: 'm_fudge_brownie', qty: 1 }],
      dealPrice: 1950,
      image: '/tribal/items/pistachio-saffron-latte.webp',
      active: true,
      scheduleEnabled: false,
      startAt: null,
      endAt: null,
    },
    {
      id: 'd_winter_toasty_two',
      title: 'Winter Specials & Toasty for Two',
      description: 'Gingerbread Latte, Salted Caramel Latte, and a golden House Special Cheese Toasty.',
      badge: 'Winter Special',
      items: [{ menuId: 'm_gingerbread_latte', qty: 1 }, { menuId: 'm_salted_caramel_latte', qty: 1 }, { menuId: 'm_cheese_toasty', qty: 1 }],
      dealPrice: 2190,
      image: '/tribal/items/gingerbread-latte.webp',
      active: true,
      scheduleEnabled: true,
      startAt: iso(30),
      endAt: inMins(60 * 10),
    },
  ];

  return {
    settings: {
      restaurantName: 'Tribal',
      tagline: 'Specialty Coffee · DHA Phase 6',
      currency: 'Rs',
      taxRate: 16,
      serviceCharge: 0,
      googlePlaceId: '',
      googleReviewUrl: 'https://www.google.com/maps/search/?api=1&query=Tribal+Coffee+Co.+Shop+9+Sector+C+DHA+Phase+6+Lahore',
      publicBaseUrl: '',
      location: HQ,
      address: 'Street 9, Shop 9, Sector C, DHA Phase 6, Lahore, 54000, Pakistan',
      phone: '+92 322 4466644',
      email: 'operations@tribal.cafe',
      hours: 'Mon–Wed: 10:00 AM – 2:00 AM · Thu–Sun: 10:00 AM – 3:00 AM',
      deliveryFee: 150,
      wifi: 'Tribal_Guest / specialtycoffee',
    },
    users, tables, categories, menu, deals, inventory, suppliers,
    stockMovements: [], orders, orderCounter: code,
    requests: [], feedback, customers, expenses, payroll,
  };
}
