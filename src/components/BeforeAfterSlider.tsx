import React, { useState } from 'react';
import { MoveHorizontal, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { StudioImage } from './StudioImage';

interface ComparisonMode {
  id: 'cabin' | 'optics';
  label: string;
  title: string;
  subtitle: string;
  image: string;
  beforeLabel: string;
  afterLabel: string;
  afterSpecs: { label: string; value: string }[];
}

const MODES: ComparisonMode[] = [
  {
    id: 'cabin',
    label: 'Smart Cabin Studio',
    title: 'Factory Stock vs. Sound Master QLED Atelier',
    subtitle:
      'Drag the titanium slider to compare dull OEM infotainment against flush 2K QLED Wireless CarPlay + acrylic ambient integration—installed with zero cut wires.',
    image: '/images/hero-cabin.webp',
    beforeLabel: 'Stock Factory Dash (Wired / Limited UI)',
    afterLabel: 'Sound Master QLED + Acrylic Ambient',
    afterSpecs: [
      { label: 'Wiring Standard', value: '100% Pin-to-Pin OEM Coupler' },
      { label: 'Response Time', value: '< 3s Wireless CarPlay Boot' },
      { label: 'Audio Stage', value: '48-Band Studio DSP Output' },
    ],
  },
  {
    id: 'optics',
    label: 'Bi-LED Night Optics',
    title: 'Scattered Halogen vs. 3.0" Laser Optical Cutoff',
    subtitle:
      'Built for M-1/M-2 motorways and northern mountain passes: 3x brighter daylight beam projection with a razor-flat horizontal cutoff that never blinds oncoming traffic.',
    image: '/images/product-lighting-4x4.webp',
    beforeLabel: 'Dim Stock Halogen (Glare & Poor Throw)',
    afterLabel: 'Sound Master 3.0" Bi-LED Matrix',
    afterSpecs: [
      { label: 'Color Spectrum', value: '6000K Pure Daylight White' },
      { label: 'Module Protection', value: 'IP68 Sealed + CAN-Bus Safe' },
      { label: 'Warranty', value: '1-Year Studio Replacement' },
    ],
  },
];

export const BeforeAfterSlider: React.FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const [activeModeId, setActiveModeId] = useState<'cabin' | 'optics'>('cabin');
  const [sliderPct, setSliderPct] = useState(62);

  const mode = MODES.find((m) => m.id === activeModeId) || MODES[0];

  return (
    <section className="bg-[#07080A] text-white py-16 lg:py-24 border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Top Row: Title + Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8C868]">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Studio Engineering
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl tracking-tight">
              {mode.title}
            </h2>
            <p className="text-sm text-white/70 leading-relaxed">{mode.subtitle}</p>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white/10 border border-white/15 self-start">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => {
                  setActiveModeId(m.id);
                  setSliderPct(62);
                }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeModeId === m.id
                    ? 'bg-[#C99A1C] text-[#07080A]'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Split Comparison Viewport */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8">
            <div className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden border border-white/15 bg-[#111317] select-none shadow-2xl">
              {/* AFTER Layer (Full Crisp Studio View) */}
              <StudioImage
                src={mode.image}
                alt={mode.afterLabel}
                width={1280}
                height={800}
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* BEFORE Layer (Clipped Left Side — Muted/Desaturated Factory Look) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              >
                <StudioImage
                  src={mode.image}
                  alt={mode.beforeLabel}
                  width={1280}
                  height={800}
                  className="absolute inset-0 w-full h-full object-cover grayscale brightness-50 contrast-75 blur-[1.5px]"
                />
                <div className="absolute inset-0 bg-black/25" />
              </div>

              {/* Corner Labels (Zero Overlap on Mobile) */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 max-w-[43%] truncate px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-medium text-white/85">
                {mode.beforeLabel}
              </div>
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 max-w-[45%] truncate px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#07080A]/85 backdrop-blur-md border border-[#C99A1C]/50 text-[10px] sm:text-[11px] font-semibold text-[#E8C868]">
                {mode.afterLabel}
              </div>

              {/* Vertical Titanium Divider + Handle */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[#E8C868] shadow-[0_0_16px_rgba(232,200,104,0.8)] pointer-events-none"
                style={{ left: `${sliderPct}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#07080A] border-2 border-[#E8C868] text-[#E8C868] flex items-center justify-center shadow-xl">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              {/* Accessible Range Overlay */}
              <input
                type="range"
                min={8}
                max={92}
                value={sliderPct}
                onChange={(e) => setSliderPct(Number(e.target.value))}
                aria-label="Drag to compare before and after Sound Master upgrade"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
              />
            </div>
          </div>

          {/* Right: Live Engineering Telemetry */}
          <div className="lg:col-span-4 space-y-5">
            <div className="space-y-3">
              {mode.afterSpecs.map((spec) => (
                <div
                  key={spec.label}
                  className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1"
                >
                  <div className="text-[11px] uppercase tracking-wider text-white/50 font-semibold">
                    {spec.label}
                  </div>
                  <div className="text-sm font-display font-bold text-white flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5 text-[#E8C868]" />
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#0F766E]/15 border border-[#0F766E]/40 flex items-start gap-3 text-xs text-white/85">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Every electronic upgrade at F-10 Markaz is reversible back to stock in 20 minutes with zero dealership warranty risk.
              </span>
            </div>

            <button
              onClick={onExplore}
              className="w-full py-3.5 px-6 rounded-full bg-white hover:bg-[#E8C868] text-[#07080A] font-display font-bold text-sm transition-colors cursor-pointer"
            >
              Explore Verified Hardware
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
