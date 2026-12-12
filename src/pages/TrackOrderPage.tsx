import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Package, Search, Truck, XCircle } from 'lucide-react';
import { trackOrdersByQuery } from '../lib/storeService';
import { OrderStatus, OrderTrackingRecord } from '../types';
import {
  DELIVERY_ZONE_LABELS_BN,
  formatBDT,
  formatFirestoreDate,
  formatNumberBn,
  ORDER_STATUS_LABELS_BN,
  PAYMENT_METHOD_LABELS_BN,
} from '../lib/utils';

const PROGRESS_STEPS: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';
  const [queryText, setQueryText] = useState(initialId);
  const [results, setResults] = useState<OrderTrackingRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const runSearch = async (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setLoading(true);
    setSearched(true);
    try {
      const records = await trackOrdersByQuery(trimmed);
      setResults(records);
    } catch (error) {
      console.error('Order tracking lookup failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      runSearch(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(queryText);
  };

  return (
    <main className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-xl mx-auto mb-10">
        <p className="text-xs font-semibold tracking-wider text-[#15803D] mb-2">
          লাইভ অর্ডার অনুসন্ধান
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1A1A1A]">
          আপনার ইউ মার্ট অর্ডার ট্র্যাক করুন
        </h1>
        <p className="mt-2.5 text-sm text-[#57534E]">
          আপনার অর্ডার আইডি (যেমন <span className="font-mono text-[#1A1A1A]">UM-849210</span>) অথবা
          চেকআউটের সময় ব্যবহৃত মোবাইল নম্বর লিখুন।
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#E7E5DE] rounded-xl p-3 flex flex-col sm:flex-row gap-3 mb-10 shadow-xs"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="অর্ডার আইডি (UM-XXXXXX) অথবা মোবাইল নম্বর (017XXXXXXXX)"
            aria-label="অর্ডার আইডি বা মোবাইল নম্বর"
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#FAFAFA] border border-[#E7E5DE] text-sm focus:bg-white focus:outline-none focus:border-[#1A1A1A]"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-lg bg-[#1A1A1A] text-white text-sm font-semibold hover:bg-[#16A34A] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          {loading ? 'খোঁজা হচ্ছে...' : 'অর্ডার ট্র্যাক করুন'}
        </button>
      </form>

      {searched && !loading && results.length === 0 && (
        <div className="bg-white border border-[#E7E5DE] rounded-xl p-10 text-center">
          <Package className="h-10 w-10 text-[#57534E] mx-auto mb-3" />
          <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
            কোনো অর্ডার পাওয়া যায়নি
          </h2>
          <p className="mt-1.5 text-sm text-[#57534E]">
            আপনার অর্ডার আইডি বা ১১ সংখ্যার মোবাইল নম্বরটি পুনরায় যাচাই করুন অথবা
            হোয়াটসঅ্যাপে (০১৭১২৫৫৮৮০২) যোগাযোগ করুন।
          </p>
        </div>
      )}

      <div className="space-y-6">
        {results.map((order) => {
          const isCancelled = order.status === 'Cancelled';
          const currentIndex = PROGRESS_STEPS.indexOf(order.status);

          return (
            <section
              key={order.orderId}
              className="bg-white border border-[#E7E5DE] rounded-2xl p-6 sm:p-8 space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E7E5DE]">
                <div>
                  <p className="text-xs text-[#57534E]">অর্ডার রেফারেন্স</p>
                  <h2 className="font-mono text-xl font-bold text-[#1A1A1A]">
                    {order.orderId}
                  </h2>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-[#57534E]">মোট মূল্য</p>
                    <p className="text-lg font-bold text-[#1A1A1A] tabular-nums">
                      {formatBDT(order.totalAmount)}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      isCancelled
                        ? 'bg-[#DC2626]/10 text-[#DC2626]'
                        : order.status === 'Delivered'
                          ? 'bg-[#16A34A]/10 text-[#15803D]'
                          : 'bg-[#D4AF37]/15 text-[#8A6D14]'
                    }`}
                  >
                    {isCancelled ? (
                      <XCircle className="h-3.5 w-3.5" />
                    ) : order.status === 'Delivered' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Clock className="h-3.5 w-3.5" />
                    )}
                    <span>{ORDER_STATUS_LABELS_BN[order.status] || order.status}</span>
                  </span>
                </div>
              </div>

              {!isCancelled && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {PROGRESS_STEPS.map((step, idx) => {
                    const reached = idx <= currentIndex;
                    return (
                      <div
                        key={step}
                        className={`p-3 rounded-lg border text-center transition-colors ${
                          reached
                            ? 'border-[#16A34A] bg-[#16A34A]/5 text-[#15803D]'
                            : 'border-[#E7E5DE] bg-[#FAFAFA] text-[#57534E]'
                        }`}
                      >
                        <div className="flex items-center justify-center mb-1">
                          {step === 'Shipped' ? (
                            <Truck className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </div>
                        <p className="text-xs font-semibold">
                          {ORDER_STATUS_LABELS_BN[step]}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm pt-2">
                <div>
                  <p className="text-xs text-[#57534E]">ডেলিভারি এলাকা</p>
                  <p className="font-medium text-[#1A1A1A]">
                    {DELIVERY_ZONE_LABELS_BN[order.deliveryZone] || order.deliveryZone}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">পেমেন্ট মাধ্যম</p>
                  <p className="font-medium text-[#1A1A1A]">
                    {PAYMENT_METHOD_LABELS_BN[order.paymentMethod] || order.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#57534E]">সর্বশেষ আপডেট</p>
                  <p className="font-medium text-[#1A1A1A]">
                    {formatFirestoreDate(order.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="bg-[#FAFAFA] border border-[#E7E5DE] rounded-lg p-4 text-sm">
                <p className="text-xs font-semibold text-[#57534E] mb-1">
                  পণ্যসমূহ ({formatNumberBn(order.itemCount)}টি)
                </p>
                <p className="text-[#1A1A1A]">{order.itemsSummary}</p>
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
