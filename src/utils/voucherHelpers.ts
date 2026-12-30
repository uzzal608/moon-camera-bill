import type {
  CompanyProfile,
  DocumentType,
  ItemCategory,
  PaymentMethod,
  PaymentStatus,
  SiteType,
  VoucherDraft,
  VoucherItemDraft,
  VoucherTotals,
} from '../types';

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  camera: 'ক্যামেরা',
  nvr: 'এনভিআর / ডিভিআর',
  hdd: 'হার্ড ডিস্ক',
  cable: 'ক্যাবল',
  accessory: 'অন্যান্য যন্ত্রপাতি',
  service: 'সার্ভিস / কাজ',
};

export const SITE_TYPE_LABELS: Record<SiteType, string> = {
  home: 'বাড়ি',
  office: 'অফিস',
  shop: 'দোকান',
  factory: 'কারখানা / গোডাউন',
  other: 'অন্যান্য',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  paid: 'পরিশোধিত',
  partial: 'আংশিক পরিশোধিত',
  unpaid: 'বকেয়া',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'ক্যাশ / নগদ টাকা',
  bkash: 'বিকাশ (bKash)',
  nagad: 'নগদ অ্যাপ (Nagad)',
  bank: 'ব্যাংক ট্রান্সফার',
  card: 'কার্ড',
  other: 'অন্যান্য',
};

export const UNIT_OPTIONS = ['পিস', 'মিটার', 'ফুট', 'রোল', 'সেট', 'প্যাকেট', 'লট'];

export const CATEGORY_LABELS_EN: Record<ItemCategory, string> = {
  camera: 'Camera',
  nvr: 'NVR / DVR',
  hdd: 'Hard Disk',
  cable: 'Cable',
  accessory: 'Accessories',
  service: 'Service',
};

export const SITE_TYPE_LABELS_EN: Record<SiteType, string> = {
  home: 'Home',
  office: 'Office',
  shop: 'Shop',
  factory: 'Factory / Warehouse',
  other: 'Other',
};

export const PAYMENT_STATUS_LABELS_EN: Record<PaymentStatus, string> = {
  paid: 'Paid',
  partial: 'Partial',
  unpaid: 'Unpaid',
};

export const PAYMENT_METHOD_LABELS_EN: Record<PaymentMethod, string> = {
  cash: 'Cash',
  bkash: 'bKash',
  nagad: 'Nagad',
  bank: 'Bank Transfer',
  card: 'Card',
  other: 'Other',
};

export const UNIT_LABELS_EN: Record<string, string> = {
  পিস: 'Pcs',
  মিটার: 'Mtr',
  ফুট: 'Ft',
  রোল: 'Roll',
  সেট: 'Set',
  প্যাকেট: 'Pkt',
  লট: 'Lot',
};

export function formatUnitEn(unit: string): string {
  return UNIT_LABELS_EN[unit.trim()] ?? unit;
}

export function formatWarrantyEn(warranty: string): string {
  const w = warranty.trim();
  if (!w) return '';
  const bnToEn = w
    .replace(/০/g, '0')
    .replace(/১/g, '1')
    .replace(/২/g, '2')
    .replace(/৩/g, '3')
    .replace(/৪/g, '4')
    .replace(/৫/g, '5')
    .replace(/৬/g, '6')
    .replace(/৭/g, '7')
    .replace(/৮/g, '8')
    .replace(/৯/g, '9')
    .replace(/বছর/g, 'Year')
    .replace(/মাস/g, 'Month')
    .replace(/দিন/g, 'Day');
  return bnToEn;
}

export const CURRENCY_OPTIONS: { value: CompanyProfile['currencySymbol']; label: string }[] = [
  { value: '৳', label: '৳ (Taka)' },
  { value: 'Tk', label: 'Tk (Taka)' },
  { value: '₹', label: '₹ (Rupee)' },
  { value: '$', label: '$ (USD)' },
];

export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  businessName: 'Moon Camera House',
  tagline: 'All type of CCTV Camera installer & service provider · Proprietor: Syed Rahat Ahmed Moon',
  address: 'Maheswar Pasha, KUET 9203, Daulatpur, Khulna',
  phone: '01735 787830, 01913 299511',
  email: '',
  currencySymbol: 'Tk',
  defaultTerms:
    '1. Product warranty is applicable as per the respective manufacturer policy.\n2. Warranty does not cover lightning, water damage, burn, or physical damage.\n3. Please keep this invoice safely for future warranty and service claims.',
  defaultWarrantyNote: 'Camera & NVR: 1 Year Service Warranty (Conditions apply)',
  showBengaliDigits: false,
  nextVoucherNumber: 1,
};

export const DEFAULT_QUOTATION_TERMS =
  '1. This quotation is valid for 15 days from the date of issue.\n2. Final price may vary if product models, cable length, or site requirements change.\n3. Product warranty applies as per manufacturer policy after installation.';

export interface PresetTemplate {
  id: string;
  name: string;
  category: ItemCategory;
  unit: string;
  defaultPrice: number;
  defaultWarranty: string;
}

export const STARTER_CATALOG_PRESETS: PresetTemplate[] = [
  {
    id: 'preset_cam_ip_2mp',
    name: '2MP Full Color Bullet IP Camera',
    category: 'camera',
    unit: 'পিস',
    defaultPrice: 2450,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_cam_dome_2mp',
    name: '2MP Indoor Dome IP Camera',
    category: 'camera',
    unit: 'পিস',
    defaultPrice: 2150,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_cam_hd_bullet',
    name: '2MP HD (HDCVI/TVI) Bullet Camera',
    category: 'camera',
    unit: 'পিস',
    defaultPrice: 1450,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_nvr_4ch',
    name: '4 Channel Network Video Recorder (NVR)',
    category: 'nvr',
    unit: 'পিস',
    defaultPrice: 4800,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_nvr_8ch',
    name: '8 Channel Network Video Recorder (NVR)',
    category: 'nvr',
    unit: 'পিস',
    defaultPrice: 6800,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_hdd_1tb',
    name: '1TB Surveillance Hard Disk (HDD)',
    category: 'hdd',
    unit: 'পিস',
    defaultPrice: 4600,
    defaultWarranty: '2 Years',
  },
  {
    id: 'preset_hdd_2tb',
    name: '2TB Surveillance Hard Disk (HDD)',
    category: 'hdd',
    unit: 'পিস',
    defaultPrice: 6900,
    defaultWarranty: '2 Years',
  },
  {
    id: 'preset_cable_cat6',
    name: 'Cat6 Copper Network Cable',
    category: 'cable',
    unit: 'মিটার',
    defaultPrice: 28,
    defaultWarranty: '',
  },
  {
    id: 'preset_cable_coax',
    name: '3+1 Coaxial CCTV Cable',
    category: 'cable',
    unit: 'মিটার',
    defaultPrice: 22,
    defaultWarranty: '',
  },
  {
    id: 'preset_poe_4p',
    name: '4 Port Gigabit PoE Switch',
    category: 'accessory',
    unit: 'পিস',
    defaultPrice: 2200,
    defaultWarranty: '1 Year',
  },
  {
    id: 'preset_psu_12v',
    name: '12V 2A Power Adapter',
    category: 'accessory',
    unit: 'পিস',
    defaultPrice: 220,
    defaultWarranty: '',
  },
  {
    id: 'preset_video_balun',
    name: 'Video Balun (Pair)',
    category: 'accessory',
    unit: 'সেট',
    defaultPrice: 120,
    defaultWarranty: '',
  },
  {
    id: 'preset_connector',
    name: 'BNC / DC / RJ45 Connector & Junction Box',
    category: 'accessory',
    unit: 'সেট',
    defaultPrice: 120,
    defaultWarranty: '',
  },
  {
    id: 'preset_pvc_pipe',
    name: 'PVC Pipe / Channel & Clips',
    category: 'accessory',
    unit: 'ফুট',
    defaultPrice: 18,
    defaultWarranty: '',
  },
  {
    id: 'preset_install',
    name: 'Camera Fitting, Cabling & Mobile Setup',
    category: 'service',
    unit: 'পিস',
    defaultPrice: 500,
    defaultWarranty: '',
  },
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatDigits(input: string | number, useBengali: boolean): string {
  return useBengali ? toBengaliDigits(input) : String(input);
}

export function formatMoney(
  amount: number,
  currencySymbol: string,
  useBengali: boolean
): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const rounded = Math.round(safe * 100) / 100;
  const formatted = rounded.toLocaleString('en-IN', {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${currencySymbol} ${formatDigits(formatted, useBengali)}`;
}

export function formatDateEnglish(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-');
  const enMonths = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIdx = Number(m) - 1;
  if (monthIdx >= 0 && monthIdx < 12) {
    return `${String(Number(d)).padStart(2, '0')} ${enMonths[monthIdx]} ${y}`;
  }
  return `${d}/${m}/${y}`;
}

export function formatDateDisplay(isoDate: string, useBengali: boolean): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-');
  const bnMonths = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
  ];
  const monthIdx = Number(m) - 1;
  if (useBengali && monthIdx >= 0 && monthIdx < 12) {
    return `${toBengaliDigits(Number(d))} ${bnMonths[monthIdx]} ${toBengaliDigits(y)}`;
  }
  return `${d}/${m}/${y}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function makeSafeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function isQuotationVoucherNo(voucherNo: string): boolean {
  return /^QTN[-_\s]/i.test(String(voucherNo ?? '').trim());
}

export function generateVoucherNo(
  seq: number,
  docType: DocumentType = 'invoice'
): string {
  const year = new Date().getFullYear();
  const prefix = docType === 'quotation' ? 'QTN' : 'BILL';
  return `${prefix}-${year}-${String(Math.max(1, seq)).padStart(3, '0')}`;
}

export function switchVoucherNoPrefix(
  currentNo: string,
  nextType: DocumentType,
  fallbackSeq: number
): string {
  const trimmed = currentNo.trim();
  if (!trimmed) return generateVoucherNo(fallbackSeq, nextType);
  if (nextType === 'quotation') {
    if (/^BILL([-_\s])/i.test(trimmed)) {
      return trimmed.replace(/^BILL([-_\s])/i, 'QTN$1');
    }
    if (/^QTN([-_\s])/i.test(trimmed)) return trimmed;
    return `QTN-${trimmed}`.slice(0, 40);
  } else {
    if (/^QTN([-_\s])/i.test(trimmed)) {
      return trimmed.replace(/^QTN([-_\s])/i, 'BILL$1');
    }
    if (/^BILL([-_\s])/i.test(trimmed)) return trimmed;
    return trimmed;
  }
}

export function calculateTotals(draft: Pick<
  VoucherDraft,
  'items' | 'installationCharge' | 'discountType' | 'discountValue' | 'paidAmount'
>): VoucherTotals {
  const subtotal = roundMoney(
    draft.items.reduce((sum, item) => {
      const qty = Math.max(0, Number(item.quantity) || 0);
      const price = Math.max(0, Number(item.unitPrice) || 0);
      return sum + qty * price;
    }, 0)
  );
  const installationCharge = roundMoney(Math.max(0, Number(draft.installationCharge) || 0));
  const gross = subtotal + installationCharge;
  const discVal = Math.max(0, Number(draft.discountValue) || 0);
  const rawDiscount =
    draft.discountType === 'percent' ? (gross * Math.min(100, discVal)) / 100 : discVal;
  const discountAmount = roundMoney(Math.min(gross, rawDiscount));
  const grandTotal = roundMoney(Math.max(0, gross - discountAmount));
  const paidAmount = roundMoney(Math.max(0, Math.min(grandTotal, Number(draft.paidAmount) || 0)));
  const dueAmount = roundMoney(Math.max(0, grandTotal - paidAmount));

  let paymentStatus: PaymentStatus = 'unpaid';
  if (grandTotal === 0 || dueAmount === 0) {
    paymentStatus = 'paid';
  } else if (paidAmount > 0) {
    paymentStatus = 'partial';
  }

  return {
    subtotal,
    installationCharge,
    discountAmount,
    grandTotal,
    paidAmount,
    dueAmount,
    paymentStatus,
  };
}

export function roundMoney(n: number): number {
  return Math.round((Number.isFinite(n) ? n : 0) * 100) / 100;
}

// Bengali number-to-words converter (0..99,99,99,999 — South Asian Crore/Lakh/Thousand/Hundred system)
const BN_UNDER_100 = [
  '', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়',
  'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
  'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'ঊনত্রিশ',
  'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'ঊনচল্লিশ',
  'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'ঊনপঞ্চাশ',
  'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'ঊনষাট',
  'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'ঊনসত্তর',
  'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'ঊনআশি',
  'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'ঊননব্বই',
  'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই',
];

export function numberToBengaliWords(amount: number, currencySymbol: string): string {
  const num = Math.floor(Math.max(0, Number.isFinite(amount) ? amount : 0));
  const unitName = currencySymbol === '$' ? 'ডলার' : currencySymbol === '₹' ? 'রুপি' : 'টাকা';

  if (num === 0) return `শূন্য ${unitName} মাত্র`;

  const parts: string[] = [];
  let remainder = num;

  const crore = Math.floor(remainder / 10000000);
  if (crore > 0) {
    parts.push(`${crore < 100 ? BN_UNDER_100[crore] : toBengaliDigits(crore)} কোটি`);
    remainder %= 10000000;
  }

  const lakh = Math.floor(remainder / 100000);
  if (lakh > 0) {
    parts.push(`${BN_UNDER_100[lakh]} লক্ষ`);
    remainder %= 100000;
  }

  const thousand = Math.floor(remainder / 1000);
  if (thousand > 0) {
    parts.push(`${BN_UNDER_100[thousand]} হাজার`);
    remainder %= 1000;
  }

  const hundred = Math.floor(remainder / 100);
  if (hundred > 0) {
    parts.push(`${BN_UNDER_100[hundred]} শত`);
    remainder %= 100;
  }

  if (remainder > 0) {
    parts.push(BN_UNDER_100[remainder]);
  }

  return `${parts.join(' ')} ${unitName} মাত্র`;
}

// English number-to-words converter (South Asian Crore/Lakh/Thousand/Hundred system)
const EN_ONES = [
  '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
  'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
  'Seventeen', 'Eighteen', 'Nineteen',
];
const EN_TENS = [
  '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
];

function twoDigitsEn(n: number): string {
  if (n < 20) return EN_ONES[n];
  const t = Math.floor(n / 10);
  const o = n % 10;
  return o > 0 ? `${EN_TENS[t]}-${EN_ONES[o]}` : EN_TENS[t];
}

export function numberToEnglishWords(amount: number, currencySymbol: string): string {
  const num = Math.floor(Math.max(0, Number.isFinite(amount) ? amount : 0));
  const unitName = currencySymbol === '$' ? 'Dollars' : currencySymbol === '₹' ? 'Rupees' : 'Taka';

  if (num === 0) return `Zero ${unitName} Only`;

  const parts: string[] = [];
  let remainder = num;

  const crore = Math.floor(remainder / 10000000);
  if (crore > 0) {
    parts.push(`${crore < 100 ? twoDigitsEn(crore) : String(crore)} Crore`);
    remainder %= 10000000;
  }

  const lakh = Math.floor(remainder / 100000);
  if (lakh > 0) {
    parts.push(`${twoDigitsEn(lakh)} Lakh`);
    remainder %= 100000;
  }

  const thousand = Math.floor(remainder / 1000);
  if (thousand > 0) {
    parts.push(`${twoDigitsEn(thousand)} Thousand`);
    remainder %= 1000;
  }

  const hundred = Math.floor(remainder / 100);
  if (hundred > 0) {
    parts.push(`${EN_ONES[hundred]} Hundred`);
    remainder %= 100;
  }

  if (remainder > 0) {
    parts.push(twoDigitsEn(remainder));
  }

  return `${parts.join(' ')} ${unitName} Only`;
}

export function createInitialSampleDraft(profile: CompanyProfile): VoucherDraft {
  const sampleItems: VoucherItemDraft[] = [
    {
      id: makeSafeId('it'),
      description: '2MP Full Color Bullet IP Camera',
      category: 'camera',
      warranty: '1 Year',
      quantity: 4,
      unit: 'পিস',
      unitPrice: 2450,
    },
    {
      id: makeSafeId('it'),
      description: '4 Channel Network Video Recorder (NVR)',
      category: 'nvr',
      warranty: '1 Year',
      quantity: 1,
      unit: 'পিস',
      unitPrice: 4800,
    },
    {
      id: makeSafeId('it'),
      description: '1TB Surveillance Hard Disk (HDD)',
      category: 'hdd',
      warranty: '2 Years',
      quantity: 1,
      unit: 'পিস',
      unitPrice: 4600,
    },
    {
      id: makeSafeId('it'),
      description: 'Cat6 Copper Network Cable',
      category: 'cable',
      warranty: '',
      quantity: 80,
      unit: 'মিটার',
      unitPrice: 28,
    },
    {
      id: makeSafeId('it'),
      description: '4 Port PoE Switch, RJ45 & Junction Box',
      category: 'accessory',
      warranty: '1 Year',
      quantity: 1,
      unit: 'সেট',
      unitPrice: 2650,
    },
  ];

  return {
    id: null,
    docType: 'invoice',
    voucherNo: generateVoucherNo(profile.nextVoucherNumber, 'invoice'),
    date: getTodayIso(),
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    siteType: 'home',
    businessName: profile.businessName,
    businessTagline: profile.tagline,
    businessAddress: profile.address,
    businessPhone: profile.phone,
    businessEmail: profile.email,
    currencySymbol: profile.currencySymbol,
    showBengaliDigits: profile.showBengaliDigits,
    items: sampleItems,
    installationCharge: 2000,
    discountType: 'flat',
    discountValue: 590,
    paidAmount: 20000,
    paymentMethod: 'cash',
    warrantyNote: profile.defaultWarrantyNote,
    notes: profile.defaultTerms,
  };
}

export function createBlankDraft(
  profile: CompanyProfile,
  docType: DocumentType = 'invoice'
): VoucherDraft {
  return {
    id: null,
    docType,
    voucherNo: generateVoucherNo(profile.nextVoucherNumber, docType),
    date: getTodayIso(),
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    siteType: 'home',
    businessName: profile.businessName,
    businessTagline: profile.tagline,
    businessAddress: profile.address,
    businessPhone: profile.phone,
    businessEmail: profile.email,
    currencySymbol: profile.currencySymbol,
    showBengaliDigits: profile.showBengaliDigits,
    items: [
      {
        id: makeSafeId('it'),
        description: '',
        category: 'camera',
        warranty: '1 Year',
        quantity: 1,
        unit: 'পিস',
        unitPrice: 0,
      },
    ],
    installationCharge: 0,
    discountType: 'flat',
    discountValue: 0,
    paidAmount: 0,
    paymentMethod: 'cash',
    warrantyNote: profile.defaultWarrantyNote,
    notes:
      docType === 'quotation' ? DEFAULT_QUOTATION_TERMS : profile.defaultTerms,
  };
}

export function buildWhatsAppSummary(draft: VoucherDraft, totals: VoucherTotals): string {
  const cur = draft.currencySymbol;
  const isQuote = draft.docType === 'quotation';
  const lines: string[] = [];
  lines.push(`*${draft.businessName || 'Moon Camera House'}*`);
  if (draft.businessTagline) {
    draft.businessTagline.split('·').forEach((part) => {
      const trimmed = part.trim();
      if (trimmed) lines.push(trimmed);
    });
  }
  if (draft.businessAddress) lines.push(draft.businessAddress);
  if (draft.businessPhone) lines.push(`Call: ${draft.businessPhone}`);
  lines.push('------------------------');
  lines.push(isQuote ? '*QUOTATION*' : '*INVOICE / BILL VOUCHER*');
  lines.push(`${isQuote ? 'Quotation No' : 'Invoice No'}: ${draft.voucherNo}`);
  lines.push(`Date: ${formatDateEnglish(draft.date)}`);
  lines.push(`${isQuote ? 'Client' : 'Customer'}: ${draft.customerName || '-'}`);
  if (draft.customerPhone) lines.push(`Phone: ${draft.customerPhone}`);
  if (draft.customerAddress) lines.push(`Address: ${draft.customerAddress}`);
  lines.push('------------------------');
  draft.items.forEach((item, idx) => {
    const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
    lines.push(
      `${idx + 1}. ${item.description || 'Item'} — ${item.quantity} ${formatUnitEn(
        item.unit
      )} × ${formatMoney(item.unitPrice, cur, false)} = ${formatMoney(
        lineTotal,
        cur,
        false
      )}`
    );
  });
  lines.push('------------------------');
  lines.push(`Subtotal: ${formatMoney(totals.subtotal, cur, false)}`);
  if (totals.installationCharge > 0) {
    lines.push(`Installation Charge: ${formatMoney(totals.installationCharge, cur, false)}`);
  }
  if (totals.discountAmount > 0) {
    lines.push(`Discount: -${formatMoney(totals.discountAmount, cur, false)}`);
  }
  lines.push(
    `*${isQuote ? 'Estimated Total' : 'Grand Total'}: ${formatMoney(
      totals.grandTotal,
      cur,
      false
    )}*`
  );
  if (!isQuote) {
    lines.push(`Paid: ${formatMoney(totals.paidAmount, cur, false)}`);
    lines.push(`Due: ${formatMoney(totals.dueAmount, cur, false)}`);
    lines.push(`Status: ${PAYMENT_STATUS_LABELS_EN[totals.paymentStatus]}`);
  }
  lines.push(`In Words: ${numberToEnglishWords(totals.grandTotal, cur)}`);
  return lines.join('\n');
}
