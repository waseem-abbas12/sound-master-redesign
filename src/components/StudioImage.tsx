import React, { useState } from 'react';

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
  const [loaded, setLoaded] = useState(false);

  const resolvedSrc = retries > 0 ? `${src}?r=${retries}` : src;

  const handleError = () => {
    if (retries < 2) {
      setTimeout(() => setRetries((r) => r + 1), 350 * (retries + 1));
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
      onLoad={() => setLoaded(true)}
      onError={handleError}
      className={`transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
};
