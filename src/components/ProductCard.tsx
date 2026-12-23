import { formatRupiah } from '../data/products';
import { Product } from '../types';
import { ProductMedia } from './ProductMedia';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group text-left flex flex-col h-full rounded-lg overflow-hidden bg-[#F7F7F7] border border-black/[0.06] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 cursor-pointer"
    >
      {/* Top half: boxed image on mobile; pure white bottle stage with boxed reveal on hover for desktop */}
      <div className="relative w-full aspect-square bg-white flex items-center justify-center p-0 md:p-5 lg:p-7 overflow-hidden">
        {product.soldOut && (
          <span className="absolute top-3.5 left-3.5 z-20 px-2.5 py-1 rounded-full bg-[#8E9299] text-white text-[11px] font-semibold leading-none tracking-[0.02em]">
            Habis
          </span>
        )}

        <ProductMedia
          product={product}
          className="opacity-0 md:opacity-100 transition-all duration-300 ease-out md:group-hover:opacity-0 md:group-hover:scale-[0.97] md:group-focus-visible:opacity-0"
        />

        <img
          src={product.boxImage}
          alt={`${product.title} dengan kemasan box`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 z-10 w-full h-full object-cover opacity-100 scale-100 md:opacity-0 md:scale-[1.04] transition-all duration-500 ease-out md:group-hover:opacity-100 md:group-hover:scale-100 md:group-focus-visible:opacity-100 md:group-focus-visible:scale-100 pointer-events-none"
        />
      </div>

      {/* Bottom half: soft gray #F7F7F7 info panel */}
      <div className="flex-1 flex flex-col justify-between gap-2.5 px-4 py-4 sm:px-5 sm:py-5 bg-[#F7F7F7]">
        <div className="space-y-1">
          <p className="text-[12px] text-[#6B7280] flex items-center gap-1.5">
            <span>{product.craftedFor}</span>
            <span aria-hidden="true">·</span>
            <span>{product.size}</span>
          </p>
          <h3 className="text-[15px] leading-[1.4] font-semibold text-black">
            {product.title}
          </h3>
          <p className="text-[13px] leading-[1.5] text-black/65 line-clamp-2 pt-0.5">
            {product.summary}
          </p>
        </div>

        <div className="flex items-baseline justify-between gap-2 pt-2">
          <p className="text-[14px] font-bold text-black tabular-nums whitespace-nowrap">
            {formatRupiah(product.price)}
          </p>
          <span className="text-[12px] font-medium text-black/70 group-hover:text-black underline underline-offset-4 decoration-black/30 group-hover:decoration-black transition-colors whitespace-nowrap">
            Detail
          </span>
        </div>
      </div>
    </button>
  );
}
