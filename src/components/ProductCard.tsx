import { Eye, MessageCircle, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import {
  buildWhatsAppProductUrl,
  CATEGORY_LABELS_BN,
  formatBDT,
  formatNumberBn,
  getEffectivePrice,
  getOriginCode,
  ORIGIN_LABELS_BN,
} from '../lib/utils';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart } = useStore();
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const savings = hasDiscount ? product.price - product.discountPrice : 0;
  const inStock = product.stock > 0;

  return (
    <article className="group bg-white border border-[#E7E5DE] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Product Imagery */}
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="relative aspect-[4/3] w-full bg-[#F4F3EE] overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#16A34A]"
      >
        <ProductImage
          src={product.imageUrl}
          alt={product.title}
          brand={product.brand}
          category={product.category}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-[#DC2626] text-white text-[11px] font-semibold px-2.5 py-1 rounded tracking-wide tabular-nums">
            সাশ্রয় {formatBDT(savings)}
          </span>
        )}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 bg-white/95 text-[#1A1A1A] p-2 rounded-lg border border-[#E7E5DE] opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
        >
          <Eye className="h-4 w-4" />
        </span>
      </button>

      {/* Product Metadata & Actions */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] mb-1.5">
            <span className="truncate font-medium">
              {getOriginCode(product.origin)} ·{' '}
              {ORIGIN_LABELS_BN[product.origin] || product.origin} · {product.brand}
            </span>
            <span
              className={`shrink-0 font-medium ${
                inStock
                  ? product.stock <= 5
                    ? 'text-[#B45309]'
                    : 'text-[#15803D]'
                  : 'text-[#DC2626]'
              }`}
            >
              {inStock
                ? product.stock <= 5
                  ? `মাত্র ${formatNumberBn(product.stock)}টি বাকি`
                  : 'স্টকে আছে'
                : 'স্টক শেষ'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onQuickView(product)}
            className="text-left w-full"
          >
            <h3 className="text-[16px] font-semibold text-[#1A1A1A] leading-snug line-clamp-2 group-hover:text-[#15803D] transition-colors">
              {product.title}
            </h3>
          </button>

          <p className="mt-1.5 text-xs text-[#57534E] line-clamp-2 leading-relaxed">
            {product.descriptionBn || product.descriptionEn}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F4F3EE] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-lg font-bold text-[#1A1A1A]">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-[#57534E] line-through">
                  {formatBDT(product.price)}
                </span>
              )}
            </div>
            <span className="text-xs text-[#57534E] truncate">
              {CATEGORY_LABELS_BN[product.category] || product.category}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, 1)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#16A34A] disabled:bg-[#E7E5DE] disabled:text-[#57534E] disabled:cursor-not-allowed transition-colors min-h-[40px] whitespace-nowrap"
            >
              <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
              <span>{inStock ? 'ব্যাগে যোগ করুন' : 'স্টক নেই'}</span>
            </button>

            <a
              href={buildWhatsAppProductUrl(product)}
              target="_blank"
              rel="noopener noreferrer"
              title="হোয়াটসঅ্যাপে দ্রুত অর্ডার করুন"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#16A34A]/35 text-[#15803D] bg-[#16A34A]/5 hover:bg-[#16A34A] hover:text-white text-xs font-semibold transition-colors min-h-[40px] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
              <span>হোয়াটসঅ্যাপ</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
