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

const mergeOrders = (prevOrders = [], freshOrders = []) => {
  if (!prevOrders.length) return freshOrders;
  const byId = new Map(prevOrders.map((o) => [o.id, o]));
  for (const fo of freshOrders) {
    const po = byId.get(fo.id);
    if (!po || (fo.updatedAt || '') >= (po.updatedAt || '')) {
      byId.set(fo.id, fo);
    }
  }
  const freshIds = new Set(freshOrders.map((o) => o.id));
  // Keep any brand-new socket order that arrived within the last 5 seconds while bootstrap was in flight
  const nowMs = Date.now();
  return Array.from(byId.values()).filter(
    (o) => freshIds.has(o.id) || nowMs - new Date(o.createdAt || 0).getTime() < 5000,
  );
};

export function LiveProvider({ children }) {
  const { user } = useAuth();
  const [data, setData] = useState({ loading: true, financeRev: 0, crmRev: 0 });
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const seenOrdersRef = useRef(new Set());
  const bootedRef = useRef(false);

  const notifyNewOrderOnce = useCallback((o, role) => {
    if (!o?.id || seenOrdersRef.current.has(o.id)) return;
    seenOrdersRef.current.add(o.id);
    if (role === 'rider') return;
    chime('new');
    toast(`${o.tableName ? o.tableName : o.type === 'delivery' ? 'Delivery' : 'Takeaway'} · new order #${o.code}`);
  }, []);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    try {
      const d = await api.get('/bootstrap');
      setConnected(true);
      const role = user?.role;
      if (!bootedRef.current) {
        (d.orders || []).forEach((o) => seenOrdersRef.current.add(o.id));
        bootedRef.current = true;
      } else if (d.orders) {
        // Alert for any new order caught via reconnect / background sync that Socket.IO hadn't announced yet
        d.orders.forEach((o) => {
          if (!seenOrdersRef.current.has(o.id) && ['pending', 'accepted', 'preparing'].includes(o.status)) {
            notifyNewOrderOnce(o, role);
          } else {
            seenOrdersRef.current.add(o.id);
          }
        });
      }
      setData((prev) => ({
        ...prev,
        ...d,
        orders: d.orders ? mergeOrders(prev.orders, d.orders) : prev.orders,
        loading: false,
      }));
    } catch (e) {
      if (!e.status) setConnected(false);
      if (!silent) toast.error(e.message);
    }
  }, [user?.role, notifyNewOrderOnce]);

  useEffect(() => {
    if (!user) {
      bootedRef.current = false;
      seenOrdersRef.current = new Set();
      return;
    }

    refresh();

    const isServerlessHost = /\.vercel\.app$/i.test(window.location.hostname);
    const s = isServerlessHost
      ? null
      : io('/', {
          auth: (cb) => cb({ token: getToken() }),
          transports: ['polling', 'websocket'],
          reconnection: true,
          reconnectionDelay: 500,
          reconnectionDelayMax: 2500,
        });
    socketRef.current = s;
    const role = user.role;
    const set = (fn) => setData((d) => ({ ...d, ...fn(d) }));

    if (s) {
      let didConnectOnce = false;
      s.on('connect', () => {
        setConnected(true);
        if (didConnectOnce) refresh({ silent: true });
        didConnectOnce = true;
      });
      s.on('disconnect', () => {});

      s.on('order:new', (o) => {
        if (role === 'rider') return;
        set((d) => ({ orders: upsert(d.orders, o), financeRev: (d.financeRev || 0) + 1, crmRev: (d.crmRev || 0) + 1 }));
        notifyNewOrderOnce(o, role);
      });

      s.on('order:update', (o) => {
        seenOrdersRef.current.add(o.id);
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
          return { ...d, orders: upsert(d.orders, o), financeRev: (d.financeRev || 0) + 1 };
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
      s.on('inventory:update', (i) => set((d) => (d.inventory ? { inventory: upsert(d.inventory, i), erpRev: (d.erpRev || 0) + 1 } : {})));
      s.on('inventory:delete', ({ id }) => set((d) => (d.inventory ? { inventory: d.inventory.filter((x) => x.id !== id), erpRev: (d.erpRev || 0) + 1 } : {})));
      s.on('erp:update', () => set((d) => ({ erpRev: (d.erpRev || 0) + 1 })));
      s.on('inventory:low', (i) => {
        set((d) => (d.inventory ? { inventory: upsert(d.inventory, i) } : {}));
        toast(`Low stock: ${i.name} (${i.stock} ${i.unit})`);
      });
      s.on('users:update', (u) => set((d) => ({ users: upsert(d.users, u), financeRev: (d.financeRev || 0) + 1 })));
      s.on('rider:update', (u) => set((d) => ({ users: upsert(d.users, u), ...(d.me && d.me.id === u.id ? { me: { ...d.me, ...u } } : {}) })));
      s.on('rider:location', ({ riderId, location, riderStatus }) => set((d) => ({ users: upsert(d.users, { id: riderId, location, riderStatus }) })));
      s.on('finance:update', () => set((d) => ({ financeRev: (d.financeRev || 0) + 1 })));
      s.on('customer:update', () => set((d) => ({ crmRev: (d.crmRev || 0) + 1 })));
      s.on('feedback:new', (f) => {
        set((d) => ({ crmRev: (d.crmRev || 0) + 1 }));
        toast(`New ${f.rating}/5 feedback ${f.tableName ? `from ${f.tableName}` : ''}`);
      });
      s.on('delivery:assigned', (o) => {
        seenOrdersRef.current.add(o.id);
        set((d) => ({ orders: upsert(d.orders, o) }));
        chime('new');
        toast(`New delivery assigned · #${o.code}`);
      });
      s.on('delivery:unassigned', ({ id }) => set((d) => ({ orders: (d.orders || []).filter((x) => x.id !== id) })));
    }

    // Sync immediately on tab focus/visibility + lightweight 3s background safety-net sync
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh({ silent: true });
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    const pollId = setInterval(() => {
      if (document.visibilityState === 'visible') refresh({ silent: true });
    }, 3000);

    return () => {
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(pollId);
      s?.disconnect();
    };
  }, [user, refresh, notifyNewOrderOnce]);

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
