import { useMemo, useState } from 'react';
import {
  Copy,
  FileText,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  CheckCircle2,
  LogIn,
} from 'lucide-react';
import type {
  CompanyProfile,
  PaymentMethod,
  PaymentStatus,
  SavedVoucherRecord,
} from '../types';
import {
  formatDateDisplay,
  formatDigits,
  formatMoney,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  SITE_TYPE_LABELS,
} from '../utils/voucherHelpers';

interface VoucherHistoryProps {
  vouchers: SavedVoucherRecord[];
  profile: CompanyProfile;
  loading: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  onNewVoucher: () => void;
  onEditVoucher: (voucher: SavedVoucherRecord) => void;
  onDuplicateVoucher: (voucher: SavedVoucherRecord) => void;
  onPrintVoucher: (voucher: SavedVoucherRecord) => void;
  onDeleteVoucher: (voucherId: string) => void;
  onUpdatePayment: (
    voucher: SavedVoucherRecord,
    paidAmount: number,
    method: PaymentMethod
  ) => Promise<void>;
}

export function VoucherHistory({
  vouchers,
  profile,
  loading,
  isSignedIn,
  onSignIn,
  onNewVoucher,
  onEditVoucher,
  onDuplicateVoucher,
  onPrintVoucher,
  onDeleteVoucher,
  onUpdatePayment,
}: VoucherHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'quotation' | PaymentStatus>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [paymentEditId, setPaymentEditId] = useState<string | null>(null);
  const [paymentAmountInput, setPaymentAmountInput] = useState('');
  const [paymentMethodInput, setPaymentMethodInput] = useState<PaymentMethod>('cash');
  const [updatingPayment, setUpdatingPayment] = useState(false);

  const bn = profile.showBengaliDigits;
  const cur = profile.currencySymbol;

  const stats = useMemo(() => {
    const invoices = vouchers.filter((v) => v.docType !== 'quotation');
    const quoteCount = vouchers.length - invoices.length;
    const totalBilled = invoices.reduce((s, v) => s + v.grandTotal, 0);
    const totalPaid = invoices.reduce((s, v) => s + v.paidAmount, 0);
    const totalDue = invoices.reduce((s, v) => s + v.dueAmount, 0);
    return { count: invoices.length, quoteCount, totalBilled, totalPaid, totalDue };
  }, [vouchers]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vouchers.filter((v) => {
      if (statusFilter === 'quotation') {
        if (v.docType !== 'quotation') return false;
      } else if (statusFilter !== 'all') {
        if (v.docType === 'quotation' || v.paymentStatus !== statusFilter) return false;
      }
      if (!q) return true;
      return (
        v.customerName.toLowerCase().includes(q) ||
        v.customerPhone.toLowerCase().includes(q) ||
        v.customerAddress.toLowerCase().includes(q) ||
        v.voucherNo.toLowerCase().includes(q)
      );
    });
  }, [vouchers, searchQuery, statusFilter]);

  const openPaymentEdit = (v: SavedVoucherRecord) => {
    setPaymentEditId(v.id);
    setPaymentAmountInput(String(v.paidAmount));
    setPaymentMethodInput(v.paymentMethod);
    setConfirmDeleteId(null);
  };

  const handleSavePayment = async (v: SavedVoucherRecord) => {
    setUpdatingPayment(true);
    try {
      const amount = Math.max(0, Math.min(v.grandTotal, Number(paymentAmountInput) || 0));
      await onUpdatePayment(v, amount, paymentMethodInput);
      setPaymentEditId(null);
    } finally {
      setUpdatingPayment(false);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-xl mx-auto mt-8">
        <FileText className="w-10 h-10 text-slate-400 mx-auto mb-4" />
        <h1 className="text-xl font-bold text-slate-900 mb-2">
          সংরক্ষিত বিল ভাউচারের হিসাব
        </h1>
        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          কাস্টমারদের তৈরি করা সব বিল ভাউচার নিরাপদে সংরক্ষণ করতে, বকেয়া হিসাব দেখতে এবং যেকোনো ডিভাইস থেকে পুনরায় প্রিন্ট করতে Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন।
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1d4ed8] text-white text-sm font-semibold rounded-lg hover:bg-[#1e40af] transition-colors whitespace-nowrap"
        >
          <LogIn className="w-4 h-4" />
          Google দিয়ে সাইন ইন করুন
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            সংরক্ষিত সকল বিল
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            গ্রাহকের বিল খুঁজুন, বকেয়া পরিশোধ আপডেট করুন বা পুনরায় প্রিন্ট করুন।
          </p>
        </div>
        <button
          type="button"
          onClick={onNewVoucher}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          নতুন বিল তৈরি
        </button>
      </div>

      {/* KPI Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">মোট বিল / কোটেশন</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatDigits(stats.count, bn)}
            {stats.quoteCount > 0 && (
              <span className="text-xs font-sans font-medium text-[#0f766e] ml-2">
                +{formatDigits(stats.quoteCount, bn)} কোটেশন
              </span>
            )}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">মোট বিল</div>
          <div className="mt-1.5 text-2xl font-bold text-[#0f2942] font-mono tabular-nums">
            {formatMoney(stats.totalBilled, cur, bn)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">মোট আদায়কৃত</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-800 font-mono tabular-nums">
            {formatMoney(stats.totalPaid, cur, bn)}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <div className="text-xs font-medium text-slate-500">মোট বকেয়া</div>
          <div className="mt-1.5 text-2xl font-bold text-red-800 font-mono tabular-nums">
            {formatMoney(stats.totalDue, cur, bn)}
          </div>
        </div>
      </section>

      {/* Search & Status Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="কাস্টমারের নাম, মোবাইল, ঠিকানা বা ভাউচার নং..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg overflow-x-auto">
          {(
            [
              { key: 'all', label: 'সকল' },
              { key: 'paid', label: 'পরিশোধিত' },
              { key: 'partial', label: 'আংশিক' },
              { key: 'unpaid', label: 'বকেয়া' },
              { key: 'quotation', label: 'কোটেশন' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.key
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table / Empty / Loading */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-12 bg-slate-100 rounded animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-9 h-9 text-slate-300 mx-auto mb-3" />
            <h2 className="text-base font-semibold text-slate-900 mb-1">
              {vouchers.length === 0
                ? 'এখনো কোনো বিল সংরক্ষিত নেই'
                : 'অনুসন্ধানের সাথে মিলছে এমন কোনো বিল পাওয়া যায়নি'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mb-5">
              {vouchers.length === 0
                ? 'ভাউচার তৈরি করে "সংরক্ষণ করুন" বাটনে ক্লিক করলে এখানে তালিকা আকারে থাকবে।'
                : 'অন্য নাম বা স্ট্যাটাস ফিল্টার দিয়ে চেষ্টা করুন।'}
            </p>
            {vouchers.length === 0 && (
              <button
                type="button"
                onClick={onNewVoucher}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0f2942] rounded-lg hover:bg-[#173a5c] transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                প্রথম বিল তৈরি করুন
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">ভাউচার নং ও তারিখ</th>
                  <th className="py-3 px-4">কাস্টমার ও সাইট</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">সর্বমোট বিল</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">জমা / বকেয়া</th>
                  <th className="py-3 px-4 whitespace-nowrap">অবস্থা</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">কাজ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((v) => {
                  const vBn = profile.showBengaliDigits;
                  const isQuote = v.docType === 'quotation';
                  const statusClass =
                    v.paymentStatus === 'paid'
                      ? 'text-emerald-800'
                      : v.paymentStatus === 'partial'
                      ? 'text-amber-800'
                      : 'text-red-800';
                  const isEditingPay = paymentEditId === v.id;
                  const isConfirmingDel = confirmDeleteId === v.id;

                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-slate-50/70 transition-colors align-top"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-mono font-semibold text-slate-900 text-xs tabular-nums">
                          {formatDigits(v.voucherNo, vBn)}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {formatDateDisplay(v.date, vBn)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <div className="font-semibold text-slate-900">
                          {v.customerName}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {SITE_TYPE_LABELS[v.siteType]}
                          {v.customerPhone ? ` · ${formatDigits(v.customerPhone, vBn)}` : ''}
                          {v.itemCount > 0 ? ` · ${formatDigits(v.itemCount, vBn)}টি পণ্য` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono font-semibold text-slate-900 tabular-nums">
                        {formatMoney(v.grandTotal, v.currencySymbol, vBn)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono text-xs tabular-nums">
                        {isQuote ? (
                          <span className="font-sans text-slate-400">আনুমানিক দর</span>
                        ) : (
                          <>
                            <div className="text-emerald-800">
                              জমা: {formatMoney(v.paidAmount, v.currencySymbol, vBn)}
                            </div>
                            {v.dueAmount > 0 && (
                              <div className="text-red-800 font-semibold mt-0.5">
                                বাকি: {formatMoney(v.dueAmount, v.currencySymbol, vBn)}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isQuote ? (
                          <span className="text-xs font-semibold text-[#0f766e]">
                            কোটেশন
                          </span>
                        ) : (
                          <>
                            <span className={`text-xs font-semibold ${statusClass}`}>
                              {PAYMENT_STATUS_LABELS[v.paymentStatus]}
                            </span>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {PAYMENT_METHOD_LABELS[v.paymentMethod]}
                            </div>
                          </>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {isEditingPay ? (
                          <div className="inline-flex flex-col sm:flex-row items-end sm:items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              max={v.grandTotal}
                              step="any"
                              value={paymentAmountInput}
                              onChange={(e) => setPaymentAmountInput(e.target.value)}
                              className="w-24 px-2 py-1 text-xs font-mono border border-slate-300 rounded"
                              aria-label="জমার পরিমাণ"
                            />
                            <select
                              value={paymentMethodInput}
                              onChange={(e) =>
                                setPaymentMethodInput(e.target.value as PaymentMethod)
                              }
                              className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                            >
                              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
                                (m) => (
                                  <option key={m} value={m}>
                                    {PAYMENT_METHOD_LABELS[m]}
                                  </option>
                                )
                              )}
                            </select>
                            <button
                              type="button"
                              disabled={updatingPayment}
                              onClick={() => handleSavePayment(v)}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-700 rounded hover:bg-emerald-800"
                            >
                              সেভ
                            </button>
                            <button
                              type="button"
                              onClick={() => setPaymentEditId(null)}
                              className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900"
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : isConfirmingDel ? (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs text-red-700 font-medium">
                              মুছবেন?
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteVoucher(v.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 text-xs font-semibold text-white bg-red-700 rounded hover:bg-red-800"
                            >
                              হ্যাঁ
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            {!isQuote && v.dueAmount > 0 && (
                              <button
                                type="button"
                                onClick={() => openPaymentEdit(v)}
                                className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                                title="পেমেন্ট আপডেট করুন"
                                aria-label="পেমেন্ট আপডেট করুন"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onPrintVoucher(v)}
                              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                              title="প্রিন্ট / PDF"
                              aria-label="প্রিন্ট করুন"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditVoucher(v)}
                              className="p-1.5 text-[#1d4ed8] hover:bg-blue-50 rounded transition-colors"
                              title="সম্পাদনা করুন"
                              aria-label="সম্পাদনা করুন"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateVoucher(v)}
                              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                              title="কপি করে নতুন বিল"
                              aria-label="কপি করে নতুন বিল"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(v.id);
                                setPaymentEditId(null);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                              title="মুছে ফেলুন"
                              aria-label="মুছে ফেলুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
