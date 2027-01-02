import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Cpu,
  ShieldCheck,
  Sliders,
  Volume2,
  Wrench,
} from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import { Product, ProductVariant } from '../types';
import { formatPKR } from '../utils/format';
import { StudioImage } from './StudioImage';

interface CabinConfiguratorProps {
  hideHeader?: boolean;
  onAddConfigured: (
    items: { product: Product; variant: ProductVariant; mode: 'cod' | 'f10-install' }[]
  ) => void;
  onBookStudio: () => void;
}

interface BuildPlatform {
  id: string;
  label: string;
  tag: string;
  heroImage: string;
  panelId: string;
  matsId: string;
}

const BUILD_PLATFORMS: BuildPlatform[] = [
  {
    id: 'haval-h6',
    label: 'Haval H6 HEV / PHEV',
    tag: '2021–2027 · Hybrid SUV',
    heroImage: '/images/hero-cabin.webp',
    panelId: 'sm-byd-carplay-aibox',
    matsId: 'sm-haval-h6-tpe-mats',
  },
  {
    id: 'byd-atto3',
    label: 'BYD Atto 3 / Shark 6',
    tag: '2024–2027 · EV & PHEV',
    heroImage: '/images/product-ambient-interior.webp',
    panelId: 'sm-byd-carplay-aibox',
    matsId: 'sm-byd-atto3-tpe-pack',
  },
  {
    id: 'lc200',
    label: 'Land Cruiser LC200',
    tag: '2016–2021 · 4x4 Flagship',
    heroImage: '/images/product-panel-kit.webp',
    panelId: 'sm-lc200-tesla-panel',
    matsId: 'sm-fortuner-legender-kit',
  },
  {
    id: 'civic-xi',
    label: 'Honda Civic XI / RS',
    tag: '2022–2026 · Sedan',
    heroImage: '/images/hero-cabin.webp',
    panelId: 'sm-civic-xi-android',
    matsId: 'sm-air-press-visors',
  },
];

const DSP_PRESETS = [
  {
    id: 'studio',
    name: '48-Band Studio DSP',
    desc: 'Crisp stage height + balanced sub-bass tailored for Islamabad drives',
    bars: [68, 84, 72, 90, 78, 86, 64, 74, 88, 92, 80, 70],
  },
  {
    id: 'vocal',
    name: 'Acoustic Vocal Stage',
    desc: 'Driver-focused time alignment with ultra-clear mid-range detail',
    bars: [45, 58, 76, 94, 88, 82, 74, 68, 62, 54, 48, 42],
  },
  {
    id: 'stock',
    name: 'Stock Factory Speakers',
    desc: 'Flat compressed response with door rattle at >60% volume',
    bars: [28, 35, 42, 48, 44, 36, 30, 26, 24, 22, 18, 16],
  },
];

export const CabinConfigurator: React.FC<CabinConfiguratorProps> = ({
  hideHeader = false,
  onAddConfigured,
  onBookStudio,
}) => {
  const [platformId, setPlatformId] = useState('haval-h6');
  const [includeInfotainment, setIncludeInfotainment] = useState(true);
  const [includeAudioDsp, setIncludeAudioDsp] = useState(true);
  const [includeDashcam, setIncludeDashcam] = useState(true);
  const [includeArmor, setIncludeArmor] = useState(true);
  const [includeAmbient, setIncludeAmbient] = useState(false);
  const [fulfillment, setFulfillment] = useState<'f10-install' | 'cod'>('f10-install');
  const [dspPresetId, setDspPresetId] = useState('studio');

  const platform = BUILD_PLATFORMS.find((p) => p.id === platformId) || BUILD_PLATFORMS[0];
  const dspPreset = DSP_PRESETS.find((d) => d.id === dspPresetId) || DSP_PRESETS[0];

  const selectedModules = useMemo(() => {
    const list: { key: string; label: string; product: Product; variant: ProductVariant; mins: number }[] = [];

    if (includeInfotainment) {
      const p = PRODUCTS.find((x) => x.id === platform.panelId) || PRODUCTS[1];
      const v = p.variants[p.variants.length - 1];
      list.push({ key: 'infotainment', label: 'Smart Cabin Interface', product: p, variant: v, mins: 35 });
    }
    if (includeAudioDsp) {
      const p = PRODUCTS.find((x) => x.id === 'sm-dsp-amp-8ch') || PRODUCTS[0];
      const v = p.variants[0];
      list.push({ key: 'audio-dsp', label: 'A8 Pro 8-Ch DSP Amp', product: p, variant: v, mins: 60 });
    }
    if (includeDashcam) {
      const p = PRODUCTS.find((x) => x.id === 'sm-onkyo-4k-dashcam') || PRODUCTS[0];
      const v = p.variants[1] || p.variants[0];
      list.push({ key: 'dashcam', label: '4K Non-Cut OBD Dashcam', product: p, variant: v, mins: 25 });
    }
    if (includeArmor) {
      const p = PRODUCTS.find((x) => x.id === platform.matsId) || PRODUCTS[2];
      const v = p.variants[p.variants.length - 1];
      list.push({ key: 'armor', label: 'Precision Protection', product: p, variant: v, mins: 10 });
    }
    if (includeAmbient) {
      const p = PRODUCTS.find((x) => x.id === 'sm-ambient-symphony-18') || PRODUCTS.find((x) => x.id === 'sm-fiber-ambient-kit') || PRODUCTS[0];
      const v = p.variants[0];
      list.push({ key: 'ambient', label: '18-in-1 Acrylic Ambient', product: p, variant: v, mins: 60 });
    }

    return list;
  }, [platform, includeInfotainment, includeAudioDsp, includeDashcam, includeArmor, includeAmbient]);

  const totalPrice = selectedModules.reduce((acc, m) => acc + m.variant.price, 0);
  const totalMins = selectedModules.reduce((acc, m) => acc + m.mins, 0);

  const modulesOptions = [
    {
      id: 'infotainment',
      active: includeInfotainment,
      toggle: () => setIncludeInfotainment((v) => !v),
      title: platform.id === 'lc200' || platform.id === 'civic-xi' ? '2K QLED Multimedia Panel' : 'Snapdragon Wireless CarPlay AI Box',
      spec: 'Zero wire-cut · Retains OEM controls',
      price: (PRODUCTS.find((x) => x.id === platform.panelId) || PRODUCTS[1]).variants.slice(-1)[0].price,
    },
    {
      id: 'audio-dsp',
      active: includeAudioDsp,
      toggle: () => setIncludeAudioDsp((v) => !v),
      title: 'Sound Master A8 Pro 8-Ch DSP Amp',
      spec: '31-Band RTA calibrated · Pin-to-pin T-harness',
      price: (PRODUCTS.find((x) => x.id === 'sm-dsp-amp-8ch') || PRODUCTS[0]).variants[0].price,
    },
    {
      id: 'dashcam',
      active: includeDashcam,
      toggle: () => setIncludeDashcam((v) => !v),
      title: 'Onkyo 4K Dual Dashcam + OBD Kit',
      spec: 'Supercapacitor · 24H Parking Mode',
      price: (PRODUCTS.find((x) => x.id === 'sm-onkyo-4k-dashcam') || PRODUCTS[0]).variants.slice(-1)[0].price,
    },
    {
      id: 'armor',
      active: includeArmor,
      toggle: () => setIncludeArmor((v) => !v),
      title: platform.id === 'lc200' ? 'Legender Sequential Bi-LED Kit' : 'Laser-Fit 3D TPE Protection Set',
      spec: platform.id === 'lc200' ? 'Direct OEM Socket · IP67' : 'Odorless 3.5mm TPE · Exact Mold',
      price: (PRODUCTS.find((x) => x.id === platform.matsId) || PRODUCTS[2]).variants.slice(-1)[0].price,
    },
    {
      id: 'ambient',
      active: includeAmbient,
      toggle: () => setIncludeAmbient((v) => !v),
      title: '18-in-1 Symphony Acrylic Ambient',
      spec: 'Fuse-tap safe · 64-color app sync',
      price: (PRODUCTS.find((x) => x.id === 'sm-ambient-symphony-18') || PRODUCTS[0]).variants[0].price,
    },
  ];

  return (
    <section className={`bg-[#F5F7FA] ${hideHeader ? 'pt-4 pb-12' : 'py-14 border-b border-[#E5E7EB]'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Heading + Platform Selector */}
        <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4`}>
          {!hideHeader && (
            <div className="space-y-1.5 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.16em] text-[#15803D] font-bold">
                <Sliders className="w-3.5 h-3.5" />
                Studio Build Configurator
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#111827] tracking-tight">
                Configure Your Vehicle Build
              </h2>
              <p className="text-xs sm:text-sm text-[#4B5563]">
                Pick your vehicle, toggle upgrades on or off, preview F-10 bay time, and lock your zero-splice build.
              </p>
            </div>
          )}

          {/* Platform Pills (wrap cleanly so zero right-edge clipping) */}
          <div className="flex flex-wrap items-center gap-2">
            {BUILD_PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPlatformId(p.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  platformId === p.id
                    ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                    : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Split Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Cols: Visual Stage + Live Acoustic DSP Soundstage */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="relative rounded-3xl overflow-hidden bg-[#111827] border border-[#E5E7EB] aspect-[16/10] flex flex-col justify-between p-5 sm:p-6 text-white shadow-sm">
              <StudioImage
                src={platform.heroImage}
                alt={platform.label}
                width={1000}
                height={625}
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/90 via-[#111827]/25 to-[#111827]/45" />

              {/* Top Telemetry Bar */}
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-white/95 text-[#111827] font-mono-tech text-[11px] font-bold shadow-xs">
                  {platform.label} · {platform.tag}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#15803D] font-mono-tech text-[11px] text-white font-bold shadow-xs">
                  0 WIRES CUT · 3S / EV SAFE
                </span>
              </div>

              {/* Bottom Active Chips */}
              <div className="relative flex flex-wrap gap-2">
                {selectedModules.map((m) => (
                  <span
                    key={m.key}
                    className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-medium text-white"
                  >
                    ✓ {m.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Clean Light Acoustic Studio DSP Soundstage Bar */}
            <div className="p-5 sm:p-6 rounded-3xl bg-white text-[#111827] border border-[#E5E7EB] shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] border border-[#15803D]/25 flex items-center justify-center shrink-0">
                    <Volume2 className="w-4 h-4 text-[#15803D]" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm text-[#111827]">
                      Acoustic Studio — Live DSP Stage Preview
                    </div>
                    <div className="text-[11px] text-[#6B7280]">{dspPreset.desc}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {DSP_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setDspPresetId(preset.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        dspPresetId === preset.id
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#F5F7FA] text-[#374151] hover:bg-[#E5E7EB]'
                      }`}
                    >
                      {preset.id === 'studio' ? '48-Band DSP' : preset.id === 'vocal' ? 'Vocal' : 'Stock'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Animated Equalizer Spectrum (Light Surface + Emerald Bars) */}
              <div className="h-14 flex items-end gap-1.5 pt-2 px-1">
                {dspPreset.bars.map((height, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 rounded-t-md transition-all duration-500 ${
                      dspPresetId === 'stock'
                        ? 'bg-[#D1D5DB]'
                        : 'bg-gradient-to-t from-[#15803D] to-[#4ADE80] animate-eq'
                    }`}
                    style={{
                      height: `${height}%`,
                      animationDelay: `${idx * 90}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Interactive Module Toggles & Total */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-mono-tech font-bold uppercase tracking-wider text-[#15803D]">
                Select Upgrade Modules
              </div>
              {modulesOptions.map((mod) => (
                <button
                  key={mod.id}
                  onClick={mod.toggle}
                  className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    mod.active
                      ? 'bg-[#F0FDF4]/60 border-[#15803D] shadow-xs'
                      : 'bg-[#F8F9FA] border-[#E5E7EB] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                        mod.active
                          ? 'bg-[#15803D] border-[#15803D] text-white'
                          : 'bg-white border-[#D1D5DB]'
                      }`}
                    >
                      {mod.active && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#111827] truncate">
                        {mod.title}
                      </div>
                      <div className="text-[11px] text-[#6B7280] mt-0.5">{mod.spec}</div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums text-[#111827] shrink-0">
                    {formatPKR(mod.price)}
                  </div>
                </button>
              ))}
            </div>

            {/* Fulfillment + Telemetry Summary */}
            <div className="space-y-4 pt-4 border-t border-[#E5E7EB]">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFulfillment('f10-install')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    fulfillment === 'f10-install'
                      ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D]'
                      : 'bg-white border-[#E5E7EB] text-[#111827]'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  F-10 Bay Install
                </button>
                <button
                  onClick={() => setFulfillment('cod')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    fulfillment === 'cod'
                      ? 'bg-[#15803D] border-[#15803D] text-white'
                      : 'bg-white border-[#E5E7EB] text-[#111827]'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Courier Dispatch
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#15803D]" />
                  Est. F-10 Bay Time: <strong className="text-[#111827]">{totalMins} mins</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  1-Yr Warranty
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Configured Total ({selectedModules.length} items)
                </span>
                <span className="font-display font-bold text-2xl text-[#15803D] tabular-nums">
                  {formatPKR(totalPrice)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  disabled={selectedModules.length === 0}
                  onClick={() =>
                    onAddConfigured(
                      selectedModules.map((m) => ({
                        product: m.product,
                        variant: m.variant,
                        mode: fulfillment,
                      }))
                    )
                  }
                  className="py-3.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-40 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  Add Build to Cart
                </button>
                <button
                  onClick={onBookStudio}
                  className="py-3.5 px-4 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#15803D] text-[#111827] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                >
                  Reserve F-10 Slot
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
