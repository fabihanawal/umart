import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardList,
  Database,
  Images,
  LogOut,
  Pencil,
  Plus,
  Settings as SettingsIcon,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import { useStore } from '../context/StoreContext';
import {
  deleteCmsItem,
  deleteProductById,
  fetchAllOrdersForAdmin,
  saveNewsItem,
  saveStoreSettings,
  seedSampleCmsToFirestore,
  seedSampleProductsToFirestore,
  updateOrderStatusAndStock,
} from '../lib/storeService';
import { BlogPost, HeroSlide, NewsItem, Order, OrderStatus, Product, ProductCategory } from '../types';
import {
  CATEGORY_LABELS_BN,
  DELIVERY_ZONE_LABELS_BN,
  formatBDT,
  formatFirestoreDate,
  formatNumberBn,
  getEffectivePrice,
  ORDER_STATUS_LABELS_BN,
  ORIGIN_LABELS_BN,
  PAYMENT_METHOD_LABELS_BN,
} from '../lib/utils';
import { AdminProductModal } from '../components/AdminProductModal';
import { AdminBlogModal, AdminSlideModal } from '../components/AdminCmsModals';
import { ProductImage } from '../components/ProductImage';

type AdminTab = 'overview' | 'products' | 'orders' | 'cms' | 'blogs' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    products,
    blogs,
    slides,
    news,
    usingSampleFallback,
    usingCmsFallback,
    settings,
    refreshStoreData,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedingCms, setSeedingCms] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);

  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null);

  const [newsText, setNewsText] = useState('');
  const [newsType, setNewsType] = useState<'updated' | 'upcoming'>('updated');
  const [editingNews, setEditingNews] = useState<NewsItem | null>(null);
  const [savingNews, setSavingNews] = useState(false);

  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [insideCharge, setInsideCharge] = useState(String(settings.insideRajshahiCharge));
  const [outsideCharge, setOutsideCharge] = useState(String(settings.outsideRajshahiCharge));
  const [announcementText, setAnnouncementText] = useState(settings.announcementText);
  const [announcementActive, setAnnouncementActive] = useState(settings.announcementActive);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl || '');
  const [instagramUrl, setInstagramUrl] = useState(settings.instagramUrl || '');
  const [youtubeUrl, setYoutubeUrl] = useState(settings.youtubeUrl || '');
  const [tiktokUrl, setTiktokUrl] = useState(settings.tiktokUrl || '');
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setInsideCharge(String(settings.insideRajshahiCharge));
    setOutsideCharge(String(settings.outsideRajshahiCharge));
    setAnnouncementText(settings.announcementText);
    setAnnouncementActive(settings.announcementActive);
    setFacebookUrl(settings.facebookUrl || '');
    setInstagramUrl(settings.instagramUrl || '');
    setYoutubeUrl(settings.youtubeUrl || '');
    setTiktokUrl(settings.tiktokUrl || '');
  }, [settings]);

  const loadAdminOrders = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingOrders(true);
    try {
      const list = await fetchAllOrdersForAdmin();
      setOrders(list);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoadingOrders(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadAdminOrders();
    }
  }, [authReady, isAdmin, loadAdminOrders]);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Sign in failed:', error);
      showToast('গুগল সাইন-ইন বাতিল হয়েছে বা ব্লক করা হয়েছে।', 'error');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setOrders([]);
  };

  const handleSeedProducts = async () => {
    setSeeding(true);
    try {
      const count = await seedSampleProductsToFirestore();
      await refreshStoreData();
      showToast(`ইউ মার্টের ${formatNumberBn(count)}টি নমুনা পণ্য Firestore-এ যোগ হয়েছে`);
    } catch (error) {
      console.error('Seeding failed:', error);
      showToast('নমুনা পণ্য যোগ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSeedCms = async () => {
    setSeedingCms(true);
    try {
      await seedSampleCmsToFirestore();
      await refreshStoreData();
      showToast('নমুনা স্লাইডশো, নিউজ এবং ব্লগ পোস্ট Firestore-এ যোগ হয়েছে');
    } catch (error) {
      console.error('CMS seeding failed:', error);
      showToast('CMS ডাটা যোগ করতে সমস্যা হয়েছে', 'error');
    } finally {
      setSeedingCms(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (usingSampleFallback) {
      showToast('মুছে ফেলার আগে অনুগ্রহ করে নমুনা পণ্য Firestore-এ যোগ করুন।', 'info');
      return;
    }
    try {
      await deleteProductById(product.id);
      await refreshStoreData();
      showToast(`${product.title} মুছে ফেলা হয়েছে`);
    } catch (error) {
      console.error('Delete product failed:', error);
      showToast('পণ্য মুছে ফেলতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleDeleteCms = async (id: string, label: string) => {
    if (usingCmsFallback) {
      showToast('মুছে ফেলার আগে অনুগ্রহ করে নমুনা স্লাইড ও ব্লগ Firestore-এ সেভ করুন।', 'info');
      return;
    }
    try {
      await deleteCmsItem(id);
      await refreshStoreData();
      showToast(`${label} মুছে ফেলা হয়েছে`);
    } catch (error) {
      console.error('Delete CMS failed:', error);
      showToast('মুছে ফেলতে সমস্যা হয়েছে', 'error');
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newsText.trim().length < 3) return;
    setSavingNews(true);
    try {
      await saveNewsItem(
        {
          text: newsText.trim(),
          type: newsType,
          active: true,
        },
        editingNews?.id
      );
      setNewsText('');
      setEditingNews(null);
      await refreshStoreData();
      showToast(editingNews ? 'নিউজ আপডেট হয়েছে' : 'নতুন নিউজ যোগ হয়েছে');
    } catch (error) {
      console.error('Save news failed:', error);
      showToast('নিউজ সংরক্ষণ করা যায়নি', 'error');
    } finally {
      setSavingNews(false);
    }
  };

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    try {
      const nextStockDeducted = await updateOrderStatusAndStock(order, nextStatus);
      setOrders((prev) =>
        prev.map((o) =>
          o.orderId === order.orderId
            ? { ...o, status: nextStatus, stockDeducted: nextStockDeducted }
            : o
        )
      );
      await refreshStoreData();
      showToast(
        `অর্ডার ${order.orderId} এর অবস্থা "${ORDER_STATUS_LABELS_BN[nextStatus]}" করা হয়েছে`
      );
    } catch (error) {
      console.error('Order status update failed:', error);
      showToast('অর্ডারের অবস্থা আপডেট করা যায়নি', 'error');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveStoreSettings({
        insideRajshahiCharge: Number(insideCharge || 60),
        outsideRajshahiCharge: Number(outsideCharge || 120),
        announcementText,
        announcementActive,
        facebookUrl,
        instagramUrl,
        youtubeUrl,
        tiktokUrl,
      });
      await refreshStoreData();
      showToast('স্টোর সেটিংস সংরক্ষিত হয়েছে');
    } catch (error) {
      console.error('Save settings failed:', error);
      showToast('সেটিংস সংরক্ষণ করা যায়নি', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
    const lowStockProducts = products.filter((p) => p.stock <= 5);
    const statusCounts: Record<OrderStatus, number> = {
      Pending: 0,
      Confirmed: 0,
      Processing: 0,
      Shipped: 0,
      Delivered: 0,
      Cancelled: 0,
    };
    orders.forEach((o) => {
      if (statusCounts[o.status] !== undefined) statusCounts[o.status] += 1;
    });

    const categoryTotals = new Map<string, number>();
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        const matched = products.find((p) => p.id === item.productId);
        const cat = matched?.category || 'Skincare';
        categoryTotals.set(cat, (categoryTotals.get(cat) || 0) + item.price * item.quantity);
      });
    });

    return {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      lowStockProducts,
      statusCounts,
      categoryBreakdown: Array.from(categoryTotals.entries()).sort((a, b) => b[1] - a[1]),
    };
  }, [orders, products]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  if (!authReady) {
    return (
      <main className="max-w-[960px] mx-auto px-4 py-20 text-center text-sm text-[#57534E]">
        অ্যাকাউন্ট যাচাই করা হচ্ছে...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="max-w-[520px] mx-auto px-4 py-16">
        <div className="bg-white border border-[#E7E5DE] rounded-2xl p-8 text-center shadow-xs">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#F4F3EE] text-[#1A1A1A] flex items-center justify-center mb-4">
            <ShieldCheck className="h-6 w-6 text-[#16A34A]" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#1A1A1A]">
            ইউ মার্ট অ্যাডমিন পোর্টাল
          </h1>
          <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
            ইনভেন্টরি, ব্লগ, স্লাইডশো, অর্ডার ও স্টোর সেটিংস পরিচালনা করতে অনুমোদিত গুগল
            অ্যাডমিন অ্যাকাউন্ট (<span className="font-mono text-[#1A1A1A]">{ADMIN_EMAIL}</span>)
            দিয়ে সাইন ইন করুন।
          </p>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-6 w-full py-3 px-5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] transition-colors"
          >
            গুগল দিয়ে সাইন ইন করুন
          </button>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="max-w-[540px] mx-auto px-4 py-16">
        <div className="bg-white border border-[#DC2626]/30 rounded-2xl p-8 text-center shadow-xs">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#DC2626]/10 text-[#DC2626] flex items-center justify-center mb-4">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#1A1A1A]">
            অননুমোদিত প্রবেশাধিকার
          </h1>
          <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
            আপনি <strong className="text-[#1A1A1A]">{user.email}</strong> হিসেবে সাইন ইন
            করেছেন। ইউ মার্ট অ্যাডমিন প্যানেলে প্রবেশাধিকার শুধুমাত্র{' '}
            <span className="font-mono text-[#1A1A1A]">{ADMIN_EMAIL}</span>-এর জন্য সংরক্ষিত।
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#DC2626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>সাইন আউট করুন</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Admin Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E7E5DE] mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#15803D]">
            স্টোর প্রশাসন · {user.email}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A]">
            ইউ মার্ট অপারেশন ড্যাশবোর্ড
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedProducts}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D4AF37] bg-[#D4AF37]/10 text-[#1A1A1A] text-xs font-semibold hover:bg-[#D4AF37]/25 disabled:opacity-60 transition-colors"
          >
            <Database className="h-4 w-4 text-[#B59024]" />
            <span>{seeding ? 'যোগ হচ্ছে...' : 'নমুনা পণ্য যোগ (১৫টি)'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#16A34A] transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>নতুন পণ্য যোগ</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E7E5DE] text-xs font-medium text-[#57534E] hover:text-[#DC2626] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>সাইন আউট</span>
          </button>
        </div>
      </div>

      {(usingSampleFallback || usingCmsFallback) && (
        <div className="mb-6 p-4 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-[#B59024] shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-[#1A1A1A]">
                প্রাথমিক নমুনা ডাটা এখনো Firestore-এ সংরক্ষণ করা হয়নি
              </p>
              <p className="text-xs text-[#57534E]">
                সম্পাদনা বা নতুন আইটেম স্থায়ীভাবে সংরক্ষণ করতে নিচের বাটন দিয়ে নমুনা পণ্য ও
                স্লাইড/ব্লগ/নিউজ ডাটাবেসে যোগ করুন।
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            {usingSampleFallback && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedProducts}
                className="px-3.5 py-2 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#16A34A]"
              >
                {seeding ? 'যোগ হচ্ছে...' : 'পণ্য যোগ করুন'}
              </button>
            )}
            {usingCmsFallback && (
              <button
                type="button"
                disabled={seedingCms}
                onClick={handleSeedCms}
                className="px-3.5 py-2 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D]"
              >
                {seedingCms ? 'যোগ হচ্ছে...' : 'স্লাইড/ব্লগ/নিউজ যোগ করুন'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {(
          [
            { id: 'overview', label: 'সারসংক্ষেপ', icon: BarChart3 },
            { id: 'products', label: `পণ্যসমূহ (${formatNumberBn(products.length)})`, icon: Box },
            { id: 'orders', label: `অর্ডার (${formatNumberBn(orders.length)})`, icon: ClipboardList },
            {
              id: 'cms',
              label: `স্লাইডশো ও নিউজ (${formatNumberBn(slides.length + news.length)})`,
              icon: Images,
            },
            { id: 'blogs', label: `ব্লগ পোস্ট (${formatNumberBn(blogs.length)})`, icon: BookOpen },
            { id: 'settings', label: 'স্টোর সেটিংস', icon: SettingsIcon },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#1A1A1A] text-white'
                  : 'bg-white border border-[#E7E5DE] text-[#57534E] hover:text-[#1A1A1A]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E7E5DE] rounded-xl p-5">
              <p className="text-xs font-medium text-[#57534E]">মোট আয় (BDT)</p>
              <p className="mt-2 text-2xl font-bold text-[#1A1A1A] tabular-nums">
                {formatBDT(metrics.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-[#15803D]">বাতিল অর্ডার ব্যতীত</p>
            </div>

            <div className="bg-white border border-[#E7E5DE] rounded-xl p-5">
              <p className="text-xs font-medium text-[#57534E]">মোট অর্ডার</p>
              <p className="mt-2 text-2xl font-bold text-[#1A1A1A] tabular-nums">
                {formatNumberBn(metrics.totalOrders)}
              </p>
              <p className="mt-1 text-xs text-[#57534E]">
                {formatNumberBn(metrics.statusCounts.Delivered)}টি ডেলিভারি সম্পন্ন
              </p>
            </div>

            <div className="bg-white border border-[#E7E5DE] rounded-xl p-5">
              <p className="text-xs font-medium text-[#57534E]">অপেক্ষমাণ অর্ডার</p>
              <p className="mt-2 text-2xl font-bold text-[#B59024] tabular-nums">
                {formatNumberBn(metrics.pendingOrders)}
              </p>
              <p className="mt-1 text-xs text-[#57534E]">নিশ্চিতকরণের অপেক্ষায়</p>
            </div>

            <div className="bg-white border border-[#E7E5DE] rounded-xl p-5">
              <p className="text-xs font-medium text-[#57534E]">লো-স্টক সতর্কতা</p>
              <p className="mt-2 text-2xl font-bold text-[#DC2626] tabular-nums">
                {formatNumberBn(metrics.lowStockProducts.length)}
              </p>
              <p className="mt-1 text-xs text-[#57534E]">৫টি বা তার কম ইউনিট বাকি</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E7E5DE] rounded-xl p-6">
              <h2 className="font-serif text-lg font-semibold text-[#1A1A1A] mb-4">
                অর্ডারের অবস্থা অনুযায়ী বিভাজন
              </h2>
              <div className="space-y-3">
                {ORDER_STATUSES.map((status) => {
                  const count = metrics.statusCounts[status];
                  const pct = metrics.totalOrders
                    ? Math.round((count / metrics.totalOrders) * 100)
                    : 0;
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-[#1A1A1A]">
                          {ORDER_STATUS_LABELS_BN[status]}
                        </span>
                        <span className="tabular-nums text-[#57534E]">
                          {formatNumberBn(count)} ({formatNumberBn(pct)}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#F4F3EE] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            status === 'Cancelled'
                              ? 'bg-[#DC2626]'
                              : status === 'Delivered'
                                ? 'bg-[#16A34A]'
                                : 'bg-[#D4AF37]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-[#E7E5DE] rounded-xl p-6">
              <h2 className="font-serif text-lg font-semibold text-[#1A1A1A] mb-4">
                বিক্রয় বিভাজন ও কম স্টক তালিকা
              </h2>
              {metrics.categoryBreakdown.length > 0 ? (
                <div className="space-y-2.5 mb-6">
                  {metrics.categoryBreakdown.map(([cat, amount]) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between text-sm py-1.5 border-b border-[#F4F3EE]"
                    >
                      <span className="text-[#1A1A1A] font-medium">
                        {CATEGORY_LABELS_BN[cat as ProductCategory] || cat}
                      </span>
                      <span className="font-bold tabular-nums text-[#15803D]">
                        {formatBDT(amount)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#57534E] mb-6">
                  ক্রেতারা অর্ডার করলে এখানে ক্যাটাগরিভিত্তিক বিক্রয়ের হিসাব দেখা যাবে।
                </p>
              )}

              <h3 className="text-xs font-semibold tracking-wider text-[#57534E] mb-2">
                কম স্টক পণ্য (৫টি বা কম)
              </h3>
              {metrics.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#15803D] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  সকল পণ্যের পর্যাপ্ত স্টক রয়েছে।
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {metrics.lowStockProducts.slice(0, 6).map((p) => (
                    <li key={p.id} className="flex justify-between text-[#1A1A1A]">
                      <span className="truncate pr-3">{p.title}</span>
                      <span className="font-semibold text-[#DC2626] tabular-nums shrink-0">
                        {formatNumberBn(p.stock)}টি বাকি
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRODUCTS CRUD */}
      {activeTab === 'products' && (
        <div className="bg-white border border-[#E7E5DE] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#E7E5DE] bg-[#FAFAFA] text-xs font-semibold text-[#57534E]">
                  <th className="py-3.5 px-4">পণ্য</th>
                  <th className="py-3.5 px-4">ক্যাটাগরি</th>
                  <th className="py-3.5 px-4">উৎপত্তি</th>
                  <th className="py-3.5 px-4 text-right">মূল্য</th>
                  <th className="py-3.5 px-4 text-right">স্টক</th>
                  <th className="py-3.5 px-4 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F3EE]">
                {products.map((p) => {
                  const effective = getEffectivePrice(p);
                  return (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="w-11 h-11 rounded-lg overflow-hidden bg-[#F4F3EE] shrink-0 border border-[#E7E5DE]">
                            <ProductImage
                              src={p.imageUrl}
                              alt={p.title}
                              brand={p.brand}
                              category={p.category}
                            />
                          </div>
                          <div>
                            <p className="font-semibold text-[#1A1A1A] line-clamp-1">
                              {p.title}
                            </p>
                            <p className="text-xs text-[#57534E]">
                              {p.brand} {p.featured ? '· ফিচার্ড' : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#57534E] whitespace-nowrap">
                        {CATEGORY_LABELS_BN[p.category] || p.category}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#1A1A1A] whitespace-nowrap">
                        {ORIGIN_LABELS_BN[p.origin] || p.origin}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                        <span className="font-semibold text-[#1A1A1A]">
                          {formatBDT(effective)}
                        </span>
                        {p.discountPrice > 0 && p.discountPrice < p.price && (
                          <span className="block text-[11px] text-[#57534E] line-through">
                            {formatBDT(p.price)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            p.stock <= 5 ? 'text-[#DC2626]' : 'text-[#15803D]'
                          }`}
                        >
                          {formatNumberBn(p.stock)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setProductModalOpen(true);
                            }}
                            aria-label={`${p.title} সম্পাদনা`}
                            className="p-2 rounded-lg border border-[#E7E5DE] text-[#1A1A1A] hover:bg-[#F4F3EE]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            aria-label={`${p.title} মুছুন`}
                            className="p-2 rounded-lg border border-[#E7E5DE] text-[#DC2626] hover:bg-[#DC2626]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(['All', ...ORDER_STATUSES] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setOrderFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    orderFilter === status
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-white border border-[#E7E5DE] text-[#57534E] hover:text-[#1A1A1A]'
                  }`}
                >
                  {status === 'All' ? 'সকল' : ORDER_STATUS_LABELS_BN[status]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={loadAdminOrders}
              className="px-3.5 py-1.5 rounded-lg border border-[#E7E5DE] bg-white text-xs font-medium text-[#1A1A1A] hover:bg-[#F4F3EE]"
            >
              অর্ডার রিফ্রেশ করুন
            </button>
          </div>

          {loadingOrders ? (
            <div className="bg-white border border-[#E7E5DE] rounded-xl p-10 text-center text-sm text-[#57534E]">
              অর্ডার লোড হচ্ছে...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white border border-[#E7E5DE] rounded-xl p-10 text-center text-sm text-[#57534E]">
              এই ফিল্টারে কোনো অর্ডার পাওয়া যায়নি।
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div
                  key={order.orderId}
                  className="bg-white border border-[#E7E5DE] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#F4F3EE]">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-base text-[#1A1A1A]">
                          {order.orderId}
                        </span>
                        <span className="text-xs text-[#57534E]">
                          {formatFirestoreDate(order.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[#1A1A1A] mt-1">
                        {order.customerName} ·{' '}
                        <span className="font-mono">{order.phone}</span>
                      </p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {DELIVERY_ZONE_LABELS_BN[order.deliveryZone]} — {order.address}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs text-[#57534E]">
                          {PAYMENT_METHOD_LABELS_BN[order.paymentMethod]}
                          {order.trxId ? ` (${order.trxId})` : ''}
                        </p>
                        <p className="text-lg font-bold text-[#15803D] tabular-nums">
                          {formatBDT(order.totalAmount)}
                        </p>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order, e.target.value as OrderStatus)
                        }
                        aria-label={`${order.orderId} স্ট্যাটাস`}
                        className="px-3 py-2 rounded-lg border border-[#E7E5DE] bg-[#FAFAFA] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#1A1A1A]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {ORDER_STATUS_LABELS_BN[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#FAFAFA] border border-[#E7E5DE] text-xs"
                      >
                        <span className="truncate font-medium text-[#1A1A1A]">
                          {item.title} ×{formatNumberBn(item.quantity)}
                        </span>
                        <span className="tabular-nums font-semibold text-[#57534E] shrink-0">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: SLIDESHOW & MOVING PRODUCT NEWS */}
      {activeTab === 'cms' && (
        <div className="space-y-8">
          {/* Slideshow Management */}
          <section className="bg-white border border-[#E7E5DE] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                  হোমপেজ ইন্টারঅ্যাক্টিভ স্লাইডশো
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  স্লাইড সংযোজন, বিয়োজন, ছবি আপলোড ও সম্পাদনা করুন।
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingSlide(null);
                  setSlideModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#16A34A]"
              >
                <Plus className="h-4 w-4" />
                <span>নতুন স্লাইড যোগ</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {slides.map((slide) => (
                <div
                  key={slide.id}
                  className="border border-[#E7E5DE] rounded-xl overflow-hidden flex flex-col sm:flex-row bg-[#FAFAFA]"
                >
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    referrerPolicy="no-referrer"
                    className="w-full sm:w-40 h-36 sm:h-auto object-cover shrink-0 bg-[#F4F3EE]"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-[#57534E] mb-1">
                        <span className="font-semibold text-[#B59024]">{slide.badge}</span>
                        <span>
                          ক্রম: {formatNumberBn(slide.sortOrder)} ·{' '}
                          {slide.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm text-[#1A1A1A] line-clamp-1">
                        {slide.title}
                      </h3>
                      <p className="text-xs text-[#57534E] line-clamp-2 mt-1">
                        {slide.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlide(slide);
                          setSlideModalOpen(true);
                        }}
                        className="p-1.5 rounded-lg border border-[#E7E5DE] bg-white text-[#1A1A1A] hover:bg-[#F4F3EE]"
                        aria-label="স্লাইড সম্পাদনা"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteCms(slide.id, slide.title)}
                        className="p-1.5 rounded-lg border border-[#E7E5DE] bg-white text-[#DC2626] hover:bg-[#DC2626]/10"
                        aria-label="স্লাইড মুছুন"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Moving Product News Management */}
          <section className="bg-white border border-[#E7E5DE] rounded-xl p-6 space-y-5">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                আপডেট ও আপকামিং পণ্যের মুভিং নিউজ
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                স্লাইডশোর নিচে র‍্যান্ডম মুভিং নিউজ হিসেবে যে আপডেট বা আপকামিং পণ্যের খবরগুলো
                দেখানো হবে।
              </p>
            </div>

            <form onSubmit={handleSaveNews} className="flex flex-col sm:flex-row gap-3">
              <select
                value={newsType}
                onChange={(e) => setNewsType(e.target.value as 'updated' | 'upcoming')}
                className="px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs font-semibold bg-[#FAFAFA]"
              >
                <option value="updated">আপডেট পণ্য</option>
                <option value="upcoming">আপকামিং পণ্য</option>
              </select>
              <input
                type="text"
                required
                maxLength={240}
                value={newsText}
                onChange={(e) => setNewsText(e.target.value)}
                placeholder="যেমন: আগামী সপ্তাহে আসছে COSRX Snail Mucin..."
                className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
              />
              <button
                type="submit"
                disabled={savingNews}
                className="px-5 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] whitespace-nowrap"
              >
                {savingNews ? 'সংরক্ষণ হচ্ছে...' : editingNews ? 'আপডেট করুন' : 'নিউজ যোগ করুন'}
              </button>
              {editingNews && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNews(null);
                    setNewsText('');
                  }}
                  className="px-4 py-2.5 rounded-lg border border-[#E7E5DE] text-xs font-medium"
                >
                  বাতিল
                </button>
              )}
            </form>

            <div className="divide-y divide-[#F4F3EE] border border-[#E7E5DE] rounded-xl">
              {news.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 flex items-center justify-between gap-4 hover:bg-[#FAFAFA]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Sparkles className="h-4 w-4 text-[#B59024] shrink-0" />
                    <span
                      className={`text-xs font-semibold shrink-0 ${
                        item.type === 'upcoming' ? 'text-[#B59024]' : 'text-[#15803D]'
                      }`}
                    >
                      [{item.type === 'upcoming' ? 'আপকামিং' : 'আপডেট'}]
                    </span>
                    <p className="text-sm text-[#1A1A1A] truncate">{item.text}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNews(item);
                        setNewsText(item.text);
                        setNewsType(item.type);
                      }}
                      className="p-1.5 rounded-lg border border-[#E7E5DE] text-[#1A1A1A] hover:bg-[#F4F3EE]"
                      aria-label="নিউজ সম্পাদনা"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCms(item.id, 'নিউজ আইটেম')}
                      className="p-1.5 rounded-lg border border-[#E7E5DE] text-[#DC2626] hover:bg-[#DC2626]/10"
                      aria-label="নিউজ মুছুন"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: BLOG POSTS MANAGEMENT */}
      {activeTab === 'blogs' && (
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                ব্লগ ও পণ্য ব্যবহারবিধি পোস্টসমূহ
              </h2>
              <p className="text-xs text-[#57534E] mt-0.5">
                পণ্য সম্পর্কিত তথ্য, স্কিনকেয়ার রুটিন এবং ছবিসহ ব্যবহারবিধি নিয়মিত পোস্ট করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingBlog(null);
                setBlogModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1A1A1A] text-white text-xs font-semibold hover:bg-[#16A34A]"
            >
              <Plus className="h-4 w-4" />
              <span>নতুন ব্লগ লিখুন</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {blogs.map((post) => (
              <div
                key={post.id}
                className="border border-[#E7E5DE] rounded-xl overflow-hidden flex flex-col bg-[#FAFAFA]"
              >
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-cover bg-[#F4F3EE]"
                />
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#57534E] mb-1">
                      <span className="font-semibold text-[#15803D]">{post.category}</span>
                      <span>{post.published ? 'প্রকাশিত' : 'খসড়া'}</span>
                    </div>
                    <h3 className="font-semibold text-sm text-[#1A1A1A] line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-[#57534E] line-clamp-2 mt-1">
                      {post.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E7E5DE]">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(post);
                        setBlogModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg border border-[#E7E5DE] bg-white text-[#1A1A1A] hover:bg-[#F4F3EE]"
                      aria-label="ব্লগ সম্পাদনা"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCms(post.id, post.title)}
                      className="p-1.5 rounded-lg border border-[#E7E5DE] bg-white text-[#DC2626] hover:bg-[#DC2626]/10"
                      aria-label="ব্লগ মুছুন"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: STORE SETTINGS */}
      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-[#E7E5DE] rounded-xl p-6 max-w-xl space-y-5"
        >
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            ডেলিভারি চার্জ ও নোটিশ ব্যানার সেটিংস
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                রাজশাহী শহরের ভেতরে চার্জ (৳)
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                required
                value={insideCharge}
                onChange={(e) => setInsideCharge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                রাজশাহীর বাইরে / সারাদেশ চার্জ (৳)
              </label>
              <input
                type="number"
                min={0}
                max={2000}
                required
                value={outsideCharge}
                onChange={(e) => setOutsideCharge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
              শীর্ষ নোটিশ ব্যানার টেক্সট
            </label>
            <input
              type="text"
              maxLength={200}
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
            />
          </div>

          <label className="flex items-center gap-2.5 text-sm font-medium text-[#1A1A1A] cursor-pointer">
            <input
              type="checkbox"
              checked={announcementActive}
              onChange={(e) => setAnnouncementActive(e.target.checked)}
              className="h-4 w-4 accent-[#16A34A] rounded"
            />
            <span>স্টোরফ্রন্টের শীর্ষে নোটিশ ব্যানার প্রদর্শন করুন</span>
          </label>

          <div className="pt-4 border-t border-[#E7E5DE] space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-[#1A1A1A]">
                সামাজিক যোগাযোগ মাধ্যম লিংকসমূহ (ফুটার ও যোগাযোগ পেজ)
              </h3>
              <p className="text-xs text-[#57534E] mt-0.5">
                খালি রাখলে সেই মাধ্যমটি ফুটারে প্রদর্শিত হবে না।
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  ফেসবুক (Facebook URL)
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  placeholder="https://www.facebook.com/..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  ইনস্টাগ্রাম (Instagram URL)
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="https://www.instagram.com/..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  ইউটিউব (YouTube URL)
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  placeholder="https://www.youtube.com/@..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  টিকটক (TikTok URL)
                </label>
                <input
                  type="url"
                  maxLength={300}
                  value={tiktokUrl}
                  onChange={(e) => setTiktokUrl(e.target.value)}
                  placeholder="https://www.tiktok.com/@..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-xs focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60 transition-colors"
          >
            {savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সেটিংস সংরক্ষণ করুন'}
          </button>
        </form>
      )}

      <AdminProductModal
        open={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => setProductModalOpen(false)}
        onSaved={refreshStoreData}
      />

      <AdminBlogModal
        open={blogModalOpen}
        editingPost={editingBlog}
        onClose={() => setBlogModalOpen(false)}
        onSaved={refreshStoreData}
      />

      <AdminSlideModal
        open={slideModalOpen}
        editingSlide={editingSlide}
        onClose={() => setSlideModalOpen(false)}
        onSaved={refreshStoreData}
      />
    </main>
  );
}
