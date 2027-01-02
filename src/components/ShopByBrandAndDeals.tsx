import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Layers,
  Package,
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
  { make: 'GWM', sub: 'Tank 500 · Ora 03', tag: '4x4 & EV', group: 'ev' },
  { make: 'Haval', sub: 'H6 HEV / 1.5T · Jolion', tag: 'Hybrid SUV', group: 'ev' },
  { make: 'Chery', sub: 'Tiggo 8 Pro · Tiggo 4 Pro', tag: 'SUV Lineup', group: 'ev' },
  { make: 'Toyota', sub: 'Corolla · Yaris · Fortuner · Revo', tag: 'Sedans & 4x4', group: 'popular' },
  { make: 'Honda', sub: 'Civic RS/X/Reborn · City · BR-V', tag: 'Sedans & SUV', group: 'popular' },
  { make: 'Suzuki', sub: 'Alto · Cultus · Swift · Wagon R', tag: 'Hatchbacks', group: 'popular' },
  { make: 'Hyundai', sub: 'Tucson · Elantra · Sonata', tag: 'Korean Line', group: 'popular' },
  { make: 'Kia', sub: 'Sportage · Picanto · Stonic', tag: 'Korean SUV', group: 'popular' },
  { make: 'Changan', sub: 'Alsvin · Oshan X7 · Karvaan', tag: 'SUV & Sedan', group: 'popular' },
  { make: 'MG', sub: 'MG HS Essence · MG ZS', tag: 'Crossovers', group: 'ev' },
  { make: 'Proton', sub: 'Saga · X70 Executive', tag: 'SUV & Sedan', group: 'popular' },
  { make: 'BYD', sub: 'Atto 3 · Seal · Shark 6', tag: 'EV & PHEV', group: 'ev' },
  { make: 'Peugeot', sub: 'Peugeot 2008 Allure', tag: 'European SUV', group: 'luxury' },
  { make: 'Deepal', sub: 'S07 · S05 REEV', tag: 'Next-Gen EV', group: 'ev' },
  { make: 'JAC', sub: 'T9 Hunter 4x4 Pickup', tag: 'Overland 4x4', group: 'popular' },
  { make: 'Jetour', sub: 'Jetour T2 i-DM · Dashing', tag: 'Lifestyle 4x4', group: 'ev' },
  { make: 'Nissan', sub: 'Note e-Power · Dayz · Patrol', tag: 'JDM & 4x4', group: 'popular' },
  { make: 'Audi', sub: 'e-tron · A4 · Q7', tag: 'German Luxury', group: 'luxury' },
  { make: 'BMW', sub: '3 Series · 5 Series · X5', tag: 'German Luxury', group: 'luxury' },
  { make: 'Mercedes', sub: 'C-Class · E-Class · GLC', tag: 'German Luxury', group: 'luxury' },
] as const;

const CATEGORY_TILES: {
  title: string;
  subtitle: string;
  skuBadge: string;
  image: string;
  pillar: PillarId;
}[] = [
  {
    title: 'Floor Mats (5D / 7D / 9D / TPE)',
    subtitle: 'Laser-Fit · Bulky Parcel Rate',
    skuBadge: 'Interior',
    image: '/images/product-tpe-mats.webp',
    pillar: 'interior-accessories',
  },
  {
    title: '9D Quilted & Trunk Liners',
    subtitle: 'Full Cabin & Cargo Armor',
    skuBadge: 'Interior',
    image: '/images/product-9d-mats.webp',
    pillar: 'interior-accessories',
  },
  {
    title: 'Air Press, Top Covers & 4x4',
    subtitle: 'Visors · Body Kits · Shutters',
    skuBadge: 'Exterior',
    image: '/images/product-bodykit-spoiler.webp',
    pillar: 'exterior-accessories',
  },
  {
    title: '4x4 Overland & Roll Bars',
    subtitle: 'Revo · Tank 500 · JAC T9',
    skuBadge: 'Exterior',
    image: '/images/product-roller-shutter.webp',
    pillar: 'exterior-accessories',
  },
  {
    title: 'Bi-LEDs, HIDs & Ambient',
    subtitle: 'H4/H7/H11 · DRLs · Strip LEDs',
    skuBadge: 'Lighting',
    image: '/images/product-lighting-4x4.webp',
    pillar: 'lighting-electrical',
  },
  {
    title: 'Android LCD & CarPlay AI',
    subtitle: 'Model Frames · Zero-Splice',
    skuBadge: 'Audio & Tech',
    image: '/images/product-panel-kit.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Speakers, DSP & Subwoofers',
    subtitle: 'Amplifiers · Sound Damping',
    skuBadge: 'Sound Master',
    image: '/images/product-dsp-audio.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Dash Cams & 360° Systems',
    subtitle: '4K Parking · Inflators',
    skuBadge: 'Electronics',
    image: '/images/product-dashcam-aibox.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Car Care, PPF & Detailing',
    subtitle: 'Ceramic · Blowers · Towels',
    skuBadge: 'Detailing',
    image: '/images/product-car-care-pro.webp',
    pillar: 'car-care-detailing',
  },
  {
    title: 'Key Covers, 9H Glass & GPS',
    subtitle: 'TPU/Metal Shells · Chargers',
    skuBadge: 'Gadgets',
    image: '/images/product-key-accessories.webp',
    pillar: 'key-gadgets-security',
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
    <section className="bg-white border-b border-[#E5E7EB] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              SHOP BY CATEGORY
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              Explore All 6 Automotive Departments
            </h2>
          </div>
          <button
            onClick={onExploreAll}
            className="text-xs sm:text-sm font-bold text-[#15803D] hover:text-[#14532D] inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            View All Store Products <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORY_TILES.map((cat) => (
            <button
              key={cat.title}
              onClick={() => onSelectPillar(cat.pillar)}
              className="group rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#15803D] shadow-xs hover:shadow-md hover:-translate-y-0.5 overflow-hidden text-left transition-all duration-300 cursor-pointer flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full bg-[#F8F9FA] overflow-hidden border-b border-[#F3F4F6]">
                <StudioImage
                  src={cat.image}
                  alt={cat.title}
                  width={480}
                  height={300}
                  className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500"
                />
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/95 border border-[#E5E7EB] font-mono-tech text-[9px] font-bold text-[#15803D]">
                  {cat.skuBadge}
                </span>
              </div>
              <div className="p-3">
                <div className="font-display font-bold text-xs sm:text-sm text-[#111827] group-hover:text-[#15803D] transition-colors line-clamp-1">
                  {cat.title}
                </div>
                <div className="text-[11px] text-[#6B7280] truncate mt-0.5">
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
    <section className="relative bg-[#F5F7FA] py-12 border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
              SHOP BY CAR BRAND
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              Find Exact Upgrades For Your Car Make
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
              Click any automaker emblem to open its dedicated showroom page with model-specific mats, QLEDs, key shells &amp; kits.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All 20 Brands' },
              { id: 'popular', label: 'Toyota · Honda · Suzuki' },
              { id: 'ev', label: 'GWM · Haval · BYD · Chery' },
              { id: 'luxury', label: 'Peugeot · Audi · BMW' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setGroup(t.id as typeof group)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  group === t.id
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {visibleBrands.map((b) => (
            <button
              key={b.make}
              onClick={() => onSelectMake(b.make)}
              className="group relative p-3.5 rounded-2xl bg-white hover:bg-[#15803D] border border-[#E5E7EB] hover:border-[#15803D] shadow-xs hover:shadow-lg hover:-translate-y-0.5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5 overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="h-9 flex items-center text-[#111827] group-hover:text-white transition-colors">
                  <BrandEmblem make={b.make} className="w-10 h-8" />
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-white group-hover:translate-x-0.5 transition-all" />
              </div>

              <div>
                <div className="font-display font-bold text-sm text-[#111827] group-hover:text-white transition-colors">
                  {b.make}
                </div>
                <div className="text-[10px] text-[#6B7280] group-hover:text-emerald-100 line-clamp-1 mt-0.5">
                  {b.sub}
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
        .filter(
          (p) =>
            p.pillar === 'audio-tech' ||
            p.brand === 'Sound Master Audio'
        )
        .slice(0, 6);
    }
    if (dealTab === 'tech') return discounted.filter((p) => p.pdpType === 'tech').slice(0, 6);
    if (dealTab === 'fitment') return discounted.filter((p) => p.pdpType === 'fitment').slice(0, 6);
    return discounted.slice(0, 6);
  }, [products, dealTab]);

  return (
    <section
      id="hot-deals-section"
      className="bg-white py-12 lg:py-16 border-b border-[#E5E7EB]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-[#DC2626] font-mono-tech text-[11px] font-bold">
                <Flame className="w-3.5 h-3.5" />
                FLASH DEALS &amp; CLEARANCE
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 font-mono-tech text-[11px] font-semibold text-[#166534] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                Same-Day Dispatch Cutoff: {countdown}
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#111827] tracking-tight">
              This Week&apos;s Best Value Deals
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
              Orders above Rs. 5,000 require initial advance confirmation · Accurate parcel weight shipping
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'All Deals' },
              { id: 'audio', label: 'Audio & QLED' },
              { id: 'tech', label: 'Electronics & LEDs' },
              { id: 'fitment', label: 'Mats, Exterior & Care' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDealTab(t.id as typeof dealTab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors border ${
                  dealTab === t.id
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-[#F5F7FA] text-[#374151] border-[#E5E7EB] hover:border-[#15803D]'
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={onViewAllDeals}
              className="px-3.5 py-1.5 rounded-full border border-[#E5E7EB] text-xs font-bold text-[#111827] hover:border-[#15803D] hover:text-[#15803D] cursor-pointer"
            >
              Browse All →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hotDeals.map((deal) => {
            const pct = calcDiscountPct(deal.price, deal.compareAt) || 10;
            const saveAmount = (deal.compareAt || deal.price) - deal.price;

            return (
              <div
                key={deal.id}
                className="group rounded-2xl bg-white border border-[#E5E7EB] hover:border-[#15803D] hover:shadow-lg overflow-hidden flex flex-col justify-between transition-all duration-300"
              >
                <div
                  onClick={() => onSelectProduct(deal)}
                  className="relative aspect-[16/10] bg-[#F8F9FA] overflow-hidden cursor-pointer border-b border-[#F3F4F6]"
                >
                  <StudioImage
                    src={deal.image}
                    alt={deal.title}
                    width={640}
                    height={400}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#DC2626] text-white font-mono-tech text-[11px] font-bold shadow-xs">
                    -{pct}% · SAVE {formatPKR(saveAmount)}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/95 border border-[#E5E7EB] text-[10px] font-semibold text-[#374151] inline-flex items-center gap-1">
                    <Package className="w-3 h-3 text-[#15803D]" />
                    {deal.shippingTier === 'bulky_mats'
                      ? 'Bulky Mats Rate'
                      : deal.shippingTier === 'heavy_bodykit'
                      ? 'Heavy Kit Rate'
                      : 'Std Parcel'}
                  </span>
                </div>

                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-mono-tech font-bold text-[#15803D] uppercase">
                      {deal.subCategory}
                    </div>
                    <h3
                      onClick={() => onSelectProduct(deal)}
                      className="font-display font-bold text-sm sm:text-base text-[#111827] line-clamp-2 cursor-pointer group-hover:text-[#15803D] transition-colors"
                    >
                      {deal.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] line-clamp-1">{deal.microSpec}</p>
                  </div>

                  <div className="pt-3 border-t border-[#F3F4F6] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-lg font-bold text-[#111827] tabular-nums">
                        {formatPKR(deal.price)}
                      </div>
                      {deal.compareAt && (
                        <div className="text-xs text-[#9CA3AF] line-through tabular-nums">
                          {formatPKR(deal.compareAt)}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => onQuickAdd(deal)}
                      className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to Cart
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
  const [catTab, setCatTab] = useState<'featured' | 'interior' | 'audio' | 'exterior' | 'care'>('featured');

  const filtered = useMemo(() => {
    // Deduplicate: exclude items currently displayed in the Flash Deals top-6 grid above
    const flashIds = new Set(
      products
        .filter((p) => p.compareAt && p.compareAt > p.price)
        .slice(0, 6)
        .map((p) => p.id)
    );

    if (catTab === 'interior') {
      return products.filter((p) => p.pillar === 'interior-accessories').slice(0, 8);
    }
    if (catTab === 'audio') {
      return products.filter((p) => p.pillar === 'audio-tech').slice(0, 8);
    }
    if (catTab === 'exterior') {
      return products
        .filter((p) => p.pillar === 'exterior-accessories' || p.pillar === 'lighting-electrical')
        .slice(0, 8);
    }
    if (catTab === 'care') {
      return products
        .filter((p) => p.pillar === 'car-care-detailing' || p.pillar === 'key-gadgets-security')
        .slice(0, 8);
    }

    const nonFlashFeatured = products.filter((p) => !flashIds.has(p.id) && p.isFeatured);
    const nonFlashOthers = products.filter((p) => !flashIds.has(p.id) && !p.isFeatured);
    return [...nonFlashFeatured, ...nonFlashOthers].slice(0, 8);
  }, [products, catTab]);

  const activePillarMap: Record<typeof catTab, PillarId> = {
    featured: 'all',
    interior: 'interior-accessories',
    audio: 'audio-tech',
    exterior: 'exterior-accessories',
    care: 'car-care-detailing',
  };

  return (
    <section className="bg-[#F8F9FA] py-14 border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              BEST SELLERS &amp; FLAGSHIP STOREFRONT
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              High-Demand Pakistan Auto Upgrades
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-1">
              {products.length} verified ready-to-ship SKUs + full 706-SKU directory — clean light imagery &amp; real weight tiers.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap">
            {[
              { id: 'featured', label: 'Best Sellers' },
              { id: 'interior', label: 'Floor Mats & Interior' },
              { id: 'audio', label: 'Audio, DSP & QLED' },
              { id: 'exterior', label: 'Exterior & LEDs' },
              { id: 'care', label: 'Car Care & Key Covers' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setCatTab(t.id as typeof catTab)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  catTab === t.id
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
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
            className="px-7 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            {`Explore Full ${products.length}-SKU Store + 706 Archive`}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
};
