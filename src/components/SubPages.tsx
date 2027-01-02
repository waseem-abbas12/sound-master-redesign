import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Printer,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import {
  BookingSlotInfo,
  createBooking,
  fetchBookingSlots,
  submitInquiry,
  trackOrder,
} from '../api/client';
import { GarageSelection, OrderRecord } from '../types';
import { formatPKR } from '../utils/format';
import { InvoiceData } from './StudioInvoiceModal';

export const F10StudioPage: React.FC<{
  garage: GarageSelection | null;
  onBookSlot: () => void;
}> = ({ garage, onBookSlot }) => {
  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedService, setSelectedService] = useState('QLED Android / CarPlay Install');
  const [bookingDate, setBookingDate] = useState(todayStr);
  const [slots, setSlots] = useState<BookingSlotInfo[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('3:30 PM – 5:00 PM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState(
    garage ? `${garage.make} ${garage.model} · ${garage.generation}` : ''
  );
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    bookingNo: string;
    bookingDate: string;
    slotWindow: string;
    serviceType: string;
  } | null>(null);

  useEffect(() => {
    if (garage) {
      setVehicleInfo(`${garage.make} ${garage.model} · ${garage.generation}`);
    }
  }, [garage]);

  useEffect(() => {
    let cancelled = false;
    fetchBookingSlots(bookingDate)
      .then((res) => {
        if (!cancelled) {
          setSlots(res.slots);
          const firstAvail = res.slots.find((s) => s.available);
          if (firstAvail && !res.slots.find((s) => s.window === selectedSlot && s.available)) {
            setSelectedSlot(firstAvail.window);
          }
        }
      })
      .catch(() => {
        // fallback windows if offline
      });
    return () => {
      cancelled = true;
    };
  }, [bookingDate]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await createBooking({
        customerName,
        customerPhone,
        vehicleInfo,
        serviceType: selectedService,
        bookingDate,
        slotWindow: selectedSlot,
        notes,
      });
      setConfirmedBooking(res.booking);
      const updated = await fetchBookingSlots(bookingDate);
      setSlots(updated.slots);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reserve bay');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      {/* Dark Carbon Hero */}
      <section className="bg-[#0B0C0E] text-white py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C99A1C]/15 border border-[#C99A1C]/40 text-[#E8C868] text-xs font-semibold">
              <Wrench className="w-3.5 h-3.5" />
              F-10 Markaz Installation &amp; Calibration Studio
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight leading-[1.1]">
              Upgrade Your Cabin. Keep Every Factory Wire Intact.
            </h1>
            <p className="text-white/75 text-sm sm:text-base leading-relaxed">
              Visit Shop 11-A, Capital Business Center, F-10 Markaz, Islamabad. No flathead screwdrivers, no spliced wires, and zero dealership warranty anxiety for BYD, Haval, Deepal, Tank 500, and Toyota/Honda owners.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="font-bold text-[#E8C868]">Zero-Splice Guarantee</div>
                <div className="text-white/70 mt-1">Pin-to-pin OEM couplers &amp; fuse-tap power</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                <div className="font-bold text-[#E8C868]">1-Year Studio Warranty</div>
                <div className="text-white/70 mt-1">Covers hardware, CAN-bus &amp; workmanship</div>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden border border-white/15 shadow-2xl">
              <img
                src="/images/studio-f10-bay.webp"
                alt="Sound Master F-10 Markaz Installation Studio"
                className="w-full h-72 sm:h-96 object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Live Database-Backed Bay Booking Configurator */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#141416]">
                Reserve an Installation Bay Slot
              </h2>
              <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
                Live F-10 studio availability (2 dedicated bays). We pre-stage your OEM couplers before arrival.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#0F766E]/30 text-[#0F766E] text-xs font-semibold self-start">
              <Clock className="w-3.5 h-3.5" />
              Selected: {selectedSlot}
            </span>
          </div>

          {confirmedBooking ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#0F766E]/30 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#F0FDFA] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-[#0F766E]" />
              </div>
              <h3 className="font-display font-bold text-2xl text-[#141416]">
                Bay Reserved — {confirmedBooking.bookingNo}
              </h3>
              <p className="text-sm text-[#6E6E73]">
                {confirmedBooking.serviceType} scheduled for{' '}
                <strong className="text-[#141416]">
                  {confirmedBooking.bookingDate} ({confirmedBooking.slotWindow})
                </strong>{' '}
                at Shop 11-A, Capital Business Center, F-10 Markaz.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/923444555572?text=${encodeURIComponent(
                    `Assalam-o-Alaikum Sound Master F-10! Confirmed Bay Booking ${confirmedBooking.bookingNo} for ${confirmedBooking.bookingDate} (${confirmedBooking.slotWindow}) — ${confirmedBooking.serviceType} (${vehicleInfo}).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3 rounded-full bg-[#0F766E] text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send Pass to WhatsApp
                </a>
                <button
                  onClick={() => setConfirmedBooking(null)}
                  className="px-6 py-3 rounded-full border border-[#E5E5EA] text-sm font-semibold cursor-pointer"
                >
                  Book Another Slot
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookingSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                    1. Select Service Type
                  </label>
                  <div className="space-y-2">
                    {[
                      'QLED Android / CarPlay Install',
                      '4K Dashcam (OBD / Fuse-Tap)',
                      'DSP Audio & Sound Deadening',
                      'Bi-LED Laser Projector Aiming',
                      'TPE Mats & Exterior Kit Fitting',
                    ].map((srv) => (
                      <button
                        type="button"
                        key={srv}
                        onClick={() => setSelectedService(srv)}
                        className={`w-full px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between cursor-pointer ${
                          selectedService === srv
                            ? 'bg-[#141416] text-white border-[#141416]'
                            : 'bg-white text-[#141416] border-[#E5E5EA]'
                        }`}
                      >
                        <span>{srv}</span>
                        {selectedService === srv && (
                          <CheckCircle2 className="w-4 h-4 text-[#E8C868]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73] mb-2">
                    2. Choose Date &amp; Live Slot
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full mb-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {(slots.length > 0
                      ? slots
                      : [
                          { window: '11:00 AM – 1:00 PM', booked: 0, remaining: 2, available: true },
                          { window: '1:30 PM – 3:30 PM', booked: 0, remaining: 2, available: true },
                          { window: '3:30 PM – 5:00 PM', booked: 0, remaining: 2, available: true },
                          { window: '6:00 PM – 7:30 PM', booked: 0, remaining: 2, available: true },
                        ]
                    ).map((slot) => (
                      <button
                        type="button"
                        disabled={!slot.available}
                        key={slot.window}
                        onClick={() => setSelectedSlot(slot.window)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 ${
                          selectedSlot === slot.window
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-white text-[#141416] border-[#E5E5EA]'
                        }`}
                      >
                        <div className="text-xs font-semibold flex items-center gap-1">
                          <Calendar className="w-3 h-3 shrink-0" />
                          <span className="truncate">{slot.window}</span>
                        </div>
                        <div className="text-[10px] opacity-80 mt-0.5">
                          {slot.available ? `${slot.remaining} bay left` : 'Slot Full'}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  3. Driver &amp; Vehicle Details
                </label>

                {error && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D92D20] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="WhatsApp Number (03XX-XXXXXXX) *"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
                <input
                  required
                  type="text"
                  value={vehicleInfo}
                  onChange={(e) => setVehicleInfo(e.target.value)}
                  placeholder="Car Make, Model & Year (e.g. 2025 Haval H6 HEV) *"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional notes (e.g. factory 360 camera retention, OBD dashcam)"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />

                <div className="p-3.5 rounded-2xl bg-white border border-[#E5E5EA] space-y-1 text-xs">
                  <div className="font-bold text-[#141416] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#8F6A05]" />
                    2H Capital Business Center, F-10 Markaz
                  </div>
                  <p className="text-[#6E6E73]">
                    Pay only after installation &amp; inspection inside your car.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 rounded-full bg-[#141416] hover:bg-[#8F6A05] disabled:opacity-50 text-white font-semibold text-sm cursor-pointer transition-colors"
                >
                  {submitting ? 'Reserving F-10 Bay...' : `Confirm Bay Slot (${selectedSlot})`}
                </button>
                <button
                  type="button"
                  onClick={onBookSlot}
                  className="w-full py-2.5 px-5 rounded-full border border-[#E5E5EA] bg-white hover:border-[#141416] text-xs font-semibold text-[#141416] cursor-pointer"
                >
                  Or Browse Compatible Upgrades First
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export const TrackOrderPage: React.FC<{
  initialOrderNo?: string;
  onOpenInvoice?: (invoice: InvoiceData) => void;
}> = ({ initialOrderNo, onOpenInvoice }) => {
  const [trackingNo, setTrackingNo] = useState(initialOrderNo || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<OrderRecord | null>(null);

  const performLookup = async (code: string) => {
    const clean = code.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await trackOrder(clean);
      setOrder(res);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNo) {
      setTrackingNo(initialOrderNo);
      performLookup(initialOrderNo);
    }
  }, [initialOrderNo]);

  const getProgressSteps = (o: OrderRecord) => {
    if (o.fulfillmentMode === 'f10-install') {
      const idx =
        o.status === 'Delivered' || o.status === 'Installed'
          ? 3
          : o.status === 'Bench-Tested F-10'
          ? 2
          : 1;
      return [
        { label: 'Order Logged', done: true },
        { label: 'Couplers Staged F-10', done: idx >= 1 },
        { label: 'Bench-Tested', done: idx >= 2 },
        { label: 'Installed & Tested', done: idx >= 3 },
      ];
    }
    const idx =
      o.status === 'Delivered'
        ? 3
        : o.status === 'Out for Delivery' || o.status === 'Dispatched'
        ? 2
        : o.status === 'Bench-Tested F-10'
        ? 1
        : 0;
    return [
      { label: 'Verified COD', done: true },
      { label: 'Bench-Tested F-10', done: idx >= 1 },
      { label: `In Transit (${o.courier})`, done: idx >= 2 },
      { label: 'Delivered', done: idx >= 3 },
    ];
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] text-xs font-semibold text-[#8F6A05]">
          <Truck className="w-3.5 h-3.5" />
          Live Database Order &amp; Courier Tracker
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#141416]">
          Track Your Sound Master Order
        </h1>
        <p className="text-sm text-[#6E6E73]">
          Enter your Order # (e.g. <span className="font-mono-tech">SM-104289</span>) or Courier CN to inspect real-time status from our database.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            performLookup(trackingNo);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={trackingNo}
            onChange={(e) => setTrackingNo(e.target.value)}
            placeholder="Enter Order # or CN (e.g. SM-104289, PX-88492014)"
            className="flex-1 px-4 py-3 rounded-2xl bg-white border border-[#E5E5EA] text-sm focus:outline-none focus:border-[#141416]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-[#141416] hover:bg-[#8F6A05] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {loading ? 'Searching DB...' : 'Check Live Status'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#6E6E73]">Try sample orders:</span>
          {['SM-104289', 'SM-104250'].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setTrackingNo(sample);
                performLookup(sample);
              }}
              className="px-3 py-1 rounded-full bg-white border border-[#E5E5EA] hover:border-[#141416] font-mono-tech text-xs cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-[#D92D20] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {order && (
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E5E5EA] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono-tech font-bold text-base text-[#141416]">
                  {order.orderNo} · {order.courier} ({order.trackingCn})
                </div>
                <div className="text-xs text-[#6E6E73] mt-0.5">
                  {order.customerName} · {order.city} · Vehicle: <strong>{order.vehicleConfirm}</strong>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#0F766E]/30 text-[#0F766E] text-xs font-semibold">
                {order.status}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-center">
              {getProgressSteps(order).map((step) => (
                <div
                  key={step.label}
                  className={`p-2.5 rounded-xl border ${
                    step.done
                      ? 'bg-[#F0FDFA] border-[#0F766E]/30 text-[#0F766E] font-semibold'
                      : 'bg-[#F5F5F7] border-[#E5E5EA] text-[#6E6E73]'
                  }`}
                >
                  {step.label}
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E5E5EA]">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-10 h-10 rounded-lg object-cover bg-[#F5F5F7] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-[#141416] truncate">{item.title}</div>
                      <div className="text-[#6E6E73]">
                        {item.variantLabel} × {item.qty}
                      </div>
                    </div>
                  </div>
                  <span className="font-bold tabular-nums shrink-0">
                    {formatPKR(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-sm font-bold pt-2 border-t border-[#E5E5EA]">
                <span>Total (PKR)</span>
                <span className="tabular-nums">{formatPKR(order.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E5EA] text-xs text-[#6E6E73]">
              {onOpenInvoice && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenInvoice({
                      orderNo: order.orderNo,
                      customerName: order.customerName,
                      city: order.city,
                      vehicleConfirm: order.vehicleConfirm,
                      courier: order.courier,
                      trackingCn: order.trackingCn,
                      status: order.status,
                      subtotal: order.subtotal,
                      shippingFee: order.shippingFee,
                      total: order.total,
                      items: order.items,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#141416] text-white font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[#E8C868]" />
                  Print Studio Invoice
                </button>
              )}
              <a
                href={`https://wa.me/923444555572?text=${encodeURIComponent(
                  `Assalam-o-Alaikum Sound Master! Tracking update inquiry for ${order.orderNo} (${order.trackingCn})`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#0F766E] underline"
              >
                WhatsApp Dispatch Desk →
              </a>
            </div>
          </div>
        )}

        <div className="text-xs text-[#6E6E73] flex flex-wrap items-center justify-between gap-2 pt-2">
          <span>Islamabad / Rawalpindi: 1–2 working days</span>
          <span>Lahore / Karachi / Major Cities: 2–4 working days</span>
        </div>
      </div>
    </div>
  );
};

export const AboutContactPage: React.FC<{ mode: 'about' | 'contact' }> = ({ mode }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketNo, setTicketNo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await submitInquiry({ name, phone, vehicleInfo, message });
      setTicketNo(res.ticketNo);
      setName('');
      setPhone('');
      setVehicleInfo('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
            {mode === 'about' ? 'About Sound Master Studio' : 'Contact & F-10 Studio Location'}
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#141416] tracking-tight">
            {mode === 'about'
              ? 'Built for Drivers Who Refuse Roadside Guesswork.'
              : 'Visit F-10 Markaz or Message Our Tech Concierge.'}
          </h1>
          <p className="text-sm sm:text-base text-[#6E6E73] leading-relaxed">
            Located at Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad, Sound Master bridges acoustic heritage with modern Pakistani NEV, hybrid SUV, and 4x4 cabin technology—combining honest hardware specs, pin-to-pin OEM couplers, and verified nationwide dispatch.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141416]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                Zero Wire Cutting
              </div>
              <div className="text-xs text-[#6E6E73]">
                All electronics integrate via OEM couplers or fuse-taps.
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#141416]">
                <Cpu className="w-4 h-4 text-[#8F6A05]" />
                Verified Specs Only
              </div>
              <div className="text-xs text-[#6E6E73]">
                No fake spoofed RAM or misleading generic templates.
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <img
            src="/images/studio-f10-bay.webp"
            alt="Sound Master Studio F-10 Islamabad"
            className="w-full h-80 object-cover rounded-3xl border border-[#E5E5EA]"
          />
        </div>
      </div>

      {/* Contact Form & Single-Truth NAP */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 p-6 sm:p-8 rounded-3xl bg-[#0B0C0E] text-white space-y-5">
          <h2 className="font-display font-bold text-xl">Studio Coordinates &amp; Hours</h2>
          <div className="space-y-4 text-sm text-white/80">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#E8C868] shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-white">Address</div>
                Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad (44000)
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#E8C868] shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-white">Phone &amp; WhatsApp Concierge</div>
                +92 344 4555572 (Mon–Sun 10:00 AM – 10:00 PM PKT)
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#E8C868] shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-white">F-10 Installation Studio Hours</div>
                Mon–Thu &amp; Sat: 10:30 AM – 8:30 PM | Fri: 2:00 PM – 9:00 PM
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#E8C868] shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-white">Studio Email</div>
                concierge@soundmasterisb.pk · support@soundmasterisb.pk
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Package className="w-4 h-4 text-[#E8C868] shrink-0 mt-1" />
              <div>
                <div className="font-semibold text-white">Social Channels</div>
                IG @soundmasterf10 · TikTok @soundmasterislamabad · FB @soundmasterf10
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleInquirySubmit}
          className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-4"
        >
          <h2 className="font-display font-bold text-xl text-[#141416]">
            Request Fitment Advice or Corporate Fleet Quote
          </h2>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D92D20]">
              {error}
            </div>
          )}

          {ticketNo ? (
            <div className="p-5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/30 text-sm text-[#0F766E] space-y-2">
              <div className="font-bold">
                Inquiry Logged — Ticket {ticketNo}
              </div>
              <div>
                Saved in our Studio CRM! Our F-10 technician team will reply via WhatsApp shortly.
              </div>
              <button
                type="button"
                onClick={() => setTicketNo(null)}
                className="text-xs font-semibold underline cursor-pointer"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your Name *"
                  className="px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp Number (03XX-XXXXXXX) *"
                  className="px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
              </div>
              <input
                type="text"
                value={vehicleInfo}
                onChange={(e) => setVehicleInfo(e.target.value)}
                placeholder="Car Make, Model & Year (e.g. 2025 Deepal S07)"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
              />
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what upgrade you're planning (Android panel, TPE mats, dashcam, audio, lighting)..."
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                {submitting ? 'Saving Inquiry...' : 'Send to F-10 Concierge'}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
