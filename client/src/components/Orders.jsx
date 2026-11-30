import { useState } from 'react';
import toast from 'react-hot-toast';
import { Clock, Check, Armchair, MapPin, Bike, FileText, ExternalLink, PackageCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useLive, useTick } from '../lib/live';
import { money, clock, mmss, timeAgo } from '../lib/utils';
import { Modal, StatusBadge, TypeBadge } from './ui';
import { RoleIcon } from './Icons';

export function useOrderActions() {
  const run = async (fn, ok) => {
    try {
      await fn();
      if (ok) toast.success(ok);
    } catch (e) {
      toast.error(e.message);
    }
  };
  return {
    setStatus: (o, status, ok) => run(() => api.patch(`/orders/${o.id}/status`, { status }), ok),
    pay: (o, paymentMethod = 'cash') => run(() => api.patch(`/orders/${o.id}/payment`, { paymentStatus: 'paid', paymentMethod }), `#${o.code} marked paid`),
    assign: (o, riderId) => run(() => api.post(`/orders/${o.id}/assign`, { riderId }), 'Rider assigned'),
    delay: (o, minutes, reason) => run(() => api.post(`/orders/${o.id}/delay`, { minutes, reason }), 'Guest notified of delay'),
  };
}

export function nextActions(o, role) {
  const mgr = ['admin', 'manager'].includes(role);
  const floorStaff = ['admin', 'manager', 'waiter'].includes(role);
  const a = [];
  if (o.status === 'pending') a.push({ s: 'accepted', label: 'Accept', cls: 'btn-lav' });
  if (mgr && ['pending', 'accepted'].includes(o.status)) a.push({ s: 'preparing', label: 'Start cooking', cls: 'btn-butter' });
  if (mgr && o.status === 'preparing') a.push({ s: 'ready', label: 'Mark ready', cls: 'btn-mint' });
  if (floorStaff && o.status === 'ready' && o.type === 'dine-in') a.push({ s: 'served', label: 'Served', cls: 'btn-mint' });
  if (floorStaff && o.status === 'ready' && o.type === 'takeaway') a.push({ s: 'completed', label: 'Handover Order', cls: 'btn-mint' });
  if (mgr && o.status === 'ready' && o.type === 'delivery' && o.riderId) a.push({ s: 'out_for_delivery', label: 'Dispatch', cls: 'btn-peach' });
  if (mgr && o.status === 'out_for_delivery') a.push({ s: 'delivered', label: 'Delivered', cls: 'btn-mint' });
  if (floorStaff && o.status === 'served' && o.paymentStatus === 'paid') a.push({ s: 'completed', label: 'Complete Order', cls: 'btn-ghost' });
  return a;
}

export function OrderCard({ order: o, onOpen, compact = false }) {
  useTick(15000);
  const live = useLive();
  const { user } = useAuth();
  const act = useOrderActions();
  const cur = live.settings?.currency;
  const canHandover = o.status === 'ready' && o.type === 'takeaway' && ['admin', 'manager', 'waiter'].includes(user?.role);

  return (
    <div onClick={() => onOpen?.(o)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onOpen?.(o)} className="card-solid p-3.5 sm:p-4 text-left w-full hover:-translate-y-0.5 hover:shadow-lg transition cursor-pointer">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-extrabold">#{o.code}</span>
          <TypeBadge type={o.type} />
        </div>
        <StatusBadge status={o.status} />
      </div>
      <p className="text-xs text-ink-mute font-semibold mt-1 truncate">
        {o.tableName || o.customer?.name} · {timeAgo(o.createdAt)} · {o.source.toUpperCase()}
      </p>
      {!compact && (
        <ul className="mt-3 space-y-1.5 text-sm">
          {o.items.slice(0, 4).map((i) => {
            const img = i.image || (live.menu || []).find((m) => m.id === i.menuId)?.image;
            return (
              <li key={i.id} className="flex items-center gap-2 min-w-0">
                {img && <img src={img} alt={i.name} className="h-7 w-7 rounded-md object-contain bg-[#F7F3EA] border border-[#002909]/15 shrink-0 p-0.5" />}
                <span className="truncate font-medium">{i.qty}x {i.name}</span>
              </li>
            );
          })}
          {o.items.length > 4 && <li className="text-xs text-ink-mute">+{o.items.length - 4} more</li>}
        </ul>
      )}
      {o.delay && (
        <p className="mt-2 text-xs font-bold text-orange-700 bg-peach-100 rounded-xl px-2 py-1 inline-flex items-center gap-1">
          <Clock size={12} /> Delayed +{o.delay.minutes}m · {o.delay.reason}
        </p>
      )}
      <div className="flex items-center justify-between gap-2 mt-3">
        <span className="font-extrabold">{money(o.total, cur)}</span>
        <span className={`chip ${o.paymentStatus === 'paid' ? 'bg-mint-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
          {o.paymentStatus === 'paid' ? 'Paid' : 'Unpaid'}
        </span>
      </div>
      {canHandover && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            act.setStatus(o, 'completed', `Order #${o.code} handed over — Order Completed`);
          }}
          className="btn-mint w-full mt-3 !py-2 text-xs font-bold shadow-sm"
        >
          <PackageCheck size={15} /> Handover Order
        </button>
      )}
    </div>
  );
}

export function OrderModal({ order, onClose }) {
  useTick(1000);
  const live = useLive();
  const { user, can } = useAuth();
  const act = useOrderActions();
  const [payMethod, setPayMethod] = useState('cash');
  const o = (order && (live.orders || []).find((x) => x.id === order.id)) || order;
  if (!o) return null;
  const cur = live.settings?.currency;
  const riders = (live.users || []).filter((u) => u.role === 'rider' && u.active !== false);
  const etaMs = new Date(o.eta).getTime() - Date.now();

  return (
    <Modal open={!!order} onClose={onClose} title={<span>Order #{o.code}</span>} wide>
      <div className="flex flex-wrap gap-2 items-center">
        <TypeBadge type={o.type} /><StatusBadge status={o.status} />
        <span className="chip bg-gray-100 text-gray-600">via {o.source}</span>
        {['pending', 'accepted', 'preparing'].includes(o.status) && (
          <span className={`chip ${etaMs < 0 ? 'bg-red-50 text-red-500' : 'bg-sky2-100 text-sky-700'}`}>
            <Clock size={12} /> ETA {mmss(etaMs)}
          </span>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div>
          <p className="label">Items</p>
          <ul className="space-y-2">
            {o.items.map((i) => {
              const img = i.image || (live.menu || []).find((m) => m.id === i.menuId)?.image;
              return (
                <li key={i.id} className="flex items-center justify-between gap-2.5 bg-lav-50 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {img && <img src={i.image || img} alt={i.name} className="h-10 w-10 rounded-lg object-contain bg-[#FFFCF7] border border-[#002909]/15 shrink-0 p-0.5" />}
                    <div className="min-w-0">
                      <p className="font-bold text-sm flex items-center gap-1.5">
                        <span className="truncate">{i.qty}x {i.name}</span> {i.done && <Check size={14} className="text-emerald-600 shrink-0" />}
                      </p>
                      {i.notes && <p className="text-xs text-orange-700">"{i.notes}"</p>}
                    </div>
                  </div>
                  <span className="text-sm font-bold shrink-0">{money(i.price * i.qty, cur)}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 text-sm space-y-1">
            <Row k="Subtotal" v={money(o.subtotal, cur)} />
            {o.discount > 0 && <Row k="Discount" v={`- ${money(o.discount, cur)}`} />}
            {o.serviceCharge > 0 && <Row k="Service" v={money(o.serviceCharge, cur)} />}
            <Row k="Tax" v={money(o.tax, cur)} />
            {o.deliveryFee > 0 && <Row k="Delivery" v={money(o.deliveryFee, cur)} />}
            <Row k={<b>Total</b>} v={<b className="text-lg">{money(o.total, cur)}</b>} />
          </div>
          {o.notes && (
            <p className="mt-3 text-sm bg-butter-50 rounded-2xl p-3 flex items-center gap-2">
              <FileText size={14} className="shrink-0" /> {o.notes}
            </p>
          )}
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-lav-100 p-3 text-sm space-y-1">
            <p className="label">Customer</p>
            <p className="font-bold">{o.customer?.name} {o.customer?.phone && <span className="text-ink-mute font-medium">· {o.customer.phone}</span>}</p>
            {o.tableName && <p className="flex items-center gap-1.5"><Armchair size={14} className="text-lav-500" /> {o.tableName}</p>}
            {o.customer?.address && <p className="flex items-center gap-1.5"><MapPin size={14} className="text-peach-500" /> {o.customer.address}</p>}
            {o.riderName && <p className="flex items-center gap-1.5"><Bike size={14} className="text-sky-600" /> {o.riderName} ({o.riderCode})</p>}
          </div>
          {o.delays?.length > 0 && (
            <div className="bg-peach-50 rounded-2xl p-3 text-sm space-y-1">
              <p className="label">Delays</p>
              {o.delays.map((d, i) => (
                <p key={i} className="flex items-center gap-1.5">
                  <Clock size={13} className="text-orange-600 shrink-0" /> +{d.minutes}m — {d.reason} <span className="text-ink-mute">({d.by}, {clock(d.at)})</span>
                </p>
              ))}
            </div>
          )}
          <div>
            <p className="label">Timeline</p>
            <ol className="text-xs space-y-1 max-h-32 overflow-y-auto">
              {o.statusHistory.map((h, i) => (
                <li key={i} className="flex gap-2"><span className="text-ink-mute w-12">{clock(h.at)}</span><b>{h.status}</b><span className="text-ink-mute">· {h.by}</span></li>
              ))}
            </ol>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-lav-100 space-y-3">
        <div className="flex flex-wrap gap-2">
          {nextActions(o, user.role).map((a) => (
            <button key={a.s} className={a.cls} onClick={() => act.setStatus(o, a.s, `#${o.code} updated to ${a.label}`)}>{a.label}</button>
          ))}
          {can('kitchen:operate') && ['pending', 'accepted', 'preparing'].includes(o.status) && (
            <button className="btn-peach" onClick={() => act.delay(o, 10, 'Kitchen is busy right now')}>
              <Clock size={15} /> +10 min delay
            </button>
          )}
          {(can('orders:cancel') || (user.role === 'waiter' && o.status === 'pending')) && !['completed', 'cancelled', 'delivered'].includes(o.status) && (
            <button className="btn-pink" onClick={() => window.confirm(`Cancel order #${o.code}?`) && act.setStatus(o, 'cancelled', 'Order cancelled')}>Cancel</button>
          )}
        </div>
        {can('orders:payment') && o.paymentStatus !== 'paid' && o.status !== 'cancelled' && (
          <div className="flex flex-wrap items-center gap-2">
            <select className="input !w-auto" value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
              <option value="cash">Cash</option><option value="card">Card</option><option value="wallet">Mobile Wallet</option>
            </select>
            <button className="btn-mint" onClick={() => act.pay(o, payMethod)}>Collect {money(o.total, cur)}</button>
          </div>
        )}
        {can('orders:assign') && o.type === 'delivery' && !['delivered', 'completed', 'cancelled'].includes(o.status) && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="label !mb-0">Rider</span>
            {riders.map((r) => (
              <button key={r.id} onClick={() => act.assign(o, r.id)} className={`btn-sm btn ${o.riderId === r.id ? 'bg-ink text-white' : 'btn-ghost'}`}>
                <RoleIcon role="rider" size={13} /> {r.riderCode} <span className={`h-2 w-2 rounded-full ${r.riderStatus === 'available' ? 'bg-mint-400' : r.riderStatus === 'busy' ? 'bg-peach-400' : 'bg-gray-300'}`} />
              </button>
            ))}
          </div>
        )}
        {o.type === 'delivery' && (
          <a className="inline-flex items-center gap-1 text-xs font-bold text-lav-600 underline" href={`/track/${o.id}?t=${o.publicToken}`} target="_blank" rel="noreferrer">
            Open customer tracking link <ExternalLink size={12} />
          </a>
        )}
      </div>
    </Modal>
  );
}

const Row = ({ k, v }) => <div className="flex justify-between"><span className="text-ink-soft">{k}</span><span>{v}</span></div>;
