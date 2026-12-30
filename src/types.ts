export type ItemCategory =
  | 'camera'
  | 'nvr'
  | 'hdd'
  | 'cable'
  | 'accessory'
  | 'service';

export type SiteType = 'home' | 'office' | 'shop' | 'factory' | 'other';

export type DiscountType = 'flat' | 'percent';

export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export type PaymentMethod = 'cash' | 'bkash' | 'nagad' | 'bank' | 'card' | 'other';

export type CurrencySymbol = '৳' | 'Tk' | '₹' | '$';

export type DocumentType = 'invoice' | 'quotation';

export type AppView = 'builder' | 'history' | 'catalog' | 'settings';

export interface CompanyProfile {
  businessName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  currencySymbol: CurrencySymbol;
  defaultTerms: string;
  defaultWarrantyNote: string;
  showBengaliDigits: boolean;
  nextVoucherNumber: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: ItemCategory;
  unit: string;
  defaultPrice: number;
  defaultWarranty: string;
}

export interface VoucherItemDraft {
  id: string;
  description: string;
  category: ItemCategory;
  warranty: string;
  quantity: number;
  unit: string;
  unitPrice: number;
}

export interface VoucherTotals {
  subtotal: number;
  installationCharge: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
}

export interface VoucherDraft {
  id: string | null;
  docType: DocumentType;
  voucherNo: string;
  date: string; // YYYY-MM-DD
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  siteType: SiteType;
  businessName: string;
  businessTagline: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  currencySymbol: CurrencySymbol;
  showBengaliDigits: boolean;
  items: VoucherItemDraft[];
  installationCharge: number;
  discountType: DiscountType;
  discountValue: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
  warrantyNote: string;
  notes: string;
}

export interface SavedVoucherRecord {
  id: string;
  docType: DocumentType;
  voucherNo: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  siteType: SiteType;
  businessName: string;
  businessTagline: string;
  businessAddress: string;
  businessPhone: string;
  businessEmail: string;
  currencySymbol: CurrencySymbol;
  showBengaliDigits: boolean;
  subtotal: number;
  installationCharge: number;
  discountType: DiscountType;
  discountValue: number;
  discountAmount: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  warrantyNote: string;
  notes: string;
  itemCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}
