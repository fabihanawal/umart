import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, ADMIN_EMAIL, testFirestoreConnection } from '../lib/firebase';
import {
  DEFAULT_STORE_SETTINGS,
  fetchCmsContent,
  fetchProducts,
  fetchStoreSettings,
} from '../lib/storeService';
import { SAMPLE_PRODUCTS } from '../data/sampleProducts';
import { SAMPLE_BLOGS, SAMPLE_NEWS, SAMPLE_SLIDES } from '../data/sampleCms';
import { BlogPost, CartItem, HeroSlide, NewsItem, Product, StoreSettings } from '../types';
import { getEffectivePrice } from '../lib/utils';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  products: Product[];
  blogs: BlogPost[];
  slides: HeroSlide[];
  news: NewsItem[];
  usingSampleFallback: boolean;
  usingCmsFallback: boolean;
  loadingProducts: boolean;
  settings: StoreSettings;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  refreshStoreData: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
}

const CART_STORAGE_KEY = 'umart_rajshahi_cart_v1';

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);
  const [blogs, setBlogs] = useState<BlogPost[]>(SAMPLE_BLOGS);
  const [slides, setSlides] = useState<HeroSlide[]>(SAMPLE_SLIDES);
  const [news, setNews] = useState<NewsItem[]>(SAMPLE_NEWS);
  const [usingSampleFallback, setUsingSampleFallback] = useState(true);
  const [usingCmsFallback, setUsingCmsFallback] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as CartItem[];
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshStoreData = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const [liveProducts, liveSettings, cms] = await Promise.all([
        fetchProducts(),
        fetchStoreSettings(),
        fetchCmsContent(),
      ]);

      if (liveProducts.length > 0) {
        setProducts(liveProducts);
        setUsingSampleFallback(false);
      } else {
        setProducts(SAMPLE_PRODUCTS);
        setUsingSampleFallback(true);
      }

      const hasCms = cms.blogs.length > 0 || cms.slides.length > 0 || cms.news.length > 0;
      if (hasCms) {
        setBlogs(cms.blogs);
        setSlides(cms.slides);
        setNews(cms.news);
        setUsingCmsFallback(false);
      } else {
        setBlogs(SAMPLE_BLOGS);
        setSlides(SAMPLE_SLIDES);
        setNews(SAMPLE_NEWS);
        setUsingCmsFallback(true);
      }

      setSettings(liveSettings);
    } catch (error) {
      console.error('Failed to load storefront data:', error);
      setProducts(SAMPLE_PRODUCTS);
      setBlogs(SAMPLE_BLOGS);
      setSlides(SAMPLE_SLIDES);
      setNews(SAMPLE_NEWS);
      setUsingSampleFallback(true);
      setUsingCmsFallback(true);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    refreshStoreData();
    return unsub;
  }, [refreshStoreData]);

  const isAdmin = Boolean(user && user.email === ADMIN_EMAIL && user.emailVerified);

  const addToCart = useCallback(
    (product: Product, qty = 1) => {
      if (product.stock <= 0) {
        showToast(`${product.title} বর্তমানে স্টকে নেই।`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((i) => i.product.id === product.id);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.quantity + qty);
          return prev.map((i) =>
            i.product.id === product.id ? { ...i, product, quantity: nextQty } : i
          );
        }
        return [...prev, { product, quantity: Math.min(product.stock, qty) }];
      });
      showToast(`${product.title} ব্যাগে যোগ করা হয়েছে`);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId
          ? { ...i, quantity: Math.min(Math.max(1, i.product.stock), qty) }
          : i
      )
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        authReady,
        user,
        isAdmin,
        products,
        blogs,
        slides,
        news,
        usingSampleFallback,
        usingCmsFallback,
        loadingProducts,
        settings,
        cart,
        cartCount,
        cartSubtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        refreshStoreData,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
