import { useRef } from 'react';
import { Clock, Lock, Minus, Plus, Tag, Sparkles } from 'lucide-react';
import { money, countdownText } from '../lib/utils';

export default function DealsSlider({ deals = [], cur = 'Rs', cart = [], onAddDeal, onModCart, compact = false }) {
  const trackRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const count = deals.length;
  if (!count) return null;

  const onMouseDown = (e) => {
    if (count <= 1 || e.target.closest('button')) return;
    const el = trackRef.current;
    if (!el) return;
    drag.current = { active: true, startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft, moved: false };
    el.style.scrollSnapType = 'none';
    el.style.scrollBehavior = 'auto';
  };

  const onMouseMove = (e) => {
    if (!drag.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - drag.current.startX;
    if (Math.abs(walk) > 4) drag.current.moved = true;
    el.scrollLeft = drag.current.scrollLeft - walk;
  };

  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    const el = trackRef.current;
    if (el) {
      el.style.scrollSnapType = 'x mandatory';
      el.style.scrollBehavior = 'smooth';
    }
  };

  const onWheel = (e) => {
    if (count <= 1) return;
    const el = trackRef.current;
    if (!el) return;
    // Allow vertical mouse wheel to glide horizontally across deals when not already scrolling horizontally
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      const canRight = e.deltaY > 0 && el.scrollLeft < maxScroll - 2;
      const canLeft = e.deltaY < 0 && el.scrollLeft > 2;
      if (canRight || canLeft) {
        e.preventDefault();
        el.scrollBy({ left: e.deltaY * 1.4, behavior: 'auto' });
      }
    }
  };

  return (
    <section className="space-y-2.5">
      {/* Header without leading icon or navigation buttons */}
      <div className="flex items-center gap-2.5">
        <h2 className={`ydc-heading leading-none ${compact ? 'text-xl' : 'text-2xl'}`}>
          Featured Deals
        </h2>
        <span className="chip !py-0.5 bg-lav-100 text-lav-600">
          {count} {count === 1 ? 'deal' : 'deals'}
        </span>
      </div>

      {/* Native smooth scroll + touch swipe + mouse drag sliding track */}
      <div
        ref={trackRef}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={endDrag}
        onMouseLeave={endDrag}
        onWheel={onWheel}
        className={`flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-smooth pb-1 select-none ${
          count > 1 ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {deals.map((d) => {
          const isLive = d.st.status === 'live';
          const inCart = cart.find((x) => x.key === `d:${d.id}`);
          const savings = d.originalPrice > d.dealPrice
            ? Math.round(((d.originalPrice - d.dealPrice) / d.originalPrice) * 100)
            : 0;

          return (
            <div
              key={d.id}
              className={`shrink-0 snap-start ${
                count > 1
                  ? compact
                    ? 'w-[88%] sm:w-[82%]'
                    : 'w-[88%] sm:w-[80%] lg:w-[72%]'
                  : 'w-full'
              }`}
            >
              <div
                className={`card h-full ${compact ? 'p-4' : 'p-5 md:p-6'} border-2 ${
                  isLive
                    ? 'border-lav-200 bg-gradient-to-br from-white via-lav-50/55 to-mint-50/40'
                    : 'border-butter-200 bg-gradient-to-br from-white via-butter-50/45 to-peach-50/40'
                }`}
              >
                <div className={`flex ${compact ? 'items-start gap-3.5' : 'flex-col sm:flex-row sm:items-center gap-4 md:gap-5'}`}>
                  {d.image ? (
                    <div className={`${compact ? 'h-20 w-20' : 'h-24 w-24 md:h-28 md:w-28'} rounded-2xl bg-[#f5f7fc] border border-[#374a84]/15 p-1 flex items-center justify-center shrink-0 shadow-soft`}>
                      <img
                        src={d.image}
                        alt={d.title}
                        draggable={false}
                        className="h-full w-full object-contain rounded-xl"
                      />
                    </div>
                  ) : (
                    <div
                      className={`${compact ? 'h-16 w-16' : 'h-20 w-20 md:h-24 md:w-24'} rounded-2xl grid place-items-center shrink-0 shadow-sm ${
                        isLive
                          ? 'bg-lav-100 text-lav-600'
                          : 'bg-butter-100 text-amber-800'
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
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {(d.items || []).map((i, idx2) => (
                        <span key={`${i.menuId}-${idx2}`} className="inline-flex items-center gap-1.5 bg-white/90 border border-[#374a84]/10 rounded-lg px-2 py-1 text-xs font-semibold text-[#28396b]">
                          {i.image && <img src={i.image} alt={i.name} draggable={false} className="h-5 w-5 rounded object-contain bg-[#f5f7fc]" />}
                          {i.qty}x {i.name}
                        </span>
                      ))}
                    </div>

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
    </section>
  );
}
