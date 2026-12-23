// All requests go ONLY to the Express backend — never directly to dummyjson.com
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

// Product APIs
export function getProducts() {
  return request('/products');
}

export function getProductById(id) {
  return request(`/products/${id}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

// Cart APIs
export function getCart() {
  return request('/cart');
}

export function getCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(id, quantity) {
  return request(`/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItem(id) {
  return request(`/cart/${id}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}
