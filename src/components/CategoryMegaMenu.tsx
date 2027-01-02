import React, { useState } from 'react';
import {
  Car,
  ChevronDown,
  ChevronRight,
  Layers,
  Lightbulb,
  Menu,
  Radio,
  Shield,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_MEGA_MENU, CategoryTreeNode } from '../data/categories';
import { PillarId } from '../types';

const PILLAR_ICONS: Record<Exclude<PillarId, 'all'>, React.FC<{ className?: string }>> = {
  'interior-accessories': Layers,
  'exterior-accessories': Car,
  'lighting-electrical': Lightbulb,
  'audio-tech': Radio,
  'car-care-detailing': Sparkles,
  'key-gadgets-security': Shield,
};

interface CategoryMegaMenuProps {
  activePillar: PillarId;
  onSelectCategory: (pillar: PillarId, subQuery?: string) => void;
  compactMobile?: boolean;
}

export const CategoryMegaMenu: React.FC<CategoryMegaMenuProps> = ({
  activePillar,
  onSelectCategory,
}) => {
  const [hoveredPillar, setHoveredPillar] = useState<Exclude<PillarId, 'all'> | null>(null);
  const [expandedMobile, setExpandedMobile] = useState<Exclude<PillarId, 'all'> | null>(
    'interior-accessories'
  );

  const activeFlyout: CategoryTreeNode | undefined = CATEGORY_MEGA_MENU.find(
    (c) => c.pillar === hoveredPillar
  );

  return (
    <div
      className="relative bg-white border border-[#E5E7EB] rounded-2xl shadow-sm overflow-visible"
      onMouseLeave={() => setHoveredPillar(null)}
    >
      {/* Top Green Menu Header Bar (AsadAutos Style) */}
      <div className="px-4 py-3 bg-[#15803D] text-white rounded-t-2xl flex items-center justify-between gap-2">
        <span className="font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 tracking-wide">
          <Menu className="w-4 h-4 shrink-0" />
          ALL CATEGORIES
        </span>
        <span className="text-[10px] font-mono-tech bg-white/20 px-2 py-0.5 rounded-full">
          6 Departments
        </span>
      </div>

      {/* Category Rows */}
      <div className="divide-y divide-[#F3F4F6]">
        {CATEGORY_MEGA_MENU.map((cat) => {
          const Icon = PILLAR_ICONS[cat.pillar];
          const isSelected = activePillar === cat.pillar;
          const isMobileOpen = expandedMobile === cat.pillar;

          return (
            <div
              key={cat.pillar}
              onMouseEnter={() => setHoveredPillar(cat.pillar)}
              className="group"
            >
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.pillar)}
                  className={`flex-1 px-3.5 py-2.5 text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                    isSelected || hoveredPillar === cat.pillar
                      ? 'bg-[#F0FDF4] text-[#15803D] font-semibold'
                      : 'text-[#111827] hover:bg-[#F8F9FA]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isSelected || hoveredPillar === cat.pillar
                        ? 'text-[#15803D]'
                        : 'text-[#6B7280]'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold leading-snug truncate">
                      {cat.name}
                    </div>
                    <div className="text-[10px] text-[#6B7280] truncate">
                      {cat.subItems.length} sub-categories
                    </div>
                  </div>
                  <ChevronRight className="hidden lg:block w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                </button>

                {/* Mobile Accordion Toggle */}
                <button
                  type="button"
                  aria-label={`Toggle ${cat.name} subcategories`}
                  onClick={() =>
                    setExpandedMobile(isMobileOpen ? null : cat.pillar)
                  }
                  className="lg:hidden px-3 py-3 text-[#6B7280] hover:text-[#111827] cursor-pointer"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      isMobileOpen ? 'rotate-180 text-[#15803D]' : ''
                    }`}
                  />
                </button>
              </div>

              {/* Mobile Inline Accordion Subcategories */}
              {isMobileOpen && (
                <div className="lg:hidden bg-[#F8F9FA] px-4 py-2.5 border-t border-[#E5E7EB] space-y-1">
                  {cat.subItems.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      onClick={() => onSelectCategory(cat.pillar, sub.query)}
                      className="w-full text-left py-1.5 px-2.5 rounded-lg text-[11px] font-medium text-[#374151] hover:bg-white hover:text-[#15803D] flex items-center justify-between cursor-pointer"
                    >
                      <span>{sub.label}</span>
                      <ChevronRight className="w-3 h-3 opacity-60 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Quick Link inside Mega Menu */}
      <button
        type="button"
        onClick={() => onSelectCategory('all')}
        className="w-full px-4 py-2.5 text-center text-xs font-bold text-[#15803D] bg-[#F8F9FA] hover:bg-[#F0FDF4] border-t border-[#E5E7EB] rounded-b-2xl cursor-pointer transition-colors"
      >
        Browse All 69 Store + 706 Archive SKUs →
      </button>

      {/* Desktop Hover Flyout Panel */}
      {activeFlyout && (
        <div className="hidden lg:flex flex-col justify-between absolute left-full top-0 ml-2 w-[380px] min-h-full bg-white border border-[#E5E7EB] rounded-2xl shadow-2xl p-5 z-40">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E5E7EB]">
              <div>
                <div className="text-[10px] font-mono-tech uppercase tracking-wider text-[#15803D] font-bold">
                  Department Sub-Categories
                </div>
                <h4 className="font-display font-bold text-base text-[#111827]">
                  {activeFlyout.name}
                </h4>
              </div>
              {activeFlyout.badge && (
                <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[10px] font-bold shrink-0">
                  {activeFlyout.badge}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {activeFlyout.subItems.map((sub) => (
                <button
                  key={sub.label}
                  type="button"
                  onClick={() => {
                    setHoveredPillar(null);
                    onSelectCategory(activeFlyout.pillar, sub.query);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#F8F9FA] hover:bg-[#DCFCE7]/60 text-left text-xs font-medium text-[#111827] hover:text-[#15803D] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span>{sub.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const pil = activeFlyout.pillar;
              setHoveredPillar(null);
              onSelectCategory(pil);
            }}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold text-center cursor-pointer transition-colors"
          >
            View All {activeFlyout.shortName} Products →
          </button>
        </div>
      )}
    </div>
  );
};
