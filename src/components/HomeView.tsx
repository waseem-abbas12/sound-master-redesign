import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Cpu,
  MapPin,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { submitReview } from '../api/client';
import { PILLARS } from '../data/catalog';
import { VEHICLE_MAKES } from '../data/vehicles';
import {
  BundlePack,
  GarageSelection,
  PageView,
  PillarId,
  Product,
  ProductVariant,
  ReviewRecord,
  VehicleOption,
} from '../types';
import { formatPKR } from '../utils/format';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { CabinConfigurator } from './CabinConfigurator';
import { CockpitSimulator } from './CockpitSimulator';
import { ProductCard } from './ProductCard';
import {
  HotDealsSection,
  ShopByBrandSection,
  ShopByCategoryStrip,
} from './ShopByBrandAndDeals';
import { StudioImage } from './StudioImage';

interface HomeViewProps {
  garage: GarageSelection | null;
  products: Product[];
  bundles: BundlePack[];
  reviews: ReviewRecord[];
  vehicles: VehicleOption[];
  compareIds: string[];
  onToggleCompare: (product: Product) => void;
  onReviewCreated: () => void;
  onSelectGarage: (selection: GarageSelection) => void;
  onSelectMake: (make: string) => void;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
  onAddConfiguredBuild: (
    items: { product: Product; variant: ProductVariant; mode: 'cod' | 'f10-install' }[]
  ) => void;
}

const FEATURED_MARQUES = [
  { name: 'BYD', tag: 'Atto 3 · Shark 6', id: 'byd-atto3-24-27' },
  { name: 'Haval', tag: 'H6 HEV · Jolion', id: 'haval-h6-25-27' },
  { name: 'Deepal', tag: 'S07 · S05 REEV', id: 'deepal-s07-24-27' },
  { name: 'GWM Tank', tag: 'Tank 500 PHEV', id: 'gwm-tank500-25-27' },
  { name: 'Toyota', tag: 'LC200 · Fortuner · Revo', id: 'toyota-lc200-16-21' },
  { name: 'Honda', tag: 'Civic XI · RS', id: 'honda-civic-xi-22-26' },
  { name: 'Suzuki', tag: 'Cultus · Swift', id: 'suzuki-cultus-17-26' },
  { name: 'Changan', tag: 'Oshan X7 · Alsvin', id: 'changan-oshan-x7-22-26' },
];

const WORKSHOP_STEPS = [
  {
    step: '01',
    title: 'Pin-to-Pin Coupler Staging',
    desc: 'Before your car enters our F-10 bay, we pre-match the exact CAN-bus decoder and OEM harness for your trim.',
  },
  {
    step: '02',
    title: 'Trim-Safe Non-Marring Tools',
    desc: 'Soft nylon wedges and protective fender covers only—never a metal screwdriver near piano-black or leather trims.',
  },
  {
    step: '03',
    title: '48-Band DSP & Camera Check',
    desc: 'Steering buttons, climate UI, LaneWatch, and 360° cameras are tested live alongside audio frequency calibration.',
  },
  {
    step: '04',
    title: 'Spec-Truth Invoice Handover',
    desc: 'Leave with real chipset/RAM specs and a 1-year studio warranty—100% reversible back to factory stock anytime.',
  },
];

function getStudioStatusPKT(): { open: boolean; label: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    }).formatToParts(new Date());
    const day = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 12);
    const min = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const mins = hour * 60 + min;

    if (day === 'Sun') {
      return { open: false, label: 'F-10 Studio Opens Mon 10:30 AM PKT · Online COD 24/7' };
    }
    const openMins = day === 'Fri' ? 14 * 60 : 10 * 60 + 30;
    const closeMins = day === 'Fri' ? 21 * 60 : 20 * 60 + 30;
    if (mins >= openMins && mins <= closeMins) {
      return { open: true, label: 'F-10 STUDIO OPEN NOW · NATIONWIDE VERIFIED COD' };
    }
    return { open: false, label: 'F-10 STUDIO OPENS 10:30 AM PKT · CONCIERGE ONLINE' };
  } catch {
    return { open: true, label: 'F-10 STUDIO ISLAMABAD · NATIONWIDE VERIFIED COD' };
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  garage,
  products,
  bundles,
  reviews,
  vehicles,
  compareIds,
  onToggleCompare,
  onReviewCreated,
  onSelectGarage,
  onSelectMake,
  onNavigate,
  onOpenGarage,
  onSelectProduct,
  onQuickAdd,
  onAddBundle,
  onAddConfiguredBuild,
}) => {
  const studioStatus = getStudioStatusPKT();
  const [heroMake, setHeroMake] = useState('Haval');
  const [heroVehicleId, setHeroVehicleId] = useState('haval-h6-25-27');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revName, setRevName] = useState('');
  const [revCity, setRevCity] = useState('Islamabad');
  const [revCar, setRevCar] = useState('');
  const [revService, setRevService] = useState('');
  const [revQuote, setRevQuote] = useState('');
  const [revSaving, setRevSaving] = useState(false);

  const modelsForHeroMake = useMemo(
    () => vehicles.filter((v) => v.make === heroMake),
    [heroMake, vehicles]
  );

  const featuredProducts = useMemo(() => {
    if (garage) {
      const matched = products.filter(
        (p) =>
          p.compatibleVehicles !== 'universal' &&
          p.compatibleVehicles.includes(garage.vehicleId)
      );
      const rest = products.filter((p) => !matched.includes(p));
      return [...matched, ...rest].slice(0, 8);
    }
    return products.filter((p) => p.isFeatured).slice(0, 8);
  }, [garage, products]);

  const handleHeroMakeChange = (make: string) => {
    setHeroMake(make);
    const first = vehicles.find((v) => v.make === make);
    if (first) setHeroVehicleId(first.id);
  };

  const handleHeroLockVehicle = () => {
    const v = vehicles.find((veh) => veh.id === heroVehicleId);
    if (!v) return;
    onSelectGarage({
      vehicleId: v.id,
      make: v.make,
      model: v.model,
      generation: v.generation,
      trim: v.trims[0],
    });
    onNavigate('shop', 'all');
  };

  const handleMarqueClick = (vehicleId: string) => {
    const v = vehicles.find((veh) => veh.id === vehicleId);
    if (!v) return;
    onSelectGarage({
      vehicleId: v.id,
      make: v.make,
      model: v.model,
      generation: v.generation,
      trim: v.trims[0],
    });
    onNavigate('shop', 'all');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (revSaving) return;
    setRevSaving(true);
    try {
      await submitReview({
        name: revName,
        city: revCity,
        car: revCar,
        service: revService,
        rating: 5,
        quote: revQuote,
      });
      setShowReviewForm(false);
      setRevName('');
      setRevCar('');
      setRevService('');
      setRevQuote('');
      onReviewCreated();
    } finally {
      setRevSaving(false);
    }
  };

  return (
    <div className="bg-white">
      {/* 1. PORSCHE / APPLE ATELIER HERO — Full-Bleed Photography + Horizontal Obsidian Dock */}
      <section className="relative bg-[#07080A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <StudioImage
            src="/images/hero-cabin.webp"
            alt="Luxury SUV Smart Cabin Upgrade by Sound Master Islamabad"
            eager
            width={1440}
            height={810}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#07080A]/90 via-[#07080A]/45 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-transparent to-[#07080A]/30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 lg:pt-28 pb-12 sm:pb-16 space-y-12 lg:space-y-16">
          {/* Editorial Headline Block (Zero Bulky White Box Obscuring Cockpit!) */}
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#C99A1C]/40 font-mono-tech text-[11px] text-[#E8C868]">
              <span
                className={`w-2 h-2 rounded-full ${
                  studioStatus.open ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {studioStatus.label}
            </div>

            <h1 className="font-display font-bold text-4xl sm:text-6xl lg:text-[64px] tracking-[-0.035em] leading-[1.03]">
              Precision Upgrades. <br />
              <span className="text-[#E8C868]">Zero Compromise.</span>
            </h1>

            <p className="text-sm sm:text-lg text-white/85 max-w-xl leading-relaxed">
              2K QLED Android systems, Snapdragon CarPlay AI boxes, and laser-scanned TPE armor engineered for Pakistan&apos;s NEVs, SUVs, and sedans—installed without cutting a single factory wire.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => onNavigate('shop', 'all')}
                className="px-7 py-3.5 rounded-full bg-[#C99A1C] hover:bg-[#d8a724] text-[#07080A] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
              >
                Explore Studio Catalog
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('studio')}
                className="px-7 py-3.5 rounded-full bg-black/50 hover:bg-black/75 border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 backdrop-blur-md transition-colors cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#E8C868]" />
                Book F-10 Bay
              </button>
            </div>
          </div>

          {/* Sleek Horizontal Frosted Obsidian Vehicle Fitment Dock */}
          <div className="p-3 sm:p-4 rounded-2xl sm:rounded-full bg-black/65 backdrop-blur-xl border border-white/15 shadow-2xl grid grid-cols-1 sm:grid-cols-12 gap-2.5 sm:gap-3 items-center">
            <div className="sm:col-span-3 px-2 flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#C99A1C]/15 border border-[#C99A1C]/40 flex items-center justify-center shrink-0">
                <Car className="w-4 h-4 text-[#E8C868]" />
              </div>
              <div className="leading-tight">
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#E8C868]">
                  My Garage
                </div>
                <div className="text-xs font-semibold text-white">Filter Exact Fitment</div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <select
                aria-label="Vehicle Make"
                value={heroMake}
                onChange={(e) => handleHeroMakeChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl sm:rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-[#E8C868]"
              >
                {VEHICLE_MAKES.map((m) => (
                  <option key={m} value={m} className="text-[#141416]">
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <select
                aria-label="Vehicle Model and Generation"
                value={heroVehicleId}
                onChange={(e) => setHeroVehicleId(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl sm:rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-[#E8C868]"
              >
                {modelsForHeroMake.map((v) => (
                  <option key={v.id} value={v.id} className="text-[#141416]">
                    {v.model} — {v.generation}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                onClick={handleHeroLockVehicle}
                className="w-full py-2.5 px-4 rounded-xl sm:rounded-full bg-white hover:bg-[#E8C868] text-[#07080A] font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Show Fit →
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Vehicle Marque Strip */}
        <div className="relative border-t border-white/10 bg-black/55 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-white/50 shrink-0">
              Studios:
            </span>
            {FEATURED_MARQUES.map((m) => (
              <button
                key={m.name}
                onClick={() => handleMarqueClick(m.id)}
                className="px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-[#C99A1C] hover:text-[#07080A] border border-white/10 text-xs font-semibold text-white/90 transition-all cursor-pointer shrink-0 inline-flex items-center gap-2"
              >
                <span>{m.name}</span>
                <span className="text-[10px] opacity-60 hidden sm:inline">{m.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2. THE 4 NON-NEGOTIABLE TRUST PILLARS */}
      <section className="border-b border-[#E5E5EA] bg-[#F5F5F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              color: 'text-[#0F766E]',
              title: 'Factory-Coupler Guarantee',
              desc: 'Pin-to-pin OEM harnesses. Zero wire cutting—3S & EV warranties stay intact.',
            },
            {
              icon: Cpu,
              color: 'text-[#8F6A05]',
              title: 'Spec-Truth Standard',
              desc: 'Verified LPDDR4 RAM, QLED panels & real chipsets stated clearly on your invoice.',
            },
            {
              icon: Package,
              color: 'text-[#141416]',
              title: 'Pre-Dispatch Bench Video',
              desc: 'High-ticket electronics receive a 15s WhatsApp test video before courier pickup.',
            },
            {
              icon: Sparkles,
              color: 'text-[#8F6A05]',
              title: '7-Day Fitment Guarantee',
              desc: '60-second WhatsApp car trim check + free swap if our fitment guide misses.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E5E5EA] flex items-center justify-center shrink-0">
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-xs sm:text-sm text-[#141416]">
                    {item.title}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#6E6E73] mt-0.5 leading-snug">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2B. SHOP BY BRAND (All 16+ Sound Master Brands Grid) */}
      <ShopByBrandSection onSelectMake={onSelectMake} />

      {/* 2C. HOT DEALS (Genuine Studio Offers + Real Stock + PKT Cutoff) */}
      <HotDealsSection
        products={products}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onViewAllDeals={() => onNavigate('shop', 'all')}
      />

      {/* 2D. SHOP BY CATEGORY (8 Visual Tiles) */}
      <ShopByCategoryStrip onSelectPillar={(pillar) => onNavigate('shop', pillar)} />

      {/* 3. ASYMMETRIC APPLE KEYNOTE BENTO — THREE WORLDS OF PRECISION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
              Curated Architecture
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#141416] tracking-tight mt-1">
              Three Worlds of Precision Upgrade
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop', 'all')}
            className="text-xs sm:text-sm font-semibold text-[#141416] hover:text-[#8F6A05] inline-flex items-center gap-1 cursor-pointer"
          >
            Explore All 5 Pillars <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Bento Tile (7 Cols) */}
          <div
            onClick={() => onNavigate('shop', 'audio-tech')}
            className="lg:col-span-7 group relative rounded-3xl overflow-hidden bg-[#111317] border border-[#E5E5EA] min-h-[360px] sm:min-h-[440px] cursor-pointer flex flex-col justify-end"
          >
            <StudioImage
              src="/images/product-panel-kit.webp"
              alt="Smart Cabin & Infotainment Systems"
              width={900}
              height={675}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080A]/90 via-[#07080A]/30 to-transparent" />
            <div className="relative p-6 sm:p-8 text-white space-y-2.5">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#C99A1C] text-[#07080A] text-[10px] font-bold">
                  Zero-Splice OEM Harness
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md font-mono-tech text-[10px] font-medium">
                  8-Core QLED · CarPlay AI Boxes
                </span>
              </div>
              <h3 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                Smart Cabin &amp; Infotainment
              </h3>
              <p className="text-xs sm:text-sm text-white/80 max-w-md">
                Flush floating Android panels, Snapdragon Wireless CarPlay AI boxes, and 4K supercapacitor dashcams built for modern Pakistani dashboards.
              </p>
            </div>
          </div>

          {/* Right Stacked Bento Tiles (5 Cols) */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-5">
            <div
              onClick={() => onNavigate('shop', 'interior-protection')}
              className="group relative rounded-3xl overflow-hidden bg-[#F5F5F7] border border-[#E5E5EA] min-h-[210px] cursor-pointer flex flex-col justify-end"
            >
              <StudioImage
                src="/images/product-tpe-mats.webp"
                alt="Precision Fit & Cabin Armor"
                width={700}
                height={525}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080A]/88 via-[#07080A]/25 to-transparent" />
              <div className="relative p-6 text-white space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md font-mono-tech text-[10px] font-semibold">
                  Odorless in 45°C Heat
                </span>
                <h3 className="font-display font-bold text-xl">
                  Precision Fit &amp; Cabin Armor
                </h3>
                <p className="text-xs text-white/80">
                  Laser-scanned 3D TPE floor mats, 9D stitched liners &amp; trunk cargo trays.
                </p>
              </div>
            </div>

            <div
              onClick={() => onNavigate('shop', 'exterior-4x4')}
              className="group relative rounded-3xl overflow-hidden bg-[#111317] border border-[#E5E5EA] min-h-[210px] cursor-pointer flex flex-col justify-end"
            >
              <StudioImage
                src="/images/product-roller-shutter.webp"
                alt="Optics, 4x4 & Overland Studio"
                width={700}
                height={525}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080A]/90 via-[#07080A]/30 to-transparent" />
              <div className="relative p-6 text-white space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#C99A1C]/90 text-[#07080A] font-mono-tech text-[10px] font-bold">
                  Shark 6 · JAC T9 · Revo · LC200
                </span>
                <h3 className="font-display font-bold text-xl">
                  4x4 Overland &amp; Laser Optics
                </h3>
                <p className="text-xs text-white/80">
                  No-drill aluminum roller shutters, Bi-LED projectors &amp; Legender conversions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE BEFORE / AFTER ENGINEERING SLIDER */}
      <BeforeAfterSlider onExplore={() => onNavigate('shop', 'audio-tech')} />

      {/* 4B. INTERACTIVE 12.3" QLED COCKPIT & SOUNDSTAGE SIMULATOR */}
      <CockpitSimulator onShopTech={() => onNavigate('shop', 'audio-tech')} />

      {/* 5. PORSCHE-STYLE INTERACTIVE CABIN & SOUNDSTAGE CONFIGURATOR */}
      <CabinConfigurator
        onAddConfigured={onAddConfiguredBuild}
        onBookStudio={() => onNavigate('studio')}
      />

      {/* 6. FEATURED PRECISION UPGRADES (Unique Image Per Card, Zero Badge Overlap) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#0F766E]">
              {garage
                ? `Curated for ${garage.make} ${garage.model}`
                : 'Studio Flagship Selection'}
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141416] tracking-tight mt-1">
              {garage ? 'Verified Upgrades Ready to Fit' : 'Most Requested in Islamabad & Nationwide'}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {PILLARS.slice(0, 4).map((pil) => (
              <button
                key={pil.id}
                onClick={() => onNavigate('shop', pil.id)}
                className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#141416] hover:text-white text-xs font-medium text-[#141416] transition-colors whitespace-nowrap cursor-pointer"
              >
                {pil.shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              garage={garage}
              isCompared={compareIds.includes(product.id)}
              onToggleCompare={onToggleCompare}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 7. DAY-ONE DELIVERY BUNDLES */}
      <section className="bg-[#F5F5F7] border-y border-[#E5E5EA] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
              Day-One Delivery Packs
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141416] tracking-tight mt-1">
              Complete Vehicle Bundles. Transparent Pack Savings.
            </h2>
            <p className="text-sm text-[#6E6E73] mt-2">
              Just took delivery of a BYD, Haval, Deepal, Civic, or 4x4 pickup? Skip piecemeal shopping with studio-matched packs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {bundles.map((bundle) => {
              const savings = bundle.individualPrice - bundle.bundlePrice;
              return (
                <div
                  key={bundle.id}
                  className="bg-white rounded-3xl border border-[#E5E5EA] overflow-hidden flex flex-col sm:flex-row hover:shadow-lg transition-shadow"
                >
                  <div className="sm:w-52 aspect-[4/3] sm:aspect-auto bg-[#F5F5F7] overflow-hidden shrink-0">
                    <StudioImage
                      src={bundle.image}
                      alt={bundle.name}
                      width={500}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[10px] font-bold">
                          {bundle.vehicleTag}
                        </span>
                        <span className="text-[11px] font-bold text-[#D92D20] tabular-nums">
                          Save {formatPKR(savings)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#141416]">
                        {bundle.name}
                      </h3>
                      <p className="text-xs text-[#6E6E73]">{bundle.tagline}</p>
                      <ul className="space-y-1 pt-1">
                        {bundle.includedItems.map((item) => (
                          <li key={item} className="flex items-center gap-1.5 text-xs text-[#141416]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#E5E5EA] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-[#141416] tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.bundlePrice)}
                        </div>
                        <div className="text-[11px] text-[#6E6E73] line-through tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.individualPrice)} separately
                        </div>
                      </div>
                      <button
                        onClick={() => onAddBundle(bundle)}
                        className="px-4 py-2.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Add Pack
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. F-10 INSTALLATION ATELIER + 4-STEP PRECISION PROTOCOL */}
      <section className="bg-[#07080A] bg-studio-grid text-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
              <StudioImage
                src="/images/studio-f10-bay.webp"
                alt="Sound Master F-10 Markaz Studio"
                width={900}
                height={600}
                className="w-full h-72 sm:h-96 object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#E8C868]">
                <MapPin className="w-3.5 h-3.5" />
                2H Capital Business Center · F-10 Markaz, Islamabad
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
                The Anti-Roadside Installation Studio.
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                In Twin Cities? Don&apos;t risk your Rs. 15M dashboard with pry-bar guesswork. Reserve a private bay at Sound Master F-10—our uniformed technicians pre-stage your OEM couplers, torque-check fittings, and test every steering &amp; 360° camera feature before handover.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => onNavigate('studio')}
                  className="px-6 py-3.5 rounded-full bg-[#C99A1C] hover:bg-[#d8a724] text-[#07080A] font-display font-bold text-sm cursor-pointer"
                >
                  Reserve Today&apos;s Bay Slot
                </button>
                <button
                  onClick={() => onNavigate('about')}
                  className="px-6 py-3.5 rounded-full border border-white/25 hover:bg-white/10 text-white text-sm font-semibold cursor-pointer"
                >
                  Our Zero-Splice Standard
                </button>
              </div>
            </div>
          </div>

          {/* 4-Step Studio Protocol */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/10">
            {WORKSHOP_STEPS.map((s) => (
              <div
                key={s.step}
                className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2"
              >
                <div className="font-mono-tech text-xs font-bold text-[#E8C868]">
                  STEP {s.step}
                </div>
                <h3 className="font-display font-bold text-sm text-white">{s.title}</h3>
                <p className="text-xs text-white/65 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. VERIFIED CUSTOMER BUILDS & REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
              Verified Drivers Across Pakistan
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141416] tracking-tight mt-1">
              Real Builds. Zero Fake Urgency.
            </h2>
          </div>
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <button
              onClick={() => setShowReviewForm((v) => !v)}
              className="px-4 py-2 rounded-full bg-[#141416] text-white text-xs font-semibold cursor-pointer"
            >
              {showReviewForm ? 'Close Form' : '+ Leave Review'}
            </button>
            <button
              onClick={onOpenGarage}
              className="text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              Match Builds →
            </button>
          </div>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="mb-8 p-6 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              required
              placeholder="Your Name"
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="City (e.g. Islamabad / Lahore)"
              value={revCity}
              onChange={(e) => setRevCity(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="Vehicle (e.g. 2025 Haval H6 HEV)"
              value={revCar}
              onChange={(e) => setRevCar(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="Upgrade Installed (e.g. CarPlay AI Box + TPE Mats)"
              value={revService}
              onChange={(e) => setRevService(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Share your honest experience with fitment, install quality, or delivery..."
              value={revQuote}
              onChange={(e) => setRevQuote(e.target.value)}
              className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={revSaving}
              className="sm:col-span-2 py-3 rounded-full bg-[#0F766E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {revSaving ? 'Publishing to Database...' : 'Publish Verified Review'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((t) => (
            <div
              key={t.name}
              className="p-6 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-[#C99A1C]">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-[#E5E5EA] text-[#0F766E]">
                    {t.verified}
                  </span>
                </div>
                <p className="text-sm text-[#141416] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-[#E5E5EA] text-xs">
                <div className="font-bold text-[#141416]">
                  {t.name} · <span className="font-normal text-[#6E6E73]">{t.city}</span>
                </div>
                <div className="text-[#8F6A05] font-medium mt-0.5">
                  {t.car} — {t.service}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
