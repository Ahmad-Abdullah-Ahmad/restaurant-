import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Volume2, VolumeX, ArrowLeft, LogOut, Clock, CheckCircle2, Flame, Ban, ChefHat, CheckSquare, Square, FileText, RotateCcw } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useLive, useTick } from '../lib/live';
import { KITCHEN_ACTIVE, STATUS, TYPE, mmss, timeAgo } from '../lib/utils';
import { Modal, Segmented, Empty } from '../components/ui';
import { TypeIcon, CategoryIcon, YdcWordmark } from '../components/Icons';

const DELAY_REASONS = [
  'Kitchen rush — cooking fresh',
  'Fresh batch on the grill',
  'Oven at full capacity right now',
  'Special prep taking a few extra minutes',
];

export default function Kitchen() {
  useTick(1000);
  const live = useLive();
  const { user, logout, can } = useAuth();
  const nav = useNavigate();
  const [filter, setFilter] = useState('active');
  const [delayOrder, setDelayOrder] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const orders = useMemo(() => {
    const all = (live.orders || []).filter((o) => KITCHEN_ACTIVE.includes(o.status));
    const filtered = filter === 'active'
      ? all.filter((o) => o.status !== 'ready')
      : filter === 'ready'
        ? all.filter((o) => o.status === 'ready')
        : all;
    return filtered.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [live.orders, filter]);

  const counts = useMemo(() => {
    const all = (live.orders || []).filter((o) => KITCHEN_ACTIVE.includes(o.status));
    return {
      newCount: all.filter((o) => ['pending', 'accepted'].includes(o.status)).length,
      cooking: all.filter((o) => o.status === 'preparing').length,
      ready: all.filter((o) => o.status === 'ready').length,
    };
  }, [live.orders]);

  const setStatus = async (o, status, msg) => {
    try {
      await api.patch(`/orders/${o.id}/status`, { status });
      toast.success(msg);
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggleItem = async (o, item) => {
    try {
      await api.patch(`/orders/${o.id}/items/${item.id}`, { done: !item.done });
    } catch (e) {
      toast.error(e.message);
    }
  };

  const toggleMenuAvail = async (m) => {
    try {
      await api.patch(`/menu/${m.id}`, { available: !m.available });
      toast.success(`${m.name} marked ${m.available ? 'SOLD OUT' : 'available'}`);
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col">
      <header className="tribal-header px-4 md:px-6 py-3 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-3">
          {can('dashboard:view') && (
            <button className="btn-sm rounded-lg p-2 bg-[#EDE6D3]/15 border border-[#EDE6D3]/25 text-[#EDE6D3] hover:bg-[#EDE6D3]/25" onClick={() => nav('/admin')} title="Back to Dashboard">
              <ArrowLeft size={16} />
            </button>
          )}
          <YdcWordmark height={34} />
          <div className="pl-3 border-l border-[#EDE6D3]/20">
            <h1 className="font-display text-xl md:text-2xl font-medium text-[#EDE6D3] leading-none">
              Kitchen Display
            </h1>
            <p className="text-xs font-semibold text-[#EDE6D3]/75 mt-1">
              {counts.newCount} queued · {counts.cooking} cooking · {counts.ready} ready
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'active', label: <><Flame size={13} /> Active ({counts.newCount + counts.cooking})</> },
              { value: 'ready', label: <><CheckCircle2 size={13} /> Ready ({counts.ready})</> },
              { value: 'all', label: 'All' },
            ]}
          />
          <button className="btn-ghost btn-sm" onClick={() => setMenuOpen(true)}>
            <Ban size={14} /> 86 / Stock
          </button>
          <button className="btn-ghost btn-sm !p-2" onClick={() => setMuted(!muted)} title={muted ? 'Unmute' : 'Mute'}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <span className={`chip ${live.connected ? 'bg-mint-100 text-emerald-700' : 'bg-red-50 text-red-500'}`}>
            <span className={`h-2 w-2 rounded-full ${live.connected ? 'bg-mint-400' : 'bg-red-400'}`} />
            {live.connected ? 'Live' : 'Offline'}
          </span>
          <button className="btn-ghost btn-sm" onClick={() => { logout(); nav('/login'); }}>
            <LogOut size={14} /> {user?.name?.split(' ')[0]}
          </button>
        </div>
      </header>

      <div className="p-4 md:p-6 flex-1">

      {orders.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {orders.map((o) => {
            const etaMs = new Date(o.eta).getTime() - Date.now();
            const late = etaMs < 0 && o.status !== 'ready';
            const isNew = ['pending', 'accepted'].includes(o.status);
            const isCooking = o.status === 'preparing';
            const isReady = o.status === 'ready';
            const allChecked = o.items.every((i) => i.done);

            const borderTone = late
              ? 'border-peach-400 ring-2 ring-peach-200'
              : isNew
                ? 'border-bubble-300 ring-2 ring-bubble-100'
                : isCooking
                  ? 'border-butter-300'
                  : 'border-mint-300';

            return (
              <div key={o.id} className={`card-solid border-2 ${borderTone} flex flex-col overflow-hidden animate-pop`}>
                <div className={`px-4 py-3 flex items-center justify-between ${late ? 'bg-peach-100' : isNew ? 'bg-bubble-50' : isCooking ? 'bg-butter-50' : 'bg-mint-50'}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-2xl font-extrabold">#{o.code}</span>
                      <span className={`chip ${TYPE[o.type]?.cls}`}>
                        <TypeIcon type={o.type} size={12} /> {o.tableName || TYPE[o.type]?.label}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-ink-soft mt-0.5">
                      {o.customer?.name} · {timeAgo(o.createdAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`chip ${late ? 'bg-peach-400 text-white animate-pulsering' : 'bg-white text-ink'}`}>
                      <Clock size={12} /> {isReady ? 'DONE' : mmss(etaMs)}
                    </span>
                    <p className="text-[10px] font-bold text-ink-mute mt-1">{STATUS[o.status]?.label}</p>
                  </div>
                </div>

                {o.delay && (
                  <div className="bg-peach-200/80 px-4 py-2 text-xs font-extrabold text-orange-900 flex items-center gap-1.5">
                    <Clock size={13} /> Delayed +{o.delay.minutes}m: {o.delay.reason}
                  </div>
                )}

                <div className="p-4 flex-1 space-y-2">
                  {o.items.map((item) => {
                    const img = item.image || (live.menu || []).find((m) => m.id === item.menuId)?.image;
                    return (
                      <button
                        key={item.id}
                        onClick={() => toggleItem(o, item)}
                        className={`w-full text-left rounded-xl px-3 py-2 border transition flex items-center gap-2.5 ${
                          item.done
                            ? 'bg-mint-50 border-mint-200 line-through opacity-70'
                            : 'bg-lav-50/70 border-lav-100 hover:bg-lav-100/70'
                        }`}
                      >
                        {img && <img src={img} alt={item.name} className="h-10 w-10 rounded-lg object-contain bg-[#FFFCF7] border border-[#002909]/15 shrink-0 p-0.5" />}
                        <span className="h-7 w-7 rounded-lg bg-white font-display font-bold text-sm grid place-items-center shrink-0 shadow-sm">
                          {item.qty}x
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm leading-snug">{item.name}</p>
                          {item.notes && <p className="text-xs font-bold text-orange-700 mt-0.5 flex items-center gap-1"><FileText size={11} /> {item.notes}</p>}
                        </div>
                        {item.done ? <CheckSquare size={18} className="text-emerald-600 shrink-0" /> : <Square size={18} className="text-ink-mute shrink-0" />}
                      </button>
                    );
                  })}
                  {o.notes && (
                    <div className="bg-butter-100/70 rounded-2xl px-3 py-2 text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <FileText size={13} className="shrink-0" /> Order note: {o.notes}
                    </div>
                  )}
                </div>

                <div className="p-3 bg-white border-t border-lav-100 flex flex-wrap gap-2">
                  {isNew && (
                    <button className="btn-primary flex-1" onClick={() => setStatus(o, 'preparing', `Started cooking #${o.code}`)}>
                      <Flame size={16} /> Start Cooking
                    </button>
                  )}
                  {isCooking && (
                    <button
                      className={`btn flex-1 ${allChecked ? 'btn-mint shadow-[0_3px_0_0_#18b377]' : 'btn-mint'}`}
                      onClick={() => setStatus(o, 'ready', `Order #${o.code} ready — guest & staff notified`)}
                    >
                      <CheckCircle2 size={16} /> Mark Ready
                    </button>
                  )}
                  {isReady && (
                    <button className="btn-ghost flex-1" onClick={() => setStatus(o, 'preparing', `Moved #${o.code} back to cooking`)}>
                      <RotateCcw size={15} /> Recall to Cooking
                    </button>
                  )}
                  {!isReady && (
                    <button className="btn-peach" onClick={() => setDelayOrder(o)} title="Alert guest & dashboard of delay">
                      <Clock size={16} /> Delay
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card p-12 mt-6">
          <Empty icon={ChefHat} title="All caught up, Chef" sub="New QR, POS, and delivery orders will appear here instantly." />
        </div>
      )}

      <DelayModal order={delayOrder} onClose={() => setDelayOrder(null)} />

      <Modal open={menuOpen} onClose={() => setMenuOpen(false)} title="86 Items (Sold Out Toggle)" wide>
        <p className="text-sm text-ink-soft mb-4">Tap an item to immediately disable or restore it on QR menus & POS.</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(live.menu || []).map((m) => (
            <button
              key={m.id}
              onClick={() => toggleMenuAvail(m)}
              className={`rounded-2xl p-3 text-left border-2 transition ${
                m.available ? 'bg-mint-50 border-mint-200' : 'bg-red-50 border-red-200 opacity-75'
              }`}
            >
              <div className="flex justify-between items-center gap-2">
                {m.image ? (
                  <img src={m.image} alt={m.name} className="h-12 w-12 rounded-xl object-contain bg-[#FFFCF7] border border-[#002909]/15 p-0.5 shrink-0" />
                ) : (
                  <div className="h-10 w-10 rounded-xl bg-white text-lav-600 grid place-items-center shrink-0">
                    <CategoryIcon categoryId={m.categoryId} size={18} />
                  </div>
                )}
                <span className={`chip ${m.available ? 'bg-mint-200 text-emerald-800' : 'bg-red-100 text-red-600'}`}>
                  {m.available ? 'In stock' : 'Sold out'}
                </span>
              </div>
              <p className="font-bold text-sm mt-2">{m.name}</p>
            </button>
          ))}
        </div>
      </Modal>
      </div>
    </div>
  );
}

function DelayModal({ order, onClose }) {
  const [minutes, setMinutes] = useState(10);
  const [reason, setReason] = useState(DELAY_REASONS[0]);
  const [busy, setBusy] = useState(false);

  if (!order) return null;

  const submit = async () => {
    setBusy(true);
    try {
      await api.post(`/orders/${order.id}/delay`, { minutes, reason });
      toast.success(`Delay (+${minutes}m) pushed to Guest Ticket & Dashboard`);
      onClose();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Notify delay · Order #${order.code}`}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-peach" disabled={busy} onClick={submit}>
            {busy ? 'Sending...' : `Send +${minutes}m Delay Alert`}
          </button>
        </>
      }
    >
      <p className="text-sm text-ink-soft mb-4">
        This will immediately show on the customer's live ticket ({order.tableName || order.customer?.name}) and alert the manager dashboard.
      </p>
      <p className="label">Extra time needed</p>
      <div className="grid grid-cols-4 gap-2 mb-4">
        {[5, 10, 15, 20].map((m) => (
          <button key={m} onClick={() => setMinutes(m)} className={`btn ${minutes === m ? 'bg-ink text-white' : 'btn-ghost'}`}>
            +{m} min
          </button>
        ))}
      </div>
      <p className="label">Reason shown to guest</p>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {DELAY_REASONS.map((r) => (
          <button
            key={r}
            onClick={() => setReason(r)}
            className={`chip cursor-pointer transition ${reason === r ? 'bg-ink text-white' : 'bg-lav-100 text-lav-600'}`}
          >
            {r}
          </button>
        ))}
      </div>
      <input className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Or type a custom message..." />
    </Modal>
  );
}
