import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  increment,
  where,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, handleFirestoreError, OperationType } from './firebase';
import {
  BlogPost,
  HeroSlide,
  NewsItem,
  Order,
  OrderStatus,
  OrderTrackingRecord,
  Product,
  StoreSettings,
} from '../types';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';
import { SAMPLE_BLOGS, SAMPLE_NEWS, SAMPLE_SLIDES } from '../data/sampleCms';
import { generateOrderId, hashPhoneNumber, normalizeBDPhone } from './utils';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  insideRajshahiCharge: 60,
  outsideRajshahiCharge: 120,
  announcementText:
    'থাইল্যান্ড, কোরিয়া, আমেরিকা, চীন ও ভারতের ১০০% আসল পণ্য · রাজশাহীতে দ্রুত ডেলিভারি ও সারাদেশে ক্যাশ অন ডেলিভারি',
  announcementActive: true,
  facebookUrl: 'https://www.facebook.com/umartrajshahi',
  instagramUrl: 'https://www.instagram.com/umartrajshahi',
  youtubeUrl: 'https://www.youtube.com/@umartrajshahi',
  tiktokUrl: 'https://www.tiktok.com/@umartrajshahi',
};

export async function fetchProducts(): Promise<Product[]> {
  try {
    const q = query(collection(db, 'products'), orderBy('featured', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Product, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function fetchStoreSettings(): Promise<StoreSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (snap.exists()) {
      return {
        ...DEFAULT_STORE_SETTINGS,
        ...(snap.data() as Partial<StoreSettings>),
      };
    }
    return DEFAULT_STORE_SETTINGS;
  } catch (error) {
    console.warn('Using default store settings:', error);
    return DEFAULT_STORE_SETTINGS;
  }
}

export async function saveStoreSettings(settings: Omit<StoreSettings, 'updatedAt'>): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'store'), {
      insideRajshahiCharge: Number(settings.insideRajshahiCharge),
      outsideRajshahiCharge: Number(settings.outsideRajshahiCharge),
      announcementText: settings.announcementText.trim().slice(0, 200),
      announcementActive: Boolean(settings.announcementActive),
      facebookUrl: (settings.facebookUrl || '').trim().slice(0, 300),
      instagramUrl: (settings.instagramUrl || '').trim().slice(0, 300),
      youtubeUrl: (settings.youtubeUrl || '').trim().slice(0, 300),
      tiktokUrl: (settings.tiktokUrl || '').trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/store');
  }
}

export async function seedSampleProductsToFirestore(): Promise<number> {
  try {
    const chunks: Product[][] = [];
    for (let i = 0; i < SAMPLE_PRODUCTS.length; i += 10) {
      chunks.push(SAMPLE_PRODUCTS.slice(i, i + 10));
    }
    for (const chunk of chunks) {
      const batch = writeBatch(db);
      for (const item of chunk) {
        const productRef = doc(db, 'products', item.id);
        batch.set(productRef, {
          title: item.title,
          brand: item.brand,
          category: item.category,
          origin: item.origin,
          price: item.price,
          discountPrice: item.discountPrice,
          stock: item.stock,
          imageUrl: item.imageUrl,
          descriptionEn: item.descriptionEn,
          descriptionBn: item.descriptionBn,
          featured: item.featured,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
    return SAMPLE_PRODUCTS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function createOrUpdateProduct(
  productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id =
    existingId ||
    `${productData.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`.slice(0, 80);
  const path = `products/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'products', existingId), {
        title: productData.title.trim().slice(0, 140),
        brand: productData.brand.trim().slice(0, 80),
        category: productData.category,
        origin: productData.origin,
        price: Number(productData.price),
        discountPrice: Number(productData.discountPrice || 0),
        stock: Math.max(0, Math.floor(Number(productData.stock))),
        imageUrl: productData.imageUrl.trim().slice(0, 1000),
        descriptionEn: productData.descriptionEn.trim().slice(0, 2000),
        descriptionBn: (productData.descriptionBn || '').trim().slice(0, 2000),
        featured: Boolean(productData.featured),
        updatedAt: serverTimestamp(),
      });
      return existingId;
    }

    await setDoc(doc(db, 'products', id), {
      title: productData.title.trim().slice(0, 140),
      brand: productData.brand.trim().slice(0, 80),
      category: productData.category,
      origin: productData.origin,
      price: Number(productData.price),
      discountPrice: Number(productData.discountPrice || 0),
      stock: Math.max(0, Math.floor(Number(productData.stock))),
      imageUrl: productData.imageUrl.trim().slice(0, 1000),
      descriptionEn: productData.descriptionEn.trim().slice(0, 2000),
      descriptionBn: (productData.descriptionBn || '').trim().slice(0, 2000),
      featured: Boolean(productData.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProductById(productId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function uploadProductImage(file: File, folder = 'products'): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

// --- CMS (Blogs, Slideshow, Moving Product News) ---

export async function fetchCmsContent(): Promise<{
  blogs: BlogPost[];
  slides: HeroSlide[];
  news: NewsItem[];
}> {
  try {
    const q = query(collection(db, 'cms'), where('kind', 'in', ['blog', 'slide', 'news']), limit(100));
    const snap = await getDocs(q);
    const blogs: BlogPost[] = [];
    const slides: HeroSlide[] = [];
    const news: NewsItem[] = [];

    snap.docs.forEach((d) => {
      const data = d.data();
      if (data.kind === 'blog') {
        blogs.push({ id: d.id, ...(data as Omit<BlogPost, 'id'>) });
      } else if (data.kind === 'slide') {
        slides.push({ id: d.id, ...(data as Omit<HeroSlide, 'id'>) });
      } else if (data.kind === 'news') {
        news.push({ id: d.id, ...(data as Omit<NewsItem, 'id'>) });
      }
    });

    slides.sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
    return { blogs, slides, news };
  } catch (error) {
    console.warn('CMS fallback active:', error);
    return { blogs: [], slides: [], news: [] };
  }
}

export async function seedSampleCmsToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const slide of SAMPLE_SLIDES) {
      batch.set(doc(db, 'cms', slide.id), {
        kind: 'slide',
        title: slide.title,
        subtitle: slide.subtitle,
        badge: slide.badge,
        ctaLabel: slide.ctaLabel,
        ctaLink: slide.ctaLink,
        imageUrl: slide.imageUrl,
        sortOrder: slide.sortOrder,
        active: slide.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const item of SAMPLE_NEWS) {
      batch.set(doc(db, 'cms', item.id), {
        kind: 'news',
        text: item.text,
        type: item.type,
        active: item.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const post of SAMPLE_BLOGS) {
      batch.set(doc(db, 'cms', post.id), {
        kind: 'blog',
        title: post.title,
        category: post.category,
        summary: post.summary,
        content: post.content,
        imageUrl: post.imageUrl,
        published: post.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'cms');
  }
}

export async function saveBlogPost(
  data: Omit<BlogPost, 'id' | 'kind' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `blog-${Date.now()}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'cms', existingId), {
        title: data.title.trim().slice(0, 180),
        category: data.category.trim().slice(0, 60),
        summary: data.summary.trim().slice(0, 400),
        content: data.content.trim().slice(0, 8000),
        imageUrl: data.imageUrl.trim().slice(0, 1000),
        published: Boolean(data.published),
        updatedAt: serverTimestamp(),
      });
      return existingId;
    }
    await setDoc(doc(db, 'cms', id), {
      kind: 'blog',
      title: data.title.trim().slice(0, 180),
      category: data.category.trim().slice(0, 60),
      summary: data.summary.trim().slice(0, 400),
      content: data.content.trim().slice(0, 8000),
      imageUrl: data.imageUrl.trim().slice(0, 1000),
      published: Boolean(data.published),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cms/${id}`);
  }
}

export async function saveHeroSlide(
  data: Omit<HeroSlide, 'id' | 'kind' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `slide-${Date.now()}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'cms', existingId), {
        title: data.title.trim().slice(0, 160),
        subtitle: data.subtitle.trim().slice(0, 320),
        badge: data.badge.trim().slice(0, 60),
        ctaLabel: data.ctaLabel.trim().slice(0, 50),
        ctaLink: data.ctaLink.trim().slice(0, 200),
        imageUrl: data.imageUrl.trim().slice(0, 1000),
        sortOrder: Math.max(0, Math.floor(Number(data.sortOrder || 1))),
        active: Boolean(data.active),
        updatedAt: serverTimestamp(),
      });
      return existingId;
    }
    await setDoc(doc(db, 'cms', id), {
      kind: 'slide',
      title: data.title.trim().slice(0, 160),
      subtitle: data.subtitle.trim().slice(0, 320),
      badge: data.badge.trim().slice(0, 60),
      ctaLabel: data.ctaLabel.trim().slice(0, 50),
      ctaLink: data.ctaLink.trim().slice(0, 200),
      imageUrl: data.imageUrl.trim().slice(0, 1000),
      sortOrder: Math.max(0, Math.floor(Number(data.sortOrder || 1))),
      active: Boolean(data.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cms/${id}`);
  }
}

export async function saveNewsItem(
  data: Omit<NewsItem, 'id' | 'kind' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const id = existingId || `news-${Date.now()}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'cms', existingId), {
        text: data.text.trim().slice(0, 240),
        type: data.type,
        active: Boolean(data.active),
        updatedAt: serverTimestamp(),
      });
      return existingId;
    }
    await setDoc(doc(db, 'cms', id), {
      kind: 'news',
      text: data.text.trim().slice(0, 240),
      type: data.type,
      active: Boolean(data.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `cms/${id}`);
  }
}

export async function deleteCmsItem(docId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cms', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cms/${docId}`);
  }
}

// --- Orders ---

export async function placeCustomerOrder(input: {
  customerName: string;
  phone: string;
  deliveryZone: 'Inside Rajshahi' | 'Outside Rajshahi';
  deliveryCharge: number;
  address: string;
  paymentMethod: 'Cash on Delivery' | 'bKash' | 'Nagad';
  trxId: string;
  items: Order['items'];
  subtotal: number;
  totalAmount: number;
}): Promise<string> {
  const orderId = generateOrderId();
  const normalizedPhone = normalizeBDPhone(input.phone);
  const phoneHash = await hashPhoneNumber(normalizedPhone);

  const sanitizedItems = input.items.slice(0, 30).map((item) => ({
    productId: item.productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128),
    title: item.title.slice(0, 140),
    brand: item.brand.slice(0, 80),
    price: Number(item.price),
    quantity: Math.max(1, Math.floor(Number(item.quantity))),
    imageUrl: item.imageUrl.slice(0, 1000),
  }));

  const itemCount = sanitizedItems.reduce((sum, item) => sum + item.quantity, 0);
  const itemsSummary = sanitizedItems
    .map((item) => `${item.title} ×${item.quantity}`)
    .join(', ')
    .slice(0, 600);

  try {
    const existingPhoneIndexSnap = await getDoc(doc(db, 'phoneIndex', phoneHash));
    const existingOrderIds: string[] = existingPhoneIndexSnap.exists()
      ? (existingPhoneIndexSnap.data().orderIds as string[]) || []
      : [];

    const batch = writeBatch(db);

    const orderRef = doc(db, 'orders', orderId);
    batch.set(orderRef, {
      orderId,
      customerName: input.customerName.trim().slice(0, 100),
      phone: normalizedPhone.slice(0, 20),
      phoneHash,
      deliveryZone: input.deliveryZone,
      deliveryCharge: Number(input.deliveryCharge),
      address: input.address.trim().slice(0, 400),
      paymentMethod: input.paymentMethod,
      trxId: (input.trxId || '').trim().slice(0, 64),
      items: sanitizedItems,
      subtotal: Number(input.subtotal),
      totalAmount: Number(input.totalAmount),
      status: 'Pending',
      stockDeducted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const trackingRef = doc(db, 'orderTracking', orderId);
    batch.set(trackingRef, {
      orderId,
      deliveryZone: input.deliveryZone,
      paymentMethod: input.paymentMethod,
      itemCount,
      itemsSummary,
      totalAmount: Number(input.totalAmount),
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (existingOrderIds.length < 25) {
      const phoneIndexRef = doc(db, 'phoneIndex', phoneHash);
      batch.set(phoneIndexRef, {
        orderIds: [...existingOrderIds, orderId],
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return orderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
  }
}

export async function trackOrdersByQuery(queryText: string): Promise<OrderTrackingRecord[]> {
  const cleaned = queryText.trim();
  if (!cleaned) return [];

  if (/^um-[a-zA-Z0-9_-]+$/i.test(cleaned)) {
    const normalizedId = cleaned.toUpperCase();
    try {
      const snap = await getDoc(doc(db, 'orderTracking', normalizedId));
      if (!snap.exists()) return [];
      return [snap.data() as OrderTrackingRecord];
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `orderTracking/${normalizedId}`);
    }
  }

  const normalizedPhone = normalizeBDPhone(cleaned);
  if (normalizedPhone.length < 10) return [];
  const phoneHash = await hashPhoneNumber(normalizedPhone);

  try {
    const indexSnap = await getDoc(doc(db, 'phoneIndex', phoneHash));
    if (!indexSnap.exists()) return [];
    const orderIds = (indexSnap.data().orderIds as string[]) || [];
    const results = await Promise.all(
      orderIds
        .slice()
        .reverse()
        .map(async (id) => {
          const snap = await getDoc(doc(db, 'orderTracking', id));
          return snap.exists() ? (snap.data() as OrderTrackingRecord) : null;
        })
    );
    return results.filter((r): r is OrderTrackingRecord => r !== null);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `phoneIndex/${phoneHash}`);
  }
}

export async function fetchAllOrdersForAdmin(): Promise<Order[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<Order, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

const STOCK_ACTIVE_STATUSES: OrderStatus[] = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

export async function updateOrderStatusAndStock(
  order: Order,
  newStatus: OrderStatus
): Promise<boolean> {
  const orderId = order.orderId;
  const shouldDeduct = STOCK_ACTIVE_STATUSES.includes(newStatus) && !order.stockDeducted;
  const shouldRestore = newStatus === 'Cancelled' && order.stockDeducted;
  const nextStockDeducted = shouldDeduct
    ? true
    : shouldRestore
      ? false
      : order.stockDeducted;

  try {
    const batch = writeBatch(db);

    batch.update(doc(db, 'orders', orderId), {
      status: newStatus,
      stockDeducted: nextStockDeducted,
      updatedAt: serverTimestamp(),
    });

    batch.update(doc(db, 'orderTracking', orderId), {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    if (shouldDeduct || shouldRestore) {
      const existingProductsSnap = await getDocs(query(collection(db, 'products'), limit(100)));
      const productStockMap = new Map<string, number>();
      existingProductsSnap.docs.forEach((d) => {
        productStockMap.set(d.id, Number(d.data().stock || 0));
      });

      for (const item of order.items) {
        if (!productStockMap.has(item.productId)) continue;
        const currentStock = productStockMap.get(item.productId) || 0;
        if (shouldDeduct) {
          const delta = Math.min(currentStock, item.quantity);
          if (delta > 0) {
            batch.update(doc(db, 'products', item.productId), {
              stock: increment(-delta),
              updatedAt: serverTimestamp(),
            });
          }
        } else if (shouldRestore) {
          batch.update(doc(db, 'products', item.productId), {
            stock: increment(item.quantity),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    await batch.commit();
    return nextStockDeducted;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
  }
}
