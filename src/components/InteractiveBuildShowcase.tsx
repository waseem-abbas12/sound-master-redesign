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
    return (
      products.find((p) => p.id === activeZone.productId) ||
      products[0]
    );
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
    <section className="relative bg-[#07080A] text-white py-16 lg:py-20 border-b border-white/10 overflow-hidden">
      <div
        className="absolute inset-x-0 top-0 h-96 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 35% 15%, rgba(201,154,28,0.14), transparent 72%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-[#E8C868] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              04 / INTERACTIVE VEHICLE BUILD SHOWCASE
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight mt-1">
              Click Any Cabin or Exterior Zone
            </h2>
            <p className="text-xs sm:text-sm text-white/70 mt-1 max-w-xl">
              Inspect exact zero-splice upgrades on our studio crossover build—from A8 Pro DSP audio and Bi-LED laser optics to 3D TPE floor armor.
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {[
              { id: 'all', label: 'All 6 Zones' },
              { id: 'audio', label: 'DSP & Acoustic' },
              { id: 'tech', label: 'Smart Cabin' },
              { id: 'armor', label: 'Optics & Armor' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleSelectPreset(tab.id as typeof presetFilter)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-all border ${
                  presetFilter === tab.id
                    ? 'bg-[#C99A1C] text-[#07080A] border-[#C99A1C]'
                    : 'bg-white/[0.06] text-white/80 border-white/15 hover:bg-white/15'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 7/5 Interactive Stage + Live Zone Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Car Studio Canvas */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-[#0D0F14] aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[450px] shadow-2xl group flex-1">
              <StudioImage
                src="/images/hero-garage-hotspot.webp"
                alt="Sound Master Studio Crossover Interactive Upgrade Map"
                width={1280}
                height={720}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080A]/85 via-transparent to-[#07080A]/25 pointer-events-none" />

              {/* Top Left Studio Telemetry Pill */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono-tech text-[9px] sm:text-[10px] text-[#E8C868] flex items-center gap-1.5 sm:gap-2 max-w-[85%]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="truncate">F-10 STUDIO SPEC · TAP HOTSPOTS</span>
              </div>

            {/* Interactive Pulsing Gold Hotspot Pins */}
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
                        ? 'w-9 h-9 bg-[#C99A1C] text-[#07080A] ring-4 ring-[#C99A1C]/35 scale-110 shadow-[0_0_24px_rgba(201,154,28,0.8)]'
                        : 'w-7 h-7 bg-black/80 text-[#E8C868] border border-[#E8C868]/70 hover:scale-110 hover:bg-[#C99A1C] hover:text-[#07080A]'
                    }`}
                  >
                    {!isSelected && (
                      <span className="absolute inset-0 rounded-full animate-ping bg-[#E8C868]/35" />
                    )}
                    <Plus className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'rotate-45' : ''}`} />
                  </span>

                  <span
                    className={`hidden sm:inline-block absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap backdrop-blur-md transition-opacity ${
                      isSelected
                        ? 'bg-[#C99A1C] text-[#07080A] opacity-100 shadow-lg'
                        : 'bg-black/80 text-white border border-white/15 opacity-0 group-hover/pin:opacity-100'
                    }`}
                  >
                    {spot.label}
                  </span>
                </button>
              );
            })}

            {/* Bottom Quick Zone Strip (Clean Bar below Car on Mobile; Overlay on Tablet/Desktop) */}
              <div className="hidden sm:flex absolute inset-x-3 bottom-3 items-center gap-1.5 overflow-x-auto no-scrollbar">
                {VEHICLE_HOTSPOTS.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => setActivePinId(spot.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition-colors cursor-pointer ${
                      activePinId === spot.id
                        ? 'bg-[#C99A1C] text-[#07080A] font-bold'
                        : 'bg-black/65 text-white/80 border border-white/15 hover:bg-black/85'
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
                  className={`px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    activePinId === spot.id
                      ? 'bg-[#C99A1C] text-[#07080A] font-bold'
                      : 'bg-white/[0.06] text-white/80 border border-white/15'
                  }`}
                >
                  {spot.zoneTag}
                </button>
              ))}
            </div>
          </div>

          {/* Dark-Glass Hardware Inspector Card */}
          <div className="lg:col-span-5 rounded-3xl bg-white/[0.04] backdrop-blur-xl border border-white/15 p-5 sm:p-6 flex flex-col justify-between gap-5 shadow-2xl">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-full bg-[#C99A1C]/20 border border-[#C99A1C]/45 font-mono-tech text-[10px] font-semibold text-[#E8C868] uppercase">
                  Zone: {activeZone.zoneTag}
                </span>
                <span className="text-[11px] text-emerald-400 inline-flex items-center gap-1 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Zero-Splice Fit
                </span>
              </div>

              <div
                onClick={() => onSelectProduct(selectedProduct)}
                className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#16181E] border border-white/10 cursor-pointer group"
              >
                <StudioImage
                  src={selectedProduct.image}
                  alt={selectedProduct.title}
                  width={640}
                  height={400}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                />
                {selectedProduct.installTime && (
                  <span className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono-tech text-white">
                    {selectedProduct.installTime}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono-tech text-white/55 uppercase">
                  {selectedProduct.subCategory}
                </div>
                <h3
                  onClick={() => onSelectProduct(selectedProduct)}
                  className="font-display font-bold text-lg sm:text-xl text-white hover:text-[#E8C868] transition-colors cursor-pointer leading-snug"
                >
                  {selectedProduct.title}
                </h3>
                <p className="text-xs text-white/70 leading-relaxed line-clamp-2">
                  {selectedProduct.summary}
                </p>
              </div>

              {/* Compact Spec Highlights */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {Object.entries(selectedProduct.specs)
                  .slice(0, 2)
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="p-2.5 rounded-xl bg-white/[0.04] border border-white/10"
                    >
                      <div className="font-mono-tech text-[10px] text-[#E8C868] uppercase">
                        {k}
                      </div>
                      <div className="text-[11px] font-medium text-white/90 truncate mt-0.5">
                        {v}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-end justify-between">
                <div>
                  <div className="text-[11px] text-white/50">Studio Installed / COD Price</div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display font-bold text-2xl text-white tabular-nums">
                      {formatPKR(selectedProduct.price)}
                    </span>
                    {selectedProduct.compareAt && (
                      <span className="text-xs text-white/40 line-through tabular-nums">
                        {formatPKR(selectedProduct.compareAt)}
                      </span>
                    )}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono-tech text-emerald-300">
                  In Stock F-10
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => onQuickAdd(selectedProduct)}
                  className="py-3 px-4 rounded-full bg-[#C99A1C] hover:bg-[#dfa924] text-[#07080A] font-display font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  Add Zone Upgrade
                </button>
                <button
                  onClick={() => onSelectProduct(selectedProduct)}
                  className="py-3 px-4 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  Full Specs
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={onBookStudio}
                className="w-full py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-[11px] text-white/75 flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {activeZone.preset === 'audio' ? (
                  <Volume2 className="w-3.5 h-3.5 text-[#E8C868]" />
                ) : activeZone.preset === 'tech' ? (
                  <Cpu className="w-3.5 h-3.5 text-[#E8C868]" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#E8C868]" />
                )}
                Book Complete Multi-Zone Fitment at F-10 Markaz Bay
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
