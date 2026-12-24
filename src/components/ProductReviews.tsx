import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import {
  ALL_REVIEWS,
  computeReviewStats,
  formatReviewDate,
  getProductReviews,
  parseReviewText,
  SHOPEE_PRODUCT_URLS,
} from '../data/reviews';
import { PRODUCTS, SHOPEE_STORE_URL } from '../data/products';
import { ProductReview } from '../types';
import { StarRating } from './StarRating';
import { ScrollReveal } from './ScrollReveal';

function ReviewMedia({
  review,
  onPreview,
}: {
  review: ProductReview;
  onPreview: (url: string, alt: string) => void;
}) {
  const [hidden, setHidden] = useState(false);
  if (!review.imageUrl || hidden) return null;

  return (
    <button
      type="button"
      onClick={() => onPreview(review.imageUrl!, `Foto ulasan dari ${review.buyerUsername}`)}
      className="mt-3 w-16 h-16 rounded-xl overflow-hidden border border-black/[0.08] bg-[#f5f5f7] cursor-pointer hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
      aria-label={`Perbesar foto ulasan dari ${review.buyerUsername}`}
    >
      <img
        src={review.imageUrl}
        alt={`Foto ulasan dari ${review.buyerUsername}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setHidden(true)}
        className="w-full h-full object-cover"
      />
    </button>
  );
}

function ReviewLightbox({
  image,
  onClose,
}: {
  image: { url: string; alt: string } | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!image) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [image, onClose]);

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup foto ulasan"
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-black flex items-center justify-center shadow-lg cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={1.8} />
      </button>
      <img
        src={image.url}
        alt={image.alt}
        referrerPolicy="no-referrer"
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[82vh] rounded-2xl object-contain shadow-2xl bg-black"
      />
    </div>
  );
}

function ReviewCardItem({
  review,
  productLabel,
  onPreview,
}: {
  review: ProductReview;
  productLabel?: string;
  onPreview: (url: string, alt: string) => void;
}) {
  const parsed = parseReviewText(review.reviewText);
  const hasContent = parsed.attributes.length > 0 || Boolean(parsed.comment);

  return (
    <article className="h-full flex flex-col rounded-2xl bg-white border border-black/[0.06] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="text-[13.5px] font-semibold text-[#1d1d1f] truncate">
              {review.buyerUsername}
            </span>
            {review.variantLabel && (
              <span className="text-[11.5px] text-[#86868b]">· {review.variantLabel}</span>
            )}
          </div>
          {productLabel && (
            <p className="mt-0.5 text-[11.5px] font-medium text-[#6e6e73]">{productLabel}</p>
          )}
        </div>
        <span className="text-[11.5px] text-[#86868b] whitespace-nowrap shrink-0 tabular-nums">
          {formatReviewDate(review.reviewDate)}
        </span>
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        <StarRating value={review.rating} size="xs" />
        <span className="text-[11.5px] font-medium text-[#6e6e73] tabular-nums">
          {review.rating.toFixed(1)}
        </span>
      </div>

      {parsed.attributes.length > 0 && (
        <dl className="mt-3 space-y-1 text-[12.5px] leading-snug">
          {parsed.attributes.map((attr) => (
            <div key={attr.label} className="flex gap-1.5">
              <dt className="text-[#86868b] shrink-0">{attr.label}:</dt>
              <dd className="text-[#1d1d1f]/85">{attr.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {parsed.comment && (
        <p className="mt-3 text-[13.5px] leading-relaxed text-[#1d1d1f]">{parsed.comment}</p>
      )}

      {!hasContent && (
        <p className="mt-3 text-[12.5px] italic text-[#86868b]">
          Pembeli memberikan rating tanpa komentar tertulis.
        </p>
      )}

      <ReviewMedia review={review} onPreview={onPreview} />

      {review.replyText && (
        <div className="mt-auto pt-3.5">
          <div className="rounded-xl bg-[#f5f5f7] px-3.5 py-2.5 text-[12px] leading-relaxed">
            <span className="font-semibold text-[#1d1d1f]">Balasan Macer</span>
            <p className="mt-0.5 text-[#6e6e73]">{review.replyText}</p>
          </div>
        </div>
      )}
    </article>
  );
}

function RatingSummaryBlock({
  reviews,
  compact = false,
  shopeeUrl,
}: {
  reviews: ProductReview[];
  compact?: boolean;
  shopeeUrl: string;
}) {
  const stats = computeReviewStats(reviews);

  if (stats.count === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white border border-black/[0.06] px-5 py-4">
        <div className="flex items-center gap-3">
          <StarRating value={0} size="md" />
          <p className="text-[13.5px] text-[#6e6e73]">Belum ada ulasan untuk varian ini.</p>
        </div>
        <a
          href={shopeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] transition-colors whitespace-nowrap"
        >
          <span>Lihat di Shopee</span>
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.6} />
        </a>
      </div>
    );
  }

  return (
    <div
      className={`rounded-2xl bg-white border border-black/[0.06] ${
        compact ? 'p-5' : 'p-6 sm:p-8'
      } grid grid-cols-1 md:grid-cols-12 gap-6 items-center`}
    >
      <div className="md:col-span-4 flex flex-col items-start">
        <div className="flex items-baseline gap-2">
          <span
            className={`${
              compact ? 'text-[36px]' : 'text-[44px]'
            } font-semibold tracking-[-0.03em] leading-none text-[#1d1d1f] tabular-nums`}
          >
            {stats.average.toFixed(1)}
          </span>
          <span className="text-[15px] text-[#86868b] tabular-nums">/ 5.0</span>
        </div>
        <StarRating value={stats.average} size="md" className="mt-2.5" />
        <p className="mt-2 text-[13px] text-[#6e6e73] tabular-nums">
          Berdasarkan {stats.count} ulasan terverifikasi Shopee
        </p>
      </div>

      <div className="md:col-span-5 space-y-1.5">
        {([5, 4, 3, 2, 1] as const).map((star) => {
          const count = stats.distribution[star];
          const pct = stats.count > 0 ? Math.round((count / stats.count) * 100) : 0;
          return (
            <div key={star} className="flex items-center gap-2.5 text-[12px] text-[#6e6e73]">
              <span className="w-3 text-right tabular-nums">{star}</span>
              <div className="flex-1 h-1.5 rounded-full bg-black/[0.06] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#6e6e73] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-6 text-right tabular-nums text-[#86868b]">{count}</span>
            </div>
          );
        })}
      </div>

      <div className="md:col-span-3 flex flex-col justify-between gap-2.5 md:border-l border-black/[0.06] md:pl-6 text-[12.5px]">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[#86868b]">Kualitas</span>
          <span className="font-semibold text-[#1d1d1f] tabular-nums">
            {stats.avgQuality.toFixed(1)} / 5
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[#86868b]">Pelayanan</span>
          <span className="font-semibold text-[#1d1d1f] tabular-nums">
            {stats.avgService.toFixed(1)} / 5
          </span>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[#86868b]">Pengiriman</span>
          <span className="font-semibold text-[#1d1d1f] tabular-nums">
            {stats.avgDelivery.toFixed(1)} / 5
          </span>
        </div>
        <a
          href={shopeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex items-center gap-1 text-[12px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] transition-colors"
        >
          <span>Sumber Shopee</span>
          <ExternalLink className="w-3 h-3" strokeWidth={1.6} />
        </a>
      </div>
    </div>
  );
}

/**
 * Read-only review panel rendered inside QuickViewModal for each product.
 */
export function ProductReviewsPanel({ productId }: { productId: string }) {
  const [preview, setPreview] = useState<{ url: string; alt: string } | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    setShowAll(false);
  }, [productId]);

  const reviews = useMemo(() => getProductReviews(productId), [productId]);
  const displayed = showAll ? reviews : reviews.slice(0, 4);
  const shopeeUrl = SHOPEE_PRODUCT_URLS[productId] ?? SHOPEE_STORE_URL;

  return (
    <section aria-label="Ulasan pembeli" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
          Ulasan Pembeli
        </h3>
        <span className="text-[12px] text-[#86868b]">Data terverifikasi dari Shopee</span>
      </div>

      <RatingSummaryBlock reviews={reviews} compact shopeeUrl={shopeeUrl} />

      {displayed.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayed.map((review) => (
            <ReviewCardItem
              key={review.id}
              review={review}
              onPreview={(url, alt) => setPreview({ url, alt })}
            />
          ))}
        </div>
      )}

      {reviews.length > 4 && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-5 py-2 rounded-full border border-black/15 text-[13px] font-medium text-[#1d1d1f] hover:bg-black/[0.04] transition-colors cursor-pointer"
          >
            {showAll ? 'Tampilkan lebih sedikit' : `Lihat semua ${reviews.length} ulasan`}
          </button>
        </div>
      )}

      <ReviewLightbox image={preview} onClose={() => setPreview(null)} />
    </section>
  );
}

/**
 * Full-page read-only Shopee review showcase placed below the product grid.
 */
export function CustomerReviewsSection() {
  const [filterId, setFilterId] = useState<string>('all');
  const [preview, setPreview] = useState<{ url: string; alt: string } | null>(null);
  const [showAll, setShowAll] = useState(false);

  const productMap = useMemo(() => {
    return Object.fromEntries(PRODUCTS.map((p) => [p.id, `Macer ${p.shortName}`]));
  }, []);

  const reviewedProducts = useMemo(() => {
    return PRODUCTS.filter((p) => getProductReviews(p.id).length > 0);
  }, []);

  const filteredReviews = useMemo(() => {
    if (filterId === 'all') return ALL_REVIEWS;
    return getProductReviews(filterId);
  }, [filterId]);

  const displayed = showAll ? filteredReviews : filteredReviews.slice(0, 6);
  const activeShopeeUrl =
    filterId === 'all' ? SHOPEE_STORE_URL : SHOPEE_PRODUCT_URLS[filterId] ?? SHOPEE_STORE_URL;

  return (
    <section
      id="ulasan"
      className="scroll-mt-12 bg-white border-t border-black/[0.08] px-4 sm:px-6 py-16 md:py-24"
    >
      <div className="max-w-[1200px] mx-auto">
        <ScrollReveal direction="up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.08em] uppercase text-[#86868b]">
                Ulasan Terverifikasi
              </p>
              <h2 className="mt-1.5 text-[clamp(2rem,4.5vw,3rem)] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
                Kata mereka tentang Macer.
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter ulasan berdasarkan varian"
              className="flex flex-wrap gap-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={filterId === 'all'}
                onClick={() => {
                  setFilterId('all');
                  setShowAll(false);
                }}
                className={`px-4 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap border ${
                  filterId === 'all'
                    ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]'
                    : 'bg-white text-[#6e6e73] border-black/15 hover:border-black/40 hover:text-[#1d1d1f]'
                }`}
              >
                Semua ({ALL_REVIEWS.length})
              </button>
              {reviewedProducts.map((product) => {
                const count = getProductReviews(product.id).length;
                const active = filterId === product.id;
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setFilterId(product.id);
                      setShowAll(false);
                    }}
                    className={`px-4 py-1.5 rounded-full text-[13px] transition-colors cursor-pointer whitespace-nowrap border ${
                      active
                        ? 'bg-[#1d1d1f] text-white border-[#1d1d1f]'
                        : 'bg-white text-[#6e6e73] border-black/15 hover:border-black/40 hover:text-[#1d1d1f]'
                    }`}
                  >
                    {product.shortName} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={60}>
          <RatingSummaryBlock reviews={filteredReviews} shopeeUrl={activeShopeeUrl} />
        </ScrollReveal>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayed.map((review, index) => (
            <ScrollReveal key={review.id} direction="up" delay={(index % 3) * 60} className="h-full">
              <ReviewCardItem
                review={review}
                productLabel={filterId === 'all' ? productMap[review.productId] : undefined}
                onPreview={(url, alt) => setPreview({ url, alt })}
              />
            </ScrollReveal>
          ))}
        </div>

        {filteredReviews.length > 6 && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="px-6 py-2.5 rounded-full border border-black/15 text-[14px] font-medium text-[#1d1d1f] hover:bg-[#f5f5f7] transition-colors cursor-pointer"
            >
              {showAll
                ? 'Tampilkan lebih sedikit'
                : `Tampilkan semua ${filteredReviews.length} ulasan`}
            </button>
          </div>
        )}
      </div>

      <ReviewLightbox image={preview} onClose={() => setPreview(null)} />
    </section>
  );
}
