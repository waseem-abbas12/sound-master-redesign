import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Car,
  Cpu,
  MapPin,
  Package,
  ShieldCheck,
  Sliders,
  Sparkles,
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
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
  onAddConfiguredBuild: (
    items: { product: Product; variant: ProductVariant; mode: 'cod' | 'f10-install' }[]
  ) => void;
}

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
  const [heroMode, setHeroMode] = useState<HeroMode>('photo');
  const [ambientColor, setAmbientColor] = useState<'gold' | 'cyan' | 'emerald'>('gold');
  const [audioWaveOn, setAudioWaveOn] = useState(true);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);

  const [heroMake, setHeroMake] = useState('Haval');
  const [heroVehicleId, setHeroVehicleId] = useState('haval-h6-25-27');

  // Unified Studio Lab Tab (Eliminates 3 Giant Stacked Interactive Slabs!)
  const [labTab, setLabTab] = useState<'cockpit' | 'optics' | 'configurator'>('cockpit');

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
      {/* 1. FULL-BLEED CINEMA HERO (Photo · Motion Reel · Interactive 3D QLED Stage) */}
      <section className="relative bg-[#07080A] text-white overflow-hidden min-h-[540px] sm:min-h-[580px] lg:min-h-[620px] flex flex-col justify-between">
        <div className="absolute inset-0">
          <HeroBackgroundMedia
            mode={heroMode}
            ambientColor={ambientColor}
            audioWaveOn={audioWaveOn}
            reelPlaying={reelPlaying}
            sceneIdx={sceneIdx}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/65 to-[#07080A]/35 lg:bg-gradient-to-r lg:from-[#07080A]/92 lg:via-[#07080A]/55 lg:to-transparent pointer-events-none" />
          <div className="hidden lg:block absolute inset-0 bg-gradient-to-t from-[#07080A] via-transparent to-[#07080A]/25 pointer-events-none" />
        </div>

        <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-6 pt-10 sm:pt-16 lg:pt-20 pb-6 sm:pb-8 space-y-8 sm:space-y-10">
          {/* Editorial Headline (Clean Contrast, Zero Box Obstruction) */}
          <div className="max-w-xl space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-[#C99A1C]/40 font-mono-tech text-[10px] sm:text-[11px] text-[#E8C868] max-w-full">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  studioStatus.open ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="truncate">{studioStatus.label}</span>
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-[60px] tracking-[-0.035em] leading-[1.05]">
              Precision Upgrades. <br />
              <span className="text-[#E8C868]">Zero Compromise.</span>
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              2K QLED Android panels, CarPlay AI boxes, and laser-scanned TPE armor engineered for Pakistan&apos;s NEVs, SUVs, and sedans—installed without cutting a single factory wire.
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
                className="px-7 py-3.5 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 backdrop-blur-md transition-colors cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#E8C868]" />
                Book F-10 Bay
              </button>
            </div>
          </div>

          {/* Bottom Row: Media Mode Switcher + Frosted Vehicle Fitment Dock */}
          <div className="space-y-4">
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

            <div className="p-3 sm:p-4 lg:p-3.5 rounded-2xl lg:rounded-full bg-black/75 backdrop-blur-xl border border-white/15 shadow-2xl grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <div className="md:col-span-3 px-1.5 flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#C99A1C]/15 border border-[#C99A1C]/40 flex items-center justify-center shrink-0">
                  <Car className="w-4 h-4 text-[#E8C868]" />
                </div>
                <div className="leading-tight min-w-0">
                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#E8C868]">
                    My Garage
                  </div>
                  <div className="text-xs font-semibold text-white truncate">Filter Exact Fitment</div>
                </div>
              </div>

              <div className="md:col-span-3 min-w-0">
                <select
                  aria-label="Vehicle Make"
                  value={heroMake}
                  onChange={(e) => handleHeroMakeChange(e.target.value)}
                  className="w-full px-4 py-2.5 md:py-2 rounded-xl lg:rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-[#E8C868]"
                >
                  {VEHICLE_MAKES.map((m) => (
                    <option key={m} value={m} className="text-[#141416]">
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4 min-w-0">
                <select
                  aria-label="Vehicle Model and Generation"
                  value={heroVehicleId}
                  onChange={(e) => setHeroVehicleId(e.target.value)}
                  className="w-full px-4 py-2.5 md:py-2 rounded-xl lg:rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-[#E8C868]"
                >
                  {modelsForHeroMake.map((v) => (
                    <option key={v.id} value={v.id} className="text-[#141416]">
                      {v.model} — {v.generation}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  onClick={handleHeroLockVehicle}
                  className="w-full py-2.5 md:py-2 px-4 rounded-xl lg:rounded-full bg-white hover:bg-[#E8C868] text-[#07080A] font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Show Fit →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST PILLARS BAR */}
      <section className="border-b border-[#E5E5EA] bg-[#F5F5F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, color: 'text-[#0F766E]', title: 'Factory-Coupler Guarantee', desc: 'Zero wire cutting — EV & 3S warranty safe.' },
            { icon: Cpu, color: 'text-[#8F6A05]', title: 'Spec-Truth Standard', desc: 'Real chipset & LPDDR4 RAM on your invoice.' },
            { icon: Package, color: 'text-[#141416]', title: 'Pre-Dispatch Bench Video', desc: '15s WhatsApp test clip before courier pickup.' },
            { icon: Sparkles, color: 'text-[#8F6A05]', title: '7-Day Fitment Guarantee', desc: 'Free swap if our fitment guide ever misses.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-2.5">
                <Icon className={`w-4 h-4 ${item.color} shrink-0 mt-0.5`} />
                <div>
                  <div className="font-display font-bold text-xs text-[#141416]">{item.title}</div>
                  <div className="text-[11px] text-[#6E6E73] leading-snug">{item.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SHOP BY CATEGORY (10 Flagship Studio Departments w/ Dedicated Photography) */}
      <ShopByCategoryStrip
        onSelectPillar={(pillar) => onNavigate('shop', pillar)}
        onExploreAll={() => onNavigate('shop', 'all')}
      />

      {/* 4. SHOP BY BRAND (16 Authentic Vector Automaker Logos) */}
      <ShopByBrandSection onSelectMake={onSelectMake} />

      {/* 5. HOT DEALS (Focused Deal Row + Live PKT Cutoff) */}
      <HotDealsSection
        products={products}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onViewAllDeals={() => onNavigate('shop', 'all')}
      />

      {/* 6. INTERACTIVE VEHICLE BUILD HOTSPOTS (Porsche-Style Zone Explorer) */}
      <InteractiveBuildShowcase
        products={products}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onBookStudio={() => onNavigate('studio')}
      />

      {/* 7. BEST SELLERS & FLAGSHIP LINEUP (Filterable Storefront Grid on Homepage) */}
      <BestSellersShowcase
        products={products}
        garage={garage}
        compareIds={compareIds}
        onToggleCompare={onToggleCompare}
        onSelectProduct={onSelectProduct}
        onQuickAdd={onQuickAdd}
        onViewAll={(pillar) => onNavigate('shop', pillar)}
      />

      {/* 8. UNIFIED INTERACTIVE STUDIO LAB (3 Experiences in 1 Clean Tabbed Section) */}
      <section className="bg-[#07080A] text-white border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#E8C868] inline-flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              06 / INTERACTIVE STUDIO LAB
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight mt-1">
              Test Every System Before You Visit F-10
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white/10 border border-white/15 self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'cockpit', label: '12.3" QLED Demo' },
              { id: 'optics', label: 'Before / After Slider' },
              { id: 'configurator', label: 'Build Configurator' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setLabTab(t.id as typeof labTab)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  labTab === t.id
                    ? 'bg-[#C99A1C] text-[#07080A]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {labTab === 'cockpit' && (
          <CockpitSimulator onShopTech={() => onNavigate('shop', 'audio-tech')} />
        )}
        {labTab === 'optics' && (
          <BeforeAfterSlider onExplore={() => onNavigate('shop', 'audio-tech')} />
        )}
        {labTab === 'configurator' && (
          <CabinConfigurator
            onAddConfigured={onAddConfiguredBuild}
            onBookStudio={() => onNavigate('studio')}
          />
        )}
      </section>

      {/* 9. DAY-ONE DELIVERY PACKS + F-10 ISLAMABAD BAY SPOTLIGHT */}
      <section className="bg-[#F5F5F7] border-b border-[#E5E5EA] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
                07 / DAY-ONE DELIVERY PACKS
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141416] tracking-tight mt-1">
                Complete Vehicle &amp; Audio Bundles
              </h2>
            </div>
            <button
              onClick={() => onNavigate('studio')}
              className="px-5 py-2.5 rounded-full bg-[#141416] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer self-start sm:self-auto"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E8C868]" />
              Visit F-10 Markaz Studio
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeBundles.map((bundle) => {
              const savings = bundle.individualPrice - bundle.bundlePrice;
              return (
                <div
                  key={bundle.id}
                  className="bg-white rounded-3xl border border-[#E5E5EA] overflow-hidden flex flex-col sm:flex-row hover:shadow-lg transition-shadow"
                >
                  <div className="sm:w-48 aspect-[4/3] sm:aspect-auto bg-[#F5F5F7] overflow-hidden shrink-0">
                    <StudioImage
                      src={bundle.image}
                      alt={bundle.name}
                      width={500}
                      height={400}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[10px] font-bold">
                          {bundle.vehicleTag}
                        </span>
                        <span className="text-[11px] font-bold text-[#D92D20] tabular-nums">
                          Save {formatPKR(savings)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-base sm:text-lg text-[#141416]">
                        {bundle.name}
                      </h3>
                      <p className="text-xs text-[#6E6E73] line-clamp-2">{bundle.tagline}</p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E5EA] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-base sm:text-lg font-bold text-[#141416] tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.bundlePrice)}
                        </div>
                        <div className="text-[11px] text-[#6E6E73] line-through tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.individualPrice)}
                        </div>
                      </div>
                      <button
                        onClick={() => onAddBundle(bundle)}
                        className="px-4 py-2 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Add Pack
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* F-10 Islamabad Installation Bay Architectural Card (Pairs cleanly on odd count = 6 cards) */}
            <div className="bg-[#07080A] text-white rounded-3xl border border-[#C99A1C]/40 overflow-hidden flex flex-col sm:flex-row shadow-xl">
              <div className="sm:w-48 aspect-[4/3] sm:aspect-auto bg-[#12141A] overflow-hidden shrink-0">
                <StudioImage
                  src="/images/studio-f10-bay.webp"
                  alt="Sound Master F-10 Markaz Islamabad Studio Bay"
                  width={500}
                  height={400}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#C99A1C]/20 border border-[#C99A1C]/40 text-[#E8C868] font-mono-tech text-[10px] font-bold">
                    SHOP 11-A · CAPITAL BUSINESS CENTER
                  </span>
                  <h3 className="font-display font-bold text-base sm:text-lg text-white">
                    Book Private F-10 Installation Bay
                  </h3>
                  <p className="text-xs text-white/70 line-clamp-2">
                    Torque-controlled plastic pry tools, RTA audio mic calibration &amp; pin-to-pin factory couplers in central Islamabad.
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-mono-tech text-emerald-400">
                    Mon–Sat · 10:30 AM – 8:30 PM
                  </span>
                  <button
                    onClick={() => onNavigate('studio')}
                    className="px-4 py-2 rounded-full bg-[#C99A1C] hover:bg-[#e1b12c] text-[#07080A] text-xs font-bold transition-colors cursor-pointer shrink-0"
                  >
                    Reserve Slot →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. VERIFIED DRIVER REVIEWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
              08 / VERIFIED DRIVERS ACROSS PAKISTAN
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
              Select Your Car →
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
          {reviews.slice(0, 3).map((t) => (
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

        {/* Original Sound Master F-10 Visual Builds & Real Inventory Strip */}
        <div className="mt-14 pt-10 border-t border-[#E5E5EA] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
                ORIGINAL SOUNDMASTERISB.PK GALLERY · @SOUNDMASTERF10
              </span>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#141416] mt-1">
                From Our Original Storefront &amp; F-10 Showcase
              </h3>
            </div>
            <button
              onClick={() => onNavigate('shop', 'all')}
              className="px-5 py-2.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Browse All 706 Original SKUs
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                label: 'Genuine Floor Armor & Accessories',
              },
            ].map((item) => (
              <div
                key={item.src}
                onClick={() => onNavigate('shop', 'all')}
                className="group relative aspect-square rounded-2xl overflow-hidden bg-[#0D0F14] border border-[#E5E5EA] cursor-pointer"
              >
                <StudioImage
                  src={item.src}
                  alt={item.label}
                  width={600}
                  height={600}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
                  <div className="text-[11px] font-semibold text-white truncate">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
