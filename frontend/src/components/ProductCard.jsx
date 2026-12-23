export default function ProductCard({ product, onViewDetails, onAddToCart, isAdding }) {
  const originalPrice =
    product.discountPercentage > 0
      ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
      : null;

  return (
    <article className="product-card">
      <div className="product-image-wrap" onClick={() => onViewDetails(product.id)}>
        {product.discountPercentage > 0 && (
          <span className="discount-badge">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        {product.stock > 0 && product.stock <= 10 && (
          <span className="low-stock-badge">Only {product.stock} left</span>
        )}
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" title="Customer rating">
            ★ {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3
          className="product-title"
          title={product.title}
          onClick={() => onViewDetails(product.id)}
        >
          {product.title}
        </h3>

        <p className="product-description">{product.description}</p>

        <div className="product-price-row">
          <span className="product-price">${Number(product.price).toFixed(2)}</span>
          {originalPrice && <span className="product-original">${originalPrice}</span>}
        </div>

        <div className="product-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onViewDetails(product.id)}
          >
            Details
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAddToCart(product.id)}
            disabled={isAdding || product.stock === 0}
          >
            {product.stock === 0
              ? 'Out of Stock'
              : isAdding
              ? 'Adding...'
              : '+ Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
