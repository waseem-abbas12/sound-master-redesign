import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Database,
  Download,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShoppingBag,
  Wrench,
} from 'lucide-react';
import {
  adminLogin,
  createAdminProduct,
  fetchAdminOverview,
  resolveAdminInquiry,
  updateAdminBooking,
  updateAdminOrder,
  updateAdminProduct,
} from '../api/client';
import { AdminOverview, OrderRecord, OrderStatus, Product, StudioBookingRecord } from '../types';
import { formatPKR } from '../utils/format';
import { InvoiceData } from './StudioInvoiceModal';

interface AdminDashboardProps {
  onCatalogMutated: () => void;
  onOpenInvoice: (invoice: InvoiceData) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Verification',
  'Bench-Tested F-10',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
  'Bay Ready',
  'Installed',
  'Cancelled',
];

const COURIERS: OrderRecord['courier'][] = ['PostEx', 'Trax', 'TCS', 'Leopards', 'F-10 Studio'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onCatalogMutated,
  onOpenInvoice,
}) => {
  const [token, setToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem('sm_admin_token') || '';
    } catch {
      return '';
    }
  });
  const [email, setEmail] = useState('admin@soundmasterisb.pk');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'orders' | 'bookings' | 'products' | 'inquiries'>('orders');
  const [orderSearch, setOrderSearch] = useState('');
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const [showNewSku, setShowNewSku] = useState(false);
  const [newSku, setNewSku] = useState({
    title: '',
    microSpec: '',
    pillar: 'interior-accessories' as Product['pillar'],
    subCategory: 'Floor Mats (5D / 7D / 9D / TPE)',
    brand: 'Sound Master Studio',
    price: 18500,
    stockQty: 12,
    weightKg: 4.2,
    shippingTier: 'bulky_mats' as Product['shippingTier'],
    badge: 'New Arrival',
    image: '/images/product-tpe-mats.webp',
  });

  const loadData = useCallback(async (authToken: string) => {
    if (!authToken) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOverview(authToken);
      setOverview(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load studio dashboard';
      setError(msg);
      if (msg.toLowerCase().includes('unauthorized')) {
        setToken('');
        sessionStorage.removeItem('sm_admin_token');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadData(token);
    }
  }, [token, loadData]);

  const notify = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 2800);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await adminLogin(email, password);
      sessionStorage.setItem('sm_admin_token', res.token);
      setToken(res.token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('sm_admin_token');
    setToken('');
    setOverview(null);
  };

  const handleOrderUpdate = async (
    orderNo: string,
    status: OrderStatus,
    courier?: string,
    trackingCn?: string
  ) => {
    try {
      await updateAdminOrder(token, orderNo, { status, courier, trackingCn });
      notify(`Order ${orderNo} synced (${status}${trackingCn ? ` · ${trackingCn}` : ''})`);
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order update failed');
    }
  };

  const handleBookingUpdate = async (
    bookingNo: string,
    status: StudioBookingRecord['status']
  ) => {
    try {
      await updateAdminBooking(token, bookingNo, status);
      notify(`Bay booking ${bookingNo} → ${status}`);
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking update failed');
    }
  };

  const handleProductSave = async (
    id: string,
    price: number,
    stockQty: number,
    inStockF10: boolean,
    weightKg: number,
    shippingTier: Product['shippingTier']
  ) => {
    try {
      await updateAdminProduct(token, id, { price, stockQty, inStockF10, weightKg, shippingTier });
      notify('Product pricing, stock & parcel shipping updated in DB');
      await loadData(token);
      onCatalogMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Product update failed');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAdminProduct(token, newSku);
      setShowNewSku(false);
      setNewSku({
        title: '',
        microSpec: '',
        pillar: 'interior-accessories',
        subCategory: 'Floor Mats (5D / 7D / 9D / TPE)',
        brand: 'Sound Master Studio',
        price: 18500,
        stockQty: 12,
        weightKg: 4.2,
        shippingTier: 'bulky_mats',
        badge: 'New Arrival',
        image: '/images/product-tpe-mats.webp',
      });
      notify('New SKU created and synced to live storefront!');
      await loadData(token);
      onCatalogMutated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create product failed');
    }
  };

  const handleResolveInquiry = async (ticketNo: string) => {
    try {
      await resolveAdminInquiry(token, ticketNo);
      notify(`Ticket ${ticketNo} marked Resolved`);
      await loadData(token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update inquiry');
    }
  };

  const handleExportBackup = async () => {
    try {
      const res = await fetch('/api/admin/export', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Export failed');
      const data = await res.json();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `soundmaster-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      notify('Full JSON database backup downloaded');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    }
  };

  const filteredOrders = useMemo(() => {
    if (!overview) return [];
    const q = orderSearch.trim().toLowerCase();
    if (!q) return overview.orders;
    return overview.orders.filter((o) =>
      `${o.orderNo} ${o.customerName} ${o.customerPhone} ${o.city} ${o.vehicleConfirm} ${o.trackingCn}`
        .toLowerCase()
        .includes(q)
    );
  }, [overview, orderSearch]);

  const channelBreakdown = useMemo(() => {
    if (!overview || overview.orders.length === 0) return { codPct: 50, f10Pct: 50 };
    const codCount = overview.orders.filter((o) => o.fulfillmentMode === 'cod').length;
    const codPct = Math.round((codCount / overview.orders.length) * 100);
    return { codPct, f10Pct: 100 - codPct };
  }, [overview]);

  if (!token) {
    return (
      <div className="min-h-[75vh] bg-[#F5F5F7] flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white rounded-3xl border border-[#E5E5EA] shadow-xl p-8 space-y-5"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#07080A] flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#E8C868]" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-[#141416]">
                Sound Master Studio Admin
              </h1>
              <p className="text-xs text-[#6E6E73]">
                Orders, F-10 Bay Queue &amp; Inventory Database
              </p>
            </div>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-[#D92D20] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#141416] mb-1">
                Studio Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#141416] mb-1">
                Studio Passcode
              </label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter studio passcode"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-3.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white font-display font-semibold text-sm cursor-pointer disabled:opacity-50"
          >
            {loggingIn ? 'Authenticating...' : 'Sign In to Studio Operations'}
          </button>

          <button
            type="button"
            onClick={() => {
              setEmail('admin@soundmasterisb.pk');
              setPassword('SM-F10-2027');
            }}
            className="w-full py-2.5 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA] text-[#141416] text-xs font-medium cursor-pointer"
          >
            Auto-Fill Demo Studio Credentials
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F5F7] min-h-[80vh] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#E5E5EA]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display font-bold text-xl sm:text-2xl text-[#141416]">
                Sound Master Operations Hub
              </h1>
              {overview && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono-tech font-semibold ${
                    overview.dbEngine === 'postgresql'
                      ? 'bg-emerald-50 text-[#0F766E] border border-[#0F766E]/30'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  <Database className="w-3 h-3" />
                  {overview.dbEngine.toUpperCase()}
                  {overview.isEphemeral ? ' (Serverless /tmp)' : ' (Persistent)'}
                </span>
              )}
            </div>
            <p className="text-xs text-[#6E6E73] mt-0.5">
              Real-time database control for COD orders, courier CNs, F-10 bay queue, inventory &amp; inquiries.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportBackup}
              className="px-3.5 py-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA] text-xs font-semibold text-[#141416] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              onClick={() => loadData(token)}
              disabled={loading}
              className="px-3.5 py-2 rounded-full bg-[#F5F5F7] hover:bg-[#E5E5EA] text-xs font-semibold text-[#141416] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-full bg-[#141416] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Cloud DB Persistence Banner when running ephemeral */}
        {overview?.isEphemeral && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              <strong>Cloud Persistence Tip:</strong> Running on Vercel serverless SQLite (`/tmp`). Add a free Neon or Supabase <code className="font-mono-tech bg-white/80 px-1.5 py-0.5 rounded">DATABASE_URL</code> in Vercel Env Vars to automatically switch to permanent cloud PostgreSQL with zero code changes.
            </span>
          </div>
        )}

        {actionMsg && (
          <div className="p-3.5 rounded-2xl bg-[#F0FDFA] border border-[#0F766E]/30 text-xs font-semibold text-[#0F766E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {actionMsg}
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-[#D92D20]">
            {error}
          </div>
        )}

        {/* KPI Cards + Channel Split Bar */}
        {overview && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Verified Revenue
              </div>
              <div className="font-display font-bold text-2xl text-[#141416] tabular-nums mt-1">
                {formatPKR(overview.stats.totalRevenue)}
              </div>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Total Orders ({overview.stats.pendingOrders} Pending)
              </div>
              <div className="font-display font-bold text-2xl text-[#141416] tabular-nums mt-1">
                {overview.stats.totalOrders}
              </div>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Active F-10 Bays
              </div>
              <div className="font-display font-bold text-2xl text-[#0F766E] tabular-nums mt-1">
                {overview.stats.activeBookings}
              </div>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                SKUs / Open Tickets
              </div>
              <div className="font-display font-bold text-2xl text-[#8F6A05] tabular-nums mt-1">
                {overview.stats.totalProducts} / {overview.stats.openInquiries}
              </div>
            </div>
            <div className="col-span-2 lg:col-span-1 p-5 rounded-3xl bg-white border border-[#E5E5EA] flex flex-col justify-between">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                COD vs F-10 Split
              </div>
              <div className="space-y-1.5 mt-2">
                <div className="h-2 rounded-full bg-[#F5F5F7] overflow-hidden flex">
                  <div className="bg-[#141416]" style={{ width: `${channelBreakdown.codPct}%` }} />
                  <div className="bg-[#0F766E]" style={{ width: `${channelBreakdown.f10Pct}%` }} />
                </div>
                <div className="flex justify-between text-[10px] font-semibold">
                  <span>{channelBreakdown.codPct}% COD</span>
                  <span className="text-[#0F766E]">{channelBreakdown.f10Pct}% F-10</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'orders', label: 'Orders & Dispatch', icon: ShoppingBag },
            { id: 'bookings', label: 'F-10 Bay Queue', icon: Calendar },
            { id: 'products', label: 'Catalog & Pricing', icon: Package },
            { id: 'inquiries', label: 'Inquiries', icon: Mail },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={`px-4 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-[#141416] text-white'
                    : 'bg-white border border-[#E5E5EA] text-[#141416]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Orders with Search + Inline Courier/CN Editor + Print Invoice */}
        {overview && tab === 'orders' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6E6E73] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Filter orders by Order #, Customer Name, City, Vehicle, or Tracking CN..."
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white border border-[#E5E5EA] text-xs sm:text-sm focus:outline-none focus:border-[#141416]"
              />
            </div>

            {filteredOrders.map((order) => (
              <OrderRowEditor
                key={order.orderNo}
                order={order}
                onUpdate={handleOrderUpdate}
                onPrintInvoice={() =>
                  onOpenInvoice({
                    orderNo: order.orderNo,
                    customerName: order.customerName,
                    customerPhone: order.customerPhone,
                    city: order.city,
                    address: order.address,
                    vehicleConfirm: order.vehicleConfirm,
                    courier: order.courier,
                    trackingCn: order.trackingCn,
                    status: order.status,
                    subtotal: order.subtotal,
                    shippingFee: order.shippingFee,
                    total: order.total,
                    items: order.items,
                  })
                }
              />
            ))}
          </div>
        )}

        {/* Tab 2: Bay Bookings */}
        {overview && tab === 'bookings' && (
          <div className="space-y-3">
            {overview.bookings.map((bk) => (
              <div
                key={bk.bookingNo}
                className="p-5 rounded-3xl bg-white border border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-tech font-bold text-sm">{bk.bookingNo}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-semibold">
                      {bk.bookingDate} · {bk.slotWindow}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[11px] font-semibold">
                      {bk.status}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#141416]">
                    {bk.customerName} ({bk.customerPhone}) — {bk.vehicleInfo}
                  </div>
                  <div className="text-xs text-[#6E6E73] flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-[#8F6A05]" />
                    {bk.serviceType}
                    {bk.notes ? ` · ${bk.notes}` : ''}
                  </div>
                </div>

                <select
                  value={bk.status}
                  onChange={(e) =>
                    handleBookingUpdate(
                      bk.bookingNo,
                      e.target.value as StudioBookingRecord['status']
                    )
                  }
                  className="px-3 py-2 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] text-xs font-semibold self-start sm:self-auto"
                >
                  {(['Confirmed', 'In Bay', 'Completed', 'Cancelled'] as const).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Products & Pricing */}
        {overview && tab === 'products' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowNewSku((v) => !v)}
                className="px-4 py-2.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {showNewSku ? 'Cancel New SKU' : 'Add New Verified SKU'}
              </button>
            </div>

            {showNewSku && (
              <form
                onSubmit={handleCreateProduct}
                className="p-6 rounded-3xl bg-white border border-[#E5E5EA] grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                <input
                  required
                  placeholder="Product Title (e.g. BYD Seal 9H Screen Glass)"
                  value={newSku.title}
                  onChange={(e) => setNewSku({ ...newSku, title: e.target.value })}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                />
                <input
                  required
                  placeholder="Micro Spec (e.g. 9H Matte Anti-Glare)"
                  value={newSku.microSpec}
                  onChange={(e) => setNewSku({ ...newSku, microSpec: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                />
                <select
                  value={newSku.pillar}
                  onChange={(e) =>
                    setNewSku({ ...newSku, pillar: e.target.value as Product['pillar'] })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                >
                  <option value="interior-accessories">Interior Accessories</option>
                  <option value="exterior-accessories">Exterior Accessories</option>
                  <option value="lighting-electrical">Car LEDs &amp; Lighting</option>
                  <option value="audio-tech">Audio, Multimedia &amp; Electronics</option>
                  <option value="car-care-detailing">Car Care, PPF &amp; Detailing</option>
                  <option value="key-gadgets-security">Key Covers, Gadgets &amp; Security</option>
                </select>
                <input
                  required
                  type="number"
                  min={100}
                  placeholder="PKR Price"
                  value={newSku.price}
                  onChange={(e) => setNewSku({ ...newSku, price: Number(e.target.value) })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    type="number"
                    step="0.1"
                    min={0.1}
                    placeholder="Weight (kg)"
                    value={newSku.weightKg}
                    onChange={(e) => setNewSku({ ...newSku, weightKg: Number(e.target.value) })}
                    className="px-3 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                  />
                  <select
                    value={newSku.shippingTier}
                    onChange={(e) =>
                      setNewSku({
                        ...newSku,
                        shippingTier: e.target.value as Product['shippingTier'],
                      })
                    }
                    className="px-2.5 py-2.5 rounded-xl border border-[#E5E5EA] text-xs"
                  >
                    <option value="standard">Standard Parcel</option>
                    <option value="bulky_mats">Bulky (Floor Mats)</option>
                    <option value="heavy_bodykit">Heavy Bodykit/Crate</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#0F766E] text-white text-xs font-semibold cursor-pointer"
                >
                  Save SKU to Database
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              {overview.products.map((prod) => (
                <ProductRowEditor
                  key={prod.id}
                  product={prod}
                  onSave={handleProductSave}
                />
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Inquiries */}
        {overview && tab === 'inquiries' && (
          <div className="space-y-3">
            {overview.inquiries.length === 0 ? (
              <div className="p-8 rounded-3xl bg-white border border-[#E5E5EA] text-center text-xs text-[#6E6E73]">
                No customer inquiries submitted yet. Submit one from the Contact page to see it appear live here.
              </div>
            ) : (
              overview.inquiries.map((inq) => (
                <div
                  key={inq.ticketNo}
                  className="p-5 rounded-3xl bg-white border border-[#E5E5EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech font-bold text-sm">{inq.ticketNo}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-semibold">
                        {inq.vehicleInfo}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          inq.status === 'Resolved'
                            ? 'bg-[#F0FDFA] text-[#0F766E]'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#141416]">
                      {inq.name} · {inq.phone}
                    </div>
                    <p className="text-xs text-[#6E6E73]">{inq.message}</p>
                  </div>

                  {inq.status !== 'Resolved' && (
                    <button
                      onClick={() => handleResolveInquiry(inq.ticketNo)}
                      className="px-4 py-2 rounded-full bg-[#0F766E] text-white text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const OrderRowEditor: React.FC<{
  order: OrderRecord;
  onUpdate: (orderNo: string, status: OrderStatus, courier?: string, trackingCn?: string) => void;
  onPrintInvoice: () => void;
}> = ({ order, onUpdate, onPrintInvoice }) => {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [courier, setCourier] = useState<OrderRecord['courier']>(order.courier);
  const [cn, setCn] = useState(order.trackingCn);

  return (
    <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono-tech font-bold text-sm text-[#141416]">{order.orderNo}</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-semibold text-[#141416]">
            {order.courier} · {order.trackingCn}
          </span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[11px] font-semibold">
            {order.status}
          </span>
          <span className="font-bold text-xs tabular-nums text-[#141416]">
            {formatPKR(order.total)}
          </span>
          {order.advanceRequired && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold">
              Advance Req: {formatPKR(order.advanceAmount || 1000)}
            </span>
          )}
          {typeof order.totalWeightKg === 'number' && order.totalWeightKg > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-mono-tech">
              {order.totalWeightKg}kg
            </span>
          )}
        </div>
        <div className="text-xs text-[#141416] font-medium">
          {order.customerName} ({order.customerPhone}) — {order.city}
        </div>
        <div className="text-xs text-[#6E6E73]">
          Vehicle: <strong className="text-[#141416]">{order.vehicleConfirm}</strong> ·{' '}
          {order.items.map((i) => `${i.title} ×${i.qty}`).join(', ')}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <select
          value={courier}
          onChange={(e) => setCourier(e.target.value as OrderRecord['courier'])}
          className="px-2.5 py-2 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] text-xs font-medium"
        >
          {COURIERS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={cn}
          onChange={(e) => setCn(e.target.value)}
          placeholder="Tracking CN"
          className="w-28 px-2.5 py-2 rounded-xl border border-[#E5E5EA] font-mono-tech text-xs"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
          className="px-2.5 py-2 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] text-xs font-semibold"
        >
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <button
          onClick={() => onUpdate(order.orderNo, status, courier, cn)}
          className="px-3.5 py-2 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold cursor-pointer"
        >
          Save
        </button>
        <button
          onClick={onPrintInvoice}
          title="Print Studio Invoice"
          className="p-2 rounded-full border border-[#E5E5EA] hover:border-[#141416] text-[#141416] cursor-pointer"
        >
          <Printer className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const ProductRowEditor: React.FC<{
  product: Product;
  onSave: (
    id: string,
    price: number,
    stockQty: number,
    inStockF10: boolean,
    weightKg: number,
    shippingTier: Product['shippingTier']
  ) => void;
}> = ({ product, onSave }) => {
  const [price, setPrice] = useState(product.price);
  const [stockQty, setStockQty] = useState(product.stockQty ?? 15);
  const [inStock, setInStock] = useState(product.inStockF10);
  const [weightKg, setWeightKg] = useState(product.weightKg ?? 0.9);
  const [shippingTier, setShippingTier] = useState<Product['shippingTier']>(
    product.shippingTier || 'standard'
  );

  return (
    <div className="p-4 rounded-2xl bg-white border border-[#E5E5EA] flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <img
          src={product.image}
          alt={product.title}
          className="w-12 h-12 rounded-xl object-cover bg-[#F5F5F7] shrink-0"
        />
        <div className="min-w-0">
          <div className="text-xs sm:text-sm font-semibold text-[#141416] truncate">
            {product.title}
          </div>
          <div className="text-[11px] text-[#6E6E73]">
            {product.brand} · {product.subCategory}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <label className="text-[11px] text-[#6E6E73] flex items-center gap-1">
          Rs.
          <input
            type="number"
            min={100}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-24 px-2.5 py-1.5 rounded-lg border border-[#E5E5EA] text-xs font-bold tabular-nums text-[#141416]"
          />
        </label>
        <label className="text-[11px] text-[#6E6E73] flex items-center gap-1">
          kg
          <input
            type="number"
            step="0.1"
            min={0.1}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="w-14 px-2 py-1.5 rounded-lg border border-[#E5E5EA] text-xs font-semibold tabular-nums text-[#141416]"
          />
        </label>
        <select
          value={shippingTier}
          onChange={(e) => setShippingTier(e.target.value as Product['shippingTier'])}
          className="px-2 py-1.5 rounded-lg border border-[#E5E5EA] bg-[#F8F9FA] text-[11px] font-semibold text-[#141416]"
        >
          <option value="standard">Std Ship</option>
          <option value="bulky_mats">Bulky Mats</option>
          <option value="heavy_bodykit">Heavy Kit</option>
        </select>
        <label className="text-[11px] text-[#6E6E73] flex items-center gap-1">
          Qty
          <input
            type="number"
            min={0}
            value={stockQty}
            onChange={(e) => setStockQty(Number(e.target.value))}
            className="w-14 px-2 py-1.5 rounded-lg border border-[#E5E5EA] text-xs font-semibold tabular-nums text-[#141416]"
          />
        </label>
        <label className="text-[11px] flex items-center gap-1 cursor-pointer px-2">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="accent-[#15803D]"
          />
          In Stock
        </label>
        <button
          onClick={() => onSave(product.id, price, stockQty, inStock, weightKg, shippingTier)}
          className="px-3.5 py-1.5 rounded-full bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold cursor-pointer"
        >
          Update
        </button>
      </div>
    </div>
  );
};
