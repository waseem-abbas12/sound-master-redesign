export type PillarId =
  | 'all'
  | 'audio-tech'
  | 'interior-protection'
  | 'lighting-electrical'
  | 'exterior-4x4'
  | 'car-care-tools';

export type PageView =
  | 'home'
  | 'shop'
  | 'product'
  | 'studio'
  | 'track'
  | 'about'
  | 'contact';

export interface VehicleOption {
  id: string;
  make: string;
  model: string;
  generation: string;
  years: string;
  segment: 'NEV / EV' | 'Hybrid SUV' | '4x4 / Pickup' | 'Sedan' | 'Hatchback';
  trims: string[];
  popular?: boolean;
}

export interface GarageSelection {
  vehicleId: string;
  make: string;
  model: string;
  generation: string;
  trim: string;
}

export interface ProductVariant {
  id: string;
  label: string;
  sublabel: string;
  price: number;
  compareAt?: number;
  sku: string;
  specsOverride?: Record<string, string>;
}

export interface Product {
  id: string;
  handle: string;
  title: string;
  microSpec: string;
  pillar: Exclude<PillarId, 'all'>;
  subCategory: string;
  pdpType: 'tech' | 'fitment';
  brand: string;
  price: number;
  compareAt?: number;
  image: string;
  gallery: string[];
  compatibleVehicles: string[] | 'universal';
  specTier: string;
  inStockF10: boolean;
  isFeatured?: boolean;
  badge?: string;
  summary: string;
  highlights: string[];
  specs: Record<string, string>;
  inTheBox: string[];
  variants: ProductVariant[];
  hasAudioTrimCheck?: boolean;
  warrantyLabel: string;
  installTime?: string;
}

export interface BundlePack {
  id: string;
  name: string;
  tagline: string;
  targetAudience: string;
  vehicleTag: string;
  includedItems: string[];
  bundlePrice: number;
  individualPrice: number;
  image: string;
  pillar: Exclude<PillarId, 'all'>;
  compatibleVehicles: string[] | 'universal';
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  variantId: string;
  title: string;
  variantLabel: string;
  price: number;
  image: string;
  qty: number;
  fitmentNote?: string;
  fulfillment: 'cod' | 'f10-install';
  audioTrim?: string;
}
