import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CatalogItem,
  CompanyProfile,
  PaymentMethod,
  PaymentStatus,
  SavedVoucherRecord,
  VoucherDraft,
  VoucherItemDraft,
} from '../types';
import {
  calculateTotals,
  DEFAULT_COMPANY_PROFILE,
  isQuotationVoucherNo,
  makeSafeId,
  roundMoney,
  STARTER_CATALOG_PRESETS,
} from '../utils/voucherHelpers';

function clampStr(val: string | undefined | null, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

function clampNum(val: number, min: number, max: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function toMillis(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  return Date.now();
}

export async function loadCompanyProfile(uid: string): Promise<CompanyProfile> {
  const path = `users/${uid}/profile/company`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'profile', 'company'));
    if (!snap.exists()) {
      return { ...DEFAULT_COMPANY_PROFILE };
    }
    const d = snap.data();
    return {
      businessName: String(d.businessName ?? DEFAULT_COMPANY_PROFILE.businessName),
      tagline: String(d.tagline ?? ''),
      address: String(d.address ?? ''),
      phone: String(d.phone ?? ''),
      email: String(d.email ?? ''),
      currencySymbol: (['৳', 'Tk', '₹', '$'].includes(d.currencySymbol)
        ? d.currencySymbol
        : '৳') as CompanyProfile['currencySymbol'],
      defaultTerms: String(d.defaultTerms ?? DEFAULT_COMPANY_PROFILE.defaultTerms),
      defaultWarrantyNote: String(d.defaultWarrantyNote ?? ''),
      showBengaliDigits: Boolean(d.showBengaliDigits ?? true),
      nextVoucherNumber: Math.max(1, Math.round(Number(d.nextVoucherNumber) || 1)),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCompanyProfile(
  uid: string,
  profile: CompanyProfile
): Promise<void> {
  const path = `users/${uid}/profile/company`;
  try {
    await setDoc(doc(db, 'users', uid, 'profile', 'company'), {
      ownerId: uid,
      businessName: clampStr(profile.businessName || DEFAULT_COMPANY_PROFILE.businessName, 120),
      tagline: clampStr(profile.tagline, 160),
      address: clampStr(profile.address, 300),
      phone: clampStr(profile.phone, 60),
      email: clampStr(profile.email, 120),
      currencySymbol: ['৳', 'Tk', '₹', '$'].includes(profile.currencySymbol)
        ? profile.currencySymbol
        : '৳',
      defaultTerms: clampStr(profile.defaultTerms, 600),
      defaultWarrantyNote: clampStr(profile.defaultWarrantyNote, 300),
      showBengaliDigits: Boolean(profile.showBengaliDigits),
      nextVoucherNumber: Math.round(clampNum(profile.nextVoucherNumber, 1, 999999)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCatalogItems(uid: string): Promise<CatalogItem[]> {
  const path = `users/${uid}/catalog`;
  try {
    const q = query(
      collection(db, 'users', uid, 'catalog'),
      where('ownerId', '==', uid),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          name: String(d.name ?? ''),
          category: d.category as CatalogItem['category'],
          unit: String(d.unit ?? 'পিস'),
          defaultPrice: Number(d.defaultPrice) || 0,
          defaultWarranty: String(d.defaultWarranty ?? ''),
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'bn'));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCatalogItem(
  uid: string,
  item: Omit<CatalogItem, 'id'> & { id?: string }
): Promise<string> {
  const itemId = item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : makeSafeId('cat');
  const path = `users/${uid}/catalog/${itemId}`;
  try {
    const ref = doc(db, 'users', uid, 'catalog', itemId);
    const existing = item.id ? await getDoc(ref) : null;
    if (existing && existing.exists()) {
      await updateDoc(ref, {
        name: clampStr(item.name, 160),
        category: item.category,
        unit: clampStr(item.unit || 'পিস', 30),
        defaultPrice: roundMoney(clampNum(item.defaultPrice, 0, 10000000)),
        defaultWarranty: clampStr(item.defaultWarranty, 80),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        name: clampStr(item.name, 160),
        category: item.category,
        unit: clampStr(item.unit || 'পিস', 30),
        defaultPrice: roundMoney(clampNum(item.defaultPrice, 0, 10000000)),
        defaultWarranty: clampStr(item.defaultWarranty, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return itemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteCatalogItem(uid: string, itemId: string): Promise<void> {
  const path = `users/${uid}/catalog/${itemId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'catalog', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCatalog(uid: string): Promise<void> {
  const path = `users/${uid}/catalog`;
  try {
    const batch = writeBatch(db);
    // Keep batch compact (<= 10 docs perQuota guidance)
    const initialTen = STARTER_CATALOG_PRESETS.slice(0, 10);
    for (const preset of initialTen) {
      const ref = doc(db, 'users', uid, 'catalog', preset.id);
      batch.set(ref, {
        ownerId: uid,
        name: clampStr(preset.name, 160),
        category: preset.category,
        unit: clampStr(preset.unit, 30),
        defaultPrice: roundMoney(clampNum(preset.defaultPrice, 0, 10000000)),
        defaultWarranty: clampStr(preset.defaultWarranty, 80),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadVouchers(uid: string): Promise<SavedVoucherRecord[]> {
  const path = `users/${uid}/vouchers`;
  try {
    const q = query(
      collection(db, 'users', uid, 'vouchers'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const voucherNo = String(d.voucherNo ?? '');
        return {
          id: docSnap.id,
          docType: isQuotationVoucherNo(voucherNo) ? ('quotation' as const) : ('invoice' as const),
          voucherNo,
          date: String(d.date ?? ''),
          customerName: String(d.customerName ?? ''),
          customerPhone: String(d.customerPhone ?? ''),
          customerAddress: String(d.customerAddress ?? ''),
          siteType: d.siteType as SavedVoucherRecord['siteType'],
          businessName: String(d.businessName ?? ''),
          businessTagline: String(d.businessTagline ?? ''),
          businessAddress: String(d.businessAddress ?? ''),
          businessPhone: String(d.businessPhone ?? ''),
          businessEmail: String(d.businessEmail ?? ''),
          currencySymbol: (['৳', 'Tk', '₹', '$'].includes(d.currencySymbol)
            ? d.currencySymbol
            : '৳') as SavedVoucherRecord['currencySymbol'],
          showBengaliDigits: Boolean(d.showBengaliDigits ?? true),
          subtotal: Number(d.subtotal) || 0,
          installationCharge: Number(d.installationCharge) || 0,
          discountType: d.discountType === 'percent' ? ('percent' as const) : ('flat' as const),
          discountValue: Number(d.discountValue) || 0,
          discountAmount: Number(d.discountAmount) || 0,
          grandTotal: Number(d.grandTotal) || 0,
          paidAmount: Number(d.paidAmount) || 0,
          dueAmount: Number(d.dueAmount) || 0,
          paymentStatus: (['paid', 'partial', 'unpaid'].includes(d.paymentStatus)
            ? d.paymentStatus
            : 'unpaid') as PaymentStatus,
          paymentMethod: (['cash', 'bkash', 'nagad', 'bank', 'card', 'other'].includes(
            d.paymentMethod
          )
            ? d.paymentMethod
            : 'cash') as PaymentMethod,
          warrantyNote: String(d.warrantyNote ?? ''),
          notes: String(d.notes ?? ''),
          itemCount: Math.round(Number(d.itemCount) || 0),
          createdAtMs: toMillis(d.createdAt),
          updatedAtMs: toMillis(d.updatedAt),
        };
      })
      .sort((a, b) => {
        const byDate = b.date.localeCompare(a.date);
        return byDate !== 0 ? byDate : b.createdAtMs - a.createdAtMs;
      });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadVoucherItems(
  uid: string,
  voucherId: string
): Promise<VoucherItemDraft[]> {
  const path = `users/${uid}/vouchers/${voucherId}/items`;
  try {
    const q = query(
      collection(db, 'users', uid, 'vouchers', voucherId, 'items'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          order: Number(d.order) || 0,
          item: {
            id: docSnap.id,
            description: String(d.description ?? ''),
            category: d.category as VoucherItemDraft['category'],
            warranty: String(d.warranty ?? ''),
            quantity: Number(d.quantity) || 1,
            unit: String(d.unit ?? 'পিস'),
            unitPrice: Number(d.unitPrice) || 0,
          },
        };
      })
      .sort((a, b) => a.order - b.order)
      .map((entry) => entry.item);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveVoucher(
  uid: string,
  draft: VoucherDraft,
  profileForCounter: CompanyProfile
): Promise<{ voucherId: string; isNew: boolean; nextCounter: number }> {
  const isNew = !draft.id;
  const voucherId =
    draft.id && /^[a-zA-Z0-9_-]+$/.test(draft.id) ? draft.id : makeSafeId('v');
  const path = `users/${uid}/vouchers/${voucherId}`;

  const validItems = draft.items
    .filter((it) => it.description.trim().length > 0)
    .slice(0, 100);
  const totals = calculateTotals({ ...draft, items: validItems });

  const dateStr = /^\d{4}-\d{2}-\d{2}$/.test(draft.date)
    ? draft.date
    : new Date().toISOString().slice(0, 10);

  const voucherRef = doc(db, 'users', uid, 'vouchers', voucherId);

  const isQuote = draft.docType === 'quotation';
  const rawVoucherNo = clampStr(
    draft.voucherNo || (isQuote ? 'QTN-001' : 'BILL-001'),
    40
  );
  const finalVoucherNo =
    isQuote && !isQuotationVoucherNo(rawVoucherNo)
      ? clampStr(
          /^BILL([-_\s])/i.test(rawVoucherNo)
            ? rawVoucherNo.replace(/^BILL([-_\s])/i, 'QTN$1')
            : `QTN-${rawVoucherNo}`,
          40
        )
      : rawVoucherNo;

  const basePayload = {
    voucherNo: finalVoucherNo,
    date: dateStr,
    customerName: clampStr(draft.customerName || 'সম্মানিত গ্রাহক', 120),
    customerPhone: clampStr(draft.customerPhone, 40),
    customerAddress: clampStr(draft.customerAddress, 300),
    siteType: draft.siteType,
    businessName: clampStr(draft.businessName, 120),
    businessTagline: clampStr(draft.businessTagline, 160),
    businessAddress: clampStr(draft.businessAddress, 300),
    businessPhone: clampStr(draft.businessPhone, 60),
    businessEmail: clampStr(draft.businessEmail, 120),
    currencySymbol: ['৳', 'Tk', '₹', '$'].includes(draft.currencySymbol)
      ? draft.currencySymbol
      : '৳',
    showBengaliDigits: Boolean(draft.showBengaliDigits),
    subtotal: roundMoney(clampNum(totals.subtotal, 0, 100000000)),
    installationCharge: roundMoney(clampNum(totals.installationCharge, 0, 10000000)),
    discountType: draft.discountType,
    discountValue: roundMoney(clampNum(draft.discountValue, 0, 10000000)),
    discountAmount: roundMoney(clampNum(totals.discountAmount, 0, 100000000)),
    grandTotal: roundMoney(clampNum(totals.grandTotal, 0, 100000000)),
    paidAmount: isQuote ? 0 : roundMoney(clampNum(totals.paidAmount, 0, 100000000)),
    dueAmount: isQuote ? roundMoney(clampNum(totals.grandTotal, 0, 100000000)) : roundMoney(clampNum(totals.dueAmount, 0, 100000000)),
    paymentStatus: isQuote ? 'unpaid' : totals.paymentStatus,
    paymentMethod: draft.paymentMethod,
    warrantyNote: clampStr(draft.warrantyNote, 300),
    notes: clampStr(draft.notes, 600),
    itemCount: Math.round(validItems.length),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingItemIds = new Set<string>();
    if (!isNew) {
      const existingSnap = await getDocs(
        query(
          collection(db, 'users', uid, 'vouchers', voucherId, 'items'),
          where('ownerId', '==', uid),
          limit(100)
        )
      );
      existingSnap.docs.forEach((d) => existingItemIds.add(d.id));
    }

    const batch = writeBatch(db);

    if (isNew) {
      batch.set(voucherRef, {
        ownerId: uid,
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      batch.update(voucherRef, basePayload);
    }

    const keptIds = new Set<string>();
    validItems.forEach((item, idx) => {
      const safeItemId =
        item.id && /^[a-zA-Z0-9_-]+$/.test(item.id) ? item.id : makeSafeId('it');
      keptIds.add(safeItemId);
      const qty = clampNum(item.quantity, 0.01, 100000);
      const unitPrice = roundMoney(clampNum(item.unitPrice, 0, 10000000));
      const lineTotal = roundMoney(clampNum(qty * unitPrice, 0, 100000000));
      const itemRef = doc(db, 'users', uid, 'vouchers', voucherId, 'items', safeItemId);
      if (existingItemIds.has(safeItemId)) {
        batch.update(itemRef, {
          order: Math.round(idx),
          description: clampStr(item.description, 240),
          category: item.category,
          warranty: clampStr(item.warranty, 80),
          quantity: qty,
          unit: clampStr(item.unit || 'পিস', 30),
          unitPrice,
          lineTotal,
        });
      } else {
        batch.set(itemRef, {
          ownerId: uid,
          order: Math.round(idx),
          description: clampStr(item.description, 240),
          category: item.category,
          warranty: clampStr(item.warranty, 80),
          quantity: qty,
          unit: clampStr(item.unit || 'পিস', 30),
          unitPrice,
          lineTotal,
        });
      }
    });

    // Delete removed line items on edit
    existingItemIds.forEach((oldId) => {
      if (!keptIds.has(oldId)) {
        batch.delete(doc(db, 'users', uid, 'vouchers', voucherId, 'items', oldId));
      }
    });

    const nextCounter = isNew
      ? Math.min(999999, Math.max(1, profileForCounter.nextVoucherNumber) + 1)
      : Math.max(1, profileForCounter.nextVoucherNumber);

    if (isNew) {
      batch.set(doc(db, 'users', uid, 'profile', 'company'), {
        ownerId: uid,
        businessName: clampStr(
          profileForCounter.businessName || DEFAULT_COMPANY_PROFILE.businessName,
          120
        ),
        tagline: clampStr(profileForCounter.tagline, 160),
        address: clampStr(profileForCounter.address, 300),
        phone: clampStr(profileForCounter.phone, 60),
        email: clampStr(profileForCounter.email, 120),
        currencySymbol: profileForCounter.currencySymbol,
        defaultTerms: clampStr(profileForCounter.defaultTerms, 600),
        defaultWarrantyNote: clampStr(profileForCounter.defaultWarrantyNote, 300),
        showBengaliDigits: Boolean(profileForCounter.showBengaliDigits),
        nextVoucherNumber: Math.round(nextCounter),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return { voucherId, isNew, nextCounter };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateVoucherPayment(
  uid: string,
  voucher: SavedVoucherRecord,
  newPaidAmount: number,
  paymentMethod: PaymentMethod
): Promise<void> {
  const path = `users/${uid}/vouchers/${voucher.id}`;
  const grandTotal = roundMoney(Math.max(0, voucher.grandTotal));
  const paidAmount = roundMoney(clampNum(newPaidAmount, 0, grandTotal));
  const dueAmount = roundMoney(Math.max(0, grandTotal - paidAmount));
  let paymentStatus: PaymentStatus = 'unpaid';
  if (grandTotal === 0 || dueAmount === 0) paymentStatus = 'paid';
  else if (paidAmount > 0) paymentStatus = 'partial';

  try {
    await updateDoc(doc(db, 'users', uid, 'vouchers', voucher.id), {
      paidAmount,
      dueAmount,
      paymentStatus,
      paymentMethod,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVoucherWithItems(
  uid: string,
  voucherId: string
): Promise<void> {
  const path = `users/${uid}/vouchers/${voucherId}`;
  try {
    const itemsSnap = await getDocs(
      query(
        collection(db, 'users', uid, 'vouchers', voucherId, 'items'),
        where('ownerId', '==', uid),
        limit(100)
      )
    );
    const batch = writeBatch(db);
    itemsSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'users', uid, 'vouchers', voucherId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
