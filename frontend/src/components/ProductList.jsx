import ProductCard from './ProductCard.jsx';

export default function ProductList({
  products,
  loading,
  error,
  searchQuery,
  addingId,
  onViewDetails,
  onAddToCart,
  onRetry,
  onClearSearch,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="skeleton-card">
            <div className="skeleton skeleton-img" />
            <div className="skeleton-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line medium" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box">
        <div className="state-icon">⚠️</div>
        <h3>Could not load products</h3>
        <p>{error}</p>
        <p className="state-hint">
          Make sure your Express backend is running on <code>http://localhost:5000</code>.
        </p>
        <button className="btn btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="state-box">
        <div className="state-icon">🔎</div>
        <h3>No products found</h3>
        <p>
          {searchQuery
            ? `No results matched "${searchQuery}". Try a different keyword.`
            : 'There are no products available right now.'}
        </p>
        {searchQuery && (
          <button className="btn btn-secondary" onClick={onClearSearch}>
            Show All Products
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onViewDetails={onViewDetails}
          onAddToCart={onAddToCart}
          isAdding={addingId === product.id}
        />
      ))}
    </div>
  );
}
