import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { formatRupiah, PRODUCTS } from '../data/products';
import { Product } from '../types';
import { ScrollReveal } from './ScrollReveal';

interface FragranceRecommenderProps {
  onSelect: (product: Product) => void;
  onBuy: (product: Product) => void;
}

type AudienceOption = 'all' | 'gentleman' | 'woman';
type CharacterOption = 'all' | 'fresh' | 'warm' | 'floral' | 'fruity';
type OccasionOption = 'all' | 'day' | 'work' | 'evening';

interface ProductProfile {
  characters: Exclude<CharacterOption, 'all'>[];
  occasions: Exclude<OccasionOption, 'all'>[];
  highlight: string;
  bestFor: string;
}

const PRODUCT_PROFILES: Record<string, ProductProfile> = {
  'macer-blue-haven': {
    characters: ['fresh', 'fruity'],
    occasions: ['day', 'work'],
    highlight: 'Segar laut tropis dengan kelembutan creamy coconut dan woody musk yang bersih.',
    bestFor: 'Aktivitas siang hari, liburan santai, atau tampilan kasual modern.',
  },
  'macer-marine-noir': {
    characters: ['fresh', 'floral'],
    occasions: ['day', 'work'],
    highlight: 'Aquatic ringan berpadu white & yellow floral serta dry-down vanilla yang menenangkan.',
    bestFor: 'Keseharian di kantor maupun momen santai dengan kesan bersih dan anggun.',
  },
  'macer-amber-intense': {
    characters: ['warm'],
    occasions: ['evening'],
    highlight: 'Perpaduan rempah hangat, oud, amber, dan aroma earthy yang dalam dan berwibawa.',
    bestFor: 'Acara malam, pertemuan penting, atau saat ingin tampil dominan dan misterius.',
  },
  'macer-amber-wood': {
    characters: ['warm', 'fresh'],
    occasions: ['work', 'evening'],
    highlight: 'Bergamot dan pepper di awal, dipertegas patchouli, vetiver, amber, dan sentuhan leather.',
    bestFor: 'Rutinitas kerja profesional hingga acara formal sore ke malam.',
  },
  'macer-royal-avant': {
    characters: ['fruity', 'warm'],
    occasions: ['work', 'evening'],
    highlight: 'Nanas, apel, dan black currant yang segar di atas kayu birch, melati Maroko, dan oak moss.',
    bestFor: 'Signature scent serbaguna yang memancarkan karisma elegan sepanjang hari.',
  },
  'macer-ambre-gold': {
    characters: ['floral', 'warm'],
    occasions: ['day', 'evening'],
    highlight: 'Citrus bercahaya dan salty white floral yang menutup hangat dengan vanilla amber balsamic.',
    bestFor: 'Transisi siang ke malam dengan aura mewah yang lembut dan sensual.',
  },
};

const AUDIENCE_OPTIONS: { value: AudienceOption; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'gentleman', label: 'Gentleman' },
  { value: 'woman', label: 'Woman' },
];

const CHARACTER_OPTIONS: { value: CharacterOption; label: string }[] = [
  { value: 'all', label: 'Semua Karakter' },
  { value: 'fresh', label: 'Segar & Bersih' },
  { value: 'floral', label: 'Bunga & Anggun' },
  { value: 'fruity', label: 'Buah & Karismatik' },
  { value: 'warm', label: 'Hangat & Berwibawa' },
];

const OCCASION_OPTIONS: { value: OccasionOption; label: string }[] = [
  { value: 'all', label: 'Kapan Saja' },
  { value: 'day', label: 'Aktif & Siang Hari' },
  { value: 'work', label: 'Kerja & Elegan' },
  { value: 'evening', label: 'Malam & Acara Spesial' },
];

function scoreProduct(
  product: Product,
  audience: AudienceOption,
  character: CharacterOption,
  occasion: OccasionOption
): number {
  const profile = PRODUCT_PROFILES[product.id];
  if (!profile) return 0;

  let score = 0;
  if (audience !== 'all') {
    score += product.category === audience ? 4 : -2;
  }
  if (character !== 'all') {
    if (profile.characters[0] === character) score += 4;
    else if (profile.characters.includes(character)) score += 2.5;
  }
  if (occasion !== 'all') {
    if (profile.occasions.includes(occasion)) score += 3;
  }
  // Stable subtle preference for balanced signature options when filters are broad
  if (product.id === 'macer-royal-avant') score += 0.3;
  if (product.id === 'macer-blue-haven') score += 0.2;
  if (product.id === 'macer-ambre-gold') score += 0.1;
  return score;
}

function buildReasonText(
  product: Product,
  audience: AudienceOption,
  character: CharacterOption,
  occasion: OccasionOption
): string {
  const profile = PRODUCT_PROFILES[product.id];
  const parts: string[] = [];

  if (audience === 'gentleman' && product.category === 'gentleman') {
    parts.push('dirancang untuk karakter gentleman');
  } else if (audience === 'woman' && product.category === 'woman') {
    parts.push('dirancang untuk karakter woman');
  }

  if (character === 'fresh') {
    parts.push('menonjolkan kesegaran yang bersih');
  } else if (character === 'floral') {
    parts.push('memiliki sentuhan bunga yang anggun');
  } else if (character === 'fruity') {
    parts.push('memadukan kesegaran buah yang karismatik');
  } else if (character === 'warm') {
    parts.push('menghadirkan kedalaman hangat yang berwibawa');
  }

  if (occasion === 'day') {
    parts.push('nyaman untuk pemakaian siang hari');
  } else if (occasion === 'work') {
    parts.push('tepat untuk suasana kerja dan tampil elegan');
  } else if (occasion === 'evening') {
    parts.push('kuat untuk malam dan acara spesial');
  }

  if (parts.length === 0) {
    return `${profile?.highlight ?? product.summary} Ideal untuk: ${product.persona.toLowerCase()}.`;
  }

  return `Paling selaras karena ${parts.join(', ')}. ${profile?.highlight ?? ''}`;
}

export function FragranceRecommender({ onSelect, onBuy }: FragranceRecommenderProps) {
  const [audience, setAudience] = useState<AudienceOption>('all');
  const [character, setCharacter] = useState<CharacterOption>('all');
  const [occasion, setOccasion] = useState<OccasionOption>('all');

  const hasFilter = audience !== 'all' || character !== 'all' || occasion !== 'all';

  const ranked = useMemo(() => {
    return [...PRODUCTS]
      .map((product) => ({
        product,
        score: scoreProduct(product, audience, character, occasion),
      }))
      .sort((a, b) => b.score - a.score);
  }, [audience, character, occasion]);

  const topMatch = ranked[0]?.product ?? PRODUCTS[0];
  const topProfile = PRODUCT_PROFILES[topMatch.id];
  const alternatives = ranked.slice(1, 4).map((entry) => entry.product);

  const resetFilters = () => {
    setAudience('all');
    setCharacter('all');
    setOccasion('all');
  };

  return (
    <section
      id="rekomendasi"
      className="scroll-mt-12 bg-white border-t border-black/[0.08] px-4 sm:px-6 py-16 md:py-24"
    >
      <div className="max-w-[1200px] mx-auto">
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2.5 max-w-[640px]">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.14em] uppercase text-[#8a6527]">
                <Sparkles className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Panduan Aroma</span>
              </p>
              <h2 className="text-[clamp(1.9rem,4.4vw,3rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-black [text-wrap:balance]">
                Saran parfum sesuai karakter Anda.
              </h2>
              <p className="text-[15px] leading-relaxed text-[#6e6e73]">
                Pilih preferensi di bawah untuk menemukan varian Macer yang paling cocok berdasarkan deskripsi, persona, dan piramida aromanya.
              </p>
            </div>

            {hasFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="self-start md:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/15 text-[13px] font-medium text-black/80 hover:border-black hover:text-black cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.8} />
                <span>Atur ulang pilihan</span>
              </button>
            )}
          </div>
        </ScrollReveal>

        {/* Interactive Preference Selectors */}
        <ScrollReveal direction="up" delay={60}>
          <div className="rounded-[24px] bg-[#f5f5f7] p-5 sm:p-7 space-y-5 mb-8">
            <div className="space-y-2.5">
              <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#6e6e73]">
                1. Pilih Kategori
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih kategori">
                {AUDIENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={audience === opt.value}
                    onClick={() => setAudience(opt.value)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      audience === opt.value
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black/75 border-black/10 hover:border-black/35'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#6e6e73]">
                2. Karakter Aroma
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih karakter aroma">
                {CHARACTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={character === opt.value}
                    onClick={() => setCharacter(opt.value)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      character === opt.value
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black/75 border-black/10 hover:border-black/35'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#6e6e73]">
                3. Momen Pemakaian
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih momen pemakaian">
                {OCCASION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={occasion === opt.value}
                    onClick={() => setOccasion(opt.value)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      occasion === opt.value
                        ? 'bg-black text-white border-black'
                        : 'bg-white text-black/75 border-black/10 hover:border-black/35'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Primary Recommendation Card */}
        <ScrollReveal direction="up" delay={120}>
          <div className="rounded-[28px] bg-[#f5f5f7] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 relative aspect-square lg:aspect-auto lg:min-h-[380px] bg-black overflow-hidden">
              <img
                key={topMatch.id}
                src={topMatch.boxImage}
                alt={`${topMatch.title} dengan kemasan eksklusif`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-fade-in"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-full bg-black text-white text-[11px] font-semibold tracking-[0.04em]">
                    {hasFilter ? 'Rekomendasi Utama' : 'Signature Favorit'}
                  </span>
                  <span className="text-[13px] text-[#6e6e73]">
                    {topMatch.craftedFor} · {topMatch.family}
                  </span>
                </div>

                <div>
                  <h3 className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.02em] text-black">
                    Macer {topMatch.shortName}
                  </h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-black/80">
                    {buildReasonText(topMatch, audience, character, occasion)}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="rounded-2xl bg-white p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                      Top Notes
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-black leading-snug">
                      {topMatch.notes.top}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                      Middle Notes
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-black leading-snug">
                      {topMatch.notes.middle}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-3.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                      Base Notes
                    </p>
                    <p className="mt-1 text-[13px] font-medium text-black leading-snug">
                      {topMatch.notes.base}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-6 gap-y-1.5 text-[13px] text-[#6e6e73] pt-0.5">
                  <span>
                    <strong className="font-semibold text-black">Persona:</strong> {topMatch.persona}
                  </span>
                  {topProfile && (
                    <span>
                      <strong className="font-semibold text-black">Ideal untuk:</strong> {topProfile.bestFor}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-black/[0.08]">
                <p className="text-[20px] font-semibold text-black tabular-nums">
                  {formatRupiah(topMatch.price)}
                </p>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    disabled={topMatch.soldOut}
                    onClick={() => onBuy(topMatch)}
                    className="px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] text-white text-[14px] font-medium disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    {topMatch.soldOut ? 'Habis' : 'Beli sekarang'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(topMatch)}
                    className="inline-flex items-center gap-1 text-[14px] font-medium text-[#0066cc] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <span>Lihat detail</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Alternative Matches */}
        <ScrollReveal direction="up" delay={180}>
          <div className="mt-8">
            <p className="text-[13px] font-semibold text-[#6e6e73] mb-4">
              Alternatif lain yang layak dicoba
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {alternatives.map((item) => {
                const profile = PRODUCT_PROFILES[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelect(item)}
                    className="group text-left rounded-[22px] bg-[#f5f5f7] hover:bg-[#ececf0] transition-colors p-4 flex items-center gap-4 cursor-pointer"
                  >
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-black shrink-0">
                      <img
                        src={item.boxImage}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[15px] font-semibold text-black truncate">
                        {item.shortName}
                      </p>
                      <p className="text-[12px] text-[#6e6e73] line-clamp-2 leading-snug">
                        {profile?.highlight ?? item.summary}
                      </p>
                      <p className="text-[13px] font-semibold text-[#0066cc] tabular-nums">
                        {formatRupiah(item.price)} ›
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
