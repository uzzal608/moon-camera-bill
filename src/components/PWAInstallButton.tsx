import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

const INSTALL_BANNER_DISMISSED_KEY = 'moon_bill_pwa_banner_dismissed';

interface PWAInstallButtonProps {
  variant?: 'card' | 'banner' | 'button';
}

export function PWAInstallButton({
  variant = 'button',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(INSTALL_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(INSTALL_BANNER_DISMISSED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleInstallClick = () => {
    if (isInstallable) {
      void install();
    } else {
      setShowGuide(true);
    }
  };

  const guideModal = showGuide && (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="মোবাইলে অ্যাপ ইনস্টল করার নিয়ম"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-5 sm:p-6 border border-slate-200 shadow-lg space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="Moon Camera House"
              className="w-10 h-10 rounded-lg border border-slate-200 object-contain bg-white"
            />
            <div>
              <h3 className="text-base font-bold text-slate-900">
                মোবাইলে অ্যাপ ইনস্টল করুন
              </h3>
              <p className="text-xs text-slate-500">Moon Camera House Bill</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide(false)}
            className="text-slate-400 hover:text-slate-700 p-1"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isIOS ? (
          <ol className="text-sm text-slate-700 space-y-2.5 list-decimal list-inside">
            <li>
              <strong>Safari</strong> ব্রাউজারের নিচে{' '}
              <span className="inline-flex items-center gap-1 font-semibold text-slate-900">
                Share <Share className="w-3.5 h-3.5 text-[#1d4ed8]" />
              </span>{' '}
              আইকনে চাপুন।
            </li>
            <li>
              নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
            </li>
            <li>
              উপরে ডানে <strong>Add</strong> চাপলেই হোম স্ক্রিনে অ্যাপ আইকন চলে
              আসবে।
            </li>
          </ol>
        ) : (
          <ol className="text-sm text-slate-700 space-y-2.5 list-decimal list-inside">
            <li>
              <strong>Chrome</strong> ব্রাউজারের উপরে ডানে তিনটি ডট (⋮) মেনুতে
              চাপুন।
            </li>
            <li>
              <strong>Install app</strong> অথবা{' '}
              <strong>Add to Home screen</strong> অপশনে চাপুন।
            </li>
            <li>
              নিশ্চিত করলেই ফোনে Moon Bill অ্যাপ আইকন যোগ হয়ে যাবে।
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={() => setShowGuide(false)}
          className="w-full rounded-lg bg-[#0f2942] py-2.5 text-sm font-semibold text-white hover:bg-[#173a5c] transition-colors"
        >
          বুঝেছি
        </button>
      </div>
    </div>
  );

  // Banner variant: shown subtly only when not installed, not dismissed, and on installable/iOS browsers
  if (variant === 'banner') {
    if (isInstalled || dismissed || (!isInstallable && !isIOS)) {
      return null;
    }

    return (
      <>
        <div className="no-print bg-[#0f2942] text-white border-b border-[#173a5c]">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/pwa-192x192.png"
                alt="Moon Bill"
                className="w-8 h-8 rounded-md bg-white object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-semibold truncate">
                  মোবাইলে অ্যাপ হিসেবে ইনস্টল করুন
                </div>
                <div className="text-[11px] text-slate-300 truncate hidden sm:block">
                  হোম স্ক্রিন থেকে এক চাপে ওপেন করুন, অফলাইনেও বিল তৈরি করা যাবে।
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#0f2942] text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                {isInstallable ? 'ইনস্টল করুন' : 'কিভাবে করবেন'}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="p-1 text-slate-300 hover:text-white"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        {guideModal}
      </>
    );
  }

  // Card variant: always visible inside Settings so users can install anytime or see installed state
  if (variant === 'card') {
    return (
      <>
        <section className="no-print bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <img
              src="/pwa-192x192.png"
              alt="Moon Camera House"
              className="w-11 h-11 rounded-lg border border-slate-200 bg-white object-contain shrink-0"
            />
            <div>
              <div className="text-xs font-medium text-slate-500">
                মোবাইল অ্যাপ (PWA)
              </div>
              {isInstalled ? (
                <div className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  এই ডিভাইসে অ্যাপটি ইনস্টল করা আছে
                </div>
              ) : (
                <>
                  <div className="mt-0.5 text-sm font-semibold text-slate-900">
                    Moon Bill ফোনের হোম স্ক্রিনে ইনস্টল করুন
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ব্রাউজার ছাড়াই অ্যাপের মতো ব্যবহার ও অফলাইনে বিল খসড়া সংরক্ষণের সুবিধা।
                  </p>
                </>
              )}
            </div>
          </div>

          {!isInstalled && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0f2942] rounded-lg hover:bg-[#173a5c] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              {isInstallable ? (
                <>
                  <Download className="w-4 h-4" />
                  অ্যাপ ইনস্টল করুন
                </>
              ) : (
                <>
                  <Smartphone className="w-4 h-4" />
                  {isIOS ? 'iPhone-এ ইনস্টল' : 'ইনস্টলের নিয়ম'}
                </>
              )}
            </button>
          )}
        </section>
        {guideModal}
      </>
    );
  }

  // Default button variant: hides if already installed or unsupported
  if (isInstalled || (!isInstallable && !isIOS)) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="no-print inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0f2942] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5" />
        {isInstallable ? 'অ্যাপ ইনস্টল করুন' : 'iPhone-এ ইনস্টল'}
      </button>
      {guideModal}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="no-print fixed bottom-20 md:bottom-6 left-4 z-40 flex items-center gap-2 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm"
      role="status"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>অফলাইন মোড — সংরক্ষিত ডেটা দেখানো হচ্ছে।</span>
    </div>
  );
}
