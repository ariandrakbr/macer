import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatRupiah } from '../data/products';
import { Product } from '../types';
import { ProductMedia } from './ProductMedia';

interface SearchOverlayProps {
  isOpen: boolean;
  products: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

const SUGGESTED_NOTES = ['Citrus', 'Coconut', 'Aquatic', 'Oud', 'Leather', 'Pineapple'];

export function SearchOverlay({
  isOpen,
  products,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return products;
    return products.filter((p) => {
      const haystack = [
        p.title,
        p.shortName,
        p.family,
        p.craftedFor,
        p.persona,
        p.notes.top,
        p.notes.middle,
        p.notes.base,
        p.batchCode,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [products, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px] flex flex-col animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Cari parfum"
      onClick={onClose}
    >
      <div
        className="w-full bg-white border-b border-black/10 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-6">
          {/* Search Input Row */}
          <div className="flex items-center gap-3 pb-4 border-b border-black">
            <Search className="w-5 h-5 text-black shrink-0" strokeWidth={1.6} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama parfum atau aroma (mis. Blue Haven, Oud, Floral, Vanilla)..."
              className="flex-1 text-[16px] sm:text-[18px] text-black placeholder:text-[#9CA3AF] bg-transparent focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup pencarian"
              className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#F7F7F7] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 text-black" strokeWidth={1.6} />
            </button>
          </div>

          {/* Quick Note Suggestions */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-[12px] text-[#6B7280] mr-1">Aroma populer:</span>
            {SUGGESTED_NOTES.map((note) => (
              <button
                key={note}
                type="button"
                onClick={() => setQuery(note)}
                className="px-3 py-1 rounded-full border border-black/15 text-[12px] font-medium text-black hover:border-black hover:bg-black hover:text-white transition-colors cursor-pointer"
              >
                {note}
              </button>
            ))}
          </div>

          {/* Results */}
          <div className="mt-6">
            <p className="text-[12px] font-medium text-[#6B7280] mb-4">
              {query.trim()
                ? `${results.length} varian ditemukan`
                : 'Semua Varian (6)'}
            </p>

            {results.length === 0 ? (
              <p className="py-8 text-[14px] text-black/60 text-center">
                Tidak ada parfum yang cocok dengan &ldquo;{query}&rdquo;. Coba cari Blue Haven, Amber, atau Marine Noir.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[55vh] overflow-y-auto pb-2">
                {results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="flex items-center gap-3.5 p-3 rounded-lg bg-[#F7F7F7] hover:bg-[#EFEFEF] transition-colors text-left cursor-pointer"
                  >
                    <div className="w-16 h-16 rounded-md bg-white p-1 shrink-0 flex items-center justify-center">
                      <ProductMedia product={product} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-black truncate">
                        Macer {product.shortName}
                      </p>
                      <p className="text-[12px] text-[#6B7280] truncate">
                        {product.craftedFor} · {product.size}
                      </p>
                      <p className="text-[12px] font-bold text-black mt-1 tabular-nums">
                        {formatRupiah(product.price).replace(',00', '')}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
