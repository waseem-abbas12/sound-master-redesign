import {
  AdminOverview,
  BundlePack,
  OrderRecord,
  OrderStatus,
  Product,
  ReviewRecord,
  StudioBookingRecord,
  VehicleOption,
} from '../types';

async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchHealth() {
  return apiRequest<{
    ok: boolean;
    dbEngine: 'postgresql' | 'sqlite';
    isEphemeral: boolean;
    counts: { vehicles: number; products: number; orders: number };
  }>('/api/health');
}

export async function fetchVehicles(): Promise<VehicleOption[]> {
  const data = await apiRequest<{ vehicles: VehicleOption[] }>('/api/vehicles');
  return data.vehicles;
}

export async function fetchProducts(params?: {
  q?: string;
  pillar?: string;
  vehicleId?: string;
  includeUniversal?: boolean;
  make?: string;
  maxPrice?: number;
  sort?: string;
}): Promise<Product[]> {
  const qs = new URLSearchParams();
  if (params?.q) qs.set('q', params.q);
  if (params?.pillar) qs.set('pillar', params.pillar);
  if (params?.vehicleId) qs.set('vehicleId', params.vehicleId);
  if (params?.includeUniversal === false) qs.set('includeUniversal', 'false');
  if (params?.make) qs.set('make', params.make);
  if (params?.maxPrice) qs.set('maxPrice', String(params.maxPrice));
  if (params?.sort) qs.set('sort', params.sort);
  const query = qs.toString();
  const data = await apiRequest<{ products: Product[] }>(`/api/products${query ? `?${query}` : ''}`);
  return data.products;
}

export async function fetchBundles(): Promise<BundlePack[]> {
  const data = await apiRequest<{ bundles: BundlePack[] }>('/api/bundles');
  return data.bundles;
}

export async function fetchReviews(): Promise<ReviewRecord[]> {
  const data = await apiRequest<{ reviews: ReviewRecord[] }>('/api/reviews');
  return data.reviews;
}

export async function submitReview(payload: {
  name: string;
  city: string;
  car: string;
  service: string;
  rating: number;
  quote: string;
}) {
  return apiRequest<{ ok: boolean }>('/api/reviews', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function createOrder(payload: {
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  vehicleConfirm: string;
  fulfillmentMode: 'cod' | 'f10-install';
  paymentMethod?: 'cod' | 'advance_transfer' | 'f10_pay_at_bay';
  paymentRef?: string;
  slotWindow?: string;
  items: { productId: string; variantId: string; qty: number; audioTrim?: string }[];
}) {
  return apiRequest<{
    ok: boolean;
    order: {
      orderNo: string;
      courier: string;
      trackingCn: string;
      status: string;
      paymentMethod: string;
      advanceRequired: boolean;
      advanceAmount: number;
      totalWeightKg: number;
      subtotal: number;
      shippingFee: number;
      total: number;
    };
  }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function trackOrder(orderNo: string): Promise<OrderRecord> {
  const data = await apiRequest<{ order: OrderRecord }>(
    `/api/orders/track?orderNo=${encodeURIComponent(orderNo)}`
  );
  return data.order;
}

export interface BookingSlotInfo {
  window: string;
  booked: number;
  remaining: number;
  available: boolean;
}

export async function fetchBookingSlots(date: string) {
  return apiRequest<{ date: string; slots: BookingSlotInfo[] }>(
    `/api/bookings/slots?date=${encodeURIComponent(date)}`
  );
}

export async function createBooking(payload: {
  customerName: string;
  customerPhone: string;
  vehicleInfo: string;
  serviceType: string;
  bookingDate: string;
  slotWindow: string;
  notes?: string;
}) {
  return apiRequest<{
    ok: boolean;
    booking: {
      bookingNo: string;
      bookingDate: string;
      slotWindow: string;
      serviceType: string;
      vehicleInfo: string;
      status: string;
    };
  }>('/api/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function submitInquiry(payload: {
  name: string;
  phone: string;
  vehicleInfo: string;
  message: string;
}) {
  return apiRequest<{ ok: boolean; ticketNo: string }>('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin API
export async function adminLogin(email: string, password: string) {
  return apiRequest<{ ok: boolean; token: string; email: string }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminOverview(token: string): Promise<AdminOverview> {
  return apiRequest<AdminOverview>('/api/admin/overview', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateAdminOrder(
  token: string,
  orderNo: string,
  payload: { status: OrderStatus; courier?: string; trackingCn?: string }
) {
  return apiRequest<{ ok: boolean }>(`/api/admin/orders/${encodeURIComponent(orderNo)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function updateAdminBooking(
  token: string,
  bookingNo: string,
  status: StudioBookingRecord['status']
) {
  return apiRequest<{ ok: boolean }>(`/api/admin/bookings/${encodeURIComponent(bookingNo)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status }),
  });
}

export async function updateAdminProduct(
  token: string,
  id: string,
  payload: {
    price: number;
    stockQty: number;
    inStockF10: boolean;
    weightKg?: number;
    shippingTier?: Product['shippingTier'];
  }
) {
  return apiRequest<{ ok: boolean }>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function createAdminProduct(
  token: string,
  payload: {
    title: string;
    microSpec: string;
    pillar: Product['pillar'];
    subCategory: string;
    brand: string;
    price: number;
    stockQty: number;
    weightKg?: number;
    shippingTier?: Product['shippingTier'];
    badge?: string;
    image: string;
  }
) {
  return apiRequest<{ ok: boolean; id: string }>('/api/admin/products', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  });
}

export async function resolveAdminInquiry(token: string, ticketNo: string) {
  return apiRequest<{ ok: boolean }>(`/api/admin/inquiries/${encodeURIComponent(ticketNo)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
  });
}
