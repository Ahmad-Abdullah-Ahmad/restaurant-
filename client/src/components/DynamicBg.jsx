import { useEffect, useRef } from 'react';

/**
 * Quiet-luxury warm parchment (#F7F3EA / #EDE6D3), botanical forest (#002909),
 * and roasted terracotta (#C47B4A) ambient background matching Tribal Cafe (DHA Phase 6).
 */
export default function DynamicBg() {
  const sceneRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 14;
      ty = (e.clientY / window.innerHeight - 0.5) * 10;
    };

    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `perspective(1200px) rotateX(${(-cy * 0.2).toFixed(2)}deg) rotateY(${(cx * 0.2).toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#F7F3EA]">
      {/* Warm Tribal parchment linen wash with botanical forest & roasted amber glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 50% at 92% 6%, rgba(0,41,9,0.06) 0%, transparent 65%), radial-gradient(50% 48% at 6% 12%, rgba(237,230,211,0.92) 0%, transparent 60%), radial-gradient(55% 55% at 88% 92%, rgba(196,123,74,0.08) 0%, transparent 65%), radial-gradient(45% 45% at 10% 90%, rgba(87,41,7,0.05) 0%, transparent 60%)',
        }}
      />

      <div ref={sceneRef} className="absolute inset-0 transition-transform duration-150 will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        {/* Subtle Editorial Parchment Grid */}
        <div
          className="absolute -left-[20%] -right-[20%] bottom-[-18%] h-[60%]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(0,41,9,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,41,9,0.045) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(900px) rotateX(64deg)',
            transformOrigin: '50% 100%',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.12) 55%, transparent 100%)',
          }}
        />

        {/* Floating Sphere 1 (Botanical Forest & Parchment) */}
        <div
          className="bg-orb-1 absolute right-[6%] top-[9%] h-52 w-52 rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 28%, rgba(255,252,247,0.95) 0%, rgba(237,230,211,0.65) 48%, rgba(0,41,9,0.12) 100%)',
            boxShadow: 'inset -12px -16px 30px rgba(0,41,9,0.10), inset 10px 10px 20px rgba(255,252,247,0.95), 0 22px 54px -18px rgba(0,41,9,0.12)',
          }}
        />

        {/* Floating Tile 2 (Warm Parchment #EDE6D3) */}
        <div
          className="bg-orb-2 absolute left-[5%] top-[18%] h-36 w-36 rounded-3xl border border-[#002909]/10"
          style={{
            background: 'linear-gradient(135deg, rgba(255,252,247,0.92) 0%, rgba(237,230,211,0.85) 100%)',
            boxShadow: 'inset 0 2px 12px rgba(255,252,247,0.96), 0 18px 40px -16px rgba(87,41,7,0.10)',
          }}
        />

        {/* Floating Sphere 3 (Roasted Terracotta #C47B4A) */}
        <div
          className="bg-orb-3 absolute right-[16%] bottom-[12%] h-40 w-40 rounded-full"
          style={{
            background: 'radial-gradient(circle at 32% 28%, rgba(255,252,247,0.94) 0%, rgba(237,230,211,0.75) 55%, rgba(196,123,74,0.16) 100%)',
            boxShadow: 'inset -10px -12px 24px rgba(153,89,18,0.10), 0 18px 42px -16px rgba(87,41,7,0.11)',
          }}
        />
      </div>
    </div>
  );
}
