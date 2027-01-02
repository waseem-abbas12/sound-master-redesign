import React from 'react';
import { AlertTriangle, CheckCircle2, Layers, Plus, Scale } from 'lucide-react';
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

  return (
    <div className="group bg-white rounded-2xl border border-[#E5E5EA] hover:border-[#141416]/40 hover:shadow-[0_14px_35px_-12px_rgba(0,0,0,0.12)] transition-all duration-300 flex flex-col overflow-hidden">
      {/* Clean 4:3 Studio Stage */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] bg-[#F5F5F7] overflow-hidden cursor-pointer"
      >
        <StudioImage
          src={product.image}
          alt={product.title}
          width={640}
          height={480}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
        />

        {product.badge && (
          <span className="absolute top-3 left-3 max-w-[66%] truncate px-2.5 py-1 rounded-full bg-[#07080A]/85 backdrop-blur-md text-[10px] font-semibold text-white tracking-wide">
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
            className={`absolute top-3 right-3 px-2 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1 transition-all cursor-pointer ${
              isCompared
                ? 'bg-[#C99A1C] text-[#07080A] shadow-sm'
                : 'bg-white/90 text-[#141416] hover:bg-[#141416] hover:text-white opacity-90'
            }`}
          >
            <Scale className="w-3 h-3" />
            <span className="hidden sm:inline">{isCompared ? 'Added' : 'Compare'}</span>
          </button>
        )}

        <span className="hidden sm:inline-flex items-center gap-1 absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-semibold text-[#141416] opacity-0 group-hover:opacity-100 transition-opacity shadow-xs">
          Inspect Specs →
        </span>
      </div>

      {/* Standardized Card Body */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between gap-2.5 sm:gap-3">
        <div className="space-y-2">
          {/* Slot 1: Fixed-Height Fitment Pill */}
          <div className="h-[22px] flex items-center justify-between gap-2">
            {fitStatus === 'exact' && garage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 text-[#0F766E] text-[10px] font-semibold truncate">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                Fits {garage.model}
              </span>
            )}
            {fitStatus === 'universal' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-medium truncate">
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
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-medium truncate">
                {product.subCategory}
              </span>
            )}

            {typeof product.stockQty === 'number' && product.stockQty <= 5 && product.stockQty > 0 && (
              <span className="text-[10px] font-semibold text-[#D92D20] shrink-0">
                {product.stockQty} left
              </span>
            )}
          </div>

          {/* Slot 2: Strict 2-Line Clamped Title */}
          <h3
            onClick={() => onSelect(product)}
            className="font-display font-semibold text-xs sm:text-sm text-[#141416] leading-[1.35] line-clamp-2 min-h-[2.7em] cursor-pointer group-hover:text-[#8F6A05] transition-colors"
          >
            {product.title}
          </h3>

          {/* Slot 3: Single-Line Micro Spec */}
          <p className="text-[11px] text-[#6E6E73] truncate">{product.microSpec}</p>
        </div>

        {/* Slot 4: Tabular Price + Inline Savings + Add Button */}
        <div className="pt-2.5 border-t border-[#E5E5EA]/80 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm sm:text-base font-bold text-[#141416] tabular-nums whitespace-nowrap">
                {formatPKR(product.price)}
              </span>
              {discount && (
                <span className="px-1.5 py-0.5 rounded bg-[#D92D20]/10 text-[#D92D20] text-[10px] font-bold tabular-nums">
                  -{discount}%
                </span>
              )}
            </div>
            {product.compareAt && product.compareAt > product.price && (
              <div className="text-[11px] text-[#6E6E73] line-through tabular-nums">
                {formatPKR(product.compareAt)}
              </div>
            )}
          </div>

          <button
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
            title="Add to Bag"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};
