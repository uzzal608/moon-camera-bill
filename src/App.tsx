import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Building2,
  CheckCircle2,
  FilePlus2,
  FileText,
  Package,
  AlertCircle,
  X,
} from 'lucide-react';
import { auth, googleProvider } from './firebase';
import type {
  AppView,
  CatalogItem,
  CompanyProfile,
  DocumentType,
  ItemCategory,
  PaymentMethod,
  SavedVoucherRecord,
  VoucherDraft,
} from './types';
import {
  calculateTotals,
  createBlankDraft,
  createInitialSampleDraft,
  DEFAULT_COMPANY_PROFILE,
  DEFAULT_QUOTATION_TERMS,
  generateVoucherNo,
  isQuotationVoucherNo,
  makeSafeId,
  switchVoucherNoPrefix,
} from './utils/voucherHelpers';
import {
  deleteCatalogItem,
  deleteVoucherWithItems,
  loadCatalogItems,
  loadCompanyProfile,
  loadVoucherItems,
  loadVouchers,
  saveCatalogItem,
  saveCompanyProfile,
  saveVoucher,
  seedStarterCatalog,
  updateVoucherPayment,
} from './services/firestoreService';
import { VoucherBuilder } from './components/VoucherBuilder';
import { VoucherHistory } from './components/VoucherHistory';
import { CatalogManager } from './components/CatalogManager';
import { CompanySettings } from './components/CompanySettings';
import { VoucherPaper } from './components/VoucherPaper';
import {
  OfflineIndicator,
  PWAInstallButton,
} from './components/PWAInstallButton';

const DRAFT_BUFFER_KEY = 'cctv_billbook_draft_v3';

interface ToastState {
  type: 'success' | 'error';
  message: string;
}

function getFriendlyError(err: unknown): string {
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message) as { error?: string };
      if (parsed.error?.includes('Quota exceeded')) {
        return 'আজকের ফ্রি ডেটাবেস লিমিট শেষ হয়েছে। আগামীকাল আবার চেষ্টা করুন।';
      }
      if (parsed.error?.includes('Missing or insufficient permissions')) {
        return 'অনুমতি নেই। অনুগ্রহ করে আবার সাইন ইন করে চেষ্টা করুন।';
      }
    } catch {
      if (err.message.includes('popup-closed-by-user')) {
        return 'সাইন ইন বাতিল করা হয়েছে।';
      }
      if (err.message.includes('popup-blocked')) {
        return 'ব্রাউজার পপ-আপ ব্লক করেছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।';
      }
    }
  }
  return 'কাজটি সম্পন্ন করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।';
}

export default function App() {
  const [view, setView] = useState<AppView>('builder');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [vouchers, setVouchers] = useState<SavedVoucherRecord[]>([]);

  const [loadingData, setLoadingData] = useState(false);
  const [savingVoucher, setSavingVoucher] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [draft, setDraft] = useState<VoucherDraft>(() => {
    try {
      const cached = localStorage.getItem(DRAFT_BUFFER_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as VoucherDraft;
        if (parsed && Array.isArray(parsed.items)) {
          return {
            ...parsed,
            docType:
              parsed.docType === 'quotation' || isQuotationVoucherNo(parsed.voucherNo)
                ? 'quotation'
                : 'invoice',
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return createInitialSampleDraft(DEFAULT_COMPANY_PROFILE);
  });

  const [printTarget, setPrintTarget] = useState<VoucherDraft | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((type: ToastState['type'], message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3500);
  }, []);

  // Persist current working draft locally so nothing is lost on refresh or sign-in
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_BUFFER_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage quota errors
    }
  }, [draft]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load user's Firestore data once auth is ready
  const refreshUserData = useCallback(async (uid: string) => {
    setLoadingData(true);
    try {
      const [loadedProfile, loadedCatalog, loadedVouchers] = await Promise.all([
        loadCompanyProfile(uid),
        loadCatalogItems(uid),
        loadVouchers(uid),
      ]);
      setProfile(loadedProfile);
      setCatalogItems(loadedCatalog);
      setVouchers(loadedVouchers);
      setDraft((prev) => {
        if (prev.id) return prev;
        const isDefaultWarranty =
          !prev.warrantyNote.trim() ||
          prev.warrantyNote.trim() ===
            DEFAULT_COMPANY_PROFILE.defaultWarrantyNote.trim();
        const isDefaultInvoiceNotes =
          !prev.notes.trim() ||
          prev.notes.trim() === DEFAULT_COMPANY_PROFILE.defaultTerms.trim();
        return {
          ...prev,
          voucherNo: generateVoucherNo(
            loadedProfile.nextVoucherNumber,
            prev.docType
          ),
          businessName: loadedProfile.businessName,
          businessTagline: loadedProfile.tagline,
          businessAddress: loadedProfile.address,
          businessPhone: loadedProfile.phone,
          businessEmail: loadedProfile.email,
          currencySymbol: loadedProfile.currencySymbol,
          showBengaliDigits: loadedProfile.showBengaliDigits,
          warrantyNote: isDefaultWarranty
            ? loadedProfile.defaultWarrantyNote
            : prev.warrantyNote,
          notes:
            prev.docType === 'quotation'
              ? prev.notes || DEFAULT_QUOTATION_TERMS
              : isDefaultInvoiceNotes
              ? loadedProfile.defaultTerms
              : prev.notes,
        };
      });
    } catch (err) {
      showToast('error', getFriendlyError(err));
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setCatalogItems([]);
      setVouchers([]);
      return;
    }
    void refreshUserData(user.uid);
  }, [authReady, user, refreshUserData]);

  const totals = useMemo(() => calculateTotals(draft), [draft]);
  const printTotals = useMemo(
    () => calculateTotals(printTarget ?? draft),
    [printTarget, draft]
  );

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('success', 'সফলভাবে সাইন ইন হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('success', 'সাইন আউট সম্পন্ন হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleNewBlank = () => {
    setDraft(createBlankDraft(profile, draft.docType));
    setView('builder');
  };

  const handleChangeDocType = (nextType: DocumentType) => {
    setDraft((prev) => {
      if (prev.docType === nextType) return prev;
      const isDefaultInvoiceNotes =
        prev.notes.trim() === '' ||
        prev.notes.trim() === profile.defaultTerms.trim() ||
        prev.notes.trim() === DEFAULT_COMPANY_PROFILE.defaultTerms.trim();
      const isDefaultQuoteNotes =
        prev.notes.trim() === '' ||
        prev.notes.trim() === DEFAULT_QUOTATION_TERMS.trim();
      const nextNotes =
        nextType === 'quotation'
          ? isDefaultInvoiceNotes
            ? DEFAULT_QUOTATION_TERMS
            : prev.notes
          : isDefaultQuoteNotes
          ? profile.defaultTerms
          : prev.notes;
      return {
        ...prev,
        docType: nextType,
        voucherNo: switchVoucherNoPrefix(
          prev.voucherNo,
          nextType,
          profile.nextVoucherNumber
        ),
        notes: nextNotes,
      };
    });
  };

  const handleLoadSample = () => {
    const sample = createInitialSampleDraft(profile);
    const activeType = draft.docType;
    setDraft({
      ...sample,
      docType: activeType,
      voucherNo: generateVoucherNo(profile.nextVoucherNumber, activeType),
      notes:
        activeType === 'quotation' ? DEFAULT_QUOTATION_TERMS : sample.notes,
    });
    setView('builder');
    showToast(
      'success',
      activeType === 'quotation'
        ? 'নমুনা কোটেশন লোড করা হয়েছে।'
        : 'নমুনা সিসিটিভি বিল লোড করা হয়েছে।'
    );
  };

  const handlePrintCurrent = () => {
    setPrintTarget(draft);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleSaveVoucher = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    if (!draft.customerName.trim()) {
      showToast('error', 'অনুগ্রহ করে কাস্টমারের নাম লিখুন।');
      return;
    }
    const validItems = draft.items.filter((i) => i.description.trim().length > 0);
    if (validItems.length === 0) {
      showToast('error', 'অন্তত একটি পণ্যের বিবরণ যোগ করুন।');
      return;
    }

    setSavingVoucher(true);
    try {
      const result = await saveVoucher(user.uid, draft, profile);
      const [nextVouchers, nextProfile] = await Promise.all([
        loadVouchers(user.uid),
        loadCompanyProfile(user.uid),
      ]);
      setVouchers(nextVouchers);
      setProfile(nextProfile);
      setDraft((prev) => ({
        ...prev,
        id: result.voucherId,
      }));
      showToast(
        'success',
        draft.docType === 'quotation'
          ? result.isNew
            ? 'কোটেশনটি ক্লাউডে সংরক্ষিত হয়েছে।'
            : 'কোটেশনটি আপডেট করা হয়েছে।'
          : result.isNew
          ? 'বিল ভাউচারটি ক্লাউডে সংরক্ষিত হয়েছে।'
          : 'বিল ভাউচারটি আপডেট করা হয়েছে।'
      );
    } catch (err) {
      showToast('error', getFriendlyError(err));
    } finally {
      setSavingVoucher(false);
    }
  };

  const toDraftFromRecord = (
    record: SavedVoucherRecord,
    items: VoucherDraft['items'],
    asDuplicate: boolean
  ): VoucherDraft => ({
    id: asDuplicate ? null : record.id,
    docType: record.docType,
    voucherNo: asDuplicate
      ? generateVoucherNo(profile.nextVoucherNumber, record.docType)
      : record.voucherNo,
    date: asDuplicate ? new Date().toISOString().slice(0, 10) : record.date,
    customerName: record.customerName,
    customerPhone: record.customerPhone,
    customerAddress: record.customerAddress,
    siteType: record.siteType,
    businessName: record.businessName || profile.businessName,
    businessTagline: record.businessTagline || profile.tagline,
    businessAddress: record.businessAddress || profile.address,
    businessPhone: record.businessPhone || profile.phone,
    businessEmail: record.businessEmail || profile.email,
    currencySymbol: record.currencySymbol,
    showBengaliDigits: record.showBengaliDigits,
    items:
      items.length > 0
        ? items
        : [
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
    installationCharge: record.installationCharge,
    discountType: record.discountType,
    discountValue: record.discountValue,
    paidAmount: asDuplicate ? 0 : record.paidAmount,
    paymentMethod: record.paymentMethod,
    warrantyNote: record.warrantyNote,
    notes: record.notes,
  });

  const handleEditVoucher = async (record: SavedVoucherRecord) => {
    if (!user) return;
    try {
      const items = await loadVoucherItems(user.uid, record.id);
      setDraft(toDraftFromRecord(record, items, false));
      setView('builder');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleDuplicateVoucher = async (record: SavedVoucherRecord) => {
    if (!user) return;
    try {
      const items = await loadVoucherItems(user.uid, record.id);
      const clonedItems = items.map((it) => ({ ...it, id: makeSafeId('it') }));
      setDraft(toDraftFromRecord(record, clonedItems, true));
      setView('builder');
      showToast('success', 'নতুন ভাউচার হিসেবে কপি করা হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handlePrintSavedVoucher = async (record: SavedVoucherRecord) => {
    if (!user) return;
    try {
      const items = await loadVoucherItems(user.uid, record.id);
      const fullDraft = toDraftFromRecord(record, items, false);
      setPrintTarget(fullDraft);
      setTimeout(() => {
        window.print();
      }, 120);
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleDeleteVoucher = async (voucherId: string) => {
    if (!user) return;
    try {
      await deleteVoucherWithItems(user.uid, voucherId);
      setVouchers((prev) => prev.filter((v) => v.id !== voucherId));
      if (draft.id === voucherId) {
        setDraft((prev) => ({ ...prev, id: null }));
      }
      showToast('success', 'বিল ভাউচারটি মুছে ফেলা হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleUpdatePayment = async (
    record: SavedVoucherRecord,
    paidAmount: number,
    method: PaymentMethod
  ) => {
    if (!user) return;
    try {
      await updateVoucherPayment(user.uid, record, paidAmount, method);
      const refreshed = await loadVouchers(user.uid);
      setVouchers(refreshed);
      showToast('success', 'পেমেন্ট তথ্য আপডেট হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleSaveCatalogItem = async (
    item: Omit<CatalogItem, 'id'> & { id?: string }
  ) => {
    if (!user) return;
    try {
      await saveCatalogItem(user.uid, item);
      const refreshed = await loadCatalogItems(user.uid);
      setCatalogItems(refreshed);
      showToast('success', 'পণ্যটি তালিকায় সংরক্ষিত হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleDeleteCatalogItem = async (itemId: string) => {
    if (!user) return;
    try {
      await deleteCatalogItem(user.uid, itemId);
      setCatalogItems((prev) => prev.filter((c) => c.id !== itemId));
      showToast('success', 'পণ্যটি তালিকা থেকে মুছে ফেলা হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleSeedStarter = async () => {
    if (!user) return;
    try {
      await seedStarterCatalog(user.uid);
      const refreshed = await loadCatalogItems(user.uid);
      setCatalogItems(refreshed);
      showToast('success', 'প্রাথমিক সিসিটিভি পণ্যের তালিকা যুক্ত হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    }
  };

  const handleAddCatalogToBill = (item: {
    name: string;
    category: ItemCategory;
    unit: string;
    defaultPrice: number;
    defaultWarranty: string;
  }) => {
    setDraft((prev) => {
      const onlyOneEmpty =
        prev.items.length === 1 &&
        prev.items[0].description.trim() === '' &&
        prev.items[0].unitPrice === 0;
      const newItem = {
        id: makeSafeId('it'),
        description: item.name,
        category: item.category,
        warranty: item.defaultWarranty,
        quantity: item.category === 'cable' ? 50 : 1,
        unit: item.unit,
        unitPrice: item.defaultPrice,
      };
      return {
        ...prev,
        items: onlyOneEmpty ? [newItem] : [...prev.items, newItem],
      };
    });
    setView('builder');
    showToast('success', `"${item.name}" বিলে যুক্ত হয়েছে।`);
  };

  const handleSaveProfile = async (next: CompanyProfile) => {
    setProfile(next);
    setDraft((prev) => ({
      ...prev,
      businessName: next.businessName,
      businessTagline: next.tagline,
      businessAddress: next.address,
      businessPhone: next.phone,
      businessEmail: next.email,
      currencySymbol: next.currencySymbol,
      showBengaliDigits: next.showBengaliDigits,
      voucherNo: prev.id
        ? prev.voucherNo
        : generateVoucherNo(next.nextVoucherNumber, prev.docType),
      warrantyNote: next.defaultWarrantyNote,
      notes:
        prev.docType === 'quotation' ? prev.notes : next.defaultTerms,
    }));

    if (!user) {
      showToast('success', 'প্রতিষ্ঠানের তথ্য বর্তমান বিলে প্রয়োগ করা হয়েছে।');
      return;
    }

    setSavingProfile(true);
    try {
      await saveCompanyProfile(user.uid, next);
      showToast('success', 'প্রতিষ্ঠানের তথ্য ক্লাউডে সংরক্ষিত হয়েছে।');
    } catch (err) {
      showToast('error', getFriendlyError(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const navItems: { id: AppView; label: string; icon: typeof FileText }[] = [
    { id: 'builder', label: 'ভাউচার তৈরি', icon: FilePlus2 },
    { id: 'history', label: 'সকল বিল', icon: FileText },
    { id: 'catalog', label: 'পণ্যের তালিকা', icon: Package },
    { id: 'settings', label: 'প্রতিষ্ঠান', icon: Building2 },
  ];

  return (
    <>
      {/* Main Interactive Screen Application */}
      <div className="no-print min-h-screen bg-[#f4f6f8] text-slate-900 flex flex-col">
        {/* Strict 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => setView('builder')}
              className="text-lg font-bold tracking-tight text-[#0f2942] whitespace-nowrap shrink-0 cursor-pointer"
            >
              সিসিটিভি বিলবুক
            </button>

            {/* Zone 2: Clean Single-Line Nav Links */}
            <nav
              className="hidden md:flex items-center gap-7 text-sm font-medium"
              aria-label="প্রধান নেভিগেশন"
            >
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#1d4ed8] text-[#0f2942] font-semibold'
                        : 'border-transparent text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={handleNewBlank}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#0f2942] rounded-lg hover:bg-[#173a5c] transition-colors whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="w-4 h-4" />
                নতুন বিল
              </button>
            </div>
          </div>
        </header>

        {/* Subtle Dismissible Mobile App Install Banner */}
        <PWAInstallButton variant="banner" />

        {/* Inline Toast Banner */}
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto z-50 md:max-w-sm">
            <div
              className={`flex items-center justify-between gap-3 px-4 py-3 rounded-lg border shadow-sm text-sm font-medium ${
                toast.type === 'success'
                  ? 'bg-white border-emerald-200 text-emerald-900'
                  : 'bg-white border-red-200 text-red-900'
              }`}
              role="status"
            >
              <div className="flex items-center gap-2 min-w-0">
                {toast.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                )}
                <span className="truncate">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-slate-700 shrink-0"
                aria-label="বন্ধ করুন"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-24 md:pb-12">
          {view === 'builder' && (
            <VoucherBuilder
              draft={draft}
              totals={totals}
              catalogItems={catalogItems}
              saving={savingVoucher}
              isSignedIn={Boolean(user)}
              onChangeDraft={setDraft}
              onChangeDocType={handleChangeDocType}
              onSave={handleSaveVoucher}
              onPrint={handlePrintCurrent}
              onNewBlank={handleNewBlank}
              onLoadSample={handleLoadSample}
            />
          )}

          {view === 'history' && (
            <VoucherHistory
              vouchers={vouchers}
              profile={profile}
              loading={loadingData}
              isSignedIn={Boolean(user)}
              onSignIn={handleSignIn}
              onNewVoucher={handleNewBlank}
              onEditVoucher={handleEditVoucher}
              onDuplicateVoucher={handleDuplicateVoucher}
              onPrintVoucher={handlePrintSavedVoucher}
              onDeleteVoucher={handleDeleteVoucher}
              onUpdatePayment={handleUpdatePayment}
            />
          )}

          {view === 'catalog' && (
            <CatalogManager
              items={catalogItems}
              profile={profile}
              loading={loadingData}
              isSignedIn={Boolean(user)}
              onSignIn={handleSignIn}
              onSaveItem={handleSaveCatalogItem}
              onDeleteItem={handleDeleteCatalogItem}
              onSeedStarter={handleSeedStarter}
              onAddToCurrentBill={handleAddCatalogToBill}
            />
          )}

          {view === 'settings' && (
            <CompanySettings
              profile={profile}
              user={user}
              saving={savingProfile}
              onSaveProfile={handleSaveProfile}
              onSignIn={handleSignIn}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Quiet Desktop Footer */}
        <footer className="hidden md:block border-t border-slate-200 bg-white">
          <div className="max-w-[1380px] mx-auto px-6 py-4 flex items-center justify-between text-xs text-slate-500">
            <span>সিসিটিভি বিলবুক — সিসি ক্যামেরা ইনস্টলেশন ও যন্ত্রপাতির বিল ভাউচার</span>
            <span>
              {user ? `সংযুক্ত অ্যাকাউন্ট: ${user.email}` : 'ক্লাউড ব্যাকআপের জন্য প্রতিষ্ঠান ট্যাব থেকে সাইন ইন করুন'}
            </span>
          </div>
        </footer>

        {/* Mobile Bottom Navigation (compact <= 15% sticky height) */}
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 h-16"
          aria-label="মোবাইল নেভিগেশন"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active ? 'text-[#1d4ed8] font-semibold' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Offline Connectivity Banner */}
        <OfflineIndicator />
      </div>

      {/* Dedicated Full-Width A4 Print Layer */}
      <div className="print-only-container">
        <VoucherPaper draft={printTarget ?? draft} totals={printTotals} />
      </div>
    </>
  );
}
