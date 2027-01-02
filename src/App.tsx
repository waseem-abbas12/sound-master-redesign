import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Scale } from 'lucide-react';
import { CheckCircle2 } from 'lucide-react';
import {
  fetchBundles,
  fetchProducts,
  fetchReviews,
  fetchVehicles,
} from './api/client';
import { CartDrawer } from './components/CartDrawer';
import { ConciergeWidget } from './components/ConciergeWidget';
import { Footer } from './components/Footer';
import { GarageModal } from './components/GarageModal';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { SearchModal } from './components/SearchModal';
import type { InvoiceData } from './components/StudioInvoiceModal';

const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const BrandShowroomPage = lazy(() =>
  import('./components/BrandShowroomPage').then((m) => ({ default: m.BrandShowroomPage }))
);
const ShopCatalogView = lazy(() =>
  import('./components/ShopCatalogView').then((m) => ({ default: m.ShopCatalogView }))
);
const ProductDetailView = lazy(() =>
  import('./components/ProductDetailView').then((m) => ({ default: m.ProductDetailView }))
);
const F10StudioPage = lazy(() =>
  import('./components/SubPages').then((m) => ({ default: m.F10StudioPage }))
);
const TrackOrderPage = lazy(() =>
  import('./components/SubPages').then((m) => ({ default: m.TrackOrderPage }))
);
const AboutContactPage = lazy(() =>
  import('./components/SubPages').then((m) => ({ default: m.AboutContactPage }))
);
const CodBookingModal = lazy(() =>
  import('./components/CodBookingModal').then((m) => ({ default: m.CodBookingModal }))
);
const CompareModal = lazy(() =>
  import('./components/CompareModal').then((m) => ({ default: m.CompareModal }))
);
const StudioInvoiceModal = lazy(() =>
  import('./components/StudioInvoiceModal').then((m) => ({ default: m.StudioInvoiceModal }))
);
import { BUNDLE_PACKS, PILLARS, PRODUCTS, STUDIO_TESTIMONIALS } from './data/catalog';
import { normalizeLegacyPillar } from './data/categories';
import { VEHICLE_MAKES, VEHICLES } from './data/vehicles';
import { inferShippingProfile } from './utils/shipping';
import {
  BundlePack,
  CartItem,
  GarageSelection,
  PageView,
  PillarId,
  Product,
  ProductVariant,
  ReviewRecord,
  VehicleOption,
} from './types';

function resolveBrandFromSlug(slug: string): string | undefined {
  const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();
  return VEHICLE_MAKES.find((m) => m.toLowerCase().replace(/\s+/g, '-') === cleanSlug);
}

function parsePathToView(pathname: string, productsList: Product[]): {
  view: PageView;
  pillar: PillarId;
  product?: Product;
  brand?: string;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return { view: 'home', pillar: 'all' };
  if (clean === '/shop') return { view: 'shop', pillar: 'all' };
  if (clean.startsWith('/shop/')) {
    const pSlug = normalizeLegacyPillar(clean.slice('/shop/'.length));
    if (PILLARS.some((pl) => pl.id === pSlug)) {
      return { view: 'shop', pillar: pSlug };
    }
    return { view: 'shop', pillar: 'all' };
  }
  if (clean.startsWith('/brand/')) {
    const bSlug = clean.slice('/brand/'.length);
    const matched = resolveBrandFromSlug(bSlug);
    if (matched) return { view: 'brand', pillar: 'all', brand: matched };
  }
  if (clean === '/studio') return { view: 'studio', pillar: 'all' };
  if (clean === '/track') return { view: 'track', pillar: 'all' };
  if (clean === '/about') return { view: 'about', pillar: 'all' };
  if (clean === '/contact') return { view: 'contact', pillar: 'all' };
  if (clean === '/admin') return { view: 'admin', pillar: 'all' };
  if (clean.startsWith('/product/')) {
    const handle = clean.slice('/product/'.length);
    const found = productsList.find((p) => p.handle === handle || p.id === handle);
    if (found) return { view: 'product', pillar: found.pillar, product: found };
  }
  return { view: 'home', pillar: 'all' };
}

export function App() {
  const [vehicles, setVehicles] = useState<VehicleOption[]>(VEHICLES);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [bundles, setBundles] = useState<BundlePack[]>(BUNDLE_PACKS);
  const [reviews, setReviews] = useState<ReviewRecord[]>(() =>
    STUDIO_TESTIMONIALS.map((t, i) => ({
      id: i + 1,
      name: t.name,
      city: t.city,
      car: t.car,
      service: t.service,
      rating: 5,
      quote: t.quote,
      verified: t.verified,
      createdAt: '',
    }))
  );

  const initialRoute = parsePathToView(window.location.pathname, PRODUCTS);
  const [activeView, setActiveView] = useState<PageView>(initialRoute.view);
  const [activePillar, setActivePillar] = useState<PillarId>(initialRoute.pillar);
  const [activeBrand, setActiveBrand] = useState<string>(initialRoute.brand || 'Toyota');
  const [searchQuery, setSearchQuery] = useState('');
  const [trackOrderSeed, setTrackOrderSeed] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product>(
    initialRoute.product || PRODUCTS[0]
  );

  const [garage, setGarage] = useState<GarageSelection | null>(() => {
    try {
      const saved = localStorage.getItem('sm_garage_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('sm_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [fulfillmentMode, setFulfillmentMode] = useState<'cod' | 'f10-install'>('cod');
  const [shippingCity, setShippingCity] = useState('Islamabad');
  const [garageModalOpen, setGarageModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [codModalOpen, setCodModalOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [activeInvoice, setActiveInvoice] = useState<InvoiceData | null>(null);
  const [scrollPct, setScrollPct] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const refreshStoreData = useCallback(async () => {
    try {
      const [vList, pList, bList, rList] = await Promise.all([
        fetchVehicles(),
        fetchProducts(),
        fetchBundles(),
        fetchReviews(),
      ]);
      if (vList.length > 0) setVehicles(vList);
      if (pList.length > 0) {
        setProducts(pList);
        const routeMatch = parsePathToView(window.location.pathname, pList);
        if (routeMatch.product) setSelectedProduct(routeMatch.product);
      }
      if (bList.length > 0) setBundles(bList);
      if (rList.length > 0) setReviews(rList);
    } catch {
      // Keep graceful initial seed if offline
    }
  }, []);

  useEffect(() => {
    refreshStoreData();
  }, [refreshStoreData]);

  useEffect(() => {
    const onPopState = () => {
      const next = parsePathToView(window.location.pathname, products);
      setActiveView(next.view);
      setActivePillar(next.pillar);
      if (next.brand) setActiveBrand(next.brand);
      if (next.product) setSelectedProduct(next.product);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products]);

  useEffect(() => {
    try {
      if (garage) localStorage.setItem('sm_garage_v1', JSON.stringify(garage));
      else localStorage.removeItem('sm_garage_v1');
    } catch {
      // ignore storage errors
    }
  }, [garage]);

  useEffect(() => {
    try {
      localStorage.setItem('sm_cart_v1', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setScrollPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pushPath = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2600);
  };

  const handleNavigate = (view: PageView, pillar: PillarId = 'all') => {
    setActiveView(view);
    setActivePillar(pillar);
    const shopPath = pillar === 'all' ? '/shop' : `/shop/${pillar}`;
    const routeMap: Record<PageView, string> = {
      home: '/',
      shop: shopPath,
      brand: `/brand/${activeBrand.toLowerCase().replace(/\s+/g, '-')}`,
      product: `/product/${selectedProduct.handle}`,
      studio: '/studio',
      track: '/track',
      about: '/about',
      contact: '/contact',
      admin: '/admin',
    };
    pushPath(routeMap[view]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveView('product');
    pushPath(`/product/${product.handle}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (
    product: Product,
    variant: ProductVariant,
    mode: 'cod' | 'f10-install' = fulfillmentMode,
    audioTrim?: string
  ) => {
    setFulfillmentMode(mode);
    const cartItemId = `${product.id}-${variant.id}-${audioTrim || 'std'}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) => (i.cartItemId === cartItemId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          variantLabel: variant.label,
          price: variant.price,
          image: product.image,
          qty: 1,
          weightKg: product.weightKg,
          shippingTier: product.shippingTier,
          fulfillment: mode,
          audioTrim,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleQuickAdd = (product: Product) => {
    handleAddToCart(product, product.variants[0], fulfillmentMode);
  };

  const handleAddBundle = (bundle: BundlePack) => {
    const cartItemId = `${bundle.id}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartItemId === cartItemId);
      if (existing) {
        return prev.map((i) => (i.cartItemId === cartItemId ? { ...i, qty: i.qty + 1 } : i));
      }
      return [
        ...prev,
        {
          cartItemId,
          productId: bundle.id,
          variantId: 'pack',
          title: bundle.name,
          variantLabel: bundle.vehicleTag,
          price: bundle.bundlePrice,
          image: bundle.image,
          qty: 1,
          ...inferShippingProfile(bundle.pillar, bundle.name, bundle.name),
          fulfillment: fulfillmentMode,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleSelectVehicleById = (vehicleId: string) => {
    const found = vehicles.find((v) => v.id === vehicleId);
    if (!found) return;
    setGarage({
      vehicleId: found.id,
      make: found.make,
      model: found.model,
      generation: found.generation,
      trim: found.trims[0],
    });
    setActiveView('shop');
    setActivePillar('all');
    pushPath('/shop');
    showToast(`Locked fitment: ${found.make} ${found.model}`);
  };

  const handleSearchSubmit = (query: string) => {
    setSearchQuery(query);
    setActiveView('shop');
    setActivePillar('all');
    pushPath('/shop');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddConfiguredBuild = (
    configuredItems: { product: Product; variant: ProductVariant; mode: 'cod' | 'f10-install' }[]
  ) => {
    if (configuredItems.length === 0) return;
    setFulfillmentMode(configuredItems[0].mode);
    setCart((prev) => {
      const next = [...prev];
      for (const entry of configuredItems) {
        const cartItemId = `${entry.product.id}-${entry.variant.id}-cfg`;
        const idx = next.findIndex((i) => i.cartItemId === cartItemId);
        if (idx >= 0) {
          next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        } else {
          next.push({
            cartItemId,
            productId: entry.product.id,
            variantId: entry.variant.id,
            title: entry.product.title,
            variantLabel: entry.variant.label,
            price: entry.variant.price,
            image: entry.product.image,
            qty: 1,
            weightKg: entry.product.weightKg,
            shippingTier: entry.product.shippingTier,
            fulfillment: entry.mode,
          });
        }
      }
      return next;
    });
    setCartOpen(true);
  };

  const handleJumpHotDeals = () => {
    setActiveView('home');
    pushPath('/');
    setTimeout(() => {
      const el = document.getElementById('hot-deals-section');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const handleSelectMakeFromBrandGrid = (make: string) => {
    const resolved = resolveBrandFromSlug(make) || make;
    setActiveBrand(resolved);
    setActiveView('brand');
    pushPath(`/brand/${resolved.toLowerCase().replace(/\s+/g, '-')}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) return prev.filter((id) => id !== product.id);
      if (prev.length >= 3) {
        showToast('Maximum 3 upgrades can be compared side by side');
        return prev;
      }
      showToast(`Added to compare (${prev.length + 1}/3)`);
      return [...prev, product.id];
    });
  };

  const comparedProducts = products.filter((p) => compareIds.includes(p.id));
  const cartCount = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141416]">
      {/* Studio Scroll Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent print:hidden">
        <div
          className="h-full bg-[#15803D] transition-[width] duration-150"
          style={{ width: `${scrollPct}%` }}
        />
      </div>
      <Header
        activeView={activeView}
        activePillar={activePillar}
        activeBrand={activeBrand}
        garage={garage}
        cartCount={cartCount}
        searchQuery={searchQuery}
        products={products}
        vehicles={vehicles}
        onSearchSubmit={handleSearchSubmit}
        onSelectProduct={handleSelectProduct}
        onSelectVehicleById={handleSelectVehicleById}
        onSelectBrand={handleSelectMakeFromBrandGrid}
        onNavigate={handleNavigate}
        onJumpHotDeals={handleJumpHotDeals}
        onOpenGarage={() => setGarageModalOpen(true)}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <HomeView
            garage={garage}
            products={products}
            bundles={bundles}
            reviews={reviews}
            vehicles={vehicles}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onReviewCreated={refreshStoreData}
            onSelectGarage={(g) => {
              setGarage(g);
              showToast(`Locked fitment: ${g.make} ${g.model}`);
            }}
            onSelectMake={handleSelectMakeFromBrandGrid}
            onSelectCategorySearch={(pillar, subQuery) => {
              setSearchQuery(subQuery || '');
              handleNavigate('shop', pillar);
            }}
            onNavigate={handleNavigate}
            onOpenGarage={() => setGarageModalOpen(true)}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={handleQuickAdd}
            onAddBundle={handleAddBundle}
            onAddConfiguredBuild={handleAddConfiguredBuild}
          />
        )}

        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-6 py-12 text-center text-xs text-[#6B7280]">
              Loading page...
            </div>
          }
        >
          {activeView === 'brand' && (
            <BrandShowroomPage
              make={activeBrand}
              products={products}
              bundles={bundles}
              vehicles={vehicles}
              garage={garage}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onSelectBrand={handleSelectMakeFromBrandGrid}
              onSelectVehicleModel={(v) => {
                setGarage({
                  vehicleId: v.id,
                  make: v.make,
                  model: v.model,
                  generation: v.generation,
                  trim: v.trims[0],
                });
                showToast(`Locked fitment: ${v.make} ${v.model}`);
              }}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleQuickAdd}
              onAddBundle={handleAddBundle}
              onBookStudio={() => handleNavigate('studio')}
              onBackHome={() => handleNavigate('home')}
            />
          )}

          {activeView === 'shop' && (
            <ShopCatalogView
              activePillar={activePillar}
              garage={garage}
              products={products}
              vehicles={vehicles}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              onChangePillar={(pillar) => handleNavigate('shop', pillar)}
              onSelectCategorySearch={(pillar, subQuery) => {
                setSearchQuery(subQuery || '');
                handleNavigate('shop', pillar);
              }}
              onOpenGarage={() => setGarageModalOpen(true)}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleQuickAdd}
              onBookStudio={() => handleNavigate('studio')}
            />
          )}

          {activeView === 'product' && (
            <ProductDetailView
              key={selectedProduct.id}
              product={selectedProduct}
              products={products}
              vehicles={vehicles}
              garage={garage}
              onBack={() => handleNavigate('shop', selectedProduct.pillar)}
              onOpenGarage={() => setGarageModalOpen(true)}
              onAddToCart={handleAddToCart}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={handleQuickAdd}
            />
          )}

          {activeView === 'studio' && (
            <F10StudioPage
              garage={garage}
              onBookSlot={() => handleNavigate('shop', 'audio-tech')}
            />
          )}

          {activeView === 'track' && (
            <TrackOrderPage
              initialOrderNo={trackOrderSeed}
              onOpenInvoice={setActiveInvoice}
            />
          )}

          {(activeView === 'about' || activeView === 'contact') && (
            <AboutContactPage mode={activeView} />
          )}

          {activeView === 'admin' && (
            <AdminDashboard
              onCatalogMutated={refreshStoreData}
              onOpenInvoice={setActiveInvoice}
            />
          )}
        </Suspense>
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectBrand={handleSelectMakeFromBrandGrid}
      />

      {/* Modals & Drawers */}
      <GarageModal
        open={garageModalOpen}
        vehicles={vehicles}
        currentGarage={garage}
        onClose={() => setGarageModalOpen(false)}
        onSelectGarage={(g) => {
          setGarage(g);
          if (g) showToast(`Fitment locked: ${g.make} ${g.model}`);
        }}
      />

      <SearchModal
        open={searchModalOpen}
        products={products}
        vehicles={vehicles}
        garage={garage}
        onClose={() => setSearchModalOpen(false)}
        onSelectProduct={handleSelectProduct}
        onSelectVehicle={handleSelectVehicleById}
        onSelectBrand={handleSelectMakeFromBrandGrid}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        garage={garage}
        city={shippingCity}
        fulfillmentMode={fulfillmentMode}
        onChangeCity={setShippingCity}
        onChangeFulfillment={setFulfillmentMode}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClose={() => setCartOpen(false)}
        onOpenGarage={() => setGarageModalOpen(true)}
        onProceedCheckout={() => {
          setCartOpen(false);
          setCodModalOpen(true);
        }}
      />

      <Suspense fallback={null}>
        <CodBookingModal
          open={codModalOpen}
          items={cart}
          garage={garage}
          city={shippingCity}
          fulfillmentMode={fulfillmentMode}
          onChangeCity={setShippingCity}
          onClose={() => setCodModalOpen(false)}
          onOrderConfirmed={() => {
            setCart([]);
            refreshStoreData();
          }}
          onTrackCreatedOrder={(ord) => {
            setTrackOrderSeed(ord);
            handleNavigate('track');
          }}
          onOpenInvoice={setActiveInvoice}
        />

        <CompareModal
          open={compareModalOpen}
          products={comparedProducts}
          onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onSelectProduct={handleSelectProduct}
          onClose={() => setCompareModalOpen(false)}
        />

        <StudioInvoiceModal
          invoice={activeInvoice}
          onClose={() => setActiveInvoice(null)}
        />
      </Suspense>

      {/* Non-Blocking Luxury Studio & WhatsApp Concierge Pill */}
      <ConciergeWidget
        garage={garage}
        hidden={
          cartOpen ||
          codModalOpen ||
          garageModalOpen ||
          searchModalOpen ||
          compareModalOpen ||
          activeView === 'admin'
        }
        onNavigate={(view) => handleNavigate(view)}
      />

      {/* Slim Floating Compare Dock (Only visible when items added to Compare) */}
      {compareIds.length > 0 && !compareModalOpen && !cartOpen && !codModalOpen && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-full bg-[#111827] border border-[#15803D]/60 text-white shadow-2xl flex items-center gap-3 print:hidden">
          <Scale className="w-4 h-4 text-[#4ADE80]" />
          <span className="text-xs font-semibold">
            {compareIds.length} {compareIds.length === 1 ? 'item' : 'items'} selected
          </span>
          <button
            onClick={() => setCompareModalOpen(true)}
            className="px-3.5 py-1 rounded-full bg-[#15803D] text-white text-xs font-bold cursor-pointer hover:bg-[#166534]"
          >
            Compare Specs
          </button>
          <button
            onClick={() => setCompareIds([])}
            className="text-[11px] text-white/60 hover:text-white cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#141416] text-white text-xs font-semibold shadow-xl inline-flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#E8C868]" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}

export default App;
