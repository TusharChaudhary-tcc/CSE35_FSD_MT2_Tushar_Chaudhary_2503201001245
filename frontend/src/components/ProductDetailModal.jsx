import { useState, useEffect } from 'react';

export default function ProductDetailModal({
  product,
  loading,
  error,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product?.id]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={handleBackdropClick} role="dialog" aria-modal="true">
      <div className="modal-card">
        <button className="modal-close" onClick={onClose} aria-label="Close product details">
          ×
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details from Express API...</p>
          </div>
        )}

        {error && !loading && (
          <div className="modal-state">
            <p className="error-text">{error}</p>
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {product && !loading && !error && (
          <div className="modal-content">
            <div className="modal-image-wrap">
              <img
                src={product.images?.[0] || product.thumbnail}
                alt={product.title}
                className="modal-image"
              />
            </div>

            <div className="modal-info">
              <div className="product-meta">
                <span className="product-category">{product.category}</span>
                {product.brand && <span className="product-brand">{product.brand}</span>}
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-rating-stock">
                <span className="product-rating">
                  ★ {Number(product.rating || 0).toFixed(1)}
                </span>
                <span className={`stock-pill ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <p className="modal-description">{product.description}</p>

              <div className="modal-price-row">
                <span className="modal-price">${Number(product.price).toFixed(2)}</span>
                {product.discountPercentage > 0 && (
                  <span className="discount-badge inline">
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>

              <div className="modal-actions">
                <div className="qty-control">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 99, q + 1))
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary modal-add-btn"
                  disabled={product.stock === 0}
                  onClick={() => {
                    onAddToCart(product.id, quantity);
                    onClose();
                  }}
                >
                  Add {quantity} to Cart — ${(product.price * quantity).toFixed(2)}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
