import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Product, ProductCategory, ProductOrigin } from '../types';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_ORIGINS,
  STUDIO_IMAGE_PRESETS,
} from '../data/sampleProducts';
import { createOrUpdateProduct, uploadProductImage } from '../lib/storeService';
import { useStore } from '../context/StoreContext';
import { CATEGORY_LABELS_BN, ORIGIN_LABELS_BN } from '../lib/utils';

interface AdminProductModalProps {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function AdminProductModal({
  open,
  editingProduct,
  onClose,
  onSaved,
}: AdminProductModalProps) {
  const { showToast } = useStore();
  const [title, setTitle] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Skincare');
  const [origin, setOrigin] = useState<ProductOrigin>('Korea');
  const [price, setPrice] = useState('1200');
  const [discountPrice, setDiscountPrice] = useState('0');
  const [stock, setStock] = useState('15');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGE_PRESETS[0].url);
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingProduct) {
      setTitle(editingProduct.title);
      setBrand(editingProduct.brand);
      setCategory(editingProduct.category);
      setOrigin(editingProduct.origin);
      setPrice(String(editingProduct.price));
      setDiscountPrice(String(editingProduct.discountPrice || 0));
      setStock(String(editingProduct.stock));
      setImageUrl(editingProduct.imageUrl);
      setDescriptionEn(editingProduct.descriptionEn);
      setDescriptionBn(editingProduct.descriptionBn || '');
      setFeatured(Boolean(editingProduct.featured));
    } else {
      setTitle('');
      setBrand('');
      setCategory('Skincare');
      setOrigin('Korea');
      setPrice('1200');
      setDiscountPrice('0');
      setStock('15');
      setImageUrl(STUDIO_IMAGE_PRESETS[0].url);
      setDescriptionEn('');
      setDescriptionBn('');
      setFeatured(false);
    }
  }, [open, editingProduct]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadProductImage(file);
      setImageUrl(url);
      showToast('ছবি Firebase Storage-এ আপলোড হয়েছে');
    } catch (err) {
      console.error('Image upload error:', err);
      setError(
        'Firebase Storage-এ ছবি আপলোড ব্যর্থ হয়েছে। সরাসরি ইমেজ URL দিন অথবা নিচের স্টুডিও প্রিসেট থেকে বেছে নিন।'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const numPrice = Number(price);
    const numDiscount = Number(discountPrice || 0);
    const numStock = Math.floor(Number(stock));

    if (title.trim().length < 2 || brand.trim().length < 1) {
      setError('পণ্যের নাম ও ব্র্যান্ড অবশ্যই দিতে হবে।');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      setError('মূল্য অবশ্যই ০-এর বেশি হতে হবে।');
      return;
    }
    if (numDiscount < 0 || numDiscount > numPrice) {
      setError('ডিসকাউন্ট মূল্য ০ থেকে নিয়মিত মূল্যের মধ্যে হতে হবে।');
      return;
    }
    if (!Number.isFinite(numStock) || numStock < 0) {
      setError('স্টকের পরিমাণ ০ বা তার বেশি হতে হবে।');
      return;
    }
    if (descriptionEn.trim().length < 5) {
      setError('ইংরেজি বিবরণ কমপক্ষে ৫ অক্ষরের হতে হবে।');
      return;
    }

    setSaving(true);
    try {
      await createOrUpdateProduct(
        {
          title: title.trim(),
          brand: brand.trim(),
          category,
          origin,
          price: numPrice,
          discountPrice: numDiscount,
          stock: numStock,
          imageUrl: imageUrl.trim() || STUDIO_IMAGE_PRESETS[0].url,
          descriptionEn: descriptionEn.trim(),
          descriptionBn: descriptionBn.trim(),
          featured,
        },
        editingProduct?.id
      );
      await onSaved();
      showToast(editingProduct ? 'পণ্য আপডেট হয়েছে' : 'নতুন পণ্য ক্যাটালগে যোগ হয়েছে');
      onClose();
    } catch (err) {
      console.error('Save product failed:', err);
      setError('Firestore-এ পণ্য সংরক্ষণ করা যায়নি। অ্যাডমিন অনুমতি যাচাই করুন।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editingProduct ? 'পণ্য সম্পাদনা' : 'নতুন পণ্য যোগ'}
        className="bg-white border border-[#E7E5DE] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E7E5DE] flex items-center justify-between bg-[#FAFAFA] sticky top-0 z-10">
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            {editingProduct ? 'পণ্য সম্পাদনা করুন' : 'নতুন পণ্য যোগ করুন'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="মডাল বন্ধ করুন"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1A1A1A] hover:bg-[#E7E5DE]/60"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs font-medium text-[#DC2626]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                পণ্যের নাম *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: Cos De BAHA Azelaic Acid 10% Serum"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ব্র্যান্ড *
              </label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="যেমন: Cos De BAHA"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ক্যাটাগরি *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-white focus:outline-none focus:border-[#1A1A1A]"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS_BN[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                উৎপত্তির দেশ *
              </label>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value as ProductOrigin)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-white focus:outline-none focus:border-[#1A1A1A]"
              >
                {PRODUCT_ORIGINS.map((o) => (
                  <option key={o} value={o}>
                    {ORIGIN_LABELS_BN[o] || o}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                নিয়মিত মূল্য (৳) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ডিসকাউন্ট মূল্য (৳, ০ = নেই)
              </label>
              <input
                type="number"
                min={0}
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                স্টকের পরিমাণ *
              </label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>
          </div>

          {/* Image Upload & URL */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1A1A1A]">
              পণ্যের ছবি (Firebase Storage-এ আপলোড অথবা ছবির URL) *
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... অথবা /src/assets/images/..."
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs font-mono focus:outline-none focus:border-[#1A1A1A]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E7E5DE] bg-[#F4F3EE] hover:bg-[#E7E5DE] text-xs font-semibold text-[#1A1A1A] cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'আপলোড হচ্ছে...' : 'ফাইল আপলোড'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploading}
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {STUDIO_IMAGE_PRESETS.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
                    imageUrl === preset.url
                      ? 'border-[#16A34A] bg-[#16A34A]/10 text-[#15803D]'
                      : 'border-[#E7E5DE] text-[#57534E] hover:text-[#1A1A1A]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              বিবরণ (বাংলা)
            </label>
            <textarea
              rows={2}
              value={descriptionBn}
              onChange={(e) => setDescriptionBn(e.target.value)}
              placeholder="বাংলায় পণ্যের গুণাগুণ ও ব্যবহারবিধি..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              বিবরণ (ইংরেজি) *
            </label>
            <textarea
              rows={2}
              required
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              placeholder="Key benefits, active ingredients, skin type..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#1A1A1A] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#16A34A] rounded"
            />
            <span>স্টোরফ্রন্টের শীর্ষে ফিচার্ড পণ্য হিসেবে দেখান</span>
          </label>

          <div className="pt-4 border-t border-[#E7E5DE] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E7E5DE] text-sm font-medium text-[#57534E] hover:text-[#1A1A1A]"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60 transition-colors"
            >
              {saving
                ? 'সংরক্ষণ হচ্ছে...'
                : editingProduct
                  ? 'পরিবর্তন সংরক্ষণ করুন'
                  : 'পণ্য যোগ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
