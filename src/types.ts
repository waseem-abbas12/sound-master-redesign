export type PillarId =
  | 'all'
  | 'interior-accessories'
  | 'exterior-accessories'
  | 'lighting-electrical'
  | 'audio-tech'
  | 'car-care-detailing'
  | 'key-gadgets-security';

export type ShippingTier = 'standard' | 'bulky_mats' | 'heavy_bodykit';

export type PageView =
  | 'home'
  | 'shop'
  | 'brand'
  | 'product'
  | 'studio'
  | 'track'
  | 'about'
  | 'contact'
  | 'admin';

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
  compatibleMakes?: string[];
  compatibleModels?: string[];
  modelYears?: string;
  weightKg: number;
  shippingTier: ShippingTier;
  specTier: string;
  inStockF10: boolean;
  stockQty?: number;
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
  weightKg?: number;
  shippingTier?: ShippingTier;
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
  weightKg?: number;
  shippingTier?: ShippingTier;
  fitmentNote?: string;
  fulfillment: 'cod' | 'f10-install';
  audioTrim?: string;
}

export interface ReviewRecord {
  id: number;
  name: string;
  city: string;
  car: string;
  service: string;
  rating: number;
  quote: string;
  verified: string;
  createdAt: string;
}

export type OrderStatus =
  | 'Pending Verification'
  | 'Bench-Tested F-10'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Bay Ready'
  | 'Installed'
  | 'Cancelled';

export interface OrderItemRecord {
  id: number;
  productId: string;
  variantId: string;
  title: string;
  variantLabel: string;
  unitPrice: number;
  qty: number;
  audioTrim?: string;
  image: string;
}

export interface OrderRecord {
  id: number;
  orderNo: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  vehicleConfirm: string;
  fulfillmentMode: 'cod' | 'f10-install';
  paymentMethod?: 'cod' | 'advance_transfer' | 'f10_pay_at_bay';
  advanceRequired?: boolean;
  advanceAmount?: number;
  totalWeightKg?: number;
  paymentRef?: string;
  slotWindow?: string;
  courier: 'PostEx' | 'Trax' | 'TCS' | 'Leopards' | 'F-10 Studio';
  trackingCn: string;
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemRecord[];
}

export interface StudioBookingRecord {
  id: number;
  bookingNo: string;
  customerName: string;
  customerPhone: string;
  vehicleInfo: string;
  serviceType: string;
  bookingDate: string;
  slotWindow: string;
  status: 'Confirmed' | 'In Bay' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: string;
}

export interface InquiryRecord {
  id: number;
  ticketNo: string;
  name: string;
  phone: string;
  vehicleInfo: string;
  message: string;
  status: 'Open' | 'Resolved';
  createdAt: string;
}

export interface AdminOverview {
  dbEngine: 'postgresql' | 'sqlite';
  isEphemeral: boolean;
  stats: {
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    activeBookings: number;
    openInquiries: number;
    totalProducts: number;
  };
  orders: OrderRecord[];
  bookings: StudioBookingRecord[];
  inquiries: InquiryRecord[];
  products: Product[];
}
