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
    <section className="bg-white py-16 lg:py-24 border-b border-[#E5E5EA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.18em] text-[#8F6A05] font-semibold">
              <Sliders className="w-3.5 h-3.5" />
              Porsche-Style Studio Configurator
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#141416] tracking-tight">
              Configure Your Vehicle Build
            </h2>
            <p className="text-sm text-[#6E6E73]">
              Pick your vehicle, toggle upgrades on or off, preview F-10 bay time, and lock your exact zero-splice build in one click.
            </p>
          </div>

          {/* Platform Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {BUILD_PLATFORMS.map((p) => (
              <button
                key={p.id}
                onClick={() => setPlatformId(p.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  platformId === p.id
                    ? 'bg-[#141416] text-white border-[#141416]'
                    : 'bg-[#F5F5F7] text-[#141416] border-[#E5E5EA] hover:border-[#141416]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Split Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Cols: Visual Stage + Live Acoustic DSP Soundstage */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="relative rounded-3xl overflow-hidden bg-[#07080A] border border-[#E5E5EA] aspect-[16/10] flex flex-col justify-between p-6 text-white">
              <StudioImage
                src={platform.heroImage}
                alt={platform.label}
                width={1000}
                height={625}
                className="absolute inset-0 w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080A]/90 via-[#07080A]/25 to-[#07080A]/50" />

              {/* Top Telemetry Bar */}
              <div className="relative flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 font-mono-tech text-[11px] text-[#E8C868]">
                  {platform.label} · {platform.tag}
                </span>
                <span className="px-3 py-1 rounded-full bg-emerald-950/80 backdrop-blur-md border border-emerald-500/40 font-mono-tech text-[11px] text-emerald-300">
                  0 WIRES CUT · 3S / EV SAFE
                </span>
              </div>

              {/* Bottom Active Chips */}
              <div className="relative flex flex-wrap gap-2">
                {selectedModules.map((m) => (
                  <span
                    key={m.key}
                    className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-medium text-white"
                  >
                    ✓ {m.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Acoustic Studio DSP Soundstage Bar (Honoring "SOUND MASTER" Heritage) */}
            <div className="p-5 sm:p-6 rounded-3xl bg-[#07080A] text-white border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#C99A1C]/15 border border-[#C99A1C]/40 flex items-center justify-center">
                    <Volume2 className="w-4 h-4 text-[#E8C868]" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-sm">
                      Acoustic Studio — Live DSP Stage Preview
                    </div>
                    <div className="text-[11px] text-white/60">{dspPreset.desc}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {DSP_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setDspPresetId(preset.id)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                        dspPresetId === preset.id
                          ? 'bg-[#C99A1C] text-[#07080A]'
                          : 'bg-white/10 text-white/75 hover:bg-white/20'
                      }`}
                    >
                      {preset.id === 'studio' ? '48-Band DSP' : preset.id === 'vocal' ? 'Vocal' : 'Stock'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Animated Equalizer Spectrum */}
              <div className="h-14 flex items-end gap-1.5 pt-2 px-1">
                {dspPreset.bars.map((height, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 rounded-t-md transition-all duration-500 ${
                      dspPresetId === 'stock'
                        ? 'bg-white/25'
                        : 'bg-gradient-to-t from-[#C99A1C] to-[#E8C868] animate-eq'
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
          <div className="lg:col-span-5 p-6 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-xs font-mono-tech uppercase tracking-wider text-[#6E6E73]">
                Select Upgrade Modules
              </div>
              {modulesOptions.map((mod) => (
                <button
                  key={mod.id}
                  onClick={mod.toggle}
                  className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    mod.active
                      ? 'bg-white border-[#141416] shadow-xs'
                      : 'bg-white/50 border-[#E5E5EA] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 border ${
                        mod.active
                          ? 'bg-[#0F766E] border-[#0F766E] text-white'
                          : 'bg-white border-[#C7C7CC]'
                      }`}
                    >
                      {mod.active && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-[#141416] truncate">
                        {mod.title}
                      </div>
                      <div className="text-[11px] text-[#6E6E73] mt-0.5">{mod.spec}</div>
                    </div>
                  </div>
                  <div className="text-xs sm:text-sm font-bold tabular-nums text-[#141416] shrink-0">
                    {formatPKR(mod.price)}
                  </div>
                </button>
              ))}
            </div>

            {/* Fulfillment + Telemetry Summary */}
            <div className="space-y-4 pt-4 border-t border-[#E5E5EA]">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setFulfillment('f10-install')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    fulfillment === 'f10-install'
                      ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                      : 'bg-white border-[#E5E5EA] text-[#141416]'
                  }`}
                >
                  <Wrench className="w-3.5 h-3.5" />
                  F-10 Bay Install
                </button>
                <button
                  onClick={() => setFulfillment('cod')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                    fulfillment === 'cod'
                      ? 'bg-[#141416] border-[#141416] text-white'
                      : 'bg-white border-[#E5E5EA] text-[#141416]'
                  }`}
                >
                  <Cpu className="w-3.5 h-3.5" />
                  Nationwide COD
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-[#6E6E73]">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#8F6A05]" />
                  Est. F-10 Bay Time: <strong className="text-[#141416]">{totalMins} mins</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-[#0F766E] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  1-Yr Warranty
                </span>
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Configured Total ({selectedModules.length} items)
                </span>
                <span className="font-display font-bold text-2xl text-[#141416] tabular-nums">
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
                  className="py-3.5 px-4 rounded-full bg-[#141416] hover:bg-[#8F6A05] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  Add Build to Bag
                </button>
                <button
                  onClick={onBookStudio}
                  className="py-3.5 px-4 rounded-full bg-white border border-[#E5E5EA] hover:border-[#141416] text-[#141416] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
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
