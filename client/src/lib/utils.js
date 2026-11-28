export const money = (n, cur = 'Rs') => `${cur} ${Math.round(n || 0).toLocaleString('en-US')}`;

export const minsSince = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));

export function timeAgo(iso) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 45) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export const clock = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function mmss(ms) {
  const neg = ms < 0;
  const t = Math.abs(Math.floor(ms / 1000));
  const m = Math.floor(t / 60);
  const s = t % 60;
  return `${neg ? '-' : ''}${m}:${String(s).padStart(2, '0')}`;
}

export const STATUS = {
  pending: { label: 'New', cls: 'bg-bubble-100 text-bubble-500', dot: 'bg-bubble-400' },
  accepted: { label: 'Accepted', cls: 'bg-sky2-100 text-sky-700', dot: 'bg-sky2-400' },
  preparing: { label: 'Cooking', cls: 'bg-butter-100 text-amber-700', dot: 'bg-butter-400' },
  ready: { label: 'Ready', cls: 'bg-mint-100 text-emerald-700', dot: 'bg-mint-400' },
  served: { label: 'Served', cls: 'bg-lav-100 text-lav-600', dot: 'bg-lav-400' },
  out_for_delivery: { label: 'On the way', cls: 'bg-peach-100 text-orange-700', dot: 'bg-peach-400' },
  delivered: { label: 'Delivered', cls: 'bg-mint-100 text-emerald-700', dot: 'bg-mint-500' },
  completed: { label: 'Completed', cls: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  cancelled: { label: 'Cancelled', cls: 'bg-red-50 text-red-500', dot: 'bg-red-400' },
};

export const ACTIVE = ['pending', 'accepted', 'preparing', 'ready', 'served', 'out_for_delivery'];
export const KITCHEN_ACTIVE = ['pending', 'accepted', 'preparing', 'ready'];

export const TYPE = {
  'dine-in': { label: 'Dine-in', cls: 'bg-lav-100 text-lav-600' },
  takeaway: { label: 'Takeaway', cls: 'bg-butter-100 text-amber-700' },
  delivery: { label: 'Delivery', cls: 'bg-peach-100 text-orange-700' },
};

export const TABLE_STATUS = {
  free: { label: 'Free', cls: 'bg-mint-50 border-mint-200', badge: 'bg-mint-200 text-emerald-800', dot: 'bg-mint-500' },
  occupied: { label: 'Occupied', cls: 'bg-lav-50 border-lav-200', badge: 'bg-lav-200 text-lav-600', dot: 'bg-lav-500' },
  reserved: { label: 'Reserved', cls: 'bg-butter-50 border-butter-200', badge: 'bg-butter-200 text-amber-800', dot: 'bg-amber-400' },
  cleaning: { label: 'Cleaning', cls: 'bg-sky2-50 border-sky2-200', badge: 'bg-sky2-200 text-sky-800', dot: 'bg-sky2-400' },
};

export const ROLE_META = {
  admin: { label: 'Admin', cls: 'bg-lav-200 text-lav-600' },
  manager: { label: 'Manager', cls: 'bg-mint-200 text-emerald-800' },
  waiter: { label: 'Waiter', cls: 'bg-butter-200 text-amber-800' },
  kitchen: { label: 'Kitchen', cls: 'bg-peach-200 text-orange-800' },
  rider: { label: 'Rider', cls: 'bg-sky2-200 text-sky-800' },
};

export const homeFor = (role) => ({ admin: '/admin', manager: '/admin', waiter: '/admin/tables', kitchen: '/kitchen', rider: '/rider' }[role] || '/login');

export function qrBaseUrl(settings) {
  if (settings?.publicBaseUrl) return settings.publicBaseUrl.replace(/\/$/, '');
  const { protocol, hostname, port, origin } = window.location;
  if ((hostname === 'localhost' || hostname === '127.0.0.1') && settings?.lanIp) {
    return `${protocol}//${settings.lanIp}${port ? `:${port}` : ''}`;
  }
  return origin.replace(/\/$/, '');
}

export function tableQrUrl(table, settings) {
  return `${qrBaseUrl(settings)}/t/${table.id}?k=${table.token}`;
}

let ctx;
export function chime(kind = 'new') {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    const notes = { new: [880, 1175], alert: [660, 520, 660], done: [523, 659, 784] }[kind] || [880];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.14);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.14 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.14 + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.14);
      o.stop(ctx.currentTime + i * 0.14 + 0.3);
    });
  } catch { /* audio blocked until user gesture */ }
}

export const haversineKm = (a, b) => {
  if (!a || !b) return 0;
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

export function dealState(deal, nowMs = Date.now()) {
  if (!deal?.active) return { status: 'off', label: 'Off', ms: 0 };
  if (!deal.scheduleEnabled) return { status: 'live', label: 'Live', ms: 0 };
  const start = deal.startAt ? new Date(deal.startAt).getTime() : 0;
  const end = deal.endAt ? new Date(deal.endAt).getTime() : Infinity;
  if (nowMs < start) return { status: 'upcoming', label: 'Upcoming', ms: start - nowMs };
  if (nowMs > end) return { status: 'ended', label: 'Ended', ms: 0 };
  return { status: 'live', label: 'Live', ms: Number.isFinite(end) ? end - nowMs : 0 };
}

export function countdownText(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return d > 0 ? `${d}d ${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(h)}:${pad(m)}:${pad(s)}`;
}
