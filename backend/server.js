const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMY_JSON_BASE = 'https://dummyjson.com/products';

// Middleware
app.use(cors());
app.use(express.json());

// In-memory shopping cart store
// Each item: { id, title, price, discountPercentage, thumbnail, category, brand, stock, quantity }
let cart = [];

// Helper to fetch JSON from DummyJSON safely
async function fetchFromDummyJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`DummyJSON responded with status ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Shopping Cart Express API is running',
    endpoints: [
      'GET    /products',
      'GET    /products/search?q=phone',
      'GET    /products/:id',
      'POST   /cart',
      'GET    /cart',
      'PUT    /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/',
      'GET    /cart/summary',
    ],
  });
});

// ------------------------------------------------------------
// PRODUCT ROUTES (Proxied from https://dummyjson.com/products)
// ------------------------------------------------------------

// 1. GET /products - Get all products
app.get('/products', async (req, res) => {
  try {
    const data = await fetchFromDummyJson(`${DUMMY_JSON_BASE}?limit=30`);
    res.json(data);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(err.status || 500).json({ error: 'Failed to fetch products' });
  }
});

// 2. GET /products/search?q=phone - Search products
// IMPORTANT: Must be declared BEFORE /products/:id
app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      const data = await fetchFromDummyJson(`${DUMMY_JSON_BASE}?limit=30`);
      return res.json(data);
    }
    const data = await fetchFromDummyJson(
      `${DUMMY_JSON_BASE}/search?q=${encodeURIComponent(query)}`
    );
    res.json(data);
  } catch (err) {
    console.error('Error searching products:', err.message);
    res.status(err.status || 500).json({ error: 'Failed to search products' });
  }
});

// 3. GET /products/:id - Get product by ID
app.get('/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    const product = await fetchFromDummyJson(`${DUMMY_JSON_BASE}/${numericId}`);
    res.json(product);
  } catch (err) {
    console.error('Error fetching product by id:', err.message);
    const status = err.status === 404 ? 404 : err.status || 500;
    res.status(status).json({
      error: status === 404 ? 'Product not found' : 'Failed to fetch product',
    });
  }
});

// ------------------------------------------------------------
// CART ROUTES (In-memory store managed by Express)
// ------------------------------------------------------------

// 4. GET /cart/summary - Get cart summary
// Declared before any /cart/:id routes for clarity
app.get('/cart/summary', (req, res) => {
  const uniqueItems = cart.length;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = cart.reduce((sum, item) => {
    const itemDiscount = ((item.discountPercentage || 0) / 100) * item.price * item.quantity;
    return sum + itemDiscount;
  }, 0);
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = discountedSubtotal === 0 || discountedSubtotal >= 100 ? 0 : 9.99;
  const tax = discountedSubtotal * 0.08;
  const grandTotal = discountedSubtotal + shipping + tax;

  res.json({
    uniqueItems,
    totalItems,
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    tax: Number(tax.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
  });
});

// 5. GET /cart - Show all items in cart
app.get('/cart', (req, res) => {
  res.json({
    items: cart,
    totalItems: cart.reduce((sum, item) => sum + item.quantity, 0),
  });
});

// 6. POST /cart - Add item to cart
// Body: { productId: number, quantity?: number }
app.post('/cart', async (req, res) => {
  try {
    const productId = Number(req.body.productId ?? req.body.id);
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Valid productId is required' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer' });
    }

    const existingItem = cart.find((item) => item.id === productId);
    if (existingItem) {
      const nextQty = existingItem.quantity + quantity;
      if (existingItem.stock && nextQty > existingItem.stock) {
        existingItem.quantity = existingItem.stock;
      } else {
        existingItem.quantity = nextQty;
      }
      return res.status(200).json({
        message: 'Cart item quantity updated',
        item: existingItem,
        items: cart,
      });
    }

    // Fetch authoritative product details from DummyJSON
    const product = await fetchFromDummyJson(`${DUMMY_JSON_BASE}/${productId}`);
    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      category: product.category,
      brand: product.brand || 'Generic',
      stock: product.stock ?? 99,
      quantity: product.stock ? Math.min(quantity, product.stock) : quantity,
    };

    cart.push(newItem);
    res.status(201).json({
      message: 'Item added to cart',
      item: newItem,
      items: cart,
    });
  } catch (err) {
    console.error('Error adding to cart:', err.message);
    const status = err.status === 404 ? 404 : err.status || 500;
    res.status(status).json({
      error: status === 404 ? 'Product not found' : 'Failed to add item to cart',
    });
  }
});

// 7. PUT /cart/:id - Update item quantity
// Body: { quantity: number }
app.put('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID' });
  }
  if (!Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be an integer' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  // Remove item if quantity is 0 or less
  if (quantity <= 0) {
    const [removed] = cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart',
      removed,
      items: cart,
    });
  }

  const item = cart[index];
  item.quantity = item.stock ? Math.min(quantity, item.stock) : quantity;

  res.json({
    message: 'Cart item updated',
    item,
    items: cart,
  });
});

// 8. DELETE /cart/:id - Delete a specific item from cart
app.delete('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  const [removed] = cart.splice(index, 1);
  res.json({
    message: 'Item deleted from cart',
    removed,
    items: cart,
  });
});

// 9. DELETE /cart/ (also matches /cart) - Delete entire cart
app.delete('/cart', (req, res) => {
  cart = [];
  res.json({
    message: 'Cart cleared successfully',
    items: cart,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
