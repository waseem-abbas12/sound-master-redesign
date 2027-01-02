import React, { useState } from 'react';
import {
  BatteryCharging,
  Camera,
  CheckCircle2,
  Compass,
  Fan,
  MapPin,
  Minus,
  Music,
  Navigation,
  Pause,
  Play,
  Plus,
  Radio,
  ShieldCheck,
  SkipForward,
  Sliders,
  Thermometer,
  Wifi,
} from 'lucide-react';

type ScreenTab = 'carplay' | 'camera' | 'climate' | 'soundstage';

const TRACKS = [
  { title: 'Margalla Dusk Drive (Lossless)', artist: 'Studio DSP Reference', duration: '3:42' },
  { title: 'Karakoram Highway Sunset', artist: '24-Bit Acoustic Mix', duration: '4:18' },
  { title: 'Islamabad Midnight Cruise', artist: 'CarPlay Spatial Audio', duration: '3:15' },
];

const ROUTES = [
  { dest: 'F-10 Markaz Studio → Daman-e-Koh', eta: '14 min · 7.8 km', nextTurn: 'Turn right onto Margalla Rd in 450m' },
  { dest: 'F-10 Markaz → Islamabad Expressway', eta: '19 min · 14.2 km', nextTurn: 'Merge onto Srinagar Hwy in 1.1 km' },
];

const CAMERA_VIEWS = [
  { id: '360', label: '360° Bird-View', status: 'All 4 Wide-Angle Feeds Active · 0.0m Drift', badge: 'OEM CAN-Bus Synced' },
  { id: 'rear', label: 'Rear AHD 1080p', status: 'Dynamic Steering Trajectory Active', badge: 'Sony Starvis Night' },
  { id: 'front', label: 'Front Curb Cam', status: 'Front Bumper Clearance: 0.85m Clear', badge: 'Auto-Trigger <15 km/h' },
];

export const CockpitSimulator: React.FC<{ onShopTech: () => void }> = ({ onShopTech }) => {
  const [activeTab, setActiveTab] = useState<ScreenTab>('carplay');
  const [playing, setPlaying] = useState(true);
  const [trackIdx, setTrackIdx] = useState(0);
  const [routeIdx, setRouteIdx] = useState(0);
  const [camIdx, setCamIdx] = useState(0);
  const [driverTemp, setDriverTemp] = useState(21);
  const [passTemp, setPassTemp] = useState(22);
  const [soundFocus, setSoundFocus] = useState<'driver' | 'front' | 'surround'>('driver');

  const track = TRACKS[trackIdx];
  const route = ROUTES[routeIdx];
  const cam = CAMERA_VIEWS[camIdx];

  const speakerLevels =
    soundFocus === 'driver'
      ? { fl: 96, fr: 72, rl: 48, rr: 42, sub: 88, delay: '1.4ms Driver Time-Aligned' }
      : soundFocus === 'front'
      ? { fl: 90, fr: 90, rl: 54, rr: 54, sub: 84, delay: 'Symmetric Front Stage' }
      : { fl: 85, fr: 85, rl: 82, rr: 82, sub: 94, delay: 'Full-Cabin Spatial Surround' };

  return (
    <section className="bg-[#0B0C0E] text-white py-16 lg:py-24 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#E8C868]">
              <Radio className="w-3.5 h-3.5" />
              Interactive 12.3&quot; 2K QLED Demo
            </span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">
              Test the Sound Master Smart Cabin Live
            </h2>
            <p className="text-sm text-white/70">
              Tap apps inside the virtual QLED display below to experience Wireless CarPlay split-screen, OEM 360° camera retention, CAN-bus climate sync, and 48-Band DSP soundstage focus before visiting F-10.
            </p>
          </div>

          <button
            onClick={onShopTech}
            className="px-6 py-3 rounded-full bg-[#C99A1C] hover:bg-[#d8a724] text-[#07080A] font-display font-bold text-xs sm:text-sm cursor-pointer self-start lg:self-auto shrink-0"
          >
            Shop Verified QLED &amp; AI Boxes →
          </button>
        </div>

        {/* Interactive QLED Hardware Bezel */}
        <div className="rounded-[32px] p-3 sm:p-5 bg-gradient-to-b from-[#23252B] to-[#121318] border border-white/15 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.8)]">
          {/* Top Metallic Sensor Bar */}
          <div className="flex items-center justify-between px-3 pb-3 text-[10px] font-mono-tech text-white/50">
            <span>SOUND MASTER · UIS7862 8-CORE · 2000×1200 QLED</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <Wifi className="w-3 h-3" /> CarPlay 5GHz
              </span>
              <span>10:20 AM PKT</span>
            </div>
          </div>

          {/* Live Screen Area */}
          <div className="rounded-2xl bg-[#07080A] border border-white/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[380px]">
            {/* Left CarPlay Dock Rail */}
            <div className="lg:col-span-2 bg-[#0F1116] border-b lg:border-b-0 lg:border-r border-white/10 p-3 flex lg:flex-col justify-between gap-2 overflow-x-auto no-scrollbar">
              <div className="flex lg:flex-col gap-2">
                {[
                  { id: 'carplay', label: 'CarPlay', icon: Navigation },
                  { id: 'camera', label: '360° Cam', icon: Camera },
                  { id: 'climate', label: 'CAN Climate', icon: Fan },
                  { id: 'soundstage', label: 'DSP Stage', icon: Sliders },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as ScreenTab)}
                      className={`px-3 py-2.5 rounded-xl flex items-center gap-2.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#C99A1C] text-[#07080A] shadow-md'
                          : 'bg-white/[0.04] text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="hidden lg:block p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-[10px] space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  CAN-Bus OK
                </div>
                <div className="text-white/60">SWC &amp; Factory Amp Active</div>
              </div>
            </div>

            {/* Right Interactive Viewport */}
            <div className="lg:col-span-10 p-5 sm:p-7 flex flex-col justify-between">
              {activeTab === 'carplay' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 h-full">
                  {/* Live Navigation Tile */}
                  <div className="md:col-span-7 rounded-2xl bg-gradient-to-br from-[#121926] to-[#0B0F17] border border-white/10 p-5 flex flex-col justify-between relative overflow-hidden min-h-[240px]">
                    {/* Simulated Vector Road Grid */}
                    <svg
                      viewBox="0 0 400 200"
                      className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
                    >
                      <path d="M 20 170 Q 140 120 220 95 T 380 35" stroke="#E8C868" strokeWidth="5" fill="none" />
                      <path d="M 0 110 L 400 110" stroke="#ffffff" strokeWidth="1" strokeDasharray="6 6" />
                      <path d="M 190 0 L 190 200" stroke="#ffffff" strokeWidth="1" strokeDasharray="6 6" />
                      <circle cx="220" cy="95" r="7" fill="#10B981" />
                    </svg>

                    <div className="relative flex items-start justify-between gap-2">
                      <div className="p-3 rounded-xl bg-black/70 backdrop-blur-md border border-emerald-500/40 max-w-xs">
                        <div className="text-[10px] font-mono-tech text-emerald-400 uppercase">
                          Wireless Apple CarPlay
                        </div>
                        <div className="text-sm font-bold text-white mt-0.5">{route.nextTurn}</div>
                      </div>
                      <button
                        onClick={() => setRouteIdx((i) => (i + 1) % ROUTES.length)}
                        className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold cursor-pointer"
                      >
                        Switch Route
                      </button>
                    </div>

                    <div className="relative flex items-center justify-between pt-4 border-t border-white/10 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                        <MapPin className="w-3.5 h-3.5 text-[#E8C868]" />
                        {route.dest}
                      </span>
                      <span className="font-mono-tech text-emerald-400 font-bold">{route.eta}</span>
                    </div>
                  </div>

                  {/* Right Split: Music + Quick Telemetry */}
                  <div className="md:col-span-5 flex flex-col gap-4">
                    <div className="flex-1 rounded-2xl bg-gradient-to-br from-[#1C1A17] to-[#0E0F12] border border-white/10 p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech uppercase text-[#E8C868]">
                          <Music className="w-3.5 h-3.5" />
                          24-Bit Studio Playback
                        </span>
                        <span className="text-[10px] text-white/50">{track.duration}</span>
                      </div>
                      <div>
                        <div className="font-display font-bold text-base text-white">
                          {track.title}
                        </div>
                        <div className="text-xs text-white/60 mt-0.5">{track.artist}</div>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <button
                          onClick={() => setPlaying((p) => !p)}
                          className="px-4 py-2 rounded-full bg-white text-[#07080A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          {playing ? 'Pause' : 'Play'}
                        </button>
                        <button
                          onClick={() => setTrackIdx((i) => (i + 1) % TRACKS.length)}
                          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                          title="Next track"
                        >
                          <SkipForward className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between text-xs">
                      <span className="text-white/75">Split-Screen Multitasking</span>
                      <span className="font-mono-tech text-emerald-400 font-semibold">
                        0ms Lag · 8GB LPDDR4
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'camera' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono-tech text-xs text-[#E8C868]">{cam.badge}</div>
                      <h3 className="font-display font-bold text-xl mt-0.5">{cam.label}</h3>
                    </div>
                    <div className="flex gap-2">
                      {CAMERA_VIEWS.map((v, i) => (
                        <button
                          key={v.id}
                          onClick={() => setCamIdx(i)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            camIdx === i
                              ? 'bg-[#C99A1C] text-[#07080A]'
                              : 'bg-white/10 text-white/80 hover:bg-white/20'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#11151D] border border-white/10 p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* Top-Down Radar Car Blueprint */}
                    <div className="md:col-span-5 flex flex-col items-center justify-center py-4 bg-black/40 rounded-2xl border border-white/10">
                      <div className="relative w-28 h-48 rounded-3xl border-2 border-[#E8C868]/70 bg-[#1B1E26] flex flex-col items-center justify-between py-4">
                        <span className="w-16 h-1 rounded-full bg-emerald-400" />
                        <Compass className="w-6 h-6 text-[#E8C868]" />
                        <span className="font-mono-tech text-[10px] text-white/70">OEM 360°</span>
                        <span className="w-16 h-1 rounded-full bg-amber-400" />
                        {/* Side radar pulses */}
                        <span className="absolute -left-5 top-1/2 -translate-y-1/2 w-3 h-24 rounded-l-full border-l-2 border-emerald-400/70" />
                        <span className="absolute -right-5 top-1/2 -translate-y-1/2 w-3 h-24 rounded-r-full border-r-2 border-emerald-400/70" />
                      </div>
                    </div>

                    <div className="md:col-span-7 space-y-3">
                      <div className="p-4 rounded-xl bg-white/[0.04] border border-white/10">
                        <div className="text-[11px] font-mono-tech text-white/50">LIVE FEED STATUS</div>
                        <div className="text-sm font-bold text-white mt-1">{cam.status}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300">
                          ✓ Retains Factory Parking Sensors
                        </div>
                        <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300">
                          ✓ Instant Reverse Trigger (0.4s)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'climate' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-mono-tech text-xs text-[#E8C868]">
                        CAN-BUS TWO-WAY TELEMETRY
                      </div>
                      <h3 className="font-display font-bold text-xl mt-0.5">
                        Factory Climate &amp; Vehicle Data Preserved
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/40 text-xs text-emerald-300">
                      <BatteryCharging className="w-3.5 h-3.5" />
                      EV / Hybrid SOC: 86%
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[
                      { label: 'Driver Climate Zone', temp: driverTemp, setTemp: setDriverTemp },
                      { label: 'Passenger Climate Zone', temp: passTemp, setTemp: setPassTemp },
                    ].map((zone) => (
                      <div
                        key={zone.label}
                        className="p-5 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs text-white/60 flex items-center gap-1.5">
                            <Thermometer className="w-3.5 h-3.5 text-[#E8C868]" />
                            {zone.label}
                          </div>
                          <div className="font-display font-bold text-3xl text-white tabular-nums mt-1">
                            {zone.temp}°C
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => zone.setTemp((t) => Math.max(16, t - 1))}
                            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => zone.setTemp((t) => Math.min(30, t + 1))}
                            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs text-center">
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="text-white/50">Door / Trunk Status</div>
                      <div className="font-bold text-emerald-400 mt-0.5">All Closed</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="text-white/50">Tire Pressure (TPMS)</div>
                      <div className="font-bold text-white mt-0.5">34 PSI All</div>
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                      <div className="text-white/50">Steering Controls</div>
                      <div className="font-bold text-emerald-400 mt-0.5">100% Mapped</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'soundstage' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-mono-tech text-xs text-[#E8C868]">
                        SOUND MASTER ACOUSTIC HERITAGE · 48-BAND DSP
                      </div>
                      <h3 className="font-display font-bold text-xl mt-0.5">
                        Tap Listening Position to Calibrate Cabin Staging
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      {[
                        { id: 'driver', label: 'Driver Focus' },
                        { id: 'front', label: 'Front Stage' },
                        { id: 'surround', label: 'All-Cabin Surround' },
                      ].map((pos) => (
                        <button
                          key={pos.id}
                          onClick={() => setSoundFocus(pos.id as typeof soundFocus)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                            soundFocus === pos.id
                              ? 'bg-[#C99A1C] text-[#07080A]'
                              : 'bg-white/10 text-white/80 hover:bg-white/20'
                          }`}
                        >
                          {pos.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                      { label: 'Front Left', val: speakerLevels.fl },
                      { label: 'Front Right', val: speakerLevels.fr },
                      { label: 'Rear Left', val: speakerLevels.rl },
                      { label: 'Rear Right', val: speakerLevels.rr },
                      { label: 'Under-Seat Sub', val: speakerLevels.sub },
                    ].map((sp) => (
                      <div
                        key={sp.label}
                        className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-2"
                      >
                        <div className="text-[11px] text-white/60">{sp.label}</div>
                        <div className="font-display font-bold text-xl text-[#E8C868] tabular-nums">
                          {sp.val}%
                        </div>
                        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full bg-[#C99A1C] transition-all duration-300"
                            style={{ width: `${sp.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Active Profile: <strong>{speakerLevels.delay}</strong>
                    </span>
                    <span className="font-mono-tech text-[11px]">Optical + 4V Pre-Out</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
