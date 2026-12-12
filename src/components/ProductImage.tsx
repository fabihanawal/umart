import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ProductCategory } from '../types';
import { CATEGORY_LABELS_BN } from '../lib/utils';

interface ProductImageProps {
  src: string;
  alt: string;
  brand: string;
  category: ProductCategory;
  className?: string;
}

export function ProductImage({
  src,
  alt,
  brand,
  category,
  className = '',
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full bg-[#F4F3EE] flex flex-col items-center justify-center p-6 text-center select-none ${className}`}
      >
        <div className="w-12 h-12 rounded-full border border-[#D4AF37]/40 bg-white flex items-center justify-center mb-3 text-[#16A34A]">
          <Sparkles className="h-5 w-5" />
        </div>
        <span className="text-xs font-medium tracking-wide text-[#57534E] uppercase">
          {brand}
        </span>
        <span className="mt-1 text-sm font-serif font-medium text-[#1A1A1A] line-clamp-2">
          {CATEGORY_LABELS_BN[category] || category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
