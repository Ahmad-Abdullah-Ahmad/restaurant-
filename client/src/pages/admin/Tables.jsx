import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import {
  Plus, Printer, Copy, RefreshCw, ExternalLink, Trash2, Armchair,
  LayoutGrid, QrCode, Clock, UtensilsCrossed, Circle, Square, RectangleHorizontal, Crown,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLive, useTick } from '../../lib/live';
import { money, ACTIVE, TABLE_STATUS, tableQrUrl, timeAgo } from '../../lib/utils';
import { Modal, PageHeader, Segmented, StatusBadge, Field, Empty } from '../../components/ui';
import { TableFigure, inferTableShape } from '../../components/TableShape';
import { OrderModal, useOrderActions, nextActions } from '../../components/Orders';
import { RequestIcon } from '../../components/Icons';

export default function Tables() {
  useTick(30000);
  const live = useLive();
  const { can } = useAuth();
  const [params, setParams] = useSearchParams();
  const [zone, setZone] = useState('All');
  const [view, setView] = useState('floor');
  const [adding, setAdding] = useState(false);
  const [printing, setPrinting] = useState(false);
  const tables = live.tables || [];
  const zones = ['All', ...new Set(tables.map((t) => t.zone))];
  const openId = params.get('open');
  const selected = tables.find((t) => t.id === openId);
  const orders = live.orders || [];
  const requests = (live.requests || []).filter((r) => r.status !== 'resolved');

  const filtered = tables.filter((t) => zone === 'All' || t.zone === zone).sort((a, b) => a.number - b.number);
  const counts = Object.keys(TABLE_STATUS).map((s) => ({ s, n: tables.filter((t) => t.status === s).length }));

  return (
    <div>
      <PageHeader title="Tables & QR" icon={Armchair} sub="Live floor plan with orders, guest calls & QR codes on every table.">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'floor', label: <><LayoutGrid size={14} /> Floor</> },
            { value: 'qr', label: <><QrCode size={14} /> QR wall</> },
          ]}
        />
        <button className="btn-ghost" onClick={() => setPrinting(true)}><Printer size={16} /> Print QRs</button>
        {can('tables:manage') && <button className="btn-primary" onClick={() => setAdding(true)}><Plus size={16} /> Table</button>}
      </PageHeader>

      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <Segmented value={zone} onChange={setZone} options={zones} />
        <div className="flex flex-wrap gap-1.5 sm:ml-auto">
          {counts.map(({ s, n }) => (
            <span key={s} className={`chip ${TABLE_STATUS[s].badge}`}>
              <span className={`h-2 w-2 rounded-full ${TABLE_STATUS[s].dot}`} /> {n} {TABLE_STATUS[s].label}
            </span>
          ))}
        </div>
      </div>

      {view === 'floor' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-5">
          {filtered.map((t) => {
            const tOrders = orders.filter((o) => o.sessionId && o.sessionId === t.sessionId && o.status !== 'cancelled');
            const activeOrders = tOrders.filter((o) => ACTIVE.includes(o.status));
            const tReq = requests.filter((r) => r.tableId === t.id);
            const total = tOrders.reduce((s, o) => s + o.total, 0);
            return (
              <TableFigure
                key={t.id}
                table={t}
                settings={live.settings}
                activeOrders={activeOrders}
                total={total}
                requests={tReq}
                onClick={() => setParams({ open: t.id })}
              />
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          {filtered.map((t) => (
            <button key={t.id} onClick={() => setParams({ open: t.id })} className="card p-3 sm:p-5 text-center hover:-translate-y-1 transition min-w-0">
              <div className="bg-white rounded-2xl p-2 sm:p-3 inline-block max-w-full">
                <QRCodeSVG value={tableQrUrl(t, live.settings)} size={132} className="w-full max-w-[132px] h-auto" fgColor="#002909" />
              </div>
              <p className="font-display text-xl sm:text-2xl font-extrabold mt-2">Table {t.number}</p>
              <p className="text-xs text-ink-mute font-bold">Scan to order</p>
            </button>
          ))}
        </div>
      )}

      <TableDrawer table={selected} onClose={() => setParams({})} />
      <AddTable open={adding} onClose={() => setAdding(false)} />
      <PrintQRs open={printing} onClose={() => setPrinting(false)} tables={filtered} settings={live.settings} />
    </div>
  );
}

const SHAPES = [
  { id: 'round', label: 'Round', icon: Circle },
  { id: 'square', label: 'Square', icon: Square },
  { id: 'rect', label: 'Long', icon: RectangleHorizontal },
  { id: 'vip', label: 'VIP', icon: Crown },
];

function TableDrawer({ table: t, onClose }) {
  const live = useLive();
  const { can, user } = useAuth();
  const act = useOrderActions();
  const [openOrder, setOpenOrder] = useState(null);
  const [pay, setPay] = useState('cash');
  if (!t) return null;
  const cur = live.settings?.currency;
  const url = tableQrUrl(t, live.settings);
  const tOrders = (live.orders || []).filter((o) => o.sessionId && o.sessionId === t.sessionId);
  const billable = tOrders.filter((o) => o.status !== 'cancelled');
  const total = billable.reduce((s, o) => s + o.total, 0);
  const reqs = (live.requests || []).filter((r) => r.tableId === t.id && r.status !== 'resolved');

  const req = async (r, status) => {
    try { await api.patch(`/requests/${r.id}`, { status }); } catch (e) { toast.error(e.message); }
  };
  const setStatus = async (status) => {
    try { await api.patch(`/tables/${t.id}`, { status }); toast.success(`${t.name} updated to ${status}`); } catch (e) { toast.error(e.message); }
  };
  const checkout = async () => {
    if (!window.confirm(`Close ${t.name} and collect ${money(total, cur)} via ${pay}?`)) return;
    try {
      await api.post(`/tables/${t.id}/checkout`, { paymentMethod: pay });
      toast.success(`${t.name} checked out — marked for cleaning`);
    } catch (e) { toast.error(e.message); }
  };
  const rotate = async () => {
    if (!window.confirm('Generate a new QR? Old printed QR for this table will stop working.')) return;
    try { await api.post(`/tables/${t.id}/rotate-qr`); toast.success('New QR generated'); } catch (e) { toast.error(e.message); }
  };
  const remove = async () => {
    if (!window.confirm(`Delete ${t.name}?`)) return;
    try { await api.del(`/tables/${t.id}`); onClose(); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <Modal open onClose={onClose} title={`${t.name} · ${t.zone}`} wide>
        <div className="grid md:grid-cols-[220px_1fr] gap-6">
          <div className="text-center">
            <div className="bg-[#FFFCF7] rounded-3xl p-4 border border-[#002909]/15 inline-block"><QRCodeSVG value={url} size={180} level="M" fgColor="#002909" includeMargin={false} /></div>
            <div className="flex justify-center gap-2 mt-3">
              <button className="btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(url); toast.success('Link copied'); }}><Copy size={14} /></button>
              <a className="btn-ghost btn-sm" href={url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Guest view</a>
            </div>
            <p className="label mt-5">Table status</p>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(TABLE_STATUS).map(([k, v]) => (
                <button key={k} onClick={() => setStatus(k)} className={`btn-sm btn ${t.status === k ? 'bg-ink text-white' : v.badge}`}>
                  <span className={`h-2 w-2 rounded-full ${t.status === k ? 'bg-white' : v.dot}`} /> {v.label}
                </button>
              ))}
            </div>
            {can('tables:manage') && (
              <>
                <p className="label mt-4">Table shape</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {SHAPES.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      onClick={() => api.patch(`/tables/${t.id}`, { shape: id }).then(() => toast.success(`Shape updated to ${label}`))}
                      className={`btn-sm btn ${inferTableShape(t) === id ? 'bg-ink text-white' : 'btn-ghost'}`}
                    >
                      <Icon size={13} /> {label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {can('tables:manage') && !t.sessionId && <button className="btn-pink btn-sm mt-3 w-full" onClick={remove}><Trash2 size={14} /> Delete table</button>}
          </div>

          <div className="space-y-5">
            <div>
              <p className="label">Guest requests</p>
              {reqs.length ? reqs.map((r) => (
                <div key={r.id} className={`flex items-center justify-between rounded-2xl px-3 py-2 mb-2 ${r.status === 'open' ? 'bg-bubble-100' : 'bg-lav-50'}`}>
                  <span className="text-sm font-bold inline-flex items-center gap-1.5">
                    <RequestIcon type={r.type} size={15} className="text-bubble-500" />
                    {r.label} {r.note && <span className="font-medium">"{r.note}"</span>} <span className="text-ink-mute font-medium">· {timeAgo(r.createdAt)}</span>
                  </span>
                  <div className="flex gap-1">
                    {r.status === 'open' && <button className="btn-lav btn-sm" onClick={() => req(r, 'acknowledged')}>On it</button>}
                    <button className="btn-mint btn-sm" onClick={() => req(r, 'resolved')}>Done</button>
                  </div>
                </div>
              )) : <p className="text-sm text-ink-mute">No open requests</p>}
            </div>

            <div>
              <p className="label">Orders this session</p>
              {tOrders.length ? (
                <div className="space-y-2">
                  {tOrders.map((o) => (
                    <div key={o.id} className="bg-white border border-lav-100 rounded-2xl p-3">
                      <div className="flex items-center justify-between">
                        <button className="font-extrabold" onClick={() => setOpenOrder(o)}>#{o.code} <span className="text-xs text-ink-mute font-semibold">via {o.source}</span></button>
                        <div className="flex items-center gap-2"><StatusBadge status={o.status} /><b className="text-sm">{money(o.total, cur)}</b></div>
                      </div>
                      <p className="text-sm mt-1 text-ink-soft">{o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}</p>
                      {o.delay && (
                        <p className="text-xs font-bold text-orange-700 mt-1 inline-flex items-center gap-1">
                          <Clock size={12} /> +{o.delay.minutes}m · {o.delay.reason}
                        </p>
                      )}
                      <div className="flex gap-2 mt-2">
                        {nextActions(o, user.role).map((a) => <button key={a.s} className={`${a.cls} btn-sm`} onClick={() => act.setStatus(o, a.s)}>{a.label}</button>)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : <Empty icon={UtensilsCrossed} title="No orders yet" sub="Guests can scan the QR to order, or use POS." />}
            </div>

            {billable.length > 0 && can('tables:checkout') && (
              <div className="bg-mint-50 rounded-3xl p-4 flex flex-wrap items-center gap-3">
                <div className="flex-1">
                  <p className="label !mb-0">Table bill</p>
                  <p className="font-display text-3xl font-extrabold">{money(total, cur)}</p>
                </div>
                <select className="input !w-auto" value={pay} onChange={(e) => setPay(e.target.value)}>
                  <option value="cash">Cash</option><option value="card">Card</option><option value="wallet">Mobile Wallet</option>
                </select>
                <button className="btn-primary" onClick={checkout}>Checkout & close</button>
              </div>
            )}
          </div>
        </div>
      </Modal>
      <OrderModal order={openOrder} onClose={() => setOpenOrder(null)} />
    </>
  );
}

function AddTable({ open, onClose }) {
  const [f, setF] = useState({ name: '', seats: 4, zone: 'Main Hall', shape: 'square' });
  const submit = async () => {
    try { await api.post('/tables', f); toast.success('Table added'); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New table" footer={<button className="btn-primary" onClick={submit}>Add table</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name (optional)" className="col-span-2"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Auto: Table N" /></Field>
        <Field label="Seats"><input className="input" type="number" value={f.seats} onChange={(e) => setF({ ...f, seats: e.target.value })} /></Field>
        <Field label="Zone"><input className="input" value={f.zone} onChange={(e) => setF({ ...f, zone: e.target.value })} /></Field>
        <Field label="Table shape" className="col-span-2">
          <select className="input" value={f.shape} onChange={(e) => setF({ ...f, shape: e.target.value })}>
            <option value="round">Round Bistro (2 seats)</option>
            <option value="square">Square Dining (4 seats)</option>
            <option value="rect">Rectangular Banquet (6–8 seats)</option>
            <option value="vip">VIP Circular Table</option>
          </select>
        </Field>
      </div>
    </Modal>
  );
}

function PrintQRs({ open, onClose, tables, settings }) {
  const ref = useRef(null);
  const print = () => {
    const w = window.open('', '_blank');
    w.document.write(`<html><head><title>Table QR codes</title><style>
      body{font-family:system-ui;margin:0;padding:24px}
      .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
      .c{border:2px dashed #d9ccff;border-radius:24px;padding:20px;text-align:center;page-break-inside:avoid}
      h2{margin:10px 0 2px;font-size:26px} p{margin:0;color:#666;font-size:13px}
    </style></head><body><div class="grid">${ref.current.innerHTML}</div><script>setTimeout(()=>window.print(),300)<\/script></body></html>`);
    w.document.close();
  };
  if (!open) return null;
  return (
    <Modal open onClose={onClose} title="Print table QR cards" wide footer={<button className="btn-primary" onClick={print}><Printer size={16} /> Print</button>}>
      <div ref={ref} className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {tables.map((t) => (
          <div key={t.id} className="c border-2 border-dashed border-lav-200 rounded-3xl p-4 text-center">
            <p style={{ fontWeight: 800 }}>{settings?.restaurantName}</p>
            <QRCodeSVG value={tableQrUrl(t, settings)} size={150} level="M" fgColor="#002909" />
            <h2 className="font-display text-2xl font-extrabold">Table {t.number}</h2>
            <p className="text-xs text-ink-mute">Scan to order · call staff · play games · music</p>
          </div>
        ))}
      </div>
    </Modal>
  );
}
