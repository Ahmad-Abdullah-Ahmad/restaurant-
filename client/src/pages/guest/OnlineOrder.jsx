import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Plus, Minus, Trash2, Bike, ShoppingBag, MapPin, Tag, Search, ArrowRight, Phone, Clock, Star, Info } from 'lucide-react';
import { api } from '../../lib/api';
import { useTick } from '../../lib/live';
import { money, dealState } from '../../lib/utils';
import { Segmented, Spinner, Modal, Field } from '../../components/ui';
import { CategoryIcon, YdcWordmark } from '../../components/Icons';
import MapView from '../../components/MapView';
import DealsSlider from '../../components/DealsSlider';

export default function OnlineOrder() {
  useTick(1000);
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [type, setType] = useState('delivery');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', location: null });
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackCode, setTrackCode] = useState('');
  const [trackBusy, setTrackBusy] = useState(false);
  const [recentOrders, setRecentOrders] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ydc_recent_orders') || '[]'); } catch { return []; }
  });

  useEffect(() => {
    const syncInfo = (initPin = false) => {
      api.get('/public/info').then((d) => {
        setInfo(d);
        if (initPin) {
          const hq = d.settings.location;
          setCustomer((c) => ({ ...c, location: c.location || { lat: hq.lat + 0.008, lng: hq.lng + 0.007 } }));
        }
      }).catch(() => {});
    };
    syncInfo(true);
    const isServerless = /\.vercel\.app$/i.test(window.location.hostname);
    const sock = isServerless ? null : io('/', { transports: ['polling', 'websocket'] });
    let didConnect = false;
    sock?.on('connect', () => {
      if (didConnect) syncInfo(false);
      didConnect = true;
    });
    sock?.on('menu:update', (m) => setInfo((prev) => (prev ? { ...prev, ...m } : prev)));
    sock?.on('deals:update', (dl) => setInfo((prev) => (prev ? { ...prev, ...(Array.isArray(dl) ? { deals: dl } : prev) } : prev)));
    sock?.on('settings:update', (st) => setInfo((prev) => (prev ? { ...prev, settings: st } : prev)));
    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') syncInfo(false);
    }, 4000);
    return () => {
      clearInterval(poll);
      sock?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!cart.length && cartOpen) setCartOpen(false);
  }, [cart.length, cartOpen]);

  if (!info) return <Spinner />;
  const s = info.settings;
  const cur = s.currency;
  const allAvail = info.menu.filter((m) => m.available);
  const menu = allAvail.filter(
    (m) =>
      (cat === 'all' || m.categoryId === cat) &&
      (!q.trim() || `${m.name} ${m.description || ''}`.toLowerCase().includes(q.toLowerCase())),
  );
  const visibleDeals = (info.deals || [])
    .map((d) => ({ ...d, st: dealState(d) }))
    .filter((d) => d.st.status === 'live' || d.st.status === 'upcoming')
    .sort((a, b) => (a.st.status === 'live' ? -1 : 1) - (b.st.status === 'live' ? -1 : 1));
  const add = (m) => setCart((c) => {
    const ex = c.find((x) => x.key === `m:${m.id}`);
    return ex ? c.map((x) => (x.key === `m:${m.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `m:${m.id}`, menuId: m.id, categoryId: m.categoryId, image: m.image, name: m.name, price: m.price, qty: 1 }];
  });
  const addDeal = (d) => setCart((c) => {
    const ex = c.find((x) => x.key === `d:${d.id}`);
    return ex ? c.map((x) => (x.key === `d:${d.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `d:${d.id}`, dealId: d.id, image: d.image, name: d.title, price: d.dealPrice, qty: 1 }];
  });
  const mod = (key, d) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));
  const cartQty = cart.reduce((a, i) => a + i.qty, 0);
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
      const updated = [{ id: res.id, code: res.code, publicToken: res.publicToken, at: new Date().toISOString() }, ...recentOrders.filter((x) => x.id !== res.id)].slice(0, 5);
      setRecentOrders(updated);
      try { localStorage.setItem('ydc_recent_orders', JSON.stringify(updated)); } catch { /* ignore */ }
      setCartOpen(false);
      toast.success(`Order #${res.code} placed — redirecting to live tracker`);
      nav(`/track/${res.id}?t=${res.publicToken}`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const lookupTrack = async (e) => {
    e?.preventDefault?.();
    const cleaned = trackCode.trim();
    if (!cleaned) return toast.error('Enter your order number (e.g. 1068)');
    setTrackBusy(true);
    try {
      const res = await api.get(`/public/track?q=${encodeURIComponent(cleaned)}`);
      setTrackOpen(false);
      setTrackCode('');
      nav(`/track/${res.id}?t=${res.publicToken}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setTrackBusy(false);
    }
  };

  const renderBagDetails = ({ inModal = false } = {}) => (
    <>
      <div className={`space-y-2 ${inModal ? '' : 'max-h-56 overflow-y-auto'}`}>
        {cart.map((i) => (
          <div key={i.key} className="flex items-center gap-2 bg-[#F7F7F8] rounded-xl p-2.5 text-sm border border-[#E5E7EB]">
            {i.image ? (
              <img src={i.image} alt={i.name} className="h-10 w-10 rounded-lg object-cover bg-white border border-[#E5E7EB] shrink-0" />
            ) : i.dealId ? (
              <Tag size={15} className="text-[#D70F64] shrink-0" />
            ) : (
              <CategoryIcon categoryId={i.categoryId} size={15} className="text-[#D70F64] shrink-0" />
            )}
            <span className="flex-1 font-semibold min-w-0 truncate text-[#202125]">{i.name}</span>
            <button type="button" onClick={() => mod(i.key, -1)} className="btn-ghost btn-sm !p-1">{i.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button>
            <span className="font-bold w-4 text-center">{i.qty}</span>
            <button type="button" onClick={() => mod(i.key, 1)} className="btn-ghost btn-sm !p-1"><Plus size={12} /></button>
            <span className="w-20 text-right font-bold text-xs sm:text-sm shrink-0 text-[#D70F64]">{money(i.price * i.qty, cur)}</span>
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
                  { id: 'hq', position: s.location, kind: 'restaurant', ring: '#202125', size: 34 },
                  customer.location && { id: 'drop', position: customer.location, kind: 'home', ring: '#D70F64', size: 36 },
                ].filter(Boolean)}
              />
            </div>
          </>
        )}
        <input className="input" placeholder="Delivery / barista notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <div className="text-sm space-y-1 border-t border-[#E5E7EB] pt-3">
        <div className="flex justify-between"><span>Subtotal</span><b>{money(sub, cur)}</b></div>
        <div className="flex justify-between"><span>Tax ({s.taxRate}%)</span><b>{money(tax, cur)}</b></div>
        {fee > 0 && <div className="flex justify-between"><span>Delivery</span><b>{money(fee, cur)}</b></div>}
        <div className="flex justify-between font-display text-2xl font-extrabold pt-1 text-[#202125]"><span>Total</span><span className="text-[#D70F64]">{money(total, cur)}</span></div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col pb-24 lg:pb-0">
      <header className="tribal-header px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <YdcWordmark height={38} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {recentOrders[0] && (
            <button
              type="button"
              onClick={() => nav(`/track/${recentOrders[0].id}?t=${recentOrders[0].publicToken}`)}
              className="btn-lav btn-sm"
            >
              Track #{recentOrders[0].code} <ArrowRight size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setTrackOpen(true)}
            className="btn-ghost btn-sm"
          >
            <Search size={14} /> Track Order
          </button>
          <Segmented
            value={type}
            onChange={setType}
            options={[
              { value: 'delivery', label: <><Bike size={14} /> Delivery</> },
              { value: 'takeaway', label: <><ShoppingBag size={14} /> Pick-up</> },
            ]}
          />
        </div>
      </header>

      <div className="w-full max-w-7xl mx-auto px-4 py-5 md:px-6 flex-1 space-y-6">
        {/* Storefront Header matching Three Coffee Roasters screenshot */}
        <section className="pb-5 border-b border-[#E5E7EB] space-y-3">
          <p className="text-xs font-medium text-ink-mute">
            Lahore <span className="mx-1.5">›</span> DHA Phase 2 <span className="mx-1.5">›</span> <span className="text-[#202125] font-semibold">Three Coffee Roasters</span>
          </p>
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <img
              src="/three/store-avatar.png"
              alt="Three Coffee Roasters"
              className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border border-[#E5E7EB] shadow-soft shrink-0"
            />
            <div className="space-y-1.5 min-w-0">
              <p className="text-xs text-ink-mute font-medium">
                Pasta · Fast Food · Beverages · Tea &amp; Coffee
              </p>
              <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#202125] leading-tight">
                {s.restaurantName || 'Three Coffee Roasters'}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-[#202125]">
                <span className="inline-flex items-center gap-1">
                  <Star size={14} className="fill-amber-400 text-amber-400" /> 4.8/5 <span className="text-ink-mute font-medium">(500+)</span>
                </span>
                <span className="inline-flex items-center gap-1 text-ink-soft font-medium">
                  <Info size={13} className="text-ink-mute" /> {s.address}
                </span>
                <span className="inline-flex items-center gap-1 text-ink-soft font-medium">
                  <Clock size={13} className="text-ink-mute" /> 10:00 AM – 3:00 AM
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Available deals slider */}
        {visibleDeals.length > 0 && (
          <div>
            <DealsSlider
              deals={visibleDeals}
              cur={cur}
              cart={cart}
              onAddDeal={addDeal}
              onModCart={mod}
            />
          </div>
        )}

        <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-6 items-start">
          <div className="space-y-5 min-w-0">
            {/* Search + Category Bar matching screenshot */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pb-2 border-b border-[#E5E7EB]">
              <div className="relative sm:w-56 shrink-0">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-mute pointer-events-none" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search in menu"
                  className="w-full rounded-full bg-[#F7F7F8] border border-transparent focus:bg-white focus:border-[#202125] pl-9 pr-4 py-2 text-xs sm:text-sm outline-none transition"
                />
              </div>
              <div className="min-w-0 flex-1">
                <Segmented
                  value={cat}
                  onChange={setCat}
                  options={[
                    { value: 'all', label: `All (${allAvail.length})` },
                    ...info.categories.map((c) => {
                      const cnt = allAvail.filter((m) => m.categoryId === c.id).length;
                      return { value: c.id, label: `${c.name} (${cnt})` };
                    }),
                  ]}
                />
              </div>
            </div>

            <div className="space-y-8">
              {info.categories
                .filter((c) => cat === 'all' || c.id === cat)
                .map((c) => {
                  const catItems = menu.filter((m) => m.categoryId === c.id);
                  if (!catItems.length) return null;
                  return (
                    <section key={c.id} className="space-y-3">
                      <div>
                        <h2 className="ydc-heading text-xl sm:text-2xl">{c.name}</h2>
                        {c.subtitle && (
                          <p className="text-xs sm:text-sm text-ink-mute mt-1 leading-relaxed">{c.subtitle}</p>
                        )}
                      </div>
                      <div className="grid sm:grid-cols-2 gap-3.5">
                        {catItems.map((m) => {
                          const inCart = cart.find((x) => x.key === `m:${m.id}`);
                          return (
                            <div
                              key={m.id}
                              className="card p-3.5 sm:p-4 flex items-center justify-between gap-3.5 hover:border-[#D70F64]/35 hover:shadow-md transition"
                            >
                              <div className="flex-1 min-w-0 self-start">
                                <p className="font-bold text-sm sm:text-[15px] leading-snug text-[#202125]">{m.name}</p>
                                <div className="flex items-baseline gap-1.5 mt-1">
                                  <span className="font-sans text-xs sm:text-sm font-semibold text-[#D70F64]">
                                    {money(m.price, cur)}
                                  </span>
                                  {m.originalPrice > m.price && (
                                    <span className="text-[11px] text-ink-mute line-through">
                                      {money(m.originalPrice, cur)}
                                    </span>
                                  )}
                                </div>
                                {m.description && (
                                  <p className="text-xs text-ink-mute mt-1.5 line-clamp-2 leading-relaxed">{m.description}</p>
                                )}
                              </div>

                              <div className="relative h-24 w-24 shrink-0">
                                {m.image ? (
                                  <img
                                    src={m.image}
                                    alt={m.name}
                                    className="h-24 w-24 rounded-xl object-cover bg-[#F7F7F8] border border-[#E5E7EB]"
                                  />
                                ) : (
                                  <div className="h-24 w-24 rounded-xl bg-[#F7F7F8] border border-[#E5E7EB] text-ink-mute grid place-items-center">
                                    <CategoryIcon categoryId={m.categoryId} size={26} />
                                  </div>
                                )}

                                {inCart ? (
                                  <div className="absolute bottom-1.5 right-1.5 flex items-center gap-1.5 rounded-full bg-[#D70F64] text-white px-2 py-1 shadow-md">
                                    <button type="button" onClick={() => mod(inCart.key, -1)} aria-label="Decrease"><Minus size={13} /></button>
                                    <span className="text-xs font-bold min-w-[14px] text-center">{inCart.qty}</span>
                                    <button type="button" onClick={() => mod(inCart.key, 1)} aria-label="Increase"><Plus size={13} /></button>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => add(m)}
                                    aria-label={`Add ${m.name}`}
                                    className="absolute bottom-1.5 right-1.5 h-8 w-8 rounded-full bg-white border border-gray-200 text-[#202125] hover:bg-[#D70F64] hover:text-white hover:border-[#D70F64] shadow-md grid place-items-center transition"
                                  >
                                    <Plus size={16} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
            </div>
          </div>

          <div className="hidden lg:block card p-4 md:p-5 h-fit lg:sticky lg:top-20 space-y-4 min-w-0">
            <h3 className="font-display text-xl font-extrabold flex items-center gap-2 text-[#202125]"><ShoppingBag size={18} className="text-[#D70F64]" /> Your Bag</h3>
            {renderBagDetails()}
            <button type="button" className="btn-primary w-full !py-3.5" disabled={busy} onClick={submit}>
              {busy ? 'Placing order...' : `Place Order · ${money(total, cur)}`}
            </button>
          </div>
        </div>

        {/* Three Coffee Roasters Contact & Store Info Footer */}
        <footer className="rounded-2xl bg-[#F7F7F8] border border-[#E5E7EB] p-5 sm:p-6 mt-6 grid sm:grid-cols-3 gap-4 text-xs text-ink-soft">
          <div className="space-y-1.5">
            <YdcWordmark height={32} />
            <p className="text-ink-mute pt-1">Specialty filter coffee, espresso classics, matcha, chillers, gourmet sandwiches, pizzas &amp; pastas in DHA Phase 2.</p>
          </div>
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-[#202125]">Location &amp; Hours</p>
            <p className="inline-flex items-start gap-1.5"><MapPin size={13} className="text-[#D70F64] shrink-0 mt-0.5" /> 77-T Block (Near DHA Junior High School), Sector T, DHA Phase 2, Lahore</p>
            <p className="inline-flex items-center gap-1.5"><Clock size={13} className="text-[#D70F64] shrink-0" /> Monday – Sunday: 10:00 AM – 3:00 AM</p>
          </div>
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-[#202125]">Contact</p>
            <p className="inline-flex items-center gap-1.5"><Phone size={13} className="text-[#D70F64] shrink-0" /> <a href="tel:+923311110618" className="hover:underline">+92 331 1110618</a> · <a href="tel:+923027972789" className="hover:underline">+92 302 7972789</a></p>
            <p className="text-ink-mute">Instagram: @threecoffeeroasters.lhr</p>
          </div>
        </footer>
      </div>

      {cartQty > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-[450] lg:hidden">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="btn-primary w-full !py-3.5 justify-between shadow-lg"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag size={18} /> {cartQty} item{cartQty > 1 ? 's' : ''}
            </span>
            <span>View Cart · {money(sub, cur)} →</span>
          </button>
        </div>
      )}

      <Modal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={`Your Bag · ${type === 'delivery' ? 'Delivery' : 'Pick-up'}`}
        footer={
          <button type="button" className="btn-primary w-full !py-3.5" disabled={busy || !cart.length} onClick={submit}>
            {busy ? 'Placing order...' : `Place Order · ${money(total, cur)}`}
          </button>
        }
      >
        <div className="space-y-4">
          <Segmented
            value={type}
            onChange={setType}
            options={[
              { value: 'delivery', label: <><Bike size={14} /> Delivery</> },
              { value: 'takeaway', label: <><ShoppingBag size={14} /> Pick-up</> },
            ]}
          />
          {renderBagDetails({ inModal: true })}
        </div>
      </Modal>

      <Modal
        open={trackOpen}
        onClose={() => setTrackOpen(false)}
        title="Track Your Order"
        footer={
          <>
            <button type="button" className="btn-ghost" onClick={() => setTrackOpen(false)}>Cancel</button>
            <button type="button" className="btn-primary" disabled={trackBusy} onClick={lookupTrack}>
              {trackBusy ? 'Searching...' : <>Track Live <ArrowRight size={15} /></>}
            </button>
          </>
        }
      >
        <form onSubmit={lookupTrack} className="space-y-4">
          <Field label="Order Number / Order ID">
            <input
              className="input"
              autoFocus
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="e.g. 1068 or #1068"
            />
          </Field>
          {recentOrders.length > 0 && (
            <div className="space-y-2">
              <p className="label !mb-0">Your recent orders</p>
              <div className="flex flex-wrap gap-2">
                {recentOrders.map((ro) => (
                  <button
                    key={ro.id}
                    type="button"
                    onClick={() => {
                      setTrackOpen(false);
                      nav(`/track/${ro.id}?t=${ro.publicToken}`);
                    }}
                    className="btn-lav btn-sm"
                  >
                    Order #{ro.code} <ArrowRight size={13} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}
