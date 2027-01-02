import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Flame,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PillarId, Product } from '../types';
import { calcDiscountPct, formatPKR } from '../utils/format';
import { StudioImage } from './StudioImage';

const SHOP_BY_BRANDS = [
  { make: 'Toyota', sub: 'LC200 · Fortuner · Revo · Corolla · Yaris', tag: '4x4 & Sedans' },
  { make: 'Honda', sub: 'Civic XI / X / Reborn · City', tag: 'Sedans & RS' },
  { make: 'Suzuki', sub: 'Cultus · Swift · Alto', tag: 'Daily Hatchbacks' },
  { make: 'BYD', sub: 'Atto 3 · Atto 2 · Shark 6', tag: 'EV & PHEV' },
  { make: 'Haval', sub: 'H6 HEV / PHEV · Jolion', tag: 'Hybrid SUV' },
  { make: 'MG', sub: 'HS Essence · PHEV · ZS', tag: 'Crossovers' },
  { make: 'Changan', sub: 'Oshan X7 · Alsvin', tag: 'SUV & Sedan' },
  { make: 'Kia', sub: 'Sportage · Sorento · Stonic', tag: 'Korean SUV' },
  { make: 'Hyundai', sub: 'Tucson · Elantra · Sonata', tag: 'Korean SUV' },
  { make: 'Nissan', sub: 'Note e-Power · Dayz · Patrol', tag: 'JDM & 4x4' },
  { make: 'Audi', sub: 'e-tron · A4 · Q7', tag: 'German Luxury' },
  { make: 'Mercedes', sub: 'C-Class · E-Class · GLC', tag: 'German Luxury' },
  { make: 'BMW', sub: '3 Series · 5 Series · X5', tag: 'German Luxury' },
  { make: 'Deepal', sub: 'S07 · S05 REEV', tag: 'Next-Gen EV' },
  { make: 'GWM', sub: 'Tank 500 PHEV · Poer', tag: 'Luxury 4x4' },
  { make: 'Chery', sub: 'Tiggo 8 Pro · Tiggo 4', tag: '7-Seater SUV' },
];

const CATEGORY_TILES: {
  title: string;
  subtitle: string;
  image: string;
  pillar: PillarId;
}[] = [
  {
    title: 'Android Panels',
    subtitle: '2K QLED · Zero-Splice',
    image: '/images/product-panel-kit.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'CarPlay AI Boxes',
    subtitle: 'Snapdragon · EV Safe',
    image: '/images/product-carplay-aibox.webp',
    pillar: 'audio-tech',
  },
  {
    title: '3D TPE Mats',
    subtitle: 'Odorless · Waterproof',
    image: '/images/product-tpe-mats.webp',
    pillar: 'interior-protection',
  },
  {
    title: '9D Luxury Mats',
    subtitle: 'Diamond Stitched PU',
    image: '/images/product-9d-mats.webp',
    pillar: 'interior-protection',
  },
  {
    title: '4K Dashcams',
    subtitle: 'OBD Non-Cut Parking',
    image: '/images/product-dashcam-aibox.webp',
    pillar: 'audio-tech',
  },
  {
    title: 'Bi-LED & Ambient',
    subtitle: 'Laser Cutoff · 64 Colors',
    image: '/images/product-lighting-4x4.webp',
    pillar: 'lighting-electrical',
  },
  {
    title: '4x4 & Body Kits',
    subtitle: 'Shutters · Legender',
    image: '/images/product-roller-shutter.webp',
    pillar: 'exterior-4x4',
  },
  {
    title: 'Car Care & Tools',
    subtitle: 'Turbo Dryers · Ceramic',
    image: '/images/product-blower-care.webp',
    pillar: 'car-care-tools',
  },
];

export const ShopByBrandSection: React.FC<{
  onSelectMake: (make: string) => void;
}> = ({ onSelectMake }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-b border-[#E5E5EA]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#8F6A05]">
            16+ Vehicle Marques Supported
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#141416] tracking-tight mt-1">
            Shop by Brand
          </h2>
          <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
            Tap your car brand to jump straight into verified couplers, QLED frames, and laser-fit mats.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {SHOP_BY_BRANDS.map((b) => (
          <button
            key={b.make}
            onClick={() => onSelectMake(b.make)}
            className="group p-4 rounded-2xl bg-[#F5F5F7] hover:bg-[#07080A] border border-[#E5E5EA] hover:border-[#C99A1C] text-left transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-xl bg-white group-hover:bg-[#C99A1C] border border-[#E5E5EA] group-hover:border-[#C99A1C] flex items-center justify-center font-display font-extrabold text-xs text-[#141416] transition-colors">
                {b.make.slice(0, 2).toUpperCase()}
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#6E6E73] group-hover:text-[#E8C868] transition-colors" />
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
    </section>
  );
};

export const HotDealsSection: React.FC<{
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onViewAllDeals: () => void;
}> = ({ products, onSelectProduct, onQuickAdd, onViewAllDeals }) => {
  const [dealTab, setDealTab] = useState<'all' | 'tech' | 'fitment'>('all');

  const hotDeals = useMemo(() => {
    const discounted = products.filter((p) => p.compareAt && p.compareAt > p.price);
    if (dealTab === 'all') return discounted.slice(0, 6);
    return discounted.filter((p) => p.pdpType === dealTab).slice(0, 6);
  }, [products, dealTab]);

  return (
    <section
      id="hot-deals-section"
      className="bg-gradient-to-b from-[#0B0C0E] to-[#121318] text-white py-16 border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D92D20]/20 border border-[#D92D20]/50 text-[#FCA5A5] font-mono-tech text-[11px] font-semibold">
              <Flame className="w-3.5 h-3.5 text-[#F87171]" />
              HOT DEALS · GENUINE STUDIO SAVINGS (NO FAKE INFLATION)
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              This Week&apos;s Studio Hot Deals
            </h2>
            <p className="text-xs sm:text-sm text-white/70 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-[#E8C868]">
                <Clock className="w-3.5 h-3.5" />
                Same-Day Islamabad Dispatch Cutoff: 5:00 PM PKT
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Full 1-Year Warranty &amp; Fitment Match Included
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: 'All Hot Deals' },
              { id: 'tech', label: 'QLED, AI Boxes & LEDs' },
              { id: 'fitment', label: 'TPE & 9D Mats' },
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
                className="group rounded-3xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 hover:border-[#C99A1C]/50 overflow-hidden flex flex-col justify-between transition-all"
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
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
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
                      className="px-4 py-2 rounded-full bg-[#C99A1C] hover:bg-[#e1b12c] text-[#07080A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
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

export const ShopByCategoryStrip: React.FC<{
  onSelectPillar: (pillar: PillarId) => void;
}> = ({ onSelectPillar }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] text-[#0F766E] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Shop by Category
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#141416] tracking-tight mt-1">
            Explore Every Upgrade Category
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {CATEGORY_TILES.map((cat) => (
          <button
            key={cat.title}
            onClick={() => onSelectPillar(cat.pillar)}
            className="group rounded-2xl bg-[#F5F5F7] hover:bg-white border border-[#E5E5EA] hover:border-[#141416] hover:shadow-md overflow-hidden text-left transition-all cursor-pointer flex flex-col"
          >
            <div className="aspect-[4/3] w-full bg-[#EAEAEF] overflow-hidden">
              <StudioImage
                src={cat.image}
                alt={cat.title}
                width={320}
                height={240}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-2.5">
              <div className="font-display font-bold text-xs text-[#141416] truncate">
                {cat.title}
              </div>
              <div className="text-[10px] text-[#6E6E73] truncate mt-0.5">
                {cat.subtitle}
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};
