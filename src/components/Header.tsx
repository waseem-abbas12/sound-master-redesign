import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ChevronDown,
  Flame,
  MapPin,
  Menu,
  Search,
  ShoppingBag,
  Wrench,
  X,
} from 'lucide-react';
import { GarageSelection, PageView, PillarId, Product, VehicleOption } from '../types';
import { formatPKR } from '../utils/format';

interface HeaderProps {
  activeView: PageView;
  activePillar: PillarId;
  garage: GarageSelection | null;
  cartCount: number;
  searchQuery: string;
  products: Product[];
  vehicles: VehicleOption[];
  onSearchSubmit: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectVehicleById: (vehicleId: string) => void;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onJumpHotDeals: () => void;
  onOpenGarage: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

const QUICK_SEARCH_TAGS = ['BYD', 'Haval H6', 'QLED', 'TPE Mats', 'Dashcam', 'Bi-LED'];

export const Header: React.FC<HeaderProps> = ({
  activeView,
  activePillar,
  garage,
  cartCount,
  searchQuery,
  products,
  vehicles,
  onSearchSubmit,
  onSelectProduct,
  onSelectVehicleById,
  onNavigate,
  onJumpHotDeals,
  onOpenGarage,
  onOpenSearch,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const { matchedVehicles, matchedProducts } = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const vehList = q
      ? vehicles.filter((v) =>
          `${v.make} ${v.model} ${v.generation}`.toLowerCase().includes(q)
        ).slice(0, 4)
      : vehicles.filter((v) => v.popular).slice(0, 4);

    let prods = q
      ? products.filter((p) =>
          `${p.title} ${p.microSpec} ${p.subCategory} ${p.brand}`.toLowerCase().includes(q)
        )
      : products.slice(0, 4);

    if (garage) {
      prods = [...prods].sort((a, b) => {
        const aFit =
          a.compatibleVehicles !== 'universal' &&
          a.compatibleVehicles.includes(garage.vehicleId)
            ? 1
            : 0;
        const bFit =
          b.compatibleVehicles !== 'universal' &&
          b.compatibleVehicles.includes(garage.vehicleId)
            ? 1
            : 0;
        return bFit - aFit;
      });
    }

    return { matchedVehicles: vehList, matchedProducts: prods.slice(0, 4) };
  }, [localQuery, garage, vehicles, products]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    onSearchSubmit(localQuery.trim());
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E5EA]">
        {/* Studio Utility Top Strip */}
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
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#18191E] to-[#07080A] flex items-center justify-center border border-[#C99A1C]/60 shadow-sm group-hover:border-[#E8C868] transition-colors shrink-0">
                <svg viewBox="0 0 28 28" className="w-5 h-5 text-[#E8C868]" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <path d="M5 18L8 9L14 14L20 9L23 18H5Z" strokeLinejoin="round" />
                  <path d="M6 22H22" strokeLinecap="round" />
                  <path d="M14 5V8M9 6.5L10.5 8.5M19 6.5L17.5 8.5" strokeLinecap="round" opacity="0.85" />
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

          {/* Center: Clean Single-Line Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 shrink-0">
            <button
              onClick={onJumpHotDeals}
              className="px-2 py-1.5 rounded-lg text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 text-[#D92D20] hover:bg-red-50"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              Hot Deals
            </button>
            <button
              onClick={() => handleNav('shop', 'all')}
              className={`px-2 py-1.5 rounded-lg text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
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
                  className={`px-2 py-1.5 rounded-lg text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 ${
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

          {/* Right: My Garage Pill + Quick Modal Trigger + Bag */}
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
              className="hidden sm:inline-flex p-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA]/70 text-[#161618] transition-colors cursor-pointer shrink-0"
              aria-label="Open search overlay"
              title="Search overlay (Ctrl+K)"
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

        {/* Visible Inline Studio Search Bar Strip (Desktop & Mobile) */}
        <div className="border-t border-[#E5E5EA]/80 bg-[#F5F5F7]/85">
          <div
            ref={searchWrapRef}
            className="relative max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center gap-3"
          >
            <form
              onSubmit={handleFormSubmit}
              className="relative flex-1 flex items-center bg-white rounded-full border border-[#E5E5EA] focus-within:border-[#141416] focus-within:ring-2 focus-within:ring-[#141416]/10 transition-all shadow-2xs"
            >
              <Search className="w-4 h-4 text-[#6E6E73] ml-3.5 sm:ml-4 shrink-0" />
              <input
                type="text"
                value={localQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setLocalQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder='Search by car, product, or SKU — e.g. "Haval H6 mats", "BYD AI Box", "QLED"...'
                aria-label="Search Sound Master products and vehicles"
                className="w-full px-2.5 sm:px-3 py-2 text-xs sm:text-sm text-[#141416] placeholder-[#6E6E73]/75 bg-transparent focus:outline-none"
              />
              {localQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalQuery('');
                    onSearchSubmit('');
                  }}
                  aria-label="Clear search"
                  className="p-1.5 mr-1 rounded-full hover:bg-[#F5F5F7] text-[#6E6E73] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="hidden md:inline-flex items-center px-2 py-0.5 mr-2 rounded bg-[#F5F5F7] border border-[#E5E5EA] font-mono-tech text-[10px] text-[#6E6E73] shrink-0">
                Ctrl K
              </span>
              <button
                type="submit"
                className="m-1 px-3.5 sm:px-4 py-1.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>

            {/* Desktop Quick-Filter Pills beside Search Bar */}
            <div className="hidden lg:flex items-center gap-1.5 shrink-0">
              {QUICK_SEARCH_TAGS.slice(0, 4).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setLocalQuery(tag);
                    setSearchFocused(false);
                    onSearchSubmit(tag);
                  }}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#E5E5EA] hover:border-[#141416] text-[11px] font-medium text-[#141416] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* Live Predictive Dropdown */}
            {searchFocused && (
              <div className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-1.5 bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden z-50">
                <div className="grid grid-cols-1 md:grid-cols-12 max-h-[65vh] overflow-y-auto">
                  {/* Left: Matching Vehicles */}
                  <div className="md:col-span-4 p-4 bg-[#F5F5F7]/70 border-b md:border-b-0 md:border-r border-[#E5E5EA]">
                    <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] mb-2.5">
                      Matching Vehicles
                    </div>
                    {matchedVehicles.length === 0 ? (
                      <p className="text-xs text-[#6E6E73]">No matching vehicle.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {matchedVehicles.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              onSelectVehicleById(v.id);
                            }}
                            className="w-full p-2 rounded-xl bg-white border border-[#E5E5EA] hover:border-[#141416] text-left flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Car className="w-3.5 h-3.5 text-[#8F6A05] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[#141416] truncate">
                                  {v.make} {v.model}
                                </div>
                                <div className="text-[10px] text-[#6E6E73] truncate">
                                  {v.generation}
                                </div>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Matching Products */}
                  <div className="md:col-span-8 p-4">
                    <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] mb-2.5">
                      Matching Studio Upgrades
                    </div>
                    {matchedProducts.length === 0 ? (
                      <p className="text-xs text-[#6E6E73]">
                        Try searching &ldquo;BYD&rdquo;, &ldquo;Haval&rdquo;, &ldquo;QLED&rdquo;, &ldquo;TPE&rdquo;, or &ldquo;Dashcam&rdquo;.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {matchedProducts.map((p) => {
                          const fits =
                            garage &&
                            (p.compatibleVehicles === 'universal' ||
                              p.compatibleVehicles.includes(garage.vehicleId));
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                onSelectProduct(p);
                              }}
                              className="p-2 rounded-2xl hover:bg-[#F5F5F7] text-left flex items-center gap-3 cursor-pointer border border-transparent hover:border-[#E5E5EA]"
                            >
                              <img
                                src={p.image}
                                alt={p.title}
                                className="w-12 h-12 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-semibold text-[#141416] line-clamp-1">
                                  {p.title}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs font-bold tabular-nums text-[#141416]">
                                    {formatPKR(p.price)}
                                  </span>
                                  {fits && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#0F766E]">
                                      <CheckCircle2 className="w-3 h-3" />
                                      Fits {garage?.model}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-[#F5F5F7] border-t border-[#E5E5EA] flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    <span className="text-[11px] text-[#6E6E73] shrink-0">Popular:</span>
                    {QUICK_SEARCH_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          setLocalQuery(tag);
                          setSearchFocused(false);
                          onSearchSubmit(tag);
                        }}
                        className="px-2 py-0.5 rounded-full bg-white border border-[#E5E5EA] text-[11px] font-medium text-[#141416] cursor-pointer whitespace-nowrap"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      onSearchSubmit(localQuery.trim());
                    }}
                    className="font-semibold text-[#8F6A05] hover:underline shrink-0 cursor-pointer"
                  >
                    View all results →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Drawer */}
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
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpHotDeals();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-semibold text-sm text-[#D92D20] bg-red-50/60 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Hot Deals
                </button>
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
