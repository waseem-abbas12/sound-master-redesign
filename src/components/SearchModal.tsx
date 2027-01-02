import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Car, CheckCircle2, ExternalLink, MessageCircle, Search, X } from 'lucide-react';
import { ArchiveItem, loadOriginalArchive } from '../data/archiveLoader';
import { VEHICLE_MAKES } from '../data/vehicles';
import { GarageSelection, Product, VehicleOption } from '../types';
import { formatPKR } from '../utils/format';

interface SearchModalProps {
  open: boolean;
  products: Product[];
  vehicles: VehicleOption[];
  garage: GarageSelection | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onSelectVehicle: (vehicleId: string) => void;
  onSelectBrand?: (make: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  products,
  vehicles,
  garage,
  onClose,
  onSelectProduct,
  onSelectVehicle,
  onSelectBrand,
}) => {
  const [query, setQuery] = useState('');
  const [archiveItems, setArchiveItems] = useState<ArchiveItem[]>([]);

  useEffect(() => {
    if (!open || archiveItems.length > 0) return;
    let active = true;
    loadOriginalArchive().then((d) => {
      if (active) setArchiveItems(d.items);
    });
    return () => {
      active = false;
    };
  }, [open, archiveItems.length]);

  const { matchedVehicles, matchedProducts, matchedArchive } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const vehList = q
      ? vehicles
          .filter((v) => `${v.make} ${v.model} ${v.generation}`.toLowerCase().includes(q))
          .slice(0, 6)
      : vehicles.filter((v) => v.popular).slice(0, 6);

    let prods = q
      ? products.filter((p) =>
          `${p.title} ${p.microSpec} ${p.subCategory} ${p.brand}`.toLowerCase().includes(q)
        )
      : products.slice(0, 6);

    if (garage) {
      prods = [...prods].sort((a, b) => {
        const aFit =
          a.compatibleVehicles !== 'universal' && a.compatibleVehicles.includes(garage.vehicleId)
            ? 1
            : 0;
        const bFit =
          b.compatibleVehicles !== 'universal' && b.compatibleVehicles.includes(garage.vehicleId)
            ? 1
            : 0;
        return bFit - aFit;
      });
    }

    const pricedHandles = new Set(prods.map((p) => p.handle));
    const archMatches =
      q.length >= 2
        ? archiveItems
            .filter(
              (item) =>
                !pricedHandles.has(item.h) &&
                `${item.t} ${item.m} ${item.s}`.toLowerCase().includes(q)
            )
            .slice(0, 6)
        : [];

    return {
      matchedVehicles: vehList,
      matchedProducts: prods.slice(0, 6),
      matchedArchive: archMatches,
    };
  }, [query, garage, products, vehicles, archiveItems]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E5EA] flex items-center gap-3">
          <Search className="w-5 h-5 text-[#6E6E73] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search across ${products.length} priced & ${archiveItems.length || 706} total SoundMasterISB.pk SKUs...`}
            className="w-full text-sm sm:text-base text-[#161618] placeholder-[#6E6E73]/70 focus:outline-none"
          />
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#F5F5F7] text-[#6E6E73] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 max-h-[70vh] overflow-y-auto">
          <div className="md:col-span-5 p-5 bg-[#F5F5F7]/60 border-b md:border-b-0 md:border-r border-[#E5E5EA]">
            {onSelectBrand &&
              query.trim().length >= 2 &&
              VEHICLE_MAKES.some((m) =>
                m.toLowerCase().includes(query.trim().toLowerCase())
              ) && (
                <div className="mb-4 pb-3 border-b border-[#E5E5EA]">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8F6A05] mb-2">
                    Dedicated Brand Showroom Pages
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {VEHICLE_MAKES.filter((m) =>
                      m.toLowerCase().includes(query.trim().toLowerCase())
                    ).map((make) => (
                      <button
                        key={make}
                        onClick={() => {
                          onSelectBrand(make);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded-full bg-[#141416] text-[#E8C868] text-xs font-bold cursor-pointer hover:bg-[#8F6A05] hover:text-white transition-colors"
                      >
                        Open {make} Page →
                      </button>
                    ))}
                  </div>
                </div>
              )}
            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-3">
              Matching Vehicles (Lock Fitment)
            </div>
            {matchedVehicles.length === 0 ? (
              <p className="text-xs text-[#6E6E73]">No matching vehicle preset found.</p>
            ) : (
              <div className="space-y-2">
                {matchedVehicles.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => {
                      onSelectVehicle(v.id);
                      onClose();
                    }}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#E5E5EA] hover:border-[#161618] text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Car className="w-4 h-4 text-[#8F6A05] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#161618] truncate">
                          {v.make} {v.model}
                        </div>
                        <div className="text-[11px] text-[#6E6E73] truncate">{v.generation}</div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-7 p-5 space-y-5">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73] mb-3">
                Ready-to-Checkout Upgrades ({matchedProducts.length})
              </div>
              {matchedProducts.length === 0 ? (
                <p className="text-xs text-[#6E6E73]">No exact priced match — check original archive below.</p>
              ) : (
                <div className="space-y-2">
                  {matchedProducts.map((p) => {
                    const fits =
                      garage &&
                      (p.compatibleVehicles === 'universal' ||
                        p.compatibleVehicles.includes(garage.vehicleId));
                    return (
                      <button
                        key={p.id}
                        onClick={() => {
                          onSelectProduct(p);
                          onClose();
                        }}
                        className="w-full p-2 rounded-2xl hover:bg-[#F5F5F7] text-left flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <img
                          src={p.image}
                          alt={p.title}
                          className="w-12 h-12 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[#161618] line-clamp-1">
                            {p.title}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs font-bold tabular-nums text-[#161618]">
                              {formatPKR(p.price)}
                            </span>
                            {fits && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#0F766E]">
                                <CheckCircle2 className="w-3 h-3" />
                                Fits {garage?.model}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {matchedArchive.length > 0 && (
              <div className="pt-3 border-t border-[#E5E5EA]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8F6A05] mb-2.5">
                  Original SoundMasterISB.pk Directory ({archiveItems.length} SKUs)
                </div>
                <div className="space-y-2">
                  {matchedArchive.map((item) => (
                    <div
                      key={item.h}
                      className="p-2 rounded-2xl bg-[#F5F5F7] flex items-center gap-3"
                    >
                      <img
                        src={item.i}
                        alt={item.t}
                        className="w-11 h-11 rounded-xl object-cover bg-white shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#161618] line-clamp-1">
                          {item.t}
                        </div>
                        <div className="text-[10px] text-[#6E6E73]">
                          {item.m} · {item.s}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={`https://wa.me/923444555572?text=${encodeURIComponent(`Hi Sound Master, please share live price & availability for: ${item.t} (https://soundmasterisb.pk/products/${item.h})`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-full bg-[#128C7E] text-white hover:opacity-90"
                          title="Order / Price via WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={`https://soundmasterisb.pk/products/${item.h}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-full bg-white border border-[#E5E5EA] text-[#161618]"
                          title="View Original SKU"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
