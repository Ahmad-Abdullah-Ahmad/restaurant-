import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import os from 'os';
import { db, save, uid, now } from '../db.js';
import { requirePerm, signToken, publicUser, can, TRANSITIONS, ROLES, PERMISSIONS } from '../auth.js';
import { createOrder, setOrderStatus, addDelay, checkoutTable, ACTIVE_STATUSES, googleReviewUrl, enrichDeal } from '../logic.js';
import { emitOrder, emitRequest, emitTable, emitRider, emitAll, emitUser, emitStaff } from '../realtime.js';

const r = Router();
const wrap = (fn) => (req, res) => {
  try {
    const out = fn(req, res);
    if (out !== undefined && !res.headersSent) res.json(out);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};
const find = (coll, id, label = 'Item') => {
  const x = db()[coll].find((i) => i.id === id);
  if (!x) throw new Error(`${label} not found`);
  return x;
};
const pickFields = (src, fields) => Object.fromEntries(fields.filter((f) => src[f] !== undefined).map((f) => [f, src[f]]));

// ───────────── AUTH ─────────────
r.post('/auth/login', wrap((req, res) => {
  const { username, password } = req.body || {};
  const user = db().users.find((u) => u.username === String(username || '').toLowerCase().trim());
  if (!user || !user.active || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    res.status(401).json({ error: 'Wrong username or password' });
    return;
  }
  return { token: signToken(user), user: publicUser(user), permissions: Object.keys(PERMISSIONS).filter((p) => can(user.role, p)) };
}));

r.get('/auth/me', requirePerm(), wrap((req) => ({ user: publicUser(req.user), permissions: Object.keys(PERMISSIONS).filter((p) => can(req.user.role, p)) })));

// ───────────── BOOTSTRAP (one call → whole dashboard state, filtered by role) ─────────────
function getLanIps() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((i) => i && i.family === 'IPv4' && !i.internal)
    .map((i) => i.address);
}

r.get('/bootstrap', requirePerm(), wrap((req) => {
  const d = db();
  const role = req.user.role;
  const since = Date.now() - 36 * 3600000;
  const lanIps = getLanIps();
  const out = { settings: { ...d.settings, googleReviewUrlResolved: googleReviewUrl(), lanIps, lanIp: lanIps[0] || null }, categories: d.categories };
  if (can(role, 'menu:view')) {
    out.menu = d.menu;
    out.deals = (d.deals || []).map(enrichDeal);
  }
  if (can(role, 'tables:view')) out.tables = d.tables;
  if (can(role, 'orders:view')) out.orders = d.orders.filter((o) => ACTIVE_STATUSES.includes(o.status) || new Date(o.createdAt).getTime() > since);
  if (can(role, 'requests:view')) out.requests = d.requests.filter((x) => x.status !== 'resolved' || new Date(x.createdAt).getTime() > since);
  if (can(role, 'inventory:view')) out.inventory = d.inventory;
  if (can(role, 'staff:view') || can(role, 'delivery:view')) out.users = d.users.map(publicUser);
  else if (can(role, 'orders:view')) out.users = d.users.filter((u) => u.role === 'rider').map((u) => pickFields(publicUser(u), ['id', 'name', 'riderCode', 'avatar', 'riderStatus']));
  if (role === 'rider') {
    out.me = publicUser(req.user);
    out.orders = d.orders.filter((o) => o.type === 'delivery' && (o.riderId === req.user.id && ACTIVE_STATUSES.concat('delivered').includes(o.status)));
  }
  return out;
}));

// ───────────── TABLES ─────────────
r.get('/tables', requirePerm('tables:view'), wrap(() => db().tables));

r.post('/tables', requirePerm('tables:manage'), wrap((req) => {
  const d = db();
  const number = Math.max(0, ...d.tables.map((t) => t.number)) + 1;
  const seats = +req.body.seats || 4;
  const shape = ['round', 'square', 'rect', 'vip'].includes(req.body.shape) ? req.body.shape : seats <= 2 ? 'round' : seats >= 6 ? 'rect' : 'square';
  const id = d.tables.some((x) => x.id === `t${number}`) ? uid('t_') : `t${number}`;
  const t = { id, number, name: req.body.name || `Table ${number}`, seats, zone: req.body.zone || 'Coffee Bar', shape, token: `ydc_table_${number}`, status: 'free', sessionId: null, sessionStartedAt: null };
  d.tables.push(t);
  save();
  emitTable(t);
  return t;
}));

r.patch('/tables/:id', requirePerm('tables:view'), wrap((req) => {
  const t = find('tables', req.params.id, 'Table');
  const role = req.user.role;
  if (req.body.status) {
    if (!['free', 'occupied', 'reserved', 'cleaning'].includes(req.body.status)) throw new Error('Bad status');
    t.status = req.body.status;
    if (req.body.status === 'free' && !t.sessionId) t.sessionStartedAt = null;
  }
  if (can(role, 'tables:manage')) Object.assign(t, pickFields(req.body, ['name', 'seats', 'zone', 'shape']));
  save();
  emitTable(t);
  return t;
}));

r.post('/tables/:id/rotate-qr', requirePerm('tables:manage'), wrap((req) => {
  const t = find('tables', req.params.id, 'Table');
  t.token = crypto.randomBytes(6).toString('hex');
  save();
  emitTable(t);
  return t;
}));

r.delete('/tables/:id', requirePerm('tables:manage'), wrap((req) => {
  const d = db();
  const t = find('tables', req.params.id, 'Table');
  if (t.sessionId) throw new Error('Table has an active session — checkout first');
  d.tables = d.tables.filter((x) => x.id !== t.id);
  save();
  emitAll('table:delete', { id: t.id });
  return { ok: true };
}));

r.post('/tables/:id/checkout', requirePerm('tables:checkout'), wrap((req) => {
  const t = find('tables', req.params.id, 'Table');
  return checkoutTable(t, req.body.paymentMethod || 'cash', req.user);
}));

// ───────────── ORDERS ─────────────
r.get('/orders', requirePerm('orders:view'), wrap((req) => {
  const { from, to, status, type } = req.query;
  return db().orders.filter((o) =>
    (!from || o.createdAt >= from) && (!to || o.createdAt <= to) && (!status || o.status === status) && (!type || o.type === type),
  ).slice(-1000).reverse();
}));

r.post('/orders', requirePerm('orders:create'), wrap((req) => {
  // POS orders are created pre-accepted (and optionally paid) in a single atomic emit
  const order = createOrder({
    ...req.body,
    source: 'pos',
    initialStatus: 'accepted',
    paid: !!req.body.paid,
    createdBy: req.user.name,
  });
  return order;
}));

r.patch('/orders/:id/status', requirePerm('orders:update'), wrap((req) => {
  const o = find('orders', req.params.id, 'Order');
  const { status } = req.body;
  const role = req.user.role;
  const allowedStatuses = ['pending', 'accepted', 'preparing', 'ready', 'served', 'out_for_delivery', 'delivered', 'completed', 'cancelled'];
  if (!allowedStatuses.includes(status)) throw new Error('Unknown status');
  if (!['admin', 'manager'].includes(role)) {
    const allowed = TRANSITIONS[role]?.[o.status] || [];
    if (!allowed.includes(status)) throw new Error(`A ${role} can't move an order from "${o.status}" to "${status}"`);
    if (role === 'rider' && o.riderId !== req.user.id) throw new Error('This delivery is not assigned to you');
    if (role === 'waiter' && status === 'served' && o.type !== 'dine-in') throw new Error('Only dine-in orders can be served');
    if (role === 'waiter' && o.status === 'ready' && status === 'completed' && o.type !== 'takeaway') {
      throw new Error('Only ready takeaway orders can be handed over directly');
    }
  }
  if (status === 'out_for_delivery' && !o.riderId) throw new Error('Assign a rider first');
  if (status === 'cancelled' && !can(role, 'orders:cancel') && !(role === 'waiter' && o.status === 'pending')) throw new Error('Not allowed to cancel');
  return setOrderStatus(o, status, req.user);
}));

r.patch('/orders/:id/items/:itemId', requirePerm('kitchen:operate'), wrap((req) => {
  const o = find('orders', req.params.id, 'Order');
  const li = o.items.find((i) => i.id === req.params.itemId);
  if (!li) throw new Error('Line item not found');
  li.done = !!req.body.done;
  o.updatedAt = now();
  save();
  emitOrder(o);
  return o;
}));

r.post('/orders/:id/delay', requirePerm('kitchen:operate'), wrap((req) => {
  const o = find('orders', req.params.id, 'Order');
  if (!ACTIVE_STATUSES.includes(o.status)) throw new Error('Order is not active');
  return addDelay(o, req.body.minutes, req.body.reason, req.user);
}));

r.patch('/orders/:id/payment', requirePerm('orders:payment'), wrap((req) => {
  const o = find('orders', req.params.id, 'Order');
  o.paymentStatus = req.body.paymentStatus === 'unpaid' ? 'unpaid' : 'paid';
  o.paymentMethod = req.body.paymentMethod || o.paymentMethod || 'cash';
  o.updatedAt = now();
  save();
  emitOrder(o);
  return o;
}));

r.post('/orders/:id/assign', requirePerm('orders:assign'), wrap((req) => {
  const o = find('orders', req.params.id, 'Order');
  if (o.type !== 'delivery') throw new Error('Only delivery orders get riders');
  const rider = db().users.find((u) => u.id === req.body.riderId && u.role === 'rider' && u.active);
  if (!rider) throw new Error('Rider not found');
  const prev = o.riderId;
  o.riderId = rider.id;
  o.riderName = rider.name;
  o.riderCode = rider.riderCode;
  o.statusHistory.push({ status: `assigned:${rider.riderCode}`, at: now(), by: req.user.name });
  rider.riderStatus = 'busy';
  o.updatedAt = now();
  save();
  emitOrder(o);
  emitRider(rider);
  emitUser(rider.id, 'delivery:assigned', o);
  if (prev && prev !== rider.id) emitUser(prev, 'delivery:unassigned', { id: o.id });
  return o;
}));

// ───────────── SERVICE REQUESTS (waiter call / cleaning / bill …) ─────────────
r.get('/requests', requirePerm('requests:view'), wrap(() => db().requests.slice(-300).reverse()));

r.patch('/requests/:id', requirePerm('requests:handle'), wrap((req) => {
  const x = find('requests', req.params.id, 'Request');
  const { status } = req.body;
  if (!['acknowledged', 'resolved', 'open'].includes(status)) throw new Error('Bad status');
  x.status = status;
  if (status === 'acknowledged') { x.ackBy = req.user.name; x.ackAt = now(); }
  if (status === 'resolved') { x.resolvedBy = req.user.name; x.resolvedAt = now(); }
  if (x.type === 'cleaning' && status === 'resolved') {
    const t = db().tables.find((tt) => tt.id === x.tableId);
    if (t && t.status === 'cleaning') { t.status = 'free'; emitTable(t); }
  }
  save();
  emitRequest(x);
  return x;
}));

// ───────────── MENU ─────────────
r.get('/menu', requirePerm('menu:view'), wrap(() => ({ menu: db().menu, categories: db().categories })));

r.post('/menu', requirePerm('menu:manage'), wrap((req) => {
  const b = req.body;
  if (!b.name || !b.price || !b.categoryId) throw new Error('Name, price and category are required');
  const item = { id: uid('m_'), name: b.name, categoryId: b.categoryId, price: +b.price, emoji: b.emoji || '🍽️', prepTime: +b.prepTime || 10, description: b.description || '', recipe: b.recipe || [], tags: b.tags || [], available: b.available !== false, image: b.image || '' };
  db().menu.push(item);
  save();
  emitAll('menu:update', { menu: db().menu });
  return item;
}));

r.patch('/menu/:id', requirePerm('menu:view'), wrap((req) => {
  const item = find('menu', req.params.id, 'Menu item');
  if (can(req.user.role, 'menu:manage')) {
    Object.assign(item, pickFields(req.body, ['name', 'categoryId', 'emoji', 'description', 'recipe', 'tags', 'available', 'image']));
    if (req.body.price !== undefined) item.price = +req.body.price;
    if (req.body.prepTime !== undefined) item.prepTime = +req.body.prepTime;
  } else if (can(req.user.role, 'menu:availability') && req.body.available !== undefined) {
    item.available = !!req.body.available; // kitchen can 86 an item
  } else throw new Error('Not allowed');
  save();
  emitAll('menu:update', { menu: db().menu });
  return item;
}));

r.delete('/menu/:id', requirePerm('menu:manage'), wrap((req) => {
  db().menu = db().menu.filter((m) => m.id !== req.params.id);
  save();
  emitAll('menu:update', { menu: db().menu });
  return { ok: true };
}));

r.post('/categories', requirePerm('menu:manage'), wrap((req) => {
  if (!req.body.name) throw new Error('Name required');
  const c = { id: uid('c_'), name: req.body.name, emoji: req.body.emoji || '' };
  db().categories.push(c);
  save();
  emitAll('menu:update', { categories: db().categories });
  return c;
}));

// ───────────── DEALS (Admin & Manager create/edit/remove/schedule) ─────────────
r.get('/deals', requirePerm('menu:view'), wrap(() => (db().deals || []).map(enrichDeal)));

r.post('/deals', requirePerm('menu:manage'), wrap((req) => {
  const d = db();
  d.deals ||= [];
  const b = req.body || {};
  if (!b.title || !Number(b.dealPrice)) throw new Error('Deal title and price are required');
  const items = (b.items || []).filter((x) => x.menuId && +x.qty > 0).map((x) => ({ menuId: x.menuId, qty: Math.max(1, parseInt(x.qty, 10) || 1) }));
  if (!items.length) throw new Error('Select at least one menu item for the deal');
  const deal = {
    id: uid('d_'),
    title: String(b.title).trim().slice(0, 80),
    description: String(b.description || '').slice(0, 240),
    badge: String(b.badge || 'Special Deal').slice(0, 30),
    items,
    dealPrice: Math.max(1, +b.dealPrice),
    image: String(b.image || ''),
    active: b.active !== false,
    scheduleEnabled: !!b.scheduleEnabled,
    startAt: b.startAt ? new Date(b.startAt).toISOString() : null,
    endAt: b.endAt ? new Date(b.endAt).toISOString() : null,
    createdAt: now(),
  };
  d.deals.push(deal);
  save();
  const enriched = d.deals.map(enrichDeal);
  emitAll('deals:update', { deals: enriched });
  return enrichDeal(deal);
}));

r.patch('/deals/:id', requirePerm('menu:manage'), wrap((req) => {
  const d = db();
  d.deals ||= [];
  const deal = find('deals', req.params.id, 'Deal');
  const b = req.body || {};
  if (b.title !== undefined) deal.title = String(b.title).trim().slice(0, 80);
  if (b.description !== undefined) deal.description = String(b.description).slice(0, 240);
  if (b.badge !== undefined) deal.badge = String(b.badge).slice(0, 30);
  if (b.dealPrice !== undefined) deal.dealPrice = Math.max(1, +b.dealPrice);
  if (b.image !== undefined) deal.image = String(b.image);
  if (b.active !== undefined) deal.active = !!b.active;
  if (b.scheduleEnabled !== undefined) deal.scheduleEnabled = !!b.scheduleEnabled;
  if (b.startAt !== undefined) deal.startAt = b.startAt ? new Date(b.startAt).toISOString() : null;
  if (b.endAt !== undefined) deal.endAt = b.endAt ? new Date(b.endAt).toISOString() : null;
  if (Array.isArray(b.items)) {
    const items = b.items.filter((x) => x.menuId && +x.qty > 0).map((x) => ({ menuId: x.menuId, qty: Math.max(1, parseInt(x.qty, 10) || 1) }));
    if (!items.length) throw new Error('Select at least one menu item for the deal');
    deal.items = items;
  }
  save();
  emitAll('deals:update', { deals: d.deals.map(enrichDeal) });
  return enrichDeal(deal);
}));

r.delete('/deals/:id', requirePerm('menu:manage'), wrap((req) => {
  const d = db();
  d.deals = (d.deals || []).filter((x) => x.id !== req.params.id);
  save();
  emitAll('deals:update', { deals: d.deals.map(enrichDeal) });
  return { ok: true };
}));

// ───────────── ERP: INVENTORY / SUPPLIERS / EXPENSES ─────────────
r.get('/inventory', requirePerm('inventory:view'), wrap(() => ({ inventory: db().inventory, suppliers: db().suppliers, movements: db().stockMovements.slice(0, 100) })));

r.post('/inventory', requirePerm('inventory:manage'), wrap((req) => {
  const b = req.body;
  if (!b.name) throw new Error('Name required');
  const item = { id: uid('i_'), name: b.name, unit: b.unit || 'pcs', stock: +b.stock || 0, minStock: +b.minStock || 0, costPerUnit: +b.costPerUnit || 0, supplierId: b.supplierId || null };
  db().inventory.push(item);
  save();
  emitStaff('inventory:update', item);
  return item;
}));

r.patch('/inventory/:id', requirePerm('inventory:manage'), wrap((req) => {
  const item = find('inventory', req.params.id, 'Inventory item');
  Object.assign(item, pickFields(req.body, ['name', 'unit', 'supplierId']));
  ['minStock', 'costPerUnit'].forEach((k) => req.body[k] !== undefined && (item[k] = +req.body[k]));
  save();
  emitStaff('inventory:update', item);
  return item;
}));

r.post('/inventory/:id/adjust', requirePerm('inventory:manage'), wrap((req) => {
  const item = find('inventory', req.params.id, 'Inventory item');
  const change = +req.body.change;
  if (!change) throw new Error('Change amount required');
  item.stock = +(item.stock + change).toFixed(3);
  db().stockMovements.unshift({ id: uid('sm_'), inventoryId: item.id, change, reason: req.body.reason || (change > 0 ? 'Restock' : 'Wastage'), at: now(), by: req.user.name });
  if (change > 0 && req.body.recordExpense) {
    db().expenses.push({ id: uid('e_'), title: `Purchase: ${item.name} (${change} ${item.unit})`, amount: Math.round(change * item.costPerUnit), category: 'Inventory', date: now() });
    emitStaff('finance:update', { at: now() });
  }
  save();
  emitStaff('inventory:update', item);
  emitStaff('erp:update', { at: now() });
  return item;
}));

r.delete('/inventory/:id', requirePerm('inventory:manage'), wrap((req) => {
  db().inventory = db().inventory.filter((i) => i.id !== req.params.id);
  save();
  emitStaff('inventory:delete', { id: req.params.id });
  emitStaff('erp:update', { at: now() });
  return { ok: true };
}));

r.post('/suppliers', requirePerm('inventory:manage'), wrap((req) => {
  if (!req.body.name) throw new Error('Name required');
  const s = { id: uid('s_'), ...pickFields(req.body, ['name', 'phone', 'email', 'category']) };
  db().suppliers.push(s);
  save();
  emitStaff('erp:update', { at: now() });
  return s;
}));

r.get('/expenses', requirePerm('finance:view'), wrap(() => db().expenses.slice().reverse()));
r.post('/expenses', requirePerm('finance:manage'), wrap((req) => {
  const b = req.body;
  if (!b.title || !b.amount) throw new Error('Title and amount required');
  const e = { id: uid('e_'), title: b.title, amount: +b.amount, category: b.category || 'Misc', date: b.date || now() };
  db().expenses.push(e);
  save();
  emitStaff('finance:update', { at: now() });
  return e;
}));
r.delete('/expenses/:id', requirePerm('finance:manage'), wrap((req) => {
  db().expenses = db().expenses.filter((e) => e.id !== req.params.id);
  save();
  emitStaff('finance:update', { at: now() });
  return { ok: true };
}));

// ───────────── PAYROLL ─────────────
const DEFAULT_SALARY = { admin: 120000, manager: 85000, kitchen: 65000, waiter: 42000, rider: 38000 };

r.get('/payroll', requirePerm('finance:view'), wrap((req) => {
  const d = db();
  d.payroll ||= [];
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const staff = d.users.map((u) => ({
    ...publicUser(u),
    baseSalary: u.baseSalary ?? DEFAULT_SALARY[u.role] ?? 40000,
  }));
  const records = d.payroll.filter((p) => !req.query.month || p.month === month);
  return { month, staff, records };
}));

r.patch('/payroll/salary/:userId', requirePerm('finance:manage'), wrap((req) => {
  const u = find('users', req.params.userId, 'Staff member');
  const salary = Math.max(0, Number(req.body.baseSalary) || 0);
  u.baseSalary = salary;
  save();
  return { ...publicUser(u), baseSalary: u.baseSalary };
}));

r.post('/payroll/generate', requirePerm('finance:manage'), wrap((req) => {
  const d = db();
  d.payroll ||= [];
  const month = String(req.body.month || new Date().toISOString().slice(0, 7)).slice(0, 7);
  const created = [];
  for (const u of d.users.filter((x) => x.active !== false)) {
    if (d.payroll.some((p) => p.userId === u.id && p.month === month)) continue;
    const baseSalary = u.baseSalary ?? DEFAULT_SALARY[u.role] ?? 40000;
    const rec = {
      id: uid('pr_'), userId: u.id, month, baseSalary, bonus: 0, overtime: 0, deductions: 0,
      netPay: baseSalary, status: 'pending', paymentMethod: 'bank', paidAt: null, paidBy: null, notes: '',
    };
    d.payroll.push(rec);
    created.push(rec);
  }
  save();
  return { created: created.length, records: d.payroll.filter((p) => p.month === month) };
}));

r.post('/payroll', requirePerm('finance:manage'), wrap((req) => {
  const d = db();
  d.payroll ||= [];
  const b = req.body || {};
  const u = find('users', b.userId, 'Staff member');
  const month = String(b.month || new Date().toISOString().slice(0, 7)).slice(0, 7);
  const baseSalary = Math.max(0, Number(b.baseSalary ?? u.baseSalary ?? DEFAULT_SALARY[u.role] ?? 40000));
  const bonus = Math.max(0, Number(b.bonus) || 0);
  const overtime = Math.max(0, Number(b.overtime) || 0);
  const deductions = Math.max(0, Number(b.deductions) || 0);
  const netPay = Math.max(0, baseSalary + bonus + overtime - deductions);
  const existing = d.payroll.find((p) => p.userId === u.id && p.month === month);
  if (existing) {
    Object.assign(existing, { baseSalary, bonus, overtime, deductions, netPay, notes: String(b.notes || '').slice(0, 200), paymentMethod: b.paymentMethod || existing.paymentMethod });
    save();
    return existing;
  }
  const rec = {
    id: uid('pr_'), userId: u.id, month, baseSalary, bonus, overtime, deductions, netPay,
    status: 'pending', paymentMethod: b.paymentMethod || 'bank', paidAt: null, paidBy: null, notes: String(b.notes || '').slice(0, 200),
  };
  d.payroll.push(rec);
  save();
  return rec;
}));

r.patch('/payroll/:id/pay', requirePerm('finance:manage'), wrap((req) => {
  const d = db();
  d.payroll ||= [];
  const rec = d.payroll.find((p) => p.id === req.params.id);
  if (!rec) throw new Error('Payroll record not found');
  if (rec.status === 'paid') return rec;
  rec.status = 'paid';
  rec.paymentMethod = req.body.paymentMethod || rec.paymentMethod || 'bank';
  rec.paidAt = now();
  rec.paidBy = req.user.name;
  if (req.body.recordExpense !== false) {
    const u = d.users.find((x) => x.id === rec.userId);
    d.expenses.push({
      id: uid('e_'),
      title: `Salary: ${u?.name || 'Staff'} (${rec.month})`,
      amount: rec.netPay,
      category: 'Salaries',
      date: now(),
    });
  }
  save();
  emitStaff('finance:update', { at: now() });
  return rec;
}));

r.delete('/payroll/:id', requirePerm('finance:manage'), wrap((req) => {
  const d = db();
  d.payroll ||= [];
  d.payroll = d.payroll.filter((p) => p.id !== req.params.id);
  save();
  emitStaff('finance:update', { at: now() });
  return { ok: true };
}));

// ───────────── REPORTS ─────────────
r.get('/reports/summary', requirePerm('dashboard:view'), wrap((req) => {
  const d = db();
  const days = Math.min(90, +req.query.days || 7);
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const valid = d.orders.filter((o) => o.status !== 'cancelled' && new Date(o.createdAt) >= start);
  const byDay = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(start.getTime() + i * 86400000);
    const key = day.toISOString().slice(0, 10);
    const list = valid.filter((o) => new Date(o.createdAt).toDateString() === day.toDateString());
    byDay.push({ date: key, label: day.toLocaleDateString('en', { weekday: 'short' }), revenue: list.reduce((s, o) => s + o.total, 0), orders: list.length });
  }
  const itemMap = {};
  valid.forEach((o) => o.items.forEach((i) => {
    itemMap[i.menuId] ||= { name: i.name, emoji: i.emoji, qty: 0, revenue: 0 };
    itemMap[i.menuId].qty += i.qty;
    itemMap[i.menuId].revenue += i.qty * i.price;
  }));
  const byType = ['dine-in', 'takeaway', 'delivery'].map((t) => ({ name: t, value: valid.filter((o) => o.type === t).reduce((s, o) => s + o.total, 0) }));
  const hours = Array.from({ length: 24 }, (_, h) => ({ hour: `${h}:00`, orders: valid.filter((o) => new Date(o.createdAt).getHours() === h).length }));
  const revenue = valid.reduce((s, o) => s + o.total, 0);
  const expenses = d.expenses.filter((e) => new Date(e.date) >= start).reduce((s, e) => s + e.amount, 0);
  const ratings = d.feedback.filter((f) => new Date(f.createdAt) >= start);
  return {
    byDay, byType, hours,
    topItems: Object.values(itemMap).sort((a, b) => b.qty - a.qty).slice(0, 6),
    totals: {
      revenue, orders: valid.length, avgTicket: valid.length ? Math.round(revenue / valid.length) : 0, expenses,
      profit: revenue - expenses,
      avgRating: ratings.length ? +(ratings.reduce((s, f) => s + f.rating, 0) / ratings.length).toFixed(1) : 0,
      feedbackCount: ratings.length,
    },
  };
}));

// ───────────── CRM ─────────────
r.get('/customers', requirePerm('crm:view'), wrap(() => db().customers.slice().sort((a, b) => b.totalSpent - a.totalSpent)));
r.post('/customers', requirePerm('crm:manage'), wrap((req) => {
  if (!req.body.name || !req.body.phone) throw new Error('Name & phone required');
  const c = { id: uid('cu_'), visits: 0, totalSpent: 0, points: 0, lastVisit: now(), tags: [], notes: '', email: '', ...pickFields(req.body, ['name', 'phone', 'email', 'tags', 'notes']) };
  db().customers.push(c);
  save();
  emitStaff('customer:update', c);
  return c;
}));
r.patch('/customers/:id', requirePerm('crm:manage'), wrap((req) => {
  const c = find('customers', req.params.id, 'Customer');
  Object.assign(c, pickFields(req.body, ['name', 'phone', 'email', 'tags', 'notes', 'points']));
  save();
  emitStaff('customer:update', c);
  return c;
}));
r.get('/feedback', requirePerm('crm:view'), wrap(() => db().feedback.slice().reverse()));

// ───────────── STAFF / RIDERS ─────────────
r.get('/users', requirePerm('staff:view'), wrap(() => db().users.map(publicUser)));
r.post('/users', requirePerm('staff:manage'), wrap((req) => {
  const b = req.body;
  if (!b.name || !b.username || !b.password || !ROLES.includes(b.role)) throw new Error('Name, username, password and a valid role are required');
  const username = b.username.toLowerCase().trim();
  if (db().users.some((u) => u.username === username)) throw new Error('Username taken');
  const avatars = { admin: '👑', manager: '🧠', waiter: '🛎️', kitchen: '👨‍🍳', rider: '🛵' };
  const u = { id: uid('u_'), name: b.name, username, passwordHash: bcrypt.hashSync(b.password, 8), role: b.role, active: true, phone: b.phone || '', avatar: avatars[b.role] };
  if (b.role === 'rider') {
    const n = 100 + db().users.filter((x) => x.role === 'rider').length + 1;
    Object.assign(u, { riderCode: `RDR-${n}`, vehicle: b.vehicle || '', riderStatus: 'offline', location: { ...db().settings.location, updatedAt: now() } });
  }
  db().users.push(u);
  save();
  emitStaff('users:update', publicUser(u));
  return publicUser(u);
}));
r.patch('/users/:id', requirePerm('staff:manage'), wrap((req) => {
  const u = find('users', req.params.id, 'User');
  if (u.id === req.user.id && (req.body.active === false || (req.body.role && req.body.role !== 'admin'))) throw new Error("You can't demote or disable yourself");
  Object.assign(u, pickFields(req.body, ['name', 'phone', 'active', 'vehicle']));
  if (req.body.role && ROLES.includes(req.body.role)) u.role = req.body.role;
  if (req.body.password) u.passwordHash = bcrypt.hashSync(req.body.password, 8);
  save();
  emitStaff('users:update', publicUser(u));
  return publicUser(u);
}));

// Rider self-service
r.patch('/rider/status', requirePerm('rider:operate'), wrap((req) => {
  const u = db().users.find((x) => x.id === req.user.id);
  if (!['available', 'offline', 'busy'].includes(req.body.riderStatus)) throw new Error('Bad status');
  u.riderStatus = req.body.riderStatus;
  save();
  emitRider(u);
  return publicUser(u);
}));

// ───────────── SETTINGS / META ─────────────
r.patch('/settings', requirePerm('settings:manage'), wrap((req) => {
  const s = db().settings;
  Object.assign(s, pickFields(req.body, ['restaurantName', 'tagline', 'currency', 'googlePlaceId', 'googleReviewUrl', 'publicBaseUrl', 'address', 'phone', 'wifi', 'location']));
  ['taxRate', 'serviceCharge', 'deliveryFee'].forEach((k) => req.body[k] !== undefined && (s[k] = +req.body[k]));
  save();
  emitAll('settings:update', { ...s, googleReviewUrlResolved: googleReviewUrl() });
  return { ...s, googleReviewUrlResolved: googleReviewUrl() };
}));

r.get('/meta/lan', requirePerm('tables:view'), wrap(() => {
  const ips = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  return { ips };
}));

export default r;
