import { useState } from 'react';
import { Bike, MapPin, Clock, ExternalLink } from 'lucide-react';
import { useLive, useTick } from '../../lib/live';
import { money, timeAgo, haversineKm, ACTIVE } from '../../lib/utils';
import { PageHeader, StatusBadge, Empty } from '../../components/ui';
import { OrderModal, useOrderActions } from '../../components/Orders';
import { RoleIcon } from '../../components/Icons';
import MapView from '../../components/MapView';

const RIDER_RING = { available: '#3fcf93', busy: '#ff8a5c', offline: '#b8b5c9' };

export default function Delivery() {
  useTick(10000);
  const live = useLive();
  const act = useOrderActions();
  const [open, setOpen] = useState(null);
  const [focus, setFocus] = useState(null);
  const s = live.settings || {};
  const hq = s.location || { lat: 31.52, lng: 74.35 };
  const riders = (live.users || []).filter((u) => u.role === 'rider' && u.active !== false);
  const deliveries = (live.orders || []).filter((o) => o.type === 'delivery' && (ACTIVE.includes(o.status) || o.status === 'delivered')).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const active = deliveries.filter((o) => ACTIVE.includes(o.status));

  const markers = [
    { id: 'hq', position: hq, kind: 'restaurant', ring: '#202125', bg: '#FFFFFF', size: 46, popup: <b>{s.restaurantName}</b> },
    ...active.filter((o) => o.customer?.location).map((o) => ({
      id: `o${o.id}`, position: o.customer.location, kind: 'home', ring: '#ffab86', size: 38,
      popup: <div><b>#{o.code}</b> {o.customer.name}<br />{o.customer.address}</div>,
    })),
    ...riders.filter((r) => r.location && (!focus || focus === r.id)).map((r) => ({
      id: `r${r.id}`, position: r.location, kind: 'rider', ring: RIDER_RING[r.riderStatus] || '#ccc', size: 44, pulse: r.riderStatus === 'busy',
      popup: <div><b>{r.name}</b> · {r.riderCode}<br />{r.vehicle}<br />{r.riderStatus} · seen {timeAgo(r.location.updatedAt)}</div>,
    })),
  ];
  const lines = active.filter((o) => o.riderId && o.customer?.location).map((o) => {
    const r = riders.find((x) => x.id === o.riderId);
    return { id: o.id, from: r?.location, to: o.customer.location, color: o.status === 'out_for_delivery' ? '#ff8a5c' : '#bfa8ff' };
  });

  return (
    <div>
      <PageHeader title="Delivery control" icon={Bike} sub="Live rider map, dispatching, and drop-offs — updates in real time.">
        <a href="/order" target="_blank" rel="noreferrer" className="btn-ghost">Online order page <ExternalLink size={14} /></a>
      </PageHeader>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_360px] gap-4 sm:gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <MapView center={hq} markers={markers} lines={lines} height={340} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {riders.map((r) => {
              const mine = active.filter((o) => o.riderId === r.id);
              return (
                <button key={r.id} onClick={() => setFocus(focus === r.id ? null : r.id)} className={`card p-4 text-left ${focus === r.id ? 'ring-2 ring-lav-300' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-2xl bg-sky2-100 text-sky-700 grid place-items-center">
                      <RoleIcon role="rider" size={22} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold truncate">{r.name}</p>
                      <p className="text-xs font-bold text-ink-mute truncate">{r.riderCode} · {r.vehicle}</p>
                    </div>
                    <span className="chip" style={{ background: `${RIDER_RING[r.riderStatus]}33`, color: '#1d1b2e' }}>
                      <span className="h-2 w-2 rounded-full" style={{ background: RIDER_RING[r.riderStatus] }} /> {r.riderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-ink-soft mt-2 font-semibold">
                    {mine.length ? `Carrying #${mine.map((o) => o.code).join(', #')}` : 'No active drop'} · {r.location ? `${haversineKm(hq, r.location).toFixed(1)} km away · ${timeAgo(r.location.updatedAt)}` : 'no GPS'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="font-extrabold text-lg">Delivery queue ({active.length})</h3>
          {deliveries.map((o) => {
            const free = riders.filter((r) => r.riderStatus !== 'offline');
            return (
              <div key={o.id} className="card p-4">
                <div className="flex justify-between items-center">
                  <button className="font-display text-lg font-extrabold" onClick={() => setOpen(o)}>#{o.code}</button>
                  <StatusBadge status={o.status} />
                </div>
                <p className="text-sm font-bold mt-1">{o.customer?.name} · {o.customer?.phone}</p>
                <p className="text-xs text-ink-soft flex items-center gap-1 mt-0.5"><MapPin size={12} className="shrink-0" /> {o.customer?.address}</p>
                <p className="text-xs text-ink-mute mt-1">{o.items.length} items · {money(o.total, s.currency)} · {timeAgo(o.createdAt)} · {o.customer?.location ? `${haversineKm(hq, o.customer.location).toFixed(1)} km` : ''}</p>
                {o.delay && <p className="text-xs font-bold text-orange-700 mt-1 inline-flex items-center gap-1"><Clock size={12} /> Kitchen delay +{o.delay.minutes}m</p>}
                {ACTIVE.includes(o.status) && (
                  <div className="mt-3 flex flex-wrap gap-1.5 items-center">
                    {o.riderId ? (
                      <span className="chip bg-sky2-100 text-sky-800"><Bike size={12} /> {o.riderName} · {o.riderCode}</span>
                    ) : (
                      <span className="chip bg-bubble-100 text-bubble-500">Needs rider</span>
                    )}
                    {o.status !== 'out_for_delivery' && free.map((r) => (
                      <button key={r.id} className={`btn-sm btn ${o.riderId === r.id ? 'bg-ink text-white' : 'btn-ghost'}`} onClick={() => act.assign(o, r.id)}>{r.riderCode}</button>
                    ))}
                    {o.status === 'ready' && o.riderId && <button className="btn-peach btn-sm" onClick={() => act.setStatus(o, 'out_for_delivery', 'Dispatched')}>Dispatch</button>}
                  </div>
                )}
              </div>
            );
          })}
          {!deliveries.length && <Empty icon={Bike} title="No deliveries yet" sub="Create one from POS or the online order page." />}
        </div>
      </div>
      <OrderModal order={open} onClose={() => setOpen(null)} />
    </div>
  );
}
