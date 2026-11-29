import { useMemo, useState } from 'react';
import { ReceiptText, Armchair, ShoppingBag, Bike } from 'lucide-react';
import { useLive } from '../../lib/live';
import { ACTIVE, STATUS } from '../../lib/utils';
import { PageHeader, Segmented, Empty } from '../../components/ui';
import { OrderCard, OrderModal } from '../../components/Orders';
import { StatusIcon } from '../../components/Icons';

const LANES = ['pending', 'accepted', 'preparing', 'ready', 'served', 'out_for_delivery'];

export default function Orders() {
  const live = useLive();
  const [view, setView] = useState('board');
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const orders = useMemo(() => (live.orders || [])
    .filter((o) => type === 'all' || o.type === type)
    .filter((o) => !q || `${o.code} ${o.customer?.name} ${o.tableName} ${o.customer?.phone}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [live.orders, type, q]);

  return (
    <div>
      <PageHeader title="Orders" icon={ReceiptText} sub="Every order from QR, POS, and online — moving in real time.">
        <input className="input w-full sm:w-56" placeholder="Search #, name, table..." value={q} onChange={(e) => setQ(e.target.value)} />
        <Segmented
          value={type}
          onChange={setType}
          options={[
            { value: 'all', label: 'All' },
            { value: 'dine-in', label: <><Armchair size={13} /> Dine-in</> },
            { value: 'takeaway', label: <><ShoppingBag size={13} /> Takeaway</> },
            { value: 'delivery', label: <><Bike size={13} /> Delivery</> },
          ]}
        />
        <Segmented value={view} onChange={setView} options={[{ value: 'board', label: 'Board' }, { value: 'history', label: 'History' }]} />
      </PageHeader>

      {view === 'board' ? (
        <div className="flex gap-3.5 sm:gap-4 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory">
          {LANES.map((s) => {
            const list = orders.filter((o) => o.status === s);
            return (
              <div key={s} className="min-w-[265px] w-[80vw] sm:w-[290px] shrink-0 snap-start">
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className={`h-2.5 w-2.5 rounded-full ${STATUS[s].dot}`} />
                  <h3 className="font-extrabold inline-flex items-center gap-1.5"><StatusIcon status={s} size={15} /> {STATUS[s].label}</h3>
                  <span className="chip bg-white text-ink-soft">{list.length}</span>
                </div>
                <div className="space-y-3">
                  {list.map((o) => <OrderCard key={o.id} order={o} onOpen={setOpen} />)}
                  {!list.length && <div className="rounded-3xl border-2 border-dashed border-lav-100 py-8 text-center text-sm text-ink-mute font-semibold">Empty</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-ink-mute text-xs uppercase">
                <tr>{['#', 'When', 'Type', 'Where / who', 'Items', 'Total', 'Status', 'Payment'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody>
                {orders.filter((o) => !ACTIVE.includes(o.status)).map((o) => (
                  <tr key={o.id} onClick={() => setOpen(o)} className="border-t border-lav-50 hover:bg-lav-50/60 cursor-pointer">
                    <td className="px-4 py-3 font-extrabold">#{o.code}</td>
                    <td className="px-4 py-3">{new Date(o.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</td>
                    <td className="px-4 py-3">{o.type}</td>
                    <td className="px-4 py-3">{o.tableName || o.customer?.name}</td>
                    <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="px-4 py-3 font-bold">{live.settings?.currency} {o.total.toLocaleString()}</td>
                    <td className="px-4 py-3"><span className={`chip ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span></td>
                    <td className="px-4 py-3">{o.paymentStatus === 'paid' ? `Paid (${o.paymentMethod})` : 'Unpaid'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.filter((o) => !ACTIVE.includes(o.status)).length && <Empty />}
          </div>
        </div>
      )}
      <OrderModal order={open} onClose={() => setOpen(null)} />
    </div>
  );
}
