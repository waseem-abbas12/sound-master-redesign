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
import {
  BUNDLE_PACKS,
  PILLARS,
  PRODUCTS,
  STUDIO_TESTIMONIALS,
} from '../data/catalog';
import { VEHICLE_MAKES, VEHICLES } from '../data/vehicles';
import { BundlePack, GarageSelection, PageView, PillarId, Product } from '../types';
import { formatPKR } from '../utils/format';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  garage: GarageSelection | null;
  onSelectGarage: (selection: GarageSelection) => void;
  onNavigate: (view: PageView, pillar?: PillarId) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onAddBundle: (bundle: BundlePack) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  garage,
  onSelectGarage,
  onNavigate,
  onOpenGarage,
  onSelectProduct,
  onQuickAdd,
  onAddBundle,
}) => {
  const [heroMake, setHeroMake] = useState('Haval');
  const [heroVehicleId, setHeroVehicleId] = useState('haval-h6-25-27');

  const modelsForHeroMake = useMemo(
    () => VEHICLES.filter((v) => v.make === heroMake),
    [heroMake]
  );

  const featuredProducts = useMemo(() => {
    if (garage) {
      const matched = PRODUCTS.filter(
        (p) =>
          p.compatibleVehicles !== 'universal' &&
          p.compatibleVehicles.includes(garage.vehicleId)
      );
      const rest = PRODUCTS.filter((p) => !matched.includes(p));
      return [...matched, ...rest].slice(0, 8);
    }
    return PRODUCTS.filter((p) => p.isFeatured).slice(0, 8);
  }, [garage]);

  const handleHeroMakeChange = (make: string) => {
    setHeroMake(make);
    const first = VEHICLES.find((v) => v.make === make);
    if (first) setHeroVehicleId(first.id);
  };

  const handleHeroLockVehicle = () => {
    const v = VEHICLES.find((veh) => veh.id === heroVehicleId);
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

  return (
    <div className="bg-white">
      {/* 1. STUDIO HERO — Editorial Dark Carbon + Embedded Fitment Engine */}
      <section className="relative bg-[#0B0C0E] text-white overflow-hidden">
        {/* Background Studio Photo with Moody Left Vignette */}
        <div className="absolute inset-0">
          <img
            src="/images/hero-cabin.jpg"
            alt="Luxury SUV Smart Cabin Upgrade by Sound Master Islamabad"
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E] via-[#0B0C0E]/85 to-[#0B0C0E]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E] via-transparent to-[#0B0C0E]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Editorial Column (Single H1 — Zero Canva Clutter) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-[#E8C868]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Next F-10 Installation Slot Available Today · Islamabad &amp; Nationwide COD
            </div>

            <h1 className="font-display font-bold text-3xl sm:text-5xl lg:text-[54px] tracking-tight leading-[1.08]">
              Precision Upgrades. <br />
              <span className="text-[#E8C868]">Zero Factory Compromise.</span>
            </h1>

            <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
              Verified QLED Android panels, Wireless CarPlay AI boxes, and laser-fit TPE protection engineered for Pakistan&apos;s modern NEVs, SUVs, and sedans—installed without cutting a single factory wire.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={onOpenGarage}
                className="px-6 py-3.5 rounded-full bg-[#C99A1C] hover:bg-[#b58915] text-[#0B0C0E] font-display font-bold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Car className="w-4 h-4" />
                {garage ? `Shop for ${garage.make} ${garage.model}` : 'Select Your Car'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('studio')}
                className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm inline-flex items-center gap-2 backdrop-blur-xs transition-colors cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-[#E8C868]" />
                Book F-10 Studio Bay
              </button>
            </div>
          </div>

          {/* Right Quick Vehicle Fitment Widget (Crutchfield Pattern) */}
          <div className="lg:col-span-5">
            <div className="p-6 rounded-3xl bg-white/95 backdrop-blur-xl text-[#161618] shadow-2xl border border-white/40 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#8F6A05]">
                    Instant Fitment Finder
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#161618]">
                    Find Verified Parts for Your Car
                  </h2>
                </div>
                <Car className="w-6 h-6 text-[#8F6A05]" />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1">
                    1. Vehicle Make
                  </label>
                  <select
                    value={heroMake}
                    onChange={(e) => handleHeroMakeChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E5EA] text-sm font-medium text-[#161618]"
                  >
                    {VEHICLE_MAKES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-1">
                    2. Model &amp; Generation
                  </label>
                  <select
                    value={heroVehicleId}
                    onChange={(e) => setHeroVehicleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-[#E5E5EA] text-sm font-medium text-[#161618]"
                  >
                    {modelsForHeroMake.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.model} — {v.generation}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                onClick={handleHeroLockVehicle}
                className="w-full py-3.5 px-5 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white font-display font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                Show Exact-Fit Upgrades
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between text-[11px] text-[#6E6E73] pt-1 border-t border-[#E5E5EA]">
                <span>Includes EVs: BYD · Deepal · Haval</span>
                <span className="text-[#0F766E] font-semibold">100% Fit Guarantee</span>
              </div>
            </div>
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
              color: 'text-[#161618]',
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
                  <h3 className="font-display font-bold text-xs sm:text-sm text-[#161618]">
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

      {/* 3. THE 3 CURATED WORLDS (Replacing 15-Link Chaos) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
              Curated Architecture
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#161618] tracking-tight mt-1">
              Three Worlds of Precision Upgrade
            </h2>
          </div>
          <button
            onClick={() => onNavigate('shop', 'all')}
            className="text-xs sm:text-sm font-semibold text-[#161618] hover:text-[#8F6A05] inline-flex items-center gap-1 cursor-pointer"
          >
            Explore All 5 Pillars <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: 'Smart Cabin & Infotainment',
              subtitle: 'QLED Android Panels · CarPlay AI Boxes · 4K Dashcams',
              image: '/images/product-panel-kit.jpg',
              pillar: 'audio-tech' as PillarId,
              tag: 'Zero-Splice OEM Harness',
            },
            {
              title: 'Precision Fit & Cabin Armor',
              subtitle: 'Laser-Scanned 3D TPE Mats · 9D Liners · Trunk Trays',
              image: '/images/product-tpe-mats.jpg',
              pillar: 'interior-protection' as PillarId,
              tag: 'Odorless in 45°C Heat',
            },
            {
              title: 'Optics, 4x4 & Acoustic Studio',
              subtitle: 'Bi-LED Projectors · Legender Kits · Overland Shutters',
              image: '/images/product-lighting-4x4.jpg',
              pillar: 'lighting-electrical' as PillarId,
              tag: 'Sharp Zero-Glare Cutoff',
            },
          ].map((world) => (
            <div
              key={world.title}
              onClick={() => onNavigate('shop', world.pillar)}
              className="group rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] hover:border-[#161618]/40 overflow-hidden cursor-pointer transition-all flex flex-col justify-between"
            >
              <div className="p-6 pb-2 space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-full bg-white border border-[#E5E5EA] text-[10px] font-semibold text-[#8F6A05]">
                  {world.tag}
                </span>
                <h3 className="font-display font-bold text-xl text-[#161618] group-hover:text-[#8F6A05] transition-colors">
                  {world.title}
                </h3>
                <p className="text-xs text-[#6E6E73]">{world.subtitle}</p>
              </div>
              <div className="h-56 p-4 flex items-center justify-center overflow-hidden">
                <img
                  src={world.image}
                  alt={world.title}
                  className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. FEATURED PRECISION UPGRADES (Vehicle-Aware Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              {garage
                ? `Curated for ${garage.make} ${garage.model}`
                : 'Studio Flagship Selection'}
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#161618] tracking-tight mt-1">
              {garage ? 'Verified Upgrades Ready to Fit' : 'Most Requested in Islamabad & Nationwide'}
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {PILLARS.slice(0, 4).map((pil) => (
              <button
                key={pil.id}
                onClick={() => onNavigate('shop', pil.id)}
                className="px-3.5 py-1.5 rounded-full bg-[#F5F5F7] hover:bg-[#161618] hover:text-white text-xs font-medium text-[#161618] transition-colors whitespace-nowrap cursor-pointer"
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
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* 5. DAY-ONE DELIVERY BUNDLES (Real Bundle Value, Zero Fake -43% Spam) */}
      <section className="bg-[#F5F5F7] border-y border-[#E5E5EA] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
              Day-One Delivery Packs
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#161618] tracking-tight mt-1">
              Complete Vehicle Bundles. Transparent Pack Savings.
            </h2>
            <p className="text-sm text-[#6E6E73] mt-2">
              Just took delivery of a BYD, Haval, Deepal, Civic, or 4x4 pickup? Skip piecemeal shopping with studio-matched packs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BUNDLE_PACKS.map((bundle) => {
              const savings = bundle.individualPrice - bundle.bundlePrice;
              return (
                <div
                  key={bundle.id}
                  className="bg-white rounded-3xl border border-[#E5E5EA] p-6 flex flex-col sm:flex-row gap-6 justify-between hover:shadow-lg transition-shadow"
                >
                  <div className="sm:w-44 aspect-square rounded-2xl bg-[#F5F5F7] p-3 flex items-center justify-center shrink-0">
                    <img
                      src={bundle.image}
                      alt={bundle.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[10px] font-bold">
                          {bundle.vehicleTag}
                        </span>
                        <span className="text-[11px] font-bold text-[#D92D20] tabular-nums">
                          Save {formatPKR(savings)}
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#161618]">
                        {bundle.name}
                      </h3>
                      <p className="text-xs text-[#6E6E73]">{bundle.tagline}</p>
                      <ul className="space-y-1 pt-1">
                        {bundle.includedItems.map((item) => (
                          <li key={item} className="flex items-center gap-1.5 text-xs text-[#161618]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#E5E5EA] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-bold text-[#161618] tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.bundlePrice)}
                        </div>
                        <div className="text-[11px] text-[#6E6E73] line-through tabular-nums whitespace-nowrap">
                          {formatPKR(bundle.individualPrice)} separately
                        </div>
                      </div>
                      <button
                        onClick={() => onAddBundle(bundle)}
                        className="px-4 py-2.5 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
                      >
                        Add Pack to Bag
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. F-10 INSTALLATION STUDIO LAB BANNER */}
      <section className="bg-[#0B0C0E] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 rounded-3xl overflow-hidden border border-white/15">
            <img
              src="/images/studio-f10-bay.jpg"
              alt="Sound Master F-10 Markaz Studio"
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E8C868]">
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
                className="px-6 py-3.5 rounded-full bg-[#C99A1C] hover:bg-[#b58915] text-[#0B0C0E] font-display font-bold text-sm cursor-pointer"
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
      </section>

      {/* 7. VERIFIED CUSTOMER BUILDS & REVIEWS (Balanced 3-Column Bento) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
            Verified Drivers Across Pakistan
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#161618] tracking-tight mt-1">
            Real Builds. Zero Fake Urgency.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STUDIO_TESTIMONIALS.map((t) => (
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
                <p className="text-sm text-[#161618] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-4 border-t border-[#E5E5EA] text-xs">
                <div className="font-bold text-[#161618]">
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
