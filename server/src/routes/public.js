// Public (guest) API — QR table ordering, service calls, feedback, online delivery orders & tracking.
import { Router } from 'express';
import { db, save, uid, now } from '../db.js';
import { createOrder, publicSettings, googleReviewUrl, ACTIVE_STATUSES, enrichDeal } from '../logic.js';
import { emitRequest, emitStaff } from '../realtime.js';

const r = Router();
const wrap = (fn) => (req, res) => {
  try {
    const out = fn(req, res);
    if (out !== undefined && !res.headersSent) res.json(out);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
};

// naive in-memory rate limiter for guest writes
const hits = new Map();
const limit = (key, max = 20, windowMs = 60000) => {
  const nowMs = Date.now();
  const arr = (hits.get(key) || []).filter((t) => nowMs - t < windowMs);
  arr.push(nowMs);
  hits.set(key, arr);
  if (arr.length > max) throw new Error('Too many requests — please wait a moment.');
};

const guestTable = (req) => {
  const t = db().tables.find((x) => x.id === req.params.id);
  const token = req.query.token || req.body?.token;
  if (!t || t.token !== token) throw new Error('This QR code is invalid or expired. Ask the staff for a fresh one.');
  return t;
};

const sanitizeOrder = (o) => {
  const { stockDeducted, ...rest } = o;
  return rest;
};

r.get('/info', wrap(() => {
  const nowMs = Date.now();
  const deals = (db().deals || [])
    .filter((d) => d.active && (!d.scheduleEnabled || !d.endAt || new Date(d.endAt).getTime() > nowMs))
    .map(enrichDeal);
  return {
    settings: publicSettings(),
    categories: db().categories,
    menu: db().menu.map(({ recipe, ...m }) => m),
    deals,
  };
}));

r.get('/table/:id', wrap((req) => {
  const t = guestTable(req);
  const d = db();
  const orders = t.sessionId ? d.orders.filter((o) => o.sessionId === t.sessionId).map(sanitizeOrder) : [];
  const requests = d.requests.filter((x) => x.tableId === t.id && x.status !== 'resolved');
  return {
    table: { id: t.id, name: t.name, number: t.number, zone: t.zone, seats: t.seats, status: t.status, sessionId: t.sessionId },
    orders, requests,
  };
}));

r.post('/table/:id/order', wrap((req) => {
  const t = guestTable(req);
  limit(`order:${t.id}`, 10);
  const order = createOrder({ type: 'dine-in', source: 'qr', tableId: t.id, items: req.body.items, customer: req.body.customer, notes: req.body.notes, createdBy: 'QR guest' });
  return sanitizeOrder(order);
}));

const REQUEST_TYPES = {
  waiter: { label: 'Call waiter', emoji: '🙋' },
  cleaning: { label: 'Table cleaning', emoji: '🧽' },
  bill: { label: 'Bring the bill', emoji: '🧾' },
  water: { label: 'Water please', emoji: '💧' },
  cutlery: { label: 'Extra cutlery', emoji: '🍴' },
  napkins: { label: 'Napkins / tissues', emoji: '🧻' },
  other: { label: 'Something else', emoji: '💬' },
};

r.post('/table/:id/request', wrap((req) => {
  const t = guestTable(req);
  limit(`req:${t.id}`, 12);
  const type = REQUEST_TYPES[req.body.type] ? req.body.type : 'other';
  const d = db();
  const dupe = d.requests.find((x) => x.tableId === t.id && x.type === type && x.status !== 'resolved');
  if (dupe) return dupe; // idempotent: don't spam staff
  const x = { id: uid('rq_'), tableId: t.id, tableName: t.name, type, ...REQUEST_TYPES[type], note: String(req.body.note || '').slice(0, 140), status: 'open', createdAt: now() };
  d.requests.push(x);
  if (type === 'cleaning' && t.status === 'free') t.status = 'cleaning';
  save();
  emitRequest(x, 'request:new');
  return x;
}));

r.post('/feedback', wrap((req) => {
  const b = req.body || {};
  limit(`fb:${req.ip}`, 6);
  const rating = Math.max(1, Math.min(5, parseInt(b.rating, 10) || 0));
  if (!rating) throw new Error('Pick a rating');
  let table = null;
  if (b.tableId) {
    table = db().tables.find((x) => x.id === b.tableId && x.token === b.token);
    if (!table) throw new Error('Invalid table');
  }
  const clamp = (v) => (v ? Math.max(1, Math.min(5, parseInt(v, 10))) : null);
  const f = {
    id: uid('f_'), tableId: table?.id || null, tableName: table?.name || null, orderId: b.orderId || null,
    rating, food: clamp(b.food), service: clamp(b.service), ambience: clamp(b.ambience),
    comment: String(b.comment || '').slice(0, 500), name: String(b.name || 'Anonymous').slice(0, 60), phone: String(b.phone || '').slice(0, 20),
    redirectedToGoogle: rating >= 4, createdAt: now(),
  };
  db().feedback.push(f);
  save();
  emitStaff('feedback:new', f);
  return { ok: true, feedback: f, googleReviewUrl: rating >= 4 ? googleReviewUrl() : null };
}));

// ── Online ordering (delivery / takeaway) ──
r.post('/online-order', wrap((req) => {
  limit(`online:${req.ip}`, 6);
  const b = req.body || {};
  const type = b.type === 'takeaway' ? 'takeaway' : 'delivery';
  if (!b.customer?.name || !b.customer?.phone) throw new Error('Name and phone are required');
  if (type === 'delivery' && (!b.customer.address || !b.customer.location)) throw new Error('Drop a pin & enter your address for delivery');
  const order = createOrder({ type, source: 'online', items: b.items, customer: b.customer, notes: b.notes, paymentMethod: 'cash', createdBy: 'Online' });
  return { id: order.id, code: order.code, publicToken: order.publicToken };
}));

r.get('/track', wrap((req) => {
  limit(`track:${req.ip}`, 25);
  const raw = String(req.query.q || '').trim().replace(/^#/, '');
  if (!raw) throw new Error('Enter your order number (e.g. 1068)');
  const o = db().orders
    .slice()
    .reverse()
    .find((x) => String(x.code) === raw || x.id.toLowerCase() === raw.toLowerCase());
  if (!o) throw new Error(`Order #${raw} not found. Please check your order number.`);
  return { id: o.id, code: o.code, publicToken: o.publicToken, status: o.status, type: o.type };
}));

r.get('/orders/:id', wrap((req) => {
  const o = db().orders.find((x) => x.id === req.params.id && x.publicToken === req.query.t);
  if (!o) throw new Error('Order not found');
  const rider = o.riderId ? db().users.find((u) => u.id === o.riderId) : null;
  return {
    order: sanitizeOrder(o),
    rider: rider ? { id: rider.id, name: rider.name, riderCode: rider.riderCode, phone: rider.phone, vehicle: rider.vehicle, avatar: rider.avatar, location: rider.location } : null,
    restaurant: publicSettings(),
    active: ACTIVE_STATUSES.includes(o.status),
  };
}));

export default r;
