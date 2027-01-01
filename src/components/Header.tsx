import React, { useState } from 'react';
import {
  Car,
  ChevronDown,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Wrench,
  X,
  CheckCircle2,
} from 'lucide-react';
import { GarageSelection, PageView, PillarId } from '../types';

interface HeaderProps {
  activeView: PageView;
  activePillar: PillarId;
  garage: GarageSelection | null;
  cartCount: number;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onOpenGarage: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  activePillar,
  garage,
  cartCount,
  onNavigate,
  onOpenGarage,
  onOpenSearch,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; view: PageView; pillar?: PillarId; highlight?: boolean }[] = [
    { label: 'Audio & Tech', view: 'shop', pillar: 'audio-tech' },
    { label: 'Interior & Mats', view: 'shop', pillar: 'interior-protection' },
    { label: 'Lighting', view: 'shop', pillar: 'lighting-electrical' },
    { label: 'Exterior & 4x4', view: 'shop', pillar: 'exterior-4x4' },
    { label: 'Car Care', view: 'shop', pillar: 'car-care-tools' },
    { label: 'F-10 Studio', view: 'studio', highlight: true },
  ];

  const handleNav = (view: PageView, pillar?: PillarId) => {
    onNavigate(view, pillar);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E5EA]">
        {/* Studio Utility Top Strip (Single Truth — Clean Mobile & Desktop Truncation) */}
        <div className="bg-[#0B0C0E] text-white/85 text-[11px] sm:text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-white font-medium truncate">
                <MapPin className="w-3 h-3 text-[#C99A1C] shrink-0" />
                <span className="sm:hidden truncate">F-10 Markaz, Islamabad</span>
                <span className="hidden sm:inline truncate">
                  2H Capital Business Center, F-10 Markaz, Islamabad
                </span>
              </span>
              <span className="hidden lg:inline text-white/40">|</span>
              <span className="hidden lg:inline text-white/75 whitespace-nowrap">
                Studio &amp; Concierge: Mon–Sat 10:30 AM – 8:30 PM PKT
              </span>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden md:inline text-[#E8C868] font-medium whitespace-nowrap">
                Free Priority Shipping Over Rs. 7,500
              </span>
              <a
                href="https://wa.me/923444555572"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap"
              >
                WhatsApp: 0344-4555572
              </a>
              <button
                onClick={() => handleNav('track')}
                className="hover:text-white underline underline-offset-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Order
              </button>
            </div>
          </div>
        </div>

        {/* Main Navigation Row */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          {/* Left: Mobile Menu + Masterbrand Lockup */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden p-2 -ml-1.5 rounded-lg text-[#161618] hover:bg-[#F5F5F7] cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#0B0C0E] flex items-center justify-center border border-[#C99A1C]/40 shadow-sm group-hover:border-[#C99A1C] transition-colors shrink-0">
                <svg viewBox="0 0 24 24" className="w-4 h-4 sm:w-5 sm:h-5 text-[#C99A1C]" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M4 16L7 7L12 12L17 7L20 16H4Z" strokeLinejoin="round" />
                  <path d="M5 19H19" strokeLinecap="round" />
                </svg>
              </div>
              <div className="leading-none">
                <div className="font-display font-bold tracking-tight text-[#161618] text-xs sm:text-base whitespace-nowrap">
                  SOUND MASTER
                </div>
                <div className="text-[10px] font-medium tracking-wider uppercase text-[#6E6E73] hidden sm:block mt-0.5 whitespace-nowrap">
                  Smart Cabin &amp; Precision Auto
                </div>
              </div>
            </button>
          </div>

          {/* Center: Clean Single-Line Navigation (No Wrapping at Desktop Widths) */}
          <nav className="hidden xl:flex items-center gap-0.5 shrink-0">
            <button
              onClick={() => handleNav('shop', 'all')}
              className={`px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                activeView === 'shop' && activePillar === 'all'
                  ? 'bg-[#F5F5F7] text-[#161618]'
                  : 'text-[#6E6E73] hover:text-[#161618] hover:bg-[#F5F5F7]/60'
              }`}
            >
              All Upgrades
            </button>
            {navItems.map((item) => {
              const isActive =
                (item.view === 'studio' && activeView === 'studio') ||
                (item.view === 'shop' && activeView === 'shop' && activePillar === item.pillar);
              return (
                <button
                  key={item.label}
                  onClick={() => handleNav(item.view, item.pillar)}
                  className={`px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 ${
                    isActive
                      ? 'bg-[#161618] text-white'
                      : item.highlight
                      ? 'text-[#8F6A05] hover:bg-[#C99A1C]/10'
                      : 'text-[#6E6E73] hover:text-[#161618] hover:bg-[#F5F5F7]/70'
                  }`}
                >
                  {item.highlight && <Wrench className="w-3.5 h-3.5 shrink-0" />}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: My Garage Pill + Instant Search + Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
            <button
              onClick={onOpenGarage}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border whitespace-nowrap ${
                garage
                  ? 'bg-[#F0FDFA] border-[#0F766E]/30 text-[#0F766E] hover:border-[#0F766E]'
                  : 'bg-[#F5F5F7] border-[#E5E5EA] text-[#161618] hover:border-[#161618]/40'
              }`}
            >
              {garage ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[78px] sm:max-w-[130px] truncate">
                    {garage.make} {garage.model}
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-60 shrink-0 hidden sm:inline" />
                </>
              ) : (
                <>
                  <Car className="w-3.5 h-3.5 text-[#8F6A05] shrink-0" />
                  <span className="hidden sm:inline">Select Your Car</span>
                  <span className="sm:hidden">My Car</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </>
              )}
            </button>

            <button
              onClick={onOpenSearch}
              className="p-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA]/70 text-[#161618] transition-colors cursor-pointer shrink-0"
              aria-label="Search products and vehicles"
              title="Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#161618] hover:bg-[#2c2c30] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4 text-[#E8C868]" />
              <span className="tabular-nums font-semibold">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer (Rendered OUTSIDE backdrop-blur header so full viewport renders cleanly) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-white h-full shadow-2xl flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E5EA]">
                <div>
                  <div className="font-display font-bold text-base text-[#161618]">SOUND MASTER</div>
                  <div className="text-[10px] text-[#6E6E73] uppercase tracking-wider">
                    Smart Cabin &amp; Precision Auto
                  </div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#F5F5F7] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-1">
                <button
                  onClick={() => handleNav('home')}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-[#161618] hover:bg-[#F5F5F7] cursor-pointer"
                >
                  Studio Home
                </button>
                <button
                  onClick={() => handleNav('shop', 'all')}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-[#161618] hover:bg-[#F5F5F7] cursor-pointer"
                >
                  All 709+ Verified Upgrades
                </button>
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleNav(item.view, item.pillar)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm hover:bg-[#F5F5F7] flex items-center justify-between cursor-pointer ${
                      item.highlight ? 'text-[#8F6A05] font-semibold' : 'text-[#161618]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-[#E5E5EA] space-y-1">
                <button
                  onClick={() => handleNav('track')}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-[#6E6E73] hover:text-[#161618] cursor-pointer"
                >
                  Track Pakistan Order
                </button>
                <button
                  onClick={() => handleNav('about')}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-[#6E6E73] hover:text-[#161618] cursor-pointer"
                >
                  About &amp; Standards
                </button>
                <button
                  onClick={() => handleNav('contact')}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-[#6E6E73] hover:text-[#161618] cursor-pointer"
                >
                  Contact F-10 Markaz
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E5EA] text-xs text-[#6E6E73] space-y-1">
              <div className="font-semibold text-[#161618]">+92 344 4555572</div>
              <div>concierge@soundmasterisb.pk</div>
              <div>2H Capital Business Center, F-10 Markaz</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
