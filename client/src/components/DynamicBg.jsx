/**
 * Crisp clean storefront white canvas with subtle warm neutral & soft rose
 * highlights matching the Three Coffee Roasters storefront layout.
 */
export default function DynamicBg() {
  return (
    <div aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none select-none bg-white">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(60% 45% at 95% 0%, rgba(215,15,100,0.035) 0%, transparent 65%), radial-gradient(50% 40% at 0% 100%, rgba(32,33,37,0.025) 0%, transparent 60%)',
        }}
      />
    </div>
  );
}
