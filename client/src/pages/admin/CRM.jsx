import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Star, HeartHandshake, Users, Banknote, Map as MapIcon, ExternalLink, Award, UtensilsCrossed, ConciergeBell, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive } from '../../lib/live';
import { money, timeAgo } from '../../lib/utils';
import { PageHeader, Segmented, Stat, Modal, Field, Empty } from '../../components/ui';

function Stars({ n = 0 }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={15} className={i <= n ? 'fill-butter-400 text-butter-400' : 'text-gray-200'} />
      ))}
    </span>
  );
}

export default function CRM() {
  const live = useLive();
  const cur = live.settings?.currency;
  const [tab, setTab] = useState('customers');
  const [customers, setCustomers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState(null);

  const load = () => {
    api.get('/customers').then(setCustomers).catch(() => {});
    api.get('/feedback').then(setFeedback).catch(() => {});
  };
  useEffect(() => {
    load();
    const s = live.socket?.current;
    const h = () => load();
    s?.on('feedback:new', h);
    s?.on('customer:update', h);
    return () => { s?.off('feedback:new', h); s?.off('customer:update', h); };
  }, [live.socket?.current]);

  const avg = feedback.length ? (feedback.reduce((s, f) => s + f.rating, 0) / feedback.length).toFixed(1) : '–';
  const promoters = feedback.filter((f) => f.rating >= 4).length;
  const list = customers.filter((c) => `${c.name} ${c.phone} ${c.tags?.join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const tier = (c) => (c.totalSpent > 25000 ? { l: 'Diamond', c: 'bg-lav-100 text-lav-600' } : c.totalSpent > 10000 ? { l: 'Gold', c: 'bg-butter-100 text-amber-700' } : { l: 'Member', c: 'bg-mint-100 text-emerald-700' });

  return (
    <div>
      <PageHeader title="CRM & Reviews" icon={HeartHandshake} sub="Loyalty profiles, guest insights, and Google Maps review routing.">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'customers', label: <><Users size={13} /> Customers</> },
            { value: 'feedback', label: <><Star size={13} /> Feedback</> },
          ]}
        />
        {tab === 'customers' && <button className="btn-primary" onClick={() => setEdit({ name: '', phone: '', email: '', tags: [], notes: '' })}><Plus size={16} /> Customer</button>}
        {tab === 'feedback' && <a className="btn-ghost" href={live.settings?.googleReviewUrlResolved} target="_blank" rel="noreferrer">Google reviews <ExternalLink size={14} /></a>}
      </PageHeader>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Stat label="Customers" value={customers.length} icon={Users} tone="lav" />
        <Stat label="Lifetime value" value={money(customers.reduce((s, c) => s + c.totalSpent, 0), cur)} icon={Banknote} tone="mint" />
        <Stat label="Avg rating" value={`${avg} / 5`} sub={`${feedback.length} reviews`} icon={Star} tone="butter" />
        <Stat label="Sent to Google" value={promoters} sub="4+ star guests redirected" icon={MapIcon} tone="pink" />
      </div>

      {tab === 'customers' ? (
        <div className="card overflow-x-auto">
          <div className="p-4"><input className="input !w-72" placeholder="Search name, phone, tag..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-ink-mute"><tr>{['Customer', 'Tier', 'Visits', 'Spent', 'Points', 'Last visit', 'Tags', ''].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id} className="border-t border-lav-50">
                  <td className="px-4 py-3"><p className="font-bold">{c.name}</p><p className="text-xs text-ink-mute">{c.phone}</p></td>
                  <td className="px-4 py-3"><span className={`chip ${tier(c).c}`}><Award size={11} /> {tier(c).l}</span></td>
                  <td className="px-4 py-3">{c.visits}</td>
                  <td className="px-4 py-3 font-bold">{money(c.totalSpent, cur)}</td>
                  <td className="px-4 py-3">{c.points}</td>
                  <td className="px-4 py-3">{timeAgo(c.lastVisit)}</td>
                  <td className="px-4 py-3">{c.tags?.map((t) => <span key={t} className="chip bg-bubble-100 text-bubble-500 mr-1">{t}</span>)}</td>
                  <td className="px-4 py-3"><button className="btn-ghost btn-sm" onClick={() => setEdit(c)}>Edit</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty />}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {feedback.map((f) => (
            <div key={f.id} className={`card p-5 ${f.rating <= 2 ? 'ring-2 ring-peach-200' : ''}`}>
              <div className="flex justify-between items-center">
                <Stars n={f.rating} />
                {f.redirectedToGoogle ? <span className="chip bg-mint-100 text-emerald-700">Google Maps</span> : <span className="chip bg-peach-100 text-orange-700">Private</span>}
              </div>
              <p className="mt-3 font-medium">"{f.comment || 'No comment'}"</p>
              <div className="flex gap-3 mt-3 text-xs font-bold text-ink-soft">
                {f.food && <span className="inline-flex items-center gap-1"><UtensilsCrossed size={12} /> {f.food}</span>}
                {f.service && <span className="inline-flex items-center gap-1"><ConciergeBell size={12} /> {f.service}</span>}
                {f.ambience && <span className="inline-flex items-center gap-1"><Sparkles size={12} /> {f.ambience}</span>}
              </div>
              <p className="text-xs text-ink-mute mt-3">{f.name} {f.tableName && `· ${f.tableName}`} · {timeAgo(f.createdAt)} {f.phone && `· ${f.phone}`}</p>
            </div>
          ))}
          {!feedback.length && <Empty icon={Star} title="No feedback yet" />}
        </div>
      )}
      <CustomerModal c={edit} onClose={() => { setEdit(null); load(); }} />
    </div>
  );
}

function CustomerModal({ c, onClose }) {
  const [f, setF] = useState(null);
  const [key, setKey] = useState(null);
  if (c && (c.id || 'new') !== key) { setF({ ...c }); setKey(c.id || 'new'); }
  if (!c && key) setKey(null);
  if (!c || !f) return null;
  const save = async () => {
    try {
      if (c.id) await api.patch(`/customers/${c.id}`, f); else await api.post('/customers', f);
      toast.success('Saved');
      onClose();
    } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open onClose={onClose} title={c.id ? c.name : 'New customer'} footer={<button className="btn-primary" onClick={save}>Save</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Email" className="col-span-2"><input className="input" value={f.email || ''} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Tags" className="col-span-2"><input className="input" value={(f.tags || []).join(', ')} onChange={(e) => setF({ ...f, tags: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
        <Field label="Notes" className="col-span-2"><textarea className="input" rows={2} value={f.notes || ''} onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}
