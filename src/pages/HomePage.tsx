import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PRODUCT_CATEGORIES } from '../data/sampleProducts';
import { Product, ProductCategory } from '../types';
import {
  CATEGORY_LABELS_BN,
  formatBDT,
  formatNumberBn,
  getEffectivePrice,
  ORIGIN_LABELS_BN,
} from '../lib/utils';
import { STORE_WHATSAPP } from '../lib/firebase';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { HeroSlideshow } from '../components/HeroSlideshow';

const ORIGIN_FILTERS = ['All', 'Korea', 'Thailand', 'USA', 'China', 'India', 'Imported'] as const;

export function HomePage() {
  const { products, loadingProducts, settings } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedOrigin, setSelectedOrigin] = useState<(typeof ORIGIN_FILTERS)[number]>('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return ['All', ...Array.from(set).sort()];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (selectedOrigin !== 'All') {
          if (selectedOrigin === 'Imported') {
            if (
              p.origin !== 'Imported' &&
              p.origin !== 'Japan/Imported' &&
              p.origin !== 'Malaysia/Imported'
            ) {
              return false;
            }
          } else if (p.origin !== selectedOrigin) {
            return false;
          }
        }
        if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
        if (getEffectivePrice(p) > maxPrice) return false;
        if (q) {
          const haystack = `${p.title} ${p.brand} ${p.category} ${p.origin} ${p.descriptionEn} ${p.descriptionBn}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return getEffectivePrice(a) - getEffectivePrice(b);
        if (sortBy === 'price-desc') return getEffectivePrice(b) - getEffectivePrice(a);
        return Number(b.featured) - Number(a.featured);
      });
  }, [products, searchQuery, selectedCategory, selectedOrigin, selectedBrand, maxPrice, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedOrigin('All');
    setSelectedBrand('All');
    setMaxPrice(5000);
    setSortBy('featured');
  };

  return (
    <main>
      <HeroSlideshow />

      {/* Section 1: Split Storefront Hero */}
      <section className="border-b border-[#E7E5DE] bg-white mt-4">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider text-[#15803D] mb-3">
              ইউ মার্ট · আপনার প্রয়োজনের যত্নে · রাজশাহী
            </p>
            <h1 className="font-serif text-[clamp(2rem,3.6vw,3.15rem)] font-bold text-[#1A1A1A] leading-[1.2] tracking-tight text-balance">
              থাইল্যান্ড, কোরিয়া, আমেরিকা, চীন ও ভারতের ১০০% আসল স্কিনকেয়ার
            </h1>
            <p className="mt-4 text-[15px] sm:text-base text-[#57534E] leading-relaxed max-w-xl">
              রাজশাহীর বিশ্বস্ত আমদানিকৃত স্কিনকেয়ার, হেয়ারকেয়ার, বডি কেয়ার ও কসমেটিকস
              স্টোর। প্রতিটি পণ্য ১০০% আসল, যাচাইকৃত এবং প্রিমিয়াম মানসম্পন্ন।
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] transition-colors"
              >
                <span>কালেকশন দেখুন</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/track"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E7E5DE] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F4F3EE] transition-colors"
              >
                <Truck className="h-4 w-4 text-[#B59024]" />
                <span>অর্ডার ট্র্যাক করুন</span>
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E7E5DE] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="flex items-center gap-2 text-[#1A1A1A] font-medium">
                <ShieldCheck className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>১০০% আসল পণ্য</span>
              </div>
              <div className="flex items-center gap-2 text-[#1A1A1A] font-medium">
                <Truck className="h-4 w-4 text-[#B59024] shrink-0" />
                <span>রাজশাহীতে দ্রুত ডেলিভারি ({formatBDT(settings.insideRajshahiCharge)})</span>
              </div>
              <div className="flex items-center gap-2 text-[#1A1A1A] font-medium">
                <MessageCircle className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>সারাদেশে ক্যাশ অন ডেলিভারি</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] rounded-2xl overflow-hidden border border-[#E7E5DE] bg-[#F4F3EE]">
              <img
                src="/src/assets/images/hero_skincare_editorial_1797095524115.jpg"
                alt="ইউ মার্ট রাজশাহীর আমদানিকৃত কোরিয়ান, আমেরিকান ও থাই স্কিনকেয়ার পণ্যসমূহ"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#D4AF37]">
                    শপ ৮৪/৮৫, নিউ মার্কেট, বোয়ালিয়া, রাজশাহী
                  </p>
                  <p className="text-sm font-semibold">
                    প্রিমিয়াম · আসল · বিশ্বস্ত আমদানি
                  </p>
                </div>
                <a
                  href={`https://wa.me/${STORE_WHATSAPP}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 px-3.5 py-2 rounded-lg bg-white text-[#1A1A1A] text-xs font-semibold hover:bg-[#D4AF37] transition-colors whitespace-nowrap"
                >
                  হোয়াটসঅ্যাপ ০১৭১২৫৫৮৮০২
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Smart Filtering & Catalog Grid */}
      <section id="catalog" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              আমাদের পণ্যের সম্ভার
            </h2>
            <p className="mt-1 text-sm text-[#57534E]">
              ক্যাটাগরি, উৎপত্তির দেশ, ব্র্যান্ড ও বাজেট অনুযায়ী সহজেই পণ্য খুঁজুন।
            </p>
          </div>
          <p className="text-xs font-medium text-[#57534E] tabular-nums">
            মোট {formatNumberBn(products.length)}টি পণ্যের মধ্যে {formatNumberBn(filteredProducts.length)}টি দেখানো হচ্ছে
          </p>
        </div>

        {/* Search + Category + Origin + Price Filter Controls */}
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 relative">
              <Search className="h-4 w-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="সিরাম, ক্লিনজার, শ্যাম্পু, CeraVe, Cos De BAHA বা বাংলায় খুঁজুন..."
                aria-label="পণ্য খুঁজুন"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                aria-label="ব্র্যান্ড অনুযায়ী ফিল্টার"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none focus:border-[#1A1A1A]"
              >
                {availableBrands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand === 'All' ? 'সকল ব্র্যান্ড' : brand}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')
                }
                aria-label="পণ্য সাজান"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm bg-[#FAFAFA] focus:bg-white focus:outline-none focus:border-[#1A1A1A]"
              >
                <option value="featured">জনপ্রিয় প্রথম</option>
                <option value="price-asc">কম থেকে বেশি দাম</option>
                <option value="price-desc">বেশি থেকে কম দাম</option>
              </select>
            </div>

            <div className="lg:col-span-2 flex items-center gap-2 px-3 py-2 rounded-lg border border-[#E7E5DE] bg-[#FAFAFA]">
              <SlidersHorizontal className="h-4 w-4 text-[#57534E] shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between text-[11px] font-medium text-[#57534E]">
                  <span>সর্বোচ্চ</span>
                  <span className="tabular-nums text-[#1A1A1A] font-semibold">
                    {formatBDT(maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={5000}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  aria-label="সর্বোচ্চ মূল্যের সীমা"
                  className="w-full accent-[#16A34A] cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Category Segmented Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F4F3EE]">
            <span className="text-xs font-semibold text-[#57534E] mr-1">ক্যাটাগরি:</span>
            {(['All', ...PRODUCT_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#1A1A1A] text-white'
                    : 'bg-[#F4F3EE] text-[#57534E] hover:text-[#1A1A1A]'
                }`}
              >
                {cat === 'All' ? 'সকল ক্যাটাগরি' : CATEGORY_LABELS_BN[cat]}
              </button>
            ))}
          </div>

          {/* Country of Origin Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#57534E] mr-1">উৎপত্তির দেশ:</span>
            {ORIGIN_FILTERS.map((origin) => (
              <button
                key={origin}
                type="button"
                onClick={() => setSelectedOrigin(origin)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedOrigin === origin
                    ? 'bg-[#16A34A] text-white'
                    : 'border border-[#E7E5DE] text-[#57534E] hover:text-[#1A1A1A] hover:bg-[#FAFAFA]'
                }`}
              >
                {origin === 'All'
                  ? 'সকল দেশ'
                  : ORIGIN_LABELS_BN[origin] || origin}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loadingProducts && products.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E7E5DE] rounded-xl h-96 animate-pulse"
              />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E7E5DE] rounded-xl p-12 text-center">
            <h3 className="font-serif text-xl font-semibold text-[#1A1A1A]">
              কোনো পণ্য খুঁজে পাওয়া যায়নি
            </h3>
            <p className="mt-2 text-sm text-[#57534E]">
              অনুসন্ধানের শব্দ পরিবর্তন করুন অথবা দেশ ও মূল্যের ফিল্টার রিসেট করুন।
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium hover:bg-[#16A34A] transition-colors"
            >
              সব ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Storefront Promise & Rajshahi Visit */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="bg-[#F4F3EE] border border-[#E7E5DE] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#B59024]">
              আমাদের শোরুম ভিজিট করুন
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
              রাজশাহী ও সারাদেশের স্কিনকেয়ার প্রেমীদের বিশ্বস্ত ঠিকানা
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed max-w-2xl">
              আপনার ত্বকের ধরন অনুযায়ী কোন সিরাম বা ক্লিনজার মানানসই তা বুঝতে পারছেন না?
              সরাসরি চলে আসুন{' '}
              <strong className="text-[#1A1A1A]">
                ইউ মার্ট, শপ ৮৪/৮৫, নিউ মার্কেট, বোয়ালিয়া, রাজশাহী
              </strong>{' '}
              অথবা পরামর্শের জন্য আমাদের হোয়াটসঅ্যাপ ডেস্কে মেসেজ করুন।
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1A1A1A]">
              <MapPin className="h-4 w-4 text-[#16A34A] shrink-0" />
              <span>শপ ৮৪/৮৫, নিউ মার্কেট, বোয়ালিয়া, রাজশাহী</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${STORE_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>হোয়াটসঅ্যাপে চ্যাট করুন</span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#E7E5DE] text-[#1A1A1A] text-sm font-semibold hover:bg-[#FAFAFA] transition-colors"
              >
                <span>দোকানের তথ্য</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </main>
  );
}
