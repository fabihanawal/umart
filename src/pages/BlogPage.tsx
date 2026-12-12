import { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BlogPost } from '../types';
import { formatFirestoreDate, formatNumberBn } from '../lib/utils';

export function BlogPage() {
  const { blogs } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('সকল');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  const publishedBlogs = useMemo(() => blogs.filter((b) => b.published), [blogs]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    publishedBlogs.forEach((b) => {
      if (b.category) set.add(b.category);
    });
    return ['সকল', ...Array.from(set)];
  }, [publishedBlogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedBlogs.filter((post) => {
      if (selectedCategory !== 'সকল' && post.category !== selectedCategory) return false;
      if (q) {
        const text = `${post.title} ${post.category} ${post.summary} ${post.content}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [publishedBlogs, selectedCategory, searchQuery]);

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#15803D] mb-2">
          ইউ মার্ট বিউটি ও ব্যবহারবিধি ব্লগ
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
          পণ্যের তথ্য ও সঠিক ব্যবহারবিধি গাইড
        </h1>
        <p className="mt-3 text-base text-[#57534E] leading-relaxed">
          কোরিয়ান সিরাম, ক্লিনজার, হেয়ারকেয়ার ও বডি কেয়ার পণ্যের উপাদান, উপকারিতা এবং
          ধাপে ধাপে ব্যবহারের নিয়মাবলি জানুন।
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#E7E5DE] rounded-xl p-4 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#1A1A1A] text-white'
                  : 'bg-[#F4F3EE] text-[#57534E] hover:text-[#1A1A1A]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="h-4 w-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ব্যবহারবিধি বা পণ্যের নাম লিখুন..."
            aria-label="ব্লগ খুঁজুন"
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#E7E5DE] bg-[#FAFAFA] text-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
      </div>

      {/* Blog Articles Grid */}
      {filteredBlogs.length === 0 ? (
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-12 text-center">
          <BookOpen className="h-10 w-10 text-[#57534E] mx-auto mb-3" />
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            কোনো ব্লগ পোস্ট পাওয়া যায়নি
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E]">
            অন্য ক্যাটাগরি নির্বাচন করুন বা অনুসন্ধানের শব্দ পরিবর্তন করুন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((post) => (
            <article
              key={post.id}
              className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 hover:shadow-md transition-all"
            >
              <button
                type="button"
                onClick={() => setActivePost(post)}
                className="aspect-[4/3] w-full bg-[#F4F3EE] overflow-hidden text-left"
              >
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#57534E] mb-2">
                    <span className="font-semibold text-[#15803D]">{post.category}</span>
                    <span>{formatFirestoreDate(post.updatedAt || post.createdAt)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="text-left w-full"
                  >
                    <h2 className="font-serif text-lg font-semibold text-[#1A1A1A] leading-snug line-clamp-2 hover:text-[#15803D] transition-colors">
                      {post.title}
                    </h2>
                  </button>
                  <p className="mt-2 text-xs text-[#57534E] leading-relaxed line-clamp-3">
                    {post.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F4F3EE] flex items-center justify-between">
                  <span className="text-[11px] text-[#57534E] tabular-nums">
                    পাঠকাল ~{formatNumberBn(Math.max(1, Math.ceil(post.content.length / 400)))} মিনিট
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="text-xs font-semibold text-[#1A1A1A] hover:text-[#16A34A] underline underline-offset-4"
                  >
                    সম্পূর্ণ পড়ুন
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Full Article Modal */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setActivePost(null)}
        >
          <article
            role="dialog"
            aria-modal="true"
            aria-labelledby="blog-modal-title"
            className="bg-white border border-[#E7E5DE] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#F4F3EE]">
              <img
                src={activePost.imageUrl}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="আর্টিকেল বন্ধ করুন"
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/95 text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors shadow-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3 text-xs text-[#57534E]">
                <span className="font-semibold text-[#15803D]">{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span>{formatFirestoreDate(activePost.updatedAt || activePost.createdAt)}</span>
              </div>

              <h2
                id="blog-modal-title"
                className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A] leading-snug"
              >
                {activePost.title}
              </h2>

              <p className="text-sm font-medium text-[#57534E] bg-[#FAFAFA] border border-[#E7E5DE] rounded-lg p-4">
                {activePost.summary}
              </p>

              <div className="text-sm sm:text-[15px] text-[#1A1A1A]/90 leading-relaxed whitespace-pre-line pt-2">
                {activePost.content}
              </div>
            </div>
          </article>
        </div>
      )}
    </main>
  );
}
