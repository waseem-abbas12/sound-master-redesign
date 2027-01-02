import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  ShieldCheck,
  Truck,
  Wrench,
  X,
} from 'lucide-react';
import { createOrder } from '../api/client';
import { CartItem, GarageSelection } from '../types';
import { formatPKR } from '../utils/format';
import {
  ADVANCE_PAYMENT_THRESHOLD,
  calculateAdvancePolicy,
  calculateCartShipping,
} from '../utils/shipping';
import { InvoiceData } from './StudioInvoiceModal';
import { StudioImage } from './StudioImage';

interface CodBookingModalProps {
  open: boolean;
  items: CartItem[];
  garage: GarageSelection | null;
  city: string;
  fulfillmentMode: 'cod' | 'f10-install';
  onChangeCity: (city: string) => void;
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
  city,
  fulfillmentMode,
  onChangeCity,
  onClose,
  onOrderConfirmed,
  onTrackCreatedOrder,
  onOpenInvoice,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [vehicleConfirm, setVehicleConfirm] = useState(
    garage ? `${garage.make} ${garage.model} · ${garage.generation}` : ''
  );
  const [slotWindow, setSlotWindow] = useState('Today · 2:00 PM – 5:00 PM');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'advance_transfer'>('cod');
  const [paymentRef, setPaymentRef] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNo: string;
    courier: string;
    trackingCn: string;
    status: string;
    advanceRequired: boolean;
    advanceAmount: number;
    totalWeightKg: number;
    subtotal: number;
    shippingFee: number;
    total: number;
    snapshotSummary: string;
    snapshotItems: { title: string; variantLabel: string; unitPrice: number; qty: number }[];
  } | null>(null);

  const subtotal = items.reduce((a, b) => a + b.price * b.qty, 0);
  const shipCalc = calculateCartShipping(items, fulfillmentMode, city);
  const advCalc = calculateAdvancePolicy(subtotal, fulfillmentMode);
  const shipping = shipCalc.shippingFee;
  const total = subtotal + shipping;
  const codRestricted = fulfillmentMode === 'cod' && subtotal > ADVANCE_PAYMENT_THRESHOLD;

  useEffect(() => {
    if (open && garage) {
      setVehicleConfirm(`${garage.make} ${garage.model} · ${garage.generation}`);
    }
  }, [open, garage]);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (codRestricted) {
      setPaymentMethod('advance_transfer');
    } else {
      setPaymentMethod('cod');
    }
  }, [open, codRestricted]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || items.length === 0) return;
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid WhatsApp / mobile number (e.g. 0300-1234567).');
      return;
    }
    if (vehicleConfirm.trim().length < 3) {
      setError('Please confirm your car make, model, and year.');
      return;
    }
    if (fulfillmentMode === 'cod' && address.trim().length < 4) {
      setError('Please enter your complete street delivery address.');
      return;
    }
    if (!agreedTerms) {
      setError('Please tick the confirmation box to proceed with your order.');
      return;
    }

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
        paymentMethod:
          fulfillmentMode === 'f10-install'
            ? 'f10_pay_at_bay'
            : codRestricted
            ? 'advance_transfer'
            : paymentMethod,
        paymentRef: paymentRef.trim() || undefined,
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
        advanceRequired: res.order.advanceRequired,
        advanceAmount: res.order.advanceAmount,
        totalWeightKg: res.order.totalWeightKg,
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
      `Mode: ${fulfillmentMode === 'f10-install' ? `F-10 Studio Install (${slotWindow})` : `Courier (${city} · ${confirmedOrder?.totalWeightKg || shipCalc.totalWeightKg}kg)`}\n` +
      `${confirmedOrder?.advanceRequired ? `Advance Payment Required: ${formatPKR(confirmedOrder.advanceAmount)}\n` : ''}` +
      `Name: ${name}\nPhone: ${phone}\nVehicle: ${vehicleConfirm}\n` +
      `Items: ${confirmedOrder?.snapshotSummary || ''}\nTotal: ${formatPKR(
        confirmedOrder?.total ?? total
      )}`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#E5E7EB] overflow-hidden max-h-[92vh] flex flex-col">
        {/* Forest Green Studio Header */}
        <div className="px-6 py-4 bg-[#14532D] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {fulfillmentMode === 'f10-install' ? (
              <Wrench className="w-5 h-5 text-emerald-200" />
            ) : (
              <Truck className="w-5 h-5 text-emerald-200" />
            )}
            <div>
              <h2 className="font-display font-bold text-base">
                {confirmedOrder
                  ? `Order Saved — ${confirmedOrder.orderNo}`
                  : fulfillmentMode === 'f10-install'
                  ? 'Reserve F-10 Markaz Studio Bay'
                  : 'Checkout & Weight-Calculated Shipping'}
              </h2>
              <p className="text-[11px] text-emerald-100">
                {fulfillmentMode === 'f10-install'
                  ? 'Shop 11-A, Basement, Capital Business Center, F-10 Markaz'
                  : 'Orders above Rs. 5,000 require initial advance confirmation before dispatch'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto">
            <div className="w-16 h-16 rounded-full bg-[#DCFCE7] border border-[#15803D]/30 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#15803D]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-2xl text-[#111827]">
                Thank You, {name || 'Driver'}!
              </h3>
              <p className="text-sm text-[#4B5563] mt-1">
                Order <span className="font-mono-tech font-bold text-[#111827]">{confirmedOrder.orderNo}</span>{' '}
                is saved for{' '}
                <span className="font-semibold text-[#111827]">{vehicleConfirm}</span>.
              </p>
              <div className="mt-2 inline-flex flex-wrap justify-center items-center gap-2 px-3 py-1 rounded-full bg-[#F5F7FA] border border-[#E5E7EB] font-mono-tech text-xs text-[#111827]">
                <span>{confirmedOrder.courier}</span>
                <span>·</span>
                <span>CN: {confirmedOrder.trackingCn}</span>
                <span>·</span>
                <span>{confirmedOrder.totalWeightKg}kg</span>
                <span>·</span>
                <span className="font-bold text-[#15803D]">{formatPKR(confirmedOrder.total)}</span>
              </div>
            </div>

            {confirmedOrder.advanceRequired && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-950 space-y-1">
                <div className="font-bold">
                  Initial Advance Required: {formatPKR(confirmedOrder.advanceAmount)} (Remaining{' '}
                  {formatPKR(confirmedOrder.total - confirmedOrder.advanceAmount)} COD)
                </div>
                <p>
                  Please share your Bank IBFT / Raast / JazzCash transfer screenshot to WhatsApp{' '}
                  <strong>0344-4555572</strong> referencing <strong>{confirmedOrder.orderNo}</strong> to trigger dispatch.
                </p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-[#F5F7FA] border border-[#E5E7EB] text-left text-xs space-y-1.5 text-[#374151]">
              <div className="font-bold text-[#111827]">Next Steps:</div>
              {fulfillmentMode === 'f10-install' ? (
                <>
                  <div>1. Your bay slot ({slotWindow}) is reserved at F-10 Markaz.</div>
                  <div>2. Technician stages your exact vehicle couplers &amp; mats before arrival.</div>
                  <div>3. Pay after inspecting everything inside your car.</div>
                </>
              ) : (
                <>
                  <div>1. Technician verifies your car trim on WhatsApp within 15 minutes.</div>
                  <div>2. Electronics orders receive a live bench-test video prior to courier pickup.</div>
                  <div>3. Track order status live on our Track Order page anytime.</div>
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
                className="flex-1 py-3.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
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
                className="py-3.5 px-4 rounded-xl border border-[#E5E7EB] hover:border-[#15803D] text-[#111827] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Invoice PDF
              </button>
              <a
                href={whatsappSummaryHref}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-3.5 px-4 rounded-xl bg-[#111827] hover:bg-[#1f2937] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#DC2626] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Live Order & Parcel Weight Summary */}
            <div className="p-3.5 rounded-2xl bg-[#F5F7FA] border border-[#E5E7EB] space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-white overflow-hidden border border-[#E5E7EB] shrink-0">
                    <StudioImage
                      src={items[0]?.image || ''}
                      alt={items[0]?.title || 'Selected item'}
                      eager
                      width={96}
                      height={96}
                      className="w-full h-full object-contain p-1 block"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#111827] truncate">
                      {items.length === 1
                        ? items[0].title
                        : `${items[0].title} + ${items.length - 1} more`}
                    </div>
                    <div className="text-[11px] text-[#4B5563] flex items-center gap-1 mt-0.5">
                      <Package className="w-3 h-3 text-[#15803D]" />
                      {shipCalc.tierLabel} · {shipCalc.totalWeightKg} kg
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold tabular-nums text-[#15803D]">
                    {formatPKR(total)}
                  </div>
                  <div className="text-[10px] text-[#6B7280] tabular-nums">
                    Ship: {shipping === 0 ? 'Rs. 0 (Studio)' : formatPKR(shipping)}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Hamza Tariq"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
                  WhatsApp Mobile *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#15803D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111827] mb-1">
                Confirm Car Make, Model &amp; Year *
              </label>
              <input
                required
                type="text"
                value={vehicleConfirm}
                onChange={(e) => setVehicleConfirm(e.target.value)}
                placeholder="e.g. 2024 Haval H6 HEV / 2025 BYD Atto 3"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#15803D]/40 bg-[#F0FDF4]/50 text-sm focus:outline-none focus:border-[#15803D]"
              />
            </div>

            {fulfillmentMode === 'cod' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      City (Affects Rate) *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => onChangeCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-sm bg-white focus:outline-none focus:border-[#15803D]"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Delivery Street Address *
                    </label>
                    <input
                      required
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Street, Sector / Phase"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#15803D]"
                    />
                  </div>
                </div>

                {/* Rule 1: Rs. 5,000+ Advance Payment Notice & Enforcement */}
                {codRestricted ? (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-red-900">
                      <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-[#DC2626] mb-0.5">
                          Partial Advance Required (Orders &gt; Rs. 5,000)
                        </strong>
                        Note: Cash on Delivery (COD) is not available for orders exceeding Rs. 5,000. An initial advance payment of{' '}
                        <strong>{formatPKR(advCalc.advanceAmount)}</strong> is required to confirm your order.
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-red-200/80 text-xs space-y-1.5 text-[#111827]">
                      <div className="font-bold flex items-center gap-1.5 text-[#15803D]">
                        <Building2 className="w-3.5 h-3.5" />
                        Official Sound Master Advance Channels
                      </div>
                      <div className="font-mono-tech text-[11px] bg-[#F8F9FA] p-2 rounded-lg border border-[#E5E7EB] space-y-0.5">
                        <div><strong>Bank:</strong> Meezan Bank (F-10 Markaz Branch, Islamabad)</div>
                        <div><strong>Title:</strong> SOUND MASTER</div>
                        <div><strong>A/C No:</strong> 0304-0106482911</div>
                        <div><strong>IBAN:</strong> PK42MEZN0003040106482911</div>
                      </div>
                      <div>• <strong>Raast ID / JazzCash / EasyPaisa:</strong> 0344-4555572</div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#111827] mb-1">
                        Payment Reference / Note (Optional — or send screenshot on WhatsApp)
                      </label>
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value)}
                        placeholder="e.g. Meezan IBFT Ref #88412 or Will send on WhatsApp"
                        className="w-full px-3 py-2 rounded-xl border border-red-200 bg-white text-xs focus:outline-none focus:border-[#15803D]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                        paymentMethod === 'cod'
                          ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                          : 'border-[#E5E7EB]'
                      }`}
                    >
                      <div className="font-bold">Cash on Delivery (COD)</div>
                      <div className="text-[10px] opacity-80">Allowed for orders ≤ Rs. 5,000</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('advance_transfer')}
                      className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                        paymentMethod === 'advance_transfer'
                          ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                          : 'border-[#E5E7EB]'
                      }`}
                    >
                      <div className="font-bold">Online / Raast Transfer</div>
                      <div className="text-[10px] opacity-80">Bank IBFT / JazzCash / EasyPaisa</div>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1">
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
                          ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                          : 'border-[#E5E7EB] text-[#111827]'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>{slot}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-2 text-[11px] text-[#6B7280] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                  Shop 11-A, Basement, Capital Business Center, F-10 Markaz
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#6B7280] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                required
                className="mt-0.5 accent-[#15803D]"
              />
              <span>
                I confirm my vehicle details and understand the shipping class &amp; Rs. 5,000+ advance policy.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#15803D] hover:bg-[#166534] disabled:opacity-50 text-white font-display font-bold text-sm sm:text-base transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              {submitting
                ? 'Saving Order to Database...'
                : fulfillmentMode === 'f10-install'
                ? `Confirm F-10 Bay Slot — ${formatPKR(total)}`
                : codRestricted
                ? `Place Order (${formatPKR(advCalc.advanceAmount)} Advance) — ${formatPKR(total)}`
                : paymentMethod === 'advance_transfer'
                ? `Place Online Transfer Order — ${formatPKR(total)}`
                : `Confirm COD Order — ${formatPKR(total)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
