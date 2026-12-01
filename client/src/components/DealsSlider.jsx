import { useRef } from 'react';
import { Clock, Lock, Minus, Plus, Tag, Percent } from 'lucide-react';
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
    <section className="space-y-3">
      {/* Header matching 'Available deals' in screenshot (no leading icon, no arrow buttons) */}
      <div className="flex items-center gap-2.5">
        <h2 className={`ydc-heading leading-none ${compact ? 'text-lg' : 'text-xl'}`}>
          Available deals
        </h2>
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
        {deals.map((d, idx) => {
          const isLive = d.st.status === 'live';
          const inCart = cart.find((x) => x.key === `d:${d.id}`);
          const savings = d.originalPrice > d.dealPrice
            ? Math.round(((d.originalPrice - d.dealPrice) / d.originalPrice) * 100)
            : 0;
          const isDarkCard = idx === 0;

          return (
            <div
              key={d.id}
              className={`shrink-0 snap-start ${
                count > 1
                  ? compact
                    ? 'w-[86%] sm:w-[78%]'
                    : 'w-[85%] sm:w-[48%] lg:w-[38%]'
                  : 'w-full'
              }`}
            >
              <div
                className={`rounded-2xl h-full ${compact ? 'p-4' : 'p-4 md:p-5'} border transition ${
                  isDarkCard
                    ? 'bg-[#2E3333] border-[#2E3333] text-white'
                    : idx % 2 === 1
                    ? 'bg-[#F7F7F8] border-[#E5E7EB] text-[#202125]'
                    : 'bg-[#FDF2F7] border-[#F8C6DD] text-[#202125]'
                }`}
              >
                <div className="flex items-start gap-3.5 h-full">
                  {d.image ? (
                    <img
                      src={d.image}
                      alt={d.title}
                      draggable={false}
                      className="h-16 w-16 rounded-xl object-cover shrink-0 border border-black/10"
                    />
                  ) : (
                    <div className={`h-14 w-14 rounded-xl grid place-items-center shrink-0 ${isDarkCard ? 'bg-white/10 text-white' : 'bg-white text-[#D70F64]'}`}>
                      <Tag size={22} />
                    </div>
                  )}

                  <div className="flex-1 min-w-0 flex flex-col h-full">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      {d.badge && (
                        <span className={`chip !py-0.5 !px-2 !rounded-md ${
                          isDarkCard ? 'bg-[#D70F64] text-white' : 'bg-[#5C1D78] text-white'
                        }`}>
                          <Percent size={10} /> {d.badge}
                        </span>
                      )}
                      {savings > 0 && (
                        <span className={`chip !py-0.5 ${isDarkCard ? 'bg-white/15 text-white' : 'bg-white text-[#D70F64]'}`}>
                          {savings}% off
                        </span>
                      )}
                      {!isLive && (
                        <span className="chip !py-0.5 bg-amber-100 text-amber-900 font-mono">
                          <Clock size={10} /> {countdownText(d.st.ms)}
                        </span>
                      )}
                    </div>

                    <h3 className={`font-display font-bold leading-snug text-base ${isDarkCard ? 'text-white' : 'text-[#202125]'}`}>
                      {d.title}
                    </h3>
                    {d.description && (
                      <p className={`text-xs mt-0.5 line-clamp-2 ${isDarkCard ? 'text-gray-300' : 'text-ink-mute'}`}>{d.description}</p>
                    )}

                    <div className="flex items-center justify-between gap-2 mt-auto pt-3">
                      <div className="flex items-baseline gap-1.5">
                        <span className={`font-display font-extrabold text-base ${isDarkCard ? 'text-white' : 'text-[#D70F64]'}`}>
                          {money(d.dealPrice, cur)}
                        </span>
                        {d.originalPrice > d.dealPrice && (
                          <span className={`text-xs line-through ${isDarkCard ? 'text-gray-400' : 'text-ink-mute'}`}>
                            {money(d.originalPrice, cur)}
                          </span>
                        )}
                      </div>

                      {!isLive ? (
                        <span className="chip bg-gray-200 text-gray-600 cursor-not-allowed">
                          <Lock size={11} /> Soon
                        </span>
                      ) : inCart && onModCart ? (
                        <div className="flex items-center gap-2 bg-[#D70F64] text-white rounded-full px-2.5 py-1">
                          <button type="button" onClick={() => onModCart(inCart.key, -1)} aria-label="Decrease quantity">
                            <Minus size={13} />
                          </button>
                          <span className="text-xs font-extrabold w-4 text-center">{inCart.qty}</span>
                          <button type="button" onClick={() => onModCart(inCart.key, 1)} aria-label="Increase quantity">
                            <Plus size={13} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAddDeal(d)}
                          className={`btn-sm btn !rounded-full ${
                            isDarkCard ? 'bg-white text-[#202125] hover:bg-gray-100' : 'bg-[#D70F64] text-white hover:bg-[#B80C55]'
                          }`}
                        >
                          <Plus size={13} /> Add Deal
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
