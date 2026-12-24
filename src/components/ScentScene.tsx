interface Scene {
  base: string;
  glow: string;
  glowSecondary?: string;
  caption: string;
  horizon?: [string, string];
  mist?: string;
  rays?: string;
  sun?: { core: string; halo: string; pos: string };
}

const SCENES: Record<string, Scene> = {
  'macer-blue-haven': {
    base: 'linear-gradient(180deg, #030911 0%, #07263d 42%, #0e4f6e 76%, #5f5039 100%)',
    glow: 'radial-gradient(ellipse 68% 52% at 50% 56%, rgba(45, 178, 212, 0.34), rgba(14, 79, 110, 0.14) 52%, transparent 78%)',
    glowSecondary: 'radial-gradient(ellipse 46% 32% at 72% 28%, rgba(242, 220, 166, 0.24), transparent 70%)',
    sun: { core: 'rgba(255, 240, 200, 0.72)', halo: 'rgba(130, 214, 232, 0.32)', pos: 'right-[14%] top-[16%]' },
    horizon: ['rgba(17, 115, 148, 0.36)', 'rgba(174, 232, 236, 0.16)'],
    mist: 'rgba(182, 228, 236, 0.14)',
    caption: 'Angin pantai · citrus segar · kelapa creamy',
  },
  'macer-marine-noir': {
    base: 'linear-gradient(180deg, #03050e 0%, #0d1536 44%, #202a59 78%, #3c375d 100%)',
    glow: 'radial-gradient(ellipse 64% 52% at 50% 54%, rgba(112, 132, 224, 0.32), rgba(32, 42, 89, 0.16) 55%, transparent 80%)',
    glowSecondary: 'radial-gradient(ellipse 48% 36% at 24% 26%, rgba(226, 224, 255, 0.18), transparent 72%)',
    sun: { core: 'rgba(240, 242, 255, 0.62)', halo: 'rgba(128, 142, 214, 0.30)', pos: 'right-[18%] top-[15%]' },
    horizon: ['rgba(32, 46, 108, 0.42)', 'rgba(164, 178, 242, 0.16)'],
    mist: 'rgba(196, 204, 248, 0.12)',
    caption: 'Ombak tenang · bunga putih · vanilla lembut',
  },
  'macer-amber-intense': {
    base: 'radial-gradient(ellipse 95% 75% at 50% 92%, #7d2d09 0%, #2c0d04 48%, #070302 100%)',
    glow: 'radial-gradient(ellipse 58% 48% at 50% 62%, rgba(217, 114, 34, 0.36), rgba(125, 45, 9, 0.16) 55%, transparent 80%)',
    glowSecondary: 'radial-gradient(ellipse 40% 28% at 50% 88%, rgba(255, 172, 74, 0.28), transparent 72%)',
    mist: 'rgba(219, 128, 44, 0.22)',
    rays: 'rgba(245, 176, 92, 0.12)',
    caption: 'Resin amber · asap oud · rempah hangat',
  },
  'macer-amber-wood': {
    base: 'linear-gradient(180deg, #040806 0%, #101f16 44%, #242f18 76%, #3d2815 100%)',
    glow: 'radial-gradient(ellipse 64% 52% at 50% 58%, rgba(168, 146, 84, 0.26), rgba(50, 68, 32, 0.16) 55%, transparent 80%)',
    glowSecondary: 'radial-gradient(ellipse 52% 34% at 28% 36%, rgba(86, 128, 84, 0.22), transparent 72%)',
    mist: 'rgba(186, 158, 102, 0.16)',
    rays: 'rgba(212, 186, 118, 0.11)',
    caption: 'Hutan sore · vetiver · sentuhan kulit',
  },
  'macer-royal-avant': {
    base: 'linear-gradient(180deg, #040b07 0%, #102a1d 42%, #2b3c17 76%, #684c18 100%)',
    glow: 'radial-gradient(ellipse 62% 50% at 50% 54%, rgba(212, 172, 76, 0.30), rgba(32, 74, 48, 0.16) 55%, transparent 80%)',
    glowSecondary: 'radial-gradient(ellipse 46% 34% at 76% 24%, rgba(244, 214, 128, 0.22), transparent 70%)',
    sun: { core: 'rgba(255, 232, 162, 0.56)', halo: 'rgba(214, 170, 64, 0.28)', pos: 'right-[16%] top-[16%]' },
    rays: 'rgba(248, 222, 142, 0.13)',
    mist: 'rgba(220, 198, 124, 0.13)',
    caption: 'Nanas & apel segar · mawar · oak moss',
  },
  'macer-ambre-gold': {
    base: 'linear-gradient(180deg, #090410 0%, #2d1432 38%, #732f22 72%, #b97524 100%)',
    glow: 'radial-gradient(ellipse 66% 52% at 50% 62%, rgba(242, 160, 58, 0.34), rgba(140, 58, 42, 0.18) 54%, transparent 80%)',
    glowSecondary: 'radial-gradient(ellipse 48% 36% at 50% 34%, rgba(168, 86, 138, 0.22), transparent 72%)',
    sun: { core: 'rgba(255, 224, 146, 0.72)', halo: 'rgba(232, 138, 52, 0.38)', pos: 'right-[15%] top-[18%]' },
    horizon: ['rgba(128, 52, 34, 0.38)', 'rgba(255, 206, 118, 0.18)'],
    mist: 'rgba(248, 196, 112, 0.15)',
    caption: 'Senja pesisir · garam laut · neroli & amber',
  },
};

const CSS = `
.scent { animation: scent-life 3s cubic-bezier(0.22, 1, 0.36, 1) both }
@keyframes scent-life {
  0% { opacity: 0 }
  16%, 72% { opacity: 1 }
  100% { opacity: 0 }
}
@keyframes scent-aura {
  from { transform: scale(0.86); opacity: 0.35 }
  to { transform: scale(1.12); opacity: 1 }
}
@keyframes scent-sun {
  from { transform: translateY(28px) scale(0.82); opacity: 0 }
  35% { opacity: 1 }
  to { transform: translateY(0) scale(1); opacity: 0.92 }
}
@keyframes scent-mist {
  from { transform: translateY(18%) scale(0.84); opacity: 0 }
  38% { opacity: 0.7 }
  to { transform: translateY(-22%) scale(1.38); opacity: 0 }
}
@keyframes scent-ribbon {
  from { transform: translateX(0) }
  to { transform: translateX(-18%) }
}
@keyframes scent-ray {
  from { opacity: 0; transform: translateX(-4%) rotate(-24deg) scaleY(0.95) }
  45% { opacity: 1 }
  to { opacity: 0.55; transform: translateX(4%) rotate(-20deg) scaleY(1.06) }
}
@media (prefers-reduced-motion: reduce) {
  .scent * { animation: none !important }
  .scent-move { opacity: 0.55 }
}
`;

const SILK_WAVE =
  'M0 84 C 240 42, 480 126, 720 84 C 960 42, 1200 126, 1440 84 C 1680 42, 1920 126, 2160 84 V180 H0Z';

export function ScentScene({ id }: { id: string }) {
  const s = SCENES[id];
  if (!s) return null;

  return (
    <div
      aria-hidden
      className="scent pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{ background: s.base }}
    >
      <style>{CSS}</style>

      {/* Center atmospheric aura behind the 3D bottle */}
      <div
        className="scent-move absolute inset-0"
        style={{
          background: s.glow,
          animation: 'scent-aura 3s cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      />

      {s.glowSecondary && (
        <div
          className="scent-move absolute inset-0"
          style={{
            background: s.glowSecondary,
            animation: 'scent-aura 3s 0.12s cubic-bezier(0.22, 1, 0.36, 1) both',
          }}
        />
      )}

      {/* Soft diffused sun / moon bloom */}
      {s.sun && (
        <div
          className={`scent-move absolute ${s.sun.pos} w-44 h-44 rounded-full blur-2xl`}
          style={{
            background: `radial-gradient(circle, ${s.sun.core} 0%, ${s.sun.halo} 42%, transparent 74%)`,
            animation: 'scent-sun 3s cubic-bezier(0.22, 1, 0.36, 1) both',
          }}
        />
      )}

      {/* Subtle volumetric light shafts */}
      {s.rays && (
        <div className="scent-move absolute inset-0 overflow-hidden">
          {[18, 46, 68].map((left, i) => (
            <div
              key={left}
              className="absolute -top-[20%] h-[140%] w-40 blur-3xl"
              style={{
                left: `${left}%`,
                background: `linear-gradient(180deg, transparent 0%, ${s.rays} 45%, transparent 100%)`,
                animation: `scent-ray 3s ${i * 0.15}s ease-out both`,
              }}
            />
          ))}
        </div>
      )}

      {/* Soft rising mist / incense haze */}
      {s.mist &&
        [10, 38, 66].map((left, i) => (
          <div
            key={left}
            className="scent-move absolute -bottom-16 w-[30rem] h-[26rem] rounded-full blur-3xl"
            style={{
              left: `${left}%`,
              background: `radial-gradient(circle, ${s.mist} 0%, transparent 72%)`,
              animation: `scent-mist 2.8s ${i * 0.2}s ease-out both`,
            }}
          />
        ))}

      {/* Translucent silk horizon ribbons for coastal & aquatic fragrances */}
      {s.horizon?.map((color, i) => (
        <svg
          key={color}
          viewBox="0 0 2160 180"
          preserveAspectRatio="none"
          className="scent-move absolute left-0 bottom-0 w-[124%]"
          style={{
            height: 170 - i * 54,
            filter: i === 0 ? 'blur(14px)' : 'blur(6px)',
            animation: `scent-ribbon ${3.2 + i * 0.6}s ease-out both`,
          }}
        >
          <path d={SILK_WAVE} fill={color} />
        </svg>
      ))}

      {/* Luxury dark vignette keeping typography and bottle razor sharp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_46%,transparent_30%,rgba(0,0,0,0.68)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/75 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 to-transparent" />
    </div>
  );
}

export const scentCaption = (id: string) => SCENES[id]?.caption ?? '';
