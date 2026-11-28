import React, { useState, useEffect } from 'react';
import { Product, BundleProduct, ActiveScreen, CartItem, Order, QuizState } from './types';
import {
  PRODUCTS,
  BUNDLE_PRODUCTS,
  INITIAL_ORDERS,
  DEFAULT_QUIZ_STATE,
} from './data/mockData';

// Shared Components
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';

// Views
import { HomeView } from './views/HomeView';
import { CatalogView } from './views/CatalogView';
import { ProductDetailView } from './views/ProductDetailView';
import { QuizView } from './views/QuizView';
import { QuizResultView } from './views/QuizResultView';
import { CheckoutView } from './views/CheckoutView';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminDashboardView } from './views/AdminDashboardView';

export default function App() {
  // Navigation State
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('home');

  // Selected product for Product Detail Page (PDP)
  const [selectedProduct, setSelectedProduct] = useState<Product>(PRODUCTS[0]);

  // Search query propagated from navbar to catalog
  const [navSearchQuery, setNavSearchQuery] = useState('');

  // Cart State (Initialized with 1 sample item so user can immediately experience drawer / checkout)
  const [cart, setCart] = useState<CartItem[]>([
    {
      product: PRODUCTS[0], // Radiance Revival Serum
      quantity: 1,
    },
  ]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Wishlist State
  const [wishlistIds, setWishlistIds] = useState<string[]>([PRODUCTS[1].id]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Quick View Modal
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Skin Quiz State
  const [quizState, setQuizState] = useState<QuizState>(DEFAULT_QUIZ_STATE);

  // Orders State (for Store & Admin Management)
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);

  // Admin Auth State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3000);
  };

  // Check URL query parameters for dynamic PDP routing on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const prodParam = params.get('product') || params.get('id') || params.get('slug');
    if (prodParam) {
      const match = PRODUCTS.find((p) => p.id === prodParam || p.slug === prodParam);
      if (match) {
        setSelectedProduct(match);
        setActiveScreen('product-detail');
      }
    }
  }, []);

  // Scroll to top on navigation change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeScreen]);

  // Cart Actions
  const handleAddToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    showToast(`"${product.name}" masuk ke keranjang.`);
  };

  const handleAddBundleToCart = (bundle: BundleProduct) => {
    // Add all products in the bundle or representative products
    const included = PRODUCTS.filter((p) => bundle.includedProductIds.includes(p.id));
    if (included.length > 0) {
      included.forEach((p) => handleAddToCart(p, 1));
      showToast(`${bundle.name} masuk ke keranjang.`);
    } else {
      handleAddToCart(PRODUCTS[0], 1);
      showToast(`${bundle.name} masuk ke keranjang.`);
    }
    setIsCartOpen(true);
  };

  const handleAddStarterKit = () => {
    // Adds the 3 core items from the quiz result: Serum, Barrier Recovery Gel, Sunscreen
    const starterProducts = [PRODUCTS[0], PRODUCTS[1], PRODUCTS[2]];
    starterProducts.forEach((p) => {
      if (p) handleAddToCart(p, 1);
    });
    showToast('Rangkaian produk rekomendasi masuk ke keranjang.');
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  // Wishlist Action (receives productId: string)
  const handleToggleWishlistById = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    const prodName = product ? product.name : 'Produk';

    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(`${prodName} dihapus dari daftar favorit.`);
        return prev.filter((id) => id !== productId);
      } else {
        showToast(`${prodName} disimpan ke daftar favorit.`);
        return [...prev, productId];
      }
    });
  };

  // Order Placed Handler from Checkout
  const handleOrderPlaced = (newOrder: Order) => {
    setOrders((prev) => [newOrder, ...prev]);
    showToast(`Pesanan ${newOrder.id} berhasil dicatat.`);
  };

  // Update Order Status (From Admin Portal) - managed independently from paymentStatus
  const handleUpdateOrderStatus = (
    orderId: string,
    newStatus: Order['orderStatus'],
    newTrackingNo?: string
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          return {
            ...order,
            orderStatus: newStatus,
            ...(newTrackingNo ? { trackingNo: newTrackingNo } : {}),
          };
        }
        return order;
      })
    );
  };

  // Update Payment Status (From Admin Portal) - managed independently from orderStatus
  const handleUpdatePaymentStatus = (
    orderId: string,
    newPaymentStatus: Order['paymentStatus']
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          return {
            ...order,
            paymentStatus: newPaymentStatus,
          };
        }
        return order;
      })
    );
  };

  // Navigate to Product Detail Page (PDP)
  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setActiveScreen('product-detail');
    if (typeof window !== 'undefined' && window.history && window.history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.set('product', product.id);
      window.history.pushState({}, '', url.toString());
    }
  };

  // Instant Buy Now (PDP to Checkout directly)
  const handleBuyNow = (product: Product, quantity = 1) => {
    handleAddToCart(product, quantity);
    setActiveScreen('checkout');
  };

  // Screen Switcher
  const handleNavigate = (screen: ActiveScreen) => {
    if (screen === 'admin' && !isAdminLoggedIn) {
      setActiveScreen('admin-login');
      return;
    }
    setActiveScreen(screen);
  };

  // Quiz completion handler
  const handleCompleteQuiz = (finalQuizState: QuizState) => {
    setQuizState(finalQuizState);
    setActiveScreen('quiz-result');
  };

  // Count helper
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  // Render view
  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return (
          <HomeView
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onAddBundleToCart={handleAddBundleToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
            onSelectProduct={handleSelectProduct}
          />
        );
      case 'catalog':
        return (
          <CatalogView
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
            onSelectProduct={handleSelectProduct}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlistById}
            searchQuery={navSearchQuery}
          />
        );
      case 'product-detail':
        return (
          <ProductDetailView
            product={selectedProduct}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlistById}
            onSelectProduct={handleSelectProduct}
          />
        );
      case 'quiz':
        return (
          <QuizView
            quizState={quizState}
            onUpdateQuizState={setQuizState}
            onCompleteQuiz={handleCompleteQuiz}
            onNavigate={handleNavigate}
          />
        );
      case 'quiz-result':
        return (
          <QuizResultView
            quizState={quizState}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onAddStarterKit={handleAddStarterKit}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        );
      case 'checkout':
        return (
          <CheckoutView
            cart={cart}
            onNavigate={handleNavigate}
            onClearCart={handleClearCart}
            onOrderPlaced={handleOrderPlaced}
            userName={quizState.clientName === DEFAULT_QUIZ_STATE.clientName ? '' : quizState.clientName}
            userPhone={
              quizState.clientContact === DEFAULT_QUIZ_STATE.clientContact ||
              quizState.clientContact.includes('@')
                ? ''
                : quizState.clientContact
            }
          />
        );
      case 'admin-login':
        return (
          <AdminLoginView
            onLoginSuccess={() => {
              setIsAdminLoggedIn(true);
              setActiveScreen('admin');
              showToast('Masuk ke portal admin Skincareku.');
            }}
            onNavigate={handleNavigate}
          />
        );
      case 'admin':
        return (
          <AdminDashboardView
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
            onNavigate={handleNavigate}
            onLogout={() => {
              setIsAdminLoggedIn(false);
              setActiveScreen('home');
              showToast('Anda keluar dari portal admin.');
            }}
          />
        );
      default:
        return (
          <HomeView
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onAddBundleToCart={handleAddBundleToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
            onSelectProduct={handleSelectProduct}
          />
        );
    }
  };

  // When inside admin dashboard or admin login, hide customer navbar and footer
  const isBackofficeMode = activeScreen === 'admin' || activeScreen === 'admin-login';

  return (
    <div className="min-h-screen bg-[#fdf9f3] text-[#1c1c18] flex flex-col font-body selection:bg-[#ffd9e1] selection:text-[#3f001b]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      {/* Global Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[#1c1c18] text-[#fdf9f3] px-4 py-3 rounded-xl shadow-md flex items-center gap-3 border border-[#dac0c5]/40 text-xs font-medium max-w-sm"
        >
          <span className="material-symbols-outlined text-[#c1ebdf] text-lg shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg text-[#fdf9f3]/80 hover:text-white hover:bg-white/10"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">close</span>
          </button>
        </div>
      )}

      {/* Customer Header */}
      {!isBackofficeMode && (
        <Navbar
          activeScreen={activeScreen}
          onNavigate={handleNavigate}
          cartCount={totalCartCount}
          wishlistCount={wishlistIds.length}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenWishlist={() => setIsWishlistOpen(true)}
        />
      )}

      {/* Main View Area */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {renderScreen()}
      </main>

      {/* Customer Footer */}
      {!isBackofficeMode && (
        <Footer onNavigate={handleNavigate} />
      )}

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveFromCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          handleNavigate('checkout');
        }}
      />

      {/* Wishlist Drawer */}
      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistIds={wishlistIds}
        products={PRODUCTS}
        onToggleWishlist={handleToggleWishlistById}
        onAddToCart={handleAddToCart}
      />

      {/* Product Quick View Modal */}
      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlistById}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onViewProductDetail={handleSelectProduct}
      />
    </div>
  );
}
