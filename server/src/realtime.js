import { db, save } from './db.js';
import { verifyToken, publicUser } from './auth.js';

let io = null;

export function initRealtime(server) {
  io = server;
  io.on('connection', (socket) => {
    const { token, tableId, tableToken, orderId, orderToken } = socket.handshake.auth || {};

    // ---- Staff connections ----
    if (token) {
      const user = verifyToken(token);
      if (!user) return socket.disconnect(true);
      socket.data.user = user;
      socket.join(`user:${user.id}`);
      if (['admin', 'manager', 'waiter'].includes(user.role)) socket.join('staff');
      if (['admin', 'manager', 'kitchen'].includes(user.role)) socket.join('kitchen');
      if (user.role === 'rider') socket.join('riders');

      socket.on('rider:location', ({ lat, lng } = {}) => {
        if (user.role !== 'rider' || typeof lat !== 'number' || typeof lng !== 'number') return;
        const u = db().users.find((x) => x.id === user.id);
        u.location = { lat, lng, updatedAt: new Date().toISOString() };
        if (u.riderStatus === 'offline') u.riderStatus = 'available';
        save();
        const payload = { riderId: u.id, location: u.location, riderStatus: u.riderStatus };
        io.to('staff').emit('rider:location', payload);
        db().orders
          .filter((o) => o.riderId === u.id && o.status === 'out_for_delivery')
          .forEach((o) => io.to(`order:${o.id}`).emit('rider:location', payload));
      });
    }

    // ---- Guest (QR table) connections ----
    if (tableId) {
      const t = db().tables.find((x) => x.id === tableId && x.token === tableToken);
      if (t) socket.join(`table:${t.id}`);
    }
    // ---- Guest (delivery tracking) connections ----
    if (orderId) {
      const o = db().orders.find((x) => x.id === orderId && x.publicToken === orderToken);
      if (o) socket.join(`order:${o.id}`);
    }
  });
}

export function emitOrder(order, event = 'order:update') {
  if (!io) return;
  const rooms = ['staff', 'kitchen', `order:${order.id}`];
  if (order.tableId) rooms.push(`table:${order.tableId}`);
  if (order.riderId) rooms.push(`user:${order.riderId}`);
  if (order.type === 'delivery' && ['ready', 'preparing'].includes(order.status)) rooms.push('riders');
  io.to(rooms).emit(event, order);
}

export function emitRequest(reqObj, event = 'request:update') {
  if (!io) return;
  io.to(['staff', `table:${reqObj.tableId}`]).emit(event, reqObj);
}

export function emitTable(table) {
  io?.to('staff').emit('table:update', table);
}

export function emitStaff(event, payload) {
  io?.to('staff').emit(event, payload);
}

export function emitKitchen(event, payload) {
  io?.to('kitchen').emit(event, payload);
}

export function emitUser(userId, event, payload) {
  io?.to(`user:${userId}`).emit(event, payload);
}

export function emitRider(user) {
  io?.to(['staff', `user:${user.id}`]).emit('rider:update', publicUser(user));
}

export function emitAll(event, payload) {
  io?.emit(event, payload);
}
