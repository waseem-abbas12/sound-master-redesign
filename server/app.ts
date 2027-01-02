import crypto from 'node:crypto';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { z } from 'zod';
import type {
  BundlePack,
  OrderItemRecord,
  OrderRecord,
  Product,
  ProductVariant,
  ReviewRecord,
  ShippingTier,
  VehicleOption,
} from '../src/types.js';
import { normalizeLegacyPillar } from '../src/data/categories.js';
import {
  calculateAdvancePolicy,
  calculateCartShipping,
  inferShippingProfile,
} from '../src/utils/shipping.js';
import { DbAdapter, getDb } from './db.js';

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'soundmaster-f10-studio-hmac-key-2027';
const ADMIN_PASSCODE = process.env.ADMIN_PASSWORD || 'SM-F10-2027';

function signAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 24 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(authHeader?: string): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', ADMIN_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    return String(parsed.email || 'admin@soundmasterisb.pk');
  } catch {
    return null;
  }
}

function mapProductRow(r: Record<string, unknown>): Product {
  const pillar = String(r.pillar) as Product['pillar'];
  const subCategory = String(r.sub_category);
  const title = String(r.title);
  const fallbackShip = inferShippingProfile(pillar, subCategory, title);
  return {
    id: String(r.id),
    handle: String(r.handle),
    title,
    microSpec: String(r.micro_spec),
    pillar,
    subCategory,
    pdpType: r.pdp_type as Product['pdpType'],
    brand: String(r.brand),
    price: Number(r.price),
    compareAt: r.compare_at != null ? Number(r.compare_at) : undefined,
    image: String(r.image),
    gallery: JSON.parse(String(r.gallery_json)),
    compatibleVehicles: JSON.parse(String(r.compatible_vehicles_json)),
    specTier: String(r.spec_tier),
    weightKg: Number(r.weight_kg ?? fallbackShip.weightKg),
    shippingTier: (r.shipping_tier as ShippingTier) || fallbackShip.shippingTier,
    inStockF10: Number(r.in_stock_f10) === 1,
    stockQty: Number(r.stock_qty ?? 0),
    isFeatured: Number(r.is_featured) === 1,
    badge: r.badge ? String(r.badge) : undefined,
    summary: String(r.summary),
    highlights: JSON.parse(String(r.highlights_json)),
    specs: JSON.parse(String(r.specs_json)),
    inTheBox: JSON.parse(String(r.in_the_box_json)),
    variants: JSON.parse(String(r.variants_json)),
    hasAudioTrimCheck: Number(r.has_audio_trim_check) === 1,
    warrantyLabel: String(r.warranty_label),
    installTime: r.install_time ? String(r.install_time) : undefined,
  };
}

async function fetchOrdersWithItems(db: DbAdapter): Promise<OrderRecord[]> {
  const orderRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM orders ORDER BY id DESC LIMIT 100'
  );
  const itemRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM order_items ORDER BY id ASC'
  );
  const itemsByOrder = new Map<number, OrderItemRecord[]>();
  for (const ir of itemRows) {
    const oid = Number(ir.order_id);
    const arr = itemsByOrder.get(oid) || [];
    arr.push({
      id: Number(ir.id),
      productId: String(ir.product_id),
      variantId: String(ir.variant_id),
      title: String(ir.title),
      variantLabel: String(ir.variant_label),
      unitPrice: Number(ir.unit_price),
      qty: Number(ir.qty),
      audioTrim: ir.audio_trim ? String(ir.audio_trim) : undefined,
      image: String(ir.image),
    });
    itemsByOrder.set(oid, arr);
  }

  return orderRows.map((o) => ({
    id: Number(o.id),
    orderNo: String(o.order_no),
    customerName: String(o.customer_name),
    customerPhone: String(o.customer_phone),
    city: String(o.city),
    address: String(o.address),
    vehicleConfirm: String(o.vehicle_confirm),
    fulfillmentMode: o.fulfillment_mode as OrderRecord['fulfillmentMode'],
    slotWindow: o.slot_window ? String(o.slot_window) : undefined,
    courier: o.courier as OrderRecord['courier'],
    trackingCn: String(o.tracking_cn),
    status: o.status as OrderRecord['status'],
    paymentMethod: (o.payment_method as OrderRecord['paymentMethod']) || 'cod',
    advanceRequired: Number(o.advance_required ?? 0) === 1,
    advanceAmount: Number(o.advance_amount ?? 0),
    totalWeightKg: Number(o.total_weight_kg ?? 1),
    paymentRef: o.payment_ref ? String(o.payment_ref) : undefined,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    total: Number(o.total),
    createdAt: String(o.created_at),
    updatedAt: String(o.updated_at),
    items: itemsByOrder.get(Number(o.id)) || [],
  }));
}

export const app = new Hono().basePath('/api');

app.use('*', cors());

// Security headers across all API responses
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'SAMEORIGIN');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

// Lightweight sliding-window rate limiter for write & auth endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBucket.get(key);
  if (!entry || entry.resetAt < now) {
    rateBucket.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

app.use('/orders', async (c, next) => {
  if (c.req.method === 'POST') {
    const ip = c.req.header('x-forwarded-for') || 'local';
    if (!checkRateLimit(`orders:${ip}`, 15, 60_000)) {
      return c.json({ error: 'Too many order attempts. Please wait a minute.' }, 429);
    }
  }
  await next();
});

app.use('/bookings', async (c, next) => {
  if (c.req.method === 'POST') {
    const ip = c.req.header('x-forwarded-for') || 'local';
    if (!checkRateLimit(`bookings:${ip}`, 15, 60_000)) {
      return c.json({ error: 'Too many booking attempts. Please wait a minute.' }, 429);
    }
  }
  await next();
});

app.use('/inquiries', async (c, next) => {
  if (c.req.method === 'POST') {
    const ip = c.req.header('x-forwarded-for') || 'local';
    if (!checkRateLimit(`inquiries:${ip}`, 15, 60_000)) {
      return c.json({ error: 'Too many inquiries submitted. Please wait a minute.' }, 429);
    }
  }
  await next();
});

app.use('/reviews', async (c, next) => {
  if (c.req.method === 'POST') {
    const ip = c.req.header('x-forwarded-for') || 'local';
    if (!checkRateLimit(`reviews:${ip}`, 10, 60_000)) {
      return c.json({ error: 'Please wait a minute before posting another review.' }, 429);
    }
  }
  await next();
});

app.use('/admin/login', async (c, next) => {
  if (c.req.method === 'POST') {
    const ip = c.req.header('x-forwarded-for') || 'local';
    if (!checkRateLimit(`login:${ip}`, 20, 60_000)) {
      return c.json({ error: 'Too many login attempts. Please wait 60 seconds.' }, 429);
    }
  }
  await next();
});

app.onError((err, c) => {
  console.error('[API_ERROR]', err);
  return c.json({ error: err.message || 'Internal server error' }, 500);
});

app.get('/health', async (c) => {
  const db = await getDb();
  const counts = await db.get<{ vehicles: number; products: number; orders: number }>(
    `SELECT
      (SELECT COUNT(*) FROM vehicles) as vehicles,
      (SELECT COUNT(*) FROM products) as products,
      (SELECT COUNT(*) FROM orders) as orders`
  );
  return c.json({
    ok: true,
    service: 'sound-master-studio-api',
    dbEngine: db.engine,
    isEphemeral: db.isEphemeral,
    counts: {
      vehicles: Number(counts?.vehicles ?? 0),
      products: Number(counts?.products ?? 0),
      orders: Number(counts?.orders ?? 0),
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/vehicles', async (c) => {
  const db = await getDb();
  const rows = await db.all<Record<string, unknown>>(
    'SELECT * FROM vehicles ORDER BY make ASC, model ASC'
  );
  const vehicles: VehicleOption[] = rows.map((r) => ({
    id: String(r.id),
    make: String(r.make),
    model: String(r.model),
    generation: String(r.generation),
    years: String(r.years),
    segment: r.segment as VehicleOption['segment'],
    trims: JSON.parse(String(r.trims_json)),
    popular: Number(r.popular) === 1,
  }));
  return c.json({ vehicles });
});

app.get('/products', async (c) => {
  const db = await getDb();
  const q = (c.req.query('q') || '').trim().toLowerCase();
  const pillar = (c.req.query('pillar') || 'all').trim();
  const vehicleId = (c.req.query('vehicleId') || '').trim();
  const includeUniversal = c.req.query('includeUniversal') !== 'false';
  const make = (c.req.query('make') || '').trim();
  const maxPrice = Number(c.req.query('maxPrice') || 0);
  const sort = (c.req.query('sort') || 'featured').trim();

  const rows = await db.all<Record<string, unknown>>('SELECT * FROM products');
  let list = rows.map(mapProductRow);

  if (pillar && pillar !== 'all') {
    const normalizedPillar = normalizeLegacyPillar(pillar);
    list = list.filter((p) => p.pillar === normalizedPillar);
  }

  if (vehicleId) {
    list = list.filter((p) => {
      if (p.compatibleVehicles === 'universal') return includeUniversal;
      return p.compatibleVehicles.includes(vehicleId);
    });
  } else if (make && make !== 'All') {
    const vRows = await db.all<{ id: string }>('SELECT id FROM vehicles WHERE make = $1', [make]);
    const makeIds = new Set(vRows.map((v) => v.id));
    list = list.filter(
      (p) =>
        p.compatibleVehicles === 'universal' ||
        p.compatibleVehicles.some((id) => makeIds.has(id))
    );
  }

  if (maxPrice > 0) {
    list = list.filter((p) => p.price <= maxPrice);
  }

  if (q) {
    list = list.filter((p) =>
      `${p.title} ${p.microSpec} ${p.subCategory} ${p.brand} ${p.summary}`
        .toLowerCase()
        .includes(q)
    );
  }

  if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  else list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

  return c.json({ products: list });
});

app.get('/products/:handle', async (c) => {
  const db = await getDb();
  const handle = c.req.param('handle');
  const row = await db.get<Record<string, unknown>>(
    'SELECT * FROM products WHERE handle = $1 OR id = $1',
    [handle]
  );
  if (!row) return c.json({ error: 'Product not found' }, 404);
  return c.json({ product: mapProductRow(row) });
});

app.get('/bundles', async (c) => {
  const db = await getDb();
  const rows = await db.all<Record<string, unknown>>('SELECT * FROM bundles');
  const bundles: BundlePack[] = rows.map((r) => ({
    id: String(r.id),
    name: String(r.name),
    tagline: String(r.tagline),
    targetAudience: String(r.target_audience),
    vehicleTag: String(r.vehicle_tag),
    includedItems: JSON.parse(String(r.included_items_json)),
    bundlePrice: Number(r.bundle_price),
    individualPrice: Number(r.individual_price),
    image: String(r.image),
    pillar: r.pillar as BundlePack['pillar'],
    compatibleVehicles: JSON.parse(String(r.compatible_vehicles_json)),
  }));
  return c.json({ bundles });
});

app.get('/reviews', async (c) => {
  const db = await getDb();
  const rows = await db.all<Record<string, unknown>>(
    'SELECT * FROM reviews ORDER BY id DESC LIMIT 30'
  );
  const reviews: ReviewRecord[] = rows.map((r) => ({
    id: Number(r.id),
    name: String(r.author_name),
    city: String(r.city),
    car: String(r.car_model),
    service: String(r.service_title),
    rating: Number(r.rating),
    quote: String(r.quote),
    verified: String(r.verified_label),
    createdAt: String(r.created_at),
  }));
  return c.json({ reviews });
});

const reviewSchema = z.object({
  name: z.string().min(2).max(80),
  city: z.string().min(2).max(60),
  car: z.string().min(2).max(80),
  service: z.string().min(2).max(100),
  rating: z.number().int().min(1).max(5).default(5),
  quote: z.string().min(10).max(500),
});

app.post('/reviews', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid review submission', issues: parsed.error.issues }, 400);
  }
  const db = await getDb();
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO reviews (author_name, city, car_model, service_title, rating, quote, verified_label, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      parsed.data.name.trim(),
      parsed.data.city.trim(),
      parsed.data.car.trim(),
      parsed.data.service.trim(),
      parsed.data.rating,
      parsed.data.quote.trim(),
      'Verified Driver Review',
      now,
    ]
  );
  return c.json({ ok: true, message: 'Review published' }, 201);
});

const orderSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(7).max(25),
  city: z.string().min(2).max(60).default('Islamabad'),
  address: z.string().max(250).default('F-10 Studio Pickup'),
  vehicleConfirm: z.string().min(2).max(120),
  fulfillmentMode: z.enum(['cod', 'f10-install']),
  paymentMethod: z.enum(['cod', 'advance_transfer', 'f10_pay_at_bay']).optional(),
  paymentRef: z.string().max(80).optional(),
  slotWindow: z.string().max(80).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        qty: z.number().int().min(1).max(20),
        audioTrim: z.string().max(80).optional(),
      })
    )
    .min(1),
});

app.post('/orders', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Please complete all required order fields.', issues: parsed.error.issues }, 400);
  }

  const db = await getDb();
  const d = parsed.data;
  if (d.fulfillmentMode === 'cod' && d.address.trim().length < 4) {
    return c.json({ error: 'Please enter a complete street delivery address.' }, 400);
  }

  // Authoritative server-side price, weight & shipping resolution
  const resolvedItems: {
    productId: string;
    variantId: string;
    title: string;
    variantLabel: string;
    unitPrice: number;
    qty: number;
    weightKg: number;
    shippingTier: ShippingTier;
    pillar: string;
    subCategory: string;
    audioTrim?: string;
    image: string;
  }[] = [];

  for (const reqItem of d.items) {
    if (reqItem.productId.startsWith('bundle-')) {
      const bRow = await db.get<Record<string, unknown>>(
        'SELECT * FROM bundles WHERE id = $1',
        [reqItem.productId]
      );
      if (!bRow) return c.json({ error: `Bundle not found: ${reqItem.productId}` }, 400);
      const price = Number(bRow.bundle_price);
      if (price <= 0) return c.json({ error: 'Invalid bundle price' }, 400);
      const bName = String(bRow.name);
      const bShip = inferShippingProfile(String(bRow.pillar), bName, bName);
      resolvedItems.push({
        productId: String(bRow.id),
        variantId: 'pack',
        title: bName,
        variantLabel: String(bRow.vehicle_tag),
        unitPrice: price,
        qty: reqItem.qty,
        weightKg: bShip.weightKg,
        shippingTier: bShip.shippingTier,
        pillar: String(bRow.pillar),
        subCategory: bName,
        image: String(bRow.image),
      });
      continue;
    }

    const pRow = await db.get<Record<string, unknown>>(
      'SELECT * FROM products WHERE id = $1',
      [reqItem.productId]
    );
    if (!pRow) return c.json({ error: `Product not found: ${reqItem.productId}` }, 400);
    const currentStock = Number(pRow.stock_qty ?? 0);
    if (currentStock < reqItem.qty) {
      return c.json(
        {
          error:
            currentStock <= 0
              ? `"${String(pRow.title)}" is currently out of stock at F-10 Studio.`
              : `Only ${currentStock} units of "${String(pRow.title)}" left in stock.`,
        },
        409
      );
    }
    const variants: ProductVariant[] = JSON.parse(String(pRow.variants_json));
    const variant = variants.find((v) => v.id === reqItem.variantId) || variants[0];
    if (!variant || variant.price <= 0) {
      return c.json({ error: `Invalid pricing on ${String(pRow.title)}` }, 400);
    }
    const pTitle = String(pRow.title);
    const pPillar = String(pRow.pillar);
    const pSub = String(pRow.sub_category);
    const fallbackShip = inferShippingProfile(pPillar, pSub, pTitle);

    resolvedItems.push({
      productId: String(pRow.id),
      variantId: variant.id,
      title: pTitle,
      variantLabel: variant.label,
      unitPrice: Number(variant.price),
      qty: reqItem.qty,
      weightKg: Number(pRow.weight_kg ?? fallbackShip.weightKg),
      shippingTier: (pRow.shipping_tier as ShippingTier) || fallbackShip.shippingTier,
      pillar: pPillar,
      subCategory: pSub,
      audioTrim: reqItem.audioTrim,
      image: String(pRow.image),
    });
  }

  // Deduct stock after all line items are verified valid
  for (const item of resolvedItems) {
    if (!item.productId.startsWith('bundle-')) {
      await db.run(
        'UPDATE products SET stock_qty = CASE WHEN stock_qty >= $1 THEN stock_qty - $1 ELSE 0 END WHERE id = $2',
        [item.qty, item.productId]
      );
    }
  }

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const shipCalc = calculateCartShipping(resolvedItems, d.fulfillmentMode, d.city);
  const advCalc = calculateAdvancePolicy(subtotal, d.fulfillmentMode);
  const shippingFee = shipCalc.shippingFee;
  const total = subtotal + shippingFee;
  const effectivePaymentMethod =
    d.fulfillmentMode === 'f10-install'
      ? 'f10_pay_at_bay'
      : advCalc.advanceRequired
      ? 'advance_transfer'
      : d.paymentMethod === 'advance_transfer'
      ? 'advance_transfer'
      : 'cod';

  const orderNo = `SM-${Math.floor(105000 + Math.random() * 890000)}`;
  const courier =
    d.fulfillmentMode === 'f10-install'
      ? 'F-10 Studio'
      : d.city === 'Islamabad' || d.city === 'Rawalpindi'
      ? 'Trax'
      : 'PostEx';
  const trackingCn =
    d.fulfillmentMode === 'f10-install'
      ? `F10-${orderNo.slice(-4)}`
      : `${courier === 'PostEx' ? 'PX' : 'TX'}-${Math.floor(10000000 + Math.random() * 89999999)}`;
  const status = d.fulfillmentMode === 'f10-install' ? 'Bay Ready' : 'Pending Verification';
  const now = new Date().toISOString();

  await db.run(
    `INSERT INTO orders (
      order_no, customer_name, customer_phone, city, address, vehicle_confirm,
      fulfillment_mode, slot_window, courier, tracking_cn, status,
      payment_method, advance_required, advance_amount, total_weight_kg, payment_ref,
      subtotal, shipping_fee, total, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21)`,
    [
      orderNo,
      d.customerName.trim(),
      d.customerPhone.trim(),
      d.fulfillmentMode === 'f10-install' ? 'Islamabad (F-10 Studio)' : d.city.trim(),
      d.fulfillmentMode === 'f10-install'
        ? 'Shop 11-A, Basement, Capital Business Center, F-10 Markaz'
        : d.address.trim(),
      d.vehicleConfirm.trim(),
      d.fulfillmentMode,
      d.slotWindow || '',
      courier,
      trackingCn,
      status,
      effectivePaymentMethod,
      advCalc.advanceRequired ? 1 : 0,
      advCalc.advanceAmount,
      shipCalc.totalWeightKg,
      d.paymentRef?.trim() || '',
      subtotal,
      shippingFee,
      total,
      now,
      now,
    ]
  );

  const created = await db.get<{ id: number }>(
    'SELECT id FROM orders WHERE order_no = $1',
    [orderNo]
  );
  if (created) {
    for (const item of resolvedItems) {
      await db.run(
        `INSERT INTO order_items (order_id, product_id, variant_id, title, variant_label, unit_price, qty, audio_trim, image)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          created.id,
          item.productId,
          item.variantId,
          item.title,
          item.variantLabel,
          item.unitPrice,
          item.qty,
          item.audioTrim || '',
          item.image,
        ]
      );
    }
  }

  return c.json(
    {
      ok: true,
      order: {
        orderNo,
        courier,
        trackingCn,
        status,
        paymentMethod: effectivePaymentMethod,
        advanceRequired: advCalc.advanceRequired,
        advanceAmount: advCalc.advanceAmount,
        totalWeightKg: shipCalc.totalWeightKg,
        subtotal,
        shippingFee,
        total,
        createdAt: now,
        items: resolvedItems,
      },
    },
    201
  );
});

app.get('/orders/track', async (c) => {
  const q = (c.req.query('orderNo') || '').trim().toUpperCase();
  if (!q) return c.json({ error: 'Please enter an Order # or Tracking CN.' }, 400);

  const db = await getDb();
  const row = await db.get<Record<string, unknown>>(
    'SELECT * FROM orders WHERE UPPER(order_no) = $1 OR UPPER(tracking_cn) = $1',
    [q]
  );
  if (!row) {
    return c.json({ error: `No order found matching "${q}". Try SM-104289 or your Order #.` }, 404);
  }

  const itemRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM order_items WHERE order_id = $1',
    [Number(row.id)]
  );

  return c.json({
    order: {
      id: Number(row.id),
      orderNo: String(row.order_no),
      customerName: String(row.customer_name),
      city: String(row.city),
      vehicleConfirm: String(row.vehicle_confirm),
      fulfillmentMode: row.fulfillment_mode,
      slotWindow: row.slot_window ? String(row.slot_window) : undefined,
      courier: String(row.courier),
      trackingCn: String(row.tracking_cn),
      status: String(row.status),
      subtotal: Number(row.subtotal),
      shippingFee: Number(row.shipping_fee),
      total: Number(row.total),
      createdAt: String(row.created_at),
      updatedAt: String(row.updated_at),
      items: itemRows.map((ir) => ({
        id: Number(ir.id),
        title: String(ir.title),
        variantLabel: String(ir.variant_label),
        unitPrice: Number(ir.unit_price),
        qty: Number(ir.qty),
        image: String(ir.image),
      })),
    },
  });
});

const STUDIO_WINDOWS = [
  '11:00 AM – 1:00 PM',
  '1:30 PM – 3:30 PM',
  '3:30 PM – 5:00 PM',
  '6:00 PM – 7:30 PM',
];

app.get('/bookings/slots', async (c) => {
  const date = (c.req.query('date') || new Date().toISOString().slice(0, 10)).trim();
  const db = await getDb();
  const rows = await db.all<{ slot_window: string; cnt: number | string }>(
    `SELECT slot_window, COUNT(*) as cnt FROM studio_bookings
     WHERE booking_date = $1 AND status != 'Cancelled'
     GROUP BY slot_window`,
    [date]
  );
  const counts = new Map(rows.map((r) => [r.slot_window, Number(r.cnt)]));
  const slots = STUDIO_WINDOWS.map((win) => {
    const booked = counts.get(win) || 0;
    const capacity = 2; // 2 installation bays in F-10 Studio
    return {
      window: win,
      booked,
      remaining: Math.max(0, capacity - booked),
      available: booked < capacity,
    };
  });
  return c.json({ date, slots });
});

const bookingSchema = z.object({
  customerName: z.string().min(2).max(100),
  customerPhone: z.string().min(7).max(25),
  vehicleInfo: z.string().min(2).max(120),
  serviceType: z.string().min(2).max(120),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slotWindow: z.string().min(3).max(60),
  notes: z.string().max(300).optional(),
});

app.post('/bookings', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Please fill in all booking fields.', issues: parsed.error.issues }, 400);
  }
  const db = await getDb();
  const d = parsed.data;

  const existing = await db.get<{ cnt: number | string }>(
    `SELECT COUNT(*) as cnt FROM studio_bookings
     WHERE booking_date = $1 AND slot_window = $2 AND status != 'Cancelled'`,
    [d.bookingDate, d.slotWindow]
  );
  if (Number(existing?.cnt ?? 0) >= 2) {
    return c.json({ error: 'This F-10 bay window is full. Please choose another time slot.' }, 409);
  }

  const bookingNo = `BK-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO studio_bookings (booking_no, customer_name, customer_phone, vehicle_info, service_type, booking_date, slot_window, status, notes, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [
      bookingNo,
      d.customerName.trim(),
      d.customerPhone.trim(),
      d.vehicleInfo.trim(),
      d.serviceType.trim(),
      d.bookingDate,
      d.slotWindow,
      'Confirmed',
      d.notes?.trim() || '',
      now,
    ]
  );

  return c.json(
    {
      ok: true,
      booking: {
        bookingNo,
        bookingDate: d.bookingDate,
        slotWindow: d.slotWindow,
        serviceType: d.serviceType,
        vehicleInfo: d.vehicleInfo,
        status: 'Confirmed',
      },
    },
    201
  );
});

const inquirySchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(7).max(25),
  vehicleInfo: z.string().max(120).default('General Inquiry'),
  message: z.string().min(5).max(800),
});

app.post('/inquiries', async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Please complete your contact message.', issues: parsed.error.issues }, 400);
  }
  const db = await getDb();
  const ticketNo = `INQ-${Math.floor(1000 + Math.random() * 8999)}`;
  const now = new Date().toISOString();
  await db.run(
    `INSERT INTO inquiries (ticket_no, name, phone, vehicle_info, message, status, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [
      ticketNo,
      parsed.data.name.trim(),
      parsed.data.phone.trim(),
      parsed.data.vehicleInfo.trim() || 'General',
      parsed.data.message.trim(),
      'Open',
      now,
    ]
  );
  return c.json({ ok: true, ticketNo }, 201);
});

// ================= ADMIN STUDIO API =================

app.post('/admin/login', async (c) => {
  const body = (await c.req.json().catch(() => null)) as {
    email?: string;
    password?: string;
  } | null;
  const email = String(body?.email || '').trim().toLowerCase();
  const password = String(body?.password || '').trim();

  if (email !== 'admin@soundmasterisb.pk' || password !== ADMIN_PASSCODE) {
    return c.json({ error: 'Invalid studio credentials.' }, 401);
  }

  return c.json({
    ok: true,
    token: signAdminToken(email),
    email,
  });
});

app.get('/admin/overview', async (c) => {
  const adminEmail = verifyAdminToken(c.req.header('Authorization'));
  if (!adminEmail) return c.json({ error: 'Unauthorized' }, 401);

  const db = await getDb();
  const orders = await fetchOrdersWithItems(db);
  const bookingsRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM studio_bookings ORDER BY id DESC LIMIT 50'
  );
  const inquiryRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM inquiries ORDER BY id DESC LIMIT 50'
  );
  const productRows = await db.all<Record<string, unknown>>(
    'SELECT * FROM products ORDER BY title ASC'
  );

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(
    (o) => o.status === 'Pending Verification' || o.status === 'Bay Ready'
  ).length;
  const activeBookings = bookingsRows.filter(
    (b) => String(b.status) === 'Confirmed' || String(b.status) === 'In Bay'
  ).length;
  const openInquiries = inquiryRows.filter((i) => String(i.status) === 'Open').length;

  return c.json({
    dbEngine: db.engine,
    isEphemeral: db.isEphemeral,
    stats: {
      totalRevenue,
      totalOrders: orders.length,
      pendingOrders,
      activeBookings,
      openInquiries,
      totalProducts: productRows.length,
    },
    orders,
    bookings: bookingsRows.map((b) => ({
      id: Number(b.id),
      bookingNo: String(b.booking_no),
      customerName: String(b.customer_name),
      customerPhone: String(b.customer_phone),
      vehicleInfo: String(b.vehicle_info),
      serviceType: String(b.service_type),
      bookingDate: String(b.booking_date),
      slotWindow: String(b.slot_window),
      status: b.status,
      notes: b.notes ? String(b.notes) : '',
      createdAt: String(b.created_at),
    })),
    inquiries: inquiryRows.map((i) => ({
      id: Number(i.id),
      ticketNo: String(i.ticket_no),
      name: String(i.name),
      phone: String(i.phone),
      vehicleInfo: String(i.vehicle_info),
      message: String(i.message),
      status: i.status,
      createdAt: String(i.created_at),
    })),
    products: productRows.map(mapProductRow),
  });
});

app.patch('/admin/orders/:orderNo', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const orderNo = c.req.param('orderNo');
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    status: z.enum([
      'Pending Verification',
      'Bench-Tested F-10',
      'Dispatched',
      'Out for Delivery',
      'Delivered',
      'Bay Ready',
      'Installed',
      'Cancelled',
    ]),
    courier: z.enum(['PostEx', 'Trax', 'TCS', 'Leopards', 'F-10 Studio']).optional(),
    trackingCn: z.string().min(2).max(50).optional(),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid order update' }, 400);

  const db = await getDb();
  const now = new Date().toISOString();
  await db.run(
    `UPDATE orders
     SET status = $1,
         courier = COALESCE($2, courier),
         tracking_cn = COALESCE($3, tracking_cn),
         updated_at = $4
     WHERE order_no = $5`,
    [parsed.data.status, parsed.data.courier ?? null, parsed.data.trackingCn ?? null, now, orderNo]
  );
  return c.json({ ok: true });
});

app.patch('/admin/bookings/:bookingNo', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const bookingNo = c.req.param('bookingNo');
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    status: z.enum(['Confirmed', 'In Bay', 'Completed', 'Cancelled']),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) return c.json({ error: 'Invalid booking status' }, 400);

  const db = await getDb();
  await db.run('UPDATE studio_bookings SET status = $1 WHERE booking_no = $2', [
    parsed.data.status,
    bookingNo,
  ]);
  return c.json({ ok: true });
});

app.patch('/admin/products/:id', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const id = c.req.param('id');
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    price: z.number().int().min(100, 'Price must be at least Rs. 100 (Rs. 0 guardrail)'),
    stockQty: z.number().int().min(0).max(9999),
    inStockF10: z.boolean(),
    weightKg: z.number().min(0.1).max(150).optional(),
    shippingTier: z.enum(['standard', 'bulky_mats', 'heavy_bodykit']).optional(),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid product values' }, 400);
  }

  const db = await getDb();
  const row = await db.get<{ variants_json: string; weight_kg: number; shipping_tier: string }>(
    'SELECT variants_json, weight_kg, shipping_tier FROM products WHERE id = $1',
    [id]
  );
  if (!row) return c.json({ error: 'Product not found' }, 404);

  const variants: ProductVariant[] = JSON.parse(row.variants_json);
  if (variants.length > 0) {
    variants[0].price = parsed.data.price;
  }

  await db.run(
    `UPDATE products
     SET price = $1, stock_qty = $2, in_stock_f10 = $3, variants_json = $4, weight_kg = $5, shipping_tier = $6, updated_at = $7
     WHERE id = $8`,
    [
      parsed.data.price,
      parsed.data.stockQty,
      parsed.data.inStockF10 ? 1 : 0,
      JSON.stringify(variants),
      parsed.data.weightKg ?? Number(row.weight_kg ?? 0.9),
      parsed.data.shippingTier ?? String(row.shipping_tier || 'standard'),
      new Date().toISOString(),
      id,
    ]
  );
  return c.json({ ok: true });
});

app.post('/admin/products', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const body = await c.req.json().catch(() => null);
  const schema = z.object({
    title: z.string().min(4).max(120),
    microSpec: z.string().min(3).max(100),
    pillar: z.enum([
      'interior-accessories',
      'exterior-accessories',
      'lighting-electrical',
      'audio-tech',
      'car-care-detailing',
      'key-gadgets-security',
    ]),
    subCategory: z.string().min(2).max(80),
    brand: z.string().min(2).max(60),
    price: z.number().int().min(100),
    stockQty: z.number().int().min(1).max(999).default(12),
    weightKg: z.number().min(0.1).max(150).default(1.2),
    shippingTier: z.enum(['standard', 'bulky_mats', 'heavy_bodykit']).default('standard'),
    badge: z.string().max(40).optional(),
    image: z.string().min(3).default('/images/product-panel-kit.webp'),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid new product payload', issues: parsed.error.issues }, 400);
  }
  const d = parsed.data;
  const slug = d.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const id = `sm-${slug}-${Date.now().toString(36).slice(-4)}`;
  const now = new Date().toISOString();

  const db = await getDb();
  const variants: ProductVariant[] = [
    {
      id: `${id}-std`,
      label: 'Studio Verified Spec',
      sublabel: d.microSpec,
      price: d.price,
      sku: id.toUpperCase().slice(0, 14),
    },
  ];

  await db.run(
    `INSERT INTO products (
      id, handle, title, micro_spec, pillar, sub_category, pdp_type, brand, price, compare_at,
      image, gallery_json, compatible_vehicles_json, spec_tier, weight_kg, shipping_tier, in_stock_f10, stock_qty, is_featured,
      badge, summary, highlights_json, specs_json, in_the_box_json, variants_json,
      has_audio_trim_check, warranty_label, install_time, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, $12, $13, $14, $15, $16, $17, $18, $19,
      $20, $21, $22, $23, $24, $25,
      $26, $27, $28, $29
    )`,
    [
      id,
      `${slug}-${Date.now().toString(36).slice(-3)}`,
      d.title.trim(),
      d.microSpec.trim(),
      d.pillar,
      d.subCategory.trim(),
      d.pillar === 'audio-tech' || d.pillar === 'lighting-electrical' ? 'tech' : 'fitment',
      d.brand.trim(),
      d.price,
      null,
      d.image,
      JSON.stringify([d.image]),
      JSON.stringify('universal'),
      'Studio Spec',
      d.weightKg,
      d.shippingTier,
      1,
      d.stockQty,
      1,
      d.badge?.trim() || 'New Arrival',
      `${d.title.trim()} — inspected and stocked at Sound Master F-10 Studio, Islamabad.`,
      JSON.stringify([
        'Verified specification & pre-dispatch inspection at F-10 Markaz',
        '7-Day Fitment Match Guarantee across Pakistan',
      ]),
      JSON.stringify({ Brand: d.brand.trim(), Category: d.subCategory.trim(), Spec: d.microSpec.trim(), Parcel: `${d.weightKg}kg (${d.shippingTier})` }),
      JSON.stringify([d.title.trim(), 'Warranty & Fitment Card']),
      JSON.stringify(variants),
      0,
      'Studio Warranty Included',
      '30 Mins at F-10 Studio',
      now,
    ]
  );

  return c.json({ ok: true, id }, 201);
});

app.patch('/admin/inquiries/:ticketNo', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const ticketNo = c.req.param('ticketNo');
  const db = await getDb();
  await db.run('UPDATE inquiries SET status = $1 WHERE ticket_no = $2', ['Resolved', ticketNo]);
  return c.json({ ok: true });
});

app.get('/admin/export', async (c) => {
  if (!verifyAdminToken(c.req.header('Authorization'))) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const db = await getDb();
  const orders = await fetchOrdersWithItems(db);
  const bookings = await db.all('SELECT * FROM studio_bookings ORDER BY id DESC');
  const inquiries = await db.all('SELECT * FROM inquiries ORDER BY id DESC');
  const products = await db.all('SELECT id, handle, title, price, stock_qty FROM products');
  return c.json({
    exportedAt: new Date().toISOString(),
    dbEngine: db.engine,
    orders,
    bookings,
    inquiries,
    products,
  });
});
