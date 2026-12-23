import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  getProducts,
  getProductById,
  searchProducts,
  getCart,
  getCartSummary,
  addToCart,
  updateCartItem,
  deleteCartItem,
  clearCart,
} from './api.js';
import Navbar from './components/Navbar.jsx';
import SearchBar from './components/SearchBar.jsx';
import ProductList from './components/ProductList.jsx';
import ProductDetailModal from './components/ProductDetailModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';

export default function App() {
  // Product state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState('');

  // Search & category filter state
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Product detail modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [cartBusy, setCartBusy] = useState(false);

  // Theme state (light / dark) persisted in localStorage
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('veloura-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('veloura-theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // Toast feedback state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch all products from Express API
  const fetchAllProducts = useCallback(async () => {
    setLoadingProducts(true);
    setProductError('');
    try {
      const data = await getProducts();
      setProducts(data.products || []);
      setActiveQuery('');
    } catch (err) {
      setProductError(err.message || 'Unable to load products.');
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Fetch cart items and cart summary from Express API
  const refreshCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        getCart(),
        getCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch (err) {
      console.error('Failed to sync cart:', err.message);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchAllProducts();
    refreshCart();
  }, [fetchAllProducts, refreshCart]);

  // Search products via Express API (GET /products/search?q=...)
  const handleSearch = async (query) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSelectedCategory('all');
      fetchAllProducts();
      return;
    }

    setLoadingProducts(true);
    setProductError('');
    setSelectedCategory('all');
    try {
      const data = await searchProducts(trimmed);
      setProducts(data.products || []);
      setActiveQuery(trimmed);
    } catch (err) {
      setProductError(err.message || 'Search failed.');
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSelectedCategory('all');
    fetchAllProducts();
  };

  // View single product details via Express API (GET /products/:id)
  const handleViewDetails = async (id) => {
    setModalOpen(true);
    setLoadingDetail(true);
    setDetailError('');
    setSelectedProduct(null);
    try {
      const product = await getProductById(id);
      setSelectedProduct(product);
    } catch (err) {
      setDetailError(err.message || 'Failed to load product details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  // Add item to cart (POST /cart)
  const handleAddToCart = async (productId, quantity = 1) => {
    setAddingId(productId);
    try {
      const res = await addToCart(productId, quantity);
      await refreshCart();
      showToast(res.item ? `Added "${res.item.title}" to cart` : 'Added to cart');
    } catch (err) {
      showToast(err.message || 'Could not add item to cart', 'error');
    } finally {
      setAddingId(null);
    }
  };

  // Update item quantity (PUT /cart/:id)
  const handleUpdateQuantity = async (id, quantity) => {
    setCartBusy(true);
    try {
      await updateCartItem(id, quantity);
      await refreshCart();
    } catch (err) {
      showToast(err.message || 'Could not update quantity', 'error');
    } finally {
      setCartBusy(false);
    }
  };

  // Remove single item from cart (DELETE /cart/:id)
  const handleRemoveItem = async (id) => {
    setCartBusy(true);
    try {
      await deleteCartItem(id);
      await refreshCart();
      showToast('Item removed from cart');
    } catch (err) {
      showToast(err.message || 'Could not remove item', 'error');
    } finally {
      setCartBusy(false);
    }
  };

  // Delete entire cart (DELETE /cart/)
  const handleClearCart = async () => {
    setCartBusy(true);
    try {
      await clearCart();
      await refreshCart();
      showToast('Cart cleared');
    } catch (err) {
      showToast(err.message || 'Could not clear cart', 'error');
    } finally {
      setCartBusy(false);
    }
  };

  const handleCheckout = () => {
    showToast(`Order placed for $${cartSummary?.grandTotal.toFixed(2)}! 🎉`);
    handleClearCart();
    setCartOpen(false);
  };

  // Extract unique categories from loaded products for quick filtering
  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ['all', ...Array.from(unique)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="app">
      <Navbar
        cartCount={cartSummary?.totalItems || 0}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCart={() => setCartOpen(true)}
        onLogoClick={handleClearSearch}
      >
        <SearchBar
          value={searchInput}
          onChange={setSearchInput}
          onSubmit={handleSearch}
          onClear={handleClearSearch}
        />
      </Navbar>

      <main className="container main-content">
        <section className="hero-banner">
          <div className="hero-copy">
            <span className="hero-tag">New Season • Live Catalog</span>
            <h1 className="hero-title">
              Curated essentials, <span className="hero-title-accent">delivered fast.</span>
            </h1>
            <p className="hero-subtitle">
              Explore handpicked tech, beauty, fragrances, and lifestyle finds —
              powered exclusively by our Express backend and DummyJSON catalog.
            </p>
            <div className="hero-perks">
              <span className="hero-perk">Free shipping over $100</span>
              <span className="hero-perk">Instant API search</span>
              <span className="hero-perk">Real-time cart summary</span>
            </div>
          </div>
          <div className="hero-panel">
            <div className="hero-stats">
              <div className="stat-card">
                <span className="stat-value">{products.length}</span>
                <span className="stat-label">Products</span>
              </div>
              <div className="stat-card accent">
                <span className="stat-value">{cartSummary?.totalItems || 0}</span>
                <span className="stat-label">In Cart</span>
              </div>
            </div>
            <div className="hero-panel-note">
              <span className="status-dot" />
              Express API connected
            </div>
          </div>
        </section>

        <section className="toolbar">
          <div className="results-info">
            {activeQuery ? (
              <h2>
                Results for <span className="highlight">"{activeQuery}"</span>{' '}
                <span className="count-muted">({visibleProducts.length})</span>
              </h2>
            ) : (
              <h2>
                Featured Products{' '}
                <span className="count-muted">({visibleProducts.length})</span>
              </h2>
            )}
          </div>

          {categories.length > 1 && (
            <div className="category-pills" role="tablist" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  className={`pill ${selectedCategory === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </section>

        <ProductList
          products={visibleProducts}
          loading={loadingProducts}
          error={productError}
          searchQuery={activeQuery}
          addingId={addingId}
          onViewDetails={handleViewDetails}
          onAddToCart={(id) => handleAddToCart(id, 1)}
          onRetry={fetchAllProducts}
          onClearSearch={handleClearSearch}
        />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">
              Veloura<span className="logo-dot">.</span>
            </span>
            <p className="footer-note">
              React communicates exclusively with Express API at{' '}
              <code>localhost:5000</code>
            </p>
          </div>
          <p className="footer-credit">
            Made by <strong>Tushar Chaudhary</strong>
          </p>
        </div>
      </footer>

      {modalOpen && (
        <ProductDetailModal
          product={selectedProduct}
          loading={loadingDetail}
          error={detailError}
          onClose={() => setModalOpen(false)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        summary={cartSummary}
        busy={cartBusy}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      {toast && (
        <div className={`toast toast-${toast.type}`} role="status">
          {toast.message}
        </div>
      )}
    </div>
  );
}
