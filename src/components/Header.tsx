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
import { VEHICLE_MAKES } from '../data/vehicles';
import { GarageSelection, PageView, PillarId, Product, VehicleOption } from '../types';
import { formatPKR } from '../utils/format';

interface HeaderProps {
  activeView: PageView;
  activePillar: PillarId;
  activeBrand?: string;
  garage: GarageSelection | null;
  cartCount: number;
  searchQuery: string;
  products: Product[];
  vehicles: VehicleOption[];
  onSearchSubmit: (query: string) => void;
  onSelectProduct: (product: Product) => void;
  onSelectVehicleById: (vehicleId: string) => void;
  onSelectBrand: (make: string) => void;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onJumpHotDeals: () => void;
  onOpenGarage: () => void;
  onOpenSearch: () => void;
  onOpenCart: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  activePillar,
  activeBrand,
  garage,
  cartCount,
  searchQuery,
  products,
  vehicles,
  onSearchSubmit,
  onSelectProduct,
  onSelectVehicleById,
  onSelectBrand,
  onNavigate,
  onJumpHotDeals,
  onOpenGarage,
  onOpenSearch,
  onOpenCart,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [brandsMenuOpen, setBrandsMenuOpen] = useState(false);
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
        setBrandsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { label: string; view: PageView; pillar?: PillarId; highlight?: boolean }[] = [
    { label: 'Shop All', view: 'shop', pillar: 'all' },
    { label: 'Audio & QLED', view: 'shop', pillar: 'audio-tech' },
    { label: 'Mats & Armor', view: 'shop', pillar: 'interior-protection' },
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
        {/* Row 1: Ultra-Slim Studio Info Strip */}
        <div className="bg-[#07080A] text-white/80 text-[11px]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-7 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-white font-medium truncate">
              <MapPin className="w-3 h-3 text-[#C99A1C] shrink-0" />
              <span className="sm:hidden truncate">F-10 Markaz, Islamabad</span>
              <span className="hidden sm:inline truncate">
                Shop 11-A, Capital Business Center, F-10 Markaz, Islamabad · Mon–Sat 10:30 AM – 8:30 PM
              </span>
            </span>
            <div className="flex items-center gap-4 shrink-0">
              <a
                href="https://wa.me/923444555572"
                target="_blank"
                rel="noreferrer"
                className="hidden sm:inline text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap"
              >
                0344-4555572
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

        {/* Row 2: Clean Unified Navigation + Inline Search Bar + Garage + Bag */}
        <div
          ref={searchWrapRef}
          className="relative max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3"
        >
          {/* Left: Menu + Sound Master Crest */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-[#161618] hover:bg-[#F5F5F7] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleNav('home')}
              className="flex items-center gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <img
                src="/images/soundmaster-logo.webp"
                alt="Sound Master Official Logo"
                width={40}
                height={40}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[#C99A1C]/70 shadow-sm shrink-0 bg-[#0A0D18]"
              />
              <div className="leading-none">
                <div className="font-display font-bold tracking-tight text-[#161618] text-xs sm:text-base whitespace-nowrap">
                  SOUND MASTER
                </div>
                <div className="text-[9px] font-semibold tracking-wider uppercase text-[#8F6A05] hidden sm:block mt-0.5 whitespace-nowrap">
                  Adorning Your Vehicle · F-10
                </div>
              </div>
            </button>
          </div>

          {/* Center Nav (Tablet Landscape 1024px+ & Desktop) */}
          <nav className="hidden lg:flex items-center gap-0.5 shrink-0">
            <button
              onClick={onJumpHotDeals}
              className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 text-[#D92D20] hover:bg-red-50"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              Hot Deals
            </button>
            <button
              type="button"
              onClick={() => {
                setBrandsMenuOpen((v) => !v);
                setSearchFocused(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 ${
                activeView === 'brand' || brandsMenuOpen
                  ? 'bg-[#161618] text-white'
                  : 'text-[#161618] hover:bg-[#F5F5F7]'
              }`}
            >
              Brands
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${brandsMenuOpen ? 'rotate-180' : ''}`} />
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

          {/* Inline Search Input (Visible on Tablet/Desktop; Compact Icon on Narrow Mobile) */}
          <form
            onSubmit={handleFormSubmit}
            className="hidden md:flex flex-1 min-w-[140px] max-w-[220px] xl:max-w-[270px] items-center bg-[#F5F5F7] rounded-full border border-[#E5E5EA] focus-within:bg-white focus-within:border-[#141416] transition-all"
          >
            <Search className="w-3.5 h-3.5 text-[#6E6E73] ml-3 shrink-0" />
            <input
              type="text"
              value={localQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search car, QLED, mats..."
              aria-label="Search Sound Master products and vehicles"
              className="w-full px-2 py-1.5 text-xs text-[#141416] placeholder-[#6E6E73]/80 bg-transparent focus:outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => {
                  setLocalQuery('');
                  onSearchSubmit('');
                }}
                className="p-1 mr-1 rounded-full text-[#6E6E73] hover:text-[#141416] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </form>

          {/* Right: My Car + Mobile Search + Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={onOpenSearch}
              className="md:hidden p-2 rounded-full bg-[#F5F5F7] text-[#161618] cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenGarage}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer border whitespace-nowrap ${
                garage
                  ? 'bg-[#F0FDFA] border-[#0F766E]/30 text-[#0F766E]'
                  : 'bg-[#F5F5F7] border-[#E5E5EA] text-[#161618] hover:border-[#161618]/40'
              }`}
            >
              {garage ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[78px] sm:max-w-[115px] truncate">
                    {garage.make} {garage.model}
                  </span>
                </>
              ) : (
                <>
                  <Car className="w-3.5 h-3.5 text-[#8F6A05] shrink-0" />
                  <span className="hidden sm:inline">My Car</span>
                  <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                </>
              )}
            </button>

            <button
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer shrink-0"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="w-4 h-4 text-[#E8C868]" />
              <span className="tabular-nums font-semibold">{cartCount}</span>
            </button>
          </div>

          {/* Desktop 16-Brand Showroom Switcher Popover */}
          {brandsMenuOpen && (
            <div className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-1 bg-[#0B0D11] text-white rounded-3xl shadow-2xl border border-[#C99A1C]/40 p-5 z-50">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider text-[#E8C868]">
                  Select Dedicated Automaker Showroom (/brand/…)
                </span>
                <button
                  type="button"
                  onClick={() => setBrandsMenuOpen(false)}
                  className="text-xs text-white/60 hover:text-white cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2">
                {VEHICLE_MAKES.map((make) => (
                  <button
                    key={make}
                    type="button"
                    onClick={() => {
                      setBrandsMenuOpen(false);
                      onSelectBrand(make);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold text-left border transition-colors cursor-pointer ${
                      activeView === 'brand' && activeBrand === make
                        ? 'bg-[#C99A1C] text-[#07080A] border-[#C99A1C]'
                        : 'bg-white/[0.06] text-white border-white/10 hover:border-[#C99A1C] hover:text-[#E8C868]'
                    }`}
                  >
                    {make}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Live Predictive Dropdown */}
          {searchFocused && (
            <div className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-1 bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden z-50">
              <div className="grid grid-cols-1 md:grid-cols-12 max-h-[60vh] overflow-y-auto">
                <div className="md:col-span-4 p-4 bg-[#F5F5F7]/70 border-b md:border-b-0 md:border-r border-[#E5E5EA]">
                  {localQuery.trim().length >= 2 &&
                    VEHICLE_MAKES.some((m) =>
                      m.toLowerCase().includes(localQuery.trim().toLowerCase())
                    ) && (
                      <div className="mb-3 pb-3 border-b border-[#E5E5EA]">
                        <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#8F6A05] mb-1.5">
                          Brand Showrooms
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {VEHICLE_MAKES.filter((m) =>
                            m.toLowerCase().includes(localQuery.trim().toLowerCase())
                          ).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                setSearchFocused(false);
                                onSelectBrand(m);
                              }}
                              className="px-2.5 py-1 rounded-full bg-[#141416] text-[#E8C868] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              {m} Page →
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] mb-2">
                    Matching Vehicles
                  </div>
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
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#141416] truncate">
                            {v.make} {v.model}
                          </div>
                          <div className="text-[10px] text-[#6E6E73] truncate">{v.generation}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-8 p-4">
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6E6E73] mb-2">
                    Matching Studio Upgrades
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matchedProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          onSelectProduct(p);
                        }}
                        className="p-2 rounded-2xl hover:bg-[#F5F5F7] text-left flex items-center gap-3 cursor-pointer"
                      >
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-11 h-11 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#141416] line-clamp-1">
                            {p.title}
                          </div>
                          <div className="text-xs font-bold tabular-nums text-[#8F6A05]">
                            {formatPKR(p.price)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile & Tablet Portrait Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[88vw] bg-white h-full shadow-2xl flex flex-col justify-between p-5 sm:p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E5E5EA]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/soundmaster-logo.webp"
                    alt="Sound Master"
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover border border-[#C99A1C]/70 bg-[#0A0D18]"
                  />
                  <div className="font-display font-bold text-base text-[#161618]">SOUND MASTER</div>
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
                  className="w-full text-left px-3 py-2.5 rounded-xl font-semibold text-sm text-[#D92D20] bg-red-50/70 flex items-center gap-2 cursor-pointer"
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
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => handleNav(item.view, item.pillar)}
                    className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-[#161618] hover:bg-[#F5F5F7] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-[#E5E5EA]">
                <div className="px-3 text-[10px] font-mono-tech uppercase tracking-wider text-[#8F6A05] mb-2">
                  Shop by Car Brand Page
                </div>
                <div className="grid grid-cols-3 gap-1.5 px-2">
                  {VEHICLE_MAKES.map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSelectBrand(m);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#F5F5F7] hover:bg-[#141416] hover:text-white text-[11px] font-semibold text-center cursor-pointer transition-colors"
                    >
                      {m}
                    </button>
                  ))}
                </div>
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
