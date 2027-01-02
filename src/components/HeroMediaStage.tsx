import React, { Suspense, lazy, useEffect } from 'react';
import {
  Box,
  Camera,
  Film,
  Pause,
  Play,
  Radio,
  Sparkles,
} from 'lucide-react';
import { StudioImage } from './StudioImage';

const Hero3DStage = lazy(() =>
  import('./Hero3DStage').then((m) => ({ default: m.Hero3DStage }))
);

export type HeroMode = 'photo' | 'video' | '3d';

const VIDEO_SCENES = [
  {
    id: 'cabin',
    title: '01 · Smart Cabin & QLED',
    image: '/images/hero-cabin.webp',
    motionClass: 'scale-110 translate-x-2',
  },
  {
    id: 'bay',
    title: '02 · F-10 Studio Bay',
    image: '/images/studio-f10-bay.webp',
    motionClass: 'scale-105 -translate-x-2',
  },
  {
    id: 'ambient',
    title: '03 · 64-Color Ambient',
    image: '/images/product-ambient-interior.webp',
    motionClass: 'scale-110 translate-y-1',
  },
  {
    id: 'optics',
    title: '04 · Bi-LED Laser Optics',
    image: '/images/product-lighting-4x4.webp',
    motionClass: 'scale-105 translate-x-1',
  },
];

interface HeroBackgroundMediaProps {
  mode: HeroMode;
  ambientColor: 'gold' | 'cyan' | 'emerald';
  audioWaveOn: boolean;
  reelPlaying: boolean;
  sceneIdx: number;
}

export const HeroBackgroundMedia: React.FC<HeroBackgroundMediaProps> = ({
  mode,
  ambientColor,
  audioWaveOn,
  reelPlaying,
  sceneIdx,
}) => {
  if (mode === 'photo') {
    return (
      <StudioImage
        src="/images/hero-cabin.webp"
        alt="Sound Master Smart Cabin Upgrade"
        eager
        width={1440}
        height={810}
        className="w-full h-full object-cover object-center"
      />
    );
  }

  if (mode === 'video') {
    return (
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
              width={1440}
              height={810}
              className={`w-full h-full object-cover transition-transform duration-[3400ms] ease-out ${
                idx === sceneIdx && reelPlaying ? scene.motionClass : 'scale-100'
              }`}
            />
          </div>
        ))}
      </div>
    );
  }

  // 3D Mode: Subtle dark cockpit backdrop + Live Interactive Three.js QLED & Soundwave Stage on right!
  return (
    <div className="relative w-full h-full bg-[#07080A]">
      <StudioImage
        src="/images/hero-cabin.webp"
        alt="Sound Master Backdrop"
        eager
        width={1440}
        height={810}
        className="w-full h-full object-cover opacity-20 blur-[2px]"
      />
      <div className="absolute inset-0 lg:left-[42%]">
        <Suspense fallback={null}>
          <Hero3DStage ambientColor={ambientColor} audioWaveOn={audioWaveOn} />
        </Suspense>
      </div>
    </div>
  );
};

export const HeroModeControls: React.FC<{
  mode: HeroMode;
  onChangeMode: (m: HeroMode) => void;
  ambientColor: 'gold' | 'cyan' | 'emerald';
  onChangeAmbient: (c: 'gold' | 'cyan' | 'emerald') => void;
  audioWaveOn: boolean;
  onToggleAudioWave: () => void;
  reelPlaying: boolean;
  onToggleReel: () => void;
  sceneIdx: number;
  onSelectScene: (idx: number) => void;
}> = ({
  mode,
  onChangeMode,
  ambientColor,
  onChangeAmbient,
  audioWaveOn,
  onToggleAudioWave,
  reelPlaying,
  onToggleReel,
  sceneIdx,
  onSelectScene,
}) => {
  useEffect(() => {
    if (mode !== 'video' || !reelPlaying) return;
    const t = window.setInterval(() => {
      onSelectScene((sceneIdx + 1) % VIDEO_SCENES.length);
    }, 3400);
    return () => window.clearInterval(t);
  }, [mode, reelPlaying, sceneIdx, onSelectScene]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {/* Mode Switcher: Studio Photo · Motion Reel · 3D QLED */}
      <div className="inline-flex p-1 rounded-full bg-black/65 backdrop-blur-xl border border-white/15">
        {[
          { id: 'photo', label: 'Studio Photo', icon: Camera },
          { id: 'video', label: 'Motion Reel', icon: Film },
          { id: '3d', label: '3D Interactive', icon: Box },
        ].map((item) => {
          const Icon = item.icon;
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeMode(item.id as HeroMode)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-[#C99A1C] text-[#07080A] shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Contextual Controls */}
      {mode === '3d' && (
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/65 backdrop-blur-xl border border-white/15 text-[11px]">
          <Sparkles className="w-3.5 h-3.5 text-[#E8C868]" />
          {[
            { id: 'gold', dot: 'bg-[#E8C868]' },
            { id: 'cyan', dot: 'bg-sky-400' },
            { id: 'emerald', dot: 'bg-emerald-400' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onChangeAmbient(c.id as typeof ambientColor)}
              aria-label={`Ambient ${c.id}`}
              className={`w-4 h-4 rounded-full ${c.dot} cursor-pointer ${
                ambientColor === c.id ? 'ring-2 ring-white scale-110' : 'opacity-65'
              }`}
            />
          ))}
          <span className="text-white/30">|</span>
          <button
            type="button"
            onClick={onToggleAudioWave}
            className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
              audioWaveOn ? 'text-[#E8C868]' : 'text-white/50'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            DSP Rings
          </button>
        </div>
      )}

      {mode === 'video' && (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/65 backdrop-blur-xl border border-white/15 text-[11px]">
          <button
            type="button"
            onClick={onToggleReel}
            className="text-[#E8C868] hover:text-white cursor-pointer inline-flex items-center gap-1 font-semibold"
          >
            {reelPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {VIDEO_SCENES[sceneIdx].title}
          </button>
        </div>
      )}
    </div>
  );
};
