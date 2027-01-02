import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GarageSelection, PillarId, Product } from '../types';
import { calcDiscountPct, formatPKR } from '../utils/format';
import { BrandEmblem } from './BrandEmblems';
import { ProductCard } from './ProductCard';
import { StudioImage } from './StudioImage';

const SHOP_BY_BRANDS = [
  { make: 'Toyota', sub: 'LC200 · Fortuner · Revo · Corolla', tag: '4x4 & Sedans', group: 'popular' },
  { make: 'Honda', sub: 'Civic XI / X / Reborn · City', tag: 'Sedans & RS', group: 'popular' },
  { make: 'Suzuki', sub: 'Cultus · Swift · Alto', tag: 'Daily Hatchbacks', group: 'popular' },
  { make: 'BYD', sub: 'Atto 3 · Atto 2 · Shark 6', tag: 'EV & PHEV', group: 'ev' },
  { make: 'Haval', sub: 'H6 HEV / PHEV · Jolion', tag: 'Hybrid SUV', group: 'ev' },
  { make: 'MG', sub: 'HS Essence · PHEV · ZS', tag: 'Crossovers', group: 'ev' },
  { make: 'Changan', sub: 'Oshan X7 · Alsvin', tag: 'SUV & Sedan', group: 'popular' },
  { make: 'Kia', sub: 'Sportage · Sorento · Stonic', tag: 'Korean SUV', group: 'popular' },
  { make: 'Hyundai', sub: 'Tucson · Elantra · Sonata', tag: 'Korean SUV', group: 'popular' },
  { make: 'Nissan', sub: 'Note e-Power · Dayz · Patrol', tag: 'JDM & 4x4', group: 'popular' },
  { make: 'Audi', sub: 'e-tron · A4 · Q7', tag: 'German Luxury', group: 'luxury' },
  { make: 'Mercedes', sub: 'C-Class · E-Class · GLC', tag: 'German Luxury', group: 'luxury' },
  { make: 'BMW', sub: '3 Series · 5 Series · X5', tag: 'German Luxury', group: 'luxury' },
  { make: 'Deepal', sub: 'S07 · S05 REEV', tag: 'Next-Gen EV', group: 'ev' },
  { make: 'GWM', sub: 'Tank 500 PHEV · Poer', tag: 'Luxury 4x4', group: 'ev' },
  { make: 'Chery', sub: 'Tiggo 8 Pro · Tiggo 4', tag: '7-Seater SUV', group: 'ev' },
  { make: 'JAC', sub: 'T9 Hunter 4x4 Pickup', tag: 'Overland 4x4', group: 'popular' },
  { make: 'Jetour', sub: 'Jetour T2 i-DM · Dashing', tag: 'Lifestyle 4x4', group: 'ev' },
] as const;

const CATEGORY_TILES: {
  title: string;
  subtitle: string;
  skuBadge: string;
  image: string;
  pillar: PillarId;
}[] = [
  {
    title: 'DSP & Component Audio',
    subtitle: '8-Ch DSP · Carbon Cones',
    skuBadge: 'Audio Lab',
    image: '/images/product-dsp-audio.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Subwoofers & Deadening',
    subtitle: 'Under-Seat 10" · Butyl',
    skuBadge: 'Deep Bass',
    image: '/images/product-subwoofer.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Android QLED Panels',
    subtitle: '2K IPS · Zero-Splice',
    skuBadge: 'OEM Coupler',
    image: '/images/product-panel-kit.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'CarPlay AI Boxes',
    subtitle: 'Snapdragon · EV Safe',
    skuBadge: 'USB Plug & Play',
    image: '/images/product-carplay-aibox.webp',
    pillar: 'audio-tech',
  },
  {
    title: '3D TPE Cabin Mats',
    subtitle: 'Laser Scan · Waterproof',
    skuBadge: 'RHD Custom',
    image: '/images/product-tpe-mats.webp',
    pillar: 'interior-protection',
  },
  {
    title: '9D Diamond Floor Mats',
    subtitle: 'Quilted Luxury PU',
    skuBadge: 'Full Wrap',
    image: '/images/product-9d-mats.webp',
    pillar: 'interior-protection',
  },
  {
    title: 'Key Shells & 9H Glass',
    subtitle: 'Alcantara · Matte Guard',
    skuBadge: 'Day-1 Gear',
    image: '/images/product-key-accessories.webp',
    pillar: 'interior-protection',
  },
  {
    title: 'Bi-LED & Ambient Kits',
    subtitle: 'Laser Cutoff · 64 Colors',
    skuBadge: 'CAN-Bus Free',
    image: '/images/product-lighting-4x4.webp',
    pillar: 'lighting-electrical',
  },
  {
    title: 'Body Kits & 4x4 Armor',
    subtitle: 'Carbon Splitters · Shutters',
    skuBadge: 'Overland',
    image: '/images/product-bodykit-spoiler.webp',
    pillar: 'exterior-4x4',
  },
  {
    title: 'Car Care & Inflators',
    subtitle: 'SiO2 Ceramic · Dual Pump',
    skuBadge: 'Detailing',
    image: '/images/product-car-care-pro.webp',
    pillar: 'car-care-tools',
  },
];

function getCutoffCountdownPKT(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      hour12: false,
    }).formatToParts(new Date());
    const h = Number(parts.find((p) => p.type === 'hour')?.value || 12);
    const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const s = Number(parts.find((p) => p.type === 'second')?.value || 0);
    const nowSec = h * 3600 + m * 60 + s;
    const cutoffSec = 17 * 3600;
    const diff = nowSec < cutoffSec ? cutoffSec - nowSec : 24 * 3600 - nowSec + cutoffSec;
    const dh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const dm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ds = String(diff % 60).padStart(2, '0');
    return `${dh}h : ${dm}m : ${ds}s`;
  } catch {
    return '04h : 30m : 00s';
  }
}

export const ShopByCategoryStrip: React.FC<{
  onSelectPillar: (pillar: PillarId) => void;
  onExploreAll: () => void;
}> = ({ onSelectPillar, onExploreAll }) => {
  return (
    <section className="bg-white border-b border-[#E5E5EA] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#8F6A05] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              01 / SHOP BY CATEGORY
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#141416] tracking-tight mt-1">
              Every Studio Department
            </h2>
          </div>
          <button
            onClick={onExploreAll}
            className="text-xs sm:text-sm font-semibold text-[#141416] hover:text-[#8F6A05] inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            Browse Full Catalog <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {CATEGORY_TILES.map((cat) => (
            <button
              key={cat.title}
              onClick={() => onSelectPillar(cat.pillar)}
              className="group relative rounded-2xl bg-[#0D0F14] border border-[#E5E5EA] hover:border-[#C99A1C] shadow-[0_8px_24px_-14px_rgba(0,0,0,0.22)] hover:shadow-[0_18px_36px_-14px_rgba(0,0,0,0.4)] hover:-translate-y-1 overflow-hidden text-left transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full bg-[#151820] overflow-hidden">
                <StudioImage
                  src={cat.image}
                  alt={cat.title}
                  width={480}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0F14] via-transparent to-transparent" />
                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 font-mono-tech text-[9px] text-[#E8C868]">
                  {cat.skuBadge}
                </span>
              </div>
              <div className="p-3.5 text-white">
                <div className="font-display font-bold text-xs sm:text-sm group-hover:text-[#E8C868] transition-colors truncate">
                  {cat.title}
                </div>
                <div className="text-[11px] text-white/60 truncate mt-0.5">
                  {cat.subtitle}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export const ShopByBrandSection: React.FC<{
  onSelectMake: (make: string) => void;
}> = ({ onSelectMake }) => {
  const [group, setGroup] = useState<'all' | 'popular' | 'ev' | 'luxury'>('all');

  const visibleBrands = useMemo(() => {
    if (group === 'all') return SHOP_BY_BRANDS;
    return SHOP_BY_BRANDS.filter((b) => b.group === group);
  }, [group]);

  return (
    <section className="relative bg-[#F5F5F7] py-14 border-b border-[#E5E5EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#8F6A05]">
              02 / OEM MARQUE SHOWROOM
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#141416] tracking-tight mt-1">
              Shop by Car Brand
            </h2>
            <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
              Select your automaker emblem to unlock precision couplers, QLED frames, and laser-scanned floor armor.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All 18 Marques' },
              { id: 'popular', label: 'Toyota · Honda · 4x4' },
              { id: 'ev', label: 'BYD · Haval · Deepal · EV' },
              { id: 'luxury', label: 'Audi · Mercedes · BMW' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setGroup(t.id as typeof group)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  group === t.id
                    ? 'bg-[#141416] text-white border-[#141416]'
                    : 'bg-white text-[#141416] border-[#E5E5EA] hover:border-[#141416]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {visibleBrands.map((b) => (
            <button
              key={b.make}
              onClick={() => onSelectMake(b.make)}
              className="group relative p-3.5 rounded-2xl bg-white hover:bg-[#07080A] border border-[#E5E5EA] hover:border-[#C99A1C] shadow-[0_4px_18px_-10px_rgba(0,0,0,0.08)] hover:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.35)] hover:-translate-y-1 text-left transition-all duration-300 cursor-pointer flex flex-col justify-between gap-3 overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="h-10 flex items-center text-[#141416] group-hover:text-[#E8C868] transition-colors">
                  <BrandEmblem make={b.make} className="w-10 h-8" />
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#6E6E73]/60 group-hover:text-[#E8C868] group-hover:translate-x-0.5 transition-all" />
              </div>

              <div>
                <div className="font-display font-bold text-sm text-[#141416] group-hover:text-white transition-colors">
                  {b.make}
                </div>
                <div className="text-[10px] text-[#6E6E73] group-hover:text-white/65 line-clamp-1 mt-0.5">
                  {b.tag}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export const HotDealsSection: React.FC<{
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onViewAllDeals: () => void;
}> = ({ products, onSelectProduct, onQuickAdd, onViewAllDeals }) => {
  const [dealTab, setDealTab] = useState<'all' | 'audio' | 'tech' | 'fitment'>('all');
  const [countdown, setCountdown] = useState(getCutoffCountdownPKT);

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(getCutoffCountdownPKT()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hotDeals = useMemo(() => {
    const discounted = products.filter((p) => p.compareAt && p.compareAt > p.price);
    if (dealTab === 'audio') {
      return discounted
        .filter((p) => p.brand === 'Sound Master Audio' || p.subCategory.includes('DSP') || p.subCategory.includes('Subwoofer'))
        .slice(0, 6);
    }
    if (dealTab === 'tech') return discounted.filter((p) => p.pdpType === 'tech').slice(0, 6);
    if (dealTab === 'fitment') return discounted.filter((p) => p.pdpType === 'fitment').slice(0, 6);
    return discounted.slice(0, 6);
  }, [products, dealTab]);

  return (
    <section
      id="hot-deals-section"
      className="relative bg-[#07080A] text-white py-16 border-b border-white/10 overflow-hidden"
    >
      <div
        className="absolute inset-x-0 top-0 h-80 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 0%, rgba(201,154,28,0.16), transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D92D20]/20 border border-[#D92D20]/50 text-[#FCA5A5] font-mono-tech text-[11px] font-semibold">
                <Flame className="w-3.5 h-3.5 text-[#F87171]" />
                03 / STUDIO FLASH DEALS
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-[#C99A1C]/40 font-mono-tech text-[11px] text-[#E8C868] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                5:00 PM PKT Dispatch: {countdown}
              </span>
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              This Week&apos;s Studio Hot Deals
            </h2>
            <p className="text-xs sm:text-sm text-white/70 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Genuine PKR Savings · Full 1-Year Studio Warranty Included
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Deals' },
              { id: 'audio', label: 'DSP & Audio' },
              { id: 'tech', label: 'QLED & AI Boxes' },
              { id: 'fitment', label: 'Mats, Aero & Care' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDealTab(t.id as typeof dealTab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  dealTab === t.id
                    ? 'bg-[#C99A1C] text-[#07080A]'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={onViewAllDeals}
              className="px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              Browse All →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotDeals.map((deal) => {
            const pct = calcDiscountPct(deal.price, deal.compareAt) || 10;
            const saveAmount = (deal.compareAt || deal.price) - deal.price;
            const stockLeft = deal.stockQty ?? 15;

            return (
              <div
                key={deal.id}
                className="group rounded-3xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-[#C99A1C]/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-xl"
              >
                <div
                  onClick={() => onSelectProduct(deal)}
                  className="relative aspect-[16/10] bg-[#16181E] overflow-hidden cursor-pointer"
                >
                  <StudioImage
                    src={deal.image}
                    alt={deal.title}
                    width={640}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#D92D20] text-white font-mono-tech text-[11px] font-bold shadow-md">
                    -{pct}% · SAVE {formatPKR(saveAmount)}
                  </span>
                  <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono-tech text-[#E8C868]">
                    {stockLeft} in stock F-10
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-mono-tech text-[#E8C868] uppercase">
                      {deal.subCategory}
                    </div>
                    <h3
                      onClick={() => onSelectProduct(deal)}
                      className="font-display font-bold text-base text-white line-clamp-2 cursor-pointer group-hover:text-[#E8C868] transition-colors"
                    >
                      {deal.title}
                    </h3>
                    <p className="text-xs text-white/65 line-clamp-1">{deal.microSpec}</p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-lg font-bold text-white tabular-nums">
                        {formatPKR(deal.price)}
                      </div>
                      {deal.compareAt && (
                        <div className="text-xs text-white/45 line-through tabular-nums">
                          {formatPKR(deal.compareAt)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => onQuickAdd(deal)}
                      className="px-4 py-2 rounded-full bg-[#C99A1C] hover:bg-[#e1b12c] text-[#07080A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-md"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Grab Deal
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const BestSellersShowcase: React.FC<{
  products: Product[];
  garage: GarageSelection | null;
  compareIds: string[];
  onToggleCompare: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onViewAll: (pillar: PillarId) => void;
}> = ({
  products,
  garage,
  compareIds,
  onToggleCompare,
  onSelectProduct,
  onQuickAdd,
  onViewAll,
}) => {
  const [catTab, setCatTab] = useState<'featured' | 'audio' | 'interior' | 'exterior' | 'care'>('featured');

  const filtered = useMemo(() => {
    if (catTab === 'audio') {
      return products.filter(
        (p) =>
          p.brand === 'Sound Master Audio' ||
          p.subCategory.includes('DSP') ||
          p.subCategory.includes('Speaker') ||
          p.subCategory.includes('Subwoofer') ||
          p.subCategory.includes('Android') ||
          p.subCategory.includes('CarPlay')
      ).slice(0, 8);
    }
    if (catTab === 'interior') {
      return products.filter((p) => p.pillar === 'interior-protection').slice(0, 8);
    }
    if (catTab === 'exterior') {
      return products
        .filter((p) => p.pillar === 'exterior-4x4' || p.pillar === 'lighting-electrical')
        .slice(0, 8);
    }
    if (catTab === 'care') {
      return products.filter((p) => p.pillar === 'car-care-tools' || p.subCategory.includes('Key')).slice(0, 8);
    }
    return products.filter((p) => p.isFeatured).slice(0, 8);
  }, [products, catTab]);

  const activePillarMap: Record<typeof catTab, PillarId> = {
    featured: 'all',
    audio: 'audio-tech',
    interior: 'interior-protection',
    exterior: 'exterior-4x4',
    care: 'car-care-tools',
  };

  return (
    <section className="bg-white py-16 border-b border-[#E5E5EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#8F6A05] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              05 / BEST SELLERS &amp; FLAGSHIP LINEUP
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#141416] tracking-tight mt-1">
              Most Requested F-10 &amp; COD Upgrades
            </h2>
            <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
              {products.length} verified studio products — filter live by Car Audio, Infotainment, Mats &amp; Key Gear, or 4x4 Optics.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
            {[
              { id: 'featured', label: 'Best Sellers' },
              { id: 'audio', label: 'Audio, DSP & QLED' },
              { id: 'interior', label: 'Mats, Glass & Keys' },
              { id: 'exterior', label: 'Bi-LED & Body Kits' },
              { id: 'care', label: 'Car Care & Tools' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setCatTab(t.id as typeof catTab)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  catTab === t.id
                    ? 'bg-[#141416] text-white border-[#141416]'
                    : 'bg-[#F5F5F7] text-[#141416] border-[#E5E5EA] hover:border-[#141416]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {filtered.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              garage={garage}
              isCompared={compareIds.includes(p.id)}
              onToggleCompare={onToggleCompare}
              onSelect={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>

        <div className="flex justify-center pt-2">
          <button
            onClick={() => onViewAll(activePillarMap[catTab])}
            className="px-7 py-3 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-md"
          >
            View All {products.length} Verified Upgrades in Studio Catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
