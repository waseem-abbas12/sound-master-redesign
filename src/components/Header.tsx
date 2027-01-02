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
import { CATEGORY_MEGA_MENU } from '../data/categories';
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

  const navItems: { label: string; view: PageView; pillar?: PillarId; highlight?: boolean; desktopWideOnly?: boolean }[] = [
    { label: 'Shop All', view: 'shop', pillar: 'all' },
    { label: 'Interior & Mats', view: 'shop', pillar: 'interior-accessories', desktopWideOnly: true },
    { label: 'Audio & QLED', view: 'shop', pillar: 'audio-tech', desktopWideOnly: true },
    { label: 'F-10 Bay', view: 'studio', highlight: true },
  ];

  const handleNav = (view: PageView, pillar?: PillarId) => {
    onNavigate(view, pillar);
    setMobileMenuOpen(false);
  };

  const { matchedVehicles, matchedProducts } = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const vehList = q
      ? vehicles
          .filter((v) => `${v.make} ${v.model} ${v.generation}`.toLowerCase().includes(q))
          .slice(0, 4)
      : vehicles.filter((v) => v.popular).slice(0, 4);

    let prods = q
      ? products.filter((p) =>
          `${p.title} ${p.microSpec} ${p.subCategory} ${p.brand}`.toLowerCase().includes(q)
        )
      : products.slice(0, 4);

    if (garage) {
      prods = [...prods].sort((a, b) => {
        const aFit =
          a.compatibleVehicles !== 'universal' && a.compatibleVehicles.includes(garage.vehicleId)
            ? 1
            : 0;
        const bFit =
          b.compatibleVehicles !== 'universal' && b.compatibleVehicles.includes(garage.vehicleId)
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
      <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E5E7EB] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.06)]">
        {/* Row 1: Persistent Policy Announcement Bar (AsadAutos Inspired Forest Green) */}
        <div className="bg-[#14532D] text-white text-[11px]">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 min-h-8 py-1 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 font-medium min-w-0">
              <span className="px-1.5 py-0.5 rounded-full bg-[#15803D] border border-white/25 text-[9px] font-bold uppercase tracking-wider shrink-0">
                COD Rule
              </span>
              <span className="truncate">
                Orders &gt; Rs. 5,000 require initial advance · Weight-based shipping
              </span>
            </span>
            <div className="flex items-center gap-4 shrink-0">
              <a
                href="https://wa.me/923444555572"
                target="_blank"
                rel="noreferrer"
                className="hidden md:inline-flex items-center gap-1 text-emerald-200 hover:text-white font-semibold whitespace-nowrap"
              >
                <MapPin className="w-3 h-3" />
                F-10 ISB · 0344-4555572
              </a>
              <button
                onClick={() => handleNav('track')}
                className="hover:underline font-semibold whitespace-nowrap cursor-pointer"
              >
                Track Order
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Crisp White Brand, Navigation, Search & Bag */}
        <div
          ref={searchWrapRef}
          className="relative max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-3"
        >
          {/* Left: Mobile Drawer Button + Official Sound Master Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#111827] hover:bg-[#F5F7FA] cursor-pointer shrink-0"
              aria-label="Open categories menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => handleNav('home')}
              className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
            >
              <img
                src="/images/soundmaster-logo.webp"
                alt="Sound Master Official Logo"
                width={40}
                height={40}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border border-[#15803D]/35 shadow-xs shrink-0 bg-[#0A0D18]"
              />
              <div className="leading-none">
                <div className="font-display font-extrabold tracking-tight text-[#111827] text-xs sm:text-base whitespace-nowrap">
                  SOUND MASTER
                </div>
                <div className="text-[9px] font-bold tracking-wider uppercase text-[#15803D] hidden xl:block mt-0.5 whitespace-nowrap">
                  Adorning Your Vehicle · ISB
                </div>
              </div>
            </button>
          </div>

          {/* Center Nav (Condensed cleanly at lg=1024px, expanded at xl=1280px+) */}
          <nav className="hidden lg:flex items-center gap-0.5 shrink-0">
            <button
              onClick={onJumpHotDeals}
              className="px-2.5 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 text-[#DC2626] hover:bg-red-50"
            >
              <Flame className="w-3.5 h-3.5 shrink-0" />
              Deals
            </button>
            <button
              type="button"
              onClick={() => {
                setBrandsMenuOpen((v) => !v);
                setSearchFocused(false);
              }}
              className={`px-2.5 py-1.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1 ${
                activeView === 'brand' || brandsMenuOpen
                  ? 'bg-[#15803D] text-white'
                  : 'text-[#111827] hover:bg-[#F5F7FA]'
              }`}
            >
              Brands
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${brandsMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {navItems.map((item) => {
              const isActive =
                (item.view === 'studio' && activeView === 'studio') ||
                (item.view === 'shop' && activeView === 'shop' && activePillar === item.pillar);
              return (
                <button
                  key={item.label}
                  onClick={() => handleNav(item.view, item.pillar)}
                  className={`${item.desktopWideOnly ? 'hidden xl:inline-flex' : 'inline-flex'} px-2.5 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer items-center gap-1 ${
                    isActive
                      ? 'bg-[#15803D] text-white font-semibold'
                      : item.highlight
                      ? 'text-[#15803D] hover:bg-[#DCFCE7]/50 font-semibold'
                      : 'text-[#374151] hover:text-[#111827] hover:bg-[#F5F7FA]'
                  }`}
                >
                  {item.highlight && <Wrench className="w-3.5 h-3.5 shrink-0" />}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Clean Light Search Input */}
          <form
            onSubmit={handleFormSubmit}
            className="hidden md:flex flex-1 min-w-[160px] max-w-[260px] xl:max-w-[290px] items-center bg-[#F5F7FA] rounded-full border border-[#E5E7EB] focus-within:bg-white focus-within:border-[#15803D] transition-all"
          >
            <Search className="w-3.5 h-3.5 text-[#6B7280] ml-3 shrink-0" />
            <input
              type="text"
              value={localQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setSearchFocused(true);
              }}
              placeholder="Search car parts, mats..."
              aria-label="Search Sound Master products and vehicles"
              className="w-full px-2 py-1.5 text-xs text-[#111827] placeholder-[#6B7280] bg-transparent focus:outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => {
                  setLocalQuery('');
                  onSearchSubmit('');
                }}
                className="p-1 mr-1 rounded-full hover:bg-white text-[#6B7280] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </form>

          {/* Right: Shop by Car Selector + Bag (Zero Overflow on 390px Mobile!) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              onClick={onOpenSearch}
              className="md:hidden p-1.5 rounded-full bg-[#F5F7FA] border border-[#E5E7EB] text-[#111827] cursor-pointer shrink-0"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenGarage}
              className={`inline-flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                garage
                  ? 'bg-[#DCFCE7] border-[#15803D]/35 text-[#14532D]'
                  : 'bg-[#F5F7FA] border-[#E5E7EB] text-[#111827] hover:border-[#15803D]'
              }`}
            >
              {garage ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="max-w-[60px] sm:max-w-[125px] truncate">
                    {garage.make} {garage.model}
                  </span>
                </>
              ) : (
                <>
                  <Car className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="hidden sm:inline">Shop by Car</span>
                  <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                </>
              )}
            </button>

            <button
              onClick={onOpenCart}
              className="relative inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0 shadow-xs"
              aria-label="Open shopping cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">{cartCount}</span>
            </button>
          </div>

          {/* Light-Mode 20-Brand Switcher Popover */}
          {brandsMenuOpen && (
            <div className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-1 bg-white text-[#111827] rounded-2xl shadow-2xl border border-[#E5E7EB] p-5 z-50">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E5E7EB]">
                <span className="font-mono-tech text-[11px] uppercase tracking-wider font-bold text-[#15803D]">
                  Select Dedicated Vehicle Brand Page (/brand/...)
                </span>
                <button
                  type="button"
                  onClick={() => setBrandsMenuOpen(false)}
                  className="text-xs text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-2">
                {VEHICLE_MAKES.map((make) => (
                  <button
                    key={make}
                    type="button"
                    onClick={() => {
                      setBrandsMenuOpen(false);
                      onSelectBrand(make);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold text-center border transition-colors cursor-pointer ${
                      activeView === 'brand' && activeBrand === make
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-[#F8F9FA] text-[#111827] border-[#E5E7EB] hover:border-[#15803D] hover:text-[#15803D]'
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
            <div className="absolute left-3 right-3 sm:left-6 sm:right-6 top-full mt-1 bg-white rounded-2xl shadow-2xl border border-[#E5E7EB] overflow-hidden z-50">
              <div className="grid grid-cols-1 md:grid-cols-12 max-h-[60vh] overflow-y-auto">
                <div className="md:col-span-4 p-4 bg-[#F5F7FA] border-b md:border-b-0 md:border-r border-[#E5E7EB]">
                  {localQuery.trim().length >= 2 &&
                    VEHICLE_MAKES.some((m) =>
                      m.toLowerCase().includes(localQuery.trim().toLowerCase())
                    ) && (
                      <div className="mb-3 pb-3 border-b border-[#E5E7EB]">
                        <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#15803D] mb-1.5">
                          Brand Pages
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
                              className="px-2.5 py-1 rounded-full bg-[#15803D] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                            >
                              {m} Page →
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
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
                        className="w-full p-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#15803D] text-left flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111827] truncate">
                            {v.make} {v.model}
                          </div>
                          <div className="text-[10px] text-[#6B7280] truncate">{v.generation}</div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-8 p-4">
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#6B7280] mb-2">
                    Matching Products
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
                        className="p-2 rounded-xl hover:bg-[#F5F7FA] text-left flex items-center gap-3 cursor-pointer"
                      >
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-11 h-11 rounded-lg object-cover bg-[#F8F9FA] border border-[#E5E7EB] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#111827] line-clamp-1">
                            {p.title}
                          </div>
                          <div className="text-xs font-bold tabular-nums text-[#15803D]">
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

      {/* Mobile & Tablet Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-80 max-w-[88vw] bg-white h-full shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/images/soundmaster-logo.webp"
                    alt="Sound Master"
                    width={32}
                    height={32}
                    className="w-8 h-8 rounded-full object-cover border border-[#15803D]/40 bg-[#0A0D18]"
                  />
                  <div className="font-display font-bold text-base text-[#111827]">SOUND MASTER</div>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-[#F5F7FA] cursor-pointer"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onJumpHotDeals();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-bold text-sm text-[#DC2626] bg-red-50 flex items-center gap-2 cursor-pointer"
                >
                  <Flame className="w-4 h-4" />
                  Flash Deals
                </button>
                <button
                  onClick={() => handleNav('home')}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-medium text-sm text-[#111827] hover:bg-[#F5F7FA] cursor-pointer"
                >
                  Home Storefront
                </button>
                {CATEGORY_MEGA_MENU.map((cat) => (
                  <button
                    key={cat.pillar}
                    onClick={() => handleNav('shop', cat.pillar)}
                    className="w-full text-left px-3 py-2 rounded-xl font-medium text-xs text-[#374151] hover:bg-[#F0FDF4] hover:text-[#15803D] cursor-pointer"
                  >
                    {cat.name}
                  </button>
                ))}
                <button
                  onClick={() => handleNav('studio')}
                  className="w-full text-left px-3 py-2.5 rounded-xl font-semibold text-sm text-[#15803D] bg-[#F0FDF4] cursor-pointer"
                >
                  Book F-10 Installation Bay
                </button>
              </div>

              <div className="pt-3 border-t border-[#E5E7EB]">
                <div className="px-2 text-[10px] font-mono-tech uppercase tracking-wider text-[#15803D] font-bold mb-2">
                  Shop by Car Brand
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {VEHICLE_MAKES.map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onSelectBrand(m);
                      }}
                      className="px-2 py-1.5 rounded-lg bg-[#F5F7FA] hover:bg-[#15803D] hover:text-white text-[11px] font-semibold text-center cursor-pointer transition-colors"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#E5E7EB] text-xs text-[#6B7280] space-y-1">
              <div className="font-semibold text-[#111827]">+92 344 4555572</div>
              <div>Shop 11-A, Capital Business Center, F-10 Markaz</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
