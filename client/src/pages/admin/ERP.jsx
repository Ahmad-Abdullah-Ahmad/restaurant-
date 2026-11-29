import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Boxes, Truck, FileText, Banknote, TrendingDown, Phone, Mail } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive } from '../../lib/live';
import { money, timeAgo } from '../../lib/utils';
import { PageHeader, Segmented, Modal, Field, Stat, Empty } from '../../components/ui';

export default function ERP() {
  const live = useLive();
  const [tab, setTab] = useState('stock');
  const [extra, setExtra] = useState({ suppliers: [], movements: [] });
  const [adjust, setAdjust] = useState(null);
  const [newItem, setNewItem] = useState(false);
  const [newSup, setNewSup] = useState(false);
  const cur = live.settings?.currency;
  const inv = live.inventory || [];

  const load = () => api.get('/inventory').then((d) => setExtra({ suppliers: d.suppliers, movements: d.movements })).catch(() => {});
  useEffect(() => { load(); }, [inv.length, inv.map((i) => i.stock).join(), live.erpRev]);

  const low = inv.filter((i) => i.stock <= i.minStock);
  const value = inv.reduce((s, i) => s + i.stock * i.costPerUnit, 0);
  const supplierName = (id) => extra.suppliers.find((s) => s.id === id)?.name || '—';

  return (
    <div>
      <PageHeader title="Inventory & ERP" icon={Boxes} sub="Stock levels, auto-deduction from recipes, suppliers & movements.">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'stock', label: <><Boxes size={13} /> Stock</> },
            { value: 'suppliers', label: <><Truck size={13} /> Suppliers</> },
            { value: 'moves', label: <><FileText size={13} /> Movements</> },
          ]}
        />
        {tab === 'stock' && <button className="btn-primary" onClick={() => setNewItem(true)}><Plus size={16} /> Item</button>}
        {tab === 'suppliers' && <button className="btn-primary" onClick={() => setNewSup(true)}><Plus size={16} /> Supplier</button>}
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Stat label="SKUs" value={inv.length} icon={Boxes} tone="lav" />
        <Stat label="Stock value" value={money(value, cur)} icon={Banknote} tone="mint" />
        <Stat label="Low stock" value={low.length} sub={low.map((l) => l.name).join(', ') || 'All healthy'} icon={TrendingDown} tone="peach" />
        <Stat label="Suppliers" value={extra.suppliers.length} icon={Truck} tone="butter" />
      </div>

      {tab === 'stock' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-ink-mute"><tr>{['Item', 'Stock', 'Level', 'Min', 'Cost/unit', 'Supplier', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>
              {inv.map((i) => {
                const pct = Math.min(100, (i.stock / Math.max(1, i.minStock * 3)) * 100);
                const isLow = i.stock <= i.minStock;
                return (
                  <tr key={i.id} className="border-t border-lav-50">
                    <td className="px-4 py-3 font-bold">{i.name}</td>
                    <td className="px-4 py-3 font-bold">{i.stock} {i.unit}</td>
                    <td className="px-4 py-3 w-40"><div className="h-2.5 rounded-full bg-lav-50"><div className={`h-2.5 rounded-full ${isLow ? 'bg-peach-400' : 'bg-mint-400'}`} style={{ width: `${pct}%` }} /></div></td>
                    <td className="px-4 py-3">{i.minStock}</td>
                    <td className="px-4 py-3">{money(i.costPerUnit, cur)}</td>
                    <td className="px-4 py-3">{supplierName(i.supplierId)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {isLow && <span className="chip bg-peach-100 text-orange-700 mr-2">Reorder</span>}
                      <button className="btn-mint btn-sm mr-1" onClick={() => setAdjust({ item: i, mode: 'in' })}>+ Restock</button>
                      <button className="btn-ghost btn-sm" onClick={() => setAdjust({ item: i, mode: 'out' })}>− Waste</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'suppliers' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {extra.suppliers.map((s) => (
            <div key={s.id} className="card p-5">
              <div className="h-11 w-11 rounded-2xl bg-lav-50 text-lav-600 grid place-items-center"><Truck size={20} /></div>
              <p className="font-extrabold mt-3">{s.name}</p>
              <span className="chip bg-lav-100 text-lav-600 mt-1">{s.category}</span>
              <p className="text-sm mt-2 flex items-center gap-1.5"><Phone size={13} className="text-ink-mute" /> {s.phone}</p>
              <p className="text-sm flex items-center gap-1.5 mt-0.5"><Mail size={13} className="text-ink-mute" /> {s.email}</p>
              <p className="text-xs text-ink-mute mt-2">{inv.filter((i) => i.supplierId === s.id).length} items supplied</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'moves' && (
        <div className="card p-2">
          {extra.movements.map((m) => (
            <div key={m.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-lav-50 last:border-0 text-sm">
              <span className={`chip ${m.change > 0 ? 'bg-mint-100 text-emerald-700' : 'bg-peach-100 text-orange-700'}`}>{m.change > 0 ? '+' : ''}{m.change}</span>
              <span className="font-bold flex-1">{inv.find((i) => i.id === m.inventoryId)?.name}</span>
              <span className="text-ink-soft">{m.reason}</span>
              <span className="text-ink-mute w-24 text-right">{timeAgo(m.at)}</span>
            </div>
          ))}
          {!extra.movements.length && <Empty icon={FileText} title="No movements yet" sub="Stock is deducted automatically when the kitchen starts cooking." />}
        </div>
      )}

      <AdjustModal data={adjust} onClose={() => { setAdjust(null); load(); }} cur={cur} />
      <NewItemModal open={newItem} onClose={() => setNewItem(false)} suppliers={extra.suppliers} />
      <NewSupplierModal open={newSup} onClose={() => { setNewSup(false); load(); }} />
    </div>
  );
}

function AdjustModal({ data, onClose, cur }) {
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  const [expense, setExpense] = useState(true);
  if (!data) return null;
  const { item, mode } = data;
  const save = async () => {
    try {
      await api.post(`/inventory/${item.id}/adjust`, { change: mode === 'in' ? +qty : -qty, reason: reason || undefined, recordExpense: mode === 'in' && expense });
      toast.success('Stock updated');
      setQty(''); setReason('');
      onClose();
    } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open onClose={onClose} title={`${mode === 'in' ? 'Restock' : 'Record wastage'} · ${item.name}`} footer={<button className="btn-primary" onClick={save}>Save</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label={`Quantity (${item.unit})`}><input className="input" type="number" value={qty} onChange={(e) => setQty(e.target.value)} autoFocus /></Field>
        <Field label="Reason"><input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder={mode === 'in' ? 'PO / invoice #' : 'spoiled, dropped...'} /></Field>
      </div>
      {mode === 'in' && (
        <label className="flex items-center gap-2 mt-4 text-sm font-bold">
          <input type="checkbox" checked={expense} onChange={(e) => setExpense(e.target.checked)} className="accent-lav-500" />
          Record as expense ({money((+qty || 0) * item.costPerUnit, cur)})
        </label>
      )}
    </Modal>
  );
}

function NewItemModal({ open, onClose, suppliers }) {
  const [f, setF] = useState({ name: '', unit: 'pcs', stock: 0, minStock: 0, costPerUnit: 0, supplierId: '' });
  const save = async () => {
    try { await api.post('/inventory', f); toast.success('Item added'); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New inventory item" footer={<button className="btn-primary" onClick={save}>Add</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name" className="col-span-2"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Unit"><input className="input" value={f.unit} onChange={(e) => setF({ ...f, unit: e.target.value })} /></Field>
        <Field label="Opening stock"><input className="input" type="number" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} /></Field>
        <Field label="Min stock"><input className="input" type="number" value={f.minStock} onChange={(e) => setF({ ...f, minStock: e.target.value })} /></Field>
        <Field label="Cost / unit"><input className="input" type="number" value={f.costPerUnit} onChange={(e) => setF({ ...f, costPerUnit: e.target.value })} /></Field>
        <Field label="Supplier" className="col-span-2">
          <select className="input" value={f.supplierId} onChange={(e) => setF({ ...f, supplierId: e.target.value })}>
            <option value="">—</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
      </div>
    </Modal>
  );
}

function NewSupplierModal({ open, onClose }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', category: '' });
  const save = async () => {
    try { await api.post('/suppliers', f); toast.success('Supplier added'); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New supplier" footer={<button className="btn-primary" onClick={save}>Add</button>}>
      <div className="grid grid-cols-2 gap-3">
        {['name', 'category', 'phone', 'email'].map((k) => (
          <Field key={k} label={k}><input className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>
        ))}
      </div>
    </Modal>
  );
}
