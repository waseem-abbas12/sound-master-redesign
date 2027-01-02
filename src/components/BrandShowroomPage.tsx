import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  Car,
  CheckCircle2,
  ExternalLink,
  Layers,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ArchiveItem, loadOriginalArchive } from '../data/archiveLoader';
import { PILLARS } from '../data/catalog';
import { VEHICLE_MAKES } from '../data/vehicles';
import {
  BundlePack,
  GarageSelection,
  PillarId,
  Product,
  VehicleOption,
} from '../types';
import { formatPKR } from '../utils/format';
import { ArchiveQuickModal } from './ArchiveQuickModal';
import { BrandEmblem } from './BrandEmblems';
import { ProductCard } from './ProductCard';
import { StudioImage } from './StudioImage';

const BRAND_DESCRIPTIONS: Record<string, string> = {
  Toyota:
    'Land Cruiser LC200/LC300, Prado, Hilux Revo/Rocco, Fortuner Legender, Corolla Grande & Yaris — factory JBL CAN-bus panels, laser TPE armor, Bi-LEDs & 4x4 shutters.',
  Honda:
    'Civic XI / FE, Civic X / FC, Reborn & City — 2K QLED dash units, sequential headlights, forged carbon aero splitters, 9D & TPE cabin liners.',
  BYD:
    'Atto 3, Atto 2 & Shark 6 DMO — EV-safe Snapdragon CarPlay AI boxes, RHD molded TPE mats, 9H anti-glare rotating screen glass & roller shutters.',
  Haval:
    'H6 HEV / PHEV (Pre-Facelift & 2025 Facelift) & Jolion — zero-splice Wireless CarPlay boxes, TXR TPE mats, console trays & injection sunvisors.',
  Suzuki:
    'Cultus, Swift, Jimny & Alto — custom-molded 3D TPE floor mats, Hamer heavy-duty off-road bumpers, QLED panels & weather visors.',
  Kia:
    'Sportage (Alpha / L HEV), Sorento, Stonic, Picanto & Grand Carnival — GT-Line grills, 9D quilted floor liners, 12cm air press & ambient kits.',
  Hyundai:
    'Tucson (2020–2026 HEV), Elantra & Sonata — TXR TPE mats, chrome-trim sunvisors, anti-scratch top covers & Alcantara smart key shells.',
  MG:
    'MG HS Essence / PHEV & ZS — high-speed Wireless CarPlay AI boxes, 9D stitched cabin mats, dashcams & DSP audio upgrades.',
  Changan:
    'Oshan X7 FutureSense & Alsvin Lumiere — CAN-bus retaining adapters, 360° safe dashcams, front splitters & custom-fit floor protection.',
  Deepal:
    'Deepal S07 & S05 REEV — non-invasive USB CarPlay AI boxes, cabin ambient lighting, OBD hardwire 4K dashcams & 9H display armor.',
  GWM:
    'GWM Tank 500 PHEV & Poer — Infinity-safe DSP tuning, aluminum bed shutters, 4x4 lighting & laser-fit TPE mats.',
  Chery:
    'Chery Tiggo 8 Pro & Tiggo 4 Pro — 7-seater TPE/9D floor protection, wireless CarPlay modules & night-vision 4K cameras.',
  JAC:
    'JAC T9 Hunter 4x4 — heavy-duty matte aluminum roller shutters, Carryboy utility gear, Bi-LED fog kits & all-weather cabin mats.',
  Jetour:
    'Jetour T2 i-DM — overland exterior gear, CarPlay AI adapters, OBD dashcams & RHD precision cabin armor.',
  Nissan:
    'Nissan Note e-Power, Dayz & Patrol — JDM 360° retaining audio modules, 3D TPE floor mats & Japanese-fit accessories.',
  Audi:
    'Audi e-tron, A4 & Q7 — stealth MMI-integrated 4K dashcams, matte ceramic protection kits & laser-fit interior armor.',
  BMW:
    'BMW 3 Series, 5 Series & X5 — clean OBD concealed 4K dashcams, forged key shells & A8 Pro DSP audio calibration.',
  Mercedes:
    'Mercedes C-Class, E-Class & GLC — factory-safe interior upgrades, microfiber care chemistry & N52 MagSafe mounts.',
};

interface BrandShowroomPageProps {
  make: string;
  products: Product[];
  bundles: BundlePack[];
  vehicles: VehicleOption[];
  garage: GarageSelection | null;
  compareIds: string[];
  onToggleCompare: (product: Product) => void;
  onSelectBrand: (make: string) => void;
  onSelectVehicleModel: (vehicle: VehicleOption) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
  onBookStudio: () => void;
  onBackHome: () => void;
}

export const BrandShowroomPage: React.FC<BrandShowroomPageProps> = ({
  make,
  products,
  bundles,
  vehicles,
  garage,
  compareIds,
  onToggleCompare,
  onSelectBrand,
  onSelectVehicleModel,
  onSelectProduct,
  onQuickAdd,
  onAddBundle,
  onBookStudio,
  onBackHome,
}) => {
  const [selectedModelId, setSelectedModelId] = useState<string>('all');
  const [activePillar, setActivePillar] = useState<PillarId>('all');
  const [viewMode, setViewMode] = useState<'store' | 'archive'>('store');
  const [includeUniversal, setIncludeUniversal] = useState<boolean>(true);
  const [archiveItems, setArchiveItems] = useState<ArchiveItem[]>([]);
  const [previewArchiveItem, setPreviewArchiveItem] = useState<ArchiveItem | null>(null);

  useEffect(() => {
    let active = true;
    loadOriginalArchive().then((d) => {
      if (active) setArchiveItems(d.items);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSelectedModelId('all');
    setActivePillar('all');
    setViewMode('store');
  }, [make]);

  const brandVehicles = useMemo(
    () => vehicles.filter((v) => v.make.toLowerCase() === make.toLowerCase()),
    [vehicles, make]
  );

  const brandVehicleIds = useMemo(
    () => new Set(brandVehicles.map((v) => v.id)),
    [brandVehicles]
  );

  const makeLower = make.toLowerCase();

  // Check if product explicitly belongs to this brand (via compatibleVehicles IDs, brand string, title, or GWM/Chery sub-marques)
  const isProductSpecificToBrand = (p: Product): boolean => {
    if (
      p.compatibleVehicles !== 'universal' &&
      p.compatibleVehicles.some((id) => brandVehicleIds.has(id))
    ) {
      return true;
    }
    const text = `${p.title} ${p.brand} ${p.microSpec}`.toLowerCase();
    if (makeLower === 'gwm') {
      return (
        text.includes('gwm') ||
        text.includes('haval') ||
        text.includes('tank 500') ||
        text.includes('ora 03')
      );
    }
    if (makeLower === 'chery') {
      return text.includes('chery') || text.includes('tiggo');
    }
    return text.includes(makeLower);
  };

  // Only show "Fits ..." garage pill on cards if active garage actually matches the page's brand
  const scopedGarage =
    garage &&
    (garage.make.toLowerCase() === makeLower ||
      (makeLower === 'gwm' && garage.make.toLowerCase() === 'haval'))
      ? garage
      : null;

  const { exactBrandProducts, universalBrandProducts } = useMemo(() => {
    let pool = products;
    if (activePillar !== 'all') {
      pool = pool.filter((p) => p.pillar === activePillar);
    }

    const specific: Product[] = [];
    const universal: Product[] = [];

    for (const p of pool) {
      const belongsBrand = isProductSpecificToBrand(p);
      if (selectedModelId !== 'all') {
        const matchesSpecificModel =
          (p.compatibleVehicles !== 'universal' &&
            p.compatibleVehicles.includes(selectedModelId)) ||
          (() => {
            const targetVeh = brandVehicles.find((v) => v.id === selectedModelId);
            if (!targetVeh) return false;
            return p.title.toLowerCase().includes(targetVeh.model.toLowerCase());
          })();

        if (matchesSpecificModel) {
          specific.push(p);
        } else if (p.compatibleVehicles === 'universal' && includeUniversal) {
          universal.push(p);
        }
      } else {
        if (belongsBrand) {
          specific.push(p);
        } else if (p.compatibleVehicles === 'universal' && includeUniversal) {
          universal.push(p);
        }
      }
    }

    return {
      exactBrandProducts: specific,
      universalBrandProducts: universal,
    };
  }, [products, activePillar, selectedModelId, includeUniversal, brandVehicles, brandVehicleIds, makeLower]);

  const brandArchiveItems = useMemo(() => {
    const selectedVeh = brandVehicles.find((v) => v.id === selectedModelId);
    return archiveItems.filter((item) => {
      if (activePillar !== 'all' && item.p !== activePillar) return false;
      const tLow = item.t.toLowerCase();
      const matchesMake =
        item.m.toLowerCase() === makeLower || tLow.includes(makeLower);
      if (!matchesMake) return false;
      if (selectedVeh) {
        return tLow.includes(selectedVeh.model.toLowerCase());
      }
      return true;
    });
  }, [archiveItems, makeLower, activePillar, selectedModelId, brandVehicles]);

  const brandBundles = useMemo(() => {
    return bundles.filter(
      (b) =>
        b.compatibleVehicles === 'universal' ||
        b.compatibleVehicles.some((id) => brandVehicleIds.has(id)) ||
        b.targetAudience.toLowerCase().includes(makeLower)
    );
  }, [bundles, brandVehicleIds, makeLower]);

  const activeModelObj = brandVehicles.find((v) => v.id === selectedModelId);

  return (
    <div className="bg-white min-h-[80vh] pb-20">
      {/* 1. Dedicated Clean Light-Mode Automaker Hero */}
      <section className="relative bg-gradient-to-br from-[#F0FDF4] via-white to-[#F5F7FA] text-[#111827] border-b border-[#E5E7EB] overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 space-y-6">
          {/* Top Breadcrumb + Brand Switcher Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <button
              onClick={onBackHome}
              className="inline-flex items-center gap-2 text-xs font-bold text-[#15803D] hover:text-[#14532D] cursor-pointer self-start"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home Storefront
            </button>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 max-w-full">
              {VEHICLE_MAKES.map((m) => (
                <button
                  key={m}
                  onClick={() => onSelectBrand(m)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                    m.toLowerCase() === makeLower
                      ? 'bg-[#15803D] text-white border-[#15803D] font-bold'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#15803D] hover:text-[#15803D]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Brand Emblem + Editorial Heading */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border border-[#E5E7EB] flex items-center justify-center p-4 shrink-0 shadow-sm">
                <BrandEmblem make={make} className="w-16 h-14 text-[#15803D]" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 font-mono-tech text-[10px] text-[#166534] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  OFFICIAL MARQUE SHOWROOM · FITMENT VERIFIED
                </div>
                <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-[#111827] tracking-tight">
                  {make} Car Accessories &amp; Audio
                </h1>
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed max-w-2xl">
                  {BRAND_DESCRIPTIONS[make] ||
                    `Precision QLED multimedia units, CarPlay AI boxes, 5D/7D/9D/TPE floor mats & zero-splice audio curated for ${make} vehicles in Pakistan.`}
                </p>
              </div>
            </div>

            {/* Brand Stats Box */}
            <div className="lg:col-span-4 grid grid-cols-3 gap-3 p-4 rounded-2xl bg-white border border-[#E5E7EB] shadow-xs">
              <div>
                <div className="font-display font-bold text-2xl text-[#15803D] tabular-nums">
                  {exactBrandProducts.length}
                </div>
                <div className="text-[10px] text-[#6B7280] leading-tight mt-0.5">
                  Exact {make} Priced SKUs
                </div>
              </div>
              <div className="border-l border-[#E5E7EB] pl-3">
                <div className="font-display font-bold text-2xl text-[#111827] tabular-nums">
                  {brandArchiveItems.length}
                </div>
                <div className="text-[10px] text-[#6B7280] leading-tight mt-0.5">
                  Original Archive Items
                </div>
              </div>
              <div className="border-l border-[#E5E7EB] pl-3">
                <div className="font-display font-bold text-2xl text-[#15803D] tabular-nums">
                  {brandVehicles.length || 1}
                </div>
                <div className="text-[10px] text-[#6B7280] leading-tight mt-0.5">
                  Supported Models
                </div>
              </div>
            </div>
          </div>

          {/* 2. Interactive Model Generation Selector */}
          {brandVehicles.length > 0 && (
            <div className="space-y-3 pt-3 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#4B5563]">
                  Filter By Exact {make} Model &amp; Generation
                </span>
                {activeModelObj && (
                  <span className="text-xs text-[#15803D] inline-flex items-center gap-1 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Filtered to {activeModelObj.model} ({activeModelObj.years})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  onClick={() => setSelectedModelId('all')}
                  className={`px-4 py-2.5 rounded-xl text-left border transition-all cursor-pointer shrink-0 ${
                    selectedModelId === 'all'
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
                  }`}
                >
                  <div className="font-display font-bold text-xs">All {make} Models</div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      selectedModelId === 'all' ? 'text-emerald-100' : 'text-[#6B7280]'
                    }`}
                  >
                    Full {make} Catalog
                  </div>
                </button>

                {brandVehicles.map((v) => {
                  const active = selectedModelId === v.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => {
                        setSelectedModelId(v.id);
                        onSelectVehicleModel(v);
                      }}
                      className={`px-4 py-2.5 rounded-xl text-left border transition-all cursor-pointer shrink-0 ${
                        active
                          ? 'bg-[#15803D] text-white border-[#15803D]'
                          : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
                      }`}
                    >
                      <div className="font-display font-bold text-xs flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5" />
                        {v.model}
                      </div>
                      <div
                        className={`text-[10px] mt-0.5 ${
                          active ? 'text-emerald-100' : 'text-[#6B7280]'
                        }`}
                      >
                        {v.generation}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Toolbar: View Mode (Buyable Store vs Original Archive) + Category Pills */}
      <section className="bg-[#F5F7FA] border-b border-[#E5E7EB] sticky top-[96px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setViewMode('store')}
              className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'store'
                  ? 'bg-[#141416] text-white'
                  : 'bg-white border border-[#E5E5EA] text-[#141416]'
              }`}
            >
              Ready Checkout ({exactBrandProducts.length + universalBrandProducts.length})
            </button>
            <button
              onClick={() => setViewMode('archive')}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === 'archive'
                  ? 'bg-[#15803D] text-white'
                  : 'bg-white border border-[#E5E7EB] text-[#111827]'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              Original {make} Archive ({brandArchiveItems.length})
            </button>

            <label className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E5E5EA] text-xs font-medium text-[#141416] cursor-pointer ml-2">
              <input
                type="checkbox"
                checked={includeUniversal}
                onChange={(e) => setIncludeUniversal(e.target.checked)}
                className="accent-[#141416]"
              />
              Include Universal Audio &amp; Dashcams
            </label>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActivePillar('all')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                activePillar === 'all'
                  ? 'bg-[#141416] text-white'
                  : 'bg-white border border-[#E5E5EA] text-[#6E6E73]'
              }`}
            >
              All Categories
            </button>
            {PILLARS.map((pl) => (
              <button
                key={pl.id}
                onClick={() => setActivePillar(pl.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  activePillar === pl.id
                    ? 'bg-[#141416] text-white'
                    : 'bg-white border border-[#E5E5EA] text-[#6E6E73]'
                }`}
              >
                {pl.shortName}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Main Brand Products Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
        {viewMode === 'store' ? (
          <>
            {/* Section A: Model/Brand-Specific Priced Upgrades */}
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#15803D] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    CUSTOM-ENGINEERED FOR {make.toUpperCase()}
                  </span>
                  <h2 className="font-display font-bold text-2xl text-[#141416] mt-0.5">
                    {activeModelObj
                      ? `${make} ${activeModelObj.model} Direct-Fit Upgrades`
                      : `Dedicated ${make} Catalog`}
                  </h2>
                </div>
                {brandArchiveItems.length > 0 && (
                  <button
                    onClick={() => setViewMode('archive')}
                    className="text-xs font-semibold text-[#0F766E] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    See All {brandArchiveItems.length} {make} Original Archive SKUs{' '}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {exactBrandProducts.length === 0 ? (
                <div className="p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="font-display font-bold text-base text-[#141416]">
                      Custom {make} trim parts are stocked via our Original Archive &amp; F-10 Desk
                    </div>
                    <p className="text-xs text-[#6E6E73]">
                      {brandArchiveItems.length > 0
                        ? `We have ${brandArchiveItems.length} ${make} items ready in our Original Archive, plus universal DSP Audio, Bi-LEDs & 4K Dashcams below.`
                        : `Browse compatible DSP Audio, CarPlay AI Boxes, Bi-LED Optics & Detailing kits tailored for ${make} below, or request custom sourcing on WhatsApp.`}
                    </p>
                  </div>
                  {brandArchiveItems.length > 0 ? (
                    <button
                      onClick={() => setViewMode('archive')}
                      className="px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      Open {brandArchiveItems.length} {make} SKUs
                    </button>
                  ) : (
                    <a
                      href={`https://wa.me/923444555572?text=${encodeURIComponent(`Hi Sound Master F-10, I want custom upgrade options for my ${make}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 rounded-full bg-[#128C7E] text-white text-xs font-bold shrink-0 inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp {make} Desk
                    </a>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {exactBrandProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      garage={scopedGarage}
                      isCompared={compareIds.includes(p.id)}
                      onToggleCompare={onToggleCompare}
                      onSelect={onSelectProduct}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Compatible Universal Studio Audio, Optics & Care */}
            {includeUniversal && universalBrandProducts.length > 0 && (
              <div className="space-y-5 pt-8 border-t border-[#E5E5EA]">
                <div>
                  <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#0F766E] inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    ZERO-SPLICE COMPATIBLE AUDIO, OPTICS &amp; CARE
                  </span>
                  <h2 className="font-display font-bold text-xl sm:text-2xl text-[#141416] mt-0.5">
                    Plug &amp; Play Studio Upgrades For {make}
                  </h2>
                </div>
                <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {universalBrandProducts.slice(0, 12).map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      garage={scopedGarage}
                      isCompared={compareIds.includes(p.id)}
                      onToggleCompare={onToggleCompare}
                      onSelect={onSelectProduct}
                      onQuickAdd={onQuickAdd}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Original 706-Archive Directory Filtered Strictly to <Make> */
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                  ORIGINAL SOUNDMASTERISB.PK · {make.toUpperCase()} INVENTORY
                </span>
                <h2 className="font-display font-bold text-2xl text-[#141416] mt-0.5">
                  All {brandArchiveItems.length} {make} Original Products
                </h2>
              </div>
            </div>

            {brandArchiveItems.length === 0 ? (
              <div className="p-10 rounded-3xl bg-[#F5F5F7] text-center space-y-3">
                <p className="text-sm font-semibold text-[#141416]">
                  No specific {make} items matched this category filter.
                </p>
                <button
                  onClick={() => {
                    setSelectedModelId('all');
                    setActivePillar('all');
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#141416] text-white text-xs font-bold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
                {brandArchiveItems.map((item) => {
                  const waText = `Hi Sound Master F-10, please share price & F-10 install details for this ${make} item: ${item.t} (https://soundmasterisb.pk/products/${item.h})`;
                  return (
                    <div
                      key={item.h}
                      onClick={() => setPreviewArchiveItem(item)}
                      className="group bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#15803D] hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] bg-[#F8F9FA] overflow-hidden border-b border-[#F3F4F6]">
                        <StudioImage
                          src={item.i}
                          alt={item.t}
                          width={500}
                          height={375}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                        />
                        {item.pr && (
                          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#15803D] text-white text-[10px] font-bold tabular-nums">
                            {formatPKR(item.pr)}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-[10px] font-mono-tech font-bold uppercase text-[#15803D] truncate">
                            {item.s}
                          </div>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#111827] group-hover:text-[#15803D] line-clamp-2 mt-0.5">
                            {item.t}
                          </h3>
                        </div>
                        <div className="pt-2.5 border-t border-[#E5E5EA] flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <a
                            href={`https://wa.me/923444555572?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-2 px-3 rounded-full bg-[#128C7E] hover:bg-[#0e7569] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Order / Quote
                          </a>
                          <a
                            href={`https://soundmasterisb.pk/products/${item.h}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA] text-[#161618]"
                            title="View Original Product"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Section C: Vehicle-Matched Bundles + F-10 Studio Appointment Banner */}
        <div className="pt-8 border-t border-[#E5E5EA] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#15803D] inline-flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                CURATED {make.toUpperCase()} BUNDLES
              </span>
              <h2 className="font-display font-bold text-2xl text-[#141416] mt-0.5">
                Save on Complete {make} Packages
              </h2>
            </div>

            <button
              onClick={onBookStudio}
              className="px-5 py-2.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Wrench className="w-3.5 h-3.5 text-emerald-200" />
              Book {make} Bay Installation in F-10
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {brandBundles.slice(0, 4).map((bundle) => (
              <div
                key={bundle.id}
                className="p-5 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] flex flex-col sm:flex-row gap-4 items-center"
              >
                <StudioImage
                  src={bundle.image}
                  alt={bundle.name}
                  width={360}
                  height={270}
                  className="w-full sm:w-36 aspect-[4/3] rounded-2xl object-cover shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <div className="text-[10px] font-bold text-[#0F766E] uppercase">
                    {bundle.vehicleTag}
                  </div>
                  <h3 className="font-display font-bold text-base text-[#141416]">
                    {bundle.name}
                  </h3>
                  <p className="text-xs text-[#6E6E73] line-clamp-2">{bundle.tagline}</p>
                  <div className="pt-2 flex items-center justify-between">
                    <span className="font-bold text-base text-[#141416] tabular-nums">
                      {formatPKR(bundle.bundlePrice)}
                    </span>
                    <button
                      onClick={() => onAddBundle(bundle)}
                      className="px-4 py-1.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer"
                    >
                      Add Bundle
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ArchiveQuickModal
        item={previewArchiveItem}
        onClose={() => setPreviewArchiveItem(null)}
        onBookStudio={onBookStudio}
      />
    </div>
  );
};
