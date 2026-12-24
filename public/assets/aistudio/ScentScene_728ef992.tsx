import { CSSProperties } from 'react';

type Motion = 'fall' | 'rise' | 'drift';
interface Scene {
  sky: string; caption: string; items: string[]; motion: Motion;
  sun?: string; waves?: [string, string]; smoke?: string;
}

const SCENES: Record<string, Scene> = {
  'macer-blue-haven': { sky: 'linear-gradient(#0a5d91,#1f9fc4 55%,#d8b77a 100%)', sun: '#fff1b8', waves: ['#1592b8', '#8fe3e6'],
    items: ['🥥', '🍋', '🌿', '🌴', '🍊'], motion: 'drift', caption: 'Angin pantai · citrus segar · kelapa creamy' },
  'macer-marine-noir': { sky: 'linear-gradient(#0d1236,#313f7c 55%,#7a6da8)', sun: '#f4f1ff', waves: ['#1f3270', '#8b9be0'],
    items: ['🌼', '🤍', '🌸', '🍑', '🌼'], motion: 'fall', caption: 'Ombak tenang · bunga putih · vanilla lembut' },
  'macer-amber-intense': { sky: 'radial-gradient(ellipse at 50% 90%,#c2560f,#4a1606 50%,#100502)', smoke: '#d9822b',
    items: ['✦', '•', '✦', '•', '·'], motion: 'rise', caption: 'Resin amber · asap oud · rempah hangat' },
  'macer-amber-wood': { sky: 'linear-gradient(#10251a,#3d4a27 55%,#4a2c17)', smoke: '#c9a46a',
    items: ['🍂', '🌿', '🫐', '🍃', '🪵'], motion: 'fall', caption: 'Hutan sore · vetiver · sentuhan kulit' },
  'macer-royal-avant': { sky: 'linear-gradient(#183d2b,#4f6b22 55%,#a3761b)', sun: '#ffe79a',
    items: ['🍍', '🍏', '🫐', '🌹', '🍃'], motion: 'rise', caption: 'Nanas & apel segar · mawar · oak moss' },
  'macer-ambre-gold': { sky: 'linear-gradient(#5b2a5e,#d0603a 50%,#f0a93c)', sun: '#ffd36b', waves: ['#9a4a35', '#ffcf7a'],
    items: ['✨', '🌼', '🍊', '✨', '🤍'], motion: 'rise', caption: 'Senja pesisir · garam laut · neroli & amber' },
};

const CSS = `
.scent { animation: scent-life 3s ease both }
@keyframes scent-life { 0% { opacity: 0 } 12%, 75% { opacity: 1 } 100% { opacity: 0 } }
@keyframes scent-fall { from { transform: translate(0,-15vh) rotate(0) } to { transform: translate(60px,75vh) rotate(220deg) } }
@keyframes scent-rise { from { transform: translate(0,40vh) scale(.7) } to { transform: translate(30px,-40vh) scale(1.15) rotate(40deg) } }
@keyframes scent-drift { from { transform: translate(-60px,20px) rotate(-20deg) } to { transform: translate(120px,-40px) rotate(30deg) } }
@keyframes scent-wave { from { transform: translateX(0) } to { transform: translateX(-25%) } }
@keyframes scent-sun { from { transform: translateY(40px) scale(.8) } to { transform: translateY(0) scale(1) } }
@keyframes scent-smoke { from { transform: translateY(25%) scale(.7); opacity: 0 } 40% { opacity: .5 } to { transform: translateY(-35%) scale(1.6); opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .scent * { animation: none !important } .scent-move { display: none } }
`;

const WAVE = 'M0 60 Q 100 20 200 60 T 400 60 T 600 60 T 800 60 T 1000 60 T 1200 60 T 1400 60 T 1600 60 V160 H0Z';

export function ScentScene({ id }: { id: string }) {
  const s = SCENES[id];
  if (!s) return null;
  return (
    <div aria-hidden className="scent pointer-events-none absolute inset-0 -z-10 overflow-hidden" style={{ background: s.sky }}>
      <style>{CSS}</style>
      {s.sun && (
        <div className="absolute right-[14%] top-[18%] w-28 h-28 rounded-full"
          style={{ background: s.sun, boxShadow: `0 0 90px 40px ${s.sun}88`, animation: 'scent-sun 3s ease-out both' }} />
      )}
      {s.smoke && [15, 40, 65].map((left, i) => (
        <div key={left} className="scent-move absolute bottom-0 w-80 h-96 rounded-full blur-3xl"
          style={{ left: `${left}%`, background: s.smoke, animation: `scent-smoke 2.6s ${i * 0.25}s ease-out both` }} />
      ))}
      {s.waves?.map((color, i) => (
        <svg key={color} viewBox="0 0 1600 160" preserveAspectRatio="none" className="absolute left-0 bottom-0 w-[134%]"
          style={{ height: 150 - i * 55, opacity: 0.85, animation: `scent-wave ${3 + i}s linear both` }}>
          <path d={WAVE} fill={color} />
        </svg>
      ))}
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className="scent-move absolute leading-none"
          style={{
            left: `${(i * 37 + 3) % 97}%`, top: s.motion === 'fall' ? 0 : `${20 + ((i * 29) % 65)}%`,
            fontSize: 18 + ((i * 13) % 26), color: '#ffd9a0',
            animation: `scent-${s.motion} ${2.4 + (i % 4) * 0.3}s ${(i % 6) * 0.1}s ease-out both`,
          } as CSSProperties}>
          {s.items[i % s.items.length]}
        </span>
      ))}
      <div className="absolute inset-0 bg-[linear-gradient(#0008,transparent_45%)]" />
    </div>
  );
}

export const scentCaption = (id: string) => SCENES[id]?.caption ?? '';
