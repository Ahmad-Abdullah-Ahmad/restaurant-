import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const token = () => crypto.randomBytes(6).toString('hex');
const hash = (p) => bcrypt.hashSync(p, 8);
const iso = (minsAgo = 0) => new Date(Date.now() - minsAgo * 60000).toISOString();

export function buildSeed() {
  // 77-T Block (Near DHA Junior High School), Sector T, DHA Phase 2, Lahore
  const HQ = { lat: 31.4697, lng: 74.4111 };

  const users = [
    { id: 'u_admin', name: 'Ayesha Admin', username: 'admin', passwordHash: hash('admin123'), role: 'admin', active: true, phone: '+92 331 1110618', avatar: 'A' },
    { id: 'u_manager', name: 'Bilal Manager', username: 'manager', passwordHash: hash('manager123'), role: 'manager', active: true, phone: '+92 302 7972789', avatar: 'B' },
    { id: 'u_waiter', name: 'Sara Barista', username: 'waiter', passwordHash: hash('waiter123'), role: 'waiter', active: true, phone: '0300-0000003', avatar: 'S' },
    { id: 'u_kitchen', name: 'Chef Hamza', username: 'kitchen', passwordHash: hash('kitchen123'), role: 'kitchen', active: true, phone: '0300-0000004', avatar: 'H' },
    { id: 'u_rider1', name: 'Ali Rider', username: 'rider', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000005', avatar: 'R', riderCode: 'RDR-101', vehicle: 'Honda CD70 · LEB-1234', riderStatus: 'available', location: { lat: HQ.lat + 0.004, lng: HQ.lng - 0.003, updatedAt: iso(1) } },
    { id: 'u_rider2', name: 'Usman Rider', username: 'rider2', passwordHash: hash('rider123'), role: 'rider', active: true, phone: '0300-0000006', avatar: 'U', riderCode: 'RDR-102', vehicle: 'Yamaha YBR · LEC-5678', riderStatus: 'offline', location: { lat: HQ.lat - 0.006, lng: HQ.lng + 0.005, updatedAt: iso(30) } },
  ];

  const zones = ['Espresso Bar', 'Espresso Bar', 'Espresso Bar', 'Main Lounge', 'Main Lounge', 'Main Lounge', 'Outdoor Deck', 'Outdoor Deck', 'Roastery Nook', 'Community Table'];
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

  // Exact 14 Categories from Three Coffee Roasters (Foodpanda tqp7)
  const categories = [
    { id: 'c_cheese_escape', name: 'Cheese Escape', emoji: '' },
    { id: 'c_filter_coffee', name: 'Filter Coffee', emoji: '' },
    { id: 'c_smoothie_rush', name: 'Smoothie Rush', emoji: '' },
    { id: 'c_chillers', name: 'Chillers', emoji: '' },
    { id: 'c_frappes', name: 'Frappes', emoji: '' },
    { id: 'c_black', name: 'Black', emoji: '' },
    { id: 'c_iced_coffee', name: 'Iced Coffee', emoji: '' },
    { id: 'c_hot_coffee', name: 'Hot Coffee', emoji: '' },
    { id: 'c_mojito', name: 'Mojito', emoji: '' },
    {
      id: 'c_matcha',
      name: 'Matcha',
      emoji: '',
      subtitle: 'Sip the glow! Our creamy, rich matcha is packed with antioxidants and a smooth earthy sweetness that keeps you energized and refreshed all day.',
    },
    { id: 'c_sandwiches', name: 'Sandwiches', emoji: '' },
    { id: 'c_wraps', name: 'Wraps', emoji: '' },
    { id: 'c_pizzas', name: 'Pizzas', emoji: '' },
    { id: 'c_pastas', name: 'Pastas', emoji: '' },
  ];

  const inventory = [
    { id: 'i_beans', name: 'Specialty Espresso Roast Beans', unit: 'kg', stock: 24, minStock: 5, costPerUnit: 4500, supplierId: 's_roaster' },
    { id: 'i_v60', name: 'Ethiopia Guji & Single Origin Filter Beans', unit: 'kg', stock: 9, minStock: 3, costPerUnit: 6200, supplierId: 's_roaster' },
    { id: 'i_milk', name: 'Fresh Whole Milk & Cream', unit: 'L', stock: 50, minStock: 12, costPerUnit: 230, supplierId: 's_dairy' },
    { id: 'i_cream_cheese', name: 'Whipped Cream Cheese & Mascarpone', unit: 'kg', stock: 12, minStock: 3, costPerUnit: 1950, supplierId: 's_dairy' },
    { id: 'i_matcha', name: 'Premium Japanese Matcha Powder', unit: 'kg', stock: 4, minStock: 1, costPerUnit: 9600, supplierId: 's_roaster' },
    { id: 'i_syrup', name: 'Fruit Purees, Lotus, Pistachio & Syrups', unit: 'L', stock: 22, minStock: 5, costPerUnit: 1900, supplierId: 's_roaster' },
    { id: 'i_choc', name: 'Belgian Chocolate & Cocoa', unit: 'kg', stock: 10, minStock: 2, costPerUnit: 2800, supplierId: 's_bakery' },
    { id: 'i_bread', name: 'Panini Bread, Tortilla Wraps & Pizza Dough', unit: 'pcs', stock: 55, minStock: 15, costPerUnit: 160, supplierId: 's_bakery' },
    { id: 'i_chicken', name: 'Chicken Fillet & Pepperoni', unit: 'kg', stock: 18, minStock: 5, costPerUnit: 860, supplierId: 's_kitchen' },
    { id: 'i_pasta', name: 'Italian Penne, Fettuccine & Mozzarella', unit: 'kg', stock: 16, minStock: 4, costPerUnit: 980, supplierId: 's_kitchen' },
  ];

  const suppliers = [
    { id: 's_roaster', name: 'Three Coffee Roastery Supply', phone: '+92 331 1110618', email: 'roastery@threecoffee.pk', category: 'Coffee & Matcha' },
    { id: 's_dairy', name: 'Fresh Valley Dairy', phone: '042-555-666', email: 'hello@freshvalley.pk', category: 'Dairy & Cheese' },
    { id: 's_bakery', name: 'Artisan Dough & Bakehouse', phone: '042-111-222', email: 'orders@artisandough.pk', category: 'Bakery' },
    { id: 's_kitchen', name: 'Prime Italian Kitchen Provisions', phone: '042-333-444', email: 'supply@primeprovisions.pk', category: 'Kitchen' },
  ];

  const m = (id, name, categoryId, price, originalPrice, prepTime, slug, description, recipe = [], tags = []) => ({
    id,
    name,
    categoryId,
    price,
    originalPrice,
    emoji: '',
    prepTime,
    image: `/three/items/${slug}.jpg`,
    description,
    recipe,
    tags,
    available: true,
  });

  // Complete 81-Item Menu from Three Coffee Roasters Screenshots
  const menu = [
    // ── 1. CHEESE ESCAPE (6) ──
    m('m_strawberry_cheese_shake', 'Strawberry Cheese Shake', 'c_cheese_escape', 952, 1120, 5, 'strawberry-cheese-shake', 'Creamy cheese topped with sweet strawberry sauce, creating a delightful blend.', [{ inventoryId: 'i_cream_cheese', qty: 0.05 }, { inventoryId: 'i_milk', qty: 0.2 }], ['bestseller']),
    m('m_mango_cheese_shake', 'Mango Cheese Shake', 'c_cheese_escape', 952, 1120, 5, 'mango-cheese-shake', 'Sweet mango layered with creamy cheese, chilled and served fresh.', [{ inventoryId: 'i_cream_cheese', qty: 0.05 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_lotus_cheese_shake', 'Lotus Cheese Shake', 'c_cheese_escape', 952, 1120, 5, 'lotus-cheese-shake', 'Crispy Lotus Biscoff swirled with creamy cheese, offering a delightful blend of flavors.', [{ inventoryId: 'i_cream_cheese', qty: 0.05 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['bestseller']),
    m('m_berry_cheese_shake', 'Berry Cheese Shake', 'c_cheese_escape', 952, 1120, 5, 'berry-cheese-shake', 'A creamy fruity dessert shake with a light, airy texture and vibrant berry flavors.', [{ inventoryId: 'i_cream_cheese', qty: 0.05 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_chocolate_whip_storm', 'Chocolate Whip Storm', 'c_cheese_escape', 952, 1120, 5, 'chocolate-whip-storm', 'A rich chocolate dessert shake with a creamy, airy texture and delightful cocoa flavor.', [{ inventoryId: 'i_choc', qty: 0.04 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_hazel_cookies_rush', 'Hazel Cookies Rush', 'c_cheese_escape', 969, 1140, 5, 'hazel-cookies-rush', 'Crunchy hazelnut cookies with a rich, creamy cheese filling, perfect for a delightful treat.', [{ inventoryId: 'i_cream_cheese', qty: 0.05 }, { inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── 2. FILTER COFFEE (3) ──
    m('m_watermelon_v60', 'Watermelon V60 Hot', 'c_filter_coffee', 893, 1050, 6, 'watermelon-v60-hot', 'Juicy, light, and refreshing hand-brewed V60 infused with natural watermelon notes.', [{ inventoryId: 'i_v60', qty: 0.02 }]),
    m('m_coconut_v60', 'Coconut V60', 'c_filter_coffee', 978, 1150, 6, 'coconut-v60', 'Smooth pour-over coffee brewed with a V60 dripper and infused with creamy coconut notes.', [{ inventoryId: 'i_v60', qty: 0.02 }]),
    m('m_ethiopia_guji', 'Ethiopia Guji Hambela', 'c_filter_coffee', 1097, 1290, 6, 'ethiopia-guji-hambela', "A vibrant, fruity single-origin filter coffee from Ethiopia's Guji Hambela region.", [{ inventoryId: 'i_v60', qty: 0.022 }], ['single origin']),

    // ── 3. SMOOTHIE RUSH (8) ──
    m('m_strawberry_banana_smoothie', 'Strawberry & Banana Smoothie', 'c_smoothie_rush', 748, 880, 4, 'strawberry-banana-smoothie', 'A creamy blend of strawberry and banana with chilled milk for a smooth, natural boost.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_strawberry_smoothie', 'Strawberry Smoothie', 'c_smoothie_rush', 748, 880, 4, 'strawberry-smoothie', 'A luscious blend of sweet strawberry and creamy milk, perfectly chilled.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_kiwi_smoothie', 'Kiwi Smoothie', 'c_smoothie_rush', 748, 880, 4, 'kiwi-smoothie', 'A refreshing blend of tangy kiwi and creamy milk, perfectly chilled for a vibrant sip.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_passion_fruit_smoothie', 'Passion Fruit Smoothie', 'c_smoothie_rush', 748, 880, 4, 'passion-fruit-smoothie', 'A tropical blend of tangy passion fruit and creamy milk chilled to perfection.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_mixed_berry_smoothie', 'Mixed Berry', 'c_smoothie_rush', 825, 970, 4, 'mixed-berry-smoothie', 'A bold blend of mixed berry flavors and creamy milk, whipped into a thick, icy smoothie.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_peach_smoothie', 'Peach Smoothie', 'c_smoothie_rush', 748, 880, 4, 'peach-smoothie', 'A luscious blend of sweet peach puree and creamy milk, blended smooth.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_coconut_smoothie', 'Coconut Smoothie', 'c_smoothie_rush', 748, 880, 4, 'coconut-smoothie', 'A creamy chilled smoothie made with rich coconut milk and a touch of sweetness.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_tropical_mango_pineapple', 'Tropical Mango & Pineapple', 'c_smoothie_rush', 748, 880, 4, 'tropical-mango-pineapple', 'A tropical blend of mango and pineapple purees with creamy milk, blended smooth.', [{ inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.04 }]),

    // ── 4. CHILLERS (9) ──
    m('m_strawberry_chiller', 'Strawberry Chiller', 'c_chillers', 598, 700, 3, 'strawberry-chiller', 'A chilled strawberry delight, refreshing and full of flavor.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_kiwi_chiller', 'Kiwi Chiller', 'c_chillers', 598, 700, 3, 'kiwi-chiller', 'Tangy, tropical, and chilled — the perfect kiwi refresher.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_passion_fruit_chiller', 'Passion Fruit Chiller', 'c_chillers', 598, 700, 3, 'passion-fruit-chiller', 'Exotic, tangy, and icy passion fruit refresher.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_mixed_berry_chiller', 'Mixed Berry Chiller', 'c_chillers', 598, 700, 3, 'mixed-berry-chiller', 'Refreshing, fruity, and explosive mixed berry chiller.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_mango_chiller', 'Mango Chiller', 'c_chillers', 598, 700, 3, 'mango-chiller', 'A golden mango delight made smooth, sweet, and refreshing.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_peach_chiller', 'Peach Chiller', 'c_chillers', 598, 700, 3, 'peach-chiller', 'A burst of juicy peach — icy, sweet, and oh-so-refreshing.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_coconut_chiller', 'Coconut Chiller', 'c_chillers', 598, 700, 3, 'coconut-chiller', 'Chill out with the smooth, refreshing taste of coconut.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_tropical_chiller', 'Tropical Chiller', 'c_chillers', 598, 700, 3, 'tropical-chiller', 'A refreshing blend of tropical fruits, ice, and sweet citrus for a cool treat.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),
    m('m_mixed_fruit', 'Mixed Fruit', 'c_chillers', 748, 880, 4, 'mixed-fruit-chiller', 'Refreshing blend of assorted berries and fruits served chilled, perfect for a light sip.', [{ inventoryId: 'i_syrup', qty: 0.04 }]),

    // ── 5. FRAPPES (7) ──
    m('m_mocha_frappe', 'Mocha', 'c_frappes', 1010, 1188, 5, 'mocha-frappe', 'Rich chocolate blended coffee frappe layered with creamy textures and whipped topping.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_lotus_frappe', 'Lotus', 'c_frappes', 1010, 1188, 5, 'lotus-frappe', 'A velvety icy frappe featuring caramelized Lotus Biscoff, creamy texture, and cookie crumble.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_syrup', qty: 0.04 }, { inventoryId: 'i_milk', qty: 0.2 }], ['bestseller']),
    m('m_caramel_craze', 'Caramel Craze', 'c_frappes', 1010, 1188, 5, 'caramel-craze-frappe', 'Sweet caramel sauce drizzled over a creamy blended coffee frappe.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_syrup', qty: 0.04 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_vanilla_storm', 'Vanilla Storm', 'c_frappes', 1010, 1188, 5, 'vanilla-storm-frappe', 'A creamy vanilla blended frappe topped with rich, smooth chocolate sauce.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_syrup', qty: 0.03 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_peanut_butter_frappe', 'Peanut Butter', 'c_frappes', 1010, 1188, 5, 'peanut-butter-frappe', 'Creamy nutty peanut butter blended into an indulgent iced frappe.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_syrup', qty: 0.04 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_pistachio_frappe', 'Pistachio', 'c_frappes', 1063, 1250, 5, 'pistachio-frappe', 'Rich blend of roasted pistachio and creamy chilled milk creating a delightful icy frappe.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_syrup', qty: 0.04 }, { inventoryId: 'i_milk', qty: 0.2 }], ['trending']),
    m('m_matcha_blast', 'Matcha Blast', 'c_frappes', 1010, 1188, 5, 'matcha-blast-frappe', 'A refreshing fusion of creamy smoothness and earthy Japanese green tea richness.', [{ inventoryId: 'i_matcha', qty: 0.01 }, { inventoryId: 'i_milk', qty: 0.2 }]),

    // ── 6. BLACK (3) ──
    m('m_espresso', 'Espresso', 'c_black', 499, 588, 3, 'espresso', 'Pure coffee power — bold, smooth, and full of flavor in every sip.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_americano_hot', 'Americano Hot', 'c_black', 587, 690, 3, 'americano-hot', 'Rich, aromatic espresso gently infused with hot water, creating a smooth, bold cup.', [{ inventoryId: 'i_beans', qty: 0.02 }]),
    m('m_espresso_affogato', 'Espresso Affogato', 'c_black', 723, 850, 4, 'espresso-affogato', 'A scoop of creamy vanilla ice cream submerged in hot, rich espresso.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.1 }]),

    // ── 7. ICED COFFEE (11) ──
    m('m_ice_latte', 'Ice Latte', 'c_iced_coffee', 757, 890, 4, 'ice-latte', 'Freshly brewed espresso poured over chilled milk and ice for a smooth, refreshing classic.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_spanish_latte_iced', 'Spanish Latte Iced', 'c_iced_coffee', 799, 940, 4, 'spanish-latte-iced', 'A refreshing blend of rich espresso, chilled milk, and a touch of sweetened condensed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_iced_cappuccino', 'Iced Cappuccino', 'c_iced_coffee', 757, 890, 4, 'iced-cappuccino', 'Served over ice with cold, frothed milk for a light and refreshing twist on the classic.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_mocha_latte_iced', 'Mocha Latte', 'c_iced_coffee', 842, 990, 4, 'mocha-latte-iced', 'A refreshing blend of rich espresso, creamy milk, and ice with decadent chocolate.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_honey_bee_latte_iced', 'Honey Bee Latte', 'c_iced_coffee', 893, 1050, 4, 'honey-bee-latte-iced', 'Smooth espresso poured over ice with creamy milk and a drizzle of golden honey.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_vanilla_latte_iced', 'Vanilla Latte', 'c_iced_coffee', 893, 1050, 4, 'vanilla-latte-iced', 'Chilled espresso mixed with creamy milk and a hint of vanilla sweetness.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_hazelnut_latte_iced', 'Hazelnut Latte', 'c_iced_coffee', 893, 1050, 4, 'hazelnut-latte-iced', 'Espresso blended with creamy chilled milk and a touch of nutty hazelnut flavor.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_salted_caramel_latte_iced', 'Salted Caramel Latte', 'c_iced_coffee', 893, 1050, 4, 'salted-caramel-latte-iced', 'Bold espresso served over ice with creamy milk and a swirl of sweet salted caramel.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_pistachio_latte_iced', 'Pistachio Latte', 'c_iced_coffee', 1063, 1250, 5, 'pistachio-latte-iced', 'Smooth espresso poured over ice with creamy milk and a touch of sweet pistachio.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['bestseller']),
    m('m_peanut_butter_latte_iced', 'Peanut Butter Latte', 'c_iced_coffee', 893, 1050, 4, 'peanut-butter-latte-iced', 'Bold espresso chilled over ice with creamy milk and smooth peanut butter notes.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_golden_crumble_latte_iced', 'Golden Crumble Latte', 'c_iced_coffee', 978, 1150, 5, 'golden-crumble-latte-iced', 'Chilled espresso blended with creamy milk and sweet golden caramel cookie crumble.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── 8. HOT COFFEE (14) ──
    m('m_latte_hot', 'Latte Hot', 'c_hot_coffee', 578, 680, 4, 'latte-hot', 'Indulge in the elegance of rich, aromatic espresso embraced by silky steamed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_flat_white', 'Flat White', 'c_hot_coffee', 578, 680, 4, 'flat-white', 'Smooth espresso topped with silky steamed milk and a thin layer of microfoam.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }]),
    m('m_cortado', 'Cortado', 'c_hot_coffee', 536, 630, 4, 'cortado', 'Equal parts rich espresso and warm steamed milk, perfectly balanced.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.12 }]),
    m('m_piccolo', 'Piccolo', 'c_hot_coffee', 451, 530, 3, 'piccolo', 'A bold shot of espresso topped with smooth, velvety milk in a small cup.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.1 }]),
    m('m_spanish_latte_hot', 'Spanish Latte Hot', 'c_hot_coffee', 663, 780, 4, 'spanish-latte-hot', 'Smooth espresso blended with creamy steamed milk and a hint of sweet condensed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_cappuccino', 'Cappuccino', 'c_hot_coffee', 578, 680, 4, 'cappuccino', 'Espresso layered with velvety steamed milk and a thick, frothy foam crown.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.18 }]),
    m('m_mocha_hot', 'Mocha Hot', 'c_hot_coffee', 757, 890, 4, 'mocha-hot', 'Rich espresso blended with steamed milk and decadent chocolate.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_choc', qty: 0.03 }, { inventoryId: 'i_milk', qty: 0.2 }]),
    m('m_honey_bee_latte_hot', 'Honey Bee Latte Hot', 'c_hot_coffee', 689, 810, 4, 'honey-bee-latte-hot', 'Smooth espresso with steamed milk and a touch of natural honey for subtle sweetness.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.02 }]),
    m('m_vanilla_latte_hot', 'Vanilla Latte Hot', 'c_hot_coffee', 689, 810, 4, 'vanilla-latte-hot', 'Velvety espresso with steamed milk infused with sweet vanilla for a cozy cup.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_hazelnut_hot', 'Hazelnut Hot', 'c_hot_coffee', 689, 810, 4, 'hazelnut-hot', 'Warm and cozy hazelnut latte made with rich espresso and steamed milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_salt_caramel_latte_hot', 'Salt Caramel Latte Hot', 'c_hot_coffee', 689, 810, 4, 'salt-caramel-latte-hot', 'Indulge in a rich espresso latte sweetened with buttery caramel and a hint of sea salt.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_pistachio_latte_hot', 'Pistachio Latte Hot', 'c_hot_coffee', 842, 990, 5, 'pistachio-latte-hot', 'A smooth and comforting espresso beverage crafted with velvety pistachio milk.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_peanut_butter_latte_hot', 'Peanut Butter Latte Hot', 'c_hot_coffee', 748, 880, 4, 'peanut-butter-latte-hot', 'A rich and creamy espresso drink blended with smooth roasted peanut butter.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_golden_crumble_latte_hot', 'Golden Crumble Latte Hot', 'c_hot_coffee', 748, 880, 4, 'golden-crumble-latte-hot', 'A cozy espresso latte infused with warm, rich golden caramel cookie notes.', [{ inventoryId: 'i_beans', qty: 0.02 }, { inventoryId: 'i_milk', qty: 0.22 }, { inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── 9. MOJITO (5) ──
    m('m_strawberry_mojito', 'Strawberry Mojito', 'c_mojito', 748, 880, 3, 'strawberry-mojito', 'A refreshing mix of fresh strawberries, mint, lime, and sparkling soda.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_kiwi_mojito', 'Kiwi Mojito', 'c_mojito', 748, 880, 3, 'kiwi-mojito', 'A vibrant blend of fresh kiwi, mint, lime, and sparkling soda.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_passion_fruit_mojito', 'Passion Fruit Mojito', 'c_mojito', 748, 880, 3, 'passion-fruit-mojito', 'A tropical mix of tangy passion fruit, fresh mint, lime, and soda.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_green_apple_mojito', 'Green Apple Mojito', 'c_mojito', 748, 880, 3, 'green-apple-mojito', 'Crisp green apple, fresh mint, lime, and sparkling soda.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_mixed_berry_mojito', 'Mixed Berry Mojito', 'c_mojito', 748, 880, 3, 'mixed-berry-mojito', 'A refreshing blend of mixed berries, mint, lime, soda, and a touch of sweetness.', [{ inventoryId: 'i_syrup', qty: 0.03 }]),

    // ── 10. MATCHA (4) ──
    m('m_vanilla_matcha', 'Vanilla Matcha', 'c_matcha', 1275, 1500, 5, 'vanilla-matcha', 'Smooth and creamy matcha blended with delicate vanilla notes creating a balanced cup.', [{ inventoryId: 'i_matcha', qty: 0.012 }, { inventoryId: 'i_milk', qty: 0.22 }], ['bestseller']),
    m('m_mango_matcha', 'Mango Matcha', 'c_matcha', 1275, 1500, 5, 'mango-matcha', 'A refreshing blend of vibrant matcha green tea powder combined with sweet mango.', [{ inventoryId: 'i_matcha', qty: 0.012 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_bounty_matcha', 'Bounty Matcha', 'c_matcha', 1275, 1500, 5, 'bounty-matcha', 'Bounty Matcha is a premium blend of finely ground matcha green tea powder with creamy coconut.', [{ inventoryId: 'i_matcha', qty: 0.012 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }]),
    m('m_strawberry_matcha', 'Strawberry Matcha', 'c_matcha', 1275, 1500, 5, 'strawberry-matcha', 'A delightful blend of premium matcha powder with fresh strawberry flavors.', [{ inventoryId: 'i_matcha', qty: 0.012 }, { inventoryId: 'i_milk', qty: 0.2 }, { inventoryId: 'i_syrup', qty: 0.03 }], ['trending']),

    // ── 11. SANDWICHES (2) ──
    m('m_grilled_chicken_sandwich', 'Grilled Chicken Sandwich', 'c_sandwiches', 1097, 1290, 10, 'grilled-chicken-sandwich', 'Juicy grilled chicken in toasted bread with fresh Jalapeno and Chipotle.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.16 }], ['bestseller']),
    m('m_basil_pesto_panini', 'Basil Pesto Panini', 'c_sandwiches', 1182, 1390, 10, 'basil-pesto-panini', 'Golden grilled panini layered with fragrant basil pesto, melted cheese, and herbs.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.14 }], ['bestseller']),

    // ── 12. WRAPS (3) ──
    m('m_middle_east_bbq_wrap', 'Middle East BBQ Wrap', 'c_wraps', 1012, 1190, 9, 'middle-east-bbq-wrap', 'Smoked BBQ flavors wrapped in soft bread with crisp vegetables and rich house sauce.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.15 }]),
    m('m_crispy_chicken_wrap', 'Crispy Chicken Wrap', 'c_wraps', 1012, 1190, 9, 'crispy-chicken-wrap', 'Golden crispy chicken wrapped in a soft tortilla with jalapeno and fresh iceberg.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.15 }], ['bestseller']),
    m('m_garlic_mayo_wrap', 'Garlic Mayo Wrap', 'c_wraps', 927, 1090, 9, 'garlic-mayo-wrap', 'A soft wrap filled with tender butterfly chicken and fresh vegetables drizzled with garlic mayo.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.14 }]),

    // ── 13. PIZZAS (4) ──
    m('m_diavola_pizza', 'DIAVOLA PIZZA', 'c_pizzas', 1522, 1790, 14, 'diavola-pizza', 'A fiery Italian-style pizza topped with beef pepperoni, rich tomato sauce, and mozzarella.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.16 }, { inventoryId: 'i_pasta', qty: 0.1 }], ['spicy']),
    m('m_double_melt_cheese_pizza', 'DOUBLE MELT CHEESE PIZZA', 'c_pizzas', 1437, 1690, 14, 'double-melt-cheese-pizza', 'A rich indulgent pizza loaded with layers of melted cheese on a perfectly baked crust.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_pasta', qty: 0.14 }]),
    m('m_mexican_pizza', 'Mexican Pizza', 'c_pizzas', 1522, 1790, 14, 'mexican-pizza', 'Crispy baked crust topped with spicy salsa, seasoned chicken, peppers, and olives.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.16 }]),
    m('m_spinach_chicken_pizza', 'Spinach and Chicken Pizza', 'c_pizzas', 1607, 1890, 14, 'spinach-chicken-pizza', 'A golden crispy crust topped with tender chicken, fresh spinach, and mushrooms.', [{ inventoryId: 'i_bread', qty: 1 }, { inventoryId: 'i_chicken', qty: 0.16 }], ['bestseller']),

    // ── 14. PASTAS (2) ──
    m('m_penne_rosso_pasta', 'PENNE ROSSO PASTA', 'c_pastas', 1692, 1990, 14, 'penne-rosso-pasta', 'Al dente penne tossed in a rich tomato-based rosso sauce with garlic and parmesan.', [{ inventoryId: 'i_pasta', qty: 0.18 }, { inventoryId: 'i_chicken', qty: 0.14 }], ['bestseller']),
    m('m_americano_fettuccine_pasta', 'AMERICANO FETTUCCINE PASTA', 'c_pastas', 1437, 1690, 14, 'americano-fettuccine-pasta', 'Silky fettuccine in a creamy flavorful sauce with garlic bread and smooth parmesan.', [{ inventoryId: 'i_pasta', qty: 0.18 }, { inventoryId: 'i_chicken', qty: 0.14 }], ['bestseller']),
  ];

  const customers = [
    { id: 'cu1', name: 'Zainab Tariq', phone: '03001234567', email: 'zainab@mail.com', visits: 15, totalSpent: 26400, points: 264, lastVisit: iso(60 * 24), tags: ['VIP', 'DHA Phase 2'], notes: 'Loves Strawberry Matcha & Basil Pesto Panini.' },
    { id: 'cu2', name: 'Saad Mahmood', phone: '03111234567', email: '', visits: 9, totalSpent: 15800, points: 158, lastVisit: iso(60 * 48), tags: ['Delivery'], notes: 'Orders Spanish Latte Iced & Diavola Pizza.' },
    { id: 'cu3', name: 'Hira & Danyal', phone: '03211234567', email: '', visits: 11, totalSpent: 21200, points: 212, lastVisit: iso(60 * 30), tags: ['Regulars'], notes: 'Favourite: Lotus Cheese Shake & Penne Rosso Pasta.' },
  ];

  const feedback = [
    { id: 'f1', tableId: 't3', orderId: null, rating: 5, food: 5, service: 5, ambience: 5, comment: 'Best Spanish Latte Iced and Basil Pesto Panini in DHA Phase 2!', name: 'Zainab Tariq', phone: '', redirectedToGoogle: true, createdAt: iso(300) },
    { id: 'f2', tableId: 't6', orderId: null, rating: 5, food: 5, service: 5, ambience: 5, comment: 'Strawberry Cheese Shake and Americano Fettuccine Pasta were 10/10.', name: 'Saad Mahmood', phone: '', redirectedToGoogle: true, createdAt: iso(900) },
  ];

  // Historical completed orders for analytics charts
  const orders = [];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  let code = 1000;
  for (let d = 6; d >= 0; d--) {
    const count = 6 + Math.floor(Math.random() * 8);
    for (let k = 0; k < count; k++) {
      const items = Array.from({ length: 1 + Math.floor(Math.random() * 3) }, () => {
        const mi = pick(menu);
        return { id: token(), menuId: mi.id, name: mi.name, emoji: '', image: mi.image || '', price: mi.price, qty: 1 + Math.floor(Math.random() * 2), notes: '', done: true };
      });
      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const tax = Math.round(subtotal * 0.16);
      const created = new Date(Date.now() - d * 86400000 - Math.random() * 8 * 3600000).toISOString();
      const type = pick(['dine-in', 'dine-in', 'takeaway', 'delivery', 'delivery']);
      orders.push({
        id: 'o_hist_' + code, code: ++code, type, source: pick(['qr', 'pos']),
        tableId: type === 'dine-in' ? pick(tables).id : null, sessionId: null,
        customer: { name: pick(['Walk-in', 'Zainab Tariq', 'Saad Mahmood', 'Hira']), phone: '', address: '', location: null },
        items, subtotal, tax, discount: 0, total: subtotal + tax,
        status: 'completed', statusHistory: [{ status: 'completed', at: created, by: 'system' }],
        paymentStatus: 'paid', paymentMethod: pick(['cash', 'card', 'wallet']),
        delay: null, delays: [], eta: created, riderId: null, publicToken: token(),
        notes: '', createdAt: created, updatedAt: created,
      });
    }
  }

  const expenses = [
    { id: 'e1', title: 'Espresso & V60 brewer maintenance', amount: 18500, category: 'Equipment', date: iso(60 * 24 * 3) },
    { id: 'e2', title: '77-T Block DHA Phase 2 utilities', amount: 44000, category: 'Utilities', date: iso(60 * 24 * 2) },
    { id: 'e3', title: 'Branded clear iced cups & pizza boxes', amount: 17500, category: 'Packaging', date: iso(60 * 24) },
  ];

  const payroll = [
    { id: 'pr_1', userId: 'u_manager', month: new Date().toISOString().slice(0, 7), baseSalary: 85000, bonus: 5000, overtime: 0, deductions: 0, netPay: 90000, status: 'paid', paymentMethod: 'bank', paidAt: iso(60 * 24 * 2), paidBy: 'Ayesha Admin', notes: 'On-time monthly salary' },
    { id: 'pr_2', userId: 'u_kitchen', month: new Date().toISOString().slice(0, 7), baseSalary: 68000, bonus: 3000, overtime: 4000, deductions: 0, netPay: 75000, status: 'pending', paymentMethod: 'bank', paidAt: null, paidBy: null, notes: 'Italian kitchen & late-night shift' },
    { id: 'pr_3', userId: 'u_waiter', month: new Date().toISOString().slice(0, 7), baseSalary: 42000, bonus: 2500, overtime: 1500, deductions: 0, netPay: 46000, status: 'pending', paymentMethod: 'cash', paidAt: null, paidBy: null, notes: 'Senior barista bonus' },
    { id: 'pr_4', userId: 'u_rider1', month: new Date().toISOString().slice(0, 7), baseSalary: 38000, bonus: 2000, overtime: 2000, deductions: 0, netPay: 42000, status: 'pending', paymentMethod: 'wallet', paidAt: null, paidBy: null, notes: 'DHA Phase 2 delivery allowance' },
  ];

  const inMins = (m) => new Date(Date.now() + m * 60000).toISOString();
  const deals = [
    {
      id: 'd_exclusive_combo',
      title: 'Signature Coffee & Panini Deal',
      description: 'Basil Pesto Panini paired with Spanish Latte Iced — exclusive Three Coffee Roasters combo.',
      badge: 'Exclusive Deal',
      items: [{ menuId: 'm_basil_pesto_panini', qty: 1 }, { menuId: 'm_spanish_latte_iced', qty: 1 }],
      dealPrice: 1690,
      image: '/three/items/basil-pesto-panini.jpg',
      active: true,
      scheduleEnabled: false,
      startAt: null,
      endAt: null,
    },
    {
      id: 'd_matcha_cheese_duo',
      title: 'PRO Matcha & Cheese Escape Duo',
      description: 'Strawberry Matcha paired with Lotus Cheese Shake with special savings.',
      badge: 'PRO 15% off',
      items: [{ menuId: 'm_strawberry_matcha', qty: 1 }, { menuId: 'm_lotus_cheese_shake', qty: 1 }],
      dealPrice: 1890,
      image: '/three/items/strawberry-matcha.jpg',
      active: true,
      scheduleEnabled: false,
      startAt: null,
      endAt: null,
    },
    {
      id: 'd_pizza_pasta_feast',
      title: 'Italian Feast & Chillers for Two',
      description: 'Diavola Pizza, Americano Fettuccine Pasta, and two Strawberry Chillers.',
      badge: '15% off',
      items: [{ menuId: 'm_diavola_pizza', qty: 1 }, { menuId: 'm_americano_fettuccine_pasta', qty: 1 }, { menuId: 'm_strawberry_chiller', qty: 2 }],
      dealPrice: 3490,
      image: '/three/items/diavola-pizza.jpg',
      active: true,
      scheduleEnabled: true,
      startAt: iso(30),
      endAt: inMins(60 * 10),
    },
  ];

  return {
    settings: {
      restaurantName: 'Three Coffee Roasters',
      tagline: 'Pasta · Fast Food · Beverages · Tea & Coffee',
      currency: 'Rs',
      taxRate: 16,
      serviceCharge: 0,
      googlePlaceId: '',
      googleReviewUrl: 'https://www.google.com/maps/search/?api=1&query=Three+Coffee+Roasters+77-T+DHA+Phase+2+Lahore',
      publicBaseUrl: '',
      location: HQ,
      address: '77-T Block (Near DHA Junior High School), Sector T, DHA Phase 2, Lahore',
      phone: '+92 331 1110618',
      hours: 'Monday – Sunday: 10:00 AM – 3:00 AM',
      deliveryFee: 120,
      wifi: 'ThreeCoffee_Guest / roasters77',
    },
    users, tables, categories, menu, deals, inventory, suppliers,
    stockMovements: [], orders, orderCounter: code,
    requests: [], feedback, customers, expenses, payroll,
  };
}
