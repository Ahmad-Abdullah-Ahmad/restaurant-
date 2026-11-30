import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Minus, Plus, Trash2, Search, Calculator, Armchair, ShoppingBag, Bike, MapPin } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive } from '../../lib/live';
import { money } from '../../lib/utils';
import { PageHeader, Segmented, Field, Modal } from '../../components/ui';
import { CategoryIcon } from '../../components/Icons';
import MapView from '../../components/MapView';

export default function POS() {
  const live = useLive();
  const s = live.settings || {};
  const cur = s.currency;
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [cart, setCart] = useState([]);
  const [type, setType] = useState('dine-in');
  const [tableId, setTableId] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', location: null });
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [paid, setPaid] = useState(false);
  const [method, setMethod] = useState('cash');
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const menu = (live.menu || []).filter((m) => (cat === 'all' || m.categoryId === cat) && m.name.toLowerCase().includes(q.toLowerCase()));
  const add = (m) => {
    if (!m.available) return toast.error(`${m.name} is sold out`);
    setCart((c) => {
      const ex = c.find((x) => x.menuId === m.id);
      return ex ? c.map((x) => (x.menuId === m.id ? { ...x, qty: x.qty + 1 } : x)) : [...c, { menuId: m.id, categoryId: m.categoryId, image: m.image, name: m.name, price: m.price, qty: 1, notes: '' }];
    });
  };
  const qty = (id, d) => setCart((c) => c.map((x) => (x.menuId === id ? { ...x, qty: x.qty + d } : x)).filter((x) => x.qty > 0));

  const totals = useMemo(() => {
    const sub = cart.reduce((a, i) => a + i.price * i.qty, 0);
    const disc = Math.min(sub, +discount || 0);
    const service = type === 'dine-in' ? Math.round(((sub - disc) * (s.serviceCharge || 0)) / 100) : 0;
    const tax = Math.round(((sub - disc) * (s.taxRate || 0)) / 100);
    const fee = type === 'delivery' ? s.deliveryFee || 0 : 0;
    return { sub, disc, service, tax, fee, total: sub - disc + service + tax + fee };
  }, [cart, discount, type, s]);

  const place = async () => {
    if (!cart.length) return toast.error('Cart is empty');
    if (type === 'dine-in' && !tableId) return toast.error('Pick a table');
    if (type === 'delivery' && (!customer.name || !customer.phone || !customer.address)) return toast.error('Delivery needs name, phone & address');
    setBusy(true);
    try {
      const o = await api.post('/orders', {
        type, tableId: type === 'dine-in' ? tableId : null,
        items: cart.map(({ menuId, qty: n, notes: nt }) => ({ menuId, qty: n, notes: nt })),
        customer: { ...customer, location: customer.location || (type === 'delivery' ? s.location : null) },
        discount: totals.disc, notes, paid, paymentMethod: paid ? method : type === 'delivery' ? 'cash' : null,
      });
      toast.success(`Order #${o.code} sent to kitchen`);
      setReceipt(o);
      setCart([]); setDiscount(0); setNotes(''); setPaid(false);
      setCustomer({ name: '', phone: '', address: '', location: null });
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Point of Sale" icon={Calculator} sub="Fast counter & waiter ordering — goes straight to the kitchen screen." />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_370px] gap-4 items-start">
        <div className="min-w-0">
          <div className="space-y-3 mb-4">
            <div className="relative w-full sm:max-w-xs">
              <Search size={16} className="absolute left-3 top-3 text-ink-mute" />
              <input className="input !pl-9" placeholder="Search menu..." value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <Segmented
              value={cat}
              onChange={setCat}
              options={[
                { value: 'all', label: 'All' },
                ...(live.categories || []).map((c) => ({ value: c.id, label: <><CategoryIcon categoryId={c.id} size={13} /> {c.name}</> })),
              ]}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-4 gap-3">
            {menu.map((m) => (
              <button key={m.id} onClick={() => add(m)} className={`card-solid p-3 text-left hover:-translate-y-0.5 transition relative flex flex-col ${!m.available && 'opacity-40 grayscale'}`}>
                <div className="aspect-square w-full bg-[#F7F3EA] rounded-xl border border-[#002909]/10 overflow-hidden flex items-center justify-center p-1.5">
                  {m.image ? (
                    <img src={m.image} alt={m.name} className="h-full w-full object-contain rounded-lg" />
                  ) : (
                    <CategoryIcon categoryId={m.categoryId} size={28} className="text-[#002909]" />
                  )}
                </div>
                <p className="font-semibold text-sm text-[#002909] mt-2.5 leading-snug line-clamp-2">{m.name}</p>
                {m.description && (
                  <p className="text-xs text-ink-mute mt-1 leading-snug line-clamp-2 flex-1">{m.description}</p>
                )}
                <p className="text-sm font-bold text-[#995912] mt-1.5">{money(m.price, cur)}</p>
                {!m.available && <span className="absolute top-2.5 right-2.5 chip bg-red-50 text-red-500">Sold out</span>}
                {cart.find((c) => c.menuId === m.id) && <span className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-[#002909] text-[#EDE6D3] grid place-items-center text-xs font-bold shadow-sm">{cart.find((c) => c.menuId === m.id).qty}</span>}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-4 h-fit lg:sticky lg:top-20 space-y-3.5 min-w-0">
          <Segmented
            value={type}
            onChange={setType}
            options={[
              { value: 'dine-in', label: <><Armchair size={13} /> Dine-in</> },
              { value: 'takeaway', label: <><ShoppingBag size={13} /> Takeaway</> },
              { value: 'delivery', label: <><Bike size={13} /> Delivery</> },
            ]}
          />
          {type === 'dine-in' && (
            <Field label="Table">
              <select className="input" value={tableId} onChange={(e) => setTableId(e.target.value)}>
                <option value="">Choose table...</option>
                {(live.tables || []).slice().sort((a, b) => a.number - b.number).map((t) => <option key={t.id} value={t.id}>{t.name} · {t.zone} ({t.status})</option>)}
              </select>
            </Field>
          )}
          {type !== 'dine-in' && (
            <div className="grid grid-cols-2 gap-2">
              <input className="input" placeholder="Customer name" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
              <input className="input" placeholder="Phone" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
              {type === 'delivery' && (
                <>
                  <input className="input col-span-2" placeholder="Delivery address" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} />
                  <div className="col-span-2">
                    <p className="text-xs font-bold text-ink-mute mb-1 inline-flex items-center gap-1"><MapPin size={12} /> Tap map to drop the delivery pin</p>
                    <MapView
                      height={170} center={s.location || { lat: 31.52, lng: 74.35 }} fit={false} zoom={13}
                      onPick={(loc) => setCustomer((c) => ({ ...c, location: loc }))}
                      markers={[{ id: 'hq', position: s.location, kind: 'restaurant', ring: '#002909', size: 34 }, customer.location && { id: 'drop', position: customer.location, kind: 'home', ring: '#C47B4A', size: 34 }].filter(Boolean)}
                    />
                  </div>
                </>
              )}
            </div>
          )}

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {cart.map((i) => (
              <div key={i.menuId} className="bg-lav-50 rounded-xl p-2.5">
                <div className="flex items-center gap-2">
                  {i.image ? (
                    <img src={i.image} alt={i.name} className="h-10 w-10 rounded-lg object-contain bg-[#FFFCF7] border border-[#002909]/15 shrink-0 p-0.5" />
                  ) : (
                    <CategoryIcon categoryId={i.categoryId} size={16} className="text-lav-600 shrink-0" />
                  )}
                  <span className="flex-1 text-sm font-semibold leading-tight min-w-0 truncate">{i.name}</span>
                  <button className="btn-ghost btn-sm !p-1.5" onClick={() => qty(i.menuId, -1)}>{i.qty === 1 ? <Trash2 size={12} /> : <Minus size={12} />}</button>
                  <span className="w-5 text-center font-bold text-sm">{i.qty}</span>
                  <button className="btn-ghost btn-sm !p-1.5" onClick={() => qty(i.menuId, 1)}><Plus size={12} /></button>
                  <span className="w-16 text-right text-sm font-bold shrink-0">{money(i.price * i.qty, cur)}</span>
                </div>
                <input className="mt-1.5 w-full bg-transparent text-xs outline-none placeholder:text-ink-mute px-1" placeholder="+ note (no onions, extra spicy...)" value={i.notes}
                  onChange={(e) => setCart((c) => c.map((x) => (x.menuId === i.menuId ? { ...x, notes: e.target.value } : x)))} />
              </div>
            ))}
            {!cart.length && <p className="text-center text-sm text-ink-mute py-6">Select menu items to add</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Discount"><input className="input" type="number" min="0" value={discount} onChange={(e) => setDiscount(e.target.value)} /></Field>
            <Field label="Order note"><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="optional" /></Field>
          </div>

          <div className="text-sm space-y-1 border-t border-lav-100 pt-3">
            <Row k="Subtotal" v={money(totals.sub, cur)} />
            {totals.disc > 0 && <Row k="Discount" v={`- ${money(totals.disc, cur)}`} />}
            {totals.service > 0 && <Row k={`Service (${s.serviceCharge}%)`} v={money(totals.service, cur)} />}
            <Row k={`Tax (${s.taxRate}%)`} v={money(totals.tax, cur)} />
            {totals.fee > 0 && <Row k="Delivery fee" v={money(totals.fee, cur)} />}
            <div className="flex justify-between font-display text-2xl font-extrabold pt-1"><span>Total</span><span>{money(totals.total, cur)}</span></div>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="h-4 w-4 accent-lav-500" /> Paid now
            </label>
            {paid && (
              <select className="input !w-auto !py-1.5" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="cash">Cash</option><option value="card">Card</option><option value="wallet">Mobile Wallet</option>
              </select>
            )}
          </div>
          <button className="btn-primary w-full !py-3.5 !text-base" disabled={busy} onClick={place}>{busy ? 'Sending...' : `Send to kitchen · ${money(totals.total, cur)}`}</button>
        </div>
      </div>
      <Receipt order={receipt} settings={s} onClose={() => setReceipt(null)} />
    </div>
  );
}

const Row = ({ k, v }) => <div className="flex justify-between"><span className="text-ink-soft">{k}</span><span className="font-semibold">{v}</span></div>;

function Receipt({ order: o, settings: s, onClose }) {
  if (!o) return null;
  const print = () => {
    const w = window.open('', '_blank', 'width=380,height=600');
    w.document.write(`<pre style="font:13px monospace;padding:12px">${s.restaurantName}\n${s.address}\n${'-'.repeat(32)}\nOrder #${o.code}  ${o.type}\n${o.tableName || o.customer.name}\n${new Date(o.createdAt).toLocaleString()}\n${'-'.repeat(32)}\n${o.items.map((i) => `${i.qty} x ${i.name}`.padEnd(22).slice(0, 22) + String(i.price * i.qty).padStart(10)).join('\n')}\n${'-'.repeat(32)}\nTOTAL ${s.currency} ${o.total}\n${o.paymentStatus.toUpperCase()}\n\nThank you for dining with us.</pre><script>print()<\/script>`);
    w.document.close();
  };
  return (
    <Modal open onClose={onClose} title={`Order #${o.code} placed`} footer={<><button className="btn-ghost" onClick={onClose}>New order</button><button className="btn-primary" onClick={print}>Print receipt</button></>}>
      <p className="text-ink-soft">It is now on the kitchen screen. {o.type === 'delivery' && 'Assign a rider from Delivery.'}</p>
      {o.type !== 'dine-in' && (
        <p className="mt-3 text-sm">Tracking link: <a className="font-bold text-lav-600 underline break-all" href={`/track/${o.id}?t=${o.publicToken}`} target="_blank" rel="noreferrer">{window.location.origin}/track/{o.id}?t={o.publicToken}</a></p>
      )}
    </Modal>
  );
}
