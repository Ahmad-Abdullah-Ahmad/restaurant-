import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const token = () => crypto.randomBytes(6).toString('hex');
const hash = (p) => bcrypt.hashSync(p, 8);
const iso = (minsAgo = 0) => new Date(Date.now() - minsAgo * 60000).toISOString();

export function buildSeed() {
  const HQ = { lat: 31.5204, lng: 74.3587 }; // Lahore — change in Settings

  const users = [
    { id: 'u_admin', name: 'Ayesha Admin', username: 'admin', passwordHash: hash('admin123'), role: 'admin', active: true, phone: '0300-0000001', avatar: 'A' },
    { id: 'u_manager', name: 'Bilal Manager', username: 'manager', passwordHash: hash('manager123'), role: 'manager', active: true, phone: '0300-0000002', avatar: 'B' },
    { id: 'u_waiter', name: 'Sara Barista', username: 'waiter', passwordHash: hash('waiter123'), role: 'waiter', active: true, phone: '0300-0000003', avatar: 'S' },
    { id: 'u_kitchen', name: 'Chef Hamza', username: 'kitchen', passwordHash: hash('kitchen123'), role: 'kitchen', active: true, phone: '0300-0000004', avatar: 'H' },
    { id: 'u_rider1', name: 'Ali Rider', username: 'rider', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000005', avatar: 'R', riderCode: 'RDR-101', vehicle: 'Honda CD70 · LEB-1234', riderStatus: 'available', location: { lat: HQ.lat + 0.004, lng: HQ.lng - 0.003, updatedAt: iso(1) } },
    { id: 'u_rider2', name: 'Usman Rider', username: 'rider2', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000006', avatar: 'U', riderCode: 'RDR-102', vehicle: 'Yamaha YBR · LEC-5678', riderStatus: 'offline', location: { lat: HQ.lat - 0.006, lng: HQ.lng + 0.005, updatedAt: iso(30) } },
  ];

  const zones = ['Coffee Bar', 'Coffee Bar', 'Coffee Bar', 'Lounge', 'Lounge', 'Lounge', 'Terrace', 'Terrace', 'Study Corner', 'VIP'];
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

  // Official YDC — Your Daily Coffee Menu Categories
  const categories = [
    { id: 'c_classics', name: 'Classics', emoji: '' },
    { id: 'c_signatures', name: 'YDC Signatures', emoji: '' },
    { id: 'c_frappe', name: 'Frappé', emoji: '' },
    { id: 'c_hot_choco', name: 'Hot Chocolate', emoji: '' },
    { id: 'c_matcha', name: 'Matcha', emoji: '' },
    { id: 'c_daiquiris', name: 'Daiquiris', emoji: '' },
    { id: 'c_iced_teas', name: 'Iced Teas', emoji: '' },
    { id: 'c_desserts', name: 'Desserts', emoji: '' },
    { id: 'c_cravings', name: 'Your Daily Cravings', emoji: '' },
    { id: 'c_addons', name: 'Add Ons', emoji: '' },
  ];

  const inventory = [
    { id: 'i_beans', name: 'House Blend Espresso Beans', unit: 'kg', stock: 18, minStock: 5, costPerUnit: 4200, supplierId: 's_roaster' },
    { id: 'i_single', name: 'Single Origin Coffee Beans', unit: 'kg', stock: 10, minStock: 3, costPerUnit: 5400, supplierId: 's_roaster' },
    { id: 'i_milk', name: 'Fresh Whole Milk', unit: 'L', stock: 45, minStock: 12, costPerUnit: 230, supplierId: 's_dairy' },
    { id: 'i_lf_milk', name: 'Lactose Free Milk', unit: 'L', stock: 14, minStock: 4, costPerUnit: 420, supplierId: 's_dairy' },
    { id: 'i_matcha', name: 'Ceremonial Matcha Powder', unit: 'kg', stock: 3, minStock: 1, costPerUnit: 9500, supplierId: 's_roaster' },
    { id: 'i_choc', name: 'Belgian Chocolate & Cocoa', unit: 'kg', stock: 8, minStock: 2, costPerUnit: 2800, supplierId: 's_bakery' },
    { id: 'i_syrup', name: 'Flavoured Syrups & Sauces', unit: 'L', stock: 15, minStock: 4, costPerUnit: 1850, supplierId: 's_roaster' },
    { id: 'i_croissant', name: 'Artisan Butter Croissants', unit: 'pcs', stock: 40, minStock: 12, costPerUnit: 210, supplierId: 's_bakery' },
    { id: 'i_chicken', name: 'Chicken Breast Fillet', unit: 'kg', stock: 16, minStock: 5, costPerUnit: 820, supplierId: 's_kitchen' },
    { id: 'i_pasta', name: 'Artisan Pasta', unit: 'kg', stock: 12, minStock: 3, costPerUnit: 650, supplierId: 's_kitchen' },
  ];

  const suppliers = [
    { id: 's_roaster', name: 'YDC Specialty Roasters', phone: '042-111-932', email: 'roastery@ydccoffee.pk', category: 'Coffee & Matcha' },
    { id: 's_dairy', name: 'Fresh Valley Dairy', phone: '042-555-666', email: 'hello@freshvalley.pk', category: 'Dairy' },
    { id: 's_bakery', name: 'Golden Crust Patisserie', phone: '042-111-222', email: 'orders@goldencrust.pk', category: 'Bakery & Desserts' },
    { id: 's_kitchen', name: 'Prime Kitchen Provisions', phone: '042-333-444', email: 'supply@primeprovisions.pk', category: 'Kitchen' },
  ];

  const m = (id, name, categoryId, price, prepTime, image, description, recipe = [], tags = []) => ({
    id, name, categoryId, price, emoji: '', prepTime, image, description, recipe, tags, available: true,
  });

  // Official YDC — Your Daily Coffee Complete Menu (All 59 Items + Extracted Photos & Exact Prices)
  const menu = [
    // ── CLASSICS (Choose your blend: House Blend Medium Dark Roast / Single Origin Medium Roast) ──
    m('m_espresso', 'Espresso', 'c_classics', 420, 3, '/ydc/items/espresso.jpg', 'Hot 8oz · Concentrated espresso extracted from House Blend or Single Origin beans.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_americano', 'Americano', 'c_classics', 520, 3, '/ydc/items/americano.jpg', 'Hot 8oz: Rs 520 · Cold 12oz: Rs 520 · Classic espresso balanced with hot or chilled water.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_cortado', 'Cortado', 'c_classics', 550, 4, '/ydc/items/flat_white.jpg', 'Hot 8oz: Rs 550 · Cold 12oz: Rs 690 · Equal parts bold espresso and silky steamed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.12 }]),
    m('m_flat_white', 'Flat White', 'c_classics', 620, 4, '/ydc/items/flat_white.jpg', 'Hot 8oz · Smooth espresso topped with velvety micro-foamed steamed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }]),
    m('m_cappuccino', 'Cappuccino', 'c_classics', 620, 4, '/ydc/items/cappuccino.jpg', 'Hot 8oz · Traditional espresso with steamed milk and a rich layer of foam.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }], ['bestseller']),
    m('m_latte', 'Latte', 'c_classics', 620, 4, '/ydc/items/ig_cafe_cups.jpg', 'Hot 8oz: Rs 620 · Cold 12oz: Rs 690 · Creamy espresso latte served hot or over ice.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_spanish_latte', 'Spanish Latte', 'c_classics', 660, 4, '/ydc/items/ig_cafe_cups.jpg', 'Hot 8oz: Rs 660 · Cold 12oz: Rs 720 · Signature sweetened condensed milk espresso latte.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_flavoured_latte', 'Flavoured Latte (Caramel. Hazelnut. Vanilla)', 'c_classics', 680, 4, '/ydc/items/ig_candid_pour.jpg', 'Hot 8oz: Rs 680 · Cold 12oz: Rs 760 · Choice of Caramel, Hazelnut, or Vanilla.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── YDC SIGNATURES ──
    m('m_candid_heaven', 'Candid Heaven Latte', 'c_signatures', 840, 5, '/ydc/items/ig_cup_candid.jpg', 'Hot 8oz: Rs 840 · Cold 12oz: Rs 880 · YDC signature latte with a distinctive house flavour profile.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_floral_pistachio', 'Floral Pistachio', 'c_signatures', 880, 5, '/ydc/items/ig_pistachio_cup.jpg', 'Hot 8oz: Rs 880 · Cold 12oz: Rs 1120 · Creamy pistachio signature latte with delicate floral notes.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['trending']),
    m('m_blueberry_latte', 'Blueberry Latte', 'c_signatures', 960, 5, '/ydc/items/ig_cup_blueberry.jpg', 'Cold 12oz · Iced specialty latte layered with house blueberry compote.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }]),
    m('m_tiramisu_latte', 'Tiramisu Latte', 'c_signatures', 1120, 5, '/ydc/items/tiramisu_latte.jpg', 'Cold 12oz · Dessert-inspired tiramisu latte combining rich espresso and mascarpone cocoa notes.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_dark_mocha', 'Dark Mocha', 'c_signatures', 880, 5, '/ydc/items/dark_mocha.jpg', 'Hot 8oz: Rs 880 · Cold 12oz: Rs 880 · Rich dark chocolate blended with bold espresso and milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_coconut_mocha', 'Coconut Mocha', 'c_signatures', 880, 5, '/ydc/items/coconut_mocha.jpg', 'Hot 8oz: Rs 880 · Cold 12oz: Rs 880 · Espresso, chocolate, and smooth tropical coconut.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_almond_mocha', 'Almond Mocha', 'c_signatures', 880, 5, '/ydc/items/almond_mocha.jpg', 'Hot 8oz: Rs 880 · Cold 12oz: Rs 880 · Nutty almond mocha with espresso and steamed or iced milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_strawberry_wc_mocha', 'Strawberry White Choco Mocha', 'c_signatures', 1120, 5, '/ydc/items/strawberry_wc_mocha.jpg', 'Cold 12oz · Sweet strawberry and white chocolate mocha over chilled espresso.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }], ['trending']),

    // ── FRAPPÉ (Cold 12oz) ──
    m('m_classic_frappe', 'Classic Frappé (Caramel. Hazelnut. Vanilla)', 'c_frappe', 800, 5, '/ydc/items/classic_frappe.jpg', 'Cold 12oz · Blended iced coffee frappé in Caramel, Hazelnut, or Vanilla.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_mocha_frappe', 'Mocha', 'c_frappe', 980, 5, '/ydc/items/mocha_frappe.jpg', 'Cold 12oz · Chocolatey mocha frappé blended with rich cocoa and espresso.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }]),
    m('m_lotus_candy_frappe', 'Lotus Candy', 'c_frappe', 1080, 5, '/ydc/items/lotus_candy_frappe.jpg', 'Cold 12oz · Sweet Lotus Biscoff caramel blended frappé.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }], ['bestseller']),
    m('m_pistachio_frappe', 'Pistachio', 'c_frappe', 1250, 5, '/ydc/items/pistachio_frappe.jpg', 'Cold 12oz · Creamy roasted pistachio blended iced frappé.', [{ inventoryId: 'i_milk', qty: 0.2 }], ['trending']),
    m('m_kitkat_frappe', 'KitKat', 'c_frappe', 1120, 5, '/ydc/items/mocha_frappe.jpg', 'Cold 12oz · Blended chocolate frappé with crispy KitKat wafer.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_choc', qty: 0.03 }]),

    // ── HOT CHOCOLATE ──
    m('m_classic_hc', 'Classic Hot Chocolate', 'c_hot_choco', 750, 4, '/ydc/items/classic_hc.jpg', 'Rich, creamy classic hot chocolate crafted for any time of day.', [{ inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_choc', qty: 0.04 }]),
    m('m_salted_caramel_hc', 'Salted Caramel Hot Chocolate', 'c_hot_choco', 880, 4, '/ydc/items/salted_caramel_hc.jpg', 'Warm, velvety hot chocolate infused with sweet and savory salted caramel.', [{ inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_choc', qty: 0.04 }]),
    m('m_pistachio_whc', 'Pistachio White Hot Chocolate', 'c_hot_choco', 880, 4, '/ydc/items/pistachio_whc.jpg', 'Creamy white hot chocolate blended with rich nutty pistachio.', [{ inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_choc', qty: 0.04 }]),
    m('m_blueberry_whc', 'Blueberry White Hot Chocolate', 'c_hot_choco', 890, 4, '/ydc/items/blueberry_whc.jpg', 'Comforting white hot chocolate finished with a sweet blueberry twist.', [{ inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_choc', qty: 0.04 }]),

    // ── MATCHA (12oz) ──
    m('m_vanilla_matcha', 'Classic Vanilla', 'c_matcha', 940, 4, '/ydc/items/wc_coconut_matcha.jpg', '12oz · Ceremonial matcha whisked with smooth, sweet vanilla milk.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }]),
    m('m_og_strawberry_matcha', 'OG Strawberry', 'c_matcha', 1050, 4, '/ydc/items/og_strawberry_matcha.jpg', '12oz · Original strawberry compote layered with ceremonial matcha.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_wc_coconut_matcha', 'White Choco Coconut', 'c_matcha', 1050, 4, '/ydc/items/wc_coconut_matcha.jpg', '12oz · Matcha layered with white chocolate and tropical coconut.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }]),
    m('m_blueberry_lavender_matcha', 'Blueberry Lavender', 'c_matcha', 1100, 4, '/ydc/items/blueberry_lavender_matcha.jpg', '12oz · Soothing matcha with sweet blueberry and fragrant lavender notes.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.22 }], ['trending']),

    // ── DAIQUIRIS (Cold 12oz) ──
    m('m_strawberry_frost', 'Strawberry Frost', 'c_daiquiris', 660, 4, '/ydc/items/strawberry_frost.jpg', 'Cold 12oz · Chilled strawberry daiquiri cooler with sweet fruity finish.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_melon_wave', 'Melon Wave', 'c_daiquiris', 660, 4, '/ydc/items/tropical_fizz.jpg', 'Cold 12oz · Refreshing chilled melon cooler.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_tropical_fizz', 'Tropical Fizz', 'c_daiquiris', 740, 4, '/ydc/items/tropical_fizz.jpg', 'Cold 12oz · Sparkling daiquiri with a vibrant blend of tropical fruit flavours.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),

    // ── ICED TEAS (Cold 12oz) ──
    m('m_peach_iced_tea', 'Peach Iced Tea', 'c_iced_teas', 520, 3, '/ydc/items/peach_iced_tea.jpg', 'Cold 12oz · Refreshing brewed iced tea infused with sweet juicy peach.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_watermelon_lychee', 'Watermelon Lychee', 'c_iced_teas', 580, 3, '/ydc/items/watermelon_lychee.jpg', 'Cold 12oz · Cool iced tea combining sweet watermelon and exotic lychee.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_mango_berry', 'Mango Berry', 'c_iced_teas', 580, 3, '/ydc/items/mango_berry.jpg', 'Cold 12oz · Iced tea blending tropical mango with mixed berries.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_yuzu_iced_tea', 'Yuzu Iced Tea', 'c_iced_teas', 620, 3, '/ydc/items/yuzu_iced_tea.jpg', 'Cold 12oz · Zesty iced tea featuring bright, tart yuzu citrus.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── DESSERTS ──
    m('m_classic_brownie', 'Classic (Brownie)', 'c_desserts', 520, 4, '/ydc/items/oreo_caramel_brownie.jpg', 'Rich baked chocolate brownie with a crisp top and fudgy centre.', [{ inventoryId: 'i_choc', qty: 0.05 }]),
    m('m_fudge_brownie', 'Fudge (Brownie)', 'c_desserts', 710, 4, '/ydc/items/oreo_caramel_brownie.jpg', 'Extra-dense, decadent chocolate fudge brownie.', [{ inventoryId: 'i_choc', qty: 0.06 }]),
    m('m_oreo_caramel_brownie', 'Oreo And Salted Caramel (Brownie)', 'c_desserts', 760, 4, '/ydc/items/oreo_caramel_brownie.jpg', 'Rich brownie topped with crunchy Oreo pieces and salted caramel swirls.', [{ inventoryId: 'i_choc', qty: 0.06 }], ['bestseller']),
    m('m_double_choco_cookie', 'Double Choco Brown Butter (Cookie)', 'c_desserts', 640, 4, '/ydc/items/oreo_caramel_brownie.jpg', 'Warm brown-butter cookie loaded with double chocolate chunks.', [{ inventoryId: 'i_choc', qty: 0.04 }]),
    m('m_death_by_cookie', 'Death By Cookie', 'c_desserts', 700, 4, '/ydc/items/oreo_caramel_brownie.jpg', 'Indulgent loaded dark & milk chocolate chunk signature cookie.', [{ inventoryId: 'i_choc', qty: 0.05 }]),
    m('m_banana_bread', 'Banana Bread', 'c_desserts', 520, 4, '/ydc/items/banana_bread.jpg', 'Moist, golden-brown banana bread loaf slice baked fresh daily.', []),
    m('m_lotus_cheesecake', 'Lotus Cheesecake (Slice)', 'c_desserts', 700, 4, '/ydc/items/lotus_cheesecake.jpg', 'Creamy cheesecake slice infused with Lotus Biscoff on a spiced cookie crust.', [], ['bestseller']),
    m('m_blueberry_cheesecake', 'Blueberry Cheesecake (Slice)', 'c_desserts', 700, 4, '/ydc/items/blueberry_cheesecake.jpg', 'Classic creamy cheesecake slice topped with vibrant blueberry compote.', []),
    m('m_plain_croissant', 'Plain Croissant', 'c_desserts', 620, 4, '/ydc/items/ig_croissant_latte.jpg', 'Flaky, golden-baked all-butter artisan French croissant.', [{ inventoryId: 'i_croissant', qty: 1 }], ['bestseller']),

    // ── YOUR DAILY CRAVINGS ──
    m('m_ydc_omelette', 'YDC Omelette', 'c_cravings', 920, 10, '/ydc/items/ydc_omelette.jpg', 'YDC house-style fluffy omelette served warm with toasted bread.', []),
    m('m_european_omelette', 'European Omelette', 'c_cravings', 899, 10, '/ydc/items/european_omelette.jpg', 'Classic European folded herb & cheese omelette served with sides.', []),
    m('m_shakshuka', 'Shakshuka', 'c_cravings', 1350, 14, '/ydc/items/ig_shakshuka.jpg', 'Spiced tomato & pepper skillet with baked eggs and crisp garlic bread.', [], ['bestseller']),
    m('m_club_sandwich', 'Club Sandwich', 'c_cravings', 1185, 12, '/ydc/items/club_sandwich.jpg', 'Layered toasted club sandwich with chicken, cheese, fresh greens & house spread.', [{ inventoryId: 'i_chicken', qty: 0.16 }]),
    m('m_croissant_sandwich', 'Croissant Sandwich', 'c_cravings', 1399, 10, '/ydc/items/ig_croissant_sandwich.jpg', 'Flaky butter croissant stuffed with creamy herbed chicken and house dip.', [{ inventoryId: 'i_croissant', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.15 }], ['bestseller']),
    m('m_tuscan_chicken_sandwich', 'Tuscan Chicken Sandwich', 'c_cravings', 1399, 12, '/ydc/items/ig_tuscan_chicken.jpg', 'Grilled Tuscan-seasoned chicken sandwich with creamy herb sauce.', [{ inventoryId: 'i_chicken', qty: 0.18 }]),
    m('m_fajita_pasta', 'Fajita Pasta', 'c_cravings', 1490, 14, '/ydc/items/alfredo_pasta.jpg', 'Spiced fajita chicken, bell peppers & creamy sauce tossed with artisan pasta.', [{ inventoryId: 'i_pasta', qty: 0.16 }, { inventoryId: 'i_chicken', qty: 0.16 }], ['spicy']),
    m('m_alfredo_pasta', 'Alfredo Pasta', 'c_cravings', 1490, 14, '/ydc/items/alfredo_pasta.jpg', 'Velvety parmesan garlic cream sauce tossed with pasta and grilled chicken.', [{ inventoryId: 'i_pasta', qty: 0.16 }, { inventoryId: 'i_chicken', qty: 0.16 }], ['bestseller']),
    m('m_lotus_french_toast', 'Lotus French Toast', 'c_cravings', 1450, 11, '/ydc/items/ig_french_toast.jpg', 'Thick brioche French toast drizzled with warm Lotus Biscoff sauce & crumble.', [], ['trending']),

    // ── ADD ONS ──
    m('m_extra_shot', 'Extra Shot', 'c_addons', 220, 1, '/ydc/items/extra_shot.jpg', 'Add an extra espresso shot to any hot or iced coffee.', [{ inventoryId: 'i_beans', qty: 0.015 }]),
    m('m_flavour_shot', 'Flavour Shot', 'c_addons', 100, 1, '/ydc/items/extra_shot.jpg', 'Add Caramel, Hazelnut, or Vanilla syrup to your drink.', [{ inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_lactose_free_milk', 'Lactose Free Milk', 'c_addons', 50, 1, '/ydc/items/lactose_free_milk.jpg', 'Upgrade your coffee or matcha to lactose-free milk.', [{ inventoryId: 'i_lf_milk', qty: 0.2 }]),
    m('m_low_fat_milk', 'Low Fat Milk', 'c_addons', 50, 1, '/ydc/items/low_fat_milk.jpg', 'Switch your beverage to low-fat milk.', [{ inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_water_bottle', 'Water Bottle', 'c_addons', 120, 1, '/ydc/items/water_bottle.jpg', 'Chilled 500ml mineral water bottle.', []),
  ];

  const customers = [
    { id: 'cu1', name: 'Zara Khan', phone: '03001234567', email: 'zara@mail.com', visits: 14, totalSpent: 24800, points: 248, lastVisit: iso(60 * 24), tags: ['VIP', 'Matcha lover'], notes: 'Prefers Single Origin.' },
    { id: 'cu2', name: 'Hassan Ali', phone: '03111234567', email: '', visits: 6, totalSpent: 11250, points: 112, lastVisit: iso(60 * 72), tags: ['Delivery'], notes: '' },
    { id: 'cu3', name: 'Mehak & Fahad', phone: '03211234567', email: '', visits: 9, totalSpent: 18600, points: 186, lastVisit: iso(60 * 30), tags: ['Regulars', 'Brunch'], notes: 'Love Lotus French Toast & Tiramisu Latte.' },
  ];

  const feedback = [
    { id: 'f1', tableId: 't3', orderId: null, rating: 5, food: 5, service: 5, ambience: 5, comment: 'Candid Heaven Latte and Croissant Sandwich were phenomenal.', name: 'Zara', phone: '', redirectedToGoogle: true, createdAt: iso(300) },
    { id: 'f2', tableId: 't6', orderId: null, rating: 4, food: 5, service: 4, ambience: 5, comment: 'Loved the OG Strawberry Matcha and cozy blue aesthetic.', name: 'Hassan', phone: '', redirectedToGoogle: true, createdAt: iso(900) },
  ];

  // Historical completed orders for analytics charts
  const orders = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const coreMenu = menu.filter((x) => x.categoryId !== 'c_addons');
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
    { id: 'e1', title: 'Espresso machine maintenance', amount: 18500, category: 'Equipment', date: iso(60 * 24 * 3) },
    { id: 'e2', title: 'Electricity bill', amount: 42000, category: 'Utilities', date: iso(60 * 24 * 2) },
    { id: 'e3', title: 'Takeaway cups & sleeves', amount: 14500, category: 'Packaging', date: iso(60 * 24) },
  ];

  const payroll = [
    { id: 'pr_1', userId: 'u_manager', month: new Date().toISOString().slice(0, 7), baseSalary: 85000, bonus: 5000, overtime: 0, deductions: 0, netPay: 90000, status: 'paid', paymentMethod: 'bank', paidAt: iso(60 * 24 * 2), paidBy: 'Ayesha Admin', notes: 'On-time monthly salary' },
    { id: 'pr_2', userId: 'u_kitchen', month: new Date().toISOString().slice(0, 7), baseSalary: 65000, bonus: 3000, overtime: 4000, deductions: 0, netPay: 72000, status: 'pending', paymentMethod: 'bank', paidAt: null, paidBy: null, notes: 'Weekend brunch overtime' },
    { id: 'pr_3', userId: 'u_waiter', month: new Date().toISOString().slice(0, 7), baseSalary: 42000, bonus: 2500, overtime: 1500, deductions: 0, netPay: 46000, status: 'pending', paymentMethod: 'cash', paidAt: null, paidBy: null, notes: 'Top barista rating bonus' },
    { id: 'pr_4', userId: 'u_rider1', month: new Date().toISOString().slice(0, 7), baseSalary: 38000, bonus: 2000, overtime: 2000, deductions: 0, netPay: 42000, status: 'pending', paymentMethod: 'wallet', paidAt: null, paidBy: null, notes: 'Fuel & delivery allowance' },
  ];

  const inMins = (m) => new Date(Date.now() + m * 60000).toISOString();
  const deals = [
    {
      id: 'd_morning_ritual',
      title: 'Nice Hat, Latte — Morning Ritual',
      description: 'Plain Butter Croissant paired with our signature Spanish Latte.',
      badge: 'Daily Deal',
      items: [{ menuId: 'm_spanish_latte', qty: 1 }, { menuId: 'm_plain_croissant', qty: 1 }],
      dealPrice: 1090,
      image: '/ydc/items/ig_croissant_latte.jpg',
      active: true,
      scheduleEnabled: false,
      startAt: null,
      endAt: null,
    },
    {
      id: 'd_plot_twist',
      title: 'Your Daily Plot Twist Duo',
      description: 'Tiramisu Latte, Candid Heaven Latte, and Lotus Cheesecake Slice at a bundle price.',
      badge: 'Signature Combo',
      items: [{ menuId: 'm_tiramisu_latte', qty: 1 }, { menuId: 'm_candid_heaven', qty: 1 }, { menuId: 'm_lotus_cheesecake', qty: 1 }],
      dealPrice: 2290,
      image: '/ydc/items/ig_plot_twist.jpg',
      active: true,
      scheduleEnabled: true,
      startAt: iso(30),
      endAt: inMins(60 * 6),
    },
    {
      id: 'd_brunch_cravings',
      title: 'YDC Brunch Cravings for Two',
      description: 'Shakshuka, Croissant Sandwich, and two Classic Lattes — scheduled afternoon special.',
      badge: 'Brunch Special',
      items: [{ menuId: 'm_shakshuka', qty: 1 }, { menuId: 'm_croissant_sandwich', qty: 1 }, { menuId: 'm_latte', qty: 2 }],
      dealPrice: 3490,
      image: '/ydc/items/ig_shakshuka.jpg',
      active: true,
      scheduleEnabled: true,
      startAt: inMins(45),
      endAt: inMins(60 * 8),
    },
  ];

  return {
    settings: {
      restaurantName: 'YDC',
      tagline: 'Your Daily Coffee',
      currency: 'Rs',
      taxRate: 16,
      serviceCharge: 0,
      googlePlaceId: '',
      googleReviewUrl: '',
      publicBaseUrl: '',
      location: HQ,
      address: 'YDC — Your Daily Coffee, Lahore',
      phone: '042-000-0932',
      deliveryFee: 150,
      wifi: 'YDC_Guest / yourdailycoffee',
    },
    users, tables, categories, menu, deals, inventory, suppliers,
    stockMovements: [], orders, orderCounter: code,
    requests: [], feedback, customers, expenses, payroll,
  };
}
