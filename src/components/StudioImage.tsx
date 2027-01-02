import React, { useEffect, useState } from 'react';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  width?: number;
  height?: number;
}

function pickLocalFallback(altText: string, srcUrl: string): string {
  const txt = `${altText} ${srcUrl}`.toLowerCase();
  if (txt.includes('9d') || txt.includes('7d') || txt.includes('5d') || txt.includes('quilt')) {
    return '/images/product-9d-mats.webp';
  }
  if (txt.includes('mat') || txt.includes('tray') || txt.includes('trunk') || txt.includes('tpe')) {
    return '/images/product-tpe-mats.webp';
  }
  if (txt.includes('shutter') || txt.includes('roll') || txt.includes('4x4') || txt.includes('t9') || txt.includes('revo')) {
    return '/images/product-roller-shutter.webp';
  }
  if (txt.includes('spoiler') || txt.includes('bumper') || txt.includes('visor') || txt.includes('kit') || txt.includes('grill') || txt.includes('cover')) {
    return '/images/product-bodykit-spoiler.webp';
  }
  if (txt.includes('led') || txt.includes('lamp') || txt.includes('fog') || txt.includes('drl') || txt.includes('light') || txt.includes('hid')) {
    return '/images/product-lighting-4x4.webp';
  }
  if (txt.includes('key') || txt.includes('fob') || txt.includes('glass') || txt.includes('screen') || txt.includes('charger')) {
    return '/images/product-key-accessories.webp';
  }
  if (txt.includes('subwoofer') || txt.includes('woofer') || txt.includes('bass')) {
    return '/images/product-subwoofer.webp';
  }
  if (txt.includes('speaker') || txt.includes('dsp') || txt.includes('amp') || txt.includes('audio')) {
    return '/images/product-dsp-audio.webp';
  }
  if (txt.includes('dashcam') || txt.includes('camera') || txt.includes('inflator') || txt.includes('sensor')) {
    return '/images/product-dashcam-aibox.webp';
  }
  if (txt.includes('carplay') || txt.includes('ai box')) {
    return '/images/product-carplay-aibox.webp';
  }
  if (txt.includes('wax') || txt.includes('polish') || txt.includes('shampoo') || txt.includes('ceramic') || txt.includes('microfiber') || txt.includes('care')) {
    return '/images/product-car-care-pro.webp';
  }
  if (txt.includes('ambient')) {
    return '/images/product-ambient-interior.webp';
  }
  return '/images/product-panel-kit.webp';
}

export const StudioImage: React.FC<StudioImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  width = 800,
  height = 600,
}) => {
  const safeSrc = src?.trim() || pickLocalFallback(alt, '');
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(!safeSrc.startsWith('http'));

  useEffect(() => {
    setFailed(false);
    setLoaded(!safeSrc.startsWith('http'));
  }, [safeSrc]);

  useEffect(() => {
    if (loaded || failed || !safeSrc.startsWith('http')) return;
    const timer = window.setTimeout(() => {
      setFailed(true);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [loaded, failed, safeSrc]);

  const fallbackSrc = pickLocalFallback(alt, safeSrc);
  const resolvedSrc = failed ? fallbackSrc : safeSrc;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={className}
    />
  );
};
