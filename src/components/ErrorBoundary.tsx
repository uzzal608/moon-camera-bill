import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'অ্যাপটিতে একটি অনাকাঙ্ক্ষিত সমস্যা হয়েছে।';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error && parsed.error.includes('Quota exceeded')) {
        readable = 'আজকের ফ্রি ডেটাবেস লিমিট শেষ হয়েছে। আগামীকাল আবার চেষ্টা করুন।';
      } else if (parsed.error && parsed.error.includes('Missing or insufficient permissions')) {
        readable = 'এই তথ্য দেখার বা পরিবর্তনের অনুমতি নেই। অনুগ্রহ করে আবার সাইন ইন করুন।';
      }
    } catch {
      if (error.message && error.message.length < 180) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f4f6f8] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
            <AlertCircle className="w-10 h-10 text-red-700 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-slate-900 mb-2">
              সমস্যা দেখা দিয়েছে
            </h1>
            <p className="text-sm text-slate-600 mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0f2942] text-white text-sm font-medium rounded-lg hover:bg-[#173a5c] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              পুনরায় লোড করুন
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
