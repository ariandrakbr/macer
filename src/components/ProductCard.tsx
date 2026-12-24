import { formatRupiah, SHOPEE_LOGO_URL } from '../data/products';
import { getProductReviewStats } from '../data/reviews';
import { Product } from '../types';
import { StarRating } from './StarRating';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onBuy: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onBuy }: ProductCardProps) {
  const stats = getProductReviewStats(product.id);

  return (
    <article className="h-full flex flex-col rounded-[28px] bg-white text-center overflow-hidden pb-7">
      <button type="button" onClick={() => onSelect(product)} aria-label={`Lihat detail ${product.title}`}
        className="relative aspect-square cursor-pointer">
        <img src={product.image} alt={product.title} loading="lazy" className="w-full h-full object-contain brightness-[1.03]" />
        <img src={product.boxImage} alt="" loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-300 [@media(hover:hover)]:hover:opacity-100" />
      </button>
      <div className="flex-1 flex flex-col items-center px-6 pt-4">
        <h3 className="text-[24px] font-semibold tracking-[-0.015em]">{product.shortName}</h3>
        <p className="mt-1 text-[14px] text-[#6e6e73]">{product.craftedFor} · {product.family}</p>
        <div className="mt-2 flex items-center justify-center gap-1.5 text-[12.5px]">
          <StarRating value={stats.count > 0 ? stats.average : 0} size="xs" />
          {stats.count > 0 ? (
            <span className="text-[#6e6e73] tabular-nums">
              <strong className="font-semibold text-[#1d1d1f]">{stats.average.toFixed(1)}</strong>{' '}
              ({stats.count})
            </span>
          ) : (
            <span className="text-[#86868b]">Belum ada ulasan</span>
          )}
        </div>
        <p className="mt-3 mb-4 text-[15px] leading-snug flex-1">{product.moodCaption}</p>
        <p className="text-[17px] font-semibold tabular-nums">{formatRupiah(product.price)}</p>
        <div className="mt-3 flex items-center gap-5">
          <button type="button" disabled={product.soldOut} onClick={() => onBuy(product)}
            className="px-5 py-2 rounded-full bg-[#0071e3] text-white text-[14px] disabled:opacity-40 cursor-pointer">
            {product.soldOut ? 'Habis' : 'Beli'}
          </button>
          <button type="button" onClick={() => onSelect(product)} className="text-[14px] text-[#0066cc] hover:underline cursor-pointer">
            Detail ›
          </button>
        </div>
        <a
          href={product.shopeeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#6e6e73] hover:text-[#C93A12] transition-colors"
        >
          <img
            src={SHOPEE_LOGO_URL}
            alt="Shopee"
            className="h-5 w-auto object-contain shrink-0"
          />
          <span>Beli di Shopee ›</span>
        </a>
      </div>
    </article>
  );
}
