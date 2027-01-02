import React from 'react';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { VEHICLE_MAKES } from '../data/vehicles';
import { PageView, PillarId } from '../types';

interface FooterProps {
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onSelectBrand?: (make: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectBrand }) => {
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
          <div className="mt-4 p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-2.5 text-[11px] text-white/75">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" />
            <span>Verified COD · Raast / IBFT / Cards · 7-Day Fitment Match Guarantee</span>
          </div>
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
    </footer>
  );
};
