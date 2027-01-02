import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  Cpu,
  MapPin,
  Package,
  ShieldCheck,
  Sliders,
  Star,
  Wrench,
} from 'lucide-react';
import { submitReview } from '../api/client';
import { BUNDLE_PACKS } from '../data/catalog';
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
import { CategoryMegaMenu } from './CategoryMegaMenu';
import { CockpitSimulator } from './CockpitSimulator';
import { HeroBackgroundMedia, HeroMode, HeroModeControls } from './HeroMediaStage';
import { InteractiveBuildShowcase } from './InteractiveBuildShowcase';
import {
  BestSellersShowcase,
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
  onSelectCategorySearch?: (pillar: PillarId, subQuery?: string) => void;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
  onAddConfiguredBuild: (
    items: { product: Product; variant: ProductVariant; mode: 'cod' | 'f10-install' }[]
  ) => void;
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
  onSelectCategorySearch,
  onNavigate,
  onOpenGarage,
  onSelectProduct,
  onQuickAdd,
  onAddBundle,
  onAddConfiguredBuild,
}) => {
  const [heroMode, setHeroMode] = useState<HeroMode>('photo');
  const [ambientColor, setAmbientColor] = useState<'gold' | 'cyan' | 'emerald'>('emerald');
  const [audioWaveOn, setAudioWaveOn] = useState(true);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);

  // 3-Step "Shop by Car" Make -> Model -> Variant State
  const [heroMake, setHeroMake] = useState('Haval');
  const [heroVehicleId, setHeroVehicleId] = useState('haval-h6-25-27');
  const [heroVariant, setHeroVariant] = useState('HEV Facelift');

  const [labTab, setLabTab] = useState<'cockpit' | 'optics' | 'configurator'>('configurator');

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

  const activeHeroVehicle = useMemo(
    () => vehicles.find((v) => v.id === heroVehicleId) || modelsForHeroMake[0],
    [heroVehicleId, vehicles, modelsForHeroMake]
  );

  const handleHeroMakeChange = (make: string) => {
    setHeroMake(make);
    const first = vehicles.find((v) => v.make === make);
    if (first) {
      setHeroVehicleId(first.id);
      setHeroVariant(first.trims[0] || 'Standard');
    }
  };

  const handleHeroModelChange = (vehId: string) => {
    setHeroVehicleId(vehId);
    const found = vehicles.find((v) => v.id === vehId);
    if (found) setHeroVariant(found.trims[0] || 'Standard');
  };

  const handleHeroLockVehicle = () => {
    const v = activeHeroVehicle;
    if (!v) return;
    onSelectGarage({
      vehicleId: v.id,
      make: v.make,
      model: v.model,
      generation: v.generation,
      trim: heroVariant || v.trims[0],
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

  const activeBundles = bundles.length > 0 ? bundles : BUNDLE_PACKS;

  return (
    <div className="bg-white">
      {/* 1. CLEAN LIGHT STOREFRONT HERO + LEFT CATEGORY MEGA-MENU (AsadAutos.pk Layout) */}
      <section className="bg-[#F5F7FA] border-b border-[#E5E7EB] py-5 lg:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
          {/* Left Column: Complete 6-Department Category Mega-Menu */}
          <div className="lg:col-span-3">
            <CategoryMegaMenu
              activePillar="all"
              onSelectCategory={(pillar, subQuery) => {
                if (onSelectCategorySearch) {
                  onSelectCategorySearch(pillar, subQuery);
                } else {
                  onNavigate('shop', pillar);
                }
              }}
            />
          </div>

          {/* Right Column: Bright Hero Showcase + 3-Step "Shop by Car" Fitment Selector */}
          <div className="lg:col-span-9 flex flex-col justify-between space-y-5">
            {/* Showcase Card */}
            <div className="relative rounded-3xl overflow-hidden border border-[#E5E7EB] bg-white shadow-md min-h-[340px] sm:min-h-[390px] flex-1 flex flex-col justify-between">
              <div className="absolute inset-0">
                <HeroBackgroundMedia
                  mode={heroMode}
                  ambientColor={ambientColor}
                  audioWaveOn={audioWaveOn}
                  reelPlaying={reelPlaying}
                  sceneIdx={sceneIdx}
                />
                <div
                  className={`absolute inset-0 pointer-events-none ${
                    heroMode === '3d'
                      ? 'bg-gradient-to-r from-[#111827]/90 via-[#111827]/50 to-transparent'
                      : 'bg-gradient-to-r from-[#111827]/92 via-[#111827]/70 to-[#111827]/25'
                  }`}
                />
              </div>

              <div className="relative p-6 sm:p-8 lg:p-10 flex-1 flex flex-col justify-between gap-6 text-white">
                <div className="max-w-xl space-y-3.5">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#15803D] text-white font-mono-tech text-[10px] sm:text-[11px] font-bold shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    F-10 MARKAZ ISLAMABAD · OFFICIAL ONLINE STORE
                  </div>

                  <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[44px] tracking-tight leading-[1.08]">
                    Genuine Car Accessories, Audio &amp; Precision Floor Mats.
                  </h1>

                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                    Shop 5D/7D/9D/TPE Floor Mats, Android QLED Panels, CarPlay AI Boxes, Bi-LED Projectors, Body Kits &amp; Detailing for GWM Haval, Chery, Toyota, Honda, Suzuki, BYD, Kia &amp; Hyundai.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      onClick={() => onNavigate('shop', 'all')}
                      className="px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-md"
                    >
                      Explore Full Store ({products.length})
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onNavigate('studio')}
                      className="px-5 py-3 rounded-xl bg-white hover:bg-[#F5F7FA] text-[#111827] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
                    >
                      <Wrench className="w-4 h-4 text-[#15803D]" />
                      Book F-10 Studio Install
                    </button>
                  </div>
                </div>

                <HeroModeControls
                  mode={heroMode}
                  onChangeMode={setHeroMode}
                  ambientColor={ambientColor}
                  onChangeAmbient={setAmbientColor}
                  audioWaveOn={audioWaveOn}
                  onToggleAudioWave={() => setAudioWaveOn((v) => !v)}
                  reelPlaying={reelPlaying}
                  onToggleReel={() => setReelPlaying((v) => !v)}
                  sceneIdx={sceneIdx}
                  onSelectScene={setSceneIdx}
                />
              </div>
            </div>

            {/* Prominent "Shop by Car" Make -> Model -> Variant Widget */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0">
                    <Car className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-[#111827]">
                      Shop by Car — Exact Make · Model · Variant Selector
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      Supports GWM (Haval H6, Jolion, Tank 500, Ora 03), Chery, Toyota, Honda, Suzuki, Kia, Hyundai, BYD &amp; Peugeot
                    </div>
                  </div>
                </div>
                {garage && (
                  <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                    Locked: {garage.make} {garage.model}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
                <div className="lg:col-span-3 min-w-0">
                  <select
                    aria-label="Vehicle Make"
                    value={heroMake}
                    onChange={(e) => handleHeroMakeChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#15803D]"
                  >
                    {VEHICLE_MAKES.map((m) => (
                      <option key={m} value={m}>
                        1. Make: {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-4 min-w-0">
                  <select
                    aria-label="Vehicle Model and Generation"
                    value={heroVehicleId}
                    onChange={(e) => handleHeroModelChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#15803D]"
                  >
                    {modelsForHeroMake.map((v) => (
                      <option key={v.id} value={v.id}>
                        2. {v.model} ({v.generation})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-3 min-w-0">
                  <select
                    aria-label="Vehicle Variant"
                    value={heroVariant}
                    onChange={(e) => setHeroVariant(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#15803D]"
                  >
                    {(activeHeroVehicle?.trims || ['Standard Variant']).map((tr) => (
                      <option key={tr} value={tr}>
                        3. {tr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <button
                    onClick={handleHeroLockVehicle}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    Find Parts →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. STORE POLICIES & SHIPPING RULES BAR */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              icon: ShieldCheck,
              color: 'text-[#15803D]',
              title: 'Advance Policy (> Rs. 5,000)',
              desc: 'COD under Rs. 5,000 · Initial advance required above Rs. 5,000.',
            },
            {
              icon: Package,
              color: 'text-amber-700',
              title: 'Weight & Parcel Shipping',
              desc: 'Standard Rs. 250–350 · Bulky Floor Mats Rs. 650–850 nationwide.',
            },
            {
              icon: Cpu,
              color: 'text-[#15803D]',
              title: 'Zero-Splice OEM Fitting',
              desc: 'Pin-to-pin couplers keep 3S & EV dealership warranties valid.',
            },
            {
              icon: CheckCircle2,
              color: 'text-[#15803D]',
              title: '7-Day Fitment Guarantee',
              desc: 'WhatsApp car verification + free swap if our fitment guide misses.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB]"
              >
                <Icon className={`w-4 h-4 ${item.color} shrink-0 mt-0.5`} />
                <div>
                  <div className="font-display font-bold text-xs text-[#111827]">{item.title}</div>
                  <div className="text-[11px] text-[#6B7280] leading-snug">{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY VISUAL STRIP */}
      <ShopByCategoryStrip
        onSelectPillar={(pillar) => onNavigate('shop', pillar)}
        onExploreAll={() => onNavigate('shop', 'all')}
      />

      {/* 4. SHOP BY CAR BRAND (20 Automakers) */}
      <ShopByBrandSection onSelectMake={onSelectMake} />

      {/* 5. FLASH DEALS & SALE LINEUP */}
      <HotDealsSection
        products={products}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onViewAllDeals={() => onNavigate('shop', 'all')}
      />

      {/* 6. BEST SELLERS & FLAGSHIP LINEUP */}
      <BestSellersShowcase
        products={products}
        garage={garage}
        compareIds={compareIds}
        onToggleCompare={onToggleCompare}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onViewAll={(pillar) => onNavigate('shop', pillar)}
      />

      {/* 7. INTERACTIVE VEHICLE BUILD HOTSPOTS */}
      <InteractiveBuildShowcase
        products={products}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onBookStudio={() => onNavigate('studio')}
      />

      {/* 8. UNIFIED STUDIO LAB IN CLEAN LIGHT SHELL */}
      <section className="bg-[#F5F7FA] border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] inline-flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              INTERACTIVE BUILDER &amp; SIMULATOR
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              Configure Your Upgrade Package
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB] self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'configurator', label: 'Vehicle Build Configurator' },
              { id: 'cockpit', label: '12.3" QLED Demo' },
              { id: 'optics', label: 'Before / After Slider' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setLabTab(t.id as typeof labTab)}
                className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all ${
                  labTab === t.id
                    ? 'bg-[#15803D] text-white'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {labTab === 'configurator' && (
          <CabinConfigurator
            hideHeader
            onAddConfigured={onAddConfiguredBuild}
            onBookStudio={() => onNavigate('studio')}
          />
        )}
        {labTab === 'cockpit' && (
          <CockpitSimulator onShopTech={() => onNavigate('shop', 'audio-tech')} />
        )}
        {labTab === 'optics' && (
          <BeforeAfterSlider onExplore={() => onNavigate('shop', 'audio-tech')} />
        )}
      </section>

      {/* 9. COMPLETE PACKAGES & F-10 ISLAMABAD BAY */}
      <section className="bg-white border-b border-[#E5E7EB] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                VALUE BUNDLES
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
                Complete Delivery &amp; Audio Bundles
              </h2>
            </div>
            <button
              onClick={() => onNavigate('studio')}
              className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <MapPin className="w-3.5 h-3.5" />
              Visit F-10 Markaz Studio
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeBundles.map((bundle) => {
              const savings = bundle.individualPrice - bundle.bundlePrice;
              return (
                <div
                  key={bundle.id}
                  className="bg-[#F8F9FA] rounded-2xl border border-[#E5E7EB] overflow-hidden flex flex-col sm:flex-row hover:border-[#15803D] hover:shadow-md transition-all"
                >
                  <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-white overflow-hidden shrink-0">
                    <StudioImage
                      src={bundle.image}
                      alt={bundle.name}
                      width={500}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[10px] font-bold">
                          {bundle.vehicleTag}
                        </span>
                        <span className="text-[11px] font-bold text-[#DC2626] tabular-nums">
                          Save {formatPKR(savings)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#111827]">
                        {bundle.name}
                      </h3>
                      <p className="text-xs text-[#6B7280] line-clamp-2">{bundle.tagline}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-base font-bold text-[#111827] tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.bundlePrice)}
                        </div>
                        <div className="text-[11px] text-[#9CA3AF] line-through tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.individualPrice)}
                        </div>
                      </div>
                      <button
                        onClick={() => onAddBundle(bundle)}
                        className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                      >
                        Add Pack
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Light F-10 Bay Installation Card */}
            <div className="bg-[#F0FDF4] rounded-2xl border border-[#15803D]/35 overflow-hidden flex flex-col sm:flex-row shadow-sm">
              <div className="sm:w-44 aspect-[4/3] sm:aspect-auto bg-white overflow-hidden shrink-0">
                <StudioImage
                  src="/images/studio-f10-bay.webp"
                  alt="Sound Master F-10 Markaz Islamabad Studio Bay"
                  width={500}
                  height={400}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#15803D] text-white font-mono-tech text-[10px] font-bold">
                    SHOP 11-A · CAPITAL BUSINESS CENTER
                  </span>
                  <h3 className="font-display font-bold text-base text-[#111827]">
                    Book Private F-10 Installation Bay
                  </h3>
                  <p className="text-xs text-[#374151] line-clamp-2">
                    Pick up heavy mats or install QLEDs, DSP speakers &amp; dashcams with pin-to-pin couplers in central Islamabad.
                  </p>
                </div>
                <div className="pt-3 border-t border-[#15803D]/20 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono-tech font-semibold text-[#166534]">
                    Mon–Sat · 10:30 AM – 8:30 PM
                  </span>
                  <button
                    onClick={() => onNavigate('studio')}
                    className="px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#15803D] text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Reserve Slot →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. VERIFIED DRIVER REVIEWS + ORIGINAL STOREFRONT GALLERY */}
      <section className="bg-[#F8F9FA] max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
              VERIFIED PAKISTAN CUSTOMERS
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              Trusted Across Islamabad, Lahore &amp; Karachi
            </h2>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <button
              onClick={() => setShowReviewForm((v) => !v)}
              className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer"
            >
              {showReviewForm ? 'Close Form' : '+ Leave Review'}
            </button>
            <button
              onClick={onOpenGarage}
              className="text-xs font-bold text-[#15803D] hover:underline cursor-pointer"
            >
              Select Your Car →
            </button>
          </div>
        </div>

        {showReviewForm && (
          <form
            onSubmit={handleSubmitReview}
            className="mb-8 p-6 rounded-2xl bg-white border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <input
              required
              placeholder="Your Name"
              value={revName}
              onChange={(e) => setRevName(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="City (e.g. Islamabad / Lahore)"
              value={revCity}
              onChange={(e) => setRevCity(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="Vehicle (e.g. 2025 Haval H6 HEV)"
              value={revCar}
              onChange={(e) => setRevCar(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs sm:text-sm"
            />
            <input
              required
              placeholder="Upgrade Installed (e.g. 9D Mats + CarPlay Box)"
              value={revService}
              onChange={(e) => setRevService(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs sm:text-sm"
            />
            <textarea
              required
              rows={2}
              placeholder="Share your honest experience..."
              value={revQuote}
              onChange={(e) => setRevQuote(e.target.value)}
              className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={revSaving}
              className="sm:col-span-2 py-3 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              {revSaving ? 'Submitting Review...' : 'Submit Customer Review'}
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {reviews.slice(0, 3).map((t) => (
            <div
              key={t.name}
              className="p-5 rounded-2xl bg-white border border-[#E5E7EB] flex flex-col justify-between space-y-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534]">
                    {t.verified}
                  </span>
                </div>
                <p className="text-sm text-[#111827] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-3 border-t border-[#F3F4F6] text-xs">
                <div className="font-bold text-[#111827]">
                  {t.name} · <span className="font-normal text-[#6B7280]">{t.city}</span>
                </div>
                <div className="text-[#15803D] font-semibold mt-0.5">
                  {t.car} — {t.service}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Original F-10 Gallery Strip */}
        <div className="mt-12 pt-8 border-t border-[#E5E7EB] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                ORIGINAL SOUNDMASTERISB.PK ARCHIVE
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#111827] mt-0.5">
                F-10 Islamabad Builds &amp; 706-SKU Complete Inventory
              </h3>
            </div>
            <button
              onClick={() => onNavigate('shop', 'all')}
              className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Browse All 706 Original SKUs
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                src: 'https://soundmasterisb.pk/cdn/shop/files/FB_IMG_1606068427559.jpg?v=1772117051&width=800',
                label: 'Drive Your Way · Bi-LED Optics',
              },
              {
                src: 'https://soundmasterisb.pk/cdn/shop/files/FB_IMG_1597695316143.jpg?v=1772117069&width=800',
                label: 'Sound Master Studio Showcase',
              },
              {
                src: 'https://soundmasterisb.pk/cdn/shop/files/FB_IMG_1606068459493.jpg?v=1772117085&width=800',
                label: 'F-10 Islamabad Custom Build',
              },
              {
                src: 'https://soundmasterisb.pk/cdn/shop/files/1000514534-9.jpg?v=1773465271&width=800',
                label: 'Floor Armor & Accessories',
              },
            ].map((item) => (
              <div
                key={item.src}
                onClick={() => onNavigate('shop', 'all')}
                className="group rounded-2xl overflow-hidden bg-white border border-[#E5E7EB] hover:border-[#15803D] cursor-pointer shadow-xs flex flex-col"
              >
                <div className="aspect-square overflow-hidden bg-[#F8F9FA]">
                  <StudioImage
                    src={item.src}
                    alt={item.label}
                    width={600}
                    height={600}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                  />
                </div>
                <div className="px-3 py-2.5 bg-white border-t border-[#F3F4F6] text-[11px] font-semibold text-[#111827] group-hover:text-[#15803D] truncate">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
