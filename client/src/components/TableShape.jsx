// Architectural pastel restaurant table shapes with chairs, QR code on tabletop,
// live order status, and guest service-call indicators.
import { QRCodeSVG } from 'qrcode.react';
import { Clock, Crown } from 'lucide-react';
import { TABLE_STATUS, money, minsSince, tableQrUrl } from '../lib/utils';
import { StatusBadge } from './ui';
import { RequestIcon } from './Icons';

export function inferTableShape(t) {
  if (t.shape) return t.shape;
  if (t.zone === 'VIP') return 'vip';
  if (t.seats <= 2) return 'round';
  if (t.seats >= 6) return 'rect';
  return 'square';
}

const CHAIR_TONE = {
  free: 'bg-mint-200 border-mint-300',
  occupied: 'bg-lav-200 border-lav-300',
  reserved: 'bg-butter-200 border-butter-300',
  cleaning: 'bg-sky2-200 border-sky2-300',
};

const TOP_TONE = {
  free: 'bg-gradient-to-br from-white via-mint-50 to-mint-100/80 border-mint-300',
  occupied: 'bg-gradient-to-br from-white via-lav-50 to-lav-100/90 border-lav-400',
  reserved: 'bg-gradient-to-br from-white via-butter-50 to-butter-100/90 border-butter-300',
  cleaning: 'bg-gradient-to-br from-white via-sky2-50 to-sky2-100/90 border-sky2-300',
};

function Chair({ className = '', status }) {
  return <span className={`block rounded-full border-2 shadow-sm transition-colors ${CHAIR_TONE[status] || CHAIR_TONE.free} ${className}`} />;
}

export function TableFigure({ table: t, settings, activeOrders = [], total = 0, requests = [], onClick, compact = false }) {
  const shape = inferTableShape(t);
  const st = TABLE_STATUS[t.status] || TABLE_STATUS.free;
  const topCls = TOP_TONE[t.status] || TOP_TONE.free;
  const qr = tableQrUrl(t, settings);

  const isRound = shape === 'round' || shape === 'vip';
  const isRect = shape === 'rect';
  const topChairs = isRect ? Math.max(2, Math.floor((t.seats - 2) / 2)) : shape === 'square' ? 1 : 0;
  const sideChairs = shape === 'round' ? 1 : shape === 'square' ? 1 : isRect ? 1 : 0;

  const vipCount = Math.min(8, Math.max(4, t.seats || 4));
  const radialChairs = shape === 'vip'
    ? Array.from({ length: vipCount }, (_, i) => {
        const angle = (i / vipCount) * Math.PI * 2 - Math.PI / 2;
        return {
          left: `${50 + Math.cos(angle) * 51}%`,
          top: `${50 + Math.sin(angle) * 51}%`,
        };
      })
    : [];

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="group relative flex flex-col items-center justify-center p-2 rounded-3xl hover:bg-white/80 transition min-w-0"
      >
        <div className="relative flex items-center justify-center p-3">
          {!isRound && (
            <>
              <div className="absolute top-0.5 inset-x-4 flex justify-evenly">
                {Array.from({ length: topChairs }).map((_, i) => <Chair key={i} status={t.status} className="h-2.5 w-6" />)}
              </div>
              <div className="absolute bottom-0.5 inset-x-4 flex justify-evenly">
                {Array.from({ length: topChairs }).map((_, i) => <Chair key={i} status={t.status} className="h-2.5 w-6" />)}
              </div>
            </>
          )}
          {(shape === 'round' || shape === 'square' || isRect) && (
            <>
              <Chair status={t.status} className="absolute left-0.5 top-1/2 -translate-y-1/2 w-2.5 h-6" />
              <Chair status={t.status} className="absolute right-0.5 top-1/2 -translate-y-1/2 w-2.5 h-6" />
            </>
          )}
          {shape === 'vip' && radialChairs.map((pos, i) => (
            <span
              key={i}
              style={{ left: pos.left, top: pos.top }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 ${CHAIR_TONE[t.status]}`}
            />
          ))}

          <div
            className={`relative border-2 shadow-soft flex ${isRect ? 'flex-row gap-2.5 px-3' : 'flex-col gap-1 p-2'} items-center justify-center text-center transition group-hover:scale-105 ${topCls} ${
              isRound ? 'h-32 w-32 rounded-full' : isRect ? 'h-24 w-44 rounded-3xl' : 'h-32 w-32 rounded-3xl'
            }`}
          >
            {requests.length > 0 && (
              <span className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-bubble-400 text-white grid place-items-center animate-pulsering">
                <RequestIcon type={requests[0].type} size={12} />
              </span>
            )}
            <div className="bg-[#FFFCF7] p-1 rounded-lg border border-[#002909]/15 shadow-sm shrink-0">
              <QRCodeSVG value={qr} size={isRect ? 44 : 46} level="M" fgColor="#002909" />
            </div>
            <div className={isRect ? 'text-left' : 'text-center'}>
              <span className="font-display text-base font-extrabold leading-none block">T{t.number}</span>
              <span className="text-[10px] font-bold text-ink-mute block mt-0.5">{t.seats} seats</span>
              {activeOrders.length > 0 && (
                <span className="mt-0.5 chip !py-0 !px-1.5 !text-[9px] bg-ink text-white">{activeOrders.length} active</span>
              )}
            </div>
          </div>
        </div>
        <span className={`chip !py-0.5 !text-[10px] ${st.badge}`}>{st.label}</span>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`group relative flex flex-col items-center justify-between p-4 rounded-4xl bg-white/65 hover:bg-white/95 border border-white shadow-soft hover:shadow-lg transition text-left ${
        isRect ? 'sm:col-span-2 lg:col-span-2' : ''
      }`}
    >
      <div className="w-full flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-1.5">
          <span className={`chip ${st.badge}`}>
            <span className={`h-2 w-2 rounded-full ${st.dot}`} /> {st.label}
          </span>
          {shape === 'vip' && <span className="chip bg-butter-200 text-amber-900"><Crown size={11} /> VIP</span>}
        </div>
        <span className="text-[11px] font-bold text-ink-mute inline-flex items-center gap-1">
          {t.zone} · {t.seats} seats {t.sessionStartedAt && <><Clock size={11} /> {minsSince(t.sessionStartedAt)}m</>}
        </span>
      </div>

      <div className="relative my-2 flex items-center justify-center p-5 w-full">
        {!isRound && (
          <>
            <div className="absolute top-1 left-12 right-12 flex justify-evenly pointer-events-none">
              {Array.from({ length: topChairs }).map((_, i) => <Chair key={i} status={t.status} className="h-3.5 w-11" />)}
            </div>
            <div className="absolute bottom-1 left-12 right-12 flex justify-evenly pointer-events-none">
              {Array.from({ length: topChairs }).map((_, i) => <Chair key={i} status={t.status} className="h-3.5 w-11" />)}
            </div>
          </>
        )}
        {sideChairs > 0 && (
          <>
            <Chair status={t.status} className="absolute left-1.5 top-1/2 -translate-y-1/2 w-3.5 h-11 pointer-events-none" />
            <Chair status={t.status} className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3.5 h-11 pointer-events-none" />
          </>
        )}
        {shape === 'vip' && radialChairs.map((pos, i) => (
          <span
            key={i}
            style={{ left: pos.left, top: pos.top }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 h-5 w-5 rounded-full border-2 shadow-sm pointer-events-none ${CHAIR_TONE[t.status]}`}
          />
        ))}

        <div
          className={`relative border-2 shadow-soft flex flex-col items-center justify-center p-4 transition duration-200 group-hover:scale-[1.02] ${topCls} ${
            shape === 'round'
              ? 'h-48 w-48 rounded-full'
              : shape === 'vip'
                ? 'h-52 w-52 rounded-full ring-4 ring-butter-200/70'
                : isRect
                  ? 'h-44 w-full max-w-[340px] rounded-[2rem]'
                  : 'h-48 w-48 rounded-[2rem]'
          }`}
        >
          {requests.length > 0 && (
            <span className="absolute -top-3 -right-2 chip bg-bubble-400 text-white shadow-md animate-pulsering">
              <RequestIcon type={requests[0].type} size={12} /> {requests[0].label}
            </span>
          )}

          <div className={`flex ${isRect ? 'flex-row items-center gap-5' : 'flex-col items-center gap-1.5'}`}>
            <div className="bg-[#FFFCF7] p-1.5 rounded-2xl shadow-sm border border-[#002909]/15">
              <QRCodeSVG value={qr} size={isRect ? 76 : 64} level="M" fgColor="#002909" />
            </div>
            <div className={isRect ? 'text-left' : 'text-center'}>
              <p className="font-display text-2xl font-extrabold leading-none">Table {t.number}</p>
              <p className="text-[11px] font-bold text-ink-mute mt-0.5">
                {total > 0 ? money(total, settings?.currency) : 'Scan QR to order'}
              </p>
              {activeOrders.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1 justify-center">
                  {activeOrders.slice(0, 2).map((o) => (
                    <span key={o.id} className="chip !py-0.5 !text-[10px] bg-white/90 text-ink">
                      #{o.code} ({o.items.reduce((a, x) => a + x.qty, 0)})
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="w-full space-y-1 min-h-[28px]">
        {activeOrders.slice(0, 2).map((o) => (
          <div key={o.id} className="flex items-center justify-between bg-white rounded-xl px-2.5 py-1 text-xs border border-lav-50">
            <span className="font-bold truncate">#{o.code} · {o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}</span>
            <StatusBadge status={o.status} />
          </div>
        ))}
        {!activeOrders.length && (
          <p className="text-center text-[11px] font-semibold text-ink-mute">Tap table for orders, bill & QR options</p>
        )}
      </div>
    </button>
  );
}
