import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Cpu,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { GarageSelection } from '../types';

export const F10StudioPage: React.FC<{
  garage: GarageSelection | null;
  onBookSlot: () => void;
}> = ({ garage, onBookSlot }) => {
  const [selectedService, setSelectedService] = useState('QLED Android / CarPlay Install');
  const [selectedSlot, setSelectedSlot] = useState('Today · 3:30 PM');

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

      {/* Bay Booking Configurator */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <div className="p-6 sm:p-10 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-2xl text-[#161618]">
                Reserve an Installation Bay Slot
              </h2>
              <p className="text-xs sm:text-sm text-[#6E6E73] mt-1">
                {garage
                  ? `Pre-configured for your ${garage.make} ${garage.model} (${garage.generation})`
                  : 'Skip waiting at F-10 Markaz — we prepare your couplers before you arrive.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#0F766E]/30 text-[#0F766E] text-xs font-semibold self-start">
              <Clock className="w-3.5 h-3.5" />
              Next Available: {selectedSlot}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                    key={srv}
                    onClick={() => setSelectedService(srv)}
                    className={`w-full px-4 py-3 rounded-xl border text-left text-xs sm:text-sm font-medium flex items-center justify-between cursor-pointer ${
                      selectedService === srv
                        ? 'bg-[#161618] text-white border-[#161618]'
                        : 'bg-white text-[#161618] border-[#E5E5EA]'
                    }`}
                  >
                    <span>{srv}</span>
                    {selectedService === srv && <CheckCircle2 className="w-4 h-4 text-[#E8C868]" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
                  2. Pick Bay Window (Mon–Sat · 10:30 AM – 8:30 PM)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    'Today · 3:30 PM',
                    'Today · 6:00 PM',
                    'Tomorrow · 11:30 AM',
                    'Tomorrow · 4:00 PM',
                  ].map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedSlot(slot)}
                      className={`px-3 py-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                        selectedSlot === slot
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-[#161618] border-[#E5E5EA]'
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#E5E5EA] space-y-2 text-xs">
                <div className="font-bold text-[#161618] flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#8F6A05]" />
                  2H Capital Business Center, F-10 Markaz
                </div>
                <p className="text-[#6E6E73]">
                  Shop 11-A, Basement. Dedicated customer lounge while our technicians complete your zero-splice fitment.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <a
                  href={`https://wa.me/923444555572?text=${encodeURIComponent(
                    `Assalam-o-Alaikum Sound Master F-10 Studio! I want to book bay slot: ${selectedSlot} for ${selectedService}${
                      garage ? ` (${garage.make} ${garage.model} ${garage.generation})` : ''
                    }.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3.5 px-5 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#E8C868]" />
                  Lock Slot via WhatsApp ({selectedSlot})
                </a>
                <button
                  onClick={onBookSlot}
                  className="w-full py-3 px-5 rounded-full border border-[#E5E5EA] bg-white hover:border-[#161618] text-xs font-semibold text-[#161618] cursor-pointer"
                >
                  Or Browse Compatible Upgrades First
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const TrackOrderPage: React.FC = () => {
  const [courier, setCourier] = useState<'PostEx' | 'Trax' | 'TCS' | 'Leopards'>('PostEx');
  const [trackingNo, setTrackingNo] = useState('');
  const [statusVisible, setStatusVisible] = useState(false);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F5F7] text-xs font-semibold text-[#8F6A05]">
          <Truck className="w-3.5 h-3.5" />
          Pakistan Multi-Courier Live Tracker
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#161618]">
          Track Your Sound Master Order
        </h1>
        <p className="text-sm text-[#6E6E73]">
          Select your dispatch partner (PostEx, Trax, TCS, or Leopards) and enter your Order # or Consignment Number.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-5">
        <div className="grid grid-cols-4 gap-2">
          {(['PostEx', 'Trax', 'TCS', 'Leopards'] as const).map((c) => (
            <button
              key={c}
              onClick={() => setCourier(c)}
              className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                courier === c
                  ? 'bg-[#161618] text-white border-[#161618]'
                  : 'bg-white text-[#161618] border-[#E5E5EA]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={trackingNo}
            onChange={(e) => setTrackingNo(e.target.value)}
            placeholder={`Enter ${courier} CN or Order # (e.g. SM-104289)`}
            className="flex-1 px-4 py-3 rounded-2xl bg-white border border-[#E5E5EA] text-sm focus:outline-none focus:border-[#161618]"
          />
          <button
            onClick={() => setStatusVisible(true)}
            className="px-6 py-3 rounded-2xl bg-[#161618] hover:bg-[#8F6A05] text-white text-sm font-semibold cursor-pointer"
          >
            Check Status
          </button>
        </div>

        {statusVisible && (
          <div className="p-5 rounded-2xl bg-white border border-[#E5E5EA] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#161618]">
                {trackingNo || 'SM-104289'} · {courier} Priority COD
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] font-semibold">
                In Transit to Hub
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 text-[11px] text-center">
              {[
                { label: 'Bench-Tested F-10', done: true },
                { label: `Picked by ${courier}`, done: true },
                { label: 'City Transit', done: true },
                { label: 'Out for Delivery', done: false },
              ].map((step) => (
                <div
                  key={step.label}
                  className={`p-2 rounded-xl border ${
                    step.done
                      ? 'bg-[#F0FDFA] border-[#0F766E]/30 text-[#0F766E] font-semibold'
                      : 'bg-[#F5F5F7] border-[#E5E5EA] text-[#6E6E73]'
                  }`}
                >
                  {step.label}
                </div>
              ))}
            </div>
            <div className="text-xs text-[#6E6E73] flex items-center justify-between pt-2 border-t border-[#E5E5EA]">
              <span>Need live rider contact or address update?</span>
              <a
                href="https://wa.me/923444555572"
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
  const [sent, setSent] = useState(false);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-14">
      {/* Studio Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#8F6A05]">
            {mode === 'about' ? 'About Sound Master Studio' : 'Contact & F-10 Studio Location'}
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[#161618] tracking-tight">
            {mode === 'about'
              ? 'Built for Drivers Who Refuse Roadside Guesswork.'
              : 'Visit F-10 Markaz or Message Our Tech Concierge.'}
          </h1>
          <p className="text-sm sm:text-base text-[#6E6E73] leading-relaxed">
            Located at Shop 11-A, Basement, Plot 2-H, Capital Business Center, F-10 Markaz, Islamabad, Sound Master bridges acoustic heritage with modern Pakistani NEV, hybrid SUV, and 4x4 cabin technology—combining honest hardware specs, pin-to-pin OEM couplers, and verified nationwide dispatch.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
                <ShieldCheck className="w-4 h-4 text-[#0F766E]" />
                Zero Wire Cutting
              </div>
              <div className="text-xs text-[#6E6E73]">
                All electronics integrate via OEM couplers or fuse-taps.
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#161618]">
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
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#F5F5F7] border border-[#E5E5EA] space-y-4"
        >
          <h2 className="font-display font-bold text-xl text-[#161618]">
            Request Fitment Advice or Corporate Fleet Quote
          </h2>
          {sent ? (
            <div className="p-5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/30 text-sm text-[#0F766E] font-medium">
              Inquiry received! Our F-10 technician team will reply via WhatsApp or email shortly.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  required
                  type="text"
                  placeholder="Your Name"
                  className="px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
                <input
                  required
                  type="tel"
                  placeholder="WhatsApp Number (03XX-XXXXXXX)"
                  className="px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Car Make, Model & Year (e.g. 2025 Deepal S07)"
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
              />
              <textarea
                required
                rows={4}
                placeholder="Tell us what upgrade you're planning (Android panel, TPE mats, dashcam, audio, lighting)..."
                className="w-full px-4 py-3 rounded-xl bg-white border border-[#E5E5EA] text-sm"
              />
              <button
                type="submit"
                className="px-6 py-3.5 rounded-full bg-[#161618] hover:bg-[#8F6A05] text-white text-sm font-semibold cursor-pointer"
              >
                Send to F-10 Concierge
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
};
