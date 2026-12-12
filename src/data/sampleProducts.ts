import { Product } from '../types';

export const PRODUCT_CATEGORIES = [
  'Skincare',
  'Haircare',
  'Body Care',
  'Cosmetics & Perfumes',
  'Oral & Personal Care',
] as const;

export const PRODUCT_ORIGINS = [
  'Korea',
  'Thailand',
  'USA',
  'China',
  'India',
  'Japan/Imported',
  'Malaysia/Imported',
  'Imported',
] as const;

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'কোরিয়ান সিরাম ও এসেন্স',
    url: '/src/assets/images/product_korean_serum_1797095526208.jpg',
  },
  {
    label: 'ডার্মাটোলজিক্যাল ক্লিনজার ও জেল',
    url: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
  },
  {
    label: 'লাক্সারি স্যালন হেয়ারকেয়ার',
    url: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
  },
  {
    label: 'বডি ওয়াশ, স্ক্রাব ও সোপ',
    url: '/src/assets/images/product_bodycare_scrub_1797095527954.jpg',
  },
  {
    label: 'পারফিউম ও লিকুইড লিপস্টিক',
    url: '/src/assets/images/product_cosmetics_perfume_1797095527875.jpg',
  },
  {
    label: 'এডিটোরিয়াল স্কিনকেয়ার কালেকশন',
    url: '/src/assets/images/hero_skincare_editorial_1797095524115.jpg',
  },
];

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 'cos-de-baha-ac-azelaic',
    title: 'Cos De BAHA Azelaic Acid 10% Serum (AC)',
    brand: 'Cos De BAHA',
    category: 'Skincare',
    origin: 'Korea',
    price: 1350,
    discountPrice: 1180,
    stock: 24,
    imageUrl: '/src/assets/images/product_korean_serum_1797095526208.jpg',
    descriptionEn:
      'Authentic Korean 10% Azelaic Acid serum formulated with Niacinamide and Hyaluronic Acid to calm redness, fade post-acne marks, and refine uneven texture.',
    descriptionBn:
      'কোরিয়ান অরিজিনাল অ্যাজেলাইক অ্যাসিড ১০% সিরাম (AC)—ব্রণের দাগ, লালচে ভাব ও অসম ত্বক মসৃণ করতে কার্যকর।',
    featured: true,
  },
  {
    id: 'cos-de-baha-ch-centella',
    title: 'Cos De BAHA Centella HA Serum (CH)',
    brand: 'Cos De BAHA',
    category: 'Skincare',
    origin: 'Korea',
    price: 1290,
    discountPrice: 1120,
    stock: 19,
    imageUrl: '/src/assets/images/product_korean_serum_1797095526208.jpg',
    descriptionEn:
      'Soothing Centella Asiatica and Hyaluronic Acid serum from South Korea that repairs compromised skin barriers and delivers deep lightweight hydration.',
    descriptionBn:
      'কোরিয়ান সেন্টেলা ও হায়ালুরোনিক অ্যাসিড সিরাম (CH)—সংবেদনশীল ত্বকের সুরক্ষা ও গভীর আর্দ্রতা নিশ্চিত করে।',
    featured: true,
  },
  {
    id: 'cos-de-baha-s4-salicylic',
    title: 'Cos De BAHA Salicylic Acid 4% Serum (S4)',
    brand: 'Cos De BAHA',
    category: 'Skincare',
    origin: 'Korea',
    price: 1390,
    discountPrice: 1220,
    stock: 16,
    imageUrl: '/src/assets/images/product_korean_serum_1797095526208.jpg',
    descriptionEn:
      'High-strength 4% BHA exfoliating serum targeting stubborn blackheads, congested pores, and excess sebum without stripping skin moisture.',
    descriptionBn:
      'কোরিয়ান স্যালিসাইলিক অ্যাসিড ৪% বিএইচএ সিরাম (S4)—ব্ল্যাকহেডস, পোরস ও অতিরিক্ত তেল নিয়ন্ত্রণ করে।',
    featured: false,
  },
  {
    id: 'cerave-renewing-sa-cleanser',
    title: 'CeraVe Renewing SA Cleanser',
    brand: 'CeraVe',
    category: 'Skincare',
    origin: 'USA',
    price: 2250,
    discountPrice: 1990,
    stock: 14,
    imageUrl: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
    descriptionEn:
      'USA dermatologist-developed gentle salicylic acid foaming cleanser with 3 essential ceramides, niacinamide, and vitamin D to smooth rough, bumpy skin.',
    descriptionBn:
      'আমেরিকান অরিজিনাল সেরাভি রিনিউয়িং এসএ ক্লিনজার—ত্বক রুক্ষতা ছাড়াই গভীরভাবে পরিষ্কার ও মসৃণ রাখে।',
    featured: true,
  },
  {
    id: 'cerave-oil-control-gel-cream',
    title: 'CeraVe Oil Control Moisturizing Gel-Cream',
    brand: 'CeraVe',
    category: 'Skincare',
    origin: 'USA',
    price: 2150,
    discountPrice: 0,
    stock: 12,
    imageUrl: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
    descriptionEn:
      'Lightweight, non-comedogenic oil-absorbing moisturizing gel-cream for combination to oily skin with niacinamide, hyaluronic acid, and ceramides.',
    descriptionBn:
      'তৈলাক্ত ও মিশ্র ত্বকের জন্য সেরাভি অয়েল কন্ট্রোল জেল-ক্রিম—তেলতেলে ভাব ছাড়াই সারাদিন আর্দ্রতা ধরে রাখে।',
    featured: true,
  },
  {
    id: 'medicube-collagen-niacinamide-cream',
    title: 'Medicube Collagen / Niacinamide Capsule Cream',
    brand: 'Medicube',
    category: 'Skincare',
    origin: 'Korea',
    price: 2650,
    discountPrice: 2380,
    stock: 11,
    imageUrl: '/src/assets/images/hero_skincare_editorial_1797095524115.jpg',
    descriptionEn:
      'Dual-texture Korean collagen and niacinamide capsule moisturizer designed to boost elasticity, brighten dull tone, and lock in glass-skin radiance.',
    descriptionBn:
      'কোরিয়ান মেডিকিউব কোলাজেন ও নিয়াসিনামাইড ক্যাপসুল ক্রিম—ত্বকের উজ্জ্বলতা ও টানটান ভাব বাড়ায়।',
    featured: true,
  },
  {
    id: 'cosrx-salicylic-daily-cleanser',
    title: 'COSRX Salicylic Acid Daily Gentle Cleanser',
    brand: 'COSRX',
    category: 'Skincare',
    origin: 'Korea',
    price: 1050,
    discountPrice: 890,
    stock: 30,
    imageUrl: '/src/assets/images/product_cerave_cleanser_1797095527337.jpg',
    descriptionEn:
      'Iconic Korean daily facial cleanser infused with 0.5% salicylic acid and tea tree leaf oil to gently clear impurities and prevent breakouts.',
    descriptionBn:
      'কোরিয়ান কসআরএক্স স্যালিসাইলিক অ্যাসিড ডেইলি ক্লিনজার—প্রতিদিনের ব্যবহারে ব্রণ ও অতিরিক্ত সিবাম কমায়।',
    featured: false,
  },
  {
    id: 'fino-premium-touch-shampoo',
    title: 'Fino Premium Touch Shampoo',
    brand: 'Shiseido Fino',
    category: 'Haircare',
    origin: 'Japan/Imported',
    price: 1650,
    discountPrice: 1480,
    stock: 15,
    imageUrl: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
    descriptionEn:
      'Imported salon-grade reparative shampoo enriched with royal jelly EX and lipidure to restore shine, softness, and manageability to dry or treated hair.',
    descriptionBn:
      'ইম্পোর্টেড ফিনো প্রিমিয়াম টাচ শ্যাম্পু—রুক্ষ ও ড্যামেজড চুলকে রেশমি ও উজ্জ্বল করে তোলে।',
    featured: true,
  },
  {
    id: 'wishcare-multi-peptide-shampoo',
    title: 'WishCare Multi-Peptide Anti-Hairfall Shampoo',
    brand: 'WishCare',
    category: 'Haircare',
    origin: 'India',
    price: 980,
    discountPrice: 850,
    stock: 22,
    imageUrl: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
    descriptionEn:
      'Sulfate-free multi-peptide, rosemary, and biotin scalp-strengthening shampoo clinically crafted to reduce hair fall and promote thicker-looking roots.',
    descriptionBn:
      'উইশকেয়ার মাল্টি-পেপটাইড অ্যান্টি-হেয়ারফল শ্যাম্পু—চুল পড়া কমায় এবং চুলের গোড়া মজবুত করে।',
    featured: false,
  },
  {
    id: 'mamaearth-rosemary-shampoo',
    title: 'Mamaearth Rosemary Anti-Hair Fall Shampoo',
    brand: 'Mamaearth',
    category: 'Haircare',
    origin: 'India',
    price: 890,
    discountPrice: 780,
    stock: 20,
    imageUrl: '/src/assets/images/product_haircare_fino_1797095525930.jpg',
    descriptionEn:
      'Natural rosemary and methi dana nourishing shampoo that gently cleanses the scalp, strengthens hair shafts, and helps control seasonal shedding.',
    descriptionBn:
      'মামাআর্থ রোজমেরি অ্যান্টি-হেয়ার ফল শ্যাম্পু—প্রাকৃতিক রোজমেরি ও মেথির পুষ্টিতে চুল রাখে শক্ত ও ঘন।',
    featured: false,
  },
  {
    id: 'chemist-at-play-body-wash',
    title: 'Chemist at Play Daily Exfoliating Body Wash',
    brand: 'Chemist at Play',
    category: 'Body Care',
    origin: 'India',
    price: 950,
    discountPrice: 840,
    stock: 18,
    imageUrl: '/src/assets/images/product_bodycare_scrub_1797095527954.jpg',
    descriptionEn:
      'Ceramide-enriched 4% lactic acid and salicylic acid body wash designed to smooth strawberry skin, brighten uneven tone, and prevent body acne.',
    descriptionBn:
      'কেমিস্ট অ্যাট প্লে এক্সফোলিয়েটিং বডি ওয়াশ—ল্যাকটিক ও স্যালিসাইলিক অ্যাসিডসহ ত্বক মসৃণ ও উজ্জ্বল রাখে।',
    featured: false,
  },
  {
    id: 'dove-exfoliating-body-scrub',
    title: 'Dove Exfoliating Body Scrub',
    brand: 'Dove',
    category: 'Body Care',
    origin: 'USA',
    price: 1250,
    discountPrice: 1100,
    stock: 17,
    imageUrl: '/src/assets/images/product_bodycare_scrub_1797095527954.jpg',
    descriptionEn:
      'Whipped cream-textured USA imported body polish with 1/4 moisturizing cream that buffs away dullness and leaves skin velvety smooth.',
    descriptionBn:
      'ডাভ এক্সফোলিয়েটিং বডি স্ক্রাব—ময়েশ্চারাইজিং ক্রিমসহ ত্বকের মৃত কোষ দূর করে কোমলতা ফিরিয়ে আনে।',
    featured: false,
  },
  {
    id: 'fairy-scrub-gluta-soap',
    title: 'Fairy Scrub Gluta Soap',
    brand: 'Fairy Gluta',
    category: 'Body Care',
    origin: 'Thailand',
    price: 450,
    discountPrice: 380,
    stock: 42,
    imageUrl: '/src/assets/images/product_bodycare_scrub_1797095527954.jpg',
    descriptionEn:
      'Authentic Thailand glutathione and coffee-tamarind brightening scrub soap bar for smoother, clearer, and radiant body skin.',
    descriptionBn:
      'থাইল্যান্ডের অরিজিনাল ফেয়ারি স্ক্রাব গ্লুটা সোপ—ত্বক উজ্জ্বল ও দাগহীন রাখতে সাহায্য করে।',
    featured: true,
  },
  {
    id: 'dxn-ganozhi-neem-combo',
    title: 'DXN Ganozhi Toothpaste & Neem Face Wash',
    brand: 'DXN',
    category: 'Oral & Personal Care',
    origin: 'Malaysia/Imported',
    price: 920,
    discountPrice: 820,
    stock: 25,
    imageUrl: '/src/assets/images/hero_skincare_editorial_1797095524115.jpg',
    descriptionEn:
      'Authentic Ganoderma-enriched Ganozhi oral care toothpaste paired with purifying Neem herbal face wash for complete daily hygiene.',
    descriptionBn:
      'ডিএক্সএন গ্যানোঝি টুথপেস্ট ও নিম ফেস ওয়াশ—দৈনন্দিন ওরাল কেয়ার ও ত্বকের সুরক্ষায় বিশ্বস্ত।',
    featured: false,
  },
  {
    id: 'nirvana-perfume-lipstick-set',
    title: 'Nirvana Perfume & Liquid Lipstick Collection',
    brand: 'Nirvana',
    category: 'Cosmetics & Perfumes',
    origin: 'Imported',
    price: 1450,
    discountPrice: 1250,
    stock: 14,
    imageUrl: '/src/assets/images/product_cosmetics_perfume_1797095527875.jpg',
    descriptionEn:
      'Long-lasting floral-amber Eau de Parfum paired with transfer-proof velvet matte liquid lipstick shades curated for everyday elegance.',
    descriptionBn:
      'নির্বাণা পারফিউম ও লিকুইড লিপস্টিক কালেকশন—দীর্ঘস্থায়ী সুগন্ধ ও ভেলভেট ম্যাট ফিনিশ।',
    featured: true,
  },
];
