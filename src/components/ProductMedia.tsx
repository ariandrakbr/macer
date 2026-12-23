import { useState } from 'react';
import { Product } from '../types';

interface ProductMediaProps {
  product: Product;
  className?: string;
}

export function ProductMedia({ product, className = '' }: ProductMediaProps) {
  const [imageError, setImageError] = useState(false);

  const src = imageError ? product.detailCardImage : product.image;

  return (
    <img
      src={src}
      alt={product.title}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!imageError) setImageError(true);
      }}
      className={`w-full h-full object-contain ${
        imageError
          ? 'rounded-md'
          : 'mix-blend-multiply brightness-[1.03] contrast-[1.02]'
      } transition-transform duration-300 ease-out ${className}`}
    />
  );
}
