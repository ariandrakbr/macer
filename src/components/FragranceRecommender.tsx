import { FormEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Loader2, RotateCcw, Search } from 'lucide-react';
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

// Kata sehari-hari -> kata yang dipakai di deskripsi produk
const SYNONYMS: Record<string, string[]> = {
  segar: ['segar', 'fresh'], laut: ['laut', 'aquatic', 'marine'], pantai: ['laut', 'pesisir', 'marine'],
  manis: ['sweet', 'vanilla'], bunga: ['bunga', 'floral', 'rose', 'jasmine'], buah: ['buah', 'fruity', 'apple', 'pineapple'],
  kayu: ['kayu', 'woody', 'oud'], rempah: ['rempah', 'spicy', 'pepper'], kulit: ['kulit', 'leather'],
  hangat: ['hangat', 'warm', 'amber'], kelapa: ['kelapa', 'coconut'], jeruk: ['citrus', 'bergamot'],
  kantor: ['elegan', 'berkelas'], mewah: ['mewah', 'gold', 'elegan'], bersih: ['bersih', 'clean'],
};
const IGNORED = new Set(['yang', 'dan', 'untuk', 'saya', 'aku', 'ingin', 'mau', 'aroma', 'parfum', 'wangi', 'dengan', 'tapi', 'suka']);
const EXAMPLES = ['segar untuk pagi hari', 'manis dan lembut', 'kayu hangat untuk malam', 'buah segar mewah'];
const NEGATIVE_TERMS = /\b(kecoa|kecoak|tikus|sampah|bangkai|kotoran|busuk|ketek|bau\s+badan|comberan|got|kentut|tinja|urin|pesing|muntah|wc|toilet|jamban|apek|amis|tai|taik|tengik|kaus\s+kaki|kaos\s+kaki|selokan|beracun|racun|pipis|ee|eek|pup)\b/i;

function matchWords(product: Product, query: string): string[] {
  const text = [product.family, product.moodCaption, product.summary, product.fullDescription, product.persona,
    ...Object.values(product.notes)].join(' ').toLowerCase();
  const words = query.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !IGNORED.has(w));
  return [...new Set(words)].filter((w) => (SYNONYMS[w] ?? [w]).some((k) => new RegExp(`\\b${k}`).test(text)));
}

const AURA: Record<string, string> = {
  'macer-blue-haven': '#bfe3f2', 'macer-marine-noir': '#cdd3f5', 'macer-amber-intense': '#f1c9a5',
  'macer-amber-wood': '#e4cdb4', 'macer-royal-avant': '#d9e8b8', 'macer-ambre-gold': '#f8dfa0',
};

const SCENE_IMAGE: Record<string, string> = {
  'macer-blue-haven': '/src/assets/images/scene_blue_haven_1798114983393.jpg',
  'macer-marine-noir': '/src/assets/images/scene_marine_noir_1798114985235.jpg',
  'macer-amber-intense': '/src/assets/images/scene_amber_intense_1798114985301.jpg',
  'macer-amber-wood': '/src/assets/images/scene_amber_wood_1798114985954.jpg',
  'macer-royal-avant': '/src/assets/images/scene_royal_avant_1798114984811.jpg',
  'macer-ambre-gold': '/src/assets/images/scene_ambre_gold_1798114987710.jpg',
};

function Choices<T extends string>({ label, options, value, onChange }: {
  label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0 });
  useEffect(() => {
    const measure = () => {
      const b = box.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (b) setPill({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [value]);
  return (
    <div>
      <p className="mb-2.5 text-[13px] font-semibold text-[#6e6e73]">{label}</p>
      <div ref={box} className="relative flex flex-wrap gap-2" role="group" aria-label={label}>
        <span aria-hidden className="absolute left-0 top-0 rounded-full bg-black motion-safe:transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
          style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }} />
        {options.map((o) => (
          <button key={o.value} type="button" aria-pressed={value === o.value} onClick={() => onChange(o.value)}
            className={`relative px-4 py-2 rounded-full text-[13px] font-medium cursor-pointer transition-colors ${value === o.value ? 'text-white' : 'text-black/75 bg-white/60'}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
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

const STYLES = `
@keyframes rec-in { from { opacity: 0; transform: translateY(12px) scale(.96); filter: blur(6px) } }
@keyframes rec-mood { from { opacity: 0; transform: scale(1.08) } to { opacity: 1; transform: scale(1) } }
@keyframes rec-note { 0% { opacity: 0; transform: translateY(16px) } 20%, 70% { opacity: 1 } 100% { opacity: 0; transform: translateY(-48px) } }
.rec-in { animation: rec-in 420ms cubic-bezier(.23,1,.32,1) both }
.rec-mood { animation: rec-mood 700ms cubic-bezier(.23,1,.32,1) both }
.rec-note { animation: rec-note 5s ease-in-out infinite both }
@media (prefers-reduced-motion: reduce) { .rec-in, .rec-mood, .rec-note { animation: none } }
`;

export function FragranceRecommender({ onSelect, onBuy }: FragranceRecommenderProps) {
  const [audience, setAudience] = useState<AudienceOption>('all');
  const [character, setCharacter] = useState<CharacterOption>('all');
  const [occasion, setOccasion] = useState<OccasionOption>('all');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<{
    productId: string | null;
    available: boolean;
    reason: string;
    query: string;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const ranked = useMemo(() => PRODUCTS.map((product) => {
    const profile = PRODUCT_PROFILES[product.id];
    const words = matchWords(product, query);
    const checks = [
      audience !== 'all' && product.category === audience,
      character !== 'all' && !!profile?.characters.includes(character),
      occasion !== 'all' && !!profile?.occasions.includes(occasion),
    ];
    let score = words.length * 3 + (checks[0] ? 4 : audience !== 'all' ? -4 : 0)
      + (checks[1] ? (profile.characters[0] === character ? 4 : 2.5) : 0) + (checks[2] ? 3 : 0);
    if (/\b(pria|cowok|laki)/i.test(query) && product.category === 'gentleman') score += 3;
    if (/\b(wanita|cewek|perempuan)/i.test(query) && product.category === 'woman') score += 3;
    return { product, words, score, met: checks.filter(Boolean).length };
  }).sort((a, b) => b.score - a.score), [audience, character, occasion, query]);

  const top = ranked.find((r) => r.product.id === picked) ?? ranked[0];
  const item = top.product;
  const asked = [audience, character, occasion].filter((v) => v !== 'all').length;
  const unknown = query.trim().length > 2 && ranked.every((r) => r.words.length === 0);

  // FLIP: kartu peringkat bergeser mulus saat urutan berubah
  const cards = useRef(new Map<string, HTMLElement>());
  const last = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cards.current.forEach((el, id) => {
      const now = el.offsetLeft, old = last.current.get(id);
      if (old !== undefined && old !== now && !still) {
        el.animate([{ transform: `translateX(${old - now}px)` }, { transform: 'none' }],
          { duration: 400, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      }
      last.current.set(id, now);
    });
  }, [ranked]);

  const change = <T,>(set: (v: T) => void) => (v: T) => {
    abortRef.current?.abort();
    setAiLoading(false);
    setAiResult(null);
    setPicked(null);
    set(v);
  };

  const reset = () => {
    abortRef.current?.abort();
    setAiLoading(false);
    setAiResult(null);
    setAudience('all');
    setCharacter('all');
    setOccasion('all');
    setQuery('');
    setPicked(null);
  };

  const handleAiSearch = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (NEGATIVE_TERMS.test(trimmed)) {
      setAiResult({
        productId: null,
        available: false,
        reason: 'Maaf, aroma yang Anda cari belum tersedia dalam koleksi Macer.',
        query: trimmed,
      });
      setPicked(null);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setAiLoading(true);
    try {
      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('Recommendation request failed');
      const data = (await res.json()) as {
        productId?: unknown;
        available?: unknown;
        reason?: unknown;
      };
      if (controller.signal.aborted) return;

      if (data.available === false || data.productId === null) {
        const msg =
          typeof data.reason === 'string' && data.reason.trim()
            ? data.reason.trim()
            : 'Maaf, aroma yang Anda cari belum tersedia dalam koleksi Macer.';
        setAiResult({
          productId: null,
          available: false,
          reason: msg,
          query: trimmed,
        });
        setPicked(null);
        return;
      }

      const matched = PRODUCTS.find((prod) => prod.id === data.productId);
      if (!matched || typeof data.reason !== 'string' || !data.reason.trim()) {
        throw new Error('Invalid recommendation response');
      }
      setAiResult({
        productId: matched.id,
        available: true,
        reason: data.reason.trim(),
        query: trimmed,
      });
      setPicked(matched.id);
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      // Silent fallback to existing local keyword matching
      setAiResult(null);
      setPicked(null);
    } finally {
      if (!controller.signal.aborted) {
        setAiLoading(false);
      }
    }
  };

  const isUnavailable =
    (aiResult && !aiResult.available) ||
    (!aiLoading && !aiResult && query.trim().length > 0 && NEGATIVE_TERMS.test(query));
  const unavailableMessage =
    aiResult && !aiResult.available
      ? aiResult.reason
      : 'Maaf, aroma yang Anda cari belum tersedia dalam koleksi Macer.';
  const activeReason =
    aiResult && aiResult.available && aiResult.productId === item.id ? aiResult.reason : null;

  return (
    <section id="rekomendasi" className="scroll-mt-12 bg-white px-4 sm:px-6 py-16 md:py-24">
      <style>{STYLES}</style>
      <div className="max-w-[1100px] mx-auto">
        <ScrollReveal direction="up">
          <h2 className="text-center text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.025em] [text-wrap:balance]">
            Ceritakan aroma impian Anda.
          </h2>
          <form
            onSubmit={(e) => void handleAiSearch(e)}
            className="mt-7 mx-auto max-w-[680px] flex items-center gap-2 rounded-full bg-[#f5f5f7] pl-5 pr-2 py-2 focus-within:ring-2 ring-[#0071e3]"
          >
            <Search className="w-5 h-5 text-[#6e6e73] shrink-0" />
            <input
              value={query}
              onChange={(e) => change(setQuery)(e.target.value)}
              aria-label="Deskripsikan aroma"
              placeholder="Contoh: segar untuk pagi hari"
              maxLength={300}
              className="flex-1 min-w-0 bg-transparent text-[16px] py-1.5 outline-none"
            />
            <button
              type="submit"
              disabled={aiLoading || !query.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1d1d1f] hover:bg-black disabled:opacity-40 text-white text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Mencari...</span>
                </>
              ) : (
                <>
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Cari Aroma</span>
                </>
              )}
            </button>
          </form>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {EXAMPLES.map((e) => (
              <button key={e} type="button" onClick={() => change(setQuery)(e)}
                className="px-3.5 py-1.5 rounded-full border border-black/10 text-[13px] text-[#0066cc] cursor-pointer">{e}</button>
            ))}
          </div>
          <p role="status" className="mt-2 min-h-5 text-center text-[13px] text-[#6e6e73]">
            {aiLoading
              ? 'Sedang mencocokkan karakter aroma terbaik untuk Anda...'
              : isUnavailable
              ? ''
              : unknown && !activeReason
              ? 'Belum ada kata yang cocok. Tekan “Cari Aroma” atau coba “kayu”, “bunga”, “manis”, atau “laut”.'
              : ''}
          </p>
        </ScrollReveal>

        <div className="my-6 rounded-[24px] bg-[#f5f5f7] p-5 sm:p-7 grid gap-5">
          <Choices label="Untuk siapa" options={AUDIENCE_OPTIONS} value={audience} onChange={change(setAudience)} />
          <Choices label="Karakter aroma" options={CHARACTER_OPTIONS} value={character} onChange={change(setCharacter)} />
          <Choices label="Momen pemakaian" options={OCCASION_OPTIONS} value={occasion} onChange={change(setOccasion)} />
          {(asked > 0 || query) && (
            <button type="button" onClick={reset} className="justify-self-start inline-flex items-center gap-1.5 text-[13px] text-[#0066cc] cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5" /> Atur ulang
            </button>
          )}
        </div>

        {isUnavailable ? (
          <div className="rec-in rounded-[28px] bg-[#f5f5f7] px-6 py-14 sm:py-20 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center border border-black/[0.06]">
              <Search className="w-5 h-5 text-[#86868b]" strokeWidth={1.6} />
            </div>
            <h3 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">
              Belum tersedia
            </h3>
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#6e6e73]">
              {unavailableMessage}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1d1d1f] hover:bg-black text-white text-[13.5px] font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Coba deskripsi lain</span>
            </button>
          </div>
        ) : (
        <>
        <div className="grid lg:grid-cols-2 rounded-[28px] bg-[#f5f5f7] overflow-hidden">
          <div
            className="relative aspect-square lg:aspect-auto lg:min-h-[480px] overflow-hidden transition-colors duration-500"
            style={{ backgroundColor: AURA[item.id] }}
          >
            {/* Full-bleed campaign photo with the actual Macer bottle placed directly inside its scent world */}
            <img
              key={`scene-${item.id}`}
              src={SCENE_IMAGE[item.id] ?? item.moodImage}
              alt={`Macer ${item.shortName} — ${item.moodCaption}`}
              referrerPolicy="no-referrer"
              className="rec-mood absolute inset-0 w-full h-full object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20"
            />

            {/* Visual theme badge */}
            <span className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium tracking-[0.04em]">
              Visual · {item.family}
            </span>

            {/* Floating note pills placed along the outer sides so the bottle label stays unobstructed */}
            {item.notes.top.split(', ').map((n, i) => (
              <span
                key={item.id + n}
                aria-hidden
                style={{
                  animationDelay: `${i * 0.9}s`,
                  top: `${18 + (i % 3) * 20}%`,
                  [i % 2 ? 'right' : 'left']: '4%',
                }}
                className="rec-note absolute z-20 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md text-black text-[12px] font-medium shadow-md"
              >
                {n}
              </span>
            ))}

            {/* Bottom scent atmosphere caption */}
            <div className="absolute inset-x-4 bottom-4 z-10 rounded-2xl bg-black/45 backdrop-blur-md px-4 py-2.5 text-center border border-white/15">
              <p className="text-[12px] sm:text-[12.5px] font-medium text-white leading-snug">
                {item.moodCaption}
              </p>
            </div>
          </div>
          <div key={item.id} className="rec-in p-6 sm:p-9 flex flex-col gap-4">
            <p className="text-[13px] font-semibold text-[#8a6527]">
              {activeReason
                ? 'Paling sesuai dengan cerita Anda'
                : asked > 0
                ? `${top.met} dari ${asked} pilihan Anda cocok`
                : query && top.words.length
                ? 'Paling sesuai dengan cerita Anda'
                : 'Signature favorit'}
            </p>
            <h3 className="text-[clamp(1.8rem,3.5vw,2.6rem)] font-semibold tracking-[-0.025em]">Macer {item.shortName}</h3>
            {top.words.length > 0 && (
              <p className="flex flex-wrap gap-1.5">
                {top.words.map((w) => <span key={w} className="px-2.5 py-1 rounded-full bg-[#0071e3]/10 text-[#0066cc] text-[12px]">✓ {w}</span>)}
              </p>
            )}
            <p className="text-[15px] leading-relaxed">
              {activeReason ??
                buildReasonText(
                  item,
                  item.category === audience ? audience : 'all',
                  PRODUCT_PROFILES[item.id]?.characters.includes(character as never) ? character : 'all',
                  PRODUCT_PROFILES[item.id]?.occasions.includes(occasion as never) ? occasion : 'all'
                )}
            </p>
            <dl className="text-[13px] divide-y divide-black/10">
              {([['Top', item.notes.top], ['Middle', item.notes.middle], ['Base', item.notes.base]] as const).map(([k, v], i) => (
                <div key={k} className="rec-in flex gap-4 py-2" style={{ animationDelay: `${120 + i * 60}ms` }}>
                  <dt className="w-14 text-[#6e6e73]">{k}</dt><dd className="flex-1">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[13px] text-[#6e6e73]">Ideal untuk: {PRODUCT_PROFILES[item.id]?.bestFor}</p>
            <div className="mt-auto flex flex-wrap items-center gap-4">
              <p className="text-[19px] font-semibold tabular-nums mr-auto">{formatRupiah(item.price)}</p>
              <button type="button" disabled={item.soldOut} onClick={() => onBuy(item)}
                className="px-6 py-2.5 rounded-full bg-[#0071e3] text-white text-[14px] disabled:opacity-40 cursor-pointer">
                {item.soldOut ? 'Habis' : 'Beli sekarang'}
              </button>
              <button type="button" onClick={() => onSelect(item)} className="inline-flex items-center gap-1 text-[14px] text-[#0066cc] cursor-pointer">
                Detail <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-8 mb-3 text-[13px] font-semibold text-[#6e6e73]">Urutan kecocokan · ketuk untuk membandingkan</p>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {ranked.map(({ product }) => (
            <button
              key={product.id}
              type="button"
              aria-pressed={product.id === item.id}
              onClick={() => setPicked(product.id)}
              ref={(el) => {
                if (el) cards.current.set(product.id, el);
              }}
              className={`group shrink-0 w-36 lg:flex-1 rounded-[20px] bg-[#f5f5f7] overflow-hidden cursor-pointer border-2 transition-all ${
                product.id === item.id ? 'border-[#0071e3] shadow-md' : 'border-transparent hover:border-black/15'
              }`}
            >
              <div className="relative aspect-square w-full overflow-hidden bg-black">
                <img
                  src={SCENE_IMAGE[product.id] ?? product.moodImage}
                  alt={product.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="px-2.5 py-2.5 text-center">
                <span className="block text-[12px] font-semibold text-black truncate">
                  {product.shortName}
                </span>
                <span className="block text-[10.5px] text-[#6e6e73] truncate mt-0.5">
                  {product.family}
                </span>
              </div>
            </button>
          ))}
        </div>
        </>
        )}
      </div>
    </section>
  );
}
