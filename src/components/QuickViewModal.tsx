import { useState, useEffect } from 'react';
import { MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag, X } from 'lucide-react';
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

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart, setIsCartOpen } = useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [product?.id]);

  if (!product) return null;

  const effectivePrice = getEffectivePrice(product);
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price;
  const inStock = product.stock > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        className="bg-white border border-[#E7E5DE] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#F4F3EE] aspect-[4/3] md:aspect-auto md:h-full min-h-[260px]">
          <ProductImage
            src={product.imageUrl}
            alt={product.title}
            brand={product.brand}
            category={product.category}
          />
          {hasDiscount && (
            <span className="absolute top-4 left-4 bg-[#DC2626] text-white text-xs font-semibold px-3 py-1 rounded tabular-nums">
              সাশ্রয় {formatBDT(product.price - product.discountPrice)}
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-medium text-[#57534E]">
                {getOriginCode(product.origin)} ·{' '}
                {ORIGIN_LABELS_BN[product.origin] || product.origin} · {product.brand} ·{' '}
                {CATEGORY_LABELS_BN[product.category] || product.category}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="বিস্তারিত বন্ধ করুন"
                className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1A1A1A] hover:bg-[#F4F3EE]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h2
              id="quick-view-title"
              className="mt-2 font-serif text-2xl font-semibold text-[#1A1A1A] leading-snug"
            >
              {product.title}
            </h2>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-bold text-[#1A1A1A]">
                {formatBDT(effectivePrice)}
              </span>
              {hasDiscount && (
                <span className="text-sm text-[#57534E] line-through">
                  {formatBDT(product.price)}
                </span>
              )}
              <span
                className={`ml-auto text-xs font-semibold ${
                  inStock ? 'text-[#15803D]' : 'text-[#DC2626]'
                }`}
              >
                {inStock ? `${formatNumberBn(product.stock)}টি স্টকে আছে` : 'স্টক শেষ'}
              </span>
            </div>

            <div className="mt-5 space-y-3 text-sm text-[#1A1A1A]/85 leading-relaxed border-t border-[#E7E5DE] pt-4">
              {product.descriptionBn && (
                <p className="text-[#1A1A1A] bg-[#FAFAFA] border border-[#E7E5DE] rounded-lg p-3 leading-relaxed">
                  {product.descriptionBn}
                </p>
              )}
              <p className="text-xs text-[#57534E]">{product.descriptionEn}</p>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-[#15803D] font-medium">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>১০০% আসল আমদানিকৃত পণ্যের নিশ্চয়তা · ইউ মার্ট রাজশাহী</span>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#E7E5DE]">
            {inStock && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#57534E]">পরিমাণ</span>
                <div className="inline-flex items-center border border-[#E7E5DE] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="পরিমাণ কমান"
                    className="p-2.5 text-[#1A1A1A] hover:bg-[#F4F3EE]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold tabular-nums">
                    {formatNumberBn(qty)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                    aria-label="পরিমাণ বাড়ান"
                    className="p-2.5 text-[#1A1A1A] hover:bg-[#F4F3EE]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  addToCart(product, qty);
                  onClose();
                  setIsCartOpen(true);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:bg-[#E7E5DE] disabled:text-[#57534E] transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{inStock ? 'ব্যাগে যোগ করুন' : 'স্টক নেই'}</span>
              </button>

              <a
                href={buildWhatsAppProductUrl(product)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#16A34A] text-[#15803D] hover:bg-[#16A34A] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4" />
                <span>হোয়াটসঅ্যাপে অর্ডার করুন</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
