import { useEffect, useState } from 'react';
import { Check, LogIn, LogOut, Save } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { CompanyProfile } from '../types';
import { CURRENCY_OPTIONS } from '../utils/voucherHelpers';
import { PWAInstallButton } from './PWAInstallButton';

interface CompanySettingsProps {
  profile: CompanyProfile;
  user: User | null;
  saving: boolean;
  onSaveProfile: (next: CompanyProfile) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function CompanySettings({
  profile,
  user,
  saving,
  onSaveProfile,
  onSignIn,
  onSignOut,
}: CompanySettingsProps) {
  const [form, setForm] = useState<CompanyProfile>(profile);
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile(form);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          প্রতিষ্ঠানের তথ্য ও সেটিংস
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          এখানে আপনার দোকান বা প্রতিষ্ঠানের নাম, ঠিকানা ও মোবাইল নম্বর সংরক্ষণ করলে প্রতিটি নতুন বিলে স্বয়ংক্রিয়ভাবে বসে যাবে।
        </p>
      </div>

      {/* Account Card */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-medium text-slate-500">ক্লাউড সিঙ্ক অ্যাকাউন্ট</div>
          {user ? (
            <div className="mt-1">
              <div className="text-sm font-semibold text-slate-900">
                {user.displayName || 'ব্যবহারকারী'}
              </div>
              <div className="text-xs text-slate-500">{user.email}</div>
            </div>
          ) : (
            <div className="mt-1 text-sm text-slate-700">
              সাইন ইন করা নেই — তথ্যগুলো এখন শুধু এই ডিভাইসে অস্থায়ীভাবে কাজ করছে।
            </div>
          )}
        </div>
        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            সাইন আউট
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <LogIn className="w-4 h-4" />
            Google দিয়ে সাইন ইন
          </button>
        )}
      </section>

      {/* Mobile App Install Card */}
      <PWAInstallButton variant="card" />

      {/* Business Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              প্রতিষ্ঠানের নাম *
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
              placeholder="যেমন: আলফা সিকিউরিটি সিস্টেমস"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              সেবার সংক্ষিপ্ত বিবরণ / ট্যাগলাইন
            </label>
            <input
              type="text"
              maxLength={160}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              placeholder="সিসি ক্যামেরা, এনভিআর ও সিকিউরিটি সিস্টেম বিক্রয় ও ইনস্টলেশন"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              মোবাইল নম্বর *
            </label>
            <input
              type="tel"
              maxLength={60}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg"
              placeholder="017XX-XXXXXX"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ইমেইল (ঐচ্ছিক)
            </label>
            <input
              type="email"
              maxLength={120}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              placeholder="info@example.com"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 mb-1">
              প্রতিষ্ঠানের ঠিকানা *
            </label>
            <input
              type="text"
              maxLength={300}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              placeholder="দোকান নম্বর, মার্কেট, এলাকা, জেলা"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              মুদ্রার চিহ্ন
            </label>
            <select
              value={form.currencySymbol}
              onChange={(e) =>
                setForm({
                  ...form,
                  currencySymbol: e.target.value as CompanyProfile['currencySymbol'],
                })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              {CURRENCY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              পরবর্তী ভাউচার নম্বর
            </label>
            <input
              type="number"
              min={1}
              max={999999}
              value={form.nextVoucherNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  nextVoucherNumber: Math.max(
                    1,
                    Math.round(Number(e.target.value) || 1)
                  ),
                })
              }
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              সংখ্যা প্রদর্শনের ধরন
            </label>
            <select
              value={form.showBengaliDigits ? 'bn' : 'en'}
              onChange={(e) =>
                setForm({ ...form, showBengaliDigits: e.target.value === 'bn' })
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="bn">বাংলা সংখ্যা (১, ২, ৩)</option>
              <option value="en">ইংরেজি সংখ্যা (1, 2, 3)</option>
            </select>
          </div>
        </div>

        <div className="space-y-4 pt-3 border-t border-slate-100">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ডিফল্ট ওয়ারেন্টি নোট
            </label>
            <input
              type="text"
              maxLength={300}
              value={form.defaultWarrantyNote}
              onChange={(e) =>
                setForm({ ...form, defaultWarrantyNote: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              ডিফল্ট শর্তাবলি (ভাউচারের নিচে প্রিন্ট হবে)
            </label>
            <textarea
              rows={4}
              maxLength={600}
              value={form.defaultTerms}
              onChange={(e) => setForm({ ...form, defaultTerms: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {savedFlag && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Check className="w-4 h-4" />
              সংরক্ষিত হয়েছে
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : user ? 'তথ্য সংরক্ষণ করুন' : 'প্রয়োগ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
