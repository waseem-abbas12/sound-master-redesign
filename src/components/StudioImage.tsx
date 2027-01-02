import React, { useEffect, useState } from 'react';

interface StudioImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  width?: number;
  height?: number;
}

export const StudioImage: React.FC<StudioImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  width = 800,
  height = 600,
}) => {
  const [retries, setRetries] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setRetries(0);
    setFailed(false);
  }, [src]);

  const fallbackSrc = '/images/product-panel-kit.webp';
  const resolvedSrc = failed
    ? fallbackSrc
    : retries > 0
      ? `${src}${src.includes('?') ? '&' : '?'}r=${retries}`
      : src;

  const handleError = () => {
    if (retries < 1) {
      setTimeout(() => setRetries((r) => r + 1), 350);
    } else if (!failed) {
      setFailed(true);
    }
  };

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={handleError}
      className={className}
    />
  );
};
