import React from 'react';
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { ArchiveItem } from '../data/archiveLoader';
import { formatPKR } from '../utils/format';
import { StudioImage } from './StudioImage';

export const ArchiveQuickModal: React.FC<{
  item: ArchiveItem | null;
  onClose: () => void;
  onBookStudio: () => void;
}> = ({ item, onClose, onBookStudio }) => {
  if (!item) return null;

  const waText = `Assalam-o-Alaikum Sound Master F-10! Please share live pricing & installation slot for: ${item.t} (${item.m} · ${item.s}) — https://soundmasterisb.pk/products/${item.h}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
        {/* Left Image */}
        <div className="sm:col-span-5 bg-[#0D0F14] flex items-center justify-center p-4 relative min-h-[220px]">
          <StudioImage
            src={item.i}
            alt={item.t}
            width={600}
            height={600}
            className="w-full h-full max-h-64 object-contain rounded-xl"
          />
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 border border-[#15803D]/30 font-mono-tech text-[10px] text-[#15803D] font-bold">
            {item.m}
          </span>
        </div>

        {/* Right Specs & Actions */}
        <div className="sm:col-span-7 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#15803D]">
                ORIGINAL SOUNDMASTERISB.PK ARCHIVE
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-[#F5F5F7] text-[#6E6E73] cursor-pointer -mt-1 -mr-1"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-display font-bold text-lg text-[#141416] leading-snug">
              {item.t}
            </h3>

            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#F5F5F7] text-xs font-semibold text-[#141416]">
                {item.s}
              </span>
              {item.pr && (
                <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-xs font-bold text-[#15803D] tabular-nums">
                  Verified Price: {formatPKR(item.pr)}
                </span>
              )}
            </div>

            <div className="space-y-1.5 pt-2 text-xs text-[#6E6E73]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>7-Day Fitment Match Guarantee across Pakistan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>Zero-Splice F-10 Markaz Installation or Verified Order</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>Pre-dispatch vehicle year trim verification via WhatsApp</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E5E5EA] space-y-2.5">
            <a
              href={`https://wa.me/923444555572?text=${encodeURIComponent(waText)}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-4 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Confirm Fitment &amp; Order on WhatsApp (0344-4555572)
            </a>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookStudio();
                }}
                className="py-2.5 px-3 rounded-full bg-[#111827] hover:bg-[#15803D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-3.5 h-3.5 text-[#4ADE80]" />
                Book F-10 Bay
              </button>
              <a
                href={`https://soundmasterisb.pk/products/${item.h}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-full border border-[#E5E5EA] hover:border-[#141416] text-[#141416] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                Original Listing
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
