import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { Plus, Minus, Trash2, Bike, ShoppingBag, MapPin, Tag, Search, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { useTick } from '../../lib/live';
import { money, dealState } from '../../lib/utils';
import { Segmented, Spinner, Modal, Field } from '../../components/ui';
import { BrandMark, CategoryIcon, YdcWordmark } from '../../components/Icons';
import MapView from '../../components/MapView';
import DealsSlider from '../../components/DealsSlider';

export default function OnlineOrder() {
  useTick(1000);
  const nav = useNavigate();
  const [info, setInfo] = useState(null);
  const [cat, setCat] = useState('all');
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
  const menu = info.menu.filter((m) => m.available && (cat === 'all' || m.categoryId === cat));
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
          <div key={i.key} className="flex items-center gap-2 bg-lav-50 rounded-xl p-2.5 text-sm">
            {i.image ? (
              <img src={i.image} alt={i.name} className="h-10 w-10 rounded-lg object-contain bg-white border border-[#374a84]/15 shrink-0 p-0.5" />
            ) : i.dealId ? (
              <Tag size={15} className="text-lav-600 shrink-0" />
            ) : (
              <CategoryIcon categoryId={i.categoryId} size={15} className="text-lav-600 shrink-0" />
            )}
            <span className="flex-1 font-semibold min-w-0 truncate">{i.name}</span>
            <button type="button" onClick={() => mod(i.key, -1)} className="btn-ghost btn-sm !p-1">{i.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button>
            <span className="font-bold w-4 text-center">{i.qty}</span>
            <button type="button" onClick={() => mod(i.key, 1)} className="btn-ghost btn-sm !p-1"><Plus size={12} /></button>
            <span className="w-20 text-right font-bold text-xs sm:text-sm shrink-0">{money(i.price * i.qty, cur)}</span>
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
                  { id: 'hq', position: s.location, kind: 'restaurant', ring: '#274393', size: 34 },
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
    </>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col pb-24 lg:pb-0">
      <header className="sticky top-0 z-[500] w-full backdrop-blur-xl bg-white/95 border-b border-[#374a84]/15 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <YdcWordmark height={34} />
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-mute pl-3 border-l border-[#374a84]/20">Online Ordering</span>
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
              { value: 'takeaway', label: <><ShoppingBag size={14} /> Takeaway</> },
            ]}
          />
        </div>
      </header>

      <div className="w-full max-w-7xl mx-auto px-4 py-5 md:px-6 flex-1">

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

      <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
        <div className="space-y-5 min-w-0">
          <Segmented
            value={cat}
            onChange={setCat}
            options={[
              { value: 'all', label: 'All' },
              ...info.categories.map((c) => ({ value: c.id, label: <><CategoryIcon categoryId={c.id} size={13} /> {c.name}</> })),
            ]}
          />
          <div className="space-y-7">
            {info.categories
              .filter((c) => cat === 'all' || c.id === cat)
              .map((c) => {
                const catItems = menu.filter((m) => m.categoryId === c.id);
                if (!catItems.length) return null;
                const isAddons = c.id === 'c_addons';
                const isCravings = c.id === 'c_cravings';
                return (
                  <section key={c.id} className={isAddons ? 'rounded-2xl bg-[#374a84] text-white p-5 space-y-3 shadow-soft' : 'space-y-3'}>
                    {isCravings ? (
                      <img src="/ydc/cravings-banner.png" alt="Your Daily Cravings" className="w-full max-w-xl h-auto max-h-28 object-contain mx-auto" />
                    ) : isAddons ? (
                      <h2 className="font-display text-3xl uppercase tracking-[0.06em] text-white text-center font-medium">Add Ons</h2>
                    ) : (
                      <h2 className="ydc-heading text-3xl">{c.name}</h2>
                    )}
                    <div className="grid sm:grid-cols-2 gap-3">
                      {catItems.map((m) => {
                        const inCart = cart.find((x) => x.key === `m:${m.id}`);
                        return (
                          <div
                            key={m.id}
                            className={
                              isAddons
                                ? 'rounded-xl bg-white/10 border border-white/15 p-3.5 flex items-center gap-3 text-white'
                                : 'card p-4 flex items-center gap-3.5'
                            }
                          >
                            {m.image ? (
                              <div className="h-20 w-20 rounded-xl bg-[#f5f7fc] border border-[#374a84]/15 shrink-0 p-1 flex items-center justify-center">
                                <img src={m.image} alt={m.name} className="h-full w-full object-contain rounded-lg" />
                              </div>
                            ) : (
                              <div className="h-20 w-20 rounded-xl bg-lav-50 text-[#374a84] grid place-items-center shrink-0">
                                <CategoryIcon categoryId={m.categoryId} size={24} />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className={`font-semibold leading-tight ${isAddons ? 'text-white' : 'text-[#28396b]'}`}>{m.name}</p>
                              <p className={`text-xs mt-0.5 line-clamp-2 ${isAddons ? 'text-white/80' : 'text-ink-mute'}`}>{m.description}</p>
                              <div className="flex justify-between items-center mt-2">
                                <span className={`font-sans font-bold ${isAddons ? 'text-white' : 'text-[#374a84]'}`}>{money(m.price, cur)}</span>
                                {inCart ? (
                                  <div className={`flex items-center gap-2 rounded-lg px-2 py-1 ${isAddons ? 'bg-white text-[#374a84]' : 'bg-[#374a84] text-white'}`}>
                                    <button type="button" onClick={() => mod(inCart.key, -1)}><Minus size={14} /></button>
                                    <span className="text-xs font-bold w-4 text-center">{inCart.qty}</span>
                                    <button type="button" onClick={() => mod(inCart.key, 1)}><Plus size={14} /></button>
                                  </div>
                                ) : (
                                  <button type="button" className={isAddons ? 'btn-sm btn bg-white text-[#374a84] hover:bg-lav-50' : 'btn-lav btn-sm'} onClick={() => add(m)}>+ Add</button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            <p className="text-xs italic text-ink-mute text-right">*All prices are exclusive of applicable taxes.</p>
          </div>
        </div>

        <div className="hidden lg:block card p-4 md:p-5 h-fit lg:sticky lg:top-20 space-y-4 min-w-0">
          <h3 className="font-display text-xl font-extrabold flex items-center gap-2"><ShoppingBag size={18} className="text-lav-600" /> Your Bag</h3>
          {renderBagDetails()}
          <button type="button" className="btn-primary w-full !py-3.5" disabled={busy} onClick={submit}>
            {busy ? 'Placing order...' : `Place Order · ${money(total, cur)}`}
          </button>
        </div>
      </div>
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
        title={`Your Bag · ${type === 'delivery' ? 'Delivery' : 'Takeaway'}`}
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
              { value: 'takeaway', label: <><ShoppingBag size={14} /> Takeaway</> },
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
