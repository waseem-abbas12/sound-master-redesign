import React from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Product } from '../types';
import { formatPKR } from '../utils/format';

interface CompareModalProps {
  open: boolean;
  products: Product[];
  onRemove: (id: string) => void;
  onSelectProduct: (p: Product) => void;
  onClose: () => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({
  open,
  products,
  onRemove,
  onSelectProduct,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-[#0B0C0E] text-white flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg">Side-by-Side Spec Comparison</h2>
            <p className="text-xs text-white/65">
              Compare verified specs, warranty, and PKR pricing before locking your upgrade.
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-x-auto overflow-y-auto">
          {products.length === 0 ? (
            <p className="text-sm text-[#6E6E73] text-center py-8">
              Select up to 3 products from the store to compare specs side by side.
            </p>
          ) : (
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-[#E5E5EA]">
                  <th className="py-3 pr-4 text-xs font-semibold uppercase text-[#6E6E73] w-36">
                    Upgrade
                  </th>
                  {products.map((p) => (
                    <th key={p.id} className="py-3 px-3 align-top">
                      <div className="space-y-2">
                        <div className="relative w-full h-28 rounded-2xl bg-[#F5F5F7] overflow-hidden">
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={() => onRemove(p.id)}
                            className="absolute top-2 right-2 p-1 rounded-full bg-white/90 text-[#141416] hover:text-[#D92D20] cursor-pointer"
                            title="Remove from compare"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="font-display font-bold text-xs sm:text-sm text-[#141416] line-clamp-2">
                          {p.title}
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E5EA] text-xs sm:text-sm">
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#6E6E73]">Price (PKR)</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 font-bold tabular-nums text-[#141416]">
                      {formatPKR(p.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#6E6E73]">Spec Tier</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 font-mono-tech text-xs text-[#8F6A05]">
                      {p.specTier}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#6E6E73]">Warranty</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-[#0F766E] font-medium">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        {p.warrantyLabel}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#6E6E73]">F-10 Install Time</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-[#141416]">
                      {p.installTime || 'Drop-In / 10 Mins'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-semibold text-[#6E6E73]">Key Highlight</td>
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3 text-xs text-[#6E6E73]">
                      {p.highlights[0]}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4" />
                  {products.map((p) => (
                    <td key={p.id} className="py-3 px-3">
                      <button
                        onClick={() => {
                          onSelectProduct(p);
                          onClose();
                        }}
                        className="w-full py-2 px-4 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold cursor-pointer"
                      >
                        Inspect &amp; Configure
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
