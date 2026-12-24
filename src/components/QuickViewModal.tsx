import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  PackageCheck,
  Plus,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react';
import { EXTRA_PACKING_FEE, formatRupiah, SHIPPING_INFO, SHOPEE_LOGO_URL } from '../data/products';
import { getProductReviewStats } from '../data/reviews';
import { Product } from '../types';
import { StarRating } from './StarRating';
import { ProductReviewsPanel } from './ProductReviews';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, extraPacking: boolean, quantity: number) => void;
}

type GalleryView = 'studio' | 'box' | 'mood' | 'card';

const GALLERY_ORDER: GalleryView[] = ['studio', 'box', 'mood', 'card'];

export function QuickViewModal({ product, onClose, onAddToCart }: QuickViewModalProps) {
  const [galleryView, setGalleryView] = useState<GalleryView>('studio');
  const [extraPacking, setExtraPacking] = useState(false);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setGalleryView('studio');
    setExtraPacking(false);
    setQuantity(1);
  }, [product?.id]);

  const currentIndex = GALLERY_ORDER.indexOf(galleryView);

  const goPrev = () => {
    const prevIndex = (currentIndex - 1 + GALLERY_ORDER.length) % GALLERY_ORDER.length;
    setGalleryView(GALLERY_ORDER[prevIndex]);
  };

  const goNext = () => {
    const nextIndex = (currentIndex + 1) % GALLERY_ORDER.length;
    setGalleryView(GALLERY_ORDER[nextIndex]);
  };

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        setGalleryView((current) => {
          const idx = GALLERY_ORDER.indexOf(current);
          return GALLERY_ORDER[(idx - 1 + GALLERY_ORDER.length) % GALLERY_ORDER.length];
        });
      } else if (event.key === 'ArrowRight') {
        setGalleryView((current) => {
          const idx = GALLERY_ORDER.indexOf(current);
          return GALLERY_ORDER[(idx + 1) % GALLERY_ORDER.length];
        });
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const unitTotal = product.price + (extraPacking ? EXTRA_PACKING_FEE : 0);
  const reviewStats = getProductReviewStats(product.id);

  const handleAdd = () => {
    if (product.soldOut) return;
    onAddToCart(product, extraPacking, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[980px] max-h-[92vh] overflow-y-auto bg-white rounded-xl shadow-2xl grid grid-cols-1 lg:grid-cols-12 animate-fade-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 hover:bg-[#F7F7F7] flex items-center justify-center text-black border border-black/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.8} />
        </button>

        {/* Left: Interactive 4-Slide Gallery (Studio Packshot, Box Packaging, Mood & Notes, Scent Profile Card) */}
        <div className="lg:col-span-6 bg-white p-5 sm:p-8 lg:border-r border-black/[0.08] flex flex-col justify-between gap-4">
          <div className="relative w-full aspect-square bg-white rounded-lg flex items-center justify-center overflow-hidden group">
            {product.soldOut && (
              <span className="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#8E9299] text-white text-[11px] font-semibold leading-none">
                Habis
              </span>
            )}

            {/* Slide counter */}
            <span className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded-full bg-black/60 text-white text-[11px] font-medium tabular-nums">
              {currentIndex + 1} / {GALLERY_ORDER.length}
            </span>

            {galleryView === 'studio' && (
              <img
                key="studio"
                src={product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.02] p-2 sm:p-4 animate-fade-in"
              />
            )}

            {galleryView === 'box' && (
              <div key="box" className="relative w-full h-full animate-fade-in">
                <img
                  src={product.boxImage}
                  alt={`${product.title} dengan kemasan box eksklusif`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-lg"
                />
                <div className="absolute inset-x-0 bottom-0 rounded-b-lg bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 sm:p-5">
                  <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-white/80">
                    Kemasan Eksklusif
                  </p>
                  <p className="mt-1 text-[13px] font-medium leading-snug text-white">
                    Rigid box matte black dengan emblem emas Macer &amp; laci tarik pita
                  </p>
                </div>
              </div>
            )}

            {galleryView === 'mood' && (
              <div key="mood" className="relative w-full h-full animate-fade-in">
                <img
                  src={product.moodImage}
                  alt={`Suasana dan bahan aroma ${product.shortName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-lg"
                />
                <div className="absolute inset-x-0 bottom-0 rounded-b-lg bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 sm:p-5">
                  <p className="text-[11px] font-medium tracking-[0.08em] uppercase text-white/80">
                    Nuansa &amp; Bahan Utama
                  </p>
                  <p className="mt-1 text-[13px] font-medium leading-snug text-white">
                    {product.moodCaption}
                  </p>
                </div>
              </div>
            )}

            {galleryView === 'card' && (
              <img
                key="card"
                src={product.detailCardImage}
                alt={`Kartu Scent Profile ${product.shortName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-lg animate-fade-in"
              />
            )}

            {/* Prev / Next Carousel Arrows */}
            <button
              type="button"
              onClick={goPrev}
              aria-label="Slide sebelumnya"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-black/10 shadow-sm flex items-center justify-center text-black transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.9} />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Slide berikutnya"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-black/10 shadow-sm flex items-center justify-center text-black transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.9} />
            </button>
          </div>

          {/* 4-Thumbnail Switcher */}
          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setGalleryView('studio')}
              className={`flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
                galleryView === 'studio'
                  ? 'border-black bg-[#F7F7F7]'
                  : 'border-black/10 hover:border-black/35 bg-white'
              }`}
            >
              <div className="w-full aspect-[4/3] rounded bg-white flex items-center justify-center overflow-hidden border border-black/[0.06]">
                <img
                  src={product.image}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain mix-blend-multiply p-1"
                />
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-black whitespace-nowrap">
                Botol
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGalleryView('box')}
              className={`flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
                galleryView === 'box'
                  ? 'border-black bg-[#F7F7F7]'
                  : 'border-black/10 hover:border-black/35 bg-white'
              }`}
            >
              <div className="w-full aspect-[4/3] rounded bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={product.boxImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-black whitespace-nowrap">
                Kemasan
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGalleryView('mood')}
              className={`flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
                galleryView === 'mood'
                  ? 'border-black bg-[#F7F7F7]'
                  : 'border-black/10 hover:border-black/35 bg-white'
              }`}
            >
              <div className="w-full aspect-[4/3] rounded bg-[#F7F7F7] flex items-center justify-center overflow-hidden">
                <img
                  src={product.moodImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-black whitespace-nowrap">
                Suasana
              </span>
            </button>

            <button
              type="button"
              onClick={() => setGalleryView('card')}
              className={`flex flex-col items-center gap-1.5 p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
                galleryView === 'card'
                  ? 'border-black bg-[#F7F7F7]'
                  : 'border-black/10 hover:border-black/35 bg-white'
              }`}
            >
              <div className="w-full aspect-[4/3] rounded bg-black flex items-center justify-center overflow-hidden">
                <img
                  src={product.detailCardImage}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[10.5px] sm:text-[11px] font-semibold text-black whitespace-nowrap">
                Kartu Aroma
              </span>
            </button>
          </div>
        </div>

        {/* Right: Full Indonesian Description, Notes, Extra Packing & Shipping Info */}
        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-[12px] text-[#6B7280] flex flex-wrap items-center gap-2 pr-8">
              <span>{product.concentration}</span>
              <span aria-hidden="true">·</span>
              <span>{product.size}</span>
              <span aria-hidden="true">·</span>
              <span>Batch {product.batchCode}</span>
              <span aria-hidden="true">·</span>
              <span>Made in {product.madeIn}</span>
            </div>

            <div>
              <h2
                id="quick-view-title"
                className="text-[20px] sm:text-[22px] font-bold leading-snug text-black pr-6"
              >
                {product.title}
              </h2>
              <p className="mt-2 text-[20px] font-bold text-black tabular-nums">
                {formatRupiah(unitTotal)}
              </p>
              <p className="mt-1 text-[12px] text-[#6B7280]">
                {product.craftedFor} · {product.family}
              </p>
              <div className="mt-2.5 flex items-center gap-2 text-[12.5px]">
                <StarRating value={reviewStats.count > 0 ? reviewStats.average : 0} size="sm" />
                {reviewStats.count > 0 ? (
                  <span className="text-[#6e6e73] tabular-nums">
                    <strong className="font-semibold text-[#1d1d1f]">
                      {reviewStats.average.toFixed(1)}
                    </strong>{' '}
                    · {reviewStats.count} ulasan Shopee
                  </span>
                ) : (
                  <span className="text-[#86868b]">Belum ada ulasan</span>
                )}
              </div>
            </div>

            <p className="text-[13.5px] leading-[1.68] text-black/75">
              {product.fullDescription}
            </p>

            {/* Persona line */}
            <div className="rounded-lg bg-[#F7F7F7] px-4 py-3 text-[13px] text-black/80">
              <span className="font-semibold text-black">Persona:</span> {product.persona}
            </div>

            {/* Scent Profile Pyramid */}
            <div className="border-t border-b border-black/10 divide-y divide-black/[0.06] py-0.5">
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <span className="text-[12px] font-semibold text-black shrink-0 w-24">
                  Top Notes
                </span>
                <span className="text-[13px] text-black/75 text-right">
                  {product.notes.top}
                </span>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <span className="text-[12px] font-semibold text-black shrink-0 w-24">
                  Middle Notes
                </span>
                <span className="text-[13px] text-black/75 text-right">
                  {product.notes.middle}
                </span>
              </div>
              <div className="py-2.5 flex items-baseline justify-between gap-4">
                <span className="text-[12px] font-semibold text-black shrink-0 w-24">
                  Base Notes
                </span>
                <span className="text-[13px] text-black/75 text-right">
                  {product.notes.base}
                </span>
              </div>
            </div>

            {/* Extra Packing Option */}
            <label className="flex items-start gap-3 p-3.5 rounded-lg border border-black/15 hover:border-black/40 transition-colors cursor-pointer select-none">
              <input
                type="checkbox"
                checked={extraPacking}
                onChange={(e) => setExtraPacking(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-black rounded cursor-pointer"
              />
              <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-black">
                    Tambahkan Ekstra Packing
                  </p>
                  <p className="text-[12px] text-[#6B7280]">
                    Bubble wrap tebal &amp; pelindung box untuk keamanan pengiriman
                  </p>
                </div>
                <span className="text-[12px] font-semibold text-black tabular-nums whitespace-nowrap">
                  +{formatRupiah(EXTRA_PACKING_FEE).replace(',00', '')}
                </span>
              </div>
            </label>

            {/* Important Notes & Shipping Schedule */}
            <div className="space-y-2 pt-1 text-[12px] text-black/65 leading-relaxed">
              <div className="flex items-start gap-2">
                <Truck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-black/70" />
                <span>
                  {SHIPPING_INFO.weekdays} {SHIPPING_INFO.holidays}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-black/70" />
                <span>{SHIPPING_INFO.unboxingNote}</span>
              </div>
              <div className="flex items-start gap-2">
                <PackageCheck className="w-3.5 h-3.5 mt-0.5 shrink-0 text-black/70" />
                <span>{SHIPPING_INFO.packingNote}</span>
              </div>
            </div>
          </div>

          {/* Quantity + Add to Cart + Shopee */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-stretch gap-3">
              <div className="flex items-center border border-black/15 rounded-lg bg-white shrink-0">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={product.soldOut || quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="w-10 h-11 flex items-center justify-center text-black disabled:text-black/30 hover:bg-[#F7F7F7] rounded-l-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-8 text-center text-[13px] font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  disabled={product.soldOut || quantity >= 20}
                  aria-label="Tambah jumlah"
                  className="w-10 h-11 flex items-center justify-center text-black disabled:text-black/30 hover:bg-[#F7F7F7] rounded-r-lg transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.soldOut}
                onClick={handleAdd}
                className={`flex-1 h-11 px-5 rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 ${
                  product.soldOut
                    ? 'bg-[#8E9299] text-white cursor-not-allowed'
                    : 'bg-black text-white hover:bg-black/85 cursor-pointer'
                }`}
              >
                {product.soldOut
                  ? 'Stok Habis'
                  : `Tambah ke Keranjang — ${formatRupiah(unitTotal * quantity).replace(',00', '')}`}
              </button>
            </div>

            <a
              href={product.shopeeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 px-5 rounded-lg bg-[#C93A12] text-white text-[13px] font-semibold hover:bg-[#AE320F] transition-colors inline-flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 whitespace-nowrap"
            >
              <span className="inline-flex items-center justify-center bg-white rounded-[5px] px-1 py-0.5 shrink-0">
                <img
                  src={SHOPEE_LOGO_URL}
                  alt="Shopee"
                  className="h-[22px] w-auto object-contain"
                />
              </span>
              <span>Beli di Shopee</span>
            </a>
          </div>
        </div>

        {/* Full-width Read-Only Shopee Reviews Panel */}
        <div className="lg:col-span-12 border-t border-black/[0.08] bg-[#f5f5f7] px-5 sm:px-8 py-6 sm:py-8">
          <ProductReviewsPanel productId={product.id} />
        </div>
      </div>
    </div>
  );
}
