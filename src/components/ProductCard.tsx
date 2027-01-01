import React from 'react';
import { AlertTriangle, CheckCircle2, Layers, Plus } from 'lucide-react';
import { GarageSelection, Product } from '../types';
import { calcDiscountPct, formatPKR } from '../utils/format';

interface ProductCardProps {
  product: Product;
  garage: GarageSelection | null;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  garage,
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
    <div className="group bg-white rounded-2xl border border-[#E5E5EA] hover:border-[#161618]/30 hover:shadow-lg transition-all duration-200 flex flex-col overflow-hidden">
      {/* 1:1 Studio Image Stage */}
      <div
        onClick={() => onSelect(product)}
        className="relative aspect-square bg-[#F5F5F7] overflow-hidden cursor-pointer p-4"
      >
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-300"
        />

        {/* Top Left: Clean Studio Badge */}
        {product.badge && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-[#E5E5EA] text-[10px] font-semibold text-[#161618] shadow-xs">
            {product.badge}
          </span>
        )}

        {/* Top Right: Genuine Savings Only */}
        {discount && (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-[#D92D20] text-white text-[10px] font-bold tabular-nums">
            -{discount}%
          </span>
        )}
      </div>

      {/* Standardized Card Body (Uniform Height Across 2-Col Mobile & 4-Col Desktop) */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-2">
          {/* Slot 1: Fixed-Height Fitment Pill */}
          <div className="h-[22px] flex items-center">
            {fitStatus === 'exact' && garage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F0FDFA] border border-[#0F766E]/25 text-[#0F766E] text-[10px] font-semibold truncate">
                <CheckCircle2 className="w-3 h-3 shrink-0" />
                Fits your {garage.make} {garage.model}
              </span>
            )}
            {fitStatus === 'universal' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-medium">
                <Layers className="w-3 h-3 shrink-0" />
                Universal Studio Fit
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
          </div>

          {/* Slot 2: Strict 2-Line Clamped Title */}
          <h3
            onClick={() => onSelect(product)}
            className="font-display font-semibold text-sm text-[#161618] leading-[1.35] line-clamp-2 min-h-[2.7em] cursor-pointer group-hover:text-[#8F6A05] transition-colors"
          >
            {product.title}
          </h3>

          {/* Slot 3: Single-Line Micro Spec */}
          <p className="text-[11px] text-[#6E6E73] truncate">{product.microSpec}</p>
        </div>

        {/* Slot 4: Tabular Price + Quick Bag Action */}
        <div className="pt-2 border-t border-[#E5E5EA]/70 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm sm:text-base font-bold text-[#161618] tabular-nums">
              {formatPKR(product.price)}
            </div>
            {product.compareAt && product.compareAt > product.price && (
              <div className="text-[11px] text-[#6E6E73] line-through tabular-nums">
                {formatPKR(product.compareAt)}
              </div>
            )}
          </div>

          <button
            onClick={() => onQuickAdd(product)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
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
