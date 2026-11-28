import { useEffect } from 'react';
import { X, Inbox, UtensilsCrossed } from 'lucide-react';
import { STATUS, TYPE } from '../lib/utils';
import { StatusIcon, TypeIcon } from './Icons';

export function Modal({ open, onClose, title, children, wide = false, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-ink/20 backdrop-blur-sm p-0 sm:p-4" onMouseDown={onClose}>
      <div
        className={`card-solid w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92vh] flex flex-col rounded-b-none sm:rounded-3xl animate-pop`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h3 className="text-xl font-extrabold">{title}</h3>
          <button className="btn-ghost btn-sm !p-2" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="px-6 pb-6 overflow-y-auto">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-lav-100 flex justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export const StatusBadge = ({ status }) => {
  const s = STATUS[status] || { label: status, cls: 'bg-gray-100' };
  return (
    <span className={`chip ${s.cls}`}>
      <StatusIcon status={status} size={12} /> {s.label}
    </span>
  );
};

export const TypeBadge = ({ type }) => {
  const t = TYPE[type] || { label: type, cls: 'bg-gray-100' };
  return (
    <span className={`chip ${t.cls}`}>
      <TypeIcon type={type} size={12} /> {t.label}
    </span>
  );
};

export function Stat({ label, value, sub, icon: Icon, tone = 'lav' }) {
  const tones = {
    lav: 'from-lav-100 to-white',
    mint: 'from-mint-100 to-white',
    peach: 'from-peach-100 to-white',
    butter: 'from-butter-100 to-white',
    pink: 'from-bubble-100 to-white',
    sky: 'from-sky2-100 to-white',
  };
  const iconTones = {
    lav: 'text-lav-500',
    mint: 'text-mint-500',
    peach: 'text-peach-500',
    butter: 'text-amber-500',
    pink: 'text-bubble-500',
    sky: 'text-sky2-400',
  };
  return (
    <div className={`card bg-gradient-to-br ${tones[tone]} p-5 relative overflow-hidden`}>
      {Icon && (
        <div className={`absolute right-4 top-4 opacity-20 select-none ${iconTones[tone]}`}>
          <Icon size={44} strokeWidth={1.75} />
        </div>
      )}
      <p className="text-xs font-bold uppercase tracking-wider text-ink-mute">{label}</p>
      <p className="font-display text-3xl font-extrabold mt-1">{value}</p>
      {sub && <p className="text-xs text-ink-soft mt-1 font-medium">{sub}</p>}
    </div>
  );
}

export const Empty = ({ icon: Icon = Inbox, title = 'Nothing here yet', sub }) => (
  <div className="text-center py-12 text-ink-mute">
    <div className="h-14 w-14 mx-auto mb-3 rounded-2xl bg-lav-50 text-lav-500 grid place-items-center">
      <Icon size={28} />
    </div>
    <p className="font-bold text-ink-soft">{title}</p>
    {sub && <p className="text-sm mt-1">{sub}</p>}
  </div>
);

export function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex bg-white/70 border border-lav-100 rounded-2xl p-1 gap-1 overflow-x-auto no-scrollbar max-w-full">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        return (
          <button key={v} onClick={() => onChange(v)} className={`tab !py-1.5 !px-3 inline-flex items-center gap-1.5 ${value === v ? 'tab-active' : ''}`}>{l}</button>
        );
      })}
    </div>
  );
}

export const PageHeader = ({ title, sub, icon: Icon, children }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
    <div>
      <h1 className="text-3xl md:text-4xl font-extrabold flex items-center gap-3">
        {Icon && (
          <span className="h-11 w-11 rounded-2xl bg-white border border-lav-100 shadow-soft text-lav-600 grid place-items-center shrink-0">
            <Icon size={22} />
          </span>
        )}
        {title}
      </h1>
      {sub && <p className="text-ink-soft mt-1 font-medium">{sub}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
  </div>
);

export const Spinner = ({ label = 'Loading...' }) => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-ink-mute">
    <div className="h-14 w-14 rounded-2xl bg-lav-100 text-lav-600 grid place-items-center animate-pulse">
      <UtensilsCrossed size={28} />
    </div>
    <p className="font-bold">{label}</p>
  </div>
);
