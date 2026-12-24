import { formatRupiah } from '../data/products';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onBuy: (product: Product) => void;
}

export function ProductCard({ product, onSelect, onBuy }: ProductCardProps) {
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
      </div>
    </article>
  );
}
