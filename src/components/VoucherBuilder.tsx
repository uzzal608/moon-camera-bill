import { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ClipboardList,
  Copy,
  FilePlus2,
  Plus,
  Printer,
  Receipt,
  Save,
  Trash2,
  CopyPlus,
} from 'lucide-react';
import type {
  CatalogItem,
  DocumentType,
  ItemCategory,
  PaymentMethod,
  SiteType,
  VoucherDraft,
  VoucherItemDraft,
  VoucherTotals,
} from '../types';
import {
  buildWhatsAppSummary,
  CATEGORY_LABELS,
  formatDigits,
  formatMoney,
  makeSafeId,
  PAYMENT_METHOD_LABELS,
  SITE_TYPE_LABELS,
  STARTER_CATALOG_PRESETS,
  UNIT_OPTIONS,
} from '../utils/voucherHelpers';
import { VoucherPaper } from './VoucherPaper';

interface VoucherBuilderProps {
  draft: VoucherDraft;
  totals: VoucherTotals;
  catalogItems: CatalogItem[];
  saving: boolean;
  isSignedIn: boolean;
  onChangeDraft: (updater: (prev: VoucherDraft) => VoucherDraft) => void;
  onChangeDocType: (docType: DocumentType) => void;
  onSave: () => void;
  onPrint: () => void;
  onNewBlank: () => void;
  onLoadSample: () => void;
}

export function VoucherBuilder({
  draft,
  totals,
  catalogItems,
  saving,
  isSignedIn,
  onChangeDraft,
  onChangeDocType,
  onSave,
  onPrint,
  onNewBlank,
  onLoadSample,
}: VoucherBuilderProps) {
  const [mobilePane, setMobilePane] = useState<'form' | 'preview'>('form');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [openDropdownItemId, setOpenDropdownItemId] = useState<string | null>(null);
  const [dropdownShowAll, setDropdownShowAll] = useState(false);

  const bn = draft.showBengaliDigits;
  const cur = draft.currencySymbol;
  const isQuote = draft.docType === 'quotation';

  useEffect(() => {
    if (!openDropdownItemId) return;
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest(`[data-product-combobox="${openDropdownItemId}"]`)) {
        setOpenDropdownItemId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openDropdownItemId]);

  const quickTemplates =
    catalogItems.length > 0
      ? catalogItems.slice(0, 50).map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          unit: c.unit,
          defaultPrice: c.defaultPrice,
          defaultWarranty: c.defaultWarranty,
        }))
      : STARTER_CATALOG_PRESETS;

  const updateField = <K extends keyof VoucherDraft>(key: K, value: VoucherDraft[K]) => {
    onChangeDraft((prev) => ({ ...prev, [key]: value }));
  };

  const updateItem = (
    itemId: string,
    patch: Partial<VoucherItemDraft>
  ) => {
    onChangeDraft((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
    }));
  };

  const addBlankItem = () => {
    onChangeDraft((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: makeSafeId('it'),
          description: '',
          category: 'accessory',
          warranty: '',
          quantity: 1,
          unit: 'পিস',
          unitPrice: 0,
        },
      ],
    }));
  };

  const applyTemplateToItem = (
    item: VoucherItemDraft,
    preset: {
      name: string;
      category: ItemCategory;
      unit: string;
      defaultPrice: number;
      defaultWarranty: string;
    }
  ) => {
    updateItem(item.id, {
      description: preset.name,
      category: preset.category,
      warranty: preset.defaultWarranty,
      unit: preset.unit,
      unitPrice: preset.defaultPrice,
      quantity:
        item.quantity <= 1 && preset.category === 'cable'
          ? 50
          : item.quantity > 0
          ? item.quantity
          : 1,
    });
    setOpenDropdownItemId(null);
  };

  const duplicateItem = (item: VoucherItemDraft) => {
    onChangeDraft((prev) => {
      const idx = prev.items.findIndex((i) => i.id === item.id);
      const copy: VoucherItemDraft = { ...item, id: makeSafeId('it') };
      const next = [...prev.items];
      next.splice(idx + 1, 0, copy);
      return { ...prev, items: next };
    });
  };

  const removeItem = (itemId: string) => {
    onChangeDraft((prev) => {
      if (prev.items.length <= 1) {
        return {
          ...prev,
          items: [
            {
              id: makeSafeId('it'),
              description: '',
              category: 'camera',
              warranty: '',
              quantity: 1,
              unit: 'পিস',
              unitPrice: 0,
            },
          ],
        };
      }
      return {
        ...prev,
        items: prev.items.filter((it) => it.id !== itemId),
      };
    });
  };

  const handleCopySummary = async () => {
    const text = buildWhatsAppSummary(draft, totals);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      {/* Start Menu: Document Purpose Selector */}
      <section
        className="bg-white border border-slate-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        aria-label="ডকুমেন্টের ধরন নির্বাচন"
      >
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold text-slate-900">
            কী তৈরি করতে চান নির্বাচন করুন
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
            {isQuote
              ? 'কোটেশন মোড চালু আছে — গ্রাহকের জন্য আনুমানিক দরপত্র তৈরি হবে।'
              : 'বিল ভাউচার মোড চালু আছে — চূড়ান্ত বিল, জমা ও বকেয়া হিসাবসহ তৈরি হবে।'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 shrink-0 sm:w-[340px]">
          <button
            type="button"
            onClick={() => onChangeDocType('invoice')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
              !isQuote
                ? 'bg-[#0f2942] text-white border-[#0f2942]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Receipt className="w-4 h-4 shrink-0" />
            <span>Bill / Invoice</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeDocType('quotation')}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap ${
              isQuote
                ? 'bg-[#0f766e] text-white border-[#0f766e]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <ClipboardList className="w-4 h-4 shrink-0" />
            <span>Quotation</span>
          </button>
        </div>
      </section>

      {/* Compact Workspace Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {draft.id
              ? isQuote
                ? 'কোটেশন সম্পাদনা'
                : 'বিল ভাউচার সম্পাদনা'
              : isQuote
              ? 'নতুন কোটেশন তৈরি'
              : 'নতুন বিল ভাউচার তৈরি'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {isQuote ? 'কোটেশন নং ' : 'ভাউচার নং '}
            <span className="font-mono font-medium">{formatDigits(draft.voucherNo, bn)}</span>
            {' · '}
            {isQuote ? 'আনুমানিক মোট ' : 'সর্বমোট '}
            <span className="font-mono font-semibold text-[#0f2942] tabular-nums">{formatMoney(totals.grandTotal, cur, bn)}</span>
            {!isQuote && totals.dueAmount > 0 && (
              <>
                {' · '}
                বকেয়া <span className="font-mono font-semibold text-red-700 tabular-nums">{formatMoney(totals.dueAmount, cur, bn)}</span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {copiedSummary ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" />
                কপি হয়েছে
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                সারাংশ কপি
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" />
            প্রিন্ট / PDF
          </button>

          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" />
            {saving
              ? 'সংরক্ষণ হচ্ছে...'
              : isSignedIn
              ? draft.id
                ? 'আপডেট করুন'
                : 'সংরক্ষণ করুন'
              : 'সংরক্ষণ (সাইন ইন)'}
          </button>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="flex lg:hidden items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setMobilePane('form')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mobilePane === 'form'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600'
          }`}
        >
          তথ্য ও পণ্য লিখুন
        </button>
        <button
          type="button"
          onClick={() => setMobilePane('preview')}
          className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
            mobilePane === 'preview'
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-600'
          }`}
        >
          {isQuote ? 'কোটেশন প্রিভিউ' : 'ভাউচার প্রিভিউ'}
        </button>
      </div>

      {/* Split Workspace: Left Form / Right Live Paper Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Editor Form */}
        <div
          className={`lg:col-span-7 space-y-6 ${
            mobilePane === 'preview' ? 'hidden lg:block' : 'block'
          }`}
        >
          {/* Section 1: Date & Customer Details */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">
                ১. তারিখ ও গ্রাহকের তথ্য
              </h2>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="text-[#1d4ed8] hover:underline font-medium whitespace-nowrap"
                >
                  নমুনা বিল
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={onNewBlank}
                  className="text-slate-600 hover:text-slate-900 font-medium inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <FilePlus2 className="w-3.5 h-3.5" />
                  খালি ফর্ম
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {isQuote ? 'কোটেশন নং' : 'ভাউচার নং'}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.voucherNo}
                  onChange={(e) => updateField('voucherNo', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  placeholder={isQuote ? 'QTN-2026-001' : 'BILL-2026-001'}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  তারিখ
                </label>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  কাজের ধরন
                </label>
                <select
                  value={draft.siteType}
                  onChange={(e) => updateField('siteType', e.target.value as SiteType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                >
                  {(Object.keys(SITE_TYPE_LABELS) as SiteType[]).map((key) => (
                    <option key={key} value={key}>
                      {SITE_TYPE_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  কাস্টমারের নাম *
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={draft.customerName}
                  onChange={(e) => updateField('customerName', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  placeholder="যেমন: মোঃ রহিম উদ্দিন / রহমান এন্টারপ্রাইজ"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  কাস্টমারের মোবাইল নম্বর
                </label>
                <input
                  type="tel"
                  maxLength={40}
                  value={draft.customerPhone}
                  onChange={(e) => updateField('customerPhone', e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  placeholder="01XXXXXXXXX"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                কাস্টমারের ঠিকানা
              </label>
              <input
                type="text"
                maxLength={300}
                value={draft.customerAddress}
                onChange={(e) => updateField('customerAddress', e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                placeholder="বাড়ি/অফিস নম্বর, রোড, এলাকা, শহর"
              />
            </div>
          </section>

          {/* Section 2: Products & Equipment */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <h2 className="text-base font-semibold text-slate-900">
                ২. পণ্য ও যন্ত্রপাতির বিবরণ
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                মোট {formatDigits(draft.items.length, bn)}টি সারি
              </span>
            </div>

            {/* Line Items Rows */}
            <div className="divide-y divide-slate-200">
              {draft.items.map((item, idx) => {
                const lineTotal =
                  Math.max(0, Number(item.quantity) || 0) *
                  Math.max(0, Number(item.unitPrice) || 0);
                const isDropdownOpen = openDropdownItemId === item.id;
                const searchTerm = item.description.trim().toLowerCase();
                const dropdownOptions =
                  dropdownShowAll || !searchTerm
                    ? quickTemplates
                    : quickTemplates.filter((tpl) =>
                        tpl.name.toLowerCase().includes(searchTerm)
                      );
                return (
                  <div key={item.id} className="py-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        পণ্য #{formatDigits(idx + 1, bn)}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-semibold text-[#0f2942] tabular-nums">
                          {formatMoney(lineTotal, cur, bn)}
                        </span>
                        <button
                          type="button"
                          onClick={() => duplicateItem(item)}
                          className="p-1 text-slate-400 hover:text-slate-700 transition-colors"
                          title="কপি করুন"
                          aria-label="পণ্য কপি করুন"
                        >
                          <CopyPlus className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1 text-slate-400 hover:text-red-700 transition-colors"
                          title="মুছে ফেলুন"
                          aria-label="পণ্য মুছে ফেলুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-2 sm:gap-3">
                      <div
                        className="col-span-12 sm:col-span-6 relative"
                        data-product-combobox={item.id}
                      >
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          পণ্যের বিবরণ (মডেল / স্পেক)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            maxLength={240}
                            value={item.description}
                            onFocus={() => {
                              setOpenDropdownItemId(item.id);
                              setDropdownShowAll(true);
                            }}
                            onChange={(e) => {
                              updateItem(item.id, { description: e.target.value });
                              setOpenDropdownItemId(item.id);
                              setDropdownShowAll(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') {
                                setOpenDropdownItemId(null);
                              }
                            }}
                            className="w-full pl-3 pr-9 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                            placeholder="তালিকা থেকে নির্বাচন করুন বা লিখুন"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (isDropdownOpen && dropdownShowAll) {
                                setOpenDropdownItemId(null);
                              } else {
                                setOpenDropdownItemId(item.id);
                                setDropdownShowAll(true);
                              }
                            }}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 rounded transition-colors"
                            aria-label="পণ্যের তালিকা দেখুন"
                            title="পণ্যের তালিকা দেখুন"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isDropdownOpen ? 'rotate-180 text-[#1d4ed8]' : ''
                              }`}
                            />
                          </button>
                        </div>

                        {isDropdownOpen && (
                          <div
                            className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-slate-300 rounded-lg shadow-lg max-h-60 overflow-y-auto divide-y divide-slate-100"
                            role="listbox"
                            aria-label="পণ্যের তালিকা"
                          >
                            {dropdownOptions.length === 0 ? (
                              <div className="px-3 py-2.5 text-xs text-slate-500">
                                তালিকায় মিল পাওয়া যায়নি — আপনি চাইলে নিজের মতো নাম লিখে রাখতে পারেন।
                              </div>
                            ) : (
                              dropdownOptions.map((tpl) => {
                                const isSelected = item.description === tpl.name;
                                return (
                                  <button
                                    key={tpl.id}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => applyTemplateToItem(item, tpl)}
                                    className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                                      isSelected
                                        ? 'bg-blue-50 text-[#0f2942]'
                                        : 'hover:bg-slate-50 text-slate-800'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="text-xs sm:text-sm font-medium truncate">
                                        {tpl.name}
                                      </div>
                                      <div className="text-[11px] text-slate-500">
                                        {CATEGORY_LABELS[tpl.category]}
                                        {tpl.defaultWarranty
                                          ? ` · ${tpl.defaultWarranty}`
                                          : ''}
                                      </div>
                                    </div>
                                    <span className="text-xs font-mono font-semibold text-[#0f2942] tabular-nums whitespace-nowrap shrink-0">
                                      {formatMoney(tpl.defaultPrice, cur, bn)}
                                    </span>
                                  </button>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>

                      <div className="col-span-6 sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          ধরন
                        </label>
                        <select
                          value={item.category}
                          onChange={(e) =>
                            updateItem(item.id, {
                              category: e.target.value as ItemCategory,
                            })
                          }
                          className="w-full px-2 sm:px-2.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                        >
                          {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map(
                            (cat) => (
                              <option key={cat} value={cat}>
                                {CATEGORY_LABELS[cat]}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div className="col-span-6 sm:col-span-3">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1 truncate">
                          <span className="sm:hidden">ওয়ারেন্টি</span>
                          <span className="hidden sm:inline">ওয়ারেন্টি (ঐচ্ছিক)</span>
                        </label>
                        <input
                          type="text"
                          maxLength={80}
                          value={item.warranty}
                          onChange={(e) =>
                            updateItem(item.id, { warranty: e.target.value })
                          }
                          className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                          placeholder="১ বছর"
                        />
                      </div>

                      <div className="col-span-3 sm:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1 truncate">
                          পরিমাণ
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.quantity === 0 ? '' : item.quantity}
                          onChange={(e) =>
                            updateItem(item.id, {
                              quantity: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-1.5 py-2 text-center text-xs sm:text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                          placeholder="1"
                        />
                      </div>

                      <div className="col-span-4 sm:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1 truncate">
                          একক
                        </label>
                        <select
                          value={item.unit}
                          onChange={(e) =>
                            updateItem(item.id, { unit: e.target.value })
                          }
                          className="w-full px-1.5 sm:px-2.5 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                        >
                          {UNIT_OPTIONS.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-5 sm:col-span-6">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1 truncate">
                          একক মূল্য ({cur})
                        </label>
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          onChange={(e) =>
                            updateItem(item.id, {
                              unitPrice: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2 sm:px-3 py-2 text-xs sm:text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addBlankItem}
              className="w-full py-2.5 border border-dashed border-slate-300 hover:border-[#1d4ed8] text-sm font-medium text-[#1d4ed8] hover:bg-blue-50/40 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              নতুন পণ্য যোগ করুন
            </button>
          </section>

          {/* Section 3: Charges, Discount, Payment & Notes */}
          <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
              {isQuote
                ? '৩. চার্জ, ছাড় ও শর্তাবলি'
                : '৩. চার্জ, ছাড় ও পেমেন্ট হিসাব'}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ইনস্টলেশন ও সার্ভিস চার্জ ({cur})
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={draft.installationCharge === 0 ? '' : draft.installationCharge}
                  onChange={(e) =>
                    updateField(
                      'installationCharge',
                      Math.max(0, Number(e.target.value) || 0)
                    )
                  }
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ছাড় / ডিসকাউন্ট
                </label>
                <div className="flex gap-2">
                  <select
                    value={draft.discountType}
                    onChange={(e) =>
                      updateField(
                        'discountType',
                        e.target.value as VoucherDraft['discountType']
                      )
                    }
                    className="w-24 px-2 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  >
                    <option value="flat">{cur} টাকা</option>
                    <option value="percent">% হার</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={draft.discountValue === 0 ? '' : draft.discountValue}
                    onChange={(e) =>
                      updateField(
                        'discountValue',
                        Math.max(0, Number(e.target.value) || 0)
                      )
                    }
                    className="flex-1 px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                    placeholder="0"
                  />
                </div>
              </div>

              {!isQuote && (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-slate-700">
                        অগ্রিম / জমা ({cur})
                      </label>
                      <div className="flex items-center gap-2 text-[11px]">
                        <button
                          type="button"
                          onClick={() => updateField('paidAmount', totals.grandTotal)}
                          className="text-emerald-700 hover:underline font-medium"
                        >
                          সম্পূর্ণ জমা
                        </button>
                        <button
                          type="button"
                          onClick={() => updateField('paidAmount', 0)}
                          className="text-slate-500 hover:underline"
                        >
                          বকেয়া
                        </button>
                      </div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={draft.paidAmount === 0 ? '' : draft.paidAmount}
                      onChange={(e) =>
                        updateField(
                          'paidAmount',
                          Math.max(0, Number(e.target.value) || 0)
                        )
                      }
                      className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      পেমেন্ট মাধ্যম
                    </label>
                    <select
                      value={draft.paymentMethod}
                      onChange={(e) =>
                        updateField('paymentMethod', e.target.value as PaymentMethod)
                      }
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                    >
                      {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map(
                        (method) => (
                          <option key={method} value={method}>
                            {PAYMENT_METHOD_LABELS[method]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ওয়ারেন্টি তথ্য
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={draft.warrantyNote}
                  onChange={(e) => updateField('warrantyNote', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                  placeholder="যেমন: ক্যামেরা ও এনভিআর ১ বছরের ওয়ারেন্টি"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  শর্তাবলি / বিশেষ নোট
                </label>
                <textarea
                  rows={3}
                  maxLength={600}
                  value={draft.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                />
              </div>
            </div>

            {/* Compact Business Override Toggle inside form */}
            <details className="pt-2 border-t border-slate-100">
              <summary className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer select-none">
                এই বিলের জন্য প্রতিষ্ঠানের তথ্য সম্পাদনা করুন ({draft.businessName})
              </summary>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    প্রতিষ্ঠানের নাম
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={draft.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    মোবাইল নম্বর
                  </label>
                  <input
                    type="tel"
                    maxLength={60}
                    value={draft.businessPhone}
                    onChange={(e) => updateField('businessPhone', e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    ঠিকানা
                  </label>
                  <input
                    type="text"
                    maxLength={300}
                    value={draft.businessAddress}
                    onChange={(e) => updateField('businessAddress', e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  />
                </div>
              </div>
            </details>
          </section>
        </div>

        {/* RIGHT COLUMN: Live Sticky Printable Voucher Preview */}
        <div
          className={`lg:col-span-5 lg:sticky lg:top-20 ${
            mobilePane === 'form' ? 'hidden lg:block' : 'block'
          }`}
        >
          <VoucherPaper draft={draft} totals={totals} compact />
          <p className="text-center text-xs text-slate-500 mt-3">
            প্রিন্ট / PDF বাটনে ক্লিক করলে সম্পূর্ণ A4 ফরম্যাটে পরিষ্কারভাবে প্রিন্ট হবে।
          </p>
        </div>
      </div>
    </div>
  );
}
