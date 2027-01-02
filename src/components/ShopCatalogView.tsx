import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { PILLARS } from '../data/catalog';
import { VEHICLE_MAKES } from '../data/vehicles';
import { GarageSelection, PillarId, Product, VehicleOption } from '../types';
import { ProductCard } from './ProductCard';

interface ShopCatalogViewProps {
  activePillar: PillarId;
  garage: GarageSelection | null;
  products: Product[];
  vehicles: VehicleOption[];
  compareIds: string[];
  onToggleCompare: (product: Product) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onChangePillar: (pillar: PillarId) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const ShopCatalogView: React.FC<ShopCatalogViewProps> = ({
  activePillar,
  garage,
  products,
  vehicles,
  compareIds,
  onToggleCompare,
  searchQuery,
  onClearSearch,
  onChangePillar,
  onOpenGarage,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [onlyFitMyCar, setOnlyFitMyCar] = useState(Boolean(garage));
  const [includeUniversal, setIncludeUniversal] = useState(true);
  const [makeFilter, setMakeFilter] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(250000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const activePillarMeta = PILLARS.find((p) => p.id === activePillar);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activePillar !== 'all') {
      list = list.filter((p) => p.pillar === activePillar);
    }

    if (garage && onlyFitMyCar) {
      list = list.filter((p) => {
        if (p.compatibleVehicles === 'universal') return includeUniversal;
        return p.compatibleVehicles.includes(garage.vehicleId);
      });
    } else if (makeFilter !== 'All') {
      const makeVehicleIds = new Set(
        vehicles.filter((v) => v.make === makeFilter).map((v) => v.id)
      );
      list = list.filter(
        (p) =>
          p.compatibleVehicles === 'universal' ||
          p.compatibleVehicles.some((id) => makeVehicleIds.has(id))
      );
    }

    list = list.filter((p) => p.price <= maxPrice);

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        `${p.title} ${p.microSpec} ${p.subCategory} ${p.brand} ${p.summary}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, vehicles, activePillar, garage, onlyFitMyCar, includeUniversal, makeFilter, maxPrice, searchQuery, sortBy]);

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Clean Collection Header (Single Semantic H1) */}
      <section className="bg-[#F5F5F7] border-b border-[#E5E5EA] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
                {activePillarMeta ? activePillarMeta.countLabel : 'All Verified Studio SKUs'}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#161618] tracking-tight mt-1">
                {activePillarMeta ? activePillarMeta.name : 'All Precision Upgrades'}
              </h1>
              <p className="text-sm text-[#6E6E73] mt-1.5 max-w-2xl">
                {activePillarMeta
                  ? activePillarMeta.description
                  : 'Curated Android QLED units, CarPlay AI boxes, laser-fit TPE mats, Bi-LED lighting & 4x4 armor—zero clutter, verified PKR specs.'}
              </p>
            </div>

            <button
              onClick={onOpenGarage}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border cursor-pointer transition-colors ${
                garage
                  ? 'bg-[#F0FDFA] border-[#0F766E]/40 text-[#0F766E]'
                  : 'bg-[#161618] text-white border-[#161618]'
              }`}
            >
              <Car className="w-4 h-4" />
              {garage
                ? `Active Garage: ${garage.make} ${garage.model}`
                : 'Select Your Car to Filter Exact Fit'}
            </button>
          </div>

          {/* Pillar Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 pb-1">
            <button
              onClick={() => onChangePillar('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                activePillar === 'all'
                  ? 'bg-[#161618] text-white'
                  : 'bg-white border border-[#E5E5EA] text-[#161618] hover:border-[#161618]'
              }`}
            >
              All Categories
            </button>
            {PILLARS.map((pillar) => (
              <button
                key={pillar.id}
                onClick={() => onChangePillar(pillar.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  activePillar === pillar.id
                    ? 'bg-[#161618] text-white'
                    : 'bg-white border border-[#E5E5EA] text-[#161618] hover:border-[#161618]'
                }`}
              >
                {pillar.shortName}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Faceted Sidebar + Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filters (Replaces Broken Availability+Price-Only Drawer) */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="p-5 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#161618]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Precision Filters
              </span>
              <button
                onClick={() => {
                  setMakeFilter('All');
                  setMaxPrice(250000);
                  setOnlyFitMyCar(false);
                }}
                className="text-[11px] font-medium text-[#6E6E73] hover:text-[#161618] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Garage Fitment Switch */}
            {garage && (
              <div className="p-3.5 rounded-2xl bg-white border border-[#0F766E]/30 space-y-2.5">
                <label className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0F766E] cursor-pointer">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Exact Fit: {garage.model}
                  </span>
                  <input
                    type="checkbox"
                    checked={onlyFitMyCar}
                    onChange={(e) => setOnlyFitMyCar(e.target.checked)}
                    className="accent-[#0F766E]"
                  />
                </label>
                {onlyFitMyCar && (
                  <label className="flex items-center justify-between gap-2 text-[11px] text-[#6E6E73] cursor-pointer">
                    <span>Include Universal Care &amp; Dashcams</span>
                    <input
                      type="checkbox"
                      checked={includeUniversal}
                      onChange={(e) => setIncludeUniversal(e.target.checked)}
                      className="accent-[#161618]"
                    />
                  </label>
                )}
              </div>
            )}

            {/* Make Filter */}
            <div>
              <label className="block text-xs font-semibold text-[#161618] mb-2">
                Vehicle Make
              </label>
              <select
                value={makeFilter}
                onChange={(e) => {
                  setMakeFilter(e.target.value);
                  setOnlyFitMyCar(false);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5EA] text-xs font-medium text-[#161618]"
              >
                <option value="All">All Vehicle Makes</option>
                {VEHICLE_MAKES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Ceiling */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#161618] mb-2">
                <span>Max Budget</span>
                <span className="tabular-nums text-[#8F6A05]">
                  Rs. {maxPrice.toLocaleString('en-PK')}
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={250000}
                step={5000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#161618]"
              />
              <div className="flex justify-between text-[10px] text-[#6E6E73] mt-1">
                <span>Rs. 10,000</span>
                <span>Rs. 250,000+</span>
              </div>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-xs font-semibold text-[#161618] mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5EA] text-xs font-medium text-[#161618]"
              >
                <option value="featured">Studio Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#6E6E73]">
            <span>
              Showing <strong className="text-[#161618]">{filteredProducts.length}</strong> verified upgrades
              {garage && onlyFitMyCar ? ` for ${garage.make} ${garage.model}` : ''}
            </span>
            {searchQuery.trim() && (
              <button
                onClick={onClearSearch}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#141416] text-white text-xs font-medium cursor-pointer"
              >
                <Search className="w-3 h-3 text-[#E8C868]" />
                Search: &ldquo;{searchQuery.trim()}&rdquo;
                <X className="w-3.5 h-3.5 ml-0.5" />
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-12 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] text-center space-y-3">
              <div className="font-display font-bold text-lg text-[#161618]">
                No upgrades match this narrow filter combination
              </div>
              <p className="text-xs text-[#6E6E73]">
                Try switching to All Categories or raising your budget ceiling.
              </p>
              <button
                onClick={() => {
                  onChangePillar('all');
                  setMakeFilter('All');
                  setMaxPrice(250000);
                  setOnlyFitMyCar(false);
                }}
                className="px-5 py-2.5 rounded-full bg-[#161618] text-white text-xs font-semibold cursor-pointer"
              >
                Show All Verified Upgrades
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  garage={garage}
                  isCompared={compareIds.includes(product.id)}
                  onToggleCompare={onToggleCompare}
                  onSelect={onSelectProduct}
                  onQuickAdd={onQuickAdd}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
