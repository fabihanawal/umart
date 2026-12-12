import { BlogPost, HeroSlide, NewsItem } from '../types';

export const SAMPLE_SLIDES: HeroSlide[] = [
  {
    id: 'slide-korean-serums',
    kind: 'slide',
    title: 'কোরিয়ান অরিজিনাল সিরাম কালেকশন',
    subtitle:
      'Cos De BAHA অ্যাজেলাইক অ্যাসিড, সেন্টেলা ও স্যালিসাইলিক অ্যাসিড সিরাম এখন রাজশাহীতেই ১০০% আসল নিশ্চয়তায়।',
    badge: 'কোরিয়ান আমদানি',
    ctaLabel: 'সিরাম দেখুন',
    ctaLink: '#catalog',
    imageUrl: '/src/assets/images/product_korean_serum_1797095526208.jpg',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'slide-usa-cerave',
    kind: 'slide',
    title: 'আমেরিকান CeraVe স্কিনকেয়ার সলিউশন',
    subtitle:
      'সংবেদনশীল ও তৈলাক্ত ত্বকের জন্য ডার্মাটোলজিস্ট-পরীক্ষিত Renewing SA Cleanser ও Oil Control Gel-Cream।',
    badge: 'USA অরিজিনাল',
    ctaLabel: 'কালেকশন দেখুন',
    ctaLink: '#catalog',
    imageUrl: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'slide-haircare-fino',
    kind: 'slide',
    title: 'প্রিমিয়াম হেয়ারকেয়ার ও অ্যান্টি-হেয়ারফল থেরাপি',
    subtitle:
      'জাপানিজ Fino Premium Touch এবং ইন্ডিয়ান WishCare ও Mamaearth রোজমেরি শ্যাম্পুতে চুল হোক রেশমি ও মজবুত।',
    badge: 'হেয়ারকেয়ার স্পেশাল',
    ctaLabel: 'শ্যাম্পু দেখুন',
    ctaLink: '#catalog',
    imageUrl: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'slide-thai-bodycare',
    kind: 'slide',
    title: 'থাইল্যান্ড ও আমেরিকান বডি কেয়ার ও পারফিউম',
    subtitle:
      'Fairy Scrub Gluta Soap, Dove বডি স্ক্রাব এবং Nirvana পারফিউম কালেকশনে প্রতিদিনের উজ্জ্বলতা।',
    badge: 'নতুন স্টক',
    ctaLabel: 'এখনই কিনুন',
    ctaLink: '#catalog',
    imageUrl: '/src/assets/images/product_bodycare_scrub_1797095527954.jpg',
    sortOrder: 4,
    active: true,
  },
];

export const SAMPLE_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    kind: 'news',
    text: 'নতুন স্টক এসেছে: Cos De BAHA Azelaic Acid 10% (AC) এবং Centella HA (CH) সিরাম এখন ডেলিভারির জন্য প্রস্তুত!',
    type: 'updated',
    active: true,
  },
  {
    id: 'news-2',
    kind: 'news',
    text: 'আপকামিং পণ্য: আগামী সপ্তাহে আসছে COSRX Advanced Snail 96 Mucin Power Essence ও Beauty of Joseon সানস্ক্রিন।',
    type: 'upcoming',
    active: true,
  },
  {
    id: 'news-3',
    kind: 'news',
    text: 'মূল্য আপডেট: Fino Premium Touch Shampoo এবং WishCare Multi-Peptide শ্যাম্পুতে চলছে বিশেষ ছাড়!',
    type: 'updated',
    active: true,
  },
  {
    id: 'news-4',
    kind: 'news',
    text: 'আপকামিং প্রি-অর্ডার: থাইল্যান্ডের নতুন Gluta Collagen বডি লোশন ও জাপানিজ Hada Labo হাইড্রেটিং লোশন শীঘ্রই যুক্ত হচ্ছে।',
    type: 'upcoming',
    active: true,
  },
  {
    id: 'news-5',
    kind: 'news',
    text: 'রাজশাহী শহরের ভেতরে একই দিনে হোম ডেলিভারি মাত্র ৳৬০ এবং সারাদেশে ক্যাশ অন ডেলিভারি সুবিধা।',
    type: 'updated',
    active: true,
  },
];

export const SAMPLE_BLOGS: BlogPost[] = [
  {
    id: 'blog-azelaic-salicylic-guide',
    kind: 'blog',
    title: 'কোরিয়ান সিরাম ব্যবহারের সঠিক নিয়ম: Azelaic Acid (AC) বনাম Salicylic Acid (S4)',
    category: 'ব্যবহারবিধি',
    summary:
      'ব্রণের দাগ ও লালচে ভাব কমাতে Azelaic Acid এবং ব্ল্যাকহেডস দূর করতে Salicylic Acid কীভাবে ধাপে ধাপে ব্যবহার করবেন তা জানুন।',
    content: `কোরিয়ান ব্র্যান্ড Cos De BAHA-এর সিরামগুলো বাংলাদেশে অত্যন্ত জনপ্রিয়, তবে সঠিক ফলাফল পেতে এগুলোর ব্যবহারবিধি জানা জরুরি।\n\n১. মুখ পরিষ্কার করা: প্রথমে ত্বকের ধরন অনুযায়ী COSRX বা CeraVe ক্লিনজার দিয়ে মুখ ধুয়ে হালকা মুছে নিন।\n\n২. Azelaic Acid 10% (AC) ব্যবহার: ব্রণের লালচে দাগ, মেসতা বা অসম ত্বক মসৃণ করতে সপ্তাহে ৩-৪ দিন রাতে ২-৩ ফোঁটা মুখে লাগান। এটি সংবেদনশীল ত্বকেও আরামদায়ক।\n\n৩. Salicylic Acid 4% (S4) ব্যবহার: এটি উচ্চমাত্রার BHA এক্সফোলিয়েন্ট। তাই সপ্তাহে মাত্র ২ রাত ব্যবহার করুন—বিশেষ করে নাক ও টি-জোনের ব্ল্যাকহেডস এবং পোরস পরিষ্কারের জন্য। AC এবং S4 একই রাতে ব্যবহার না করাই ভালো।\n\n৪. ময়েশ্চারাইজার ও সানস্ক্রিন: সিরাম শোষণ হওয়ার পর ত্বকে CeraVe Oil Control Gel-Cream বা Medicube Capsule Cream ব্যবহার করুন এবং দিনের বেলায় অবশ্যই সানস্ক্রিন লাগান।`,
    imageUrl: '/src/assets/images/product_korean_serum_1797095526208.jpg',
    published: true,
  },
  {
    id: 'blog-cerave-oily-skin-routine',
    kind: 'blog',
    title: 'তৈলাক্ত ও ব্রণপ্রবণ ত্বকের জন্য CeraVe ও COSRX ডেইলি রুটিন',
    category: 'ত্বকের যত্ন',
    summary:
      'আমেরিকান CeraVe SA Cleanser এবং Oil Control Gel-Cream ব্যবহার করে কীভাবে তেলতেলে ভাব ছাড়াই ত্বকের ব্যারিয়ার সুস্থ রাখবেন।',
    content: `বাংলাদেশের আর্দ্র আবহাওয়ায় তৈলাক্ত ত্বকের যত্নে সবচেয়ে বড় ভুল হলো অতিরিক্ত কড়া ফেসওয়াশ ব্যবহার করা, যা ত্বকের প্রাকৃতিক আর্দ্রতা নষ্ট করে।\n\nসকালের রুটিন:\n• ধাপ ১: COSRX Salicylic Acid Daily Gentle Cleanser দিয়ে ৩০ সেকেন্ড হালকা ম্যাসাজ করে ধুয়ে ফেলুন।\n• ধাপ ২: হালকা ভেজা ত্বকে Cos De BAHA Centella HA (CH) সিরাম ব্যবহার করুন।\n• ধাপ ৩: CeraVe Oil Control Moisturizing Gel-Cream লাগিয়ে সানস্ক্রিন ব্যবহার করুন।\n\nরাতের রুটিন:\n• CeraVe Renewing SA Cleanser ত্বকের মৃত কোষ দূর করে। সপ্তাহে ৩-৪ রাত এটি ব্যবহার করে এরপর হাইড্রেটিং ময়েশ্চারাইজার লাগান। নিয়মিত ২-৪ সপ্তাহে ত্বকের টেক্সচার স্পষ্টভাবে মসৃণ হবে।`,
    imageUrl: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
    published: true,
  },
  {
    id: 'blog-hairfall-fino-wishcare-guide',
    kind: 'blog',
    title: 'চুল পড়া কমাতে এবং ড্যামেজড চুল মেরামতে Fino ও WishCare ব্যবহারের গাইড',
    category: 'চুলের যত্ন',
    summary:
      'রুক্ষ চুল রেশমি করতে জাপানিজ Fino এবং চুলের গোড়া মজবুত করতে WishCare ও Mamaearth রোজমেরি শ্যাম্পু ব্যবহারের সঠিক পদ্ধতি।',
    content: `চুলের দুটি প্রধান সমস্যা—একটি হলো গোড়া দুর্বল হয়ে চুল পড়া, অন্যটি হলো চুলের ডগা রুক্ষ ও প্রাণহীন হয়ে যাওয়া।\n\n• চুল পড়া রোধে: সপ্তাহে ৩ দিন WishCare Multi-Peptide অথবা Mamaearth Rosemary Anti-Hair Fall শ্যাম্পু সরাসরি স্ক্যাল্পে আলতোভাবে ১-২ মিনিট ম্যাসাজ করে ধুয়ে ফেলুন।\n• চুল নরম ও রেশমি করতে: Fino Premium Touch Shampoo ব্যবহার করে চুলের মাঝখান থেকে ডগা পর্যন্ত কন্ডিশনার বা হেয়ার মাস্ক ব্যবহার করুন।\n• বাড়তি টিপস: ভেজা চুল কখনোই গামছা বা তোয়ালে দিয়ে জোরে ঘষবেন না এবং চুলের সম্পূর্ণ যত্নে পর্যাপ্ত পানি পান করুন।`,
    imageUrl: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
    published: true,
  },
];
