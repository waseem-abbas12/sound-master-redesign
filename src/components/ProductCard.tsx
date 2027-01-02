import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Layers,
  Package,
  Plus,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import { GarageSelection, Product } from '../types';
import { calcDiscountPct, formatPKR } from '../utils/format';
import { StudioImage } from './StudioImage';

interface ProductCardProps {
  product: Product;
  garage: GarageSelection | null;
  isCompared?: boolean;
  onToggleCompare?: (product: Product) => void;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  garage,
  isCompared = false,
  onToggleCompare,
  onSelect,
  onQuickAdd,
}) => {
  const discount = calcDiscountPct(product.price, product.compareAt);

  const fitStatus = !garage
    ? 'neutral'
    : product.compatibleVehicles === 'universal'
    ? 'universal'
    : product.compatibleVehicles.includes(garage.vehicleId)
    ? 'exact'
    : 'mismatch';

  const shipBadgeText =
    product.shippingTier === 'bulky_mats'
      ? `Bulky Mats (${product.weightKg}kg)`
      : product.shippingTier === 'heavy_bodykit'
      ? `Heavy Kit (${product.weightKg}kg)`
      : `Std Parcel (${product.weightKg}kg)`;

  return (
    <div className="group bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#15803D] hover:shadow-[0_12px_28px_-10px_rgba(21,128,61,0.16)] transition-all duration-300 flex flex-col overflow-hidden">
      {/* Crisp Light Product Image Container */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] bg-[#F8F9FA] overflow-hidden cursor-pointer border-b border-[#F3F4F6]"
      >
        <StudioImage
          src={product.image}
          alt={product.title}
          width={640}
          height={480}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
        />

        {discount && (
          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10px] font-bold shadow-xs tabular-nums">
            -{discount}% OFF
          </span>
        )}

        {!discount && product.badge && (
          <span className="absolute top-2.5 left-2.5 max-w-[64%] truncate px-2.5 py-0.5 rounded-full bg-[#111827] text-white text-[10px] font-semibold">
            {product.badge}
          </span>
        )}

        {onToggleCompare && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(product);
            }}
            title="Compare specs"
            className={`absolute top-2.5 right-2.5 px-2 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 transition-all cursor-pointer border ${
              isCompared
                ? 'bg-[#15803D] text-white border-[#15803D] shadow-xs'
                : 'bg-white/95 text-[#111827] border-[#E5E7EB] hover:border-[#15803D] hover:text-[#15803D]'
            }`}
          >
            <Scale className="w-3 h-3" />
            <span className="hidden sm:inline">{isCompared ? 'Added' : 'Compare'}</span>
          </button>
        )}

        <span
          className={`absolute bottom-2 left-2.5 px-2 py-0.5 rounded-md text-[10px] font-medium inline-flex items-center gap-1 border backdrop-blur-sm ${
            product.shippingTier === 'bulky_mats' || product.shippingTier === 'heavy_bodykit'
              ? 'bg-amber-50/95 text-amber-900 border-amber-200'
              : 'bg-white/90 text-[#4B5563] border-[#E5E7EB]'
          }`}
        >
          <Package className="w-2.5 h-2.5 shrink-0" />
          {shipBadgeText}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5">
        <div className="space-y-1.5">
          {/* Slot 1: Fitment Badge */}
          <div className="h-[22px] flex items-center justify-between gap-1.5">
            {fitStatus === 'exact' && garage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#15803D]/25 text-[#166534] text-[10px] font-semibold truncate">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                Fits {garage.model}
              </span>
            )}
            {fitStatus === 'universal' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#4B5563] text-[10px] font-medium truncate">
                <Layers className="w-3 h-3 shrink-0" />
                Universal Fit
              </span>
            )}
            {fitStatus === 'mismatch' && garage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-medium truncate">
                <AlertTriangle className="w-3 h-3 shrink-0" />
                Not for {garage.model}
              </span>
            )}
            {fitStatus === 'neutral' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#4B5563] text-[10px] font-medium truncate">
                {product.subCategory}
              </span>
            )}

            {typeof product.stockQty === 'number' && product.stockQty <= 5 && product.stockQty > 0 && (
              <span className="text-[10px] font-semibold text-[#DC2626] shrink-0">
                {product.stockQty} left
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            onClick={() => onSelect(product)}
            className="font-display font-semibold text-xs sm:text-sm text-[#111827] leading-[1.35] line-clamp-2 min-h-[2.7em] cursor-pointer group-hover:text-[#15803D] transition-colors"
          >
            {product.title}
          </h3>

          <p className="text-[11px] text-[#6B7280] truncate">{product.microSpec}</p>
        </div>

        {/* Pricing + Quick Action Row */}
        <div className="pt-2.5 border-t border-[#F3F4F6] space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm sm:text-base font-bold text-[#111827] tabular-nums whitespace-nowrap">
              {formatPKR(product.price)}
            </span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-[11px] text-[#9CA3AF] line-through tabular-nums whitespace-nowrap">
                {formatPKR(product.compareAt)}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onQuickAdd(product)}
              className="py-1.5 px-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="py-1.5 px-2.5 rounded-lg bg-[#F5F7FA] hover:bg-[#111827] text-[#111827] hover:text-white border border-[#E5E7EB] text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-3 h-3 shrink-0" />
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
