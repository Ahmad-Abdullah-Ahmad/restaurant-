import { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Users, BadgeCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLive } from '../../lib/live';
import { ROLE_META } from '../../lib/utils';
import { PageHeader, Modal, Field } from '../../components/ui';
import { RoleIcon } from '../../components/Icons';

const ACCESS = {
  admin: 'Everything incl. staff, roles & settings',
  manager: 'Dashboard, tables, POS, kitchen, delivery, menu, ERP, finance, payroll, CRM',
  waiter: 'Tables & QR, service calls, POS, orders',
  kitchen: 'Kitchen display, delay alerts, mark sold-out',
  rider: 'Rider app: assigned deliveries & live GPS',
};

export default function Staff() {
  const live = useLive();
  const { can, user: me } = useAuth();
  const [edit, setEdit] = useState(null);
  const users = live.users || [];
  const save = async (u, patch) => {
    try { await api.patch(`/users/${u.id}`, patch); live.refresh(); toast.success('Updated'); } catch (e) { toast.error(e.message); }
  };
  return (
    <div>
      <PageHeader title="Staff & Riders" icon={Users} sub="Role-based access — every team member sees only their workspace.">
        {can('staff:manage') && <button className="btn-primary" onClick={() => setEdit({ name: '', username: '', password: '', role: 'waiter', phone: '', vehicle: '' })}><Plus size={16} /> Staff</button>}
      </PageHeader>
      <div className="grid md:grid-cols-5 gap-3 mb-6">
        {Object.entries(ACCESS).map(([r, d]) => (
          <div key={r} className="card p-4">
            <span className={`chip ${ROLE_META[r].cls}`}><RoleIcon role={r} size={12} /> {ROLE_META[r].label}</span>
            <p className="text-xs text-ink-soft mt-2 font-medium">{d}</p>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map((u) => (
          <div key={u.id} className={`card p-5 ${!u.active && 'opacity-50'}`}>
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-lav-100 text-lav-600 grid place-items-center">
                <RoleIcon role={u.role} size={24} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold truncate">{u.name} {u.id === me.id && <span className="text-xs text-ink-mute">(you)</span>}</p>
                <p className="text-xs text-ink-mute font-bold truncate">@{u.username} · {u.phone}</p>
              </div>
              <span className={`chip ${ROLE_META[u.role]?.cls}`}>{ROLE_META[u.role]?.label}</span>
            </div>
            {u.role === 'rider' && (
              <p className="text-xs mt-3 font-bold text-ink-soft inline-flex items-center gap-1.5">
                <BadgeCheck size={14} className="text-sky-600" /> {u.riderCode} · {u.vehicle} · {u.riderStatus}
              </p>
            )}
            {can('staff:manage') && (
              <div className="flex flex-wrap gap-2 mt-4">
                <select className="input !w-auto !py-1.5 !text-xs" value={u.role} onChange={(e) => save(u, { role: e.target.value })} disabled={u.id === me.id}>
                  {Object.keys(ROLE_META).map((r) => <option key={r} value={r}>{ROLE_META[r].label}</option>)}
                </select>
                <button className="btn-ghost btn-sm" onClick={() => { const p = window.prompt(`New password for ${u.name}`); if (p) save(u, { password: p }); }}>Reset password</button>
                {u.id !== me.id && <button className={`btn-sm btn ${u.active ? 'btn-pink' : 'btn-mint'}`} onClick={() => save(u, { active: !u.active })}>{u.active ? 'Disable' : 'Enable'}</button>}
              </div>
            )}
          </div>
        ))}
      </div>
      <NewStaff data={edit} onClose={() => setEdit(null)} onSaved={() => live.refresh()} />
    </div>
  );
}

function NewStaff({ data, onClose, onSaved }) {
  const [f, setF] = useState(null);
  if (data && !f) setF(data);
  if (!data && f) setF(null);
  if (!data || !f) return null;
  const save = async () => {
    try { await api.post('/users', f); toast.success('Staff member created'); onSaved(); onClose(); } catch (e) { toast.error(e.message); }
  };
  return (
    <Modal open onClose={onClose} title="Add staff member" footer={<button className="btn-primary" onClick={save}>Create</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Full name" className="col-span-2"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Username"><input className="input" value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} /></Field>
        <Field label="Password"><input className="input" type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></Field>
        <Field label="Role">
          <select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
            {Object.keys(ROLE_META).map((r) => <option key={r} value={r}>{ROLE_META[r].label}</option>)}
          </select>
        </Field>
        <Field label="Phone"><input className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        {f.role === 'rider' && <Field label="Vehicle (model · plate)" className="col-span-2"><input className="input" value={f.vehicle} onChange={(e) => setF({ ...f, vehicle: e.target.value })} /></Field>}
      </div>
    </Modal>
  );
}
