import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Car,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ArchiveCollection,
  ArchiveItem,
  loadOriginalArchive,
} from '../data/archiveLoader';
import { PILLARS } from '../data/catalog';
import { VEHICLE_MAKES } from '../data/vehicles';
import { GarageSelection, PillarId, Product, VehicleOption } from '../types';
import { ArchiveQuickModal } from './ArchiveQuickModal';
import { CategoryMegaMenu } from './CategoryMegaMenu';
import { ProductCard } from './ProductCard';
import { StudioImage } from './StudioImage';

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
  onSelectCategorySearch?: (pillar: PillarId, query?: string) => void;
  onOpenGarage: () => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onBookStudio?: () => void;
}

function collectionMatchesItem(col: ArchiveCollection, item: ArchiveItem): boolean {
  const words = col.h
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w.length > 2 && !['car', 'for', 'and', 'premium', 'upgrades', 'accessories', 'collection'].includes(w));
  if (words.length === 0) return true;
  const hay = `${item.t} ${item.s} ${item.m} ${item.h}`.toLowerCase();
  return words.some((w) => hay.includes(w));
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
  onSelectCategorySearch,
  onOpenGarage,
  onSelectProduct,
  onQuickAdd,
  onBookStudio = () => {},
}) => {
  const [catalogMode, setCatalogMode] = useState<'priced' | 'archive'>('priced');
  const [onlyFitMyCar, setOnlyFitMyCar] = useState(Boolean(garage));
  const [includeUniversal, setIncludeUniversal] = useState(true);
  const [makeFilter, setMakeFilter] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(250000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [archivePage, setArchivePage] = useState(1);

  const [archiveData, setArchiveData] = useState<{
    items: ArchiveItem[];
    collections: ArchiveCollection[];
  }>({ items: [], collections: [] });
  const [selectedCollectionSlug, setSelectedCollectionSlug] = useState<string>('all');
  const [previewArchiveItem, setPreviewArchiveItem] = useState<ArchiveItem | null>(null);

  useEffect(() => {
    let active = true;
    loadOriginalArchive().then((d) => {
      if (active) setArchiveData(d);
    });
    return () => {
      active = false;
    };
  }, []);

  const archiveMakes = useMemo(
    () => Array.from(new Set(archiveData.items.map((x) => x.m))).sort(),
    [archiveData.items]
  );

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
  }, [
    products,
    vehicles,
    activePillar,
    garage,
    onlyFitMyCar,
    includeUniversal,
    makeFilter,
    maxPrice,
    searchQuery,
    sortBy,
  ]);

  const selectedCollectionObj = archiveData.collections.find(
    (c) => c.h === selectedCollectionSlug
  );

  const filteredArchive = useMemo(() => {
    let list = archiveData.items;
    if (activePillar !== 'all') {
      list = list.filter((item) => item.p === activePillar);
    }
    if (selectedCollectionObj) {
      list = list.filter((item) => collectionMatchesItem(selectedCollectionObj, item));
    }
    if (garage && onlyFitMyCar) {
      const mk = garage.make.toLowerCase();
      list = list.filter(
        (item) =>
          item.m.toLowerCase() === mk ||
          (includeUniversal && item.m === 'Universal')
      );
    } else if (makeFilter !== 'All') {
      list = list.filter((item) => item.m === makeFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((item) =>
        `${item.t} ${item.s} ${item.m} ${item.h}`.toLowerCase().includes(q)
      );
    }
    return list;
  }, [
    archiveData.items,
    activePillar,
    selectedCollectionObj,
    garage,
    onlyFitMyCar,
    includeUniversal,
    makeFilter,
    searchQuery,
  ]);

  const pageSize = 36;
  const totalArchivePages = Math.max(1, Math.ceil(filteredArchive.length / pageSize));
  const safePage = Math.min(archivePage, totalArchivePages);
  const visibleArchive = filteredArchive.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleResetFilters = () => {
    onChangePillar('all');
    setMakeFilter('All');
    setMaxPrice(250000);
    setOnlyFitMyCar(false);
    setSelectedCollectionSlug('all');
    setArchivePage(1);
  };

  return (
    <div className="bg-white min-h-[75vh] pb-20">
      {/* Clean Collection Header */}
      <section className="bg-[#F5F5F7] border-b border-[#E5E5EA] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#15803D]">
                {catalogMode === 'priced'
                  ? activePillarMeta
                    ? activePillarMeta.countLabel
                    : `${products.length} Priced Online SKUs · Instant Checkout`
                  : `${archiveData.items.length || 706} Original SoundMasterISB.pk SKUs · ${archiveData.collections.length || 53} Collections`}
              </div>
              <h1 className="font-display font-bold text-2xl sm:text-4xl text-[#161618] tracking-tight mt-1">
                {activePillarMeta ? activePillarMeta.name : 'Complete Sound Master Catalog'}
              </h1>
              <p className="text-sm text-[#6E6E73] mt-1.5 max-w-2xl">
                {activePillarMeta
                  ? activePillarMeta.description
                  : 'Shop instant-checkout studio flagships & verified deals, or explore all 53 collections (706 original SoundMasterISB.pk SKUs).'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex p-1 rounded-full bg-white border border-[#E5E5EA] shadow-xs">
                <button
                  onClick={() => setCatalogMode('priced')}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                    catalogMode === 'priced'
                      ? 'bg-[#141416] text-white'
                      : 'text-[#6E6E73] hover:text-[#161618]'
                  }`}
                >
                  Buyable Store ({products.length})
                </button>
                <button
                  onClick={() => {
                    setCatalogMode('archive');
                    setArchivePage(1);
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    catalogMode === 'archive'
                      ? 'bg-[#15803D] text-white'
                      : 'text-[#6E6E73] hover:text-[#161618]'
                  }`}
                >
                  <Archive className="w-3.5 h-3.5" />
                  All {archiveData.items.length || 706} Original SKUs
                </button>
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
                  : 'Select Car'}
              </button>
            </div>
          </div>

          {/* Pillar Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 pb-1">
            <button
              onClick={() => {
                onChangePillar('all');
                setArchivePage(1);
              }}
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
                onClick={() => {
                  onChangePillar(pillar.id);
                  setArchivePage(1);
                }}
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

          {/* 53 Real Collections Quick Ribbon when Archive Mode is Active */}
          {catalogMode === 'archive' && archiveData.collections.length > 0 && (
            <div className="pt-2 border-t border-[#E5E5EA]/80">
              <div className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-[#15803D] mb-2">
                53 Original SoundMasterISB.pk Collections:
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pb-1">
                <button
                  onClick={() => {
                    setSelectedCollectionSlug('all');
                    setArchivePage(1);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap cursor-pointer border ${
                    selectedCollectionSlug === 'all'
                      ? 'bg-[#15803D] text-white border-[#15803D]'
                      : 'bg-white text-[#6B7280] border-[#E5E7EB]'
                  }`}
                >
                  All Collections
                </button>
                {archiveData.collections.slice(0, 18).map((col) => (
                  <button
                    key={col.h}
                    onClick={() => {
                      setSelectedCollectionSlug(col.h);
                      setArchivePage(1);
                    }}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap cursor-pointer border ${
                      selectedCollectionSlug === col.h
                        ? 'bg-[#15803D] text-white border-[#15803D] font-bold'
                        : 'bg-white text-[#111827] border-[#E5E7EB] hover:border-[#15803D]'
                    }`}
                  >
                    {col.t} ({col.c})
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Faceted Sidebar + Category Mega-Menu + Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3 space-y-5">
          <CategoryMegaMenu
            activePillar={activePillar}
            onSelectCategory={(pillar, subQuery) => {
              if (onSelectCategorySearch) {
                onSelectCategorySearch(pillar, subQuery);
              } else {
                onChangePillar(pillar);
              }
              setArchivePage(1);
            }}
          />

          <div className="p-5 rounded-2xl bg-[#F5F7FA] border border-[#E5E7EB] space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#161618]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Precision Filters
              </span>
              <button
                onClick={handleResetFilters}
                className="text-[11px] font-medium text-[#6E6E73] hover:text-[#161618] inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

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
                    onChange={(e) => {
                      setOnlyFitMyCar(e.target.checked);
                      setArchivePage(1);
                    }}
                    className="accent-[#0F766E]"
                  />
                </label>
                {onlyFitMyCar && (
                  <label className="flex items-center justify-between gap-2 text-[11px] text-[#6E6E73] cursor-pointer">
                    <span>Include Universal Gear</span>
                    <input
                      type="checkbox"
                      checked={includeUniversal}
                      onChange={(e) => {
                        setIncludeUniversal(e.target.checked);
                        setArchivePage(1);
                      }}
                      className="accent-[#161618]"
                    />
                  </label>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#161618] mb-2">
                Vehicle Make
              </label>
              <select
                value={makeFilter}
                onChange={(e) => {
                  setMakeFilter(e.target.value);
                  setOnlyFitMyCar(false);
                  setArchivePage(1);
                }}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5EA] text-xs font-medium text-[#161618]"
              >
                <option value="All">All Vehicle Makes</option>
                {(catalogMode === 'archive' ? archiveMakes : VEHICLE_MAKES).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {catalogMode === 'archive' && archiveData.collections.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#161618] mb-2">
                  All 53 Original Collections
                </label>
                <select
                  value={selectedCollectionSlug}
                  onChange={(e) => {
                    setSelectedCollectionSlug(e.target.value);
                    setArchivePage(1);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E5E5EA] text-xs font-medium text-[#161618]"
                >
                  <option value="all">All 53 Collections</option>
                  {archiveData.collections.map((c) => (
                    <option key={c.h} value={c.h}>
                      {c.t} ({c.c})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {catalogMode === 'priced' && (
              <>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#111827] mb-2">
                    <span>Max Budget</span>
                    <span className="tabular-nums text-[#15803D] font-bold">
                      Rs. {maxPrice.toLocaleString('en-PK')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5000}
                    max={250000}
                    step={5000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#161618]"
                  />
                  <div className="flex justify-between text-[10px] text-[#6E6E73] mt-1">
                    <span>Rs. 5,000</span>
                    <span>Rs. 250,000+</span>
                  </div>
                </div>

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
              </>
            )}

            <div className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#15803D]/25 text-[#111827] space-y-2">
              <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                {archiveData.items.length || 706}-SKU Original Archive
              </div>
              <p className="text-[11px] text-[#4B5563] leading-relaxed">
                Click any item in the 706 Archive to view specs, fitment &amp; direct F-10 Studio quote.
              </p>
              <button
                onClick={() => {
                  setCatalogMode(catalogMode === 'priced' ? 'archive' : 'priced');
                  setArchivePage(1);
                }}
                className="w-full py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer transition-colors"
              >
                {catalogMode === 'priced'
                  ? `Switch to ${archiveData.items.length || 706} Original SKUs`
                  : `Back to ${products.length} Priced SKUs`}
              </button>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-[#6E6E73]">
            <span>
              {catalogMode === 'priced' ? (
                <>
                  Showing <strong className="text-[#161618]">{filteredProducts.length}</strong>{' '}
                  instant-checkout upgrades
                </>
              ) : (
                <>
                  Showing <strong className="text-[#161618]">{visibleArchive.length}</strong> of{' '}
                  <strong className="text-[#161618]">{filteredArchive.length}</strong> original{' '}
                  soundmasterisb.pk SKUs (Page {safePage}/{totalArchivePages})
                </>
              )}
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

          {catalogMode === 'priced' ? (
            filteredProducts.length === 0 ? (
              <div className="p-12 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] text-center space-y-3">
                <div className="font-display font-bold text-lg text-[#161618]">
                  No priced store match — {filteredArchive.length} items found in Original 706 Archive
                </div>
                <p className="text-xs text-[#6E6E73]">
                  Switch to All {archiveData.items.length || 706} Original SKUs or reset filters.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {filteredArchive.length > 0 && (
                    <button
                      onClick={() => setCatalogMode('archive')}
                      className="px-5 py-2.5 rounded-full bg-[#15803D] text-white text-xs font-bold cursor-pointer"
                    >
                      View {filteredArchive.length} Matches in Original Archive
                    </button>
                  )}
                  <button
                    onClick={handleResetFilters}
                    className="px-5 py-2.5 rounded-full bg-[#161618] text-white text-xs font-semibold cursor-pointer"
                  >
                    Show All Upgrades
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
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
            )
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
                {visibleArchive.map((item) => {
                  const waText = `Hi Sound Master F-10, I want live price & COD/install details for: ${item.t} (https://soundmasterisb.pk/products/${item.h})`;
                  return (
                    <div
                      key={item.h}
                      onClick={() => setPreviewArchiveItem(item)}
                      className="group bg-white rounded-2xl border border-[#E5E7EB] hover:border-[#15803D] hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] bg-[#F8F9FA] overflow-hidden border-b border-[#F3F4F6]">
                        <StudioImage
                          src={item.i}
                          alt={item.t}
                          width={500}
                          height={375}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#111827]/85 text-white text-[10px] font-semibold">
                          {item.m}
                        </span>
                        {item.pr && (
                          <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#15803D] text-white text-[10px] font-bold tabular-nums">
                            Rs. {item.pr.toLocaleString('en-PK')}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                        <div>
                          <div className="text-[10px] font-mono-tech font-bold uppercase text-[#15803D] truncate">
                            {item.s}
                          </div>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#111827] group-hover:text-[#15803D] line-clamp-2 mt-0.5">
                            {item.t}
                          </h3>
                        </div>

                        <div
                          className="pt-2.5 border-t border-[#E5E5EA] flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <a
                            href={`https://wa.me/923444555572?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 py-2 px-3 rounded-full bg-[#128C7E] hover:bg-[#0e7569] text-white text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Order / Quote
                          </a>
                          <a
                            href={`https://soundmasterisb.pk/products/${item.h}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA] text-[#161618]"
                            title="Open Original Product Page"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {totalArchivePages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    disabled={safePage <= 1}
                    onClick={() => {
                      setArchivePage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-full border border-[#E5E5EA] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    ← Prev
                  </button>
                  <span className="px-3 text-xs font-mono-tech text-[#6E6E73]">
                    Page {safePage} of {totalArchivePages}
                  </span>
                  <button
                    disabled={safePage >= totalArchivePages}
                    onClick={() => {
                      setArchivePage((p) => Math.min(totalArchivePages, p + 1));
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-full bg-[#141416] text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Next Page →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <ArchiveQuickModal
        item={previewArchiveItem}
        onClose={() => setPreviewArchiveItem(null)}
        onBookStudio={onBookStudio}
      />
    </div>
  );
};
