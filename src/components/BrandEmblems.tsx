import React from 'react';

export const BrandEmblem: React.FC<{ make: string; className?: string }> = ({
  make,
  className = 'w-10 h-10',
}) => {
  switch (make) {
    case 'Toyota':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <ellipse cx="32" cy="22" rx="26" ry="17" />
          <ellipse cx="32" cy="22" rx="7" ry="16" />
          <ellipse cx="32" cy="14" rx="17" ry="6.5" />
        </svg>
      );
    case 'Honda':
      return (
        <svg viewBox="0 0 56 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <rect x="6" y="6" width="44" height="36" rx="9" />
          <path d="M16 13L18.5 35M40 13L37.5 35M17.5 23.5H38.5" strokeLinecap="round" />
        </svg>
      );
    case 'Suzuki':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="currentColor">
          <path d="M27.5 6L43 17.5L31.5 25.5L41 32.5L24.5 46L9 34.5L20.5 26.5L11 19.5L27.5 6ZM21 21L27 25.5L32.5 21.5L27 17.5L21 21ZM19.5 31L25 35L31 30.5L25.5 26.5L19.5 31Z" />
        </svg>
      );
    case 'Audi':
      return (
        <svg viewBox="0 0 80 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="17" cy="16" r="10" />
          <circle cx="32" cy="16" r="10" />
          <circle cx="48" cy="16" r="10" />
          <circle cx="63" cy="16" r="10" />
        </svg>
      );
    case 'Mercedes':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="26" cy="26" r="21" />
          <path d="M26 5V26M26 26L8.5 37.5M26 26L43.5 37.5" strokeLinecap="round" />
        </svg>
      );
    case 'BMW':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="26" cy="26" r="21" />
          <circle cx="26" cy="26" r="13" />
          <path d="M26 13V39M13 26H39" />
          <path d="M26 13A13 13 0 0 1 39 26H26V13Z" fill="currentColor" opacity="0.35" />
          <path d="M13 26A13 13 0 0 0 26 39V26H13Z" fill="currentColor" opacity="0.35" />
        </svg>
      );
    case 'Hyundai':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <ellipse cx="32" cy="20" rx="27" ry="15" />
          <path d="M23 9L17 31M47 9L41 31M19 23C25 18 39 22 45 17" strokeLinecap="round" />
        </svg>
      );
    case 'Kia':
      return (
        <svg viewBox="0 0 76 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.8">
          <path
            d="M10 24V8L25 22V8M35 8V24M44 24L54 8L64 24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'Nissan':
      return (
        <svg viewBox="0 0 60 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <path d="M13 16A19 19 0 0 1 47 16M47 32A19 19 0 0 1 13 32" strokeLinecap="round" />
          <rect x="6" y="19" width="48" height="10" rx="2" />
          <text
            x="30"
            y="26.5"
            textAnchor="middle"
            fontSize="7"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="1.4"
          >
            NISSAN
          </text>
        </svg>
      );
    case 'BYD':
      return (
        <svg viewBox="0 0 72 40" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <ellipse cx="36" cy="20" rx="31" ry="15" />
          <text
            x="36"
            y="24.5"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="2"
          >
            BYD
          </text>
        </svg>
      );
    case 'MG':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <polygon points="17,5 35,5 47,17 47,35 35,47 17,47 5,35 5,17" />
          <text
            x="26"
            y="30.5"
            textAnchor="middle"
            fontSize="14.5"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="0.5"
          >
            MG
          </text>
        </svg>
      );
    case 'Haval':
      return (
        <svg viewBox="0 0 68 40" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M8 8H60L55 30L34 36L13 30L8 8Z" />
          <text
            x="34"
            y="24"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="1.5"
          >
            HAVAL
          </text>
        </svg>
      );
    case 'Changan':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="26" cy="26" r="21" />
          <path d="M16 14L26 32L36 14M20 35L26 24L32 35" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'Deepal':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M10 12L26 42L42 12H31L26 23L21 12H10Z" strokeLinejoin="round" />
        </svg>
      );
    case 'GWM':
      return (
        <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <polygon points="26,5 45,15 45,37 26,47 7,37 7,15" />
          <path d="M26 14V38M18 19H34" strokeLinecap="round" />
        </svg>
      );
    case 'Chery':
      return (
        <svg viewBox="0 0 64 42" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
          <ellipse cx="32" cy="21" rx="27" ry="15" />
          <path d="M19 29L32 10L45 29M24 22H40" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'JAC':
      return (
        <svg viewBox="0 0 68 42" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <ellipse cx="34" cy="21" rx="29" ry="15" />
          <text
            x="34"
            y="25.5"
            textAnchor="middle"
            fontSize="13.5"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="2"
          >
            JAC
          </text>
        </svg>
      );
    case 'Jetour':
      return (
        <svg viewBox="0 0 76 42" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="6" y="7" width="64" height="28" rx="6" />
          <path d="M16 14L23 28M23 14L16 28" strokeLinecap="round" opacity="0.55" />
          <text
            x="43"
            y="24.5"
            textAnchor="middle"
            fontSize="9"
            fontWeight="800"
            fill="currentColor"
            stroke="none"
            letterSpacing="1.2"
          >
            JETOUR
          </text>
        </svg>
      );
    case 'Proton':
      return (
        <svg viewBox="0 0 56 56" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M12 12H44L38 42L28 48L18 42L12 12Z" />
          <circle cx="28" cy="26" r="8" />
        </svg>
      );
    case 'Peugeot':
      return (
        <svg viewBox="0 0 52 56" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M10 10H42L37 42L26 50L15 42L10 10Z" />
          <path d="M22 20L32 22L28 32L20 36L22 20Z" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="24" cy="24" r="18" />
        </svg>
      );
  }
};
