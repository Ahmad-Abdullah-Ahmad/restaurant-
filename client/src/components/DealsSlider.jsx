import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, Lock, Minus, Plus, Tag, Sparkles } from 'lucide-react';
import { money, countdownText } from '../lib/utils';

export default function DealsSlider({ deals = [], cur = 'Rs', cart = [], onAddDeal, onModCart, compact = false }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const count = deals.length;
  const safeIdx = count > 0 ? idx % count : 0;

  useEffect(() => {
    if (idx >= count && count > 0) setIdx(0);
  }, [count, idx]);

  useEffect(() => {
    if (count <= 1 || paused) return;
    const t = setInterval(() => {
      setIdx((prev) => (prev + 1) % count);
    }, 5000);
    return () => clearInterval(t);
  }, [count, paused]);

  if (!count) return null;

  const prev = () => setIdx((i) => (i - 1 + count) % count);
  const next = () => setIdx((i) => (i + 1) % count);

  const onTouchStart = (e) => {
    setPaused(true);
    touchX.current = e.touches?.[0]?.clientX ?? null;
  };
  const onTouchEnd = (e) => {
    const start = touchX.current;
    const end = e.changedTouches?.[0]?.clientX ?? null;
    if (start !== null && end !== null && Math.abs(start - end) > 40) {
      if (start - end > 0) next();
      else prev();
    }
    touchX.current = null;
    setPaused(false);
  };

  return (
    <section
      className="space-y-2.5"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Top header bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-7 w-7 rounded-xl bg-gradient-to-br from-lav-500 to-bubble-400 text-white grid place-items-center shadow-sm">
            <Tag size={14} />
          </span>
          <h2 className={`font-display font-extrabold leading-none ${compact ? 'text-lg' : 'text-xl'}`}>
            Featured Deals
          </h2>
          <span className="chip !py-0.5 bg-lav-100 text-lav-600">{count} {count === 1 ? 'deal' : 'deals'}</span>
        </div>

        {count > 1 && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold text-ink-mute tabular-nums mr-1">
              {safeIdx + 1} / {count}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous deal"
              className="h-8 w-8 rounded-xl bg-white border border-lav-100 text-ink hover:bg-lav-50 grid place-items-center shadow-sm transition active:scale-95"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next deal"
              className="h-8 w-8 rounded-xl bg-white border border-lav-100 text-ink hover:bg-lav-50 grid place-items-center shadow-sm transition active:scale-95"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Sliding viewport */}
      <div
        className="relative overflow-hidden rounded-3xl"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${safeIdx * 100}%)` }}
        >
          {deals.map((d) => {
            const isLive = d.st.status === 'live';
            const inCart = cart.find((x) => x.key === `d:${d.id}`);
            const savings = d.originalPrice > d.dealPrice
              ? Math.round(((d.originalPrice - d.dealPrice) / d.originalPrice) * 100)
              : 0;

            return (
              <div key={d.id} className="w-full shrink-0">
                <div
                  className={`card ${compact ? 'p-4' : 'p-5 md:p-6'} border-2 ${
                    isLive
                      ? 'border-lav-200 bg-gradient-to-br from-white via-lav-50/55 to-mint-50/50'
                      : 'border-butter-200 bg-gradient-to-br from-white via-butter-50/45 to-peach-50/40'
                  }`}
                >
                  <div className={`flex ${compact ? 'items-start gap-3.5' : 'flex-col sm:flex-row sm:items-center gap-4 md:gap-5'}`}>
                    {d.image ? (
                      <img
                        src={d.image}
                        alt={d.title}
                        className={`${compact ? 'h-20 w-20' : 'h-24 w-24 md:h-28 md:w-28'} rounded-2xl object-cover border border-white shadow-soft shrink-0`}
                      />
                    ) : (
                      <div
                        className={`${compact ? 'h-16 w-16' : 'h-20 w-20 md:h-24 md:w-24'} rounded-2xl grid place-items-center shrink-0 shadow-sm ${
                          isLive
                            ? 'bg-gradient-to-br from-lav-100 to-bubble-100 text-lav-600'
                            : 'bg-gradient-to-br from-butter-100 to-peach-100 text-amber-800'
                        }`}
                      >
                        <Tag size={compact ? 26 : 34} />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        {d.badge && (
                          <span className="chip !py-0.5 bg-lav-100 text-lav-600">
                            <Sparkles size={11} /> {d.badge}
                          </span>
                        )}
                        {savings > 0 && (
                          <span className="chip !py-0.5 bg-mint-200 text-emerald-800">
                            Save {savings}%
                          </span>
                        )}
                        {!isLive && (
                          <span className="chip !py-0.5 bg-butter-200 text-amber-900 font-mono">
                            <Clock size={11} /> Starts in {countdownText(d.st.ms)}
                          </span>
                        )}
                        {isLive && d.st.ms > 0 && (
                          <span className="chip !py-0.5 bg-peach-100 text-orange-800 font-mono">
                            <Clock size={11} /> Ends in {countdownText(d.st.ms)}
                          </span>
                        )}
                        {isLive && !d.st.ms && (
                          <span className="chip !py-0.5 bg-mint-100 text-emerald-700">
                            Live Now
                          </span>
                        )}
                      </div>

                      <h3 className={`font-display font-extrabold leading-tight ${compact ? 'text-lg' : 'text-xl md:text-2xl'}`}>
                        {d.title}
                      </h3>
                      {d.description && (
                        <p className="text-xs sm:text-sm text-ink-soft mt-0.5 line-clamp-2">{d.description}</p>
                      )}
                      <p className="text-xs font-bold text-ink-mute mt-1.5">
                        {(d.items || []).map((i) => `${i.qty}x ${i.name}`).join(' · ')}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5 border-t border-lav-100/80">
                        <div className="flex items-baseline gap-2">
                          <span className={`font-display font-extrabold text-lav-600 ${compact ? 'text-xl' : 'text-2xl'}`}>
                            {money(d.dealPrice, cur)}
                          </span>
                          {d.originalPrice > d.dealPrice && (
                            <span className="text-xs sm:text-sm font-bold text-ink-mute line-through">
                              {money(d.originalPrice, cur)}
                            </span>
                          )}
                        </div>

                        {!isLive ? (
                          <span className="btn-ghost btn-sm !opacity-80 cursor-not-allowed">
                            <Lock size={13} /> Coming Soon
                          </span>
                        ) : inCart && onModCart ? (
                          <div className="flex items-center gap-2 bg-ink text-white rounded-xl px-2.5 py-1.5">
                            <button type="button" onClick={() => onModCart(inCart.key, -1)} aria-label="Decrease quantity">
                              <Minus size={14} />
                            </button>
                            <span className="text-xs font-extrabold w-4 text-center">{inCart.qty}</span>
                            <button type="button" onClick={() => onModCart(inCart.key, 1)} aria-label="Increase quantity">
                              <Plus size={14} />
                            </button>
                          </div>
                        ) : (
                          <button type="button" onClick={() => onAddDeal(d)} className="btn-primary btn-sm">
                            <Plus size={14} /> Add Deal
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom sliding pill strip & dots when multiple deals exist */}
      {count > 1 && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {deals.map((d, i) => {
              const active = i === safeIdx;
              const isLive = d.st.status === 'live';
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`shrink-0 px-3 py-1 rounded-full text-xs font-extrabold transition flex items-center gap-1.5 border ${
                    active
                      ? 'bg-ink text-white border-ink shadow-sm'
                      : 'bg-white/90 text-ink-soft border-lav-100 hover:bg-lav-50'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isLive ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  <span className="max-w-[140px] truncate">{d.title}</span>
                </button>
              );
            })}
          </div>
          <div className="hidden sm:flex items-center gap-1 shrink-0">
            {deals.map((d, i) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Go to deal ${i + 1}`}
                className={`h-2 rounded-full transition-all ${
                  i === safeIdx ? 'w-6 bg-lav-500' : 'w-2 bg-lav-200 hover:bg-lav-300'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
