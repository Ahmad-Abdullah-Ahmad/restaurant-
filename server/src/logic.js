// Core business logic shared by staff & public routes.
import crypto from 'crypto';
import { db, save, uid, now } from './db.js';
import { emitOrder, emitTable, emitStaff, emitKitchen } from './realtime.js';

export const ACTIVE_STATUSES = ['pending', 'accepted', 'preparing', 'ready', 'served', 'out_for_delivery'];

export function googleReviewUrl() {
  const s = db().settings;
  if (s.googleReviewUrl) return s.googleReviewUrl;
  if (s.googlePlaceId) return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(s.googlePlaceId)}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.restaurantName} ${s.address}`)}`;
}

export function publicSettings() {
  const s = db().settings;
  return {
    restaurantName: s.restaurantName, tagline: s.tagline, currency: s.currency, taxRate: s.taxRate,
    serviceCharge: s.serviceCharge, deliveryFee: s.deliveryFee, location: s.location, address: s.address,
    phone: s.phone, wifi: s.wifi, googleReviewUrl: googleReviewUrl(),
  };
}

export function isDealLive(deal, at = Date.now()) {
  if (!deal || !deal.active) return false;
  if (!deal.scheduleEnabled) return true;
  const start = deal.startAt ? new Date(deal.startAt).getTime() : 0;
  const end = deal.endAt ? new Date(deal.endAt).getTime() : Infinity;
  return at >= start && at <= end;
}

export function enrichDeal(deal) {
  const { menu } = db();
  const items = (deal.items || []).map((di) => {
    const mi = menu.find((m) => m.id === di.menuId);
    return { menuId: di.menuId, qty: di.qty || 1, name: mi?.name || 'Item', price: mi?.price || 0, prepTime: mi?.prepTime || 10, image: mi?.image || '' };
  });
  const originalPrice = items.reduce((s, i) => s + i.price * i.qty, 0);
  return { ...deal, items, originalPrice };
}

/** Build validated order line items from {menuId|dealId, qty, notes}[] */
function buildItems(rawItems = []) {
  const { menu, deals = [] } = db();
  const items = [];
  for (const r of rawItems) {
    const qty = Math.max(1, Math.min(50, parseInt(r.qty, 10) || 1));
    if (r.dealId) {
      const deal = deals.find((x) => x.id === r.dealId);
      if (!deal) throw new Error('Deal not found');
      if (!isDealLive(deal)) throw new Error(`${deal.title} is not active right now`);
      const enriched = enrichDeal(deal);
      const prepTime = Math.max(10, ...enriched.items.map((x) => x.prepTime || 10));
      const summary = enriched.items.map((x) => `${x.qty}x ${x.name}`).join(', ');
      items.push({
        id: uid('li_'),
        dealId: deal.id,
        menuId: null,
        name: `${deal.title} (${summary})`,
        image: deal.image || enriched.items[0]?.image || '',
        price: +deal.dealPrice,
        qty,
        notes: String(r.notes || '').slice(0, 140),
        done: false,
        prepTime,
        dealItems: enriched.items.map(({ menuId, qty: q }) => ({ menuId, qty: q })),
      });
      continue;
    }
    const mi = menu.find((m) => m.id === r.menuId);
    if (!mi) throw new Error('Menu item not found');
    if (!mi.available) throw new Error(`${mi.name} is sold out right now`);
    items.push({ id: uid('li_'), menuId: mi.id, name: mi.name, emoji: mi.emoji, image: mi.image || '', price: mi.price, qty, notes: String(r.notes || '').slice(0, 140), done: false, prepTime: mi.prepTime });
  }
  if (!items.length) throw new Error('Cart is empty');
  return items;
}

export function createOrder({ type = 'dine-in', source = 'pos', tableId = null, items: rawItems, customer = {}, notes = '', discount = 0, paymentMethod = null, paid = false, initialStatus = 'pending', createdBy = 'guest' }) {
  const d = db();
  const s = d.settings;
  const items = buildItems(rawItems);
  let table = null;
  if (type === 'dine-in') {
    table = d.tables.find((t) => t.id === tableId);
    if (!table) throw new Error('Table not found');
    if (!table.sessionId) {
      table.sessionId = uid('ses_');
      table.sessionStartedAt = now();
    }
    table.status = 'occupied';
  }
  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const disc = Math.min(subtotal, Math.max(0, Number(discount) || 0));
  const service = type === 'dine-in' ? Math.round(((subtotal - disc) * (s.serviceCharge || 0)) / 100) : 0;
  const tax = Math.round(((subtotal - disc) * (s.taxRate || 0)) / 100);
  const deliveryFee = type === 'delivery' ? s.deliveryFee || 0 : 0;
  const prep = Math.max(...items.map((i) => i.prepTime || 10));

  const st = initialStatus || 'pending';
  const ts = now();
  const history = [{ status: 'pending', at: ts, by: createdBy }];
  if (st !== 'pending') history.push({ status: st, at: ts, by: createdBy });

  d.orderCounter = (d.orderCounter || 1000) + 1;
  const order = {
    id: uid('o_'),
    code: d.orderCounter,
    type, source,
    tableId: table?.id || null,
    tableName: table?.name || null,
    sessionId: table?.sessionId || null,
    customer: {
      name: String(customer.name || (type === 'dine-in' ? 'Guest' : 'Customer')).slice(0, 60),
      phone: String(customer.phone || '').slice(0, 20),
      address: String(customer.address || '').slice(0, 200),
      location: customer.location && typeof customer.location.lat === 'number' ? { lat: customer.location.lat, lng: customer.location.lng } : null,
    },
    items, subtotal, discount: disc, serviceCharge: service, tax, deliveryFee,
    total: subtotal - disc + service + tax + deliveryFee,
    status: st,
    statusHistory: history,
    paymentStatus: paid ? 'paid' : 'unpaid',
    paymentMethod: paid ? (paymentMethod || 'cash') : paymentMethod,
    prepMinutes: prep,
    eta: new Date(Date.now() + (prep + 3) * 60000).toISOString(),
    delay: null, delays: [],
    riderId: null,
    publicToken: crypto.randomBytes(8).toString('hex'),
    notes: String(notes || '').slice(0, 300),
    stockDeducted: false,
    createdAt: ts, updatedAt: ts,
  };
  d.orders.push(order);
  upsertCustomer(order);
  save();
  if (table) emitTable(table);
  emitOrder(order, 'order:new');
  return order;
}

function upsertCustomer(order) {
  const phone = order.customer.phone?.replace(/\D/g, '');
  if (!phone || phone.length < 7) return;
  const d = db();
  let c = d.customers.find((x) => x.phone.replace(/\D/g, '') === phone);
  if (!c) {
    c = { id: uid('cu_'), name: order.customer.name, phone: order.customer.phone, email: '', visits: 0, totalSpent: 0, points: 0, lastVisit: now(), tags: [], notes: '' };
    d.customers.push(c);
  }
  c.visits += 1;
  c.totalSpent += order.total;
  c.points = Math.floor(c.totalSpent / 100);
  c.lastVisit = now();
  if (order.type === 'delivery' && !c.tags.includes('Delivery')) c.tags.push('Delivery');
  if (order.customer.address) c.address = order.customer.address;
  emitStaff('customer:update', c);
}

function deductStock(order, by) {
  if (order.stockDeducted) return;
  const d = db();
  const deductForMenu = (menuId, mult) => {
    const mi = d.menu.find((m) => m.id === menuId);
    for (const r of mi?.recipe || []) {
      const inv = d.inventory.find((i) => i.id === r.inventoryId);
      if (!inv) continue;
      const change = -+(r.qty * mult).toFixed(3);
      inv.stock = +(inv.stock + change).toFixed(3);
      d.stockMovements.unshift({ id: uid('sm_'), inventoryId: inv.id, change, reason: `Order #${order.code}`, at: now(), by });
      emitStaff('inventory:update', inv);
      emitKitchen('inventory:update', inv);
      if (inv.stock <= inv.minStock) {
        emitStaff('inventory:low', inv);
        emitKitchen('inventory:low', inv);
      }
    }
  };
  for (const li of order.items) {
    if (li.dealItems?.length) {
      li.dealItems.forEach((di) => deductForMenu(di.menuId, di.qty * li.qty));
    } else if (li.menuId) {
      deductForMenu(li.menuId, li.qty);
    }
  }
  d.stockMovements = d.stockMovements.slice(0, 500);
  order.stockDeducted = true;
}

export function setOrderStatus(order, status, user) {
  const d = db();
  const by = user?.name || 'system';
  order.status = status;
  order.statusHistory.push({ status, at: now(), by });
  order.updatedAt = now();

  if (status === 'preparing') {
    deductStock(order, by);
    if (!order.startedAt) {
      order.startedAt = now();
      const delayMins = order.delays.reduce((s, x) => s + x.minutes, 0);
      order.eta = new Date(Date.now() + (order.prepMinutes + delayMins) * 60000).toISOString();
    }
  }
  if (status === 'ready') {
    order.readyAt = now();
    order.items.forEach((i) => (i.done = true));
    order.delay = null; // delay resolved
  }
  if (status === 'delivered') {
    order.deliveredAt = now();
    if (order.paymentMethod === 'cash' || !order.paymentMethod) {
      order.paymentStatus = 'paid';
      order.paymentMethod = order.paymentMethod || 'cash';
    }
    const rider = d.users.find((u) => u.id === order.riderId);
    if (rider && !d.orders.some((o) => o.riderId === rider.id && o.status === 'out_for_delivery' && o.id !== order.id)) {
      rider.riderStatus = 'available';
    }
  }
  if (status === 'completed') {
    order.completedAt = now();
    order.handedOverBy = by;
    order.delay = null;
    if (order.type === 'takeaway' && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.paymentMethod = order.paymentMethod || 'cash';
    }
  }
  if (status === 'cancelled') order.cancelledAt = now();
  save();
  emitOrder(order);
  return order;
}

export function addDelay(order, minutes, reason, user) {
  const entry = { minutes: Math.max(1, Math.min(120, parseInt(minutes, 10) || 5)), reason: String(reason || 'Kitchen is a bit busy').slice(0, 120), at: now(), by: user?.name || 'Kitchen' };
  order.delays.push(entry);
  order.delay = entry;
  const base = Math.max(Date.now(), new Date(order.eta).getTime());
  order.eta = new Date(base + entry.minutes * 60000).toISOString();
  order.updatedAt = now();
  save();
  emitOrder(order);
  emitStaff('order:delay', { orderId: order.id, code: order.code, tableName: order.tableName, ...entry });
  return order;
}

export function checkoutTable(table, paymentMethod = 'cash', user) {
  const d = db();
  const orders = d.orders.filter((o) => o.sessionId && o.sessionId === table.sessionId && o.status !== 'cancelled');
  for (const o of orders) {
    o.paymentStatus = 'paid';
    o.paymentMethod = paymentMethod;
    if (o.status !== 'completed') {
      o.status = 'completed';
      o.statusHistory.push({ status: 'completed', at: now(), by: user?.name || 'system' });
    }
    o.updatedAt = now();
    emitOrder(o);
  }
  // resolve all open requests for that table
  d.requests.filter((r) => r.tableId === table.id && r.status !== 'resolved').forEach((r) => {
    r.status = 'resolved';
    r.resolvedAt = now();
  });
  table.status = 'cleaning';
  table.sessionId = null;
  table.sessionStartedAt = null;
  save();
  emitTable(table);
  return { orders, total: orders.reduce((s, o) => s + o.total, 0) };
}
