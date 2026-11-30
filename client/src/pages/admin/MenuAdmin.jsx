import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Upload, X, UtensilsCrossed, Clock, Layers } from 'lucide-react';
import { api } from '../../lib/api';
import { useLive } from '../../lib/live';
import { money } from '../../lib/utils';
import { PageHeader, Segmented, Modal, Field } from '../../components/ui';
import { CategoryIcon } from '../../components/Icons';

const blank = { name: '', price: '', categoryId: '', emoji: '', image: '', prepTime: 10, description: '', tags: [], recipe: [], available: true };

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

export default function MenuAdmin() {
  const live = useLive();
  const [cat, setCat] = useState('all');
  const [edit, setEdit] = useState(null);
  const [catModal, setCatModal] = useState(false);
  const cur = live.settings?.currency;
  const items = (live.menu || []).filter((m) => cat === 'all' || m.categoryId === cat);

  const toggle = async (m) => {
    try { await api.patch(`/menu/${m.id}`, { available: !m.available }); toast.success(`${m.name} ${m.available ? 'marked sold out' : 'back on menu'}`); } catch (e) { toast.error(e.message); }
  };
  const remove = async (m) => {
    if (!window.confirm(`Delete ${m.name}?`)) return;
    try { await api.del(`/menu/${m.id}`); } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <PageHeader title="Menu" icon={UtensilsCrossed} sub="Items, food photography, prices, prep times & recipes (auto stock deduction).">
        <button className="btn-ghost" onClick={() => setCatModal(true)}><Plus size={16} /> Category</button>
        <button className="btn-primary" onClick={() => setEdit({ ...blank, categoryId: live.categories?.[0]?.id })}><Plus size={16} /> Item</button>
      </PageHeader>
      <div className="mb-5">
        <Segmented
          value={cat}
          onChange={setCat}
          options={[
            { value: 'all', label: 'All' },
            ...(live.categories || []).map((c) => ({ value: c.id, label: <><CategoryIcon categoryId={c.id} size={13} /> {c.name}</> })),
          ]}
        />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
        {items.map((m) => (
          <div key={m.id} className={`card p-5 ${!m.available && 'opacity-60'}`}>
            <div className="flex justify-between items-start gap-2">
              {m.image ? (
                <div className="h-24 w-24 rounded-xl bg-[#F7F3EA] border border-[#002909]/15 p-1 flex items-center justify-center shrink-0">
                  <img src={m.image} alt={m.name} className="h-full w-full object-contain rounded-lg" />
                </div>
              ) : (
                <div className="h-20 w-20 rounded-xl bg-lav-50 text-lav-600 grid place-items-center shrink-0">
                  <CategoryIcon categoryId={m.categoryId} size={28} />
                </div>
              )}
              <div className="flex gap-1">
                <button className="btn-ghost btn-sm !p-2" onClick={() => setEdit(m)}><Pencil size={14} /></button>
                <button className="btn-ghost btn-sm !p-2" onClick={() => remove(m)}><Trash2 size={14} /></button>
              </div>
            </div>
            <p className="font-extrabold text-lg mt-3">{m.name}</p>
            <p className="text-sm text-ink-soft line-clamp-2 min-h-[40px]">{m.description}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {m.tags?.map((t) => <span key={t} className="chip bg-lav-100 text-lav-600">{t}</span>)}
              <span className="chip bg-gray-100 text-gray-600"><Clock size={11} /> {m.prepTime}m</span>
              <span className="chip bg-gray-100 text-gray-600"><Layers size={11} /> {m.recipe?.length || 0} ingr.</span>
            </div>
            <div className="flex justify-between items-center mt-4">
              <span className="font-display text-xl font-extrabold">{money(m.price, cur)}</span>
              <button onClick={() => toggle(m)} className={`btn-sm btn ${m.available ? 'btn-mint' : 'btn-pink'}`}>{m.available ? 'Available' : 'Sold out'}</button>
            </div>
          </div>
        ))}
      </div>
      <ItemModal item={edit} onClose={() => setEdit(null)} />
      <CategoryModal open={catModal} onClose={() => setCatModal(false)} />
    </div>
  );
}

function ItemModal({ item, onClose }) {
  const live = useLive();
  const [f, setF] = useState(null);
  const [lastId, setLastId] = useState(null);
  if (item && (item.id || 'new') !== lastId) { setF({ ...item, tags: item.tags || [], recipe: item.recipe || [] }); setLastId(item.id || 'new'); }
  if (!item && lastId) setLastId(null);
  if (!item || !f) return null;
  const inv = live.inventory || [];
  const save = async () => {
    try {
      const body = { ...f, price: +f.price, prepTime: +f.prepTime, recipe: f.recipe.filter((r) => r.inventoryId && +r.qty > 0).map((r) => ({ inventoryId: r.inventoryId, qty: +r.qty })) };
      if (item.id) await api.patch(`/menu/${item.id}`, body); else await api.post('/menu', body);
      toast.success('Menu item saved');
      onClose();
    } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open onClose={onClose} title={item.id ? `Edit ${item.name}` : 'New menu item'} wide footer={<button className="btn-primary" onClick={save}>Save item</button>}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Field label="Name" className="col-span-2 md:col-span-4"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Price"><input className="input" type="number" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} /></Field>
        <Field label="Prep (min)"><input className="input" type="number" value={f.prepTime} onChange={(e) => setF({ ...f, prepTime: e.target.value })} /></Field>
        <Field label="Category" className="col-span-2">
          <select className="input" value={f.categoryId} onChange={(e) => setF({ ...f, categoryId: e.target.value })}>
            {(live.categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Description" className="col-span-2 md:col-span-4"><textarea className="input" rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <div className="col-span-2 md:col-span-4">
          <span className="label">Food photo (shows live on QR menu, POS & Online)</span>
          <div className="flex flex-wrap items-center gap-3 bg-lav-50/70 border border-lav-100 rounded-2xl p-3">
            {f.image ? (
              <div className="relative">
                <img src={f.image} alt={f.name || 'Preview'} className="h-20 w-20 rounded-2xl object-cover border border-white shadow-sm" />
                <button
                  type="button"
                  onClick={() => setF({ ...f, image: '' })}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-ink text-white grid place-items-center"
                  title="Remove photo"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-white border border-dashed border-lav-200 text-lav-500 grid place-items-center">
                <CategoryIcon categoryId={f.categoryId} size={28} />
              </div>
            )}
            <div className="flex-1 min-w-[200px] space-y-2">
              <label className="btn-lav btn-sm cursor-pointer inline-flex">
                <Upload size={14} /> Upload food image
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
                      toast.success('Photo ready — click Save item to publish live');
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
                placeholder="Or paste an image URL (https://...)"
              />
            </div>
          </div>
        </div>
        <Field label="Tags (comma separated)" className="col-span-2 md:col-span-4">
          <input className="input" value={f.tags.join(', ')} onChange={(e) => setF({ ...f, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })} placeholder="bestseller, spicy, veg" />
        </Field>
      </div>
      <div className="mt-4">
        <div className="flex justify-between items-center">
          <p className="label">Recipe (deducted from inventory per item)</p>
          <button className="btn-ghost btn-sm" onClick={() => setF({ ...f, recipe: [...f.recipe, { inventoryId: inv[0]?.id, qty: 1 }] })}><Plus size={12} /> Ingredient</button>
        </div>
        {f.recipe.map((r, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <select className="input" value={r.inventoryId} onChange={(e) => setF({ ...f, recipe: f.recipe.map((x, j) => (j === i ? { ...x, inventoryId: e.target.value } : x)) })}>
              {inv.map((it) => <option key={it.id} value={it.id}>{it.name} ({it.unit})</option>)}
            </select>
            <input className="input !w-28" type="number" step="0.01" value={r.qty} onChange={(e) => setF({ ...f, recipe: f.recipe.map((x, j) => (j === i ? { ...x, qty: e.target.value } : x)) })} />
            <button className="btn-ghost btn-sm" onClick={() => setF({ ...f, recipe: f.recipe.filter((_, j) => j !== i) })}><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function CategoryModal({ open, onClose }) {
  const [f, setF] = useState({ name: '' });
  const save = async () => {
    try { await api.post('/categories', f); toast.success('Category added'); setF({ name: '' }); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open={open} onClose={onClose} title="New category" footer={<button className="btn-primary" onClick={save}>Add</button>}>
      <Field label="Category name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Appetizers" /></Field>
    </Modal>
  );
}
