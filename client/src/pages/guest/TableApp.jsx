import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import {
  ShoppingBag, Plus, Minus, Trash2, UtensilsCrossed, ReceiptText, BellRing,
  Gamepad2, Star, Wifi, ExternalLink, Clock, CheckCircle2, AlertCircle, MapPin, Check, Tag, Phone, Mail,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useTick } from '../../lib/live';
import { money, STATUS, mmss, timeAgo, chime, dealState } from '../../lib/utils';
import { Modal, Empty, Spinner, StatusBadge } from '../../components/ui';
import { BrandMark, CategoryIcon, RequestIcon, YdcWordmark } from '../../components/Icons';
import Games from './Games';
import SpotifyBox from './SpotifyBox';
import MapView from '../../components/MapView';
import DealsSlider from '../../components/DealsSlider';

const CALL_OPTIONS = [
  { type: 'waiter', label: 'Call Waiter', tone: 'bg-lav-100 text-[#002909]' },
  { type: 'cleaning', label: 'Clean Table', tone: 'bg-sky2-100 text-[#002909]' },
  { type: 'bill', label: 'Bring Bill', tone: 'bg-mint-100 text-emerald-800' },
  { type: 'water', label: 'Water Please', tone: 'bg-sky2-50 text-[#002909]' },
  { type: 'cutlery', label: 'Extra Cutlery', tone: 'bg-butter-100 text-[#572907]' },
  { type: 'napkins', label: 'Napkins', tone: 'bg-peach-100 text-[#995912]' },
];

const STEPS = ['pending', 'accepted', 'preparing', 'ready', 'served'];

export default function TableApp() {
  useTick(1000);
  const { tableId } = useParams();
  const [params] = useSearchParams();
  const token = params.get('k') || '';

  const [info, setInfo] = useState(null);
  const [table, setTable] = useState(null);
  const [orders, setOrders] = useState([]);
  const [requests, setRequests] = useState([]);
  const [err, setErr] = useState(null);

  const [tab, setTab] = useState('menu');
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [placing, setPlacing] = useState(false);

  const [reqNote, setReqNote] = useState('');
  const [fb, setFb] = useState({ rating: 0, food: 5, service: 5, ambience: 5, comment: '', name: '' });
  const [fbRes, setFbRes] = useState(null);

  useEffect(() => {
    const syncTable = (initial = false) => {
      Promise.all([
        api.get('/public/info'),
        api.get(`/public/table/${tableId}?token=${encodeURIComponent(token)}`),
      ])
        .then(([inf, tb]) => {
          setInfo(inf);
          setTable(tb.table);
          setOrders(tb.orders || []);
          setRequests(tb.requests || []);
        })
        .catch((e) => {
          if (initial) setErr(e.message);
        });
    };

    syncTable(true);

    const isServerless = /\.vercel\.app$/i.test(window.location.hostname);
    const s = isServerless ? null : io('/', { auth: { tableId, tableToken: token }, transports: ['polling', 'websocket'] });
    let didConnect = false;
    s?.on('connect', () => {
      if (didConnect) syncTable(false);
      didConnect = true;
    });
    const upsert = (list, item) => {
      const i = list.findIndex((x) => x.id === item.id);
      if (i === -1) return [...list, item];
      const cp = list.slice();
      cp[i] = { ...cp[i], ...item };
      return cp;
    };

    s?.on('order:new', (o) => setOrders((prev) => upsert(prev, o)));
    s?.on('order:update', (o) => {
      setOrders((prev) => {
        const old = prev.find((x) => x.id === o.id);
        if (old && !old.delay && o.delay) {
          chime('alert');
          toast(`Kitchen update: +${o.delay.minutes}m — ${o.delay.reason}`, { duration: 6000 });
        }
        if (old && old.status !== o.status && o.status === 'ready') {
          chime('done');
          toast.success(`Your order #${o.code} is ready and coming to your table`, { duration: 6000 });
        }
        if (old && old.status !== o.status && o.status === 'served') {
          toast.success('Enjoy your coffee');
        }
        return upsert(prev, o);
      });
    });
    s?.on('request:new', (r) => setRequests((prev) => upsert(prev, r)));
    s?.on('request:update', (r) => {
      setRequests((prev) => upsert(prev, r).filter((x) => x.status !== 'resolved'));
      if (r.status === 'acknowledged') toast.success(`${r.ackBy || 'Staff'} is on the way`);
      if (r.status === 'resolved') toast.success(`${r.label} completed`);
    });
    s?.on('menu:update', (m) => setInfo((prev) => (prev ? { ...prev, ...m } : prev)));
    s?.on('deals:update', (dl) => setInfo((prev) => (prev ? { ...prev, ...(Array.isArray(dl) ? { deals: dl } : dl) } : prev)));
    s?.on('settings:update', (st) => setInfo((prev) => (prev ? { ...prev, settings: st } : prev)));

    const poll = setInterval(() => {
      if (document.visibilityState === 'visible') syncTable(false);
    }, 4000);

    return () => {
      clearInterval(poll);
      s?.disconnect();
    };
  }, [tableId, token]);

  const s = info?.settings || {};
  const cur = s.currency || 'Rs';

  const menu = useMemo(
    () => (info?.menu || []).filter((m) => (cat === 'all' || m.categoryId === cat) && m.name.toLowerCase().includes(q.toLowerCase())),
    [info, cat, q],
  );

  const addCart = (m) => {
    if (!m.available) return;
    setCart((c) => {
      const ex = c.find((x) => x.key === `m:${m.id}`);
      return ex ? c.map((x) => (x.key === `m:${m.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `m:${m.id}`, menuId: m.id, categoryId: m.categoryId, image: m.image, name: m.name, price: m.price, qty: 1, notes: '' }];
    });
  };
  const addDeal = (d) => {
    setCart((c) => {
      const ex = c.find((x) => x.key === `d:${d.id}`);
      return ex ? c.map((x) => (x.key === `d:${d.id}` ? { ...x, qty: x.qty + 1 } : x)) : [...c, { key: `d:${d.id}`, dealId: d.id, image: d.image, name: d.title, price: d.dealPrice, qty: 1, notes: '' }];
    });
  };
  const modCart = (key, d) => setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));
  const cartQty = cart.reduce((a, i) => a + i.qty, 0);
  const cartSub = cart.reduce((a, i) => a + i.price * i.qty, 0);

  const visibleDeals = (info?.deals || [])
    .map((d) => ({ ...d, st: dealState(d) }))
    .filter((d) => d.st.status === 'live' || d.st.status === 'upcoming')
    .filter((d) => !q || `${d.title} ${d.description}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (a.st.status === 'live' ? -1 : 1) - (b.st.status === 'live' ? -1 : 1));

  const placeOrder = async () => {
    if (!cart.length) return;
    setPlacing(true);
    try {
      const o = await api.post(`/public/table/${tableId}/order`, {
        token,
        items: cart.map(({ menuId, dealId, qty, notes }) => (dealId ? { dealId, qty, notes } : { menuId, qty, notes })),
        customer: { name: guestName || table?.name || 'Guest' },
        notes: orderNote,
      });
      setOrders((prev) => (prev.some((x) => x.id === o.id) ? prev : [...prev, o]));
      setCart([]);
      setOrderNote('');
      setCartOpen(false);
      setTab('ticket');
      toast.success(`Order #${o.code} sent to the coffee bar`);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setPlacing(false);
    }
  };

  const sendCall = async (type, note = '') => {
    try {
      const r = await api.post(`/public/table/${tableId}/request`, { token, type, note });
      setRequests((prev) => (prev.some((x) => x.id === r.id) ? prev : [...prev, r]));
      setReqNote('');
      toast.success(`${r.label} sent to staff`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const sendFeedback = async () => {
    if (!fb.rating) return toast.error('Select a star rating first');
    try {
      const res = await api.post('/public/feedback', { ...fb, tableId, token });
      setFbRes(res);
      toast.success('Thank you for your feedback');
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (err) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="card p-8 max-w-md text-center space-y-2">
          <div className="h-14 w-14 mx-auto rounded-2xl bg-peach-100 text-[#995912] grid place-items-center">
            <AlertCircle size={28} />
          </div>
          <h2 className="font-display text-2xl font-semibold">QR Code Issue</h2>
          <p className="text-ink-soft text-sm">{err}</p>
        </div>
      </div>
    );
  }
  if (!info || !table) return <Spinner label="Setting up your table..." />;

  const activeOrders = orders.filter((o) => !['completed', 'cancelled'].includes(o.status));
  const hasDelay = activeOrders.some((o) => o.delay);

  return (
    <div className="min-h-screen w-full pb-28">
      <header className="sticky top-0 z-[400] w-full bg-[#002909] text-[#EDE6D3] border-b border-[#EDE6D3]/15 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2.5 min-w-0">
          <YdcWordmark height={30} />
          <span className="text-[11px] font-semibold text-[#EDE6D3]/80 pl-2.5 border-l border-[#EDE6D3]/20 truncate">{table.name} · {table.zone}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {s.wifi && (
            <button onClick={() => toast(`Wi-Fi: ${s.wifi}`)} className="btn-sm rounded-lg p-2 bg-[#EDE6D3]/15 text-[#EDE6D3] border border-[#EDE6D3]/25 hover:bg-[#EDE6D3]/25" title="Guest Wi-Fi">
              <Wifi size={15} />
            </button>
          )}
          <button onClick={() => setTab('call')} className="chip bg-[#C47B4A] text-white cursor-pointer">
            <BellRing size={12} /> Call Staff
          </button>
        </div>
      </header>

      {hasDelay && tab !== 'ticket' && (
        <button
          onClick={() => setTab('ticket')}
          className="w-full bg-peach-200 text-[#572907] px-4 py-2.5 text-xs font-extrabold flex items-center justify-between"
        >
          <span className="inline-flex items-center gap-1.5"><Clock size={14} /> Kitchen update on your order — tap to view ticket</span>
          <span>View →</span>
        </button>
      )}

      <div className="max-w-xl mx-auto p-4">
        {tab === 'menu' && (
          <div className="space-y-4">
            {/* TOP SLIDING DEALS BAR */}
            {visibleDeals.length > 0 && (
              <DealsSlider
                deals={visibleDeals}
                cur={cur}
                cart={cart}
                onAddDeal={addDeal}
                onModCart={modCart}
                compact
              />
            )}

            <div className="card p-4 bg-[#FFFCF7] border-[#002909]/15">
              <div>
                <h2 className="ydc-heading text-3xl">What We Serve</h2>
                <p className="text-xs italic font-serif text-ink-soft mt-1.5 leading-relaxed">
                  Specialty-grade, in-house roasted coffee — <b className="not-italic font-sans font-semibold text-[#002909]">DHA Phase 6, Lahore</b> · Crafted with precision and served without pretence.
                </p>
              </div>
              <input className="input mt-3 !py-2" placeholder="Search espresso, rituals, matcha, deli, desserts..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>

            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button onClick={() => setCat('all')} className={`tab !py-1.5 !px-3 border border-[#002909]/15 ${cat === 'all' ? 'tab-active' : 'bg-[#FFFCF7]'}`}>All</button>
              {(info.categories || []).map((c) => (
                <button key={c.id} onClick={() => setCat(c.id)} className={`tab !py-1.5 !px-3 border border-[#002909]/15 inline-flex items-center gap-1.5 ${cat === c.id ? 'tab-active' : 'bg-[#FFFCF7]'}`}>
                  <CategoryIcon categoryId={c.id} size={13} /> {c.name}
                </button>
              ))}
            </div>

            <div className="space-y-6">
              {(info.categories || [])
                .filter((c) => cat === 'all' || c.id === cat)
                .map((c) => {
                  const catItems = menu.filter((m) => m.categoryId === c.id);
                  if (!catItems.length) return null;
                  const isMerch = c.id === 'c_gift_shop';
                  return (
                    <section key={c.id} className={isMerch ? 'rounded-2xl bg-[#002909] text-[#EDE6D3] p-4 space-y-3 shadow-soft' : 'space-y-3'}>
                      {isMerch ? (
                        <h3 className="font-display text-2xl text-[#EDE6D3] font-medium">Tribal Coffee Club · Gift Shop</h3>
                      ) : (
                        <h3 className="ydc-heading text-3xl">{c.name}</h3>
                      )}

                      <div className="grid grid-cols-1 gap-2.5">
                        {catItems.map((m) => {
                          const inCart = cart.find((x) => x.key === `m:${m.id}`);
                          return (
                            <div
                              key={m.id}
                              className={`${
                                isMerch
                                  ? 'rounded-xl bg-[#EDE6D3]/10 border border-[#EDE6D3]/15 p-3 flex items-center gap-3 text-[#EDE6D3]'
                                  : 'card p-3.5 flex items-center gap-3.5'
                              } ${!m.available && 'opacity-50 grayscale'}`}
                            >
                              {m.image ? (
                                <div className="h-20 w-20 rounded-xl bg-[#F7F3EA] border border-[#002909]/15 shrink-0 p-1 flex items-center justify-center">
                                  <img src={m.image} alt={m.name} className="h-full w-full object-contain rounded-lg" />
                                </div>
                              ) : (
                                <div className="h-20 w-20 rounded-xl bg-lav-100 text-[#002909] grid place-items-center shrink-0">
                                  <CategoryIcon categoryId={m.categoryId} size={26} />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <p className={`font-semibold leading-tight ${isMerch ? 'text-[#EDE6D3]' : 'text-[#002909]'}`}>{m.name}</p>
                                  {m.tags?.map((t) => <span key={t} className="chip !py-0.5 bg-[#EDE6D3] text-[#572907]">{t}</span>)}
                                </div>
                                <p className={`text-xs mt-0.5 line-clamp-2 ${isMerch ? 'text-[#EDE6D3]/80' : 'text-ink-soft'}`}>{m.description}</p>
                                <div className="flex items-center justify-between mt-2">
                                  <span className={`font-sans text-base font-bold ${isMerch ? 'text-[#E8A97E]' : 'text-[#995912]'}`}>{money(m.price, cur)}</span>
                                  {!m.available ? (
                                    <span className="chip bg-red-50 text-red-600">Sold out</span>
                                  ) : inCart ? (
                                    <div className={`flex items-center gap-2 rounded-lg px-2 py-1 ${isMerch ? 'bg-[#EDE6D3] text-[#002909]' : 'bg-[#002909] text-[#EDE6D3]'}`}>
                                      <button onClick={() => modCart(inCart.key, -1)}><Minus size={14} /></button>
                                      <span className="text-xs font-bold w-4 text-center">{inCart.qty}</span>
                                      <button onClick={() => modCart(inCart.key, 1)}><Plus size={14} /></button>
                                    </div>
                                  ) : (
                                    <button onClick={() => addCart(m)} className={isMerch ? 'btn-sm btn bg-[#EDE6D3] text-[#002909] hover:bg-white' : 'btn-lav btn-sm'}>+ Add</button>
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
              <p className="text-[11px] italic text-ink-mute text-right">*All prices are exclusive of applicable taxes.</p>

              <div className="rounded-2xl bg-[#EDE6D3]/75 border border-[#002909]/10 p-4 text-xs text-ink-soft space-y-1">
                <p className="font-bold text-[#002909]">Tribal — Specialty Coffee · DHA Phase 6</p>
                <p className="inline-flex items-center gap-1.5"><MapPin size={12} className="text-[#995912]" /> Street 9, Shop 9, Sector C, DHA Phase 6, Lahore</p>
                <p className="inline-flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Phone size={12} className="text-[#995912]" /> +92 322 4466644</span>
                  <span className="inline-flex items-center gap-1"><Mail size={12} className="text-[#995912]" /> operations@tribal.cafe</span>
                </p>
              </div>
            </div>
          </div>
        )}

        {tab === 'ticket' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">Your Live Ticket</h2>
            {orders.length ? (
              orders.slice().reverse().map((o) => {
                const etaMs = new Date(o.eta).getTime() - Date.now();
                const stepIdx = STEPS.indexOf(o.status);
                return (
                  <div key={o.id} className="card p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-display text-2xl font-semibold">Order #{o.code}</span>
                        <p className="text-xs font-bold text-ink-mute">{timeAgo(o.createdAt)}</p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>

                    {o.delay && (
                      <div className="rounded-2xl bg-peach-100 border border-peach-300 p-3.5 text-sm">
                        <p className="font-extrabold text-[#572907] flex items-center gap-1.5"><Clock size={15} /> Kitchen Delay (+{o.delay.minutes} mins)</p>
                        <p className="text-xs font-semibold text-[#572907] mt-0.5">{o.delay.reason}</p>
                        <button onClick={() => setTab('play')} className="btn-peach btn-sm mt-2">
                          <Gamepad2 size={14} /> Play games &amp; Spotify while you wait
                        </button>
                      </div>
                    )}

                    {o.status === 'ready' && (
                      <div className="rounded-2xl bg-mint-100 border border-mint-300 p-3.5 text-sm font-extrabold text-emerald-900 flex items-center gap-2">
                        <CheckCircle2 size={16} className="shrink-0" /> Your order is freshly prepared and ready. Our barista is bringing it right over.
                      </div>
                    )}

                    {stepIdx >= 0 && (
                      <div className="grid grid-cols-5 gap-1">
                        {STEPS.map((st, idx) => (
                          <div key={st} className="text-center">
                            <div className={`h-2 rounded-full mb-1 ${idx <= stepIdx ? 'bg-gradient-to-r from-[#002909] to-[#995912]' : 'bg-lav-100'}`} />
                            <span className={`text-[10px] font-bold ${idx <= stepIdx ? 'text-ink' : 'text-ink-mute'}`}>{STATUS[st].label}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {['pending', 'accepted', 'preparing'].includes(o.status) && (
                      <div className="bg-lav-50 rounded-2xl px-3.5 py-2.5 flex items-center justify-between text-xs font-bold">
                        <span>Estimated prep timer</span>
                        <span className="font-display text-base text-[#995912] inline-flex items-center gap-1">
                          <Clock size={14} /> {etaMs > 0 ? mmss(etaMs) : 'Almost ready'}
                        </span>
                      </div>
                    )}

                    <ul className="space-y-2 text-sm">
                      {o.items.map((i) => {
                        const img = i.image || info?.menu?.find((m) => m.id === i.menuId)?.image;
                        return (
                          <li key={i.id} className="flex items-center justify-between gap-2.5">
                            <span className="inline-flex items-center gap-2 min-w-0">
                              {img && <img src={img} alt={i.name} className="h-9 w-9 rounded-lg object-contain bg-[#F7F3EA] border border-[#002909]/15 shrink-0 p-0.5" />}
                              <span className="truncate font-semibold">{i.qty}x {i.name}</span>
                              {i.done && <Check size={14} className="text-emerald-600 shrink-0" />}
                            </span>
                            <span className="font-bold shrink-0">{money(i.price * i.qty, cur)}</span>
                          </li>
                        );
                      })}
                    </ul>
                    <div className="border-t border-[#002909]/10 pt-2 flex justify-between font-display text-lg font-semibold">
                      <span>Total</span>
                      <span>{money(o.total, cur)}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="card p-8">
                <Empty icon={UtensilsCrossed} title="No orders on your table yet" sub="Pick something from the menu to get started." />
                <div className="text-center mt-2">
                  <button className="btn-primary" onClick={() => setTab('menu')}>Browse Menu</button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'call' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">Table Service</h2>
            <p className="text-sm text-ink-soft font-medium">Tap once to notify our baristas and manager dashboard immediately.</p>
            <div className="grid grid-cols-2 gap-3">
              {CALL_OPTIONS.map((c) => {
                const active = requests.find((r) => r.type === c.type);
                return (
                  <button
                    key={c.type}
                    onClick={() => sendCall(c.type)}
                    className={`card p-4 text-left hover:-translate-y-0.5 transition ${active ? 'ring-2 ring-[#C47B4A]' : ''}`}
                  >
                    <div className={`h-12 w-12 rounded-2xl ${c.tone} grid place-items-center`}>
                      <RequestIcon type={c.type} size={22} />
                    </div>
                    <p className="font-extrabold mt-2">{c.label}</p>
                    <p className="text-[11px] font-bold text-ink-mute mt-0.5">
                      {active ? (active.status === 'acknowledged' ? 'Staff on the way' : 'Sent to staff') : 'Tap to request'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="card p-4 space-y-2.5">
              <p className="label !mb-0">Custom request</p>
              <div className="flex gap-2">
                <input
                  className="input"
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="e.g. Extra oat milk, napkins, takeaway lid..."
                />
                <button className="btn-primary shrink-0" onClick={() => reqNote.trim() && sendCall('other', reqNote.trim())}>
                  Send
                </button>
              </div>
            </div>

            {requests.length > 0 && (
              <div className="space-y-2">
                <p className="label">Active requests</p>
                {requests.map((r) => (
                  <div key={r.id} className="card px-4 py-3 flex items-center justify-between text-sm">
                    <span className="font-bold inline-flex items-center gap-1.5">
                      <RequestIcon type={r.type} size={15} className="text-[#995912]" /> {r.label} {r.note && `· "${r.note}"`}
                    </span>
                    <span className={`chip ${r.status === 'acknowledged' ? 'bg-mint-100 text-emerald-800' : 'bg-peach-100 text-[#995912]'}`}>
                      {r.status === 'acknowledged' ? 'On the way' : 'Waiting'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'play' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">Play &amp; Music</h2>
            <SpotifyBox />
            <Games />
          </div>
        )}

        {tab === 'feedback' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold">Share Feedback</h2>
            {fbRes ? (
              <div className="card p-6 text-center space-y-4">
                <div className="h-14 w-14 mx-auto rounded-2xl bg-mint-100 text-emerald-800 grid place-items-center">
                  <CheckCircle2 size={28} />
                </div>
                <h3 className="font-display text-2xl font-semibold">
                  {fb.rating >= 4 ? 'Thank you so much!' : 'Thank you for telling us'}
                </h3>
                <p className="text-sm text-ink-soft font-medium">
                  {fb.rating >= 4
                    ? 'We appreciate your support. Share your experience on Google Maps to help others in DHA Phase 6 discover Tribal.'
                    : 'Our manager has been notified privately so we can make it right for you.'}
                </p>
                {fbRes.googleReviewUrl && (
                  <a href={fbRes.googleReviewUrl} target="_blank" rel="noreferrer" className="btn-primary w-full !py-3.5">
                    Post Review on Google Maps <ExternalLink size={16} />
                  </a>
                )}
                <button className="btn-ghost btn-sm" onClick={() => setFbRes(null)}>Submit another</button>
              </div>
            ) : (
              <div className="card p-5 space-y-4">
                <div className="text-center">
                  <p className="label">Overall experience</p>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => setFb({ ...fb, rating: n })}
                        className="transition hover:scale-125 p-1"
                      >
                        <Star size={32} className={n <= fb.rating ? 'fill-[#C47B4A] text-[#C47B4A]' : 'text-gray-300'} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  {[['food', 'Coffee & Food'], ['service', 'Service'], ['ambience', 'Ambience']].map(([k, lbl]) => (
                    <div key={k} className="bg-lav-50 rounded-2xl p-2.5">
                      <p className="text-xs font-bold mb-1">{lbl}</p>
                      <select
                        className="input !py-1 !px-2 !text-xs text-center"
                        value={fb[k]}
                        onChange={(e) => setFb({ ...fb, [k]: +e.target.value })}
                      >
                        {[5, 4, 3, 2, 1].map((v) => <option key={v} value={v}>{v} / 5</option>)}
                      </select>
                    </div>
                  ))}
                </div>

                <input className="input" placeholder="Your name (optional)" value={fb.name} onChange={(e) => setFb({ ...fb, name: e.target.value })} />
                <textarea className="input" rows={3} placeholder="What did you love or what can we do better?" value={fb.comment} onChange={(e) => setFb({ ...fb, comment: e.target.value })} />
                <button className="btn-primary w-full !py-3.5" onClick={sendFeedback}>
                  Submit Feedback
                </button>
                {s.googleReviewUrl && (
                  <a href={s.googleReviewUrl} target="_blank" rel="noreferrer" className="block text-center text-xs font-bold text-[#995912] underline">
                    Or review us directly on Google Maps
                  </a>
                )}
              </div>
            )}

            {s.location && (
              <div className="card p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-semibold flex items-center gap-1.5"><MapPin size={16} className="text-[#995912]" /> Find us in DHA Phase 6</h3>
                    <p className="text-xs font-semibold text-ink-mute">{s.address}</p>
                  </div>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${s.location.lat}&mlon=${s.location.lng}#map=16/${s.location.lat}/${s.location.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-ghost btn-sm"
                  >
                    Open Map <ExternalLink size={12} />
                  </a>
                </div>
                <MapView
                  height={210}
                  center={s.location}
                  fit={false}
                  zoom={15}
                  markers={[{ id: 'hq', position: s.location, kind: 'restaurant', ring: '#002909', size: 42, popup: <b>{s.restaurantName}</b> }]}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {cartQty > 0 && tab === 'menu' && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-[450]">
          <button onClick={() => setCartOpen(true)} className="btn-primary w-full !py-3.5 justify-between shadow-lg">
            <span className="flex items-center gap-2"><ShoppingBag size={18} /> {cartQty} item{cartQty > 1 ? 's' : ''}</span>
            <span>View Cart · {money(cartSub, cur)} →</span>
          </button>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-[500] bg-[#FFFCF7]/95 backdrop-blur-xl border-t border-[#002909]/15">
        <div className="max-w-xl mx-auto grid grid-cols-5 py-2 px-1">
          {[
            { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
            { id: 'ticket', label: 'Ticket', icon: ReceiptText, badge: activeOrders.length },
            { id: 'call', label: 'Staff', icon: BellRing, badge: requests.length },
            { id: 'play', label: 'Play', icon: Gamepad2 },
            { id: 'feedback', label: 'Review', icon: Star },
          ].map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`relative flex flex-col items-center gap-0.5 py-1 rounded-2xl transition ${
                tab === id ? 'text-[#002909] font-extrabold' : 'text-ink-mute font-semibold'
              }`}
            >
              <Icon size={20} />
              <span className="text-[10px]">{label}</span>
              {badge > 0 && (
                <span className="absolute top-0 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C47B4A] text-white text-[10px] font-bold grid place-items-center">
                  {badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      <Modal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        title={`Order for ${table.name}`}
        footer={
          <button className="btn-primary w-full !py-3" disabled={placing} onClick={placeOrder}>
            {placing ? 'Sending to coffee bar...' : `Place Order · ${money(cartSub, cur)}`}
          </button>
        }
      >
        <div className="space-y-3">
          {cart.map((i) => (
            <div key={i.key} className="bg-lav-50 rounded-2xl p-3 border border-[#002909]/10">
              <div className="flex items-center gap-2">
                {i.image ? (
                  <img src={i.image} alt={i.name} className="h-10 w-10 rounded-lg object-contain bg-[#FFFCF7] border border-[#002909]/15 shrink-0 p-0.5" />
                ) : i.dealId ? (
                  <Tag size={16} className="text-[#995912] shrink-0" />
                ) : (
                  <CategoryIcon categoryId={i.categoryId} size={16} className="text-[#995912] shrink-0" />
                )}
                <span className="flex-1 font-bold text-sm min-w-0 truncate">{i.name}</span>
                <button className="btn-ghost btn-sm !p-1" onClick={() => modCart(i.key, -1)}>
                  {i.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}
                </button>
                <span className="w-5 text-center font-bold text-sm">{i.qty}</span>
                <button className="btn-ghost btn-sm !p-1" onClick={() => modCart(i.key, 1)}>
                  <Plus size={12} />
                </button>
                <span className="w-20 text-right font-bold text-sm text-[#995912]">{money(i.price * i.qty, cur)}</span>
              </div>
              <input
                className="mt-1.5 w-full bg-transparent text-xs outline-none placeholder:text-ink-mute px-1"
                placeholder="+ barista note (oat milk, extra hot, less sweet...)"
                value={i.notes}
                onChange={(e) => setCart((c) => c.map((x) => (x.key === i.key ? { ...x, notes: e.target.value } : x)))}
              />
            </div>
          ))}
          <input className="input" placeholder="Your name (optional)" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
          <input className="input" placeholder="Any overall note for our baristas?" value={orderNote} onChange={(e) => setOrderNote(e.target.value)} />
          <p className="text-xs text-ink-mute text-center">+ applicable tax ({s.taxRate}%) shown on final ticket</p>
        </div>
      </Modal>
    </div>
  );
}
