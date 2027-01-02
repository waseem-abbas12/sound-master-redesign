import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Minus,
  Package,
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
import {
  ADVANCE_PAYMENT_THRESHOLD,
  calculateAdvancePolicy,
  calculateCartShipping,
} from '../utils/shipping';
import { StudioImage } from './StudioImage';

const CART_CITIES = [
  'Islamabad',
  'Rawalpindi',
  'Lahore',
  'Karachi',
  'Peshawar',
  'Faisalabad',
  'Multan',
  'Sialkot',
  'Gujranwala',
  'Quetta',
  'Other City',
];

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  garage: GarageSelection | null;
  city: string;
  fulfillmentMode: 'cod' | 'f10-install';
  onChangeCity: (city: string) => void;
  onChangeFulfillment: (mode: 'cod' | 'f10-install') => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClose: () => void;
  onOpenGarage: () => void;
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  garage,
  city,
  fulfillmentMode,
  onChangeCity,
  onChangeFulfillment,
  onUpdateQty,
  onRemoveItem,
  onClose,
  onOpenGarage,
  onProceedCheckout,
}) => {
  if (!open) return null;

  const subtotal = items.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shipCalc = calculateCartShipping(items, fulfillmentMode, city);
  const advCalc = calculateAdvancePolicy(subtotal, fulfillmentMode);
  const shippingFee = shipCalc.shippingFee;
  const total = subtotal + shippingFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Clean Light Header */}
        <div className="px-6 py-4 border-b border-[#E5E7EB] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#15803D]" />
            <h2 className="font-display font-bold text-lg text-[#111827]">
              Your Shopping Cart ({items.reduce((a, b) => a + b.qty, 0)})
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F5F7FA] text-[#6B7280] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Weight-Based Shipping Info + Active Vehicle Bar */}
        <div className="px-6 py-3 bg-[#F5F7FA] border-b border-[#E5E7EB] space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#111827]">
            <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
              <Package className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
              <span className="truncate">
                {items.length === 0
                  ? 'Weight-Based Shipping Calculator'
                  : `${shipCalc.tierLabel} · ${shipCalc.totalWeightKg} kg`}
              </span>
            </span>
            {items.length > 0 && fulfillmentMode === 'cod' && (
              <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full shrink-0 ml-2">
                {formatPKR(shippingFee)}
              </span>
            )}
          </div>

          {fulfillmentMode === 'cod' && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#4B5563] font-medium shrink-0">Delivery City:</span>
              <select
                aria-label="Delivery City for Shipping Calculation"
                value={city}
                onChange={(e) => onChangeCity(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827] focus:outline-none focus:border-[#15803D]"
              >
                {CART_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c} ({c === 'Islamabad' || c === 'Rawalpindi' ? 'Twin Cities' : 'Nationwide'})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between text-xs pt-0.5">
            {garage ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#15803D]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Garage: {garage.make} {garage.model}
              </span>
            ) : (
              <span className="text-[#6B7280]">Select vehicle for fitment confirmation</span>
            )}
            <button
              onClick={onOpenGarage}
              className="text-xs font-bold text-[#15803D] underline cursor-pointer"
            >
              {garage ? 'Change Car' : 'Select Car'}
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#F5F7FA] border border-[#E5E7EB] flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-[#15803D]" />
              </div>
              <div className="font-display font-bold text-base text-[#111827]">
                Your Cart is Empty
              </div>
              <p className="text-xs text-[#6B7280] max-w-xs">
                Browse 5D/7D/9D/TPE Floor Mats, Android QLED Panels, Bi-LEDs &amp; Accessories for your car.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="flex gap-3.5 pb-4 border-b border-[#E5E7EB] last:border-b-0"
              >
                <div className="w-20 h-20 rounded-xl bg-[#F8F9FA] overflow-hidden border border-[#E5E7EB] shrink-0">
                  <StudioImage
                    src={item.image}
                    alt={item.title}
                    eager
                    width={160}
                    height={160}
                    className="w-full h-full object-contain p-1.5 block"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-[#111827] line-clamp-2">
                        {item.title}
                      </h4>
                      <div className="text-[11px] text-[#6B7280] mt-0.5">
                        {item.variantLabel}
                        {item.audioTrim ? ` · ${item.audioTrim}` : ''}
                      </div>
                      {item.shippingTier === 'bulky_mats' && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-semibold text-amber-900">
                          Bulky Floor Mat Parcel ({item.weightKg || 4.2}kg)
                        </span>
                      )}
                      {item.shippingTier === 'heavy_bodykit' && (
                        <span className="inline-block mt-1 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[10px] font-semibold text-red-900">
                          Heavy Freight Kit ({item.weightKg || 7.5}kg)
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.cartItemId)}
                      className="p-1 text-[#6B7280] hover:text-[#DC2626] cursor-pointer shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-[#F8F9FA]">
                      <button
                        type="button"
                        onClick={() =>
                          item.qty <= 1
                            ? onRemoveItem(item.cartItemId)
                            : onUpdateQty(item.cartItemId, -1)
                        }
                        aria-label={item.qty <= 1 ? 'Remove item from cart' : 'Decrease quantity'}
                        className="p-1.5 hover:text-[#DC2626] text-[#6B7280] cursor-pointer"
                      >
                        {item.qty <= 1 ? <Trash2 className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                      </button>
                      <span className="px-2.5 text-xs font-bold tabular-nums text-[#111827]">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.cartItemId, 1)}
                        className="p-1.5 hover:text-[#111827] text-[#6B7280] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-bold text-[#111827] tabular-nums">
                      {formatPKR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Weight Shipping + Mandatory Rs. 5,000+ Advance Policy Notice */}
        {items.length > 0 && (
          <div className="p-5 sm:p-6 border-t border-[#E5E7EB] bg-white space-y-3.5">
            {/* Fulfillment Switch */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onChangeFulfillment('cod')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  fulfillmentMode === 'cod'
                    ? 'border-[#15803D] bg-[#F0FDF4] ring-1 ring-[#15803D]'
                    : 'border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111827]">
                  <Truck className="w-3.5 h-3.5 text-[#15803D]" />
                  Courier Delivery
                </div>
                <div className="text-[10px] text-[#6B7280] mt-0.5">
                  Weight/City Parcel Rate
                </div>
              </button>

              <button
                onClick={() => onChangeFulfillment('f10-install')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                  fulfillmentMode === 'f10-install'
                    ? 'border-[#15803D] bg-[#F0FDF4] ring-1 ring-[#15803D]'
                    : 'border-[#E5E7EB]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#111827]">
                  <Wrench className="w-3.5 h-3.5 text-[#15803D]" />
                  F-10 Bay Install
                </div>
                <div className="text-[10px] text-[#6B7280] mt-0.5">
                  Zero Courier · Shop 11-A ISB
                </div>
              </button>
            </div>

            {/* Mandatory Rs. 5,000+ Advance Payment Rule Tagline */}
            {fulfillmentMode === 'cod' && (
              <div
                className={`p-3 rounded-xl border text-[11px] leading-snug flex items-start gap-2 ${
                  subtotal > ADVANCE_PAYMENT_THRESHOLD
                    ? 'bg-red-50 border-red-200 text-red-900'
                    : 'bg-[#F0FDF4] border-[#15803D]/25 text-[#166534]'
                }`}
              >
                {subtotal > ADVANCE_PAYMENT_THRESHOLD ? (
                  <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                ) : (
                  <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                )}
                <div>
                  <strong>
                    {subtotal > ADVANCE_PAYMENT_THRESHOLD
                      ? 'Advance Payment Policy:'
                      : 'Eligible for Full COD:'}
                  </strong>{' '}
                  {advCalc.policyHeadline}
                </div>
              </div>
            )}

            {/* Totals Breakdown (No Blanket Free Shipping!) */}
            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="flex justify-between text-[#4B5563]">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold text-[#111827]">
                  {formatPKR(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-[#4B5563]">
                <span>
                  {fulfillmentMode === 'f10-install'
                    ? 'F-10 Studio Pickup / Fitting'
                    : `Parcel Shipping (${shipCalc.totalWeightKg}kg · ${city})`}
                </span>
                <span className="tabular-nums font-semibold text-[#111827]">
                  {fulfillmentMode === 'f10-install'
                    ? 'Rs. 0 (Studio Bay)'
                    : formatPKR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#111827] pt-1.5 border-t border-[#E5E7EB]">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#15803D]">{formatPKR(total)}</span>
              </div>
            </div>

            {fulfillmentMode === 'f10-install' && (
              <div className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] flex items-center gap-2 text-[11px] text-[#111827]">
                <MapPin className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>Pay after installation at Shop 11-A, F-10 Markaz, Islamabad.</span>
              </div>
            )}

            <button
              onClick={onProceedCheckout}
              className="w-full py-3.5 px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-display font-bold text-sm transition-colors cursor-pointer shadow-sm"
            >
              {fulfillmentMode === 'f10-install'
                ? `Reserve F-10 Slot & Order — ${formatPKR(total)}`
                : subtotal > ADVANCE_PAYMENT_THRESHOLD
                ? `Proceed to Advance Checkout — ${formatPKR(total)}`
                : `Order Now (COD Available) — ${formatPKR(total)}`}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
