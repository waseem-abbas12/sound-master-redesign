import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { VEHICLE_MAKES } from '../data/vehicles';
import { PageView, PillarId } from '../types';

interface FooterProps {
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onSelectBrand?: (make: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectBrand }) => {
  const [policyOpen, setPolicyOpen] = useState(false);

  return (
    <footer className="bg-[#0B0C0E] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Col 1: Brand Lockup & NAP */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/soundmaster-logo.webp"
              alt="Sound Master Official Crest"
              width={48}
              height={48}
              className="w-12 h-12 rounded-full object-cover border border-[#C99A1C]/60 bg-[#0A0D18] shrink-0"
            />
            <div>
              <div className="font-display font-bold text-lg tracking-tight">SOUND MASTER</div>
              <div className="text-xs text-[#E8C868] font-medium">
                Adorning Your Vehicle · F-10 Markaz Islamabad
              </div>
            </div>
          </div>
          <p className="text-xs text-white/65 leading-relaxed max-w-sm">
            Pakistan&apos;s precision automotive cabin and protection studio. Serving Islamabad walk-in builds at F-10 Markaz and fitment-verified nationwide COD.
          </p>
          <div className="space-y-2 text-xs text-white/80 pt-1">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#E8C868] shrink-0 mt-0.5" />
              <span>Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#E8C868] shrink-0" />
              <span>+92 344 4555572</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#E8C868] shrink-0" />
              <span>concierge@soundmasterisb.pk</span>
            </div>
          </div>
        </div>

        {/* Col 2: Upgrade Pillars (Zero 404s) */}
        <div className="md:col-span-3 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Upgrade Worlds
          </div>
          <ul className="space-y-2 text-xs text-white/80">
            <li>
              <button onClick={() => onNavigate('shop', 'audio-tech')} className="hover:text-[#E8C868] cursor-pointer">
                Audio &amp; Smart Cabin Tech
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('shop', 'interior-protection')} className="hover:text-[#E8C868] cursor-pointer">
                TPE &amp; 9D Precision Mats
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('shop', 'lighting-electrical')} className="hover:text-[#E8C868] cursor-pointer">
                Bi-LED &amp; Ambient Lighting
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('shop', 'exterior-4x4')} className="hover:text-[#E8C868] cursor-pointer">
                Exterior &amp; 4x4 Overland
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('shop', 'car-care-tools')} className="hover:text-[#E8C868] cursor-pointer">
                Car Care &amp; Studio Tools
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Studio & Guarantees */}
        <div className="md:col-span-4 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Studio &amp; Customer Care
          </div>
          <ul className="space-y-2 text-xs text-white/80">
            <li>
              <button onClick={() => onNavigate('studio')} className="hover:text-[#E8C868] cursor-pointer">
                Book F-10 Installation Bay
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('track')} className="hover:text-[#E8C868] cursor-pointer">
                Track Pakistan Order (PostEx / Trax / TCS)
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('about')} className="hover:text-[#E8C868] cursor-pointer">
                About &amp; Zero-Splice Guarantee
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-[#E8C868] cursor-pointer">
                Contact &amp; Fleet Inquiries
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('admin')} className="text-[#E8C868] hover:underline font-semibold cursor-pointer">
                Studio Admin Portal →
              </button>
            </li>
          </ul>
          <button
            type="button"
            onClick={() => setPolicyOpen(true)}
            className="w-full text-left mt-4 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#C99A1C]/50 flex items-center justify-between gap-2.5 text-[11px] text-white/80 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
              <span>7-Day Fitment Guarantee &amp; EV Warranty Policy</span>
            </span>
            <span className="text-[#E8C868] font-semibold shrink-0">Read →</span>
          </button>
        </div>
      </div>

      {onSelectBrand && (
        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-white/45 font-mono-tech uppercase tracking-wider mr-1">
              Brand Pages:
            </span>
            {VEHICLE_MAKES.map((make) => (
              <button
                key={make}
                onClick={() => onSelectBrand(make)}
                className="px-2.5 py-1 rounded-full bg-white/[0.05] hover:bg-[#C99A1C] text-white/75 hover:text-[#07080A] font-medium transition-colors cursor-pointer"
              >
                {make}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/50">
          <span>© 2027 Sound Master Islamabad. Precision Upgrades. Zero Factory Compromise.</span>
          <span>IG @soundmasterf10 · TikTok @soundmasterislamabad</span>
        </div>
      </div>

      {policyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-[#141416]">
          <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={() => setPolicyOpen(false)} />
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] p-6 sm:p-8 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E5EA] pb-4">
              <div>
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#8F6A05]">
                  SOUND MASTER STUDIO STANDARDS
                </div>
                <h3 className="font-display font-bold text-xl mt-0.5">
                  7-Day Fitment, Zero-Splice &amp; COD Policy
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPolicyOpen(false)}
                className="p-2 rounded-full hover:bg-[#F5F5F7] cursor-pointer"
                aria-label="Close policy dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm text-[#6E6E73] leading-relaxed">
              <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/25 text-[#0F766E] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#141416]">1. Zero-Splice Dealership Warranty Protection</strong>
                  All Android QLED frames, CarPlay AI boxes, DSP amplifiers &amp; OBD dashcams install via factory pin-to-pin couplers—zero stripped OEM wires, keeping your 3S &amp; NEV high-voltage warranty intact.
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#8F6A05] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#141416]">2. 7-Day Wrong-Fitment Replacement Guarantee</strong>
                  If any TPE mat, trunk liner, or coupler panel ordered after WhatsApp trim confirmation does not align cleanly, Sound Master replaces or refunds it within 7 days of delivery.
                </div>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#141416] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-[#141416]">3. Pre-Dispatch Bench Test &amp; Pakistan COD</strong>
                  Orders above Rs. 7,500 ship free nationwide via PostEx, Trax, or TCS. High-ticket electronics include a 15-second bench-test clip with your order # on WhatsApp before dispatch.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setPolicyOpen(false)}
              className="w-full py-3 rounded-full bg-[#141416] text-white font-display font-bold text-xs cursor-pointer"
            >
              Close Policy Details
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};
