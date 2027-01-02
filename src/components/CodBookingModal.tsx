import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Printer,
  ShieldCheck,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { createOrder } from '../api/client';
import { CartItem, GarageSelection } from '../types';
import { formatPKR } from '../utils/format';
import { InvoiceData } from './StudioInvoiceModal';

interface CodBookingModalProps {
  open: boolean;
  items: CartItem[];
  garage: GarageSelection | null;
  fulfillmentMode: 'cod' | 'f10-install';
  onClose: () => void;
  onOrderConfirmed: () => void;
  onTrackCreatedOrder: (orderNo: string) => void;
  onOpenInvoice: (invoice: InvoiceData) => void;
}

const PAKISTAN_CITIES = [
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

export const CodBookingModal: React.FC<CodBookingModalProps> = ({
  open,
  items,
  garage,
  fulfillmentMode,
  onClose,
  onOrderConfirmed,
  onTrackCreatedOrder,
  onOpenInvoice,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Islamabad');
  const [address, setAddress] = useState('');
  const [vehicleConfirm, setVehicleConfirm] = useState(
    garage ? `${garage.make} ${garage.model} (${garage.generation})` : ''
  );
  const [slotWindow, setSlotWindow] = useState('Today · 2:00 PM – 5:00 PM');
  const [agreedTerms, setAgreedTerms] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNo: string;
    courier: string;
    trackingCn: string;
    status: string;
    subtotal: number;
    shippingFee: number;
    total: number;
    snapshotSummary: string;
    snapshotItems: { title: string; variantLabel: string; unitPrice: number; qty: number }[];
  } | null>(null);

  useEffect(() => {
    if (garage && !vehicleConfirm) {
      setVehicleConfirm(`${garage.make} ${garage.model} (${garage.generation})`);
    }
  }, [garage, vehicleConfirm]);

  if (!open) return null;

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const shipping = fulfillmentMode === 'f10-install' || subtotal >= 7500 ? 0 : 350;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;

    setSubmitting(true);
    setError(null);
    try {
      const snapshotSummary = items.map((i) => `${i.title} x${i.qty}`).join(', ');
      const res = await createOrder({
        customerName: name,
        customerPhone: phone,
        city,
        address: fulfillmentMode === 'f10-install' ? 'F-10 Studio Installation' : address,
        vehicleConfirm,
        fulfillmentMode,
        slotWindow: fulfillmentMode === 'f10-install' ? slotWindow : undefined,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          qty: i.qty,
          audioTrim: i.audioTrim,
        })),
      });

      const snapshotItems = items.map((i) => ({
        title: i.title,
        variantLabel: i.variantLabel,
        unitPrice: i.price,
        qty: i.qty,
      }));
      setConfirmedOrder({
        orderNo: res.order.orderNo,
        courier: res.order.courier,
        trackingCn: res.order.trackingCn,
        status: res.order.status,
        subtotal: res.order.subtotal,
        shippingFee: res.order.shippingFee,
        total: res.order.total,
        snapshotSummary,
        snapshotItems,
      });
      onOrderConfirmed();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order. Please check inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummaryHref = `https://wa.me/923444555572?text=${encodeURIComponent(
    `Assalam-o-Alaikum Sound Master! Order ${confirmedOrder?.orderNo || ''}\n` +
      `Tracking CN: ${confirmedOrder?.trackingCn || ''} (${confirmedOrder?.courier || ''})\n` +
      `Mode: ${fulfillmentMode === 'f10-install' ? `F-10 Studio Install (${slotWindow})` : `Nationwide COD (${city})`}\n` +
      `Name: ${name}\nPhone: ${phone}\nVehicle: ${vehicleConfirm}\n` +
      `Items: ${confirmedOrder?.snapshotSummary || ''}\nTotal: ${formatPKR(
        confirmedOrder?.total ?? total
      )}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
        onClick={() => {
          setConfirmedOrder(null);
          onClose();
        }}
      />

      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#E5E5EA] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Bar */}
        <div className="px-6 py-4 bg-[#0B0C0E] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {fulfillmentMode === 'f10-install' ? (
              <Wrench className="w-5 h-5 text-[#E8C868]" />
            ) : (
              <Truck className="w-5 h-5 text-[#E8C868]" />
            )}
            <div>
              <h2 className="font-display font-bold text-base">
                {confirmedOrder
                  ? `Order Saved — ${confirmedOrder.orderNo}`
                  : fulfillmentMode === 'f10-install'
                  ? 'Reserve F-10 Markaz Studio Bay'
                  : '1-Step Cash on Delivery Checkout'}
              </h2>
              <p className="text-[11px] text-white/70">
                {fulfillmentMode === 'f10-install'
                  ? 'Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz'
                  : '60-second WhatsApp fitment verification before courier dispatch'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-[#F0FDFA] border border-[#0F766E]/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#0F766E]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-2xl text-[#141416]">
                Thank You, {name || 'Driver'}!
              </h3>
              <p className="text-sm text-[#6E6E73] mt-1">
                Order <span className="font-mono-tech font-bold text-[#141416]">{confirmedOrder.orderNo}</span>{' '}
                is saved in our database for{' '}
                <span className="font-semibold text-[#141416]">{vehicleConfirm}</span>.
              </p>
              <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F5F7] border border-[#E5E5EA] font-mono-tech text-xs text-[#141416]">
                <span>{confirmedOrder.courier}</span>
                <span>·</span>
                <span>CN: {confirmedOrder.trackingCn}</span>
                <span>·</span>
                <span className="font-bold">{formatPKR(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] text-left text-xs space-y-1.5">
              <div className="font-bold text-[#141416]">What Happens Next:</div>
              {fulfillmentMode === 'f10-install' ? (
                <>
                  <div>1. Your bay slot ({slotWindow}) is reserved at F-10 Markaz.</div>
                  <div>2. Technician prepares the exact zero-splice OEM couplers before you arrive.</div>
                  <div>3. Pay only after testing everything inside your car.</div>
                </>
              ) : (
                <>
                  <div>1. Our F-10 technician confirms your car model/year on WhatsApp within 15 mins.</div>
                  <div>2. Electronics orders receive a live bench-test video before {confirmedOrder.courier} pickup.</div>
                  <div>3. Track live milestones directly on our Track Order page anytime.</div>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                onClick={() => {
                  const ord = confirmedOrder.orderNo;
                  setConfirmedOrder(null);
                  onClose();
                  onTrackCreatedOrder(ord);
                }}
                className="flex-1 py-3.5 px-4 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                Track Order Live
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  onOpenInvoice({
                    orderNo: confirmedOrder.orderNo,
                    customerName: name,
                    customerPhone: phone,
                    city: fulfillmentMode === 'f10-install' ? 'Islamabad (F-10 Studio)' : city,
                    address: fulfillmentMode === 'f10-install' ? 'Shop 11-A, F-10 Markaz' : address,
                    vehicleConfirm,
                    courier: confirmedOrder.courier,
                    trackingCn: confirmedOrder.trackingCn,
                    status: confirmedOrder.status,
                    subtotal: confirmedOrder.subtotal,
                    shippingFee: confirmedOrder.shippingFee,
                    total: confirmedOrder.total,
                    items: confirmedOrder.snapshotItems,
                  });
                }}
                className="py-3.5 px-4 rounded-full border border-[#E5E5EA] hover:border-[#141416] text-[#141416] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Invoice PDF
              </button>
              <a
                href={whatsappSummaryHref}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3.5 px-4 rounded-full bg-[#0F766E] hover:bg-[#0d645d] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D92D20] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Compact Item Summary */}
            <div className="p-3 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={items[0]?.image}
                  alt={items[0]?.title || 'Selected upgrade'}
                  className="w-14 h-14 rounded-xl bg-[#EAEAEF] object-cover border border-[#E5E5EA] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#141416] truncate">
                    {items.length === 1
                      ? items[0].title
                      : `${items[0].title} + ${items.length - 1} more`}
                  </div>
                  <div className="text-[11px] text-[#6E6E73]">
                    {shipping === 0 ? 'Free Shipping / Pickup' : `Includes Rs. ${shipping} Courier`}
                  </div>
                </div>
              </div>
              <div className="text-sm font-bold tabular-nums text-[#141416] shrink-0">
                {formatPKR(total)}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-sm focus:outline-none focus:border-[#141416]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1">
                  WhatsApp Mobile *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-sm focus:outline-none focus:border-[#141416]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141416] mb-1">
                Confirm Your Car Make, Model &amp; Year *
              </label>
              <input
                required
                type="text"
                value={vehicleConfirm}
                onChange={(e) => setVehicleConfirm(e.target.value)}
                placeholder="e.g. 2024 Haval H6 HEV / 2025 BYD Atto 3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#0F766E]/40 bg-[#F0FDFA]/40 text-sm focus:outline-none focus:border-[#0F766E]"
              />
              <p className="text-[11px] text-[#6E6E73] mt-1">
                Prevents wrong mold or coupler dispatch before packing.
              </p>
            </div>

            {fulfillmentMode === 'cod' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    City *
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#E5E5EA] text-sm bg-white focus:outline-none focus:border-[#141416]"
                  >
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#141416] mb-1">
                    Delivery Street Address *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Street, Sector / Phase"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-sm focus:outline-none focus:border-[#141416]"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#141416] mb-1">
                  Preferred F-10 Bay Installation Window *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    'Today · 2:00 PM – 5:00 PM',
                    'Today · 5:00 PM – 8:00 PM',
                    'Tomorrow · 11:00 AM – 2:00 PM',
                  ].map((slot) => (
                    <button
                      type="button"
                      key={slot}
                      onClick={() => setSlotWindow(slot)}
                      className={`p-2.5 rounded-xl border text-xs font-medium text-left flex items-center gap-1.5 cursor-pointer ${
                        slotWindow === slot
                          ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                          : 'border-[#E5E5EA] text-[#141416]'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{slot}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-[11px] text-[#6E6E73] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#8F6A05]" />
                  Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#6E6E73] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                required
                className="mt-0.5 accent-[#141416]"
              />
              <span>
                I confirm my vehicle details and agree to Sound Master&apos;s 7-Day Fitment Match Guarantee &amp; transparent warranty terms.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-full bg-[#141416] hover:bg-[#8F6A05] disabled:opacity-50 text-white font-display font-semibold text-sm sm:text-base transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#E8C868]" />
              {submitting
                ? 'Saving Order to Studio Database...'
                : fulfillmentMode === 'f10-install'
                ? `Confirm F-10 Bay Booking — ${formatPKR(total)}`
                : `Confirm COD Order — ${formatPKR(total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
