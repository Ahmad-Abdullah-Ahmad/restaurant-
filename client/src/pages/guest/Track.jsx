import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Phone, ExternalLink, Clock, Bike, BadgeCheck, MapPin, Search, Star, PackageCheck, ShoppingBag, ArrowLeft } from 'lucide-react';
import { api } from '../../lib/api';
import { useTick } from '../../lib/live';
import { money, STATUS, mmss, haversineKm, chime } from '../../lib/utils';
import { Spinner, StatusBadge } from '../../components/ui';
import { YdcWordmark } from '../../components/Icons';
import MapView from '../../components/MapView';

const DELIVERY_STEPS = [
  { key: 'pending', label: 'Placed' },
  { key: 'preparing', label: 'Cooking' },
  { key: 'ready', label: 'Ready' },
  { key: 'out_for_delivery', label: 'On the way' },
  { key: 'delivered', label: 'Completed' },
];

const TAKEAWAY_STEPS = [
  { key: 'pending', label: 'Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready for Pickup' },
  { key: 'completed', label: 'Order Completed' },
];

export default function Track() {
  useTick(1000);
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const t = params.get('t') || '';

  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);

  const load = () => api.get(`/public/orders/${orderId}?t=${encodeURIComponent(t)}`).then(setData).catch((e) => setErr(e.message));

  useEffect(() => {
    load();
    const isServerless = /\.vercel\.app$/i.test(window.location.hostname);
    const s = isServerless ? null : io('/', { auth: { orderId, orderToken: t }, transports: ['polling', 'websocket'] });
    let didConnect = false;
    s?.on('connect', () => {
      if (didConnect) load();
      didConnect = true;
    });
    s?.on('order:update', (o) => {
      setData((prev) => {
        if (prev?.order && prev.order.status !== o.status) {
          chime('done');
          toast.success(`Order #${o.code}: ${STATUS[o.status]?.label}`);
        }
        return prev ? { ...prev, order: o } : prev;
      });
      if (o.riderId) load();
    });
    s?.on('rider:location', ({ location }) => {
      setData((prev) => (prev?.rider ? { ...prev, rider: { ...prev.rider, location } } : prev));
    });
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 4000);
    return () => {
      clearInterval(poll);
      s?.disconnect();
    };
  }, [orderId, t]);

  if (err) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="card p-8 text-center space-y-2">
          <div className="h-14 w-14 mx-auto rounded-2xl bg-lav-100 text-lav-600 grid place-items-center"><Search size={26} /></div>
          <h2 className="font-display text-2xl font-extrabold">{err}</h2>
        </div>
      </div>
    );
  }
  if (!data) return <Spinner label="Connecting to live tracker..." />;

  const { order: o, rider, restaurant: s } = data;
  const cur = s.currency;
  const isTakeaway = o.type === 'takeaway';
  const steps = isTakeaway ? TAKEAWAY_STEPS : DELIVERY_STEPS;
  const normalizedStatus = o.status === 'accepted'
    ? 'pending'
    : !isTakeaway && o.status === 'completed'
      ? 'delivered'
      : o.status;
  const stepIdx = steps.findIndex((st) => st.key === normalizedStatus);
  const etaMs = new Date(o.eta).getTime() - Date.now();

  const markers = [
    { id: 'hq', position: s.location, kind: 'restaurant', ring: '#002909', size: 42, popup: <b>{s.restaurantName}</b> },
    o.customer?.location && { id: 'home', position: o.customer.location, kind: 'home', ring: '#C47B4A', size: 42, popup: <b>Your drop-off</b> },
    rider?.location && { id: 'rider', position: rider.location, kind: 'rider', ring: '#1D6B37', size: 46, pulse: true, popup: <b>{rider.name} ({rider.riderCode})</b> },
  ].filter(Boolean);

  const lines = rider?.location && o.customer?.location
    ? [{ id: 'route', from: rider.location, to: o.customer.location, color: '#C47B4A' }]
    : [];

  return (
    <div className="min-h-screen w-full pb-16 flex flex-col">
      <header className="tribal-header px-4 md:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <YdcWordmark height={34} />
          <div className="pl-3 border-l border-[#EDE6D3]/20">
            <p className="text-[11px] font-bold uppercase text-[#EDE6D3]/75 leading-none">Live Tracking</p>
            <h1 className="font-display text-2xl font-medium text-[#EDE6D3] leading-none mt-0.5">Order #{o.code}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a href="/order" className="btn-sm btn bg-[#EDE6D3]/15 border border-[#EDE6D3]/25 text-[#EDE6D3] hover:bg-[#EDE6D3]/25"><ArrowLeft size={14} /> Menu</a>
          <StatusBadge status={o.status} />
        </div>
      </header>

      <div className="w-full max-w-2xl mx-auto p-4 space-y-4">

      {o.delay && (
        <div className="card p-4 bg-peach-100 border-2 border-peach-300 text-sm">
          <p className="font-extrabold text-orange-950 flex items-center gap-1.5"><Clock size={15} /> Kitchen Delay (+{o.delay.minutes} min)</p>
          <p className="text-orange-900 font-semibold">{o.delay.reason}</p>
        </div>
      )}

      {isTakeaway && o.status === 'ready' && (
        <div className="card p-4 bg-mint-50 border-2 border-mint-300 text-sm flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-mint-200 text-emerald-800 grid place-items-center shrink-0">
            <ShoppingBag size={20} />
          </div>
          <div>
            <p className="font-bold text-emerald-900">Your takeaway order is ready for pickup!</p>
            <p className="text-xs font-medium text-emerald-800 mt-0.5">Please collect Order #{o.code} from the pickup counter.</p>
          </div>
        </div>
      )}

      {['completed', 'delivered'].includes(o.status) && (
        <div className="card p-4 bg-mint-100 border-2 border-mint-300 text-sm flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-white text-emerald-700 grid place-items-center shrink-0 shadow-sm">
            <PackageCheck size={20} />
          </div>
          <div>
            <p className="font-bold text-emerald-900">Order Completed</p>
            <p className="text-xs font-medium text-emerald-800 mt-0.5">
              {isTakeaway
                ? `Your order has been handed over${o.handedOverBy ? ` by ${o.handedOverBy}` : ''}. Thank you for visiting ${s.restaurantName}!`
                : `Your delivery is complete. Thank you for ordering from ${s.restaurantName}!`}
            </p>
          </div>
        </div>
      )}

      <div className="card p-4 sm:p-5 space-y-3">
        <div className={`grid ${isTakeaway ? 'grid-cols-4' : 'grid-cols-5'} gap-1.5`}>
          {steps.map((st, idx) => (
            <div key={st.key} className="text-center min-w-0">
              <div className={`h-2.5 rounded-full mb-1.5 ${idx <= stepIdx ? 'bg-gradient-to-r from-lav-500 to-mint-400' : 'bg-lav-100'}`} />
              <span className={`text-[10px] sm:text-xs font-bold leading-tight block break-words ${idx <= stepIdx ? 'text-ink' : 'text-ink-mute'}`}>{st.label}</span>
            </div>
          ))}
        </div>
        {['pending', 'accepted', 'preparing'].includes(o.status) && (
          <p className="text-xs font-bold text-center text-ink-soft inline-flex items-center justify-center gap-1 w-full">
            <Clock size={13} /> Kitchen ETA: {etaMs > 0 ? mmss(etaMs) : 'Wrapping up'}
          </p>
        )}
      </div>

      {o.type === 'delivery' && (
        <MapView center={rider?.location || o.customer?.location || s.location} markers={markers} lines={lines} height={340} />
      )}

      {rider && (
        <div className="card p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-sky2-100 text-sky-700 grid place-items-center"><Bike size={26} /></div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-extrabold text-lg">{rider.name}</p>
                <span className="chip bg-ink text-white"><BadgeCheck size={12} /> {rider.riderCode}</span>
              </div>
              <p className="text-xs font-bold text-ink-mute">{rider.vehicle}</p>
              {rider.location && o.customer?.location && (
                <p className="text-xs font-bold text-emerald-700 mt-0.5 inline-flex items-center gap-1">
                  <MapPin size={12} /> {haversineKm(rider.location, o.customer.location).toFixed(1)} km away
                </p>
              )}
            </div>
          </div>
          {rider.phone && (
            <a href={`tel:${rider.phone}`} className="btn-mint">
              <Phone size={15} /> Call
            </a>
          )}
        </div>
      )}

      <div className="card p-5 space-y-2.5 text-sm">
        <p className="label">Order summary</p>
        {o.items.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-2.5">
            <span className="inline-flex items-center gap-2 min-w-0">
              {i.image && <img src={i.image} alt={i.name} className="h-9 w-9 rounded-lg object-contain bg-[#F7F3EA] border border-[#002909]/15 shrink-0 p-0.5" />}
              <span className="truncate font-semibold">{i.qty}x {i.name}</span>
            </span>
            <span className="font-bold shrink-0">{money(i.price * i.qty, cur)}</span>
          </div>
        ))}
        <div className="border-t border-lav-100 pt-2 flex justify-between font-display text-xl font-extrabold">
          <span>Total ({o.paymentStatus})</span>
          <span>{money(o.total, cur)}</span>
        </div>
      </div>

      {['delivered', 'completed'].includes(o.status) && s.googleReviewUrl && (
        <div className="card p-5 bg-gradient-to-r from-lav-100 to-bubble-100 text-center space-y-2">
          <p className="font-display text-xl font-extrabold inline-flex items-center gap-1.5"><Star size={18} className="fill-butter-400 text-butter-400" /> Enjoyed your meal?</p>
          <div>
            <a href={s.googleReviewUrl} target="_blank" rel="noreferrer" className="btn-primary">
              Review us on Google Maps <ExternalLink size={15} />
            </a>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
