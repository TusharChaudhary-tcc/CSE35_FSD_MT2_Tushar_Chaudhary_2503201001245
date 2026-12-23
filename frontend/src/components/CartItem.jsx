export default function CartItem({ item, busy, onUpdateQuantity, onRemove }) {
  return (
    <div className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <h4 className="cart-item-title">{item.title}</h4>
        <p className="cart-item-price">${Number(item.price).toFixed(2)} each</p>

        <div className="cart-item-controls">
          <div className="qty-control small">
            <button
              type="button"
              disabled={busy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span>{item.quantity}</span>
            <button
              type="button"
              disabled={busy || (item.stock && item.quantity >= item.stock)}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <span className="cart-item-total">
            ${(item.price * item.quantity).toFixed(2)}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="cart-remove-btn"
        disabled={busy}
        onClick={() => onRemove(item.id)}
        aria-label={`Remove ${item.title} from cart`}
        title="Remove item"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <path d="M10 11v6M14 11v6" />
          <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </svg>
      </button>
    </div>
  );
}
