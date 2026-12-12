import { Clock, MapPin, MessageCircle, Phone, ShieldCheck, Share2, Truck } from 'lucide-react';
import {
  STORE_PHONE_DISPLAY,
  STORE_WHATSAPP,
} from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import { formatBDT } from '../lib/utils';
import { SocialLinks } from '../components/SocialLinks';

export function ContactPage() {
  const { settings } = useStore();

  return (
    <main className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#15803D] mb-2">
          সরাসরি আসুন অথবা মেসেজ করুন
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
          ইউ মার্ট রাজশাহী শোরুম
        </h1>
        <p className="mt-3 text-base text-[#57534E] leading-relaxed">
          কোরিয়া, থাইল্যান্ড, আমেরিকা, চীন ও ভারত থেকে আমদানিকৃত ১০০% আসল স্কিনকেয়ার,
          হেয়ারকেয়ার, বডি কেয়ার ও কসমেটিকস আমরা পৌঁছে দিচ্ছি রাজশাহী এবং সারাদেশে।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E7E5DE] rounded-2xl p-7 space-y-6">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#F4F3EE] text-[#16A34A]">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A]">দোকানের ঠিকানা</h2>
              <p className="mt-1 text-sm text-[#57534E] leading-relaxed">
                ইউ মার্ট, শপ ৮৪/৮৫, নিউ মার্কেট, বোয়ালিয়া, রাজশাহী
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#F4F3EE] text-[#B59024]">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A]">ফোন ও হোয়াটসঅ্যাপ ডেস্ক</h2>
              <p className="mt-1 text-sm text-[#57534E] tabular-nums">
                <a
                  href={`tel:${STORE_PHONE_DISPLAY}`}
                  className="hover:text-[#1A1A1A] underline underline-offset-4"
                >
                  ০১৭১২৫৫৮৮০২ ({STORE_PHONE_DISPLAY})
                </a>
              </p>
              <a
                href={`https://wa.me/${STORE_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>হোয়াটসঅ্যাপে মেসেজ করুন</span>
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-[#F4F3EE] text-[#1A1A1A]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A]">খোলা থাকার সময়</h2>
              <p className="mt-1 text-sm text-[#57534E]">
                শনিবার – বৃহস্পতিবার: সকাল ১০:০০ – রাত ৯:৩০
                <br />
                শুক্রবার: বিকাল ৩:০০ – রাত ৯:৩০
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#F4F3EE] border border-[#E7E5DE] rounded-2xl p-7 space-y-6">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-white text-[#16A34A] border border-[#E7E5DE]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A]">ডেলিভারি ও শিপিং চার্জ</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-[#57534E]">
                <li>
                  • রাজশাহী শহরের ভেতরে:{' '}
                  <strong className="text-[#1A1A1A] tabular-nums">
                    {formatBDT(settings.insideRajshahiCharge)}
                  </strong>{' '}
                  (একই দিনে বা পরদিন ডেলিভারি)
                </li>
                <li>
                  • রাজশাহীর বাইরে / সারাদেশ:{' '}
                  <strong className="text-[#1A1A1A] tabular-nums">
                    {formatBDT(settings.outsideRajshahiCharge)}
                  </strong>{' '}
                  (স্টেডফাস্ট / পাঠাও / রেডএক্স-এর মাধ্যমে ক্যাশ অন ডেলিভারি)
                </li>
              </ul>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-white text-[#B59024] border border-[#E7E5DE]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A]">১০০% আসল পণ্যের নিশ্চয়তা</h2>
              <p className="mt-1 text-sm text-[#57534E] leading-relaxed">
                ইউ মার্টের প্রতিটি সিরাম, ক্লিনজার, শ্যাম্পু ও কসমেটিকস ব্যাচ-কোড যাচাইকৃত।
                আমরা কখনোই নকল বা কপি পণ্য বিক্রি করি না।
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 pt-2 border-t border-[#E7E5DE]">
            <div className="p-2.5 rounded-lg bg-white text-[#1A1A1A] border border-[#E7E5DE]">
              <Share2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-[#1A1A1A] mb-2.5">সামাজিক যোগাযোগ মাধ্যম</h2>
              <SocialLinks variant="light" showLabels />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
