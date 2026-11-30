import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Tag, Clock, Calendar, Power, Upload, X, CheckCircle2, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive, useTick } from '../../lib/live';
import { money, dealState, countdownText } from '../../lib/utils';
import { PageHeader, Stat, Modal, Field, Segmented, Empty } from '../../components/ui';

function toLocalInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const max = 800;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const blankDeal = (menu) => ({
  title: '',
  description: '',
  badge: 'Combo Deal',
  items: menu?.[0] ? [{ menuId: menu[0].id, qty: 1 }] : [],
  dealPrice: '',
  image: '',
  active: true,
  scheduleEnabled: false,
  startAt: '',
  endAt: '',
});

export default function Deals() {
  useTick(1000);
  const live = useLive();
  const cur = live.settings?.currency || 'Rs';
  const deals = live.deals || [];
  const menu = live.menu || [];
  const [filter, setFilter] = useState('all');
  const [edit, setEdit] = useState(null);

  const enriched = deals.map((d) => ({ ...d, st: dealState(d) }));
  const filtered = enriched.filter((d) => filter === 'all' || d.st.status === filter);
  const liveCount = enriched.filter((d) => d.st.status === 'live').length;
  const upcomingCount = enriched.filter((d) => d.st.status === 'upcoming').length;
  const offCount = enriched.filter((d) => ['off', 'ended'].includes(d.st.status)).length;

  const toggleActive = async (d) => {
    try {
      await api.patch(`/deals/${d.id}`, { active: !d.active });
      toast.success(`${d.title} turned ${d.active ? 'OFF' : 'ON'}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const remove = async (d) => {
    if (!window.confirm(`Delete deal "${d.title}"?`)) return;
    try {
      await api.del(`/deals/${d.id}`);
      toast.success('Deal deleted');
    } catch (e) {
      toast.error(e.message);
    }
  };

  const badgeTone = {
    live: 'bg-mint-100 text-emerald-700',
    upcoming: 'bg-lav-100 text-lav-600',
    ended: 'bg-gray-100 text-gray-600',
    off: 'bg-red-50 text-red-500',
  };

  return (
    <div>
      <PageHeader title="Deals & Promotions" icon={Tag} sub="Create combo deals, schedule automatic start/end times, and display live countdowns to guests.">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: `All (${deals.length})` },
            { value: 'live', label: `Live (${liveCount})` },
            { value: 'upcoming', label: `Scheduled (${upcomingCount})` },
            { value: 'off', label: `Off (${offCount})` },
          ]}
        />
        <button className="btn-primary" onClick={() => setEdit(blankDeal(menu))}>
          <Plus size={16} /> New Deal
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Stat label="Total deals" value={deals.length} icon={Tag} tone="lav" />
        <Stat label="Live now" value={liveCount} sub="Shown first on guest menu" icon={CheckCircle2} tone="mint" />
        <Stat label="Scheduled" value={upcomingCount} sub="Showing live countdown" icon={Clock} tone="butter" />
        <Stat label="Inactive / Ended" value={offCount} icon={Power} tone="peach" />
      </div>

      {filtered.length ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((d) => {
            const savings = d.originalPrice > d.dealPrice ? Math.round(((d.originalPrice - d.dealPrice) / d.originalPrice) * 100) : 0;
            return (
              <div key={d.id} className={`card p-5 flex flex-col justify-between gap-4 ${!d.active && 'opacity-65'}`}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {d.image ? (
                        <div className="h-20 w-20 rounded-2xl bg-[#F7F3EA] border border-[#002909]/15 p-1 flex items-center justify-center shrink-0">
                          <img src={d.image} alt={d.title} className="h-full w-full object-contain rounded-xl" />
                        </div>
                      ) : (
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-lav-100 to-bubble-100 text-lav-600 grid place-items-center shrink-0">
                          <Tag size={24} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span className={`chip !py-0.5 ${badgeTone[d.st.status]}`}>{d.st.label}</span>
                          {d.badge && <span className="chip !py-0.5 bg-butter-100 text-amber-800">{d.badge}</span>}
                          {savings > 0 && <span className="chip !py-0.5 bg-mint-200 text-emerald-800">Save {savings}%</span>}
                        </div>
                        <h3 className="font-extrabold text-lg leading-tight truncate">{d.title}</h3>
                      </div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button className="btn-ghost btn-sm !p-2" onClick={() => setEdit(d)} title="Edit deal"><Pencil size={14} /></button>
                      <button className="btn-ghost btn-sm !p-2 text-red-500" onClick={() => remove(d)} title="Delete deal"><Trash2 size={14} /></button>
                    </div>
                  </div>

                  {d.description && <p className="text-sm text-ink-soft">{d.description}</p>}

                  <div className="bg-lav-50/70 rounded-2xl p-3 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-ink-mute">Included items</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(d.items || []).map((i, k) => (
                        <span key={`${i.menuId}-${k}`} className="inline-flex items-center gap-1.5 bg-[#FFFCF7] border border-[#002909]/15 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft">
                          {i.image && <img src={i.image} alt={i.name} className="h-5 w-5 rounded object-contain" />}
                          {i.qty}x {i.name}
                        </span>
                      ))}
                    </div>
                  </div>

                  {d.scheduleEnabled ? (
                    <div className={`rounded-2xl px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 ${
                      d.st.status === 'upcoming' ? 'bg-lav-100 text-lav-600' : d.st.status === 'live' ? 'bg-mint-50 text-emerald-800' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar size={13} />
                        {d.st.status === 'upcoming' && `Starts in ${countdownText(d.st.ms)}`}
                        {d.st.status === 'live' && (d.st.ms ? `Ends in ${countdownText(d.st.ms)}` : 'Live now')}
                        {d.st.status === 'ended' && 'Schedule ended'}
                        {d.st.status === 'off' && 'Manually switched off'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-75">Scheduled</span>
                    </div>
                  ) : (
                    <div className="rounded-2xl px-3 py-2 text-xs font-bold bg-mint-50/70 text-emerald-800 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 size={13} />
                        {d.active ? 'Always live (no schedule)' : 'Off (no schedule)'}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider opacity-75">Manual</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-lav-100">
                  <div>
                    {d.originalPrice > d.dealPrice && (
                      <span className="text-xs font-bold text-ink-mute line-through mr-2">{money(d.originalPrice, cur)}</span>
                    )}
                    <span className="font-display text-2xl font-extrabold text-lav-600">{money(d.dealPrice, cur)}</span>
                  </div>
                  <button onClick={() => toggleActive(d)} className={`btn-sm btn ${d.active ? 'btn-mint' : 'btn-pink'}`}>
                    <Power size={13} /> {d.active ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-10">
          <Empty icon={Tag} title="No deals in this view" sub="Create a deal to feature it at the top of the customer menu." />
        </div>
      )}

      <DealModal deal={edit} menu={menu} cur={cur} onClose={() => setEdit(null)} />
    </div>
  );
}

function DealModal({ deal, menu, cur, onClose }) {
  const [f, setF] = useState(null);
  const [lastKey, setLastKey] = useState(null);

  if (deal && (deal.id || 'new') !== lastKey) {
    setF({
      ...deal,
      items: (deal.items || []).map((i) => ({ menuId: i.menuId, qty: i.qty || 1 })),
      startAt: toLocalInput(deal.startAt),
      endAt: toLocalInput(deal.endAt),
    });
    setLastKey(deal.id || 'new');
  }
  if (!deal && lastKey) setLastKey(null);
  if (!deal || !f) return null;

  const originalTotal = f.items.reduce((sum, r) => {
    const mi = menu.find((m) => m.id === r.menuId);
    return sum + (mi ? mi.price * (+r.qty || 1) : 0);
  }, 0);

  const save = async () => {
    try {
      const payload = {
        ...f,
        dealPrice: +f.dealPrice,
        startAt: f.scheduleEnabled && f.startAt ? new Date(f.startAt).toISOString() : null,
        endAt: f.scheduleEnabled && f.endAt ? new Date(f.endAt).toISOString() : null,
      };
      if (deal.id) await api.patch(`/deals/${deal.id}`, payload);
      else await api.post('/deals', payload);
      toast.success(deal.id ? 'Deal updated' : 'Deal created');
      onClose();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Modal open onClose={onClose} title={deal.id ? `Edit ${deal.title}` : 'Create New Deal'} wide footer={<button className="btn-primary" onClick={save}>Save Deal</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Deal title" className="col-span-2 sm:col-span-1">
          <input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Smash Burger & Boba Combo" />
        </Field>
        <Field label="Badge label" className="col-span-2 sm:col-span-1">
          <input className="input" value={f.badge} onChange={(e) => setF({ ...f, badge: e.target.value })} placeholder="Combo Deal, Happy Hour, Flash Deal" />
        </Field>
        <Field label="Description" className="col-span-2">
          <textarea className="input" rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="Short description shown on guest menu" />
        </Field>

        {/* Bundle items */}
        <div className="col-span-2">
          <div className="flex justify-between items-center mb-1.5">
            <span className="label !mb-0">Included menu items (regular value: {money(originalTotal, cur)})</span>
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => setF({ ...f, items: [...f.items, { menuId: menu[0]?.id || '', qty: 1 }] })}
            >
              <Plus size={12} /> Add item
            </button>
          </div>
          <div className="space-y-2">
            {f.items.map((r, idx) => (
              <div key={idx} className="flex gap-2">
                <select
                  className="input flex-1"
                  value={r.menuId}
                  onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === idx ? { ...x, menuId: e.target.value } : x)) })}
                >
                  {menu.map((m) => <option key={m.id} value={m.id}>{m.name} ({money(m.price, cur)})</option>)}
                </select>
                <input
                  className="input !w-24"
                  type="number"
                  min="1"
                  value={r.qty}
                  onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === idx ? { ...x, qty: +e.target.value } : x)) })}
                />
                <button
                  type="button"
                  className="btn-ghost btn-sm"
                  onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== idx) })}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <Field label={`Deal price (${cur})`}>
          <input className="input" type="number" min="1" value={f.dealPrice} onChange={(e) => setF({ ...f, dealPrice: e.target.value })} placeholder="e.g. 1890" />
        </Field>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
            <input type="checkbox" checked={f.active} onChange={(e) => setF({ ...f, active: e.target.checked })} className="h-4 w-4 accent-lav-500" />
            Deal enabled (ON)
          </label>
        </div>

        {/* Optional Scheduling section */}
        <div className="col-span-2 bg-lav-50/80 border border-lav-100 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2.5 text-sm font-extrabold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!!f.scheduleEnabled}
                onChange={(e) => setF({ ...f, scheduleEnabled: e.target.checked })}
                className="h-4 w-4 accent-lav-500 rounded cursor-pointer"
              />
              <Clock size={15} className="text-lav-600" />
              <span>Schedule deal ON / OFF time</span>
              <span className="chip !py-0.5 bg-white text-ink-soft border border-lav-200">Optional</span>
            </label>
            <button
              type="button"
              onClick={() => setF({ ...f, scheduleEnabled: !f.scheduleEnabled })}
              className={`btn-sm btn ${f.scheduleEnabled ? 'btn-primary' : 'btn-ghost'}`}
            >
              {f.scheduleEnabled ? 'Scheduled: ON' : 'No Schedule'}
            </button>
          </div>
          {!f.scheduleEnabled && (
            <p className="text-xs text-ink-soft">
              Leave unchecked to show this deal immediately in the customer top deals slider until you turn it OFF manually.
            </p>
          )}
          {f.scheduleEnabled && (
            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <Field label="Turns ON at (Start date & time)">
                <input className="input" type="datetime-local" value={f.startAt} onChange={(e) => setF({ ...f, startAt: e.target.value })} />
              </Field>
              <Field label="Turns OFF at (End date & time)">
                <input className="input" type="datetime-local" value={f.endAt} onChange={(e) => setF({ ...f, endAt: e.target.value })} />
              </Field>
            </div>
          )}
        </div>

        {/* Photo upload */}
        <div className="col-span-2">
          <span className="label">Deal image (optional)</span>
          <div className="flex flex-wrap items-center gap-3 bg-white border border-lav-100 rounded-2xl p-3">
            {f.image ? (
              <div className="relative">
                <img src={f.image} alt="Deal preview" className="h-16 w-16 rounded-2xl object-cover border border-lav-100" />
                <button type="button" onClick={() => setF({ ...f, image: '' })} className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-ink text-white grid place-items-center">
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-lav-50 text-lav-600 grid place-items-center"><Sparkles size={22} /></div>
            )}
            <div className="flex-1 min-w-[180px] space-y-1.5">
              <label className="btn-lav btn-sm cursor-pointer inline-flex">
                <Upload size={14} /> Upload deal image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const img = await compressImage(file);
                      setF((prev) => ({ ...prev, image: img }));
                      toast.success('Image ready');
                    } catch (err) {
                      toast.error(err.message);
                    }
                  }}
                />
              </label>
              <input
                className="input !py-1.5 !text-xs"
                value={f.image?.startsWith('data:') ? '' : (f.image || '')}
                onChange={(e) => setF({ ...f, image: e.target.value })}
                placeholder="Or paste image URL (https://...)"
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
