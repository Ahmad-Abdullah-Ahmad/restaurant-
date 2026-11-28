import { useEffect, useRef } from 'react';

/**
 * Subtle, GPU-accelerated 3D light-mode background with perspective grid
 * and gently floating frosted-glass 3D spheres/cards + soft mouse parallax.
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
      tx = (e.clientX / window.innerWidth - 0.5) * 18;
      ty = (e.clientY / window.innerHeight - 0.5) * 14;
    };

    const tick = () => {
      cx += (tx - cx) * 0.05;
      cy += (ty - cy) * 0.05;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `perspective(1200px) rotateX(${(-cy * 0.25).toFixed(2)}deg) rotateY(${(cx * 0.25).toFixed(2)}deg)`;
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
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-[#faf8ff]">
      {/* Soft ambient pastel radial wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 55% at 8% 6%, rgba(217,204,255,0.55) 0%, transparent 65%), radial-gradient(50% 50% at 94% 12%, rgba(214,248,232,0.65) 0%, transparent 62%), radial-gradient(55% 55% at 88% 92%, rgba(255,230,218,0.55) 0%, transparent 65%), radial-gradient(45% 45% at 10% 90%, rgba(219,239,255,0.55) 0%, transparent 60%)',
        }}
      />

      {/* 3D Perspective Stage */}
      <div ref={sceneRef} className="absolute inset-0 transition-transform duration-150 will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
        {/* Architectural 3D Perspective Grid Floor */}
        <div
          className="absolute -left-[20%] -right-[20%] bottom-[-18%] h-[62%]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(139,92,246,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(139,92,246,0.08) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            transform: 'perspective(900px) rotateX(64deg)',
            transformOrigin: '50% 100%',
            maskImage: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.18) 55%, transparent 100%)',
          }}
        />

        {/* Floating 3D Frosted Sphere 1 (Top Right — Lavender) */}
        <div
          className="bg-orb-1 absolute right-[6%] top-[9%] h-56 w-56 rounded-full"
          style={{
            background: 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.92) 0%, rgba(217,204,255,0.55) 42%, rgba(160,131,255,0.22) 100%)',
            boxShadow: 'inset -14px -18px 34px rgba(139,92,246,0.18), inset 10px 10px 22px rgba(255,255,255,0.95), 0 24px 60px -18px rgba(139,92,246,0.20)',
            backdropFilter: 'blur(8px)',
          }}
        />

        {/* Floating 3D Glass Tile 2 (Top Left — Mint) */}
        <div
          className="bg-orb-2 absolute left-[5%] top-[18%] h-36 w-36 rounded-[2rem] border border-white/80"
          style={{
            background: 'linear-gradient(135deg, rgba(255,255,255,0.82) 0%, rgba(214,248,232,0.52) 100%)',
            boxShadow: 'inset 0 2px 14px rgba(255,255,255,0.95), 0 22px 44px -16px rgba(24,179,119,0.18)',
            backdropFilter: 'blur(10px)',
          }}
        />

        {/* Floating 3D Frosted Sphere 3 (Bottom Right — Peach) */}
        <div
          className="bg-orb-3 absolute right-[16%] bottom-[12%] h-44 w-44 rounded-full"
          style={{
            background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.92) 0%, rgba(255,205,181,0.52) 48%, rgba(255,138,92,0.18) 100%)',
            boxShadow: 'inset -12px -14px 28px rgba(248,107,58,0.15), inset 8px 8px 18px rgba(255,255,255,0.95), 0 22px 50px -16px rgba(248,107,58,0.18)',
          }}
        />

        {/* Floating 3D Glass Ring 4 (Mid Left — Sky/Lavender) */}
        <div
          className="bg-orb-4 absolute left-[22%] bottom-[18%] h-28 w-28 rounded-3xl border border-white/80"
          style={{
            background: 'linear-gradient(145deg, rgba(255,255,255,0.85) 0%, rgba(219,239,255,0.55) 100%)',
            boxShadow: 'inset 0 2px 12px rgba(255,255,255,0.95), 0 18px 36px -14px rgba(62,165,255,0.18)',
            backdropFilter: 'blur(8px)',
          }}
        />
      </div>
    </div>
  );
}
