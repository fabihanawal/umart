import React, { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { BlogPost, HeroSlide } from '../types';
import { STUDIO_IMAGE_PRESETS } from '../data/sampleProducts';
import { saveBlogPost, saveHeroSlide, uploadProductImage } from '../lib/storeService';
import { useStore } from '../context/StoreContext';

const BLOG_CATEGORIES = ['ব্যবহারবিধি', 'ত্বকের যত্ন', 'চুলের যত্ন', 'পণ্য রিভিউ', 'বডি কেয়ার'];

interface AdminBlogModalProps {
  open: boolean;
  editingPost: BlogPost | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function AdminBlogModal({
  open,
  editingPost,
  onClose,
  onSaved,
}: AdminBlogModalProps) {
  const { showToast } = useStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('ব্যবহারবিধি');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGE_PRESETS[0].url);
  const [published, setPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingPost) {
      setTitle(editingPost.title);
      setCategory(editingPost.category || 'ব্যবহারবিধি');
      setSummary(editingPost.summary);
      setContent(editingPost.content);
      setImageUrl(editingPost.imageUrl);
      setPublished(editingPost.published);
    } else {
      setTitle('');
      setCategory('ব্যবহারবিধি');
      setSummary('');
      setContent('');
      setImageUrl(STUDIO_IMAGE_PRESETS[0].url);
      setPublished(true);
    }
  }, [open, editingPost]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadProductImage(file, 'products');
      setImageUrl(url);
      showToast('ব্লগের ছবি আপলোড হয়েছে');
    } catch {
      setError('ছবি আপলোড ব্যর্থ হয়েছে। সরাসরি ইমেজ URL দিন বা প্রিসেট ব্যবহার করুন।');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3 || summary.trim().length < 5 || content.trim().length < 10) {
      setError('শিরোনাম, সারসংক্ষেপ এবং বিস্তারিত ব্যবহারবিধি অবশ্যই লিখতে হবে।');
      return;
    }
    setSaving(true);
    try {
      await saveBlogPost(
        {
          title: title.trim(),
          category: category.trim(),
          summary: summary.trim(),
          content: content.trim(),
          imageUrl: imageUrl.trim() || STUDIO_IMAGE_PRESETS[0].url,
          published,
        },
        editingPost?.id
      );
      await onSaved();
      showToast(editingPost ? 'ব্লগ পোস্ট আপডেট হয়েছে' : 'নতুন ব্লগ পোস্ট প্রকাশিত হয়েছে');
      onClose();
    } catch {
      setError('ব্লগ পোস্ট সংরক্ষণ করা যায়নি। অ্যাডমিন অনুমতি যাচাই করুন।');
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
        className="bg-white border border-[#E7E5DE] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E7E5DE] flex items-center justify-between bg-[#FAFAFA] sticky top-0 z-10">
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            {editingPost ? 'ব্লগ পোস্ট সম্পাদনা' : 'নতুন ব্লগ পোস্ট লিখুন'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1A1A1A]"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ব্লগ শিরোনাম *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: সিরাম ব্যবহারের সঠিক নিয়ম..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ক্যাটাগরি *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-white focus:outline-none focus:border-[#1A1A1A]"
              >
                {BLOG_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1A1A1A]">
              কভার ছবি (আপলোড বা URL) *
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs font-mono focus:outline-none focus:border-[#1A1A1A]"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E7E5DE] bg-[#F4F3EE] hover:bg-[#E7E5DE] text-xs font-semibold text-[#1A1A1A] cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}</span>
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
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                    imageUrl === preset.url
                      ? 'border-[#16A34A] bg-[#16A34A]/10 text-[#15803D]'
                      : 'border-[#E7E5DE] text-[#57534E]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              সংক্ষিপ্ত বিবরণ *
            </label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="আর্টিকেলের মূল সারাংশ..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              বিস্তারিত তথ্য ও ব্যবহারবিধি *
            </label>
            <textarea
              rows={6}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="পণ্যের উপকারিতা ও ধাপে ধাপে ব্যবহারের নিয়ম লিখুন..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="h-4 w-4 accent-[#16A34A] rounded"
            />
            <span>ব্লগ পেজে প্রকাশ করুন</span>
          </label>

          <div className="pt-4 border-t border-[#E7E5DE] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E7E5DE] text-sm font-medium text-[#57534E]"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60 transition-colors"
            >
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingPost ? 'আপডেট করুন' : 'পোস্ট করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AdminSlideModalProps {
  open: boolean;
  editingSlide: HeroSlide | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export function AdminSlideModal({
  open,
  editingSlide,
  onClose,
  onSaved,
}: AdminSlideModalProps) {
  const { showToast } = useStore();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState('নতুন কালেকশন');
  const [ctaLabel, setCtaLabel] = useState('এখনই দেখুন');
  const [ctaLink, setCtaLink] = useState('#catalog');
  const [imageUrl, setImageUrl] = useState(STUDIO_IMAGE_PRESETS[5].url);
  const [sortOrder, setSortOrder] = useState('1');
  const [active, setActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (editingSlide) {
      setTitle(editingSlide.title);
      setSubtitle(editingSlide.subtitle);
      setBadge(editingSlide.badge);
      setCtaLabel(editingSlide.ctaLabel);
      setCtaLink(editingSlide.ctaLink);
      setImageUrl(editingSlide.imageUrl);
      setSortOrder(String(editingSlide.sortOrder || 1));
      setActive(editingSlide.active);
    } else {
      setTitle('');
      setSubtitle('');
      setBadge('নতুন কালেকশন');
      setCtaLabel('এখনই দেখুন');
      setCtaLink('#catalog');
      setImageUrl(STUDIO_IMAGE_PRESETS[5].url);
      setSortOrder('1');
      setActive(true);
    }
  }, [open, editingSlide]);

  if (!open) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const url = await uploadProductImage(file, 'products');
      setImageUrl(url);
      showToast('স্লাইডের ছবি আপলোড হয়েছে');
    } catch {
      setError('ছবি আপলোড ব্যর্থ হয়েছে। সরাসরি ইমেজ URL দিন বা প্রিসেট ব্যবহার করুন।');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 2) {
      setError('স্লাইডের শিরোনাম দিন।');
      return;
    }
    setSaving(true);
    try {
      await saveHeroSlide(
        {
          title: title.trim(),
          subtitle: subtitle.trim(),
          badge: badge.trim(),
          ctaLabel: ctaLabel.trim(),
          ctaLink: ctaLink.trim() || '#catalog',
          imageUrl: imageUrl.trim() || STUDIO_IMAGE_PRESETS[5].url,
          sortOrder: Number(sortOrder || 1),
          active,
        },
        editingSlide?.id
      );
      await onSaved();
      showToast(editingSlide ? 'স্লাইড আপডেট হয়েছে' : 'নতুন স্লাইড যোগ হয়েছে');
      onClose();
    } catch {
      setError('স্লাইড সংরক্ষণ করা যায়নি।');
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
        className="bg-white border border-[#E7E5DE] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#E7E5DE] flex items-center justify-between bg-[#FAFAFA] sticky top-0 z-10">
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            {editingSlide ? 'স্লাইড সম্পাদনা' : 'নতুন স্লাইড যোগ করুন'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1A1A1A]"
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

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              স্লাইড শিরোনাম *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: কোরিয়ান অরিজিনাল সিরাম কালেকশন"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              উপ-শিরোনাম / বিবরণ
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="স্লাইডের সংক্ষিপ্ত বর্ণনা..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ট্যাগ / লেবেল
              </label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E7E5DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                বাটন লেখা
              </label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E7E5DE] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                ক্রম (Order)
              </label>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E7E5DE] text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
              বাটন লিংক (যেমন: #catalog অথবা /blog)
            </label>
            <input
              type="text"
              value={ctaLink}
              onChange={(e) => setCtaLink(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E7E5DE] text-xs font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#1A1A1A]">
              স্লাইড ছবি (আপলোড বা URL) *
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs font-mono"
              />
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E7E5DE] bg-[#F4F3EE] hover:bg-[#E7E5DE] text-xs font-semibold text-[#1A1A1A] cursor-pointer whitespace-nowrap">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploading ? 'আপলোড হচ্ছে...' : 'ছবি আপলোড'}</span>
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
                  className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                    imageUrl === preset.url
                      ? 'border-[#16A34A] bg-[#16A34A]/10 text-[#15803D]'
                      : 'border-[#E7E5DE] text-[#57534E]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="h-4 w-4 accent-[#16A34A] rounded"
            />
            <span>হোমপেজ স্লাইডশোতে প্রদর্শন করুন</span>
          </label>

          <div className="pt-4 border-t border-[#E7E5DE] flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#E7E5DE] text-sm font-medium text-[#57534E]"
            >
              বাতিল
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60 transition-colors"
            >
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingSlide ? 'আপডেট করুন' : 'স্লাইড যোগ করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
