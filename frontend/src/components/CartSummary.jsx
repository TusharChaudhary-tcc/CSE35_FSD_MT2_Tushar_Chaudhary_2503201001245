export default function CartSummary({ summary, busy, onClearCart, onCheckout }) {
  if (!summary) return null;

  return (
    <div className="cart-summary">
      <h4 className="summary-heading">Order Summary</h4>

      <div className="summary-row">
        <span>Items ({summary.totalItems})</span>
        <span>${summary.subtotal.toFixed(2)}</span>
      </div>

      <div className="summary-row discount">
        <span>Discount</span>
        <span>-${summary.discount.toFixed(2)}</span>
      </div>

      <div className="summary-row">
        <span>Shipping</span>
        <span>{summary.shipping === 0 ? 'FREE' : `$${summary.shipping.toFixed(2)}`}</span>
      </div>

      <div className="summary-row">
        <span>Tax (8%)</span>
        <span>${summary.tax.toFixed(2)}</span>
      </div>

      <div className="summary-divider" />

      <div className="summary-row total">
        <span>Grand Total</span>
        <span>${summary.grandTotal.toFixed(2)}</span>
      </div>

      {summary.subtotal > 0 && (
        <div className="shipping-progress-wrap">
          {summary.shipping > 0 ? (
            <>
              <p className="shipping-note">
                Add <strong>${(100 - summary.discountedSubtotal).toFixed(2)}</strong> more for <strong>free shipping</strong>!
              </p>
              <div className="shipping-bar">
                <div
                  className="shipping-bar-fill"
                  style={{
                    width: `${Math.min(100, (summary.discountedSubtotal / 100) * 100)}%`,
                  }}
                />
              </div>
            </>
          ) : (
            <p className="shipping-note unlocked">
              Free shipping unlocked!
            </p>
          )}
        </div>
      )}

      <div className="summary-actions">
        <button
          type="button"
          className="btn btn-primary full-width"
          disabled={busy || summary.totalItems === 0}
          onClick={onCheckout}
        >
          Proceed to Checkout
        </button>
        <button
          type="button"
          className="btn btn-danger-outline full-width"
          disabled={busy || summary.totalItems === 0}
          onClick={onClearCart}
        >
          Clear Cart
        </button>
      </div>
    </div>
  );
}
