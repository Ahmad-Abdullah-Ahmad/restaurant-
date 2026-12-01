import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Banknote, CheckCircle2, Printer, Sparkles, Pencil, Trash2, Briefcase, Clock, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useLive } from '../../lib/live';
import { money, ROLE_META } from '../../lib/utils';
import { PageHeader, Stat, Modal, Field, Empty } from '../../components/ui';
import { RoleIcon } from '../../components/Icons';

export default function Payroll() {
  const live = useLive();
  const { can } = useAuth();
  const cur = live.settings?.currency || 'Rs';
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [data, setData] = useState({ staff: [], records: [] });
  const [editSlip, setEditSlip] = useState(null);
  const [paySlip, setPaySlip] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    api.get(`/payroll?month=${encodeURIComponent(month)}`).then(setData).catch((e) => toast.error(e.message));
  };
  useEffect(load, [month, live.financeRev]);

  const generateAll = async () => {
    setBusy(true);
    try {
      const res = await api.post('/payroll/generate', { month });
      toast.success(res.created ? `Generated ${res.created} payslip${res.created > 1 ? 's' : ''} for ${month}` : `All active staff already have slips for ${month}`);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const updateBaseSalary = async (u) => {
    const val = window.prompt(`Monthly base salary for ${u.name} (${cur}):`, String(u.baseSalary || 0));
    if (val === null) return;
    const num = Number(val);
    if (Number.isNaN(num) || num < 0) return toast.error('Enter a valid amount');
    try {
      await api.patch(`/payroll/salary/${u.id}`, { baseSalary: num });
      toast.success(`Updated base salary for ${u.name}`);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const removeSlip = async (rec) => {
    if (!window.confirm('Delete this payroll entry?')) return;
    try {
      await api.del(`/payroll/${rec.id}`);
      toast.success('Removed');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const printPayslip = (rec, staff) => {
    const s = live.settings || {};
    const w = window.open('', '_blank', 'width=520,height=680');
    w.document.write(`<html><head><title>Payslip · ${staff?.name || ''}</title><style>
      body{font-family:system-ui,-apple-system,sans-serif;padding:28px;color:#1d1b2e}
      .box{border:2px solid #ece6ff;border-radius:20px;padding:24px}
      h1{margin:0;font-size:24px} .mute{color:#6b6785;font-size:13px}
      table{width:100%;border-collapse:collapse;margin-top:18px;font-size:14px}
      td{padding:8px 0;border-bottom:1px solid #f2eeff} td:last-child{text-align:right;font-weight:700}
      .tot{font-size:18px;font-weight:800;border-top:2px solid #1d1b2e;border-bottom:none;padding-top:12px}
      .badge{display:inline-block;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:${rec.status === 'paid' ? '#d6f8e8;color:#065f46' : '#fff3c4;color:#92400e'}}
    </style></head><body><div class="box">
      <div style="display:flex;justify-content:space-between;align-items:start">
        <div><h1>${s.restaurantName || 'Three Coffee Roasters'}</h1><div class="mute">${s.address || ''}</div></div>
        <span class="badge">${rec.status.toUpperCase()}</span>
      </div>
      <hr style="border:none;border-top:1px solid #ece6ff;margin:16px 0"/>
      <div><b>Employee:</b> ${staff?.name || 'Staff'} (${staff?.role || ''})</div>
      <div class="mute">Pay Period: ${rec.month} · Method: ${(rec.paymentMethod || 'bank').toUpperCase()}</div>
      ${rec.paidAt ? `<div class="mute">Paid on: ${new Date(rec.paidAt).toLocaleString()} by ${rec.paidBy || ''}</div>` : ''}
      <table>
        <tr><td>Base Salary</td><td>${money(rec.baseSalary, cur)}</td></tr>
        <tr><td>Bonus / Incentives</td><td>+ ${money(rec.bonus, cur)}</td></tr>
        <tr><td>Overtime / Allowances</td><td>+ ${money(rec.overtime, cur)}</td></tr>
        <tr><td>Deductions</td><td>- ${money(rec.deductions, cur)}</td></tr>
        <tr><td class="tot">Net Payable</td><td class="tot">${money(rec.netPay, cur)}</td></tr>
      </table>
      ${rec.notes ? `<p class="mute" style="margin-top:14px">Note: ${rec.notes}</p>` : ''}
    </div><script>setTimeout(()=>window.print(),250)<\/script></body></html>`);
    w.document.close();
  };

  const staffById = Object.fromEntries((data.staff || []).map((u) => [u.id, u]));
  const totalNet = data.records.reduce((s, r) => s + r.netPay, 0);
  const totalPaid = data.records.filter((r) => r.status === 'paid').reduce((s, r) => s + r.netPay, 0);
  const totalPending = data.records.filter((r) => r.status !== 'paid').reduce((s, r) => s + r.netPay, 0);

  return (
    <div>
      <PageHeader title="Payroll" icon={Banknote} sub="Monthly staff salaries, bonuses, overtime, payslips & expense sync.">
        <input type="month" className="input !w-auto font-bold" value={month} onChange={(e) => setMonth(e.target.value)} />
        {can('finance:manage') && (
          <button className="btn-primary" disabled={busy} onClick={generateAll}>
            <Sparkles size={16} /> Generate {month} Payroll
          </button>
        )}
      </PageHeader>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <Stat label="Monthly payroll" value={money(totalNet, cur)} sub={`${data.records.length} payslips`} icon={Briefcase} tone="lav" />
        <Stat label="Paid out" value={money(totalPaid, cur)} sub={`${data.records.filter((r) => r.status === 'paid').length} paid`} icon={CheckCircle2} tone="mint" />
        <Stat label="Pending payout" value={money(totalPending, cur)} sub={`${data.records.filter((r) => r.status !== 'paid').length} awaiting`} icon={Clock} tone="peach" />
        <Stat label="Active team" value={data.staff.filter((u) => u.active !== false).length} sub="Configured salaries" icon={Users} tone="butter" />
      </div>

      <div className="card overflow-x-auto mb-5">
        <div className="px-5 py-4 border-b border-lav-50 flex items-center justify-between">
          <h3 className="font-extrabold text-lg">Payslips · {month}</h3>
          <span className="text-xs font-bold text-ink-mute">Marking paid auto-logs to Finance → Salaries</span>
        </div>
        {data.records.length ? (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-ink-mute">
              <tr>
                {['Staff', 'Base', 'Bonus', 'Overtime', 'Deductions', 'Net Pay', 'Status', ''].map((h) => (
                  <th key={h} className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.records.map((r) => {
                const u = staffById[r.userId];
                return (
                  <tr key={r.id} className="border-t border-lav-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="h-9 w-9 rounded-xl bg-lav-50 text-lav-600 grid place-items-center"><RoleIcon role={u?.role} size={16} /></span>
                        <div>
                          <p className="font-bold">{u?.name || 'Staff'}</p>
                          <span className={`chip !py-0.5 !text-[10px] ${ROLE_META[u?.role]?.cls}`}>{ROLE_META[u?.role]?.label || u?.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{money(r.baseSalary, cur)}</td>
                    <td className="px-4 py-3 text-emerald-700 font-semibold">{r.bonus ? `+${money(r.bonus, cur)}` : '—'}</td>
                    <td className="px-4 py-3 text-sky-700 font-semibold">{r.overtime ? `+${money(r.overtime, cur)}` : '—'}</td>
                    <td className="px-4 py-3 text-orange-700 font-semibold">{r.deductions ? `-${money(r.deductions, cur)}` : '—'}</td>
                    <td className="px-4 py-3 font-display font-extrabold text-base">{money(r.netPay, cur)}</td>
                    <td className="px-4 py-3">
                      {r.status === 'paid' ? (
                        <span className="chip bg-mint-100 text-emerald-700"><CheckCircle2 size={12} /> Paid · {r.paymentMethod}</span>
                      ) : (
                        <span className="chip bg-butter-100 text-amber-800"><Clock size={12} /> Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                      <button className="btn-ghost btn-sm" onClick={() => printPayslip(r, u)} title="Print payslip"><Printer size={13} /></button>
                      {can('finance:manage') && r.status !== 'paid' && (
                        <>
                          <button className="btn-ghost btn-sm" onClick={() => setEditSlip({ ...r, staffName: u?.name })} title="Adjust"><Pencil size={13} /></button>
                          <button className="btn-mint btn-sm" onClick={() => setPaySlip({ ...r, staffName: u?.name })}><CheckCircle2 size={13} /> Pay</button>
                          <button className="btn-ghost btn-sm text-red-500" onClick={() => removeSlip(r)} title="Delete"><Trash2 size={13} /></button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-6"><Empty icon={Banknote} title={`No payslips for ${month}`} sub='Click "Generate Payroll" above to create monthly slips for your active team.' /></div>
        )}
      </div>

      <div className="card p-5">
        <h3 className="font-extrabold text-lg mb-3">Team Base Salaries</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.staff.map((u) => (
            <div key={u.id} className="rounded-2xl bg-lav-50/70 border border-lav-100 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-10 w-10 rounded-xl bg-white text-lav-600 grid place-items-center shrink-0"><RoleIcon role={u.role} size={18} /></span>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{u.name}</p>
                  <p className="text-xs font-extrabold text-lav-600">{money(u.baseSalary, cur)} / mo</p>
                </div>
              </div>
              {can('finance:manage') && (
                <div className="flex gap-1">
                  <button className="btn-ghost btn-sm" onClick={() => updateBaseSalary(u)}>Salary</button>
                  <button
                    className="btn-lav btn-sm"
                    onClick={() => setEditSlip({ userId: u.id, staffName: u.name, month, baseSalary: u.baseSalary, bonus: 0, overtime: 0, deductions: 0, paymentMethod: 'bank', notes: '' })}
                  >
                    + Slip
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <SlipModal slip={editSlip} onClose={() => setEditSlip(null)} onSaved={() => { setEditSlip(null); load(); }} cur={cur} />
      <PayModal slip={paySlip} onClose={() => setPaySlip(null)} onPaid={() => { setPaySlip(null); load(); }} cur={cur} />
    </div>
  );
}

function SlipModal({ slip, onClose, onSaved, cur }) {
  const [f, setF] = useState(null);
  const [k, setK] = useState(null);
  if (slip && (slip.id || slip.userId) !== k) { setF({ ...slip }); setK(slip.id || slip.userId); }
  if (!slip && k) setK(null);
  if (!slip || !f) return null;

  const net = Math.max(0, (+f.baseSalary || 0) + (+f.bonus || 0) + (+f.overtime || 0) - (+f.deductions || 0));
  const save = async () => {
    try {
      await api.post('/payroll', f);
      toast.success('Payslip saved');
      onSaved();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Payslip · ${f.staffName || ''} (${f.month})`} footer={<button className="btn-primary" onClick={save}>Save ({money(net, cur)})</button>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Base salary"><input className="input" type="number" value={f.baseSalary} onChange={(e) => setF({ ...f, baseSalary: e.target.value })} /></Field>
        <Field label="Bonus"><input className="input" type="number" value={f.bonus} onChange={(e) => setF({ ...f, bonus: e.target.value })} /></Field>
        <Field label="Overtime / allowance"><input className="input" type="number" value={f.overtime} onChange={(e) => setF({ ...f, overtime: e.target.value })} /></Field>
        <Field label="Deductions"><input className="input" type="number" value={f.deductions} onChange={(e) => setF({ ...f, deductions: e.target.value })} /></Field>
        <Field label="Notes" className="col-span-2"><input className="input" value={f.notes || ''} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Bonus reason, shift notes..." /></Field>
      </div>
    </Modal>
  );
}

function PayModal({ slip, onClose, onPaid, cur }) {
  const [method, setMethod] = useState('bank');
  const [recordExpense, setRecordExpense] = useState(true);
  if (!slip) return null;

  const confirm = async () => {
    try {
      await api.patch(`/payroll/${slip.id}/pay`, { paymentMethod: method, recordExpense });
      toast.success(`Paid ${money(slip.netPay, cur)} to ${slip.staffName}`);
      onPaid();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Modal open onClose={onClose} title={`Confirm Payout · ${slip.staffName}`} footer={<button className="btn-mint" onClick={confirm}><Banknote size={16} /> Mark Paid · {money(slip.netPay, cur)}</button>}>
      <div className="space-y-4">
        <Field label="Payment method">
          <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="bank">Bank Transfer</option>
            <option value="cash">Cash</option>
            <option value="wallet">Mobile Wallet</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
          <input type="checkbox" checked={recordExpense} onChange={(e) => setRecordExpense(e.target.checked)} className="h-4 w-4 accent-lav-500" />
          Automatically record in Finance → Expenses (Salaries)
        </label>
      </div>
    </Modal>
  );
}
