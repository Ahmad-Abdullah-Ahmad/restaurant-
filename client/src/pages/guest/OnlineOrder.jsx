import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Plus, Minus, Trash2, Bike, ShoppingBag, MapPin, Tag } from 'lucide-react';
import { api } from '../../lib/api';
import { useTick } from '../../lib/live';
import { money, dealState } from '../../lib/utils';
import { Segmented, Spinner } from '../../components/ui';
import { BrandMark, CategoryIcon } from '../../components/Icons';
import MapView from '../../components/MapView';
import DealsSlider from '../../components/DealsSlider';

export default function OnlineOrder() {
  useTick(1000);
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [cat, setCat] = useState('all');
  const [type, setType] = useState('delivery');
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', location: null });
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/public/info').then((d) => {
      setInfo(d);
      const hq = d.settings.location;
      setCustomer((c) => ({ ...c, location: { lat: hq.lat + 0.008, lng: hq.lng + 0.007 } }));
    });
    const sock = io('/', { transports: ['websocket', 'polling'] });
    sock.on('deals:update', (dl) => setInfo((prev) => (prev ? { ...prev, deals: dl } : prev)));
    return () => sock.disconnect();
  }, []);

  if (!info) return <Spinner />;
  const s = info.settings;
  const cur = s.currency;
  const menu = info.menu.filter((m) => m.available && (cat === 'all' || m.categoryId === cat));
  const visibleDeals = (info.deals || [])
    .map((d) => ({ ...d, st: dealState(d) }))
    .filter((d) => d.st.status === 'live' || d.st.status === 'upcoming')
    .sort((a, b) => (a.st.status === 'live' ? -1 : 1) - (b.st.status === 'live' ? -1 : 1));
  const add = (m) => setCart((c) => {
    const ex = c.find((x) => x.key === `m:${m.id}`);
    return ex ? c.map((x) => (x.key === `m:${m.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `m:${m.id}`, menuId: m.id, categoryId: m.categoryId, name: m.name, price: m.price, qty: 1 }];
  });
  const addDeal = (d) => setCart((c) => {
    const ex = c.find((x) => x.key === `d:${d.id}`);
    return ex ? c.map((x) => (x.key === `d:${d.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `d:${d.id}`, dealId: d.id, name: d.title, price: d.dealPrice, qty: 1 }];
  });
  const mod = (key, d) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));
  const sub = cart.reduce((a, i) => a + i.price * i.qty, 0);
  const tax = Math.round((sub * (s.taxRate || 0)) / 100);
  const fee = type === 'delivery' ? s.deliveryFee || 0 : 0;
  const total = sub + tax + fee;

  const submit = async () => {
    if (!cart.length) return toast.error('Add something to your bag first');
    setBusy(true);
    try {
      const res = await api.post('/public/online-order', {
        type, items: cart.map(({ menuId, dealId, qty }) => (dealId ? { dealId, qty } : { menuId, qty })), customer, notes,
      });
      toast.success(`Order #${res.code} placed — redirecting to live tracker`);
      nav(`/track/${res.id}?t=${res.publicToken}`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen max-w-6xl mx-auto p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-lav-400 via-lav-500 to-bubble-400 text-white grid place-items-center shadow-soft">
            <BrandMark size={22} />
          </div>
          <div>
            <h1 className="font-display text-3xl font-extrabold leading-none">{s.restaurantName}</h1>
            <p className="text-xs font-bold text-ink-mute mt-1">{s.tagline} · Online Ordering</p>
          </div>
        </div>
        <Segmented
          value={type}
          onChange={setType}
          options={[
            { value: 'delivery', label: <><Bike size={14} /> Delivery</> },
            { value: 'takeaway', label: <><ShoppingBag size={14} /> Takeaway</> },
          ]}
        />
      </header>

      {/* TOP SLIDING DEALS BAR */}
      {visibleDeals.length > 0 && (
        <div className="mb-6">
          <DealsSlider
            deals={visibleDeals}
            cur={cur}
            cart={cart}
            onAddDeal={addDeal}
            onModCart={mod}
          />
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_400px] gap-6">
        <div className="space-y-5">
          <Segmented
            value={cat}
            onChange={setCat}
            options={[
              { value: 'all', label: 'All' },
              ...info.categories.map((c) => ({ value: c.id, label: <><CategoryIcon categoryId={c.id} size={13} /> {c.name}</> })),
            ]}
          />
          <div className="grid sm:grid-cols-2 gap-3">
            {menu.map((m) => (
              <div key={m.id} className="card p-4 flex items-center gap-3">
                {m.image ? (
                  <img src={m.image} alt={m.name} className="h-16 w-16 rounded-2xl object-cover border border-lav-100 shrink-0 shadow-sm" />
                ) : (
                  <div className="h-14 w-14 rounded-2xl bg-lav-50 text-lav-600 grid place-items-center shrink-0">
                    <CategoryIcon categoryId={m.categoryId} size={24} />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-extrabold">{m.name}</p>
                  <p className="text-xs text-ink-soft line-clamp-2">{m.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-display font-extrabold text-lav-600">{money(m.price, cur)}</span>
                    <button className="btn-lav btn-sm" onClick={() => add(m)}>+ Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 h-fit lg:sticky lg:top-6 space-y-4">
          <h3 className="font-display text-xl font-extrabold flex items-center gap-2"><ShoppingBag size={18} className="text-lav-600" /> Your Bag</h3>
          <div className="space-y-2 max-h-52 overflow-y-auto">
            {cart.map((i) => (
              <div key={i.key} className="flex items-center gap-2 bg-lav-50 rounded-2xl p-2.5 text-sm">
                {i.dealId ? <Tag size={15} className="text-lav-600 shrink-0" /> : <CategoryIcon categoryId={i.categoryId} size={15} className="text-lav-600 shrink-0" />}
                <span className="flex-1 font-bold">{i.name}</span>
                <button onClick={() => mod(i.key, -1)} className="btn-ghost btn-sm !p-1">{i.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button>
                <span className="font-bold w-4 text-center">{i.qty}</span>
                <button onClick={() => mod(i.key, 1)} className="btn-ghost btn-sm !p-1"><Plus size={12} /></button>
              </div>
            ))}
            {!cart.length && <p className="text-sm text-ink-mute text-center py-4">Add items from the menu</p>}
          </div>

          <div className="space-y-2">
            <input className="input" placeholder="Your name *" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
            <input className="input" placeholder="Phone number *" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
            {type === 'delivery' && (
              <>
                <input className="input" placeholder="Full delivery address *" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
                <div>
                  <p className="text-xs font-bold text-ink-mute mb-1 inline-flex items-center gap-1"><MapPin size={12} /> Tap map to set your exact drop-off pin</p>
                  <MapView
                    height={190} center={s.location} fit={false} zoom={13}
                    onPick={(loc) => setCustomer((c) => ({ ...c, location: loc }))}
                    markers={[
                      { id: 'hq', position: s.location, kind: 'restaurant', ring: '#a083ff', size: 34 },
                      customer.location && { id: 'drop', position: customer.location, kind: 'home', ring: '#ff8a5c', size: 36 },
                    ].filter(Boolean)}
                  />
                </div>
              </>
            )}
            <input className="input" placeholder="Delivery / cooking notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="text-sm space-y-1 border-t border-lav-100 pt-3">
            <div className="flex justify-between"><span>Subtotal</span><b>{money(sub, cur)}</b></div>
            <div className="flex justify-between"><span>Tax ({s.taxRate}%)</span><b>{money(tax, cur)}</b></div>
            {fee > 0 && <div className="flex justify-between"><span>Delivery</span><b>{money(fee, cur)}</b></div>}
            <div className="flex justify-between font-display text-2xl font-extrabold pt-1"><span>Total</span><span>{money(total, cur)}</span></div>
          </div>
          <button className="btn-primary w-full !py-3.5" disabled={busy} onClick={submit}>
            {busy ? 'Placing order...' : `Place Order · ${money(total, cur)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
