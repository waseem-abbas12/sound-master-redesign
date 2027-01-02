import React, { useState } from 'react';
import {
  MapPin,
  MessageCircle,
  PackageSearch,
  Wrench,
  X,
} from 'lucide-react';
import { GarageSelection, PageView } from '../types';

export const ConciergeWidget: React.FC<{
  garage: GarageSelection | null;
  hidden: boolean;
  onNavigate: (view: PageView) => void;
}> = ({ garage, hidden, onNavigate }) => {
  const [open, setOpen] = useState(false);

  if (hidden) return null;

  const vehicleText = garage
    ? `Hi Sound Master F-10 Studio, I need fitment advice for my ${garage.make} ${garage.model} (${garage.generation}).`
    : 'Hi Sound Master F-10 Studio, I want to inquire about upgrades / F-10 installation.';
  const waHref = `https://wa.me/923444555572?text=${encodeURIComponent(vehicleText)}`;

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5">
      {open && (
        <div className="w-[min(18rem,calc(100vw-2rem))] rounded-3xl bg-white border border-[#E2E8F0] text-[#111827] shadow-[0_24px_60px_-15px_rgba(17,24,39,0.2)] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E2E8F0]">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#15803D] font-bold">
                F-10 Islamabad Desk
              </div>
              <div className="font-display font-bold text-sm mt-0.5">
                Sound Master Concierge
              </div>
              <div className="text-[11px] text-[#6B7280]">
                {garage
                  ? `Active Car: ${garage.make} ${garage.model}`
                  : 'Zero-splice tech & Fitment desk'}
              </div>
            </div>
            <button
              type="button"
              aria-label="Close concierge menu"
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full bg-[#F5F7FA] hover:bg-[#E2E8F0] flex items-center justify-center cursor-pointer text-[#111827]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#15803D]/30 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#15803D] text-white flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#111827]">WhatsApp Tech Desk</div>
                <div className="text-[10px] text-[#15803D] font-medium">0344 4555572 · Live Fitment Check</div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('studio');
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#E2E8F0] text-left cursor-pointer transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#111827]">Reserve F-10 Bay Slot</div>
                <div className="text-[10px] text-[#6B7280]">Shop 11-A, Capital Business Center</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('track');
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#F5F7FA] hover:bg-[#EEF2F6] border border-[#E2E8F0] text-left cursor-pointer transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] text-[#111827] flex items-center justify-center shrink-0">
                <PackageSearch className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#111827]">Track Pakistan Order</div>
                <div className="text-[10px] text-[#6B7280]">TCS / PostEx / F-10 Status</div>
              </div>
            </button>
          </div>

          <div className="pt-1 flex items-center gap-1.5 text-[10px] text-[#6B7280]">
            <MapPin className="w-3 h-3 text-[#15803D]" />
            Islamabad F-10 Studio · 11 AM – 9 PM
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="px-4 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white border border-[#14532D] shadow-[0_14px_34px_-10px_rgba(21,128,61,0.45)] inline-flex items-center gap-2.5 cursor-pointer transition-all hover:-translate-y-0.5"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4ADE80] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#4ADE80]" />
        </span>
        <span className="font-display font-bold text-xs tracking-wide">
          Studio Concierge
        </span>
        <MessageCircle className="w-4 h-4 text-[#DCFCE7]" />
      </button>
    </div>
  );
};
