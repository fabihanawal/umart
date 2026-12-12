import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'একটি অপ্রত্যাশিত ত্রুটি ঘটেছে।',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('U Mart ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center px-6 py-12">
          <div className="max-w-lg w-full bg-white border border-[#E7E5DE] rounded-2xl p-8 text-center shadow-sm">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-[#DC2626]/10 flex items-center justify-center text-[#DC2626]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-[#1A1A1A] mb-2">
              কিছু একটা সমস্যা হয়েছে
            </h1>
            <p className="text-sm text-[#57534E] mb-6 leading-relaxed">
              ইউ মার্ট লোড করার সময় একটি সমস্যা হয়েছে। কেনাকাটা চালিয়ে যেতে অনুগ্রহ করে
              পৃষ্ঠাটি পুনরায় লোড করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A1A1A] text-white text-sm font-medium hover:bg-[#333333] transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              <span>পৃষ্ঠা রিলোড করুন</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
