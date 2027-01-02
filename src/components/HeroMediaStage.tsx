import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  Box,
  Camera,
  Film,
  Lightbulb,
  Move,
  Pause,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react';
import { StudioImage } from './StudioImage';

const Hero3DStage = lazy(() =>
  import('./Hero3DStage').then((m) => ({ default: m.Hero3DStage }))
);

type HeroMode = '3d' | 'video' | 'photo';

const VIDEO_SCENES = [
  {
    id: 'cabin',
    title: '01 · Smart Cabin & QLED',
    caption: '2K QLED CarPlay + Flush Acrylic Ambient',
    image: '/images/hero-cabin.webp',
    motionClass: 'scale-110 translate-x-2',
  },
  {
    id: 'bay',
    title: '02 · F-10 Installation Lab',
    caption: 'Zero-Splice Pin-to-Pin Coupler Craft',
    image: '/images/studio-f10-bay.webp',
    motionClass: 'scale-105 -translate-x-2',
  },
  {
    id: 'ambient',
    title: '03 · 64-Color Ambient Sync',
    caption: 'Fuse-Tap Safe Architectural Cabin Lighting',
    image: '/images/product-ambient-interior.webp',
    motionClass: 'scale-110 translate-y-1',
  },
  {
    id: 'optics',
    title: '04 · 3.0" Bi-LED Matrix',
    caption: 'Sharp Optical Cutoff · Zero Oncoming Glare',
    image: '/images/product-lighting-4x4.webp',
    motionClass: 'scale-105 translate-x-1',
  },
];

const PHOTO_ANGLES = [
  { label: 'Cabin Cockpit', image: '/images/hero-cabin.webp' },
  { label: 'F-10 Studio Bay', image: '/images/studio-f10-bay.webp' },
  { label: 'Ambient Trim', image: '/images/product-ambient-interior.webp' },
];

export const HeroMediaStage: React.FC = () => {
  const [mode, setMode] = useState<HeroMode>('3d');
  const [ambientColor, setAmbientColor] = useState<'gold' | 'cyan' | 'emerald'>('gold');
  const [biledOn, setBiledOn] = useState(true);
  const [audioWaveOn, setAudioWaveOn] = useState(true);

  const [reelPlaying, setReelPlaying] = useState(true);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    if (mode !== 'video' || !reelPlaying) return;
    const timer = window.setInterval(() => {
      setSceneIdx((idx) => (idx + 1) % VIDEO_SCENES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [mode, reelPlaying]);

  return (
    <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#13151B] to-[#07080A] border border-white/15 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)]">
      {/* Top Studio Mode Switcher Bar: 3D · Video Reel · Photo */}
      <div className="px-4 py-3 border-b border-white/10 bg-black/50 backdrop-blur-md flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-full bg-white/[0.06] border border-white/10">
          {[
            { id: '3d', label: '3D Studio', icon: Box },
            { id: 'video', label: 'Motion Reel', icon: Film },
            { id: 'photo', label: 'Studio Photo', icon: Camera },
          ].map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as HeroMode)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C99A1C] text-[#07080A] shadow-sm'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono-tech text-[10px] text-[#E8C868] hidden sm:inline">
          {mode === '3d'
            ? 'DRAG TO ORBIT 360°'
            : mode === 'video'
            ? 'STUDIO REEL · 60FPS'
            : '4K STUDIO CAPTURE'}
        </span>
      </div>

      {/* Main Media Stage Viewport */}
      <div className="relative h-[320px] sm:h-[380px] w-full overflow-hidden">
        {mode === '3d' && (
          <>
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center text-xs font-mono-tech text-[#E8C868]">
                  Loading 3D WebGL Studio...
                </div>
              }
            >
              <Hero3DStage
                ambientColor={ambientColor}
                biledOn={biledOn}
                audioWaveOn={audioWaveOn}
              />
            </Suspense>
            <div className="absolute top-3 left-4 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 font-mono-tech text-[10px] text-white/75">
              <Move className="w-3 h-3 text-[#E8C868]" />
              Drag to inspect 3D build
            </div>
          </>
        )}

        {mode === 'video' && (
          <div className="relative w-full h-full">
            {VIDEO_SCENES.map((scene, idx) => (
              <div
                key={scene.id}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  idx === sceneIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <StudioImage
                  src={scene.image}
                  alt={scene.title}
                  eager={idx === 0}
                  width={1200}
                  height={750}
                  className={`w-full h-full object-cover transition-transform duration-[3400ms] ease-out ${
                    idx === sceneIdx ? scene.motionClass : 'scale-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/25" />
              </div>
            ))}

            {/* Reel Overlay Info + Play/Pause */}
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
              <div>
                <div className="font-mono-tech text-[10px] text-[#E8C868] uppercase">
                  {VIDEO_SCENES[sceneIdx].title}
                </div>
                <div className="font-display font-bold text-sm sm:text-base text-white">
                  {VIDEO_SCENES[sceneIdx].caption}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReelPlaying((p) => !p)}
                className="w-9 h-9 rounded-full bg-white/90 text-[#07080A] flex items-center justify-center cursor-pointer shrink-0 shadow-lg"
                aria-label={reelPlaying ? 'Pause reel' : 'Play reel'}
              >
                {reelPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {mode === 'photo' && (
          <div className="relative w-full h-full">
            <StudioImage
              src={PHOTO_ANGLES[photoIdx].image}
              alt={PHOTO_ANGLES[photoIdx].label}
              eager
              width={1200}
              height={750}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <span className="font-display font-bold text-sm text-white">
                {PHOTO_ANGLES[photoIdx].label}
              </span>
              <div className="flex gap-1.5">
                {PHOTO_ANGLES.map((ang, i) => (
                  <button
                    key={ang.label}
                    type="button"
                    onClick={() => setPhotoIdx(i)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer ${
                      photoIdx === i
                        ? 'bg-[#C99A1C] text-[#07080A]'
                        : 'bg-black/65 text-white/80 border border-white/15'
                    }`}
                  >
                    {ang.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Controls (Contextual per Mode) */}
      <div className="px-4 py-3 border-t border-white/10 bg-black/65 backdrop-blur-md flex flex-wrap items-center justify-between gap-2 text-[11px]">
        {mode === '3d' ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="text-white/55 mr-1 inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#E8C868]" />
                Ambient:
              </span>
              {[
                { id: 'gold', dot: 'bg-[#E8C868]' },
                { id: 'cyan', dot: 'bg-sky-400' },
                { id: 'emerald', dot: 'bg-emerald-400' },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setAmbientColor(c.id as typeof ambientColor)}
                  aria-label={`Ambient ${c.id}`}
                  className={`w-5 h-5 rounded-full ${c.dot} cursor-pointer transition-transform ${
                    ambientColor === c.id ? 'ring-2 ring-white scale-110' : 'opacity-65 hover:opacity-100'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBiledOn((v) => !v)}
                className={`px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1 cursor-pointer border ${
                  biledOn
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-transparent border-white/10 text-white/50'
                }`}
              >
                <Lightbulb className="w-3 h-3 text-[#E8C868]" />
                Bi-LED
              </button>
              <button
                type="button"
                onClick={() => setAudioWaveOn((v) => !v)}
                className={`px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1 cursor-pointer border ${
                  audioWaveOn
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-transparent border-white/10 text-white/50'
                }`}
              >
                <Radio className="w-3 h-3 text-[#E8C868]" />
                DSP Wave
              </button>
            </div>
          </>
        ) : mode === 'video' ? (
          <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {VIDEO_SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSceneIdx(idx)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                  idx === sceneIdx
                    ? 'bg-[#C99A1C] text-[#07080A]'
                    : 'bg-white/10 text-white/70 hover:text-white'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
        ) : (
          <div className="w-full flex items-center justify-between text-white/70">
            <span>Shot at Sound Master F-10 Studio, Islamabad</span>
            <span className="font-mono-tech text-[#E8C868]">WEBP 4K READY</span>
          </div>
        )}
      </div>
    </div>
  );
};
