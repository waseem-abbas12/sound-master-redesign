import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  Cpu,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  Wrench,
} from 'lucide-react';
import { GarageSelection, Product, ProductVariant, VehicleOption } from '../types';
import { calcDiscountPct, formatPKR } from '../utils/format';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  products: Product[];
  vehicles: VehicleOption[];
  garage: GarageSelection | null;
  onBack: () => void;
  onOpenGarage: () => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    fulfillment: 'cod' | 'f10-install',
    audioTrim?: string
  ) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  products,
  vehicles,
  garage,
  onBack,
  onOpenGarage,
  onAddToCart,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0]?.id || '');
  const [activeImage, setActiveImage] = useState(product.gallery[0] || product.image);
  const [fulfillment, setFulfillment] = useState<'cod' | 'f10-install'>('cod');
  const [audioTrim, setAudioTrim] = useState<string>('Standard Audio');

  // Reset selected variant, image & trim whenever user switches product via cross-sell or search
  useEffect(() => {
    setSelectedVariantId(product.variants[0]?.id || '');
    setActiveImage(product.gallery[0] || product.image);
    setAudioTrim('Standard Audio');
  }, [product.id, product.image, product.gallery, product.variants]);

  const selectedVariant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) || product.variants[0],
    [product, selectedVariantId]
  );

  // Merge base specs with dynamic variant specs (Single Source of Truth — zero contradictions)
  const liveSpecs = useMemo(
    () => ({
      ...product.specs,
      ...(selectedVariant.specsOverride || {}),
      SKU: selectedVariant.sku,
    }),
    [product.specs, selectedVariant]
  );

  const discount = calcDiscountPct(selectedVariant.price, selectedVariant.compareAt);

  const isExactFit =
    garage &&
    (product.compatibleVehicles === 'universal' ||
      product.compatibleVehicles.includes(garage.vehicleId));

  const compatibleModelsText = useMemo(() => {
    if (product.compatibleVehicles === 'universal') return 'All Modern Vehicles (Universal Fit)';
    const labels = product.compatibleVehicles.map((id) => {
      const v = vehicles.find((veh) => veh.id === id);
      return v ? `${v.make} ${v.model} (${v.years})` : id;
    });
    if (labels.length <= 4) return labels.join(' · ');
    return `${labels.slice(0, 4).join(' · ')} +${labels.length - 4} more`;
  }, [product.compatibleVehicles, vehicles]);

  // Strict Vehicle + Price Guardrail Cross-Sells (never show Rs.185k screens on Cultus mats!)
  const matchedCrossSells = useMemo(() => {
    return products.filter((p) => {
      if (p.id === product.id) return false;
      if (product.pdpType === 'fitment' && p.price > product.price * 3.5 && p.price > 50000) {
        return false;
      }
      if (garage) {
        return (
          p.compatibleVehicles === 'universal' ||
          p.compatibleVehicles.includes(garage.vehicleId)
        );
      }
      if (product.compatibleVehicles !== 'universal') {
        return (
          p.compatibleVehicles === 'universal' ||
          p.compatibleVehicles.some((v) => product.compatibleVehicles.includes(v))
        );
      }
      return true;
    }).slice(0, 3);
  }, [product, products, garage]);

  const whatsappHref = `https://wa.me/923444555572?text=${encodeURIComponent(
    `Assalam-o-Alaikum Sound Master, I want to verify fitment for: ${product.title} (${selectedVariant.label}, SKU: ${selectedVariant.sku})${
      garage ? ` — My Car: ${garage.make} ${garage.model} · ${garage.generation}` : ''
    }`
  )}`;

  return (
    <div className="bg-white">
      {/* Breadcrumb Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-[#E5E5EA]/70">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#6E6E73] hover:text-[#161618] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {product.subCategory}
        </button>
        <span className="text-[11px] font-mono text-[#6E6E73]">SKU: {selectedVariant.sku}</span>
      </div>

      {/* Above-the-Fold 55/45 Studio Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Left: 55% Gallery Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square sm:aspect-[4/3] rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] overflow-hidden flex items-center justify-center p-6">
            <img
              src={activeImage}
              alt={product.title}
              className="w-full h-full object-contain"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#0B0C0E] text-white text-xs font-semibold">
                {product.badge}
              </span>
            )}
            {discount && (
              <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold tabular-nums">
                Save {discount}%
              </span>
            )}
          </div>

          {product.gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-2xl bg-[#F5F5F7] border p-1.5 overflow-hidden shrink-0 cursor-pointer transition-all ${
                    activeImage === img
                      ? 'border-[#161618] ring-2 ring-[#161618]/15'
                      : 'border-[#E5E5EA] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover rounded-xl" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: 45% Buy Box */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* Fitment Banner */}
            {garage ? (
              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
                  isExactFit
                    ? 'bg-[#F0FDFA] border-[#0F766E]/30 text-[#0F766E]'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-center gap-2.5 text-xs font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {isExactFit
                      ? `Verified Fit for Your ${garage.make} ${garage.model} · ${garage.generation}`
                      : `Does not match your saved ${garage.make} ${garage.model}`}
                  </span>
                </div>
                <button
                  onClick={onOpenGarage}
                  className="text-[11px] font-semibold underline shrink-0 cursor-pointer"
                >
                  Change
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenGarage}
                className="w-full p-3.5 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] hover:border-[#161618] text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="text-xs font-medium text-[#161618]">
                  Check exact fitment for your vehicle ({compatibleModelsText})
                </span>
                <span className="text-xs font-semibold text-[#15803D] shrink-0 ml-2">
                  Select Car →
                </span>
              </button>
            )}

            {/* Single Clean H1 Title & Price */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#15803D]">
                {product.brand}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#161618] tracking-tight mt-1">
                {product.title}
              </h1>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-2xl sm:text-3xl font-bold text-[#161618] tabular-nums">
                  {formatPKR(selectedVariant.price)}
                </span>
                {selectedVariant.compareAt && (
                  <span className="text-base text-[#6E6E73] line-through tabular-nums">
                    {formatPKR(selectedVariant.compareAt)}
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6E73]">
                <span className="inline-flex items-center gap-1 text-[#0F766E] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {product.warrantyLabel}
                </span>
                {product.installTime && (
                  <span>· {product.installTime}</span>
                )}
              </div>
            </div>

            <p className="text-sm text-[#6E6E73] leading-relaxed">{product.summary}</p>

            {/* Variant Radio Cards (Apple-Style) */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                Select Configuration
              </label>
              <div className="grid grid-cols-1 gap-2.5">
                {product.variants.map((v) => {
                  const active = v.id === selectedVariant.id;
                  return (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        active
                          ? 'border-[#161618] bg-[#F5F5F7]/70 ring-1 ring-[#161618]'
                          : 'border-[#E5E5EA] bg-white hover:border-[#161618]/40'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#161618]">{v.label}</div>
                        <div className="text-xs text-[#6E6E73] mt-0.5">{v.sublabel}</div>
                      </div>
                      <div className="text-sm font-bold tabular-nums text-[#161618] shrink-0">
                        {formatPKR(v.price)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Compatibility Pre-Check (Crutchfield Pattern for Tech Panels) */}
            {product.hasAudioTrimCheck && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  Factory Audio / Camera System
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Standard Audio', 'Factory JBL / 360° Cam'].map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setAudioTrim(opt)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-medium border text-center transition-all cursor-pointer ${
                        audioTrim === opt
                          ? 'bg-[#161618] text-white border-[#161618]'
                          : 'bg-white text-[#161618] border-[#E5E5EA] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#6E6E73]">
                  We include the matching CAN-bus decoder &amp; OEM coupler for your exact trim.
                </p>
              </div>
            )}

            {/* Fulfillment Mode Toggle */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                Fulfillment Option
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => setFulfillment('cod')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    fulfillment === 'cod'
                      ? 'border-[#161618] bg-[#F5F5F7] ring-1 ring-[#161618]'
                      : 'border-[#E5E5EA] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
                    <Truck className="w-3.5 h-3.5 text-[#15803D]" />
                    Nationwide Delivery
                  </div>
                  <div className="text-[11px] text-[#6E6E73] mt-1">
                    2–4 Days · Weight-calculated ({product.weightKg ?? 1.2}kg)
                  </div>
                </button>

                <button
                  onClick={() => setFulfillment('f10-install')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    fulfillment === 'f10-install'
                      ? 'border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]'
                      : 'border-[#E5E5EA] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
                    <Wrench className="w-3.5 h-3.5 text-[#0F766E]" />
                    F-10 Islamabad Install
                  </div>
                  <div className="text-[11px] text-[#6E6E73] mt-1">
                    Zero-wire-cut bay fitting at F-10 Markaz
                  </div>
                </button>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={() =>
                  onAddToCart(
                    product,
                    selectedVariant,
                    fulfillment,
                    product.hasAudioTrimCheck ? audioTrim : undefined
                  )
                }
                className="w-full py-4 px-6 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-display font-semibold text-sm sm:text-base transition-colors cursor-pointer shadow-sm"
              >
                {fulfillment === 'f10-install'
                  ? `Book F-10 Install & Add — ${formatPKR(selectedVariant.price)}`
                  : `Add to Bag — ${formatPKR(selectedVariant.price)}`}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 px-6 rounded-full border border-[#E5E5EA] hover:border-[#161618] text-[#161618] font-medium text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#0F766E]" />
                Verify Fitment with an F-10 Technician (0344-4555572)
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Pillar Trust Strip */}
      <section className="border-y border-[#E5E5EA] bg-[#F5F5F7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#161618]">Zero-Splice OEM Couplers</div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                3S &amp; EV battery warranty stays intact
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Cpu className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#161618]">Spec-Truth Standard</div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                Verified chipset &amp; RAM printed on invoice
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Package className="w-5 h-5 text-[#161618] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#161618]">Pre-Dispatch Video Check</div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                15s WhatsApp bench-test before courier pickup
              </div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-[#161618]">7-Day Fitment Guarantee</div>
              <div className="text-[11px] text-[#6E6E73] mt-0.5">
                Free swap if our guide ever mismatches
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Blueprint A vs Blueprint B Deep Sections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Verified Spec Truth Table + Highlights */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="font-display font-bold text-xl text-[#161618]">
                Verified Technical Specifications
              </h2>
              <p className="text-xs text-[#6E6E73] mt-1">
                Dynamically synced to your selected configuration ({selectedVariant.label}).
              </p>
            </div>

            <div className="rounded-2xl border border-[#E5E5EA] overflow-hidden divide-y divide-[#E5E5EA]">
              {Object.entries(liveSpecs).map(([k, v], idx) => (
                <div
                  key={k}
                  className={`grid grid-cols-1 sm:grid-cols-3 px-4 py-3 text-xs sm:text-sm ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F5F7]/60'
                  }`}
                >
                  <div className="font-semibold text-[#6E6E73]">{k}</div>
                  <div className="sm:col-span-2 font-medium text-[#161618] mt-0.5 sm:mt-0">
                    {v}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <h3 className="font-display font-bold text-base text-[#161618]">
                Why Discerning Owners Choose This Upgrade
              </h3>
              <ul className="space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-sm text-[#161618]">
                    <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: What's In The Box OR Material Comparison Matrix */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-4">
              <div className="flex items-center gap-2">
                <Box className="w-5 h-5 text-[#15803D]" />
                <h3 className="font-display font-bold text-lg text-[#161618]">
                  What&apos;s Included in the Box
                </h3>
              </div>
              <ul className="space-y-2.5">
                {product.inTheBox.map((item, i) => (
                  <li
                    key={item}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#E5E5EA] text-xs sm:text-sm font-medium text-[#161618]"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#161618] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Blueprint B: TPE vs 9D Material Comparison */}
            {product.pdpType === 'fitment' && (
              <div className="p-6 rounded-3xl bg-white border border-[#E5E5EA] space-y-3">
                <h3 className="font-display font-bold text-base text-[#161618]">
                  3D TPE vs. 9D Leatherette Comparison
                </h3>
                <div className="text-xs divide-y divide-[#E5E5EA]">
                  <div className="grid grid-cols-3 py-2 font-semibold text-[#6E6E73]">
                    <span>Feature</span>
                    <span className="text-[#161618]">3D TPE</span>
                    <span className="text-[#161618]">9D Stitched</span>
                  </div>
                  <div className="grid grid-cols-3 py-2.5">
                    <span className="text-[#6E6E73]">Cleaning</span>
                    <span className="font-medium text-[#0F766E]">30s Hose Rinse</span>
                    <span>Damp Wipe</span>
                  </div>
                  <div className="grid grid-cols-3 py-2.5">
                    <span className="text-[#6E6E73]">45°C Odor</span>
                    <span className="font-medium text-[#0F766E]">Zero Smell</span>
                    <span>Low-Odor PU</span>
                  </div>
                  <div className="grid grid-cols-3 py-2.5">
                    <span className="text-[#6E6E73]">Best For</span>
                    <span>Monsoon &amp; Daily</span>
                    <span>Chauffeur Luxury</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Strictly Matched Cross-Sells */}
        {matchedCrossSells.length > 0 && (
          <div className="pt-8 border-t border-[#E5E5EA]">
            <div className="mb-6">
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[#161618]">
                {garage
                  ? `Verified Companion Upgrades for Your ${garage.make} ${garage.model}`
                  : 'Precision-Matched Companion Upgrades'}
              </h2>
              <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
                Filtered strictly by compatible vehicle fitment and logical upgrade tier.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {matchedCrossSells.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  garage={garage}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
