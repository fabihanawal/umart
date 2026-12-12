import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  buildWhatsAppOrderUrl,
  DELIVERY_ZONE_LABELS_BN,
  formatBDT,
  formatNumberBn,
  getEffectivePrice,
  normalizeBDPhone,
  ORIGIN_LABELS_BN,
  PAYMENT_METHOD_LABELS_BN,
} from '../lib/utils';
import { placeCustomerOrder } from '../lib/storeService';
import { DeliveryZone, PaymentMethod } from '../types';
import { ProductImage } from './ProductImage';

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    settings,
    showToast,
  } = useStore();

  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('Inside Rajshahi');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    customerName: string;
    phone: string;
    deliveryZone: DeliveryZone;
    address: string;
    paymentMethod: PaymentMethod;
    trxId: string;
    totalAmount: number;
    itemsSummary: string;
  } | null>(null);

  if (!isCartOpen) return null;

  const deliveryCharge =
    deliveryZone === 'Inside Rajshahi'
      ? settings.insideRajshahiCharge
      : settings.outsideRajshahiCharge;
  const totalAmount = cartSubtotal + deliveryCharge;

  const handleClose = () => {
    setIsCartOpen(false);
    if (step === 'confirmed') {
      setStep('bag');
      setConfirmedOrder(null);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (cart.length === 0) {
      setFormError('আপনার শপিং ব্যাগ খালি।');
      return;
    }
    if (customerName.trim().length < 2) {
      setFormError('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।');
      return;
    }
    const cleanPhone = normalizeBDPhone(phone);
    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setFormError('সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01712558802)।');
      return;
    }
    if (address.trim().length < 5) {
      setFormError('অনুগ্রহ করে সম্পূর্ণ ডেলিভারি ঠিকানা লিখুন।');
      return;
    }
    if ((paymentMethod === 'bKash' || paymentMethod === 'Nagad') && trxId.trim().length < 4) {
      setFormError(
        `অনুগ্রহ করে আপনার ${PAYMENT_METHOD_LABELS_BN[paymentMethod]} ট্রানজ্যাকশন আইডি (TrxID) লিখুন।`
      );
      return;
    }

    setSubmitting(true);
    try {
      const orderItems = cart.map((c) => ({
        productId: c.product.id,
        title: c.product.title,
        brand: c.product.brand,
        price: getEffectivePrice(c.product),
        quantity: c.quantity,
        imageUrl: c.product.imageUrl,
      }));
      const itemsSummary = orderItems.map((i) => `${i.title} ×${i.quantity}`).join(', ');

      const orderId = await placeCustomerOrder({
        customerName: customerName.trim(),
        phone: cleanPhone,
        deliveryZone,
        deliveryCharge,
        address: address.trim(),
        paymentMethod,
        trxId: paymentMethod === 'Cash on Delivery' ? '' : trxId.trim(),
        items: orderItems,
        subtotal: cartSubtotal,
        totalAmount,
      });

      setConfirmedOrder({
        orderId,
        customerName: customerName.trim(),
        phone: cleanPhone,
        deliveryZone,
        address: address.trim(),
        paymentMethod,
        trxId: paymentMethod === 'Cash on Delivery' ? '' : trxId.trim(),
        totalAmount,
        itemsSummary,
      });

      clearCart();
      setStep('confirmed');
      showToast(`অর্ডার ${orderId} সফলভাবে সম্পন্ন হয়েছে!`);
    } catch (error) {
      console.error('Order placement failed:', error);
      setFormError(
        'এই মুহূর্তে অর্ডার জমা দেওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোয়াটসঅ্যাপে অর্ডার করুন।'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={handleClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="শপিং ব্যাগ ও চেকআউট"
        className="w-full max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-[#E7E5DE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[#E7E5DE] flex items-center justify-between gap-4 bg-[#FAFAFA]">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="ব্যাগে ফিরে যান"
                className="p-1.5 rounded-lg hover:bg-[#E7E5DE]/60 text-[#1A1A1A]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
              {step === 'bag' && `আপনার ব্যাগ (${formatNumberBn(cartCount)})`}
              {step === 'checkout' && 'ডেলিভারি ও চেকআউট'}
              {step === 'confirmed' && 'অর্ডার নিশ্চিত হয়েছে'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="ব্যাগ বন্ধ করুন"
            className="p-2 rounded-lg text-[#57534E] hover:text-[#1A1A1A] hover:bg-[#E7E5DE]/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'bag' && (
            <>
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-14 h-14 rounded-full bg-[#F4F3EE] flex items-center justify-center mb-4 text-[#57534E]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                    আপনার শপিং ব্যাগ খালি
                  </h3>
                  <p className="mt-1.5 text-sm text-[#57534E] max-w-xs">
                    কোরিয়া, থাইল্যান্ড, আমেরিকা ও ভারতের আসল স্কিনকেয়ার ও পার্সোনাল কেয়ার পণ্য দেখুন।
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-6 px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium hover:bg-[#16A34A] transition-colors"
                  >
                    পণ্য দেখুন
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#E7E5DE]">
                  {cart.map(({ product, quantity }) => {
                    const price = getEffectivePrice(product);
                    return (
                      <div key={product.id} className="py-4 flex gap-4">
                        <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#F4F3EE] shrink-0 border border-[#E7E5DE]">
                          <ProductImage
                            src={product.imageUrl}
                            alt={product.title}
                            brand={product.brand}
                            category={product.category}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[11px] text-[#57534E] font-medium">
                                {product.brand} · {ORIGIN_LABELS_BN[product.origin] || product.origin}
                              </p>
                              <h4 className="text-sm font-semibold text-[#1A1A1A] line-clamp-2">
                                {product.title}
                              </h4>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`${product.title} সরান`}
                              className="text-[#57534E] hover:text-[#DC2626] p-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-[#E7E5DE] rounded-lg">
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, quantity - 1)}
                                aria-label="পরিমাণ কমান"
                                className="p-1.5 hover:bg-[#F4F3EE]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="px-3 text-xs font-semibold tabular-nums">
                                {formatNumberBn(quantity)}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(product.id, quantity + 1)}
                                aria-label="পরিমাণ বাড়ান"
                                className="p-1.5 hover:bg-[#F4F3EE]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-[#1A1A1A] tabular-nums">
                              {formatBDT(price * quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="umart-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/30 text-xs font-medium text-[#DC2626]">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  পূর্ণ নাম *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="যেমন: নুসরাত জাহান"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  মোবাইল নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm tabular-nums focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  ডেলিভারি এলাকা *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        zone: 'Inside Rajshahi' as const,
                        label: 'রাজশাহী শহরের ভেতরে',
                        charge: settings.insideRajshahiCharge,
                        note: 'একই দিনে / পরদিন ডেলিভারি',
                      },
                      {
                        zone: 'Outside Rajshahi' as const,
                        label: 'রাজশাহীর বাইরে / সারাদেশ',
                        charge: settings.outsideRajshahiCharge,
                        note: 'সারাদেশে ২–৪ দিনে ডেলিভারি',
                      },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.zone}
                      type="button"
                      onClick={() => setDeliveryZone(opt.zone)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        deliveryZone === opt.zone
                          ? 'border-[#16A34A] bg-[#16A34A]/5'
                          : 'border-[#E7E5DE] hover:border-[#1A1A1A]/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1A1A1A]">
                        <span>{opt.label}</span>
                        <span className="tabular-nums text-[#15803D] shrink-0">
                          {formatBDT(opt.charge)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#57534E]">{opt.note}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  সম্পূর্ণ ডেলিভারি ঠিকানা *
                </label>
                <textarea
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="বাসা/রোড, এলাকা, থানা, জেলা"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E7E5DE] text-sm focus:outline-none focus:border-[#1A1A1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                  পেমেন্ট মাধ্যম *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Cash on Delivery', 'bKash', 'Nagad'] as PaymentMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`px-3 py-2.5 rounded-lg border text-xs font-semibold transition-colors ${
                        paymentMethod === method
                          ? 'border-[#1A1A1A] bg-[#1A1A1A] text-white'
                          : 'border-[#E7E5DE] text-[#1A1A1A] hover:bg-[#F4F3EE]'
                      }`}
                    >
                      {PAYMENT_METHOD_LABELS_BN[method]}
                    </button>
                  ))}
                </div>

                {(paymentMethod === 'bKash' || paymentMethod === 'Nagad') && (
                  <div className="mt-3 p-3.5 rounded-lg bg-[#F4F3EE] border border-[#E7E5DE] space-y-2.5">
                    <p className="text-xs text-[#1A1A1A] leading-relaxed">
                      অনুগ্রহ করে <strong className="tabular-nums">{formatBDT(totalAmount)}</strong>{' '}
                      <strong>{PAYMENT_METHOD_LABELS_BN[paymentMethod]} সেন্ড মানি</strong> করুন{' '}
                      <strong className="font-mono">০১৭১২৫৫৮৮০২</strong> নম্বরে এবং নিচে
                      ট্রানজ্যাকশন আইডি (TrxID) দিন:
                    </p>
                    <input
                      type="text"
                      required
                      value={trxId}
                      onChange={(e) => setTrxId(e.target.value)}
                      placeholder={`${PAYMENT_METHOD_LABELS_BN[paymentMethod]} TrxID (যেমন: 9K7A2B4C1D)`}
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#E7E5DE] text-xs font-mono focus:outline-none focus:border-[#1A1A1A]"
                    />
                  </div>
                )}
              </div>
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="py-6 space-y-6">
              <div className="text-center">
                <div className="mx-auto w-14 h-14 rounded-full bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
                  ধন্যবাদ, {confirmedOrder.customerName}!
                </h3>
                <p className="mt-1.5 text-sm text-[#57534E]">
                  ইউ মার্ট রাজশাহী আপনার অর্ডারটি গ্রহণ করেছে।
                </p>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E7E5DE] rounded-xl p-5 space-y-3 text-sm">
                <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DE]">
                  <span className="text-[#57534E]">অর্ডার আইডি</span>
                  <span className="font-mono font-bold text-[#1A1A1A]">
                    {confirmedOrder.orderId}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E]">ডেলিভারি এলাকা</span>
                  <span className="font-medium text-[#1A1A1A]">
                    {DELIVERY_ZONE_LABELS_BN[confirmedOrder.deliveryZone]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#57534E]">পেমেন্ট মাধ্যম</span>
                  <span className="font-medium text-[#1A1A1A]">
                    {PAYMENT_METHOD_LABELS_BN[confirmedOrder.paymentMethod]}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E7E5DE]">
                  <span className="font-semibold text-[#1A1A1A]">মোট প্রদেয়</span>
                  <span className="font-bold text-lg text-[#15803D] tabular-nums">
                    {formatBDT(confirmedOrder.totalAmount)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={buildWhatsAppOrderUrl(confirmedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>হোয়াটসঅ্যাপে নিশ্চিত করুন</span>
                </a>

                <Link
                  to={`/track?id=${encodeURIComponent(confirmedOrder.orderId)}`}
                  onClick={handleClose}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#1A1A1A] text-[#1A1A1A] text-sm font-semibold hover:bg-[#F4F3EE] transition-colors"
                >
                  <Truck className="h-4 w-4" />
                  <span>অর্ডারের অবস্থান ট্র্যাক করুন</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== 'confirmed' && cart.length > 0 && (
          <div className="px-6 py-4 border-t border-[#E7E5DE] bg-[#FAFAFA] space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>পণ্যের মোট মূল্য</span>
                <span className="tabular-nums font-medium text-[#1A1A1A]">
                  {formatBDT(cartSubtotal)}
                </span>
              </div>
              {step === 'checkout' && (
                <div className="flex justify-between text-[#57534E]">
                  <span>ডেলিভারি চার্জ ({DELIVERY_ZONE_LABELS_BN[deliveryZone]})</span>
                  <span className="tabular-nums font-medium text-[#1A1A1A]">
                    {formatBDT(deliveryCharge)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#1A1A1A] pt-2 border-t border-[#E7E5DE]">
                <span>{step === 'checkout' ? 'সর্বমোট প্রদেয়' : 'সম্ভাব্য মোট'}</span>
                <span className="tabular-nums">
                  {formatBDT(step === 'checkout' ? totalAmount : cartSubtotal)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] transition-colors"
              >
                চেকআউট করুন
              </button>
            ) : (
              <button
                type="submit"
                form="umart-checkout-form"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#16A34A] text-white text-sm font-semibold hover:bg-[#15803D] disabled:opacity-60 transition-colors"
              >
                {submitting
                  ? 'অর্ডার জমা হচ্ছে...'
                  : `অর্ডার সম্পন্ন করুন · ${formatBDT(totalAmount)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
