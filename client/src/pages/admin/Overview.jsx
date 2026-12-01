import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import {
  BarChart3, Banknote, Flame, Armchair, BellRing, Star, Clock, TrendingDown,
  CheckCircle2, Trophy, Bike, Map as MapIcon, UtensilsCrossed, AlertTriangle,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useLive, useTick } from '../../lib/live';
import { money, ACTIVE, timeAgo } from '../../lib/utils';
import { Stat, PageHeader, Segmented, Empty, StatusBadge } from '../../components/ui';
import { OrderModal } from '../../components/Orders';
import { TableFigure } from '../../components/TableShape';
import { RequestIcon } from '../../components/Icons';
import MapView from '../../components/MapView';

const PIE = ['#D70F64', '#5C1D78', '#202125'];

export default function Overview() {
  useTick(30000);
  const live = useLive();
  const nav = useNavigate();
  const [days, setDays] = useState('7');
  const [report, setReport] = useState(null);
  const [open, setOpen] = useState(null);
  const cur = live.settings?.currency;
  const orders = live.orders || [];
  const tables = live.tables || [];
  const requests = (live.requests || []).filter((r) => r.status !== 'resolved');
  const active = orders.filter((o) => ACTIVE.includes(o.status));
  const orderSig = orders.map((o) => `${o.id}:${o.status}:${o.paymentStatus}:${o.updatedAt || ''}`).join('|');

  useEffect(() => {
    api.get(`/reports/summary?days=${days}`).then(setReport).catch(() => {});
  }, [days, orders.length, orderSig, live.financeRev, live.crmRev]);

  const today = useMemo(() => {
    const d = new Date().toDateString();
    const list = orders.filter((o) => new Date(o.createdAt).toDateString() === d && o.status !== 'cancelled');
    return { revenue: list.reduce((s, o) => s + o.total, 0), count: list.length };
  }, [orders]);

  const delayed = active.filter((o) => o.delay || (new Date(o.eta) < new Date() && ['pending', 'accepted', 'preparing'].includes(o.status)));
  const riders = (live.users || []).filter((u) => u.role === 'rider');

  return (
    <div>
      <PageHeader title="Overview" icon={BarChart3} sub="Real-time operational metrics across floor, kitchen, and delivery.">
        <Segmented value={days} onChange={setDays} options={[{ value: '1', label: 'Today' }, { value: '7', label: '7 days' }, { value: '30', label: '30 days' }]} />
      </PageHeader>

      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <Stat label="Today's revenue" value={money(today.revenue, cur)} sub={`${today.count} orders`} icon={Banknote} tone="mint" />
        <Stat label="Active orders" value={active.length} sub={`${active.filter((o) => o.status === 'pending').length} new · ${active.filter((o) => o.status === 'preparing').length} cooking`} icon={Flame} tone="peach" />
        <Stat label="Tables occupied" value={`${tables.filter((t) => t.status === 'occupied').length}/${tables.length}`} sub={`${tables.filter((t) => t.status === 'cleaning').length} need cleaning`} icon={Armchair} tone="lav" />
        <Stat label="Service calls" value={requests.length} sub={`${requests.filter((r) => r.status === 'open').length} waiting`} icon={BellRing} tone="pink" />
        <Stat label="Avg rating" value={`${report?.totals.avgRating || '–'} / 5`} sub={`${report?.totals.feedbackCount || 0} reviews`} icon={Star} tone="butter" />
      </div>

      <div className="grid xl:grid-cols-3 gap-4 mt-4">
        <div className="card p-5 xl:col-span-2">
          <div className="flex justify-between items-center mb-2 flex-wrap gap-2">
            <h3 className="font-extrabold text-lg">Revenue trend</h3>
            <span className="chip bg-mint-100 text-emerald-700">{money(report?.totals.revenue, cur)} · {report?.totals.orders || 0} orders · avg {money(report?.totals.avgTicket, cur)}</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={report?.byDay || []}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D70F64" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#D70F64" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey={days === '30' ? 'date' : 'label'} tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={60} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
                <Tooltip formatter={(v) => money(v, cur)} contentStyle={{ borderRadius: 16, border: 'none', boxShadow: '0 8px 24px rgba(0,41,9,.12)' }} />
                <Area type="monotone" dataKey="revenue" stroke="#D70F64" strokeWidth={3} fill="url(#rev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-extrabold text-lg">Sales by channel</h3>
          <div className="h-48">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={report?.byType || []} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4} stroke="none">
                  {(report?.byType || []).map((_, i) => <Cell key={i} fill={PIE[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => money(v, cur)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-3 text-xs font-bold">
            {(report?.byType || []).map((t, i) => <span key={t.name} className="flex items-center gap-1"><span className="h-3 w-3 rounded-full" style={{ background: PIE[i] }} />{t.name}</span>)}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4 mt-4">
        <div className="card p-5 xl:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-extrabold text-lg flex items-center gap-2"><Armchair size={18} className="text-lav-500" /> Live floor</h3>
            <button className="btn-ghost btn-sm" onClick={() => nav('/admin/tables')}>Open table view →</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 place-items-center">
            {tables.map((t) => {
              const tOrders = active.filter((o) => o.sessionId && o.sessionId === t.sessionId);
              const tReq = requests.filter((r) => r.tableId === t.id && r.status === 'open');
              return (
                <TableFigure
                  key={t.id}
                  table={t}
                  settings={live.settings}
                  activeOrders={tOrders}
                  requests={tReq}
                  compact
                  onClick={() => nav(`/admin/tables?open=${t.id}`)}
                />
              );
            })}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3 flex items-center gap-2"><AlertTriangle size={18} className="text-peach-500" /> Needs attention</h3>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {delayed.map((o) => (
              <button key={o.id} onClick={() => setOpen(o)} className="w-full text-left bg-peach-50 rounded-2xl p-3 text-sm flex items-start gap-2">
                <Clock size={15} className="text-orange-600 mt-0.5 shrink-0" />
                <span><b>#{o.code}</b> {o.tableName || o.customer?.name} — {o.delay ? `+${o.delay.minutes}m: ${o.delay.reason}` : 'running past ETA'}</span>
              </button>
            ))}
            {requests.filter((r) => r.status === 'open').map((r) => (
              <button key={r.id} onClick={() => nav('/admin/requests')} className="w-full text-left bg-bubble-50 rounded-2xl p-3 text-sm flex items-start gap-2">
                <RequestIcon type={r.type} size={15} className="text-bubble-500 mt-0.5 shrink-0" />
                <span><b>{r.tableName}</b> — {r.label} <span className="text-ink-mute">· {timeAgo(r.createdAt)}</span></span>
              </button>
            ))}
            {(live.inventory || []).filter((i) => i.stock <= i.minStock).map((i) => (
              <div key={i.id} className="bg-butter-50 rounded-2xl p-3 text-sm flex items-center gap-2">
                <TrendingDown size={15} className="text-amber-700 shrink-0" />
                <span><b>{i.name}</b> low: {i.stock} {i.unit}</span>
              </div>
            ))}
            {!delayed.length && !requests.length && !(live.inventory || []).some((i) => i.stock <= i.minStock) && (
              <Empty icon={CheckCircle2} title="All clear" sub="No delays, calls, or low stock." />
            )}
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-4 mt-4">
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3 flex items-center gap-2"><Trophy size={18} className="text-amber-500" /> Top sellers</h3>
          <div className="space-y-2.5">
            {(report?.topItems || []).map((it, i) => (
              <div key={it.name} className="flex items-center gap-3">
                <span className="w-6 text-center font-extrabold text-ink-mute">{i + 1}</span>
                <div className="h-8 w-8 rounded-xl bg-lav-50 text-lav-600 grid place-items-center shrink-0">
                  <UtensilsCrossed size={15} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold">{it.name}</p>
                  <div className="h-2 rounded-full bg-lav-100 mt-1"><div className="h-2 rounded-full bg-gradient-to-r from-lav-400 to-bubble-300" style={{ width: `${(it.qty / (report.topItems[0]?.qty || 1)) * 100}%` }} /></div>
                </div>
                <span className="text-sm font-bold">{it.qty}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3 flex items-center gap-2"><Clock size={18} className="text-peach-500" /> Rush hours</h3>
          <div className="h-52">
            <ResponsiveContainer>
              <BarChart data={(report?.hours || []).slice(10, 24)}>
                <XAxis dataKey="hour" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#f6f3ff' }} />
                <Bar dataKey="orders" fill="#ffab86" radius={[8, 8, 8, 8]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-extrabold text-lg">Live orders</h3>
            <button className="btn-ghost btn-sm" onClick={() => nav('/admin/orders')}>All →</button>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {active.slice().reverse().slice(0, 8).map((o) => (
              <button key={o.id} onClick={() => setOpen(o)} className="w-full flex items-center justify-between bg-white rounded-2xl px-3 py-2 border border-lav-100 text-sm">
                <span className="font-bold">#{o.code} <span className="text-ink-mute font-medium">{o.tableName || o.customer?.name}</span></span>
                <StatusBadge status={o.status} />
              </button>
            ))}
            {!active.length && <Empty icon={UtensilsCrossed} title="No active orders" />}
          </div>
          <div className="mt-3 pt-3 border-t border-lav-100 text-xs font-bold text-ink-soft flex gap-4">
            <span className="inline-flex items-center gap-1"><Bike size={14} className="text-mint-500" /> {riders.filter((r) => r.riderStatus === 'available').length} available</span>
            <span className="inline-flex items-center gap-1"><Bike size={14} className="text-peach-500" /> {riders.filter((r) => r.riderStatus === 'busy').length} on delivery</span>
          </div>
        </div>
      </div>

      <div className="card p-5 mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-extrabold text-lg flex items-center gap-2"><MapIcon size={18} className="text-lav-500" /> Live OpenStreetMap · Restaurant & Riders</h3>
            <p className="text-xs font-semibold text-ink-mute">Real-time open-source map showing your branch, active deliveries, and rider positions.</p>
          </div>
          <button className="btn-ghost btn-sm" onClick={() => nav('/admin/delivery')}>Open Delivery Control →</button>
        </div>
        <MapView
          height={290}
          center={live.settings?.location || { lat: 31.4697, lng: 74.4111 }}
          markers={[
            { id: 'hq', position: live.settings?.location || { lat: 31.4697, lng: 74.4111 }, kind: 'restaurant', ring: '#202125', size: 44, popup: <b>{live.settings?.restaurantName || 'Three Coffee Roasters'}</b> },
            ...riders.filter((r) => r.location).map((r) => ({
              id: `r_${r.id}`, position: r.location, kind: 'rider', ring: r.riderStatus === 'available' ? '#3fcf93' : r.riderStatus === 'busy' ? '#ff8a5c' : '#b8b5c9', size: 40, pulse: r.riderStatus === 'busy',
              popup: <div><b>{r.name}</b> ({r.riderCode}) · {r.riderStatus}</div>,
            })),
            ...active.filter((o) => o.type === 'delivery' && o.customer?.location).map((o) => ({
              id: `d_${o.id}`, position: o.customer.location, kind: 'home', ring: '#ffab86', size: 36,
              popup: <div><b>#{o.code}</b> {o.customer.name}</div>,
            })),
          ]}
        />
      </div>

      <OrderModal order={open} onClose={() => setOpen(null)} />
    </div>
  );
}
