import type { ShippingTier } from '../types.js';

export const ADVANCE_PAYMENT_THRESHOLD = 5000;

export function inferShippingProfile(
  pillar: string,
  subCategory: string,
  title: string
): { weightKg: number; shippingTier: ShippingTier } {
  const txt = `${pillar} ${subCategory} ${title}`.toLowerCase();

  if (
    txt.includes('roller shutter') ||
    txt.includes('bumper') ||
    txt.includes('hamer') ||
    txt.includes('utility box') ||
    txt.includes('body kit') ||
    txt.includes('splitter') ||
    txt.includes('diffuser') ||
    txt.includes('running board') ||
    txt.includes('side step') ||
    txt.includes('roof rack') ||
    txt.includes('overland') ||
    txt.includes('legender')
  ) {
    return { weightKg: 7.5, shippingTier: 'heavy_bodykit' };
  }

  if (
    txt.includes('floor mat') ||
    txt.includes('trunk') ||
    txt.includes('cargo tray') ||
    txt.includes('9d') ||
    txt.includes('7d') ||
    txt.includes('5d') ||
    txt.includes('tpe') ||
    txt.includes('tpu floor') ||
    txt.includes('top cover') ||
    txt.includes('car cover') ||
    txt.includes('subwoofer')
  ) {
    return { weightKg: 4.2, shippingTier: 'bulky_mats' };
  }

  if (
    txt.includes('android') ||
    txt.includes('qled') ||
    txt.includes('tesla') ||
    txt.includes('headlight') ||
    txt.includes('headlamp') ||
    txt.includes('projector') ||
    txt.includes('dsp') ||
    txt.includes('amplifier') ||
    txt.includes('speaker') ||
    txt.includes('deadening')
  ) {
    return { weightKg: 2.2, shippingTier: 'standard' };
  }

  return { weightKg: 0.9, shippingTier: 'standard' };
}

export function getShippingTierLabel(tier: ShippingTier): string {
  if (tier === 'bulky_mats') return 'Bulky Parcel (Floor Mats / Cover)';
  if (tier === 'heavy_bodykit') return 'Heavy Kit / Freight Crate';
  return 'Standard Light Parcel';
}

export function calculateCartShipping(
  items: {
    qty: number;
    weightKg?: number;
    shippingTier?: ShippingTier;
    title: string;
    pillar?: string;
    subCategory?: string;
  }[],
  fulfillmentMode: 'cod' | 'f10-install',
  city: string = 'Islamabad'
): {
  shippingFee: number;
  totalWeightKg: number;
  dominantTier: ShippingTier;
  tierLabel: string;
  outOfTwinCities: boolean;
} {
  if (items.length === 0) {
    return {
      shippingFee: 0,
      totalWeightKg: 0,
      dominantTier: 'standard',
      tierLabel: 'Empty Bag',
      outOfTwinCities: false,
    };
  }

  let totalWeightKg = 0;
  let stdCount = 0;
  let bulkyCount = 0;
  let heavyCount = 0;

  for (const item of items) {
    const inferred = inferShippingProfile(
      item.pillar || '',
      item.subCategory || '',
      item.title || ''
    );
    const tier = item.shippingTier || inferred.shippingTier;
    const wt = Number(item.weightKg ?? inferred.weightKg);
    const qty = Math.max(1, Number(item.qty || 1));

    totalWeightKg += wt * qty;
    if (tier === 'heavy_bodykit') heavyCount += qty;
    else if (tier === 'bulky_mats') bulkyCount += qty;
    else stdCount += qty;
  }

  totalWeightKg = Math.round(totalWeightKg * 10) / 10;

  const dominantTier: ShippingTier =
    heavyCount > 0 ? 'heavy_bodykit' : bulkyCount > 0 ? 'bulky_mats' : 'standard';

  if (fulfillmentMode === 'f10-install') {
    return {
      shippingFee: 0,
      totalWeightKg,
      dominantTier,
      tierLabel: 'F-10 Studio Bay Fitting / Pickup',
      outOfTwinCities: false,
    };
  }

  const cleanCity = (city || 'Islamabad').trim().toLowerCase();
  const isTwinCities = cleanCity === 'islamabad' || cleanCity === 'rawalpindi';
  const outOfTwinCities = !isTwinCities;

  let fee = 0;

  if (heavyCount > 0) {
    fee += 1100 + Math.max(0, heavyCount - 1) * 550;
    fee += bulkyCount * 350;
    fee += Math.max(0, stdCount - 2) * 80;
    if (outOfTwinCities) fee += 350;
  } else if (bulkyCount > 0) {
    fee += 650 + Math.max(0, bulkyCount - 1) * 350;
    fee += Math.max(0, stdCount - 2) * 80;
    if (outOfTwinCities) fee += 200;
  } else {
    fee += 250 + Math.max(0, stdCount - 2) * 60;
    if (outOfTwinCities) fee += 100;
  }

  return {
    shippingFee: fee,
    totalWeightKg,
    dominantTier,
    tierLabel: getShippingTierLabel(dominantTier),
    outOfTwinCities,
  };
}

export function calculateAdvancePolicy(
  subtotal: number,
  fulfillmentMode: 'cod' | 'f10-install'
): {
  advanceRequired: boolean;
  advanceAmount: number;
  policyHeadline: string;
} {
  if (fulfillmentMode === 'f10-install') {
    return {
      advanceRequired: false,
      advanceAmount: 0,
      policyHeadline: 'Pay at F-10 Markaz Studio after bay inspection & testing.',
    };
  }

  const advanceRequired = subtotal > ADVANCE_PAYMENT_THRESHOLD;
  if (!advanceRequired) {
    return {
      advanceRequired: false,
      advanceAmount: 0,
      policyHeadline: 'Eligible for 100% Cash on Delivery (Order <= Rs. 5,000).',
    };
  }

  const advanceAmount = subtotal >= 50000 ? Math.round(subtotal * 0.25) : 1000;
  return {
    advanceRequired: true,
    advanceAmount,
    policyHeadline:
      'Note: Cash on Delivery (COD) is not available for orders exceeding Rs. 5,000. An initial advance payment is required to confirm your order.',
  };
}
