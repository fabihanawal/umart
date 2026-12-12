export type ProductCategory =
  | 'Skincare'
  | 'Haircare'
  | 'Body Care'
  | 'Cosmetics & Perfumes'
  | 'Oral & Personal Care';

export type ProductOrigin =
  | 'Korea'
  | 'Thailand'
  | 'USA'
  | 'China'
  | 'India'
  | 'Japan/Imported'
  | 'Malaysia/Imported'
  | 'Imported';

export type DeliveryZone = 'Inside Rajshahi' | 'Outside Rajshahi';

export type PaymentMethod = 'Cash on Delivery' | 'bKash' | 'Nagad';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Product {
  id: string;
  title: string;
  brand: string;
  category: ProductCategory;
  origin: ProductOrigin;
  price: number;
  discountPrice: number;
  stock: number;
  imageUrl: string;
  descriptionEn: string;
  descriptionBn: string;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  title: string;
  brand: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Order {
  id?: string;
  orderId: string;
  customerName: string;
  phone: string;
  phoneHash: string;
  deliveryZone: DeliveryZone;
  deliveryCharge: number;
  address: string;
  paymentMethod: PaymentMethod;
  trxId: string;
  items: OrderItem[];
  subtotal: number;
  totalAmount: number;
  status: OrderStatus;
  stockDeducted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTrackingRecord {
  orderId: string;
  deliveryZone: DeliveryZone;
  paymentMethod: PaymentMethod;
  itemCount: number;
  itemsSummary: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  insideRajshahiCharge: number;
  outsideRajshahiCharge: number;
  announcementText: string;
  announcementActive: boolean;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  updatedAt?: unknown;
}

export interface BlogPost {
  id: string;
  kind: 'blog';
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HeroSlide {
  id: string;
  kind: 'slide';
  title: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  sortOrder: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsItem {
  id: string;
  kind: 'news';
  text: string;
  type: 'updated' | 'upcoming';
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
