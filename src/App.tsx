import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { Product, CartItem, SheetsConfig, OrderDetails } from './types/menu';
import { STORE_INFO } from './data/initialMenu';
import { fetchProductsFromSheets, getSheetsConfig, saveSheetsConfig, getCachedOrInitialProducts } from './services/sheetsService';

import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CategoryFilter } from './components/CategoryFilter';
import { SearchBar } from './components/SearchBar';
import { MenuItemCard } from './components/MenuItemCard';
import { CartDrawer } from './components/CartDrawer';
import { OrderSuccessModal } from './components/OrderSuccessModal';

import { ShoppingBag, AlertCircle } from 'lucide-react';
import { MotionConfig, LazyMotion, AnimatePresence, domAnimation } from 'motion/react';
import * as m from 'motion/react-m';
import bgWebImage from './assets/images/ORTUKILL bg web.jpg';

// Lazy-load non-initial heavy modals (Leaflet map picker, html-to-image, Sheets modal)
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((mod) => ({ default: mod.CheckoutModal }))
);
const GoogleSheetsModal = lazy(() =>
  import('./components/GoogleSheetsModal').then((mod) => ({ default: mod.GoogleSheetsModal }))
);
const VerticalMenuView = lazy(() =>
  import('./components/VerticalMenuView').then((mod) => ({ default: mod.VerticalMenuView }))
);

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    return getCachedOrInitialProducts().filter((p) => p.stock > 0);
  });
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('SEMUA');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'name'>('popular');
  
  const [sheetsConfig, setSheetsConfig] = useState<SheetsConfig>(getSheetsConfig());
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);
  
  // Modals visibility
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState<boolean>(false);
  const [isVerticalMenuOpen, setIsVerticalMenuOpen] = useState<boolean>(false);
  const [autoCaptureVertical, setAutoCaptureVertical] = useState<boolean>(false);
  const [orderSuccessData, setOrderSuccessData] = useState<OrderDetails | null>(null);

  // Auto load products from Google Sheets and auto-sync every 1 minute (60,000ms)
  useEffect(() => {
    loadProducts();

    const intervalId = setInterval(() => {
      loadProducts();
    }, 60000);

    return () => clearInterval(intervalId);
  }, []);

  const loadProducts = async () => {
    setIsLoadingLive(true);
    const { products: fetchedProducts, isLive } = await fetchProductsFromSheets();
    if (fetchedProducts && fetchedProducts.length > 0) {
      setProducts(fetchedProducts);
    }
    setIsLoadingLive(false);
  };

  // Toggle "List Harga Merah"
  const handleToggleRedPrice = () => {
    const updated = { ...sheetsConfig, useRedPrice: !sheetsConfig.useRedPrice };
    setSheetsConfig(updated);
    saveSheetsConfig(updated);
  };

  // Add item to cart
  const handleAddToCart = (product: Product) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id || (product.name && item.product.name === product.name)
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + 1
        };
        return updated;
      } else {
        return [...prev, { product, quantity: 1 }];
      }
    });
  };

  // Remove or decrement item from cart
  const handleRemoveFromCart = (product: Product) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product.id === product.id || (product.name && item.product.name === product.name)
      );
      if (existingIndex >= 0) {
        const currentQty = prev[existingIndex].quantity;
        if (currentQty > 1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: currentQty - 1
          };
          return updated;
        } else {
          return prev.filter(
            (item) => !(item.product.id === product.id || (product.name && item.product.name === product.name))
          );
        }
      }
      return prev;
    });
  };

  // Update item quantity directly in cart
  const handleUpdateCartQuantity = (product: Product, delta: number) => {
    if (delta > 0) {
      handleAddToCart(product);
    } else {
      handleRemoveFromCart(product);
    }
  };

  // Clear entire cart
  const handleClearCart = () => {
    setCartItems([]);
  };

  // Available in-stock products
  const availableProducts = useMemo(() => {
    return products.filter((p) => p.stock > 0);
  }, [products]);

  // Dynamically extract categories directly from Google Sheets/dashboard data
  const dynamicCategories = useMemo(() => {
    const set = new Set<string>();
    set.add('SEMUA');
    availableProducts.forEach((p) => {
      if (p.category) {
        const cat = p.category.trim().toUpperCase();
        if (cat) set.add(cat);
      }
    });
    return Array.from(set);
  }, [availableProducts]);

  // Category item counts based on available products
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: availableProducts.length };
    availableProducts.forEach((p) => {
      if (p.category) {
        const cat = p.category.trim().toUpperCase();
        counts[cat] = (counts[cat] || 0) + 1;
      }
    });
    return counts;
  }, [availableProducts]);

  // Filtered and Sorted products
  const filteredProducts = useMemo(() => {
    return availableProducts.filter((p) => {
      // Category Filter
      if (selectedCategory !== 'SEMUA') {
        if (p.category.toUpperCase() !== selectedCategory.toUpperCase()) {
          return false;
        }
      }

      // Search Term Filter
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(term);
        const matchesSku = p.sku.toLowerCase().includes(term);
        const matchesCat = p.category.toLowerCase().includes(term);
        const matchesDesc = (p.description || '').toLowerCase().includes(term);
        return matchesName || matchesSku || matchesCat || matchesDesc;
      }

      return true;
    }).sort((a, b) => {
      const priceA = sheetsConfig.useRedPrice ? a.redPrice : a.regularPrice;
      const priceB = sheetsConfig.useRedPrice ? b.redPrice : b.regularPrice;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0; // Default order
    });
  }, [availableProducts, selectedCategory, searchTerm, sortBy, sheetsConfig.useRedPrice]);

  // Cart aggregates
  const totalCartItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartPrice = cartItems.reduce((acc, item) => {
    const price = sheetsConfig.useRedPrice ? item.product.redPrice : item.product.regularPrice;
    return acc + (price * item.quantity);
  }, 0);

  const getQuantityInCart = (product: Product) => {
    const found = cartItems.find(
      (item) => item.product.id === product.id || (product.name && item.product.name === product.name)
    );
    return found ? found.quantity : 0;
  };

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
        <div className="min-h-screen bg-[var(--bg-base)] text-slate-100 flex flex-col font-sans pb-28 md:pb-24 selection:bg-wine-700 selection:text-white relative overflow-x-hidden">
      {/* 1. Deep Base Background Color */}
      <div className="absolute inset-0 pointer-events-none z-0 bg-[var(--bg-base)]" />

      {/* 2. Ambient Color Gradient - Diletakkan di BELAKANG pattern agar nuansa merah tetap meresap tanpa memblokir pola tekstur */}
      <div className="absolute inset-0 pointer-events-none z-0 bg-[linear-gradient(180deg,var(--bg-gradient-top)_0%,var(--bg-gradient-mid)_35%,var(--bg-gradient-bottom)_100%)] opacity-60" />

      {/* 3. Texture/Pattern Background Image - pakai background-attachment:fixed */}
      <div
        className="absolute inset-0 pointer-events-none z-0 bg-cover bg-center bg-fixed opacity-85"
        style={{ backgroundImage: `url(${bgWebImage})` }}
      />

      {/* 4. Overlay Gradien Merah ke Hitam di Depan Background Image */}
      <div className="absolute inset-0 pointer-events-none z-0 bg-[linear-gradient(180deg,var(--bg-pattern-red)_0%,var(--bg-pattern-maroon)_30%,var(--bg-gradient-bottom)_70%,#000000_100%)] opacity-40" />

      {/* 5. Soft Header Vignette - biarin fixed, areanya kecil dan gak masalah karena emang gak perlu di-blur oleh card */}
      <div className="fixed top-0 left-0 right-0 h-20 pointer-events-none z-0 bg-gradient-to-b from-[#130000]/65 from-40% to-transparent" />
      {/* Sticky Header */}
      <Header
        totalCartItems={totalCartItems}
        totalCartPrice={totalCartPrice}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSheetsModal={() => setIsSheetsModalOpen(true)}
        sheetsConfig={sheetsConfig}
        isLoadingLive={isLoadingLive}
        onRefreshProducts={loadProducts}
      />

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto w-full flex-1 relative z-10">
        {/* Brand Hero Banner */}
        <HeroSection
          useRedPrice={sheetsConfig.useRedPrice}
          onToggleRedPrice={handleToggleRedPrice}
          totalProductsCount={products.length}
        />

        {/* Search & Sort Bar */}
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onOpenVerticalMenu={() => {
            setAutoCaptureVertical(true);
            setIsVerticalMenuOpen(true);
          }}
        />

        {/* Category Header Label */}
        {selectedCategory !== 'SEMUA' && (
          <div className="px-4 sm:px-6 mt-4 mb-1">
            <h2 className="font-cinzel font-bold text-lg text-rose-100 tracking-wider">
              {selectedCategory}
            </h2>
          </div>
        )}

        {/* Product Cards List */}
        <div className="px-4 sm:px-6 my-4">
          {filteredProducts.length === 0 ? (
            <m.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="p-12 text-center glass-card-lite rounded-3xl space-y-3"
            >
              <AlertCircle className="w-10 h-10 text-rose-300/80 mx-auto opacity-80" aria-hidden="true" />
              <h3 className="font-cinzel font-bold text-lg text-white">Produk Tidak Ditemukan</h3>
              <p className="text-xs sm:text-sm text-rose-100/75 max-w-sm mx-auto leading-relaxed">
                Tidak ada produk yang cocok dengan pencarian &quot;{searchTerm}&quot;. Coba gunakan kata kunci lain atau ubah kategori.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('SEMUA');
                }}
                className="min-h-[40px] px-4 py-2 bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset Filter &amp; Tampilkan Semua
              </button>
            </m.div>
          ) : (
            <div key={selectedCategory} className="flex flex-col gap-2.5 animate-glass-switch">
              {filteredProducts.map((product, idx) => (
                <MenuItemCard
                  key={product.id}
                  product={product}
                  index={idx}
                  quantityInCart={getQuantityInCart(product)}
                  useRedPrice={sheetsConfig.useRedPrice}
                  onAddToCart={handleAddToCart}
                  onRemoveFromCart={handleRemoveFromCart}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating Checkout Button — Desktop only (mobile checkout is merged into bottom Liquid Glass dock) */}
      <AnimatePresence>
        {!isCheckoutOpen && !isCartOpen && !isVerticalMenuOpen && !orderSuccessData && (
          <m.div
            key="desktop-checkout-btn"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="hidden md:flex fixed right-6 top-5 z-40 items-center"
          >
            <m.button
              onClick={() => setIsCartOpen(true)}
              type="button"
              whileTap={{ scale: 0.95 }}
              aria-label="Checkout di sini"
              className="glass-floating-pill flex items-center gap-2.5 px-4 py-2.5 text-white rounded-full transition-[transform,filter] duration-150 hover:brightness-110 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <div className="relative flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5 text-amber-200 transition-transform duration-150 group-hover:scale-105" aria-hidden="true" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-amber-400 text-[#1b0306] text-xs font-price font-black min-w-5 h-5 px-1 rounded-full flex items-center justify-center shadow border border-[#1b0306]/70 tabular-nums">
                    {totalCartItems}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="font-semibold text-sm tracking-wide">
                  Checkout di sini
                </span>

                {totalCartPrice > 0 && (
                  <span className="border-l border-white/25 pl-2.5 text-amber-200 font-price font-extrabold text-sm tabular-nums">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(totalCartPrice)}
                  </span>
                )}
              </div>
            </m.button>
          </m.div>
        )}
      </AnimatePresence>

      {/* Modals with AnimatePresence */}
      <AnimatePresence>
        {isCartOpen && (
          <CartDrawer
            key="cart-drawer"
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            useRedPrice={sheetsConfig.useRedPrice}
            onUpdateQuantity={handleUpdateCartQuantity}
            onClearCart={handleClearCart}
            onProceedToCheckout={() => {
              setIsCartOpen(false);
              setIsCheckoutOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isCheckoutOpen && (
          <Suspense key="checkout-suspense" fallback={null}>
            <CheckoutModal
              key="checkout-modal"
              isOpen={isCheckoutOpen}
              onClose={() => setIsCheckoutOpen(false)}
              cartItems={cartItems}
              useRedPrice={sheetsConfig.useRedPrice}
              onOrderSuccess={(order) => {
                setIsCheckoutOpen(false);
                setOrderSuccessData(order);
              }}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isSheetsModalOpen && (
          <Suspense key="sheets-suspense" fallback={null}>
            <GoogleSheetsModal
              key="sheets-modal"
              isOpen={isSheetsModalOpen}
              onClose={() => setIsSheetsModalOpen(false)}
              config={sheetsConfig}
              onConfigChange={setSheetsConfig}
              onSyncProducts={loadProducts}
            />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {orderSuccessData && (
          <OrderSuccessModal
            key="order-success-modal"
            order={orderSuccessData}
            onClose={() => setOrderSuccessData(null)}
            onResetOrder={() => {
              setCartItems([]);
              setOrderSuccessData(null);
            }}
          />
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-14 py-10 px-4 border-t border-white/10 bg-gradient-to-b from-[#1a0308] via-[#120205] to-[#0a0103] text-center text-xs relative z-10">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="font-cinzel font-bold text-white text-base sm:text-lg tracking-wider">
            {STORE_INFO.name}
          </div>
          <div className="text-amber-300/95 font-semibold text-xs sm:text-sm tracking-[0.14em] uppercase">
            {STORE_INFO.subtitle}
          </div>
          <p className="text-rose-100/80 font-normal text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            {STORE_INFO.tagline}
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`https://wa.me/${STORE_INFO.waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full bg-white/[0.06] border border-emerald-500/45 text-emerald-300 text-xs font-semibold hover:bg-emerald-950/60 hover:text-white transition-colors"
            >
              <span>CS WhatsApp:</span>
              <span className="font-price font-bold text-white text-sm tabular-nums">{STORE_INFO.phone}</span>
            </a>
            <span className="text-amber-200/90 font-medium text-xs">
              {STORE_INFO.promoBanner}
            </span>
          </div>

          <p className="text-[11px] text-rose-200/60 pt-3 border-t border-white/10">
            Official Kediri Online Delivery &middot; Direct WhatsApp Order
          </p>
        </div>
      </footer>

      {/* Unified Floating Liquid Glass Dock (Mobile merges Category + Checkout) */}
      <AnimatePresence>
        {!isCheckoutOpen && !isCartOpen && !isVerticalMenuOpen && !orderSuccessData && (
          <CategoryFilter
            key="category-dock"
            categories={dynamicCategories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            categoryCounts={categoryCounts}
            hasCartItems={totalCartItems > 0}
            totalCartItems={totalCartItems}
            totalCartPrice={totalCartPrice}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}
      </AnimatePresence>

      {/* Mode Menu Vertikal (Otomatis Copy ke PNG) */}
      {isVerticalMenuOpen && (
        <div className="fixed inset-0 z-[10000] overflow-y-auto bg-[#0a0103]">
          <Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center text-rose-100/80 text-sm font-medium">
                Memuat tampilan menu vertikal...
              </div>
            }
          >
            <VerticalMenuView
              products={products}
              categories={dynamicCategories}
              useRedPrice={sheetsConfig.useRedPrice}
              onClose={() => setIsVerticalMenuOpen(false)}
              autoCapture={autoCaptureVertical}
            />
          </Suspense>
        </div>
      )}
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
