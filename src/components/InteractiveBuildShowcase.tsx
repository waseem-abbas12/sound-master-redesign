import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Cpu,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../utils/format';
import { StudioImage } from './StudioImage';

interface HotspotZone {
  id: string;
  label: string;
  zoneTag: string;
  productId: string;
  x: number;
  y: number;
  preset: 'tech' | 'audio' | 'armor';
}

const VEHICLE_HOTSPOTS: HotspotZone[] = [
  {
    id: 'hs-headlamps',
    label: 'Bi-LED Laser Optics',
    zoneTag: 'Front Optics',
    productId: 'sm-biled-projector-3in',
    x: 37,
    y: 52,
    preset: 'armor',
  },
  {
    id: 'hs-aero',
    label: 'Forged Carbon Aero Lip',
    zoneTag: 'Front Valance',
    productId: 'forged-carbon-lip-kit',
    x: 24,
    y: 66,
    preset: 'armor',
  },
  {
    id: 'hs-qled',
    label: 'CarPlay AI Box & QLED',
    zoneTag: 'Infotainment Dash',
    productId: 'sm-byd-carplay-aibox',
    x: 47,
    y: 42,
    preset: 'tech',
  },
  {
    id: 'hs-ambient',
    label: '64-Color Ambient Cabin',
    zoneTag: 'Door & Dash Trim',
    productId: 'sm-ambient-symphony-18',
    x: 66,
    y: 41,
    preset: 'tech',
  },
  {
    id: 'hs-dsp',
    label: '8-Ch DSP & Carbon Audio',
    zoneTag: 'Door Acoustic Stage',
    productId: 'sm-dsp-amp-8ch',
    x: 61,
    y: 58,
    preset: 'audio',
  },
  {
    id: 'hs-mats',
    label: 'Laser-Fit 3D TPE Armor',
    zoneTag: 'Cabin Footwell',
    productId: 'sm-haval-h6-tpe-mats',
    x: 56,
    y: 71,
    preset: 'armor',
  },
];

export const InteractiveBuildShowcase: React.FC<{
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onQuickAdd: (p: Product) => void;
  onBookStudio: () => void;
}> = ({ products, onSelectProduct, onQuickAdd, onBookStudio }) => {
  const [activePinId, setActivePinId] = useState<string>('hs-dsp');
  const [presetFilter, setPresetFilter] = useState<'all' | 'tech' | 'audio' | 'armor'>('all');

  const activeZone = useMemo(
    () => VEHICLE_HOTSPOTS.find((h) => h.id === activePinId) || VEHICLE_HOTSPOTS[0],
    [activePinId]
  );

  const selectedProduct = useMemo(() => {
    return products.find((p) => p.id === activeZone.productId) || products[0];
  }, [activeZone, products]);

  const visibleHotspots = useMemo(() => {
    if (presetFilter === 'all') return VEHICLE_HOTSPOTS;
    return VEHICLE_HOTSPOTS.filter((h) => h.preset === presetFilter);
  }, [presetFilter]);

  const handleSelectPreset = (preset: 'all' | 'tech' | 'audio' | 'armor') => {
    setPresetFilter(preset);
    if (preset !== 'all') {
      const first = VEHICLE_HOTSPOTS.find((h) => h.preset === preset);
      if (first) setActivePinId(first.id);
    }
  };

  if (!selectedProduct) return null;

  return (
    <section className="bg-white py-12 lg:py-16 border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-7">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              INTERACTIVE UPGRADE MAP
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight mt-1">
              Click Any Cabin or Exterior Zone
            </h2>
            <p className="text-xs sm:text-sm text-[#4B5563] mt-1 max-w-xl">
              Tap hotspots directly on our studio SUV build to inspect DSP audio, Bi-LED projectors, CarPlay AI boxes, and bulky floor mat fitment.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All 6 Zones' },
              { id: 'audio', label: 'DSP & Acoustic' },
              { id: 'tech', label: 'Smart Cabin' },
              { id: 'armor', label: 'Optics & Mats' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleSelectPreset(tab.id as typeof presetFilter)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  presetFilter === tab.id
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-[#F5F7FA] text-[#374151] border-[#E5E7EB] hover:border-[#15803D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Vehicle Canvas */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative rounded-3xl overflow-hidden border border-[#E5E7EB] bg-[#F5F7FA] aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[430px] shadow-md group flex-1">
              <StudioImage
                src="/images/hero-garage-hotspot.webp"
                alt="Sound Master Vehicle Upgrade Hotspot Map"
                width={1280}
                height={720}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />

              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1 rounded-full bg-white/95 border border-[#E5E7EB] font-mono-tech text-[10px] font-bold text-[#15803D] flex items-center gap-1.5 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#15803D] animate-pulse shrink-0" />
                TAP ZONE PINS TO INSPECT
              </div>

              {visibleHotspots.map((spot) => {
                const isSelected = spot.id === activePinId;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    aria-label={`Inspect ${spot.label}`}
                    onClick={() => setActivePinId(spot.id)}
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer group/pin focus:outline-none"
                  >
                    <span
                      className={`relative flex items-center justify-center rounded-full transition-all duration-300 ${
                        isSelected
                          ? 'w-9 h-9 bg-[#15803D] text-white ring-4 ring-white/80 scale-110 shadow-lg'
                          : 'w-7 h-7 bg-white text-[#15803D] border-2 border-[#15803D] hover:scale-110 hover:bg-[#15803D] hover:text-white shadow-md'
                      }`}
                    >
                      {!isSelected && (
                        <span className="absolute inset-0 rounded-full animate-ping bg-[#15803D]/35" />
                      )}
                      <Plus className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-45' : ''}`} />
                    </span>

                    <span
                      className={`hidden sm:inline-block absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shadow-md transition-opacity ${
                        isSelected
                          ? 'bg-[#15803D] text-white opacity-100'
                          : 'bg-white text-[#111827] border border-[#E5E7EB] opacity-0 group-hover/pin:opacity-100'
                      }`}
                    >
                      {spot.label}
                    </span>
                  </button>
                );
              })}

              <div className="hidden sm:flex absolute inset-x-3 bottom-3 items-center gap-1.5 overflow-x-auto no-scrollbar">
                {VEHICLE_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => setActivePinId(spot.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      activePinId === spot.id
                        ? 'bg-[#15803D] text-white shadow-md'
                        : 'bg-white/95 text-[#111827] border border-[#E5E7EB] hover:border-[#15803D]'
                    }`}
                  >
                    {spot.zoneTag}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {VEHICLE_HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  onClick={() => setActivePinId(spot.id)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activePinId === spot.id
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#F5F7FA] text-[#374151] border border-[#E5E7EB]'
                  }`}
                >
                  {spot.zoneTag}
                </button>
              ))}
            </div>
          </div>

          {/* Light Hardware Inspector Card */}
          <div className="lg:col-span-5 rounded-3xl bg-[#F8F9FA] border border-[#E5E7EB] p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 font-mono-tech text-[10px] font-bold text-[#166534] uppercase">
                  Zone: {activeZone.zoneTag}
                </span>
                <span className="text-[11px] text-[#15803D] inline-flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Zero-Splice Fit
                </span>
              </div>

              <div
                onClick={() => onSelectProduct(selectedProduct)}
                className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-[#E5E7EB] cursor-pointer group"
              >
                <StudioImage
                  src={selectedProduct.image}
                  alt={selectedProduct.title}
                  width={640}
                  height={400}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                {selectedProduct.installTime && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 border border-[#E5E7EB] text-[10px] font-mono-tech font-semibold text-[#111827]">
                    {selectedProduct.installTime}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-mono-tech font-bold text-[#15803D] uppercase">
                  {selectedProduct.subCategory}
                </div>
                <h3
                  onClick={() => onSelectProduct(selectedProduct)}
                  className="font-display font-bold text-lg text-[#111827] hover:text-[#15803D] transition-colors cursor-pointer leading-snug"
                >
                  {selectedProduct.title}
                </h3>
                <p className="text-xs text-[#4B5563] leading-relaxed line-clamp-2">
                  {selectedProduct.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                {Object.entries(selectedProduct.specs)
                  .slice(0, 2)
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="p-2.5 rounded-xl bg-white border border-[#E5E7EB]"
                    >
                      <div className="font-mono-tech text-[10px] font-bold text-[#15803D] uppercase">
                        {k}
                      </div>
                      <div className="text-[11px] font-semibold text-[#111827] truncate mt-0.5">
                        {v}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-[#6B7280]">Studio Price ({selectedProduct.weightKg}kg Parcel)</div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-bold text-2xl text-[#111827] tabular-nums">
                      {formatPKR(selectedProduct.price)}
                    </span>
                    {selectedProduct.compareAt && (
                      <span className="text-xs text-[#9CA3AF] line-through tabular-nums">
                        {formatPKR(selectedProduct.compareAt)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 text-[10px] font-mono-tech font-bold text-[#166534]">
                  In Stock F-10
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onQuickAdd(selectedProduct)}
                  className="py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  onClick={() => onSelectProduct(selectedProduct)}
                  className="py-2.5 px-4 rounded-xl bg-white hover:bg-[#111827] hover:text-white border border-[#E5E7EB] text-[#111827] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  Full Specs
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={onBookStudio}
                className="w-full py-2 rounded-xl bg-white hover:bg-[#F0FDF4] border border-[#E5E7EB] text-[11px] font-semibold text-[#374151] flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {activeZone.preset === 'audio' ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#15803D]" />
                ) : activeZone.preset === 'tech' ? (
                  <Cpu className="w-3.5 h-3.5 text-[#15803D]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#15803D]" />
                )}
                Book F-10 Markaz Installation Bay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
