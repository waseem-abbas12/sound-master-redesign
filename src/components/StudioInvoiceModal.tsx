import React from 'react';
import { Printer, ShieldCheck, X } from 'lucide-react';
import { formatPKR } from '../utils/format';

export interface InvoiceData {
  orderNo: string;
  customerName: string;
  customerPhone?: string;
  city: string;
  address?: string;
  vehicleConfirm: string;
  courier: string;
  trackingCn: string;
  status: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt?: string;
  items: {
    title: string;
    variantLabel: string;
    unitPrice: number;
    qty: number;
  }[];
}

export const StudioInvoiceModal: React.FC<{
  invoice: InvoiceData | null;
  onClose: () => void;
}> = ({ invoice, onClose }) => {
  if (!invoice) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0 print:static print:bg-white">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-xs print:hidden" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden max-h-[92vh] flex flex-col print:shadow-none print:border-0 print:max-h-none">
        {/* Top Action Bar */}
        <div className="px-6 py-4 bg-[#0B0C0E] text-white flex items-center justify-between print:hidden">
          <span className="font-display font-bold text-sm">
            Official Studio Invoice — {invoice.orderNo}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-1.5 rounded-full bg-[#C99A1C] text-[#07080A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-[#141416]">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5E5EA]">
            <div>
              <div className="font-display font-bold text-2xl tracking-tight">SOUND MASTER</div>
              <div className="text-xs font-semibold text-[#8F6A05]">
                Smart Cabin, Audio &amp; Precision Auto Upgrades
              </div>
              <div className="text-[11px] text-[#6E6E73] mt-1">
                Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad
              </div>
              <div className="text-[11px] text-[#6E6E73]">
                +92 344 4555572 · concierge@soundmasterisb.pk
              </div>
            </div>

            <div className="sm:text-right space-y-1">
              <div className="font-mono-tech font-bold text-lg">{invoice.orderNo}</div>
              <div className="text-xs text-[#6E6E73]">
                Courier: <strong>{invoice.courier}</strong> ({invoice.trackingCn})
              </div>
              <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[11px] font-semibold">
                {invoice.status}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F5F5F7] p-4 rounded-2xl">
            <div>
              <div className="font-semibold text-[#6E6E73] uppercase text-[10px]">Billed To</div>
              <div className="font-bold text-sm mt-0.5">{invoice.customerName}</div>
              {invoice.customerPhone && <div>{invoice.customerPhone}</div>}
              <div>
                {invoice.address ? `${invoice.address}, ` : ''}
                {invoice.city}
              </div>
            </div>
            <div>
              <div className="font-semibold text-[#6E6E73] uppercase text-[10px]">
                Verified Vehicle Fitment
              </div>
              <div className="font-bold text-sm text-[#0F766E] mt-0.5">
                {invoice.vehicleConfirm}
              </div>
              <div className="text-[#6E6E73] mt-0.5">
                Zero-Splice OEM Coupler &amp; 7-Day Fitment Match Covered
              </div>
            </div>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E5E5EA] text-[#6E6E73] uppercase text-[10px]">
                <th className="py-2">Upgrade / Spec</th>
                <th className="py-2 text-center">Qty</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E5EA]">
              {invoice.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-[#141416]">{item.title}</div>
                    <div className="text-[#6E6E73]">{item.variantLabel}</div>
                  </td>
                  <td className="py-3 text-center tabular-nums">{item.qty}</td>
                  <td className="py-3 text-right font-bold tabular-nums">
                    {formatPKR(item.unitPrice * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pt-3 border-t border-[#E5E5EA] space-y-1.5 text-xs">
            <div className="flex justify-between text-[#6E6E73]">
              <span>Subtotal</span>
              <span className="tabular-nums font-medium text-[#141416]">
                {formatPKR(invoice.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-[#6E6E73]">
              <span>Shipping / F-10 Studio Fitting</span>
              <span className="tabular-nums font-semibold text-[#0F766E]">
                {invoice.shippingFee === 0 ? 'FREE' : formatPKR(invoice.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold pt-2 border-t border-[#E5E5EA]">
              <span>Total Payable (PKR)</span>
              <span className="tabular-nums">{formatPKR(invoice.total)}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/30 flex items-center gap-2.5 text-[11px] text-[#0F766E]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Spec-Truth &amp; Zero-Splice Guarantee: Genuine verified hardware specs, plug-and-play couplers, and 7-day fitment replacement backed by Sound Master Islamabad.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
