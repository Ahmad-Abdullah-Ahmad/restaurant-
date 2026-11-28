import { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { api, getToken } from './api';
import { useAuth } from './auth';
import { chime } from './utils';

const LiveCtx = createContext(null);

const upsert = (list = [], item) => {
  const i = list.findIndex((x) => x.id === item.id);
  if (i === -1) return [...list, item];
  const copy = list.slice();
  copy[i] = { ...copy[i], ...item };
  return copy;
};

export function LiveProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({ loading: true });
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);

  const refresh = useCallback(async () => {
    const d = await api.get('/bootstrap');
    setData({ ...d, loading: false });
  }, []);

  useEffect(() => {
    if (!user) return;
    refresh().catch((e) => toast.error(e.message));
    const s = io({ auth: { token: getToken() }, transports: ['websocket', 'polling'] });
    socketRef.current = s;
    const role = user.role;
    const set = (fn) => setData((d) => ({ ...d, ...fn(d) }));

    s.on('connect', () => setConnected(true));
    s.on('disconnect', () => setConnected(false));

    s.on('order:new', (o) => {
      if (role === 'rider') return;
      set((d) => ({ orders: upsert(d.orders, o) }));
      chime('new');
      toast(`${o.tableName ? o.tableName : o.type === 'delivery' ? 'Delivery' : 'Takeaway'} · new order #${o.code}`);
    });
    s.on('order:update', (o) => {
      if (role === 'rider' && o.riderId !== user.id) {
        set((d) => ({ orders: (d.orders || []).filter((x) => x.id !== o.id) }));
        return;
      }
      setData((d) => {
        const prev = d.orders?.find((x) => x.id === o.id);
        if (prev && prev.status !== o.status && o.status === 'ready' && ['admin', 'manager', 'waiter'].includes(role)) {
          chime('done');
          toast.success(`Order #${o.code} is ready ${o.tableName ? `for ${o.tableName}` : ''}`);
        }
        return { ...d, orders: upsert(d.orders, o) };
      });
    });
    s.on('order:delay', (x) => {
      if (!['admin', 'manager', 'waiter'].includes(role)) return;
      chime('alert');
      toast(`Order #${x.code} delayed +${x.minutes}m — ${x.reason}`);
    });
    s.on('request:new', (r) => {
      set((d) => ({ requests: upsert(d.requests, r) }));
      chime('alert');
      toast(`${r.tableName}: ${r.label}`, { duration: 6000 });
    });
    s.on('request:update', (r) => set((d) => ({ requests: upsert(d.requests, r) })));
    s.on('table:update', (t) => set((d) => ({ tables: upsert(d.tables, t) })));
    s.on('table:delete', ({ id }) => set((d) => ({ tables: (d.tables || []).filter((t) => t.id !== id) })));
    s.on('menu:update', (m) => set(() => m));
    s.on('deals:update', (dl) => set(() => dl));
    s.on('settings:update', (st) => set(() => ({ settings: st })));
    s.on('inventory:update', (i) => set((d) => (d.inventory ? { inventory: upsert(d.inventory, i) } : {})));
    s.on('inventory:low', (i) => {
      set((d) => (d.inventory ? { inventory: upsert(d.inventory, i) } : {}));
      toast(`Low stock: ${i.name} (${i.stock} ${i.unit})`);
    });
    s.on('users:update', (u) => set((d) => ({ users: upsert(d.users, u) })));
    s.on('rider:update', (u) => set((d) => ({ users: upsert(d.users, u), ...(d.me && d.me.id === u.id ? { me: { ...d.me, ...u } } : {}) })));
    s.on('rider:location', ({ riderId, location, riderStatus }) => set((d) => ({ users: upsert(d.users, { id: riderId, location, riderStatus }) })));
    s.on('feedback:new', (f) => toast(`New ${f.rating}/5 feedback ${f.tableName ? `from ${f.tableName}` : ''}`));
    s.on('delivery:assigned', (o) => {
      set((d) => ({ orders: upsert(d.orders, o) }));
      chime('new');
      toast(`New delivery assigned · #${o.code}`);
    });
    s.on('delivery:unassigned', ({ id }) => set((d) => ({ orders: (d.orders || []).filter((x) => x.id !== id) })));

    return () => s.disconnect();
  }, [user, refresh]);

  const value = useMemo(() => ({ ...data, connected, refresh, socket: socketRef, setData }), [data, connected, refresh]);
  return <LiveCtx.Provider value={value}>{children}</LiveCtx.Provider>;
}

export const useLive = () => useContext(LiveCtx);

export function useTick(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}
