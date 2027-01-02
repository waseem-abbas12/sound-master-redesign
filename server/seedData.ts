import { BUNDLE_PACKS, PRODUCTS, STUDIO_TESTIMONIALS } from '../src/data/catalog.js';
import { VEHICLES } from '../src/data/vehicles.js';

export const SEED_VEHICLES = VEHICLES;
export const SEED_PRODUCTS = PRODUCTS.map((p) => ({ ...p, stockQty: 18 }));
export const SEED_BUNDLES = BUNDLE_PACKS;
export const SEED_REVIEWS = STUDIO_TESTIMONIALS;

export const SEED_ORDERS = [
  {
    orderNo: 'SM-104289',
    customerName: 'Bilal Tariq',
    customerPhone: '0300-5551289',
    city: 'Lahore',
    address: 'House 42, Block K, DHA Phase 5, Lahore',
    vehicleConfirm: '2024 BYD Atto 3 (EV Crossover)',
    fulfillmentMode: 'cod' as const,
    slotWindow: '',
    courier: 'PostEx' as const,
    trackingCn: 'PX-88492014',
    status: 'Dispatched' as const,
    subtotal: 61000,
    shippingFee: 0,
    total: 61000,
    items: [
      {
        productId: 'sm-byd-carplay-aibox',
        variantId: 'aibox-8-128',
        title: 'BYD & Deepal Wireless CarPlay + Android AI Box (8GB/128GB)',
        variantLabel: 'Snapdragon Pro (Recommended)',
        unitPrice: 42500,
        qty: 1,
        audioTrim: '',
        image: '/images/product-carplay-aibox.webp',
      },
      {
        productId: 'sm-byd-atto3-tpe-pack',
        variantId: 'atto3-mats',
        title: 'BYD Atto 3 (2024–2027) Custom-Fit TPE Floor & Trunk Liners',
        variantLabel: 'Cabin Floor Mats Only',
        unitPrice: 18500,
        qty: 1,
        audioTrim: '',
        image: '/images/product-tpe-mats.webp',
      },
    ],
  },
  {
    orderNo: 'SM-104250',
    customerName: 'Brig. (R) Tariq Mahmood',
    customerPhone: '0321-5119044',
    city: 'Islamabad',
    address: 'Sector F-7/2, Street 18, Islamabad',
    vehicleConfirm: 'Toyota Land Cruiser LC200 (2016–2021)',
    fulfillmentMode: 'f10-install' as const,
    slotWindow: 'Tomorrow · 2:00 PM – 5:00 PM',
    courier: 'F-10 Studio' as const,
    trackingCn: 'F10-BAY-250',
    status: 'Delivered' as const,
    subtotal: 125000,
    shippingFee: 0,
    total: 125000,
    items: [
      {
        productId: 'sm-lc200-tesla-panel',
        variantId: 'lc200-8-128',
        title: 'Toyota Land Cruiser LC200 (2016–2021) 12.3" QLED Android Multimedia',
        variantLabel: 'Pro QLED (Recommended)',
        unitPrice: 125000,
        qty: 1,
        audioTrim: 'Factory JBL / 360° Cam',
        image: '/images/product-panel-kit.webp',
      },
    ],
  },
];

export const SEED_BOOKINGS = [
  {
    bookingNo: 'BK-9012',
    customerName: 'Zainab Ali',
    customerPhone: '0333-5120987',
    vehicleInfo: '2025 Haval H6 HEV Facelift',
    serviceType: 'QLED Android / CarPlay Install',
    bookingDate: new Date().toISOString().slice(0, 10),
    slotWindow: '3:30 PM – 5:00 PM',
    status: 'Confirmed' as const,
    notes: 'Include CAN-bus retention check for 360 camera',
  },
  {
    bookingNo: 'BK-9014',
    customerName: 'Hamza Sheikh',
    customerPhone: '0345-5882210',
    vehicleInfo: '2025 BYD Shark 6 PHEV',
    serviceType: '4K Dashcam (OBD / Fuse-Tap)',
    bookingDate: new Date().toISOString().slice(0, 10),
    slotWindow: '6:00 PM – 7:30 PM',
    status: 'Confirmed' as const,
    notes: 'EV battery warranty safe non-cut OBD power',
  },
];
