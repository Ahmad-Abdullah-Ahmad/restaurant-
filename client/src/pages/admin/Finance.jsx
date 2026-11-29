import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, Wallet, TrendingUp, ReceiptText, Banknote, Ticket } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLive } from '../../lib/live';
import { money } from '../../lib/utils';
import { PageHeader, Stat, Modal, Field, Segmented } from '../../components/ui';

export default function Finance() {
  const live = useLive();
  const { can } = useAuth();
  const cur = live.settings?.currency;
  const [days, setDays] = useState('30');
  const [report, setReport] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [adding, setAdding] = useState(false);

  const orderSig = (live.orders || []).map((o) => `${o.id}:${o.status}:${o.paymentStatus}`).join('|');
  const load = () => {
    api.get(`/reports/summary?days=${days}`).then(setReport).catch(() => {});
    api.get('/expenses').then(setExpenses).catch(() => {});
  };
  useEffect(load, [days, orderSig, live.financeRev]);

  const remove = async (id) => {
    if (!window.confirm('Delete expense?')) return;
    await api.del(`/expenses/${id}`).catch((e) => toast.error(e.message));
    load();
  };
  const t = report?.totals || {};
  const byCat = Object.entries(expenses.reduce((a, e) => ({ ...a, [e.category]: (a[e.category] || 0) + e.amount }), {})).map(([name, value]) => ({ name, value }));

  return (
    <div>
      <PageHeader title="Finance" icon={Wallet} sub="Revenue, expenses, and net profit overview.">
        <Segmented value={days} onChange={setDays} options={[{ value: '7', label: '7d' }, { value: '30', label: '30d' }, { value: '90', label: '90d' }]} />
        {can('finance:manage') && <button className="btn-primary" onClick={() => setAdding(true)}><Plus size={16} /> Expense</button>}
      </PageHeader>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Revenue" value={money(t.revenue, cur)} icon={TrendingUp} tone="mint" />
        <Stat label="Expenses" value={money(t.expenses, cur)} icon={ReceiptText} tone="peach" />
        <Stat label="Net profit" value={money(t.profit, cur)} sub={t.revenue ? `${Math.round((t.profit / t.revenue) * 100)}% margin` : ''} icon={Banknote} tone="lav" />
        <Stat label="Avg ticket" value={money(t.avgTicket, cur)} sub={`${t.orders || 0} orders`} icon={Ticket} tone="butter" />
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3">Daily revenue</h3>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={report?.byDay || []}>
                <XAxis dataKey="date" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(d) => d.slice(5)} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} width={50} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(v) => money(v, cur)} cursor={{ fill: '#f6f3ff' }} />
                <Bar dataKey="revenue" fill="#7ae2b6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card p-5">
          <h3 className="font-extrabold text-lg mb-3">Expenses</h3>
          <div className="flex flex-wrap gap-2 mb-3">{byCat.map((c) => <span key={c.name} className="chip bg-peach-100 text-orange-700">{c.name}: {money(c.value, cur)}</span>)}</div>
          <div className="max-h-56 overflow-y-auto">
            {expenses.map((e) => (
              <div key={e.id} className="flex items-center gap-3 py-2 border-b border-lav-50 text-sm">
                <span className="flex-1 font-bold">{e.title}</span>
                <span className="chip bg-gray-100">{e.category}</span>
                <span className="text-ink-mute">{new Date(e.date).toLocaleDateString()}</span>
                <span className="font-bold w-24 text-right">{money(e.amount, cur)}</span>
                {can('finance:manage') && <button onClick={() => remove(e.id)} className="text-ink-mute hover:text-red-500"><Trash2 size={14} /></button>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <ExpenseModal open={adding} onClose={() => { setAdding(false); load(); }} />
    </div>
  );
}

function ExpenseModal({ open, onClose }) {
  const [f, setF] = useState({ title: '', amount: '', category: 'Utilities' });
  const save = async () => {
    try { await api.post('/expenses', f); toast.success('Expense added'); setF({ title: '', amount: '', category: 'Utilities' }); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New expense" footer={<button className="btn-primary" onClick={save}>Add</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Title" className="col-span-2"><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
        <Field label="Amount"><input className="input" type="number" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} /></Field>
        <Field label="Category">
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            {['Utilities', 'Rent', 'Salaries', 'Inventory', 'Marketing', 'Maintenance', 'Misc'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
      </div>
    </Modal>
  );
}
