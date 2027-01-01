import React from 'react';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { CartItem, GarageSelection } from '../types';
import { formatPKR } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  garage: GarageSelection | null;
  fulfillmentMode: 'cod' | 'f10-install';
  onChangeFulfillment: (mode: 'cod' | 'f10-install') => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClose: () => void;
  onOpenGarage: () => void;
  onProceedCheckout: () => void;
}

const FREE_SHIPPING_THRESHOLD = 7500;

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  garage,
  fulfillmentMode,
  onChangeFulfillment,
  onUpdateQty,
  onRemoveItem,
  onClose,
  onOpenGarage,
  onProceedCheckout,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const freeShippingUnlocked = subtotal >= FREE_SHIPPING_THRESHOLD || fulfillmentMode === 'f10-install';
  const shippingFee = items.length === 0 ? 0 : freeShippingUnlocked ? 0 : 350;
  const total = subtotal + shippingFee;
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E5E5EA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#161618]" />
            <h2 className="font-display font-bold text-lg text-[#161618]">
              Your Bag ({items.reduce((a, b) => a + b.qty, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F5F5F7] text-[#6E6E73] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pakistan Free-Shipping Bar + Active Garage Vehicle */}
        <div className="px-6 py-3 bg-[#F5F5F7] border-b border-[#E5E5EA] space-y-2.5">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#161618] mb-1.5">
              <span>
                {fulfillmentMode === 'f10-install'
                  ? 'Free Studio Pickup / Fitting at F-10 Markaz'
                  : freeShippingUnlocked
                  ? 'Unlocked Free Priority Pakistan Shipping'
                  : `Add ${formatPKR(FREE_SHIPPING_THRESHOLD - subtotal)} for Free Priority Shipping`}
              </span>
              <span className="tabular-nums text-[#6E6E73]">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E5E5EA] overflow-hidden">
              <div
                className="h-full bg-[#0F766E] transition-all duration-300"
                style={{ width: `${fulfillmentMode === 'f10-install' ? 100 : progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            {garage ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F766E]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Garage: {garage.make} {garage.model}
              </span>
            ) : (
              <span className="text-[#6E6E73]">No vehicle locked for fitment check</span>
            )}
            <button
              onClick={onOpenGarage}
              className="text-xs font-semibold text-[#8F6A05] underline cursor-pointer"
            >
              {garage ? 'Change' : 'Select Car'}
            </button>
          </div>
        </div>

        {/* Cart Items List (Single Trash Icon, Clean Stepper) */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#6E6E73]" />
              </div>
              <div className="font-display font-bold text-base text-[#161618]">
                Your Studio Bag is Empty
              </div>
              <p className="text-xs text-[#6E6E73] max-w-xs">
                Select your vehicle in My Garage to discover precision-fit panels, CarPlay AI boxes, and odorless TPE liners.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-3.5 pb-4 border-b border-[#E5E5EA] last:border-b-0"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-20 h-20 rounded-2xl bg-[#F5F5F7] object-contain p-1.5 border border-[#E5E5EA] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#161618] line-clamp-2">
                        {item.title}
                      </h4>
                      <div className="text-[11px] text-[#6E6E73] mt-0.5">
                        {item.variantLabel}
                        {item.audioTrim ? ` · ${item.audioTrim}` : ''}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.cartItemId)}
                      className="p-1 text-[#6E6E73] hover:text-[#D92D20] cursor-pointer shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-full border border-[#E5E5EA] bg-[#F5F5F7]">
                      <button
                        onClick={() => onUpdateQty(item.cartItemId, -1)}
                        className="p-1.5 hover:text-[#161618] text-[#6E6E73] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        className="p-1.5 hover:text-[#161618] text-[#6E6E73] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#161618] tabular-nums">
                      {formatPKR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Pakistan Fulfillment Fork & Zero-Overlap Checkout CTAs */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#E5E5EA] bg-white space-y-4">
            {/* Fulfillment Fork (Replaces Broken US/Alabama Estimator) */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                How Would You Like To Receive This?
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onChangeFulfillment('cod')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    fulfillmentMode === 'cod'
                      ? 'border-[#161618] bg-[#F5F5F7] ring-1 ring-[#161618]'
                      : 'border-[#E5E5EA]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
                    <Truck className="w-3.5 h-3.5 text-[#8F6A05]" />
                    Nationwide COD
                  </div>
                  <div className="text-[10px] text-[#6E6E73] mt-0.5">
                    PostEx / TCS / Trax
                  </div>
                </button>

                <button
                  onClick={() => onChangeFulfillment('f10-install')}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    fulfillmentMode === 'f10-install'
                      ? 'border-[#0F766E] bg-[#F0FDFA] ring-1 ring-[#0F766E]'
                      : 'border-[#E5E5EA]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
                    <Wrench className="w-3.5 h-3.5 text-[#0F766E]" />
                    F-10 Bay Install
                  </div>
                  <div className="text-[10px] text-[#6E6E73] mt-0.5">
                    2H Capital Biz Ctr, ISB
                  </div>
                </button>
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#6E6E73]">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#161618]">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#6E6E73]">
                <span>
                  {fulfillmentMode === 'f10-install'
                    ? 'F-10 Markaz Studio Pickup'
                    : 'Pakistan Courier Delivery'}
                </span>
                <span className="tabular-nums font-semibold text-[#0F766E]">
                  {shippingFee === 0 ? 'FREE' : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#161618] pt-1.5 border-t border-[#E5E5EA]">
                <span>Total</span>
                <span className="tabular-nums">{formatPKR(total)}</span>
              </div>
            </div>

            {/* Tiered COD Trust Note for High-Ticket */}
            {total >= 50000 && fulfillmentMode === 'cod' && (
              <div className="p-2.5 rounded-xl bg-[#F0FDFA] border border-[#0F766E]/25 flex items-start gap-2 text-[11px] text-[#0F766E]">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  High-ticket electronics include a 15-second WhatsApp bench-test video before dispatch (20% booking token / balance on COD).
                </span>
              </div>
            )}

            {fulfillmentMode === 'f10-install' && (
              <div className="p-2.5 rounded-xl bg-[#F5F5F7] flex items-center gap-2 text-[11px] text-[#161618]">
                <MapPin className="w-4 h-4 text-[#8F6A05] shrink-0" />
                <span>Pay after zero-wire-cut installation at our F-10 Markaz bay.</span>
              </div>
            )}

            <button
              onClick={onProceedCheckout}
              className="w-full py-3.5 px-6 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white font-display font-semibold text-sm transition-colors cursor-pointer"
            >
              {fulfillmentMode === 'f10-install'
                ? `Reserve F-10 Slot & Order — ${formatPKR(total)}`
                : `Order Now (Cash on Delivery) — ${formatPKR(total)}`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
