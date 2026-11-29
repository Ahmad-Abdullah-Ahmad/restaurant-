import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut, Navigation, Phone, CheckCircle2, Play, Square, Bike, MapPin, BadgeCheck, PackageCheck, Flame } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useLive } from '../lib/live';
import { money, haversineKm } from '../lib/utils';
import { StatusBadge, Empty } from '../components/ui';
import { YdcWordmark } from '../components/Icons';
import MapView from '../components/MapView';

export default function Rider() {
  const { user, logout } = useAuth();
  const live = useLive();
  const nav = useNavigate();
  const [gpsOn, setGpsOn] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [myPos, setMyPos] = useState(null);
  const watchRef = useRef(null);
  const simRef = useRef(null);

  const me = live.me || user;
  const s = live.settings || {};
  const hq = s.location || { lat: 31.5204, lng: 74.3587 };
  const curPos = myPos || me?.location || hq;

  const orders = (live.orders || []).filter((o) => o.type === 'delivery' && o.riderId === user.id);
  const active = orders.filter((o) => !['delivered', 'completed', 'cancelled'].includes(o.status));
  const done = orders.filter((o) => ['delivered', 'completed'].includes(o.status));

  const sendLoc = (lat, lng) => {
    setMyPos({ lat, lng });
    live.socket?.current?.emit('rider:location', { lat, lng });
  };

  const toggleGps = () => {
    if (gpsOn) {
      if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
      setGpsOn(false);
      toast('GPS sharing paused');
      return;
    }
    if (!navigator.geolocation) return toast.error('Geolocation not supported on this device');
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => sendLoc(pos.coords.latitude, pos.coords.longitude),
      () => toast.error('Allow location permission or use Simulate Ride'),
      { enableHighAccuracy: true, maximumAge: 5000 },
    );
    setGpsOn(true);
    toast.success('Live GPS broadcasting');
  };

  const toggleSim = () => {
    if (simulating) {
      clearInterval(simRef.current);
      setSimulating(false);
      return;
    }
    const target = active.find((o) => o.customer?.location)?.customer?.location || { lat: hq.lat + 0.015, lng: hq.lng + 0.012 };
    let pos = { ...curPos };
    setSimulating(true);
    toast.success('Simulating live ride to drop-off');
    simRef.current = setInterval(() => {
      const dLat = target.lat - pos.lat;
      const dLng = target.lng - pos.lng;
      const dist = Math.hypot(dLat, dLng);
      if (dist < 0.0005) {
        pos = { ...target };
        sendLoc(pos.lat, pos.lng);
        clearInterval(simRef.current);
        setSimulating(false);
        toast.success('Arrived at customer pin');
        return;
      }
      pos = { lat: pos.lat + dLat * 0.14, lng: pos.lng + dLng * 0.14 };
      sendLoc(pos.lat, pos.lng);
    }, 1500);
  };

  useEffect(() => () => {
    if (watchRef.current != null) navigator.geolocation?.clearWatch(watchRef.current);
    clearInterval(simRef.current);
  }, []);

  const setRiderStatus = async (riderStatus) => {
    try {
      await api.patch('/rider/status', { riderStatus });
      toast.success(`Status: ${riderStatus}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const setOrderStatus = async (o, status, msg) => {
    try {
      await api.patch(`/orders/${o.id}/status`, { status });
      toast.success(msg);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const markers = [
    { id: 'hq', position: hq, kind: 'restaurant', ring: '#274393', size: 42, popup: <b>{s.restaurantName}</b> },
    { id: 'me', position: curPos, kind: 'rider', ring: '#3fcf93', size: 46, pulse: true, popup: <b>You ({me?.riderCode})</b> },
    ...active.filter((o) => o.customer?.location).map((o) => ({
      id: o.id, position: o.customer.location, kind: 'home', ring: '#ff8a5c', size: 40,
      popup: <div><b>#{o.code}</b> {o.customer.name}<br />{o.customer.address}</div>,
    })),
  ];

  const lines = active.filter((o) => o.customer?.location).map((o) => ({
    id: o.id, from: curPos, to: o.customer.location, color: '#ff8a5c',
  }));

  return (
    <div className="min-h-screen w-full flex flex-col">
      <header className="sticky top-0 z-[500] w-full backdrop-blur-xl bg-white/95 border-b border-[#374a84]/15 px-4 md:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <YdcWordmark height={32} />
          <div className="pl-3 border-l border-[#374a84]/15">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-extrabold">{me?.name}</h1>
              <span className="chip bg-ink text-white"><BadgeCheck size={12} /> {me?.riderCode || 'RDR'}</span>
            </div>
            <p className="text-xs font-bold text-ink-mute">{me?.vehicle || 'Delivery Rider'}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className={`btn-sm btn ${me?.riderStatus === 'available' ? 'btn-mint' : me?.riderStatus === 'busy' ? 'btn-peach' : 'btn-ghost'}`}
            onClick={() => setRiderStatus(me?.riderStatus === 'offline' ? 'available' : 'offline')}
          >
            <span className="h-2 w-2 rounded-full bg-current" /> {me?.riderStatus || 'available'}
          </button>
          <button className={`btn-sm btn ${gpsOn ? 'btn-mint' : 'btn-ghost'}`} onClick={toggleGps}>
            <Navigation size={14} /> {gpsOn ? 'GPS On' : 'Live GPS'}
          </button>
          <button className={`btn-sm btn ${simulating ? 'btn-pink' : 'btn-lav'}`} onClick={toggleSim}>
            {simulating ? <><Square size={12} /> Stop Sim</> : <><Play size={12} /> Simulate Ride</>}
          </button>
          <button className="btn-ghost btn-sm !p-2" onClick={() => { logout(); nav('/login'); }} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <div className="w-full max-w-4xl mx-auto p-4 pb-16 space-y-5">
      <MapView center={curPos} markers={markers} lines={lines} height={320} />

      <div>
        <h2 className="font-display text-2xl font-extrabold mb-3">Active deliveries ({active.length})</h2>
        {active.length ? (
          <div className="space-y-3">
            {active.map((o) => (
              <div key={o.id} className="card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-display text-2xl font-extrabold">#{o.code}</span>
                    <span className="ml-2 text-sm font-bold text-ink-soft">{o.customer?.name}</span>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
                <div className="bg-lav-50 rounded-2xl p-3 text-sm space-y-1">
                  <p className="font-bold flex items-center gap-1.5"><MapPin size={14} className="text-peach-500 shrink-0" /> {o.customer?.address}</p>
                  {o.customer?.location && (
                    <p className="text-xs text-ink-mute font-semibold">
                      ~{haversineKm(curPos, o.customer.location).toFixed(1)} km from you
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1.5 pt-1.5">
                    {o.items.map((i) => {
                      const img = i.image || (live.menu || []).find((m) => m.id === i.menuId)?.image;
                      return (
                        <span key={i.id} className="inline-flex items-center gap-1.5 bg-white border border-[#374a84]/10 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft">
                          {img && <img src={img} alt={i.name} className="h-6 w-6 rounded object-contain bg-[#f5f7fc]" />}
                          {i.qty}x {i.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-ink-mute">Collect ({o.paymentStatus === 'paid' ? 'Already Paid' : 'Cash on Delivery'})</p>
                    <p className="font-display text-xl font-extrabold">{money(o.total, s.currency)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {o.customer?.phone && (
                      <a href={`tel:${o.customer.phone}`} className="btn-ghost">
                        <Phone size={15} /> Call
                      </a>
                    )}
                    {o.status === 'ready' && (
                      <button className="btn-primary" onClick={() => setOrderStatus(o, 'out_for_delivery', `Picked up #${o.code} — on the way`)}>
                        Pick up & Ride →
                      </button>
                    )}
                    {o.status === 'out_for_delivery' && (
                      <button className="btn-mint" onClick={() => setOrderStatus(o, 'delivered', `Order #${o.code} delivered`)}>
                        <CheckCircle2 size={16} /> Mark Delivered
                      </button>
                    )}
                    {['pending', 'accepted', 'preparing'].includes(o.status) && (
                      <span className="chip bg-butter-100 text-amber-800"><Flame size={12} /> Kitchen is preparing...</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-8">
            <Empty icon={Bike} title="No active deliveries" sub="Stay online — new drops assigned by the manager will appear here live." />
          </div>
        )}
      </div>

      {done.length > 0 && (
        <div>
          <h3 className="font-extrabold text-lg mb-2 text-ink-soft">Completed ({done.length})</h3>
          <div className="space-y-2">
            {done.slice(0, 8).map((o) => (
              <div key={o.id} className="card px-4 py-3 flex items-center justify-between text-sm">
                <span className="font-bold">#{o.code} · {o.customer?.name}</span>
                <span className="chip bg-mint-100 text-emerald-700"><PackageCheck size={12} /> Delivered · {money(o.total, s.currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
