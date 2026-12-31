import { useState } from 'react';
import { MapPin, Phone } from 'lucide-react';
import type { VoucherDraft, VoucherTotals } from '../types';
import {
  CATEGORY_LABELS_EN,
  formatDateEnglish,
  formatMoney,
  formatUnitEn,
  formatWarrantyEn,
  numberToEnglishWords,
  PAYMENT_METHOD_LABELS_EN,
  PAYMENT_STATUS_LABELS_EN,
  SITE_TYPE_LABELS_EN,
} from '../utils/voucherHelpers';

interface VoucherPaperProps {
  draft: VoucherDraft;
  totals: VoucherTotals;
  compact?: boolean;
}

export function VoucherPaper({ draft, totals, compact = false }: VoucherPaperProps) {
  const [logoFailed, setLogoFailed] = useState(false);
  const cur = draft.currencySymbol;
  const isQuote = draft.docType === 'quotation';
  const visibleItems = draft.items.filter(
    (item) => item.description.trim() !== '' || item.unitPrice > 0
  );

  const statusColorClass =
    totals.paymentStatus === 'paid'
      ? 'text-emerald-800'
      : totals.paymentStatus === 'partial'
      ? 'text-amber-800'
      : 'text-red-800';

  const densePrint = visibleItems.length >= 9;
  const bodyPadClass = compact
    ? 'px-4 pb-5 pt-3.5 sm:px-5 print:px-0 print:pb-0 print:pt-2.5'
    : 'px-7 pb-7 pt-4 sm:px-8 print:px-0 print:pb-0 print:pt-2.5';
  const headerPadClass = compact
    ? 'px-4 py-4 sm:px-5 print:px-0 print:pt-0 print:pb-2.5'
    : 'px-7 py-5 sm:px-8 print:px-0 print:pt-0 print:pb-2.5';

  return (
    <article className="voucher-paper relative bg-white text-slate-900 border border-slate-200 rounded-xl overflow-hidden">
      {/* Clean White Letterhead with Uploaded Logo & Colorful Typography */}
      <header className={`relative z-10 bg-white border-b-2 border-slate-200 ${headerPadClass}`}>
        <div className="flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-4 print:gap-3">
          <div className="min-w-0">
            <div className="flex items-start gap-3 print:gap-2.5">
              {!logoFailed ? (
                <div className="w-[74px] h-[61px] print:w-[60px] print:h-[50px] shrink-0 overflow-hidden bg-white mt-0.5">
                  <img
                    src="/assets/aistudio/LOGO_dfc7247e.png"
                    alt={`${draft.businessName || 'Moon Camera House'} logo`}
                    referrerPolicy="no-referrer"
                    onError={() => setLogoFailed(true)}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className="w-11 h-11 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#1d4ed8] flex items-center justify-center shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-5 h-5"
                  >
                    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
              )}
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl print:text-[20px] font-bold text-[#dc2626] leading-tight tracking-tight">
                  {draft.businessName || 'Moon Camera House'}
                </h2>
                {draft.businessTagline && (
                  <div className="text-xs print:text-[10.5px] mt-1 print:mt-0.5 space-y-0.5 leading-snug">
                    {draft.businessTagline.split('·').map((part, idx) => {
                      const trimmed = part.trim();
                      const isProp = trimmed.toLowerCase().startsWith('proprietor');
                      return (
                        <p
                          key={idx}
                          className={
                            isProp
                              ? 'font-semibold text-[#6d28d9]'
                              : 'text-[#0f766e] font-medium'
                          }
                        >
                          {trimmed}
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-2.5 print:mt-1.5 text-xs print:text-[10.5px] space-y-0.5 leading-snug">
              {draft.businessAddress && (
                <p className="flex items-start gap-1.5 text-black font-medium">
                  <MapPin className="w-3.5 h-3.5 print:w-3 print:h-3 text-black shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{draft.businessAddress}</span>
                </p>
              )}
              {(draft.businessPhone || draft.businessEmail) && (
                <p className="flex items-start gap-1.5 text-[#be123c] font-semibold tabular-nums">
                  <Phone className="w-3.5 h-3.5 print:w-3 print:h-3 text-[#e11d48] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {draft.businessPhone ? `Call: ${draft.businessPhone}` : ''}
                    {draft.businessPhone && draft.businessEmail ? '  ·  ' : ''}
                    {draft.businessEmail ? draft.businessEmail : ''}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="sm:text-right print:text-right shrink-0">
            <div
              className={`inline-block border px-3 py-1 rounded text-xs print:text-[11px] font-bold tracking-wide ${
                isQuote
                  ? 'border-[#0f766e] text-[#0f766e]'
                  : 'border-[#0f2942] text-[#0f2942]'
              }`}
            >
              {isQuote ? 'QUOTATION' : 'INVOICE / BILL VOUCHER'}
            </div>
            <dl className="mt-2.5 print:mt-1.5 space-y-0.5 text-xs print:text-[11px]">
              <div className="flex sm:justify-end print:justify-end gap-2">
                <dt className="text-slate-500">
                  {isQuote ? 'Quotation No:' : 'Invoice No:'}
                </dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {draft.voucherNo || (isQuote ? 'QTN-001' : 'BILL-001')}
                </dd>
              </div>
              <div className="flex sm:justify-end print:justify-end gap-2">
                <dt className="text-slate-500">Date:</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {formatDateEnglish(draft.date)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </header>

      <div className={`relative ${bodyPadClass}`}>
        {/* Centered Logo Watermark (visible on preview & PDF/print) */}
        {!logoFailed && (
          <div
            aria-hidden="true"
            className="voucher-watermark pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
          >
            <img
              src="/pwa-512x512.png"
              alt=""
              className="w-[230px] h-[230px] sm:w-[290px] sm:h-[290px] print:w-[310px] print:h-[310px] object-contain opacity-[0.08] print:opacity-[0.09] mix-blend-multiply"
            />
          </div>
        )}

        <div className="relative z-10">
          {/* Customer & Job Meta */}
          <section className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-3 print:gap-2 pb-3.5 print:pb-2 border-b border-slate-200 text-xs print:text-[11px]">
          <div className="space-y-0.5">
            <div className="text-[#1d4ed8] font-semibold">
              {isQuote ? 'Quotation For' : 'Bill To'}
            </div>
            <p className="text-sm print:text-[12.5px] font-semibold text-slate-900 leading-tight">
              {draft.customerName || (isQuote ? 'Client Name' : 'Customer Name')}
            </p>
            {draft.customerAddress && (
              <p className="text-slate-600 leading-snug">{draft.customerAddress}</p>
            )}
            {draft.customerPhone && (
              <p className="text-slate-700 tabular-nums">
                Mobile: {draft.customerPhone}
              </p>
            )}
          </div>
          <div className="sm:text-right print:text-right space-y-0.5">
            <div className="text-[#1d4ed8] font-semibold">
              {isQuote ? 'Project Details' : 'Project & Payment'}
            </div>
            <p className="text-slate-800">
              Site Type: <span className="font-semibold">{SITE_TYPE_LABELS_EN[draft.siteType]}</span>
            </p>
            {isQuote ? (
              <>
                <p className="text-slate-800">
                  Purpose: <span className="font-medium">Price Quotation</span>
                </p>
                <p className="text-slate-800">
                  Validity: <span className="font-semibold text-[#0f766e]">15 Days</span>
                </p>
              </>
            ) : (
              <>
                <p className="text-slate-800">
                  Payment Method:{' '}
                  <span className="font-medium">{PAYMENT_METHOD_LABELS_EN[draft.paymentMethod]}</span>
                </p>
                <p className="text-slate-800">
                  Status:{' '}
                  <span className={`font-semibold ${statusColorClass}`}>
                    {PAYMENT_STATUS_LABELS_EN[totals.paymentStatus]}
                  </span>
                </p>
              </>
            )}
          </div>
        </section>

        {/* Line Items Table */}
        <section className="mt-4 print:mt-2.5">
          <div className="overflow-x-auto print:overflow-visible">
            <table
              className={`w-full border-collapse table-fixed ${
                densePrint
                  ? 'text-[11.5px] print:text-[10px]'
                  : 'text-xs print:text-[11px]'
              }`}
            >
              <thead>
                <tr className="bg-slate-100 text-[#0f2942] border-y border-slate-300">
                  <th className="py-2 print:py-1.5 px-1 text-center font-semibold w-8">SL</th>
                  <th className="py-2 print:py-1.5 px-2 text-left font-semibold">
                    Item Description
                  </th>
                  <th className="py-2 print:py-1.5 px-1 text-center font-semibold w-[52px] sm:w-[58px]">
                    Qty
                  </th>
                  <th className="py-2 print:py-1.5 px-1.5 text-right font-semibold w-[74px] sm:w-[82px]">
                    Unit Price
                  </th>
                  <th className="py-2 print:py-1.5 px-2 text-right font-semibold w-[82px] sm:w-[92px]">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.length === 0 ? (
                  <tr className="border-b border-slate-200">
                    <td
                      colSpan={5}
                      className="py-8 px-3 text-center text-slate-400 text-xs"
                    >
                      No items added yet. Add cameras, NVR, hard disk, or cables from the editor.
                    </td>
                  </tr>
                ) : (
                  visibleItems.map((item, idx) => {
                    const qty = Math.max(0, Number(item.quantity) || 0);
                    const price = Math.max(0, Number(item.unitPrice) || 0);
                    const lineTotal = qty * price;
                    const rowPy = densePrint ? 'py-1.5 print:py-1' : 'py-2 print:py-1.5';
                    const warrantyText = formatWarrantyEn(item.warranty);
                    return (
                      <tr
                        key={item.id}
                        className={`border-b border-slate-200 align-top ${
                          idx % 2 === 1 ? 'bg-slate-50/55' : 'bg-transparent'
                        }`}
                      >
                        <td className={`${rowPy} px-1.5 text-center text-slate-500 tabular-nums`}>
                          {idx + 1}
                        </td>
                        <td className={`${rowPy} px-2 break-words`}>
                          <div className="font-medium text-slate-900 leading-[1.3]">
                            {item.description || '—'}
                          </div>
                          <div className="text-[10.5px] print:text-[9.5px] text-slate-500 mt-0.5 print:mt-0 leading-tight">
                            {CATEGORY_LABELS_EN[item.category]}
                            {warrantyText ? ` · Warranty: ${warrantyText}` : ''}
                          </div>
                        </td>
                        <td className={`${rowPy} px-1 text-center text-slate-800 whitespace-nowrap tabular-nums`}>
                          {qty} {formatUnitEn(item.unit)}
                        </td>
                        <td className={`${rowPy} px-1.5 text-right text-slate-800 whitespace-nowrap tabular-nums font-mono text-[11px] print:text-[10px]`}>
                          {formatMoney(price, cur, false)}
                        </td>
                        <td className={`${rowPy} px-2 text-right font-semibold text-slate-900 whitespace-nowrap tabular-nums font-mono text-[11px] print:text-[10px]`}>
                          {formatMoney(lineTotal, cur, false)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Summary & Amount in Words */}
        <section className="avoid-break mt-4 print:mt-2.5 grid grid-cols-1 sm:grid-cols-12 print:grid-cols-12 gap-4 print:gap-3 items-start">
          <div className="sm:col-span-6 print:col-span-6 space-y-2.5 print:space-y-1.5 text-xs print:text-[10.5px]">
            <div className="pt-1">
              <span className="text-[#1d4ed8] font-semibold">In Words: </span>
              <span className="font-semibold text-slate-900 leading-snug">
                {numberToEnglishWords(totals.grandTotal, cur)}
              </span>
            </div>
            {draft.warrantyNote.trim() && (
              <div className="text-slate-600 pt-1.5 border-t border-slate-200 leading-snug">
                <span className="font-semibold text-slate-800">Warranty Info: </span>
                {draft.warrantyNote}
              </div>
            )}
          </div>

          <div className="sm:col-span-6 print:col-span-6">
            <dl className="text-xs print:text-[11px] space-y-1 print:space-y-0.5">
              <div className="flex justify-between gap-3 py-0.5 border-b border-slate-100">
                <dt className="text-slate-600">Subtotal</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatMoney(totals.subtotal, cur, false)}
                </dd>
              </div>
              {totals.installationCharge > 0 && (
                <div className="flex justify-between gap-3 py-0.5 border-b border-slate-100">
                  <dt className="text-slate-600">Installation &amp; Service</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums">
                    {formatMoney(totals.installationCharge, cur, false)}
                  </dd>
                </div>
              )}
              {totals.discountAmount > 0 && (
                <div className="flex justify-between gap-3 py-0.5 border-b border-slate-100">
                  <dt className="text-slate-600">
                    Discount{' '}
                    {draft.discountType === 'percent' ? `(${draft.discountValue}%)` : ''}
                  </dt>
                  <dd className="font-mono font-medium text-emerald-800 tabular-nums">
                    - {formatMoney(totals.discountAmount, cur, false)}
                  </dd>
                </div>
              )}
              <div
                className={`flex justify-between gap-3 py-1.5 print:py-1 px-2 border rounded font-bold ${
                  isQuote
                    ? 'bg-[#f0fdfa] border-[#99f6e4] text-[#115e59]'
                    : 'bg-[#eff6ff] border-[#bfdbfe] text-[#0b2340]'
                }`}
              >
                <dt>{isQuote ? 'Estimated Total' : 'Grand Total'}</dt>
                <dd className="font-mono tabular-nums">
                  {formatMoney(totals.grandTotal, cur, false)}
                </dd>
              </div>
              {!isQuote && (
                <>
                  <div className="flex justify-between gap-3 py-0.5 px-2">
                    <dt className="text-slate-600">Paid / Advance</dt>
                    <dd className="font-mono font-medium text-emerald-800 tabular-nums">
                      {formatMoney(totals.paidAmount, cur, false)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 py-0.5 px-2 border-t border-slate-300 font-semibold">
                    <dt className={totals.dueAmount > 0 ? 'text-red-800' : 'text-slate-700'}>
                      Due Amount
                    </dt>
                    <dd
                      className={`font-mono tabular-nums ${
                        totals.dueAmount > 0 ? 'text-red-800' : 'text-slate-900'
                      }`}
                    >
                      {formatMoney(totals.dueAmount, cur, false)}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </section>

        {/* Terms */}
        {draft.notes.trim() && (
          <section className="avoid-break mt-4 print:mt-2.5 pt-2 border-t border-slate-200 text-[10.5px] print:text-[9.5px] text-slate-600 leading-snug whitespace-pre-line">
            <div className="font-semibold text-[#0f2942] mb-0.5">Terms &amp; Conditions:</div>
            {draft.notes}
          </section>
        )}

        {/* Signatures */}
        <footer className="avoid-break mt-6 print:mt-4 pt-2 grid grid-cols-2 items-end gap-8 text-xs print:text-[11px] text-slate-700">
          <div>
            <div className="h-12 sm:h-14 print:h-12" aria-hidden="true" />
            <div className="border-t border-slate-400 w-36 sm:w-44 pt-1 text-center font-medium">
              {isQuote ? "Client's Acceptance" : "Customer's Signature"}
            </div>
          </div>
          <div className="flex justify-end">
            <div className="flex flex-col items-center w-36 sm:w-44">
              <div className="h-12 sm:h-14 print:h-12 flex items-end justify-center pb-0.5">
                <img
                  src="/assets/aistudio/IMG_236_copy_900f85bf.png"
                  alt="Authorized Signature"
                  className="max-h-12 sm:max-h-14 print:max-h-12 w-auto object-contain mix-blend-multiply brightness-[1.06] contrast-[1.12] select-none pointer-events-none"
                />
              </div>
              <div className="w-full border-t border-slate-400 pt-1 text-center font-medium">
                Authorized Signature
              </div>
            </div>
          </div>
          </footer>
        </div>
      </div>
    </article>
  );
}
