import { useMemo, useState } from 'react';
import {
  LogIn,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  ListPlus,
  Trash2,
} from 'lucide-react';
import type { CatalogItem, CompanyProfile, ItemCategory } from '../types';
import {
  CATEGORY_LABELS,
  formatMoney,
  STARTER_CATALOG_PRESETS,
  UNIT_OPTIONS,
} from '../utils/voucherHelpers';

interface CatalogManagerProps {
  items: CatalogItem[];
  profile: CompanyProfile;
  loading: boolean;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSaveItem: (item: Omit<CatalogItem, 'id'> & { id?: string }) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
  onSeedStarter: () => Promise<void>;
  onAddToCurrentBill: (item: {
    name: string;
    category: ItemCategory;
    unit: string;
    defaultPrice: number;
    defaultWarranty: string;
  }) => void;
}

export function CatalogManager({
  items,
  profile,
  loading,
  isSignedIn,
  onSignIn,
  onSaveItem,
  onDeleteItem,
  onSeedStarter,
  onAddToCurrentBill,
}: CatalogManagerProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ItemCategory>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('camera');
  const [unit, setUnit] = useState('পিস');
  const [defaultPrice, setDefaultPrice] = useState('');
  const [defaultWarranty, setDefaultWarranty] = useState('১ বছর');
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const bn = profile.showBengaliDigits;
  const cur = profile.currencySymbol;

  const displayList = useMemo(() => {
    const source = isSignedIn
      ? items
      : STARTER_CATALOG_PRESETS.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category,
          unit: p.unit,
          defaultPrice: p.defaultPrice,
          defaultWarranty: p.defaultWarranty,
        }));
    const q = search.trim().toLowerCase();
    return source.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q);
    });
  }, [isSignedIn, items, search, categoryFilter]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('camera');
    setUnit('পিস');
    setDefaultPrice('');
    setDefaultWarranty('১ বছর');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSaveItem({
        id: editingId ?? undefined,
        name: name.trim(),
        category,
        unit,
        defaultPrice: Math.max(0, Number(defaultPrice) || 0),
        defaultWarranty: defaultWarranty.trim(),
      });
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (item: CatalogItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setUnit(item.unit);
    setDefaultPrice(String(item.defaultPrice));
    setDefaultWarranty(item.defaultWarranty);
  };

  const handleSeed = async () => {
    if (!isSignedIn) {
      onSignIn();
      return;
    }
    setSeeding(true);
    try {
      await onSeedStarter();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            পণ্যের তালিকা ও মূল্য
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            নিয়মিত ব্যবহৃত ক্যামেরা, এনভিআর, হার্ড ডিস্ক ও ক্যাবলের দাম সেভ রাখুন — এক ক্লিকেই বিলে যুক্ত হবে।
          </p>
        </div>

        {isSignedIn && items.length === 0 && !loading && (
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeed}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0f2942] rounded-lg hover:bg-[#173a5c] disabled:opacity-60 transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <ListPlus className="w-4 h-4" />
            {seeding ? 'যুক্ত হচ্ছে...' : 'প্রাথমিক তালিকা লোড করুন'}
          </button>
        )}
      </div>

      {!isSignedIn && (
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700">
            নিচের তালিকাটি নমুনা হিসেবে দেখানো হচ্ছে। নিজের পণ্যের দাম সংরক্ষণ করতে সাইন ইন করুন।
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] whitespace-nowrap self-start sm:self-auto"
          >
            <LogIn className="w-4 h-4" />
            সাইন ইন করুন
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4 lg:sticky lg:top-20"
        >
          <h2 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-100">
            {editingId ? 'পণ্য সম্পাদনা করুন' : 'নতুন পণ্য যোগ করুন'}
          </h2>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              পণ্যের নাম ও বিবরণ *
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: 4MP বুলেট আইপি ক্যামেরা"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ক্যাটাগরি
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ItemCategory)}
                className="w-full px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                একক
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-2.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                একক মূল্য ({cur})
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={defaultPrice}
                onChange={(e) => setDefaultPrice(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ওয়ারেন্টি
              </label>
              <input
                type="text"
                maxLength={80}
                value={defaultWarranty}
                onChange={(e) => setDefaultWarranty(e.target.value)}
                placeholder="১ বছর"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#1d4ed8] rounded-lg hover:bg-[#1e40af] disabled:opacity-60 transition-colors"
            >
              <PackagePlus className="w-4 h-4" />
              {saving ? 'সংরক্ষণ হচ্ছে...' : editingId ? 'আপডেট করুন' : 'তালিকায় যোগ করুন'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                বাতিল
              </button>
            )}
          </div>
        </form>

        {/* List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="পণ্যের নাম দিয়ে খুঁজুন..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'all' | ItemCategory)
              }
              className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
            >
              <option value="all">সকল ক্যাটাগরি</option>
              {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((k) => (
                <option key={k} value={k}>
                  {CATEGORY_LABELS[k]}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-11 bg-slate-100 rounded animate-pulse" />
                ))}
              </div>
            ) : displayList.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                {isSignedIn && items.length === 0
                  ? 'আপনার পণ্যের তালিকা খালি। বাম পাশ থেকে নতুন পণ্য যোগ করুন অথবা "প্রাথমিক তালিকা লোড করুন" বাটনে ক্লিক করুন।'
                  : 'কোনো পণ্য পাওয়া যায়নি।'}
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {displayList.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {CATEGORY_LABELS[item.category]}
                        {' · '}
                        একক: {item.unit}
                        {item.defaultWarranty ? ` · ওয়ারেন্টি: ${item.defaultWarranty}` : ''}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono font-semibold text-sm text-[#0f2942] tabular-nums">
                        {formatMoney(item.defaultPrice, cur, bn)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddToCurrentBill(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1d4ed8] bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        বিলে নিন
                      </button>

                      {isSignedIn && (
                        confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={async () => {
                                await onDeleteItem(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 text-xs font-semibold text-white bg-red-700 rounded"
                            >
                              মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-1 text-xs text-slate-500"
                            >
                              না
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => startEdit(item)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 rounded"
                              aria-label="পণ্য সম্পাদনা"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="p-1.5 text-slate-400 hover:text-red-700 rounded"
                              aria-label="পণ্য মুছুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
