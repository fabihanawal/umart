import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNumberBn } from '../lib/utils';

export function Header() {
  const { cartCount, setIsCartOpen, settings } = useStore();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { label: 'দোকান', to: '/' },
    { label: 'ব্লগ', to: '/blog' },
    { label: 'অর্ডার ট্র্যাক', to: '/track' },
    { label: 'যোগাযোগ', to: '/contact' },
    { label: 'অ্যাডমিন', to: '/admin' },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-[#E7E5DE]">
      {settings.announcementActive && settings.announcementText && !bannerDismissed && (
        <div className="bg-[#1A1A1A] text-[#FAFAFA] h-9 px-4 flex items-center justify-between text-xs">
          <div className="w-5 shrink-0" />
          <p className="truncate text-center font-medium tracking-wide">
            {settings.announcementText}
          </p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="বিজ্ঞপ্তি বন্ধ করুন"
            className="text-[#FAFAFA]/70 hover:text-white p-1 shrink-0 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand lockup */}
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A] rounded"
        >
          <img
            src="/assets/aistudio/FB_IMG_1797094193709_715983cf.jpg"
            alt="ইউ মার্ট লোগো"
            className="h-10 w-10 rounded-lg object-cover border border-[#D4AF37]/40 shrink-0"
          />
          <span className="font-serif text-xl font-bold tracking-tight text-[#1A1A1A]">
            ইউ মার্ট
          </span>
        </Link>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="প্রধান নেভিগেশন"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                isActive(link.to)
                  ? 'text-[#1A1A1A] border-[#D4AF37]'
                  : 'text-[#57534E] border-transparent hover:text-[#1A1A1A] hover:border-[#D4AF37]/50'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: Primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`ব্যাগে ${formatNumberBn(cartCount)}টি পণ্য রয়েছে`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium hover:bg-[#2F2F2F] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="h-4 w-4 text-[#D4AF37]" />
            <span>ব্যাগ</span>
            <span className="tabular-nums font-mono text-xs bg-[#D4AF37] text-[#1A1A1A] font-semibold px-1.5 py-0.5 rounded">
              {formatNumberBn(cartCount)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="নেভিগেশন মেনু খুলুন"
            className="md:hidden p-2 rounded-lg border border-[#E7E5DE] text-[#1A1A1A] hover:bg-[#F4F3EE] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E7E5DE] bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                isActive(link.to)
                  ? 'bg-[#F4F3EE] text-[#1A1A1A]'
                  : 'text-[#57534E] hover:bg-[#FAFAFA] hover:text-[#1A1A1A]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
