import type { PillarId } from '../types';

export interface CategorySubItem {
  label: string;
  query: string;
  note?: string;
}

export interface CategoryTreeNode {
  pillar: Exclude<PillarId, 'all'>;
  name: string;
  shortName: string;
  tagline: string;
  badge?: string;
  subItems: CategorySubItem[];
}

export const CATEGORY_MEGA_MENU: CategoryTreeNode[] = [
  {
    pillar: 'interior-accessories',
    name: 'Interior Accessories',
    shortName: 'Interior',
    tagline: 'Floor mats, trunks, seat covers & cabin comfort',
    badge: 'Bulky Parcel Info',
    subItems: [
      { label: 'Floor Mats (5D / 7D / 9D / TPE / Latex)', query: 'Floor Mat' },
      { label: 'Trunk Mats & Cargo Liners', query: 'Trunk' },
      { label: 'Seat Covers & Neck Pillows', query: 'Seat' },
      { label: 'Arm Rests & Center Consoles', query: 'Console' },
      { label: 'Dashboard Mats & Anti-Slip Pads', query: 'Dashboard' },
      { label: 'Sun Shades & Window Curtains', query: 'Sunshade' },
      { label: 'Car Perfumes, Fresheners & Tissue Boxes', query: 'Perfume' },
      { label: 'Steering Wheel & Gear Knob Covers', query: 'Steering' },
    ],
  },
  {
    pillar: 'exterior-accessories',
    name: 'Exterior Accessories',
    shortName: 'Exterior & 4x4',
    tagline: 'Visors, top covers, body kits & off-road gear',
    subItems: [
      { label: 'Air Press / Door Visors', query: 'Visor' },
      { label: 'Car Top Covers (Microfiber / Waterproof)', query: 'Top Cover' },
      { label: 'Body Kits, Front/Rear Diffusers & Spoilers', query: 'Splitter' },
      { label: 'Front Grills & Chrome/Blackout Trims', query: 'Grill' },
      { label: 'Mud Flaps, Fender Flares & Mouldings', query: 'Flap' },
      { label: 'Roof Racks, Cross Bars & Side Steps', query: 'Side Step' },
      { label: 'Wiper Blades & Number Plate Frames', query: 'Wiper' },
    ],
  },
  {
    pillar: 'lighting-electrical',
    name: 'Car LEDs & Lighting',
    shortName: 'LEDs & Lighting',
    tagline: 'Bi-LED projectors, HID bulbs, DRLs & ambient strips',
    subItems: [
      { label: 'Headlight LEDs & HID Bulbs (H4 / H7 / H11)', query: 'LED' },
      { label: 'Projector Fog Lamps & Bi-LED Lenses', query: 'Projector' },
      { label: 'DRLs & Sequential Indicators', query: 'Sequential' },
      { label: 'Aftermarket Headlamps & Tail Lamps', query: 'Headlight' },
      { label: 'Interior Ambient & Footwell LED Strips', query: 'Ambient' },
      { label: 'Roof & Off-Road LED Bar Lights', query: 'Light' },
    ],
  },
  {
    pillar: 'audio-tech',
    name: 'Car Audio, Multimedia & Electronics',
    shortName: 'Audio & QLED',
    tagline: 'Android LCD panels, DSP amps, subwoofers & dashcams',
    badge: 'Core Strength',
    subItems: [
      { label: 'Android LCD Panels & Model Frames', query: 'Android' },
      { label: 'Wireless CarPlay & AI Boxes', query: 'CarPlay' },
      { label: 'Car Speakers (Coaxial & Component)', query: 'Speaker' },
      { label: 'Amplifiers, Subwoofers & Bazooka Tubes', query: 'Subwoofer' },
      { label: 'Sound Damping / Deadening Sheets', query: 'Deadening' },
      { label: 'Dash Cams, Reverse & 360° Cameras', query: 'Dashcam' },
      { label: 'Tire Inflators & Jump Starters', query: 'Inflator' },
    ],
  },
  {
    pillar: 'car-care-detailing',
    name: 'Car Care, PPF & Detailing',
    shortName: 'Car Care & PPF',
    tagline: 'Ceramic coatings, wraps, cleaners & microfibers',
    subItems: [
      { label: 'Paint Protection Film (PPF) & Vinyl Wraps', query: 'PPF' },
      { label: 'Ceramic & Graphene Coatings', query: 'Ceramic' },
      { label: 'Shampoos, Interior Cleaners & Polishes', query: 'Cleaner' },
      { label: 'Microfiber Towels & Turbo Washing Kits', query: 'Microfiber' },
    ],
  },
  {
    pillar: 'key-gadgets-security',
    name: 'Key Covers, Gadgets & Security',
    shortName: 'Keys & Security',
    tagline: 'TPU/Alloy key covers, trackers & mobile mounts',
    subItems: [
      { label: 'Silicone, TPU & Metal Key Covers', query: 'Key' },
      { label: '9H Anti-Glare Infotainment Screen Glass', query: 'Screen' },
      { label: 'GPS Trackers, Central Locking & Alarms', query: 'Tracker' },
      { label: 'Mobile Holders & Fast Car Chargers', query: 'MagSafe' },
    ],
  },
];

export function normalizeLegacyPillar(raw: string): PillarId {
  switch (raw) {
    case 'interior-protection':
    case 'interior-accessories':
      return 'interior-accessories';
    case 'exterior-4x4':
    case 'exterior-accessories':
      return 'exterior-accessories';
    case 'lighting-electrical':
      return 'lighting-electrical';
    case 'audio-tech':
      return 'audio-tech';
    case 'car-care-tools':
    case 'car-care-detailing':
      return 'car-care-detailing';
    case 'key-gadgets-security':
      return 'key-gadgets-security';
    default:
      return 'all';
  }
}
