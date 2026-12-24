import { lazy, Suspense, useEffect, useState } from 'react';
import { formatRupiah, PRODUCTS, SHOPEE_LOGO_URL } from '../data/products';
import { Product } from '../types';
import { ScentScene, scentCaption } from './ScentScene';

const PerfumeBottle3D = lazy(() => import('./PerfumeBottle3D'));

interface Props {
  onBuy: (p: Product) => void;
  onDetail: (p: Product) => void;
}

export function Hero({ onBuy, onDetail }: Props) {
  const [p, setP] = useState(PRODUCTS[0]);
  const [spray, setSpray] = useState<{ id: string; n: number } | null>(null);
  const active = spray?.id === p.id;

  useEffect(() => {
    if (!spray) return;
    const timer = setTimeout(() => setSpray(null), 3000);
    return () => clearTimeout(timer); // a new spray restarts the 3 seconds
  }, [spray]);

  return (
    <section className="relative isolate overflow-hidden bg-black text-white text-center px-5 pt-12 pb-14 bg-[radial-gradient(ellipse_at_50%_45%,#34343a_0%,#000_68%)]">
      {active && <ScentScene key={spray.n} id={spray.id} />}
      <p className="text-[17px] font-semibold text-[#d2a866]">Macer {p.shortName}</p>
      <h1 className="mt-1 text-[clamp(2.5rem,7vw,5rem)] font-semibold leading-[1.05] tracking-[-0.03em] [text-wrap:balance]">
        Kehadiran yang diingat.
      </h1>
      <p className="mt-3 text-[clamp(1rem,2vw,1.3rem)] text-[#a1a1a6]">
        {p.family} · Extrait de Parfum 30 ml · {formatRupiah(p.price)}
      </p>
      <div className="mt-5 flex justify-center items-center gap-5 flex-wrap">
        <button type="button" disabled={p.soldOut} onClick={() => onBuy(p)}
          className="px-6 py-2.5 rounded-full bg-[#0071e3] hover:bg-[#0077ed] disabled:opacity-40 text-[17px] cursor-pointer">
          {p.soldOut ? 'Habis' : 'Beli sekarang'}
        </button>
        <button type="button" onClick={() => onDetail(p)} className="text-[17px] text-[#2997ff] hover:underline cursor-pointer">
          Pelajari lebih lanjut ›
        </button>
      </div>
      <div className="mx-auto max-w-[760px] h-[min(62vh,560px)] min-h-[380px]">
        <Suspense fallback={<img src={p.image} alt={p.title} className="mx-auto h-full object-contain" />}>
          <PerfumeBottle3D product={p} onSpray={() => setSpray((v) => ({ id: p.id, n: (v?.n ?? 0) + 1 }))} />
        </Suspense>
      </div>
      <p role="status" className="min-h-6 text-[15px] font-medium [text-shadow:0_1px_8px_#000]">
        {active ? scentCaption(p.id) : ''}
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Pilih aroma">
        {PRODUCTS.map((item) => (
          <button key={item.id} type="button" aria-pressed={item.id === p.id} onClick={() => setP(item)}
            className={`px-4 py-2 rounded-full text-[13px] border cursor-pointer ${item.id === p.id ? 'border-[#2997ff] text-white' : 'border-white/20 text-[#d1d1d6]'} bg-black/35`}>
            {item.shortName}
          </button>
        ))}
      </div>
      <a
        href={p.shopeeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 mt-5 text-[14px] text-[#2997ff] hover:underline"
      >
        <img
          src={SHOPEE_LOGO_URL}
          alt="Shopee"
          className="h-5 w-auto object-contain shrink-0"
        />
        <span>Atau beli di Shopee ›</span>
      </a>
    </section>
  );
}
