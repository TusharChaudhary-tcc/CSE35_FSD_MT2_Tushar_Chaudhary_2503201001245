import { useEffect } from 'react';
import CartItem from './CartItem.jsx';
import CartSummary from './CartSummary.jsx';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  busy,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside className="cart-drawer">
        <div className="drawer-header">
          <div>
            <h2>Your Cart</h2>
            <p className="drawer-subtitle">
              {items.length} {items.length === 1 ? 'product' : 'products'} •{' '}
              {summary?.totalItems || 0} total qty
            </p>
          </div>
          <button className="modal-close static" onClick={onClose} aria-label="Close cart">
            ×
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Browse our products and add your favorite items to get started.</p>
              <button className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  busy={busy}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary
              summary={summary}
              busy={busy}
              onClearCart={onClearCart}
              onCheckout={onCheckout}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
