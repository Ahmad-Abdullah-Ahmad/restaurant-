import { useEffect, useRef } from 'react';

/**
 * Crisp white & #374A84 YDC Cobalt 3D architectural background matching
 * the official YDC — Your Daily Coffee menu sheet and cream emblem.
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
      tx = (e.clientX / window.innerWidth - 0.5) * 16;
      ty = (e.clientY / window.innerHeight - 0.5) * 12;
    };

    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `perspective(1200px) rotateX(${(-cy * 0.22).toFixed(2)}deg) rotateY(${(cx * 0.22).toFixed(2)}deg)`;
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
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-white">
      {/* Crisp white menu canvas with subtle YDC #374A84 cobalt & #F3EEE9 cream wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 50% at 92% 6%, rgba(55,74,132,0.08) 0%, transparent 65%), radial-gradient(50% 48% at 6% 12%, rgba(243,238,233,0.85) 0%, transparent 60%), radial-gradient(55% 55% at 88% 92%, rgba(243,238,233,0.75) 0%, transparent 65%), radial-gradient(45% 45% at 10% 90%, rgba(55,74,132,0.06) 0%, transparent 60%)',
        }}
      />

      <div ref={sceneRef} className="absolute inset-0 transition-transform duration-150 will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        {/* Architectural 3D Cobalt Perspective Grid */}
        <div
          className="absolute -left-[20%] -right-[20%] bottom-[-18%] h-[60%]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(55,74,132,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(55,74,132,0.065) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(900px) rotateX(64deg)',
            transformOrigin: '50% 100%',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)',
          }}
        />

        {/* Floating 3D Sphere 1 (YDC Slate-Cobalt #374A84) */}
        <div
          className="bg-orb-1 absolute right-[6%] top-[9%] h-52 w-52 rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.96) 0%, rgba(206,216,238,0.48) 48%, rgba(55,74,132,0.16) 100%)',
            boxShadow: 'inset -12px -16px 30px rgba(55,74,132,0.14), inset 10px 10px 20px rgba(255,255,255,0.98), 0 22px 54px -18px rgba(55,74,132,0.16)',
          }}
        />

        {/* Floating 3D Tile 2 (YDC Cream #F3EEE9) */}
        <div
          className="bg-orb-2 absolute left-[5%] top-[18%] h-36 w-36 rounded-3xl border border-[#374a84]/10"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.94) 0%, rgba(243,238,233,0.82) 100%)',
            boxShadow: 'inset 0 2px 12px rgba(255,255,255,0.98), 0 18px 40px -16px rgba(55,74,132,0.12)',
          }}
        />

        {/* Floating 3D Sphere 3 (Subtle Terracotta-Cream) */}
        <div
          className="bg-orb-3 absolute right-[16%] bottom-[12%] h-40 w-40 rounded-full"
          style={{
            background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.96) 0%, rgba(243,238,233,0.75) 55%, rgba(200,75,49,0.10) 100%)',
            boxShadow: 'inset -10px -12px 24px rgba(55,74,132,0.09), 0 18px 42px -16px rgba(55,74,132,0.12)',
          }}
        />
      </div>
    </div>
  );
}
