import { Link } from 'react-router-dom';
import { Heart, MapPin, Phone, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  STORE_PHONE_DISPLAY,
  STORE_WHATSAPP,
} from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { formatBDT, formatNumberBn } from '../lib/utils';
import { SocialLinks } from './SocialLinks';

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="bg-[#1A1A1A] text-[#FAFAFA] border-t border-[#2E2E2E] mt-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/assets/aistudio/FB_IMG_1797094193709_715983cf.jpg"
                alt="ইউ মার্ট — আপনার প্রয়োজনের যত্নে"
                className="h-12 w-12 rounded-lg object-cover border border-[#D4AF37]/40"
              />
              <div>
                <h2 className="font-serif text-xl font-bold text-white">ইউ মার্ট (U Mart)</h2>
                <p className="text-xs text-[#D4AF37] font-medium">আপনার প্রয়োজনের যত্নে</p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              থাইল্যান্ড, কোরিয়া, আমেরিকা, চীন ও ভারতের ১০০% আসল আমদানিকৃত স্কিনকেয়ার,
              হেয়ারকেয়ার, বডি কেয়ার ও কসমেটিকস — প্রিমিয়াম, আসল ও বিশ্বস্ত।
            </p>
            <div className="mt-5">
              <p className="text-xs font-semibold text-[#D4AF37] tracking-wide mb-2.5">
                সামাজিক যোগাযোগ মাধ্যম
              </p>
              <SocialLinks variant="dark" />
            </div>
          </div>

          {/* Store Location & Contact */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#D4AF37] tracking-wide">
              রাজশাহী শোরুম ও যোগাযোগ
            </h3>
            <div className="flex items-start gap-2.5 text-sm text-white/80">
              <MapPin className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>ইউ মার্ট, শপ ৮৪/৮৫, নিউ মার্কেট, বোয়ালিয়া, রাজশাহী</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white/80">
              <Phone className="h-4 w-4 text-[#D4AF37] shrink-0" />
              <a
                href={`tel:${STORE_PHONE_DISPLAY}`}
                className="tabular-nums hover:text-white transition-colors"
              >
                ০১৭১২৫৫৮৮০২ ({STORE_PHONE_DISPLAY})
              </a>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-white/80">
              <MessageCircle className="h-4 w-4 text-[#16A34A] shrink-0" />
              <a
                href={`https://wa.me/${STORE_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                হোয়াটসঅ্যাপ অর্ডার ডেস্ক (০১৭১২৫৫৮৮০২)
              </a>
            </div>
          </div>

          {/* Delivery & Navigation */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#D4AF37] tracking-wide">
              ডেলিভারি চার্জ ও লিংকসমূহ
            </h3>
            <div className="text-sm text-white/80 space-y-1.5">
              <p className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#16A34A] shrink-0" />
                <span>
                  রাজশাহী শহরের ভেতরে:{' '}
                  <strong className="text-white tabular-nums">
                    {formatBDT(settings.insideRajshahiCharge)}
                  </strong>
                </span>
              </p>
              <p className="pl-6 text-white/75">
                সারাদেশে ক্যাশ অন ডেলিভারি:{' '}
                <strong className="text-white tabular-nums">
                  {formatBDT(settings.outsideRajshahiCharge)}
                </strong>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/75">
              <Link to="/" className="hover:text-white transition-colors">
                পণ্য তালিকা
              </Link>
              <Link to="/blog" className="hover:text-white transition-colors">
                ব্লগ ও ব্যবহারবিধি
              </Link>
              <Link to="/track" className="hover:text-white transition-colors">
                অর্ডার ট্র্যাক
              </Link>
              <Link to="/contact" className="hover:text-white transition-colors">
                যোগাযোগ
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                অ্যাডমিন প্যানেল
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>&copy; {formatNumberBn(new Date().getFullYear())} ইউ মার্ট রাজশাহী। সর্বস্বত্ব সংরক্ষিত।</p>
          <p className="inline-flex items-center gap-1.5 text-white/75">
            <span>সাইট ডেভেলপার: RSTSBD</span>
            <Heart className="h-3.5 w-3.5 text-[#DC2626] fill-[#DC2626] inline shrink-0" aria-hidden="true" />
          </p>
        </div>
      </div>
    </footer>
  );
}
