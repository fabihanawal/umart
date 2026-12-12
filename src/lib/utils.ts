import {
  DeliveryZone,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductOrigin,
} from '../types';
import { STORE_WHATSAPP } from './firebase';

export const CATEGORY_LABELS_BN: Record<ProductCategory, string> = {
  Skincare: 'স্কিনকেয়ার',
  Haircare: 'হেয়ারকেয়ার',
  'Body Care': 'বডি কেয়ার',
  'Cosmetics & Perfumes': 'কসমেটিকস ও পারফিউম',
  'Oral & Personal Care': 'ওরাল ও পার্সোনাল কেয়ার',
};

export const ORIGIN_LABELS_BN: Record<ProductOrigin, string> = {
  Korea: 'কোরিয়া',
  Thailand: 'থাইল্যান্ড',
  USA: 'আমেরিকা (USA)',
  China: 'চীন',
  India: 'ভারত',
  'Japan/Imported': 'জাপান / আমদানিকৃত',
  'Malaysia/Imported': 'মালয়েশিয়া / আমদানিকৃত',
  Imported: 'আমদানিকৃত',
};

export const ORDER_STATUS_LABELS_BN: Record<OrderStatus, string> = {
  Pending: 'অপেক্ষমাণ',
  Confirmed: 'নিশ্চিত',
  Processing: 'প্রস্তুত হচ্ছে',
  Shipped: 'পাঠানো হয়েছে',
  Delivered: 'ডেলিভারি সম্পন্ন',
  Cancelled: 'বাতিল',
};

export const DELIVERY_ZONE_LABELS_BN: Record<DeliveryZone, string> = {
  'Inside Rajshahi': 'রাজশাহী শহরের ভেতরে',
  'Outside Rajshahi': 'রাজশাহীর বাইরে / সারাদেশ',
};

export const PAYMENT_METHOD_LABELS_BN: Record<PaymentMethod, string> = {
  'Cash on Delivery': 'ক্যাশ অন ডেলিভারি',
  bKash: 'বিকাশ',
  Nagad: 'নগদ',
};

export function formatBDT(amount: number): string {
  return `৳${Math.round(amount).toLocaleString('bn-BD')}`;
}

export function formatNumberBn(num: number): string {
  return Math.round(num).toLocaleString('bn-BD');
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (product.discountPrice > 0 && product.discountPrice < product.price) {
    return product.discountPrice;
  }
  return product.price;
}

export function getOriginCode(origin: ProductOrigin): string {
  const map: Record<ProductOrigin, string> = {
    Korea: 'KR',
    Thailand: 'TH',
    USA: 'US',
    China: 'CN',
    India: 'IN',
    'Japan/Imported': 'JP',
    'Malaysia/Imported': 'MY',
    Imported: 'GL',
  };
  return map[origin] || 'GL';
}

export function normalizeBDPhone(raw: string): string {
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  const normalizedChars = raw
    .split('')
    .map((ch) => {
      const idx = bnDigits.indexOf(ch);
      return idx !== -1 ? String(idx) : ch;
    })
    .join('');
  const digits = normalizedChars.replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length >= 13) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

export async function hashPhoneNumber(phone: string): Promise<string> {
  const normalized = normalizeBDPhone(phone);
  const data = new TextEncoder().encode(`umart_rajshahi:${normalized}`);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateOrderId(): string {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `UM-${random}`;
}

export function buildWhatsAppProductUrl(product: Product): string {
  const effectivePrice = getEffectivePrice(product);
  const message = [
    `আসসালামু আলাইকুম ইউ মার্ট! আমি নিচের পণ্যটি অর্ডার করতে চাই:`,
    `• পণ্য: ${product.title}`,
    `• ব্র্যান্ড: ${product.brand} (${ORIGIN_LABELS_BN[product.origin] || product.origin})`,
    `• মূল্য: ${formatBDT(effectivePrice)}`,
    `অনুগ্রহ করে স্টক ও ডেলিভারি তথ্য জানাবেন।`,
  ].join('\n');
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppOrderUrl(params: {
  orderId: string;
  customerName: string;
  phone: string;
  deliveryZone: DeliveryZone;
  address: string;
  paymentMethod: PaymentMethod;
  trxId?: string;
  totalAmount: number;
  itemsSummary: string;
}): string {
  const lines = [
    `আসসালামু আলাইকুম ইউ মার্ট! নতুন অর্ডার কনফার্মেশন:`,
    `অর্ডার আইডি: ${params.orderId}`,
    `নাম: ${params.customerName}`,
    `মোবাইল: ${params.phone}`,
    `ডেলিভারি এলাকা: ${DELIVERY_ZONE_LABELS_BN[params.deliveryZone]}`,
    `ঠিকানা: ${params.address}`,
    `পেমেন্ট: ${PAYMENT_METHOD_LABELS_BN[params.paymentMethod]}${params.trxId ? ` (TrxID: ${params.trxId})` : ''}`,
    `পণ্যসমূহ: ${params.itemsSummary}`,
    `মোট প্রদেয়: ${formatBDT(params.totalAmount)}`,
  ];
  return `https://wa.me/${STORE_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatFirestoreDate(ts: unknown): string {
  if (!ts) return 'এইমাত্র';
  if (
    typeof ts === 'object' &&
    ts !== null &&
    'toDate' in ts &&
    typeof (ts as { toDate: () => Date }).toDate === 'function'
  ) {
    return (ts as { toDate: () => Date }).toDate().toLocaleDateString('bn-BD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  if (ts instanceof Date) {
    return ts.toLocaleDateString('bn-BD', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return 'সাম্প্রতিক';
}

export function sanitizeExternalUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 300);
    }
  } catch {
    // Ignore invalid URLs
  }
  return '';
}
