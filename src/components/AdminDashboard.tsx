import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Database,
  Lock,
  LogOut,
  Mail,
  Package,
  Plus,
  RefreshCw,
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
import { AdminOverview, OrderStatus, Product, StudioBookingRecord } from '../types';
import { formatPKR } from '../utils/format';

interface AdminDashboardProps {
  onCatalogMutated: () => void;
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

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onCatalogMutated }) => {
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
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  // Add New SKU Form
  const [showNewSku, setShowNewSku] = useState(false);
  const [newSku, setNewSku] = useState({
    title: '',
    microSpec: '',
    pillar: 'audio-tech' as Product['pillar'],
    subCategory: 'Android Multimedia Panels',
    brand: 'Sound Master Studio',
    price: 45000,
    stockQty: 12,
    badge: 'New Arrival',
    image: '/images/product-panel-kit.webp',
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
      notify(`Order ${orderNo} updated to "${status}"`);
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
    inStockF10: boolean
  ) => {
    try {
      await updateAdminProduct(token, id, { price, stockQty, inStockF10 });
      notify('Product updated in database');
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
        pillar: 'audio-tech',
        subCategory: 'Android Multimedia Panels',
        brand: 'Sound Master Studio',
        price: 45000,
        stockQty: 12,
        badge: 'New Arrival',
        image: '/images/product-panel-kit.webp',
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-[#E5E5EA]">
          <div>
            <div className="flex items-center gap-2.5">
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
              Real-time database control for COD orders, F-10 Markaz bay queue, inventory pricing &amp; inquiries.
            </p>
          </div>

          <div className="flex items-center gap-2">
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

        {/* KPI Cards */}
        {overview && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
                Active F-10 Bay Slots
              </div>
              <div className="font-display font-bold text-2xl text-[#0F766E] tabular-nums mt-1">
                {overview.stats.activeBookings}
              </div>
            </div>
            <div className="p-5 rounded-3xl bg-white border border-[#E5E5EA]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6E73]">
                Live SKUs / Open Tickets
              </div>
              <div className="font-display font-bold text-2xl text-[#8F6A05] tabular-nums mt-1">
                {overview.stats.totalProducts} / {overview.stats.openInquiries}
              </div>
            </div>
          </div>
        )}

        {/* Section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'orders', label: 'Orders & Tracking', icon: ShoppingBag },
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

        {/* Tab 1: Orders */}
        {overview && tab === 'orders' && (
          <div className="space-y-3">
            {overview.orders.map((order) => (
              <div
                key={order.orderNo}
                className="p-5 rounded-3xl bg-white border border-[#E5E5EA] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-tech font-bold text-sm text-[#141416]">
                      {order.orderNo}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] font-semibold text-[#141416]">
                      {order.courier} · {order.trackingCn}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F0FDFA] text-[#0F766E] text-[11px] font-semibold">
                      {order.status}
                    </span>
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
                  <span className="font-bold text-sm tabular-nums mr-2">
                    {formatPKR(order.total)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleOrderUpdate(order.orderNo, e.target.value as OrderStatus)
                    }
                    className="px-3 py-2 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] text-xs font-semibold"
                  >
                    {ORDER_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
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
                  <option value="audio-tech">Audio &amp; Tech</option>
                  <option value="interior-protection">Interior &amp; Mats</option>
                  <option value="lighting-electrical">Lighting</option>
                  <option value="exterior-4x4">Exterior &amp; 4x4</option>
                  <option value="car-care-tools">Car Care</option>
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

const ProductRowEditor: React.FC<{
  product: Product;
  onSave: (id: string, price: number, stockQty: number, inStockF10: boolean) => void;
}> = ({ product, onSave }) => {
  const [price, setPrice] = useState(product.price);
  const [stockQty, setStockQty] = useState(product.stockQty ?? 15);
  const [inStock, setInStock] = useState(product.inStockF10);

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
          <div className="text-[11px] text-[#6E6E73]">{product.brand}</div>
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
          Qty
          <input
            type="number"
            min={0}
            value={stockQty}
            onChange={(e) => setStockQty(Number(e.target.value))}
            className="w-16 px-2 py-1.5 rounded-lg border border-[#E5E5EA] text-xs font-semibold tabular-nums text-[#141416]"
          />
        </label>
        <label className="text-[11px] flex items-center gap-1 cursor-pointer px-2">
          <input
            type="checkbox"
            checked={inStock}
            onChange={(e) => setInStock(e.target.checked)}
            className="accent-[#0F766E]"
          />
          In Stock
        </label>
        <button
          onClick={() => onSave(product.id, price, stockQty, inStock)}
          className="px-3.5 py-1.5 rounded-full bg-[#141416] hover:bg-[#8F6A05] text-white text-xs font-semibold cursor-pointer"
        >
          Update
        </button>
      </div>
    </div>
  );
};
