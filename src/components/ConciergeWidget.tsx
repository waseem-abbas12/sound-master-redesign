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
        <div className="w-[min(18rem,calc(100vw-2rem))] rounded-3xl bg-[#0B0D11]/95 backdrop-blur-2xl border border-[#C99A1C]/40 text-white shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] p-4 space-y-3">
          <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#E8C868]">
                F-10 Islamabad Desk
              </div>
              <div className="font-display font-bold text-sm mt-0.5">
                Sound Master Concierge
              </div>
              <div className="text-[11px] text-white/60">
                {garage
                  ? `Active Car: ${garage.make} ${garage.model}`
                  : 'Zero-splice tech & COD desk'}
              </div>
            </div>
            <button
              type="button"
              aria-label="Close concierge menu"
              onClick={() => setOpen(false)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#128C7E]/25 hover:bg-[#128C7E]/40 border border-[#25D366]/40 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#25D366] text-[#07080A] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-white">WhatsApp Tech Desk</div>
                <div className="text-[10px] text-emerald-300">0344 4555572 · Live Fitment Check</div>
              </div>
            </a>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('studio');
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-left cursor-pointer transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#C99A1C]/20 text-[#E8C868] flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-white">Reserve F-10 Bay Slot</div>
                <div className="text-[10px] text-white/60">Shop 11-A, Capital Business Center</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('track');
              }}
              className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-left cursor-pointer transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-white/10 text-white flex items-center justify-center shrink-0">
                <PackageSearch className="w-4 h-4" />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-white">Track COD Order</div>
                <div className="text-[10px] text-white/60">TCS / PostEx / F-10 Status</div>
              </div>
            </button>
          </div>

          <div className="pt-1 flex items-center gap-1.5 text-[10px] text-white/50">
            <MapPin className="w-3 h-3 text-[#E8C868]" />
            Non-blocking Studio Concierge · Zero checkout overlap
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="px-4 py-2.5 rounded-full bg-[#0B0D11]/95 hover:bg-[#14161D] text-white border border-[#C99A1C]/50 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.65)] backdrop-blur-xl inline-flex items-center gap-2.5 cursor-pointer transition-all hover:-translate-y-0.5"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#25D366]" />
        </span>
        <span className="font-display font-bold text-xs tracking-wide">
          Studio Concierge
        </span>
        <MessageCircle className="w-4 h-4 text-[#E8C868]" />
      </button>
    </div>
  );
};
