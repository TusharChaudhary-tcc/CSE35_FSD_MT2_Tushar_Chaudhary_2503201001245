# Veloura. — Responsive Shopping Cart Application (Process Explanation)

**Made by Tushar Chaudhary**  
Full-Stack Development (FSD) Mid-Term Practical

---

## 1. Architecture Overview

The React frontend **never** calls `https://dummyjson.com/products` directly. Every request goes through the Express backend:

```text
React Frontend (http://localhost:5173)
            │
            ▼  (fetch via src/api.js)
Express Backend (http://localhost:5000)
            │
            ├── Product routes  ──►  https://dummyjson.com/products
            └── Cart routes     ──►  In-memory cart store (server.js)
```

Why this architecture is used:
- **Security & control:** The backend validates product IDs, quantities, and fetches authoritative prices/stock from DummyJSON.
- **Single API source:** Frontend components stay clean and only talk to `http://localhost:5000`.
- **CORS handling:** Enabled on the Express server so the Vite frontend can communicate seamlessly.

---

## 2. Project Folder Structure

```text
FSD mid term 2 practical/
├── PROCESS_EXPLANATION.md
├── screenshots/                     # Place your project photos/screenshots here
│   └── README.md
├── backend/
│   ├── package.json
│   └── server.js                    # Express server + all 9 API routes
└── frontend/
    ├── package.json
    ├── index.html                   # Fonts & page title (Veloura.)
    ├── vite.config.js               # Vite dev server (port 5173)
    └── src/
        ├── main.jsx                 # React entry point
        ├── App.jsx                  # Main state, theme toggle & layout
        ├── api.js                   # Centralized Express API helper functions
        ├── index.css                # Light/Dark theme tokens & responsive CSS
        └── components/
            ├── Navbar.jsx           # Logo, search slot, theme toggle, cart button
            ├── SearchBar.jsx        # Product search form
            ├── ProductList.jsx      # Responsive grid, skeleton & empty/error states
            ├── ProductCard.jsx      # Card with discount, low-stock badge & actions
            ├── ProductDetailModal.jsx # Modal loaded from GET /products/:id
            ├── CartDrawer.jsx       # Slide-over shopping cart drawer
            ├── CartItem.jsx         # Cart item row with + / - and remove button
            └── CartSummary.jsx      # Totals, tax, discount & free shipping bar
```

---

## 3. Backend APIs (Express)

| Method | Endpoint | Description | Request Body / Query |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Get all products (proxied from DummyJSON) | — |
| `GET` | `/products/search` | Search products by keyword | `?q=phone` |
| `GET` | `/products/:id` | Get single product by ID | Route param `:id` |
| `POST` | `/cart` | Add an item to the cart | `{ "productId": 1, "quantity": 2 }` |
| `GET` | `/cart` | Show all items currently in the cart | — |
| `PUT` | `/cart/:id` | Update quantity of a cart item (0 removes it) | `{ "quantity": 3 }` |
| `DELETE` | `/cart/:id` | Delete a specific item from the cart | Route param `:id` |
| `DELETE` | `/cart/` | Delete / clear the entire cart | — |
| `GET` | `/cart/summary` | Get calculated cart summary | — |

> **Routing Note:** `GET /products/search` is declared **before** `GET /products/:id` in `backend/server.js`. If `/:id` came first, Express would treat `"search"` as a product ID and fail.

### Example `GET /cart/summary` Response
```json
{
  "uniqueItems": 1,
  "totalItems": 3,
  "subtotal": 29.97,
  "discount": 3.14,
  "discountedSubtotal": 26.83,
  "shipping": 9.99,
  "tax": 2.15,
  "grandTotal": 38.97
}
```

---

## 4. Step-by-Step Build Process

### Step 1 — Create the Backend (`backend/`)
1. Initialize the Node project and install dependencies:
   ```powershell
   mkdir backend
   cd backend
   npm init -y
   npm install express cors
   ```
2. Create `server.js`:
   - Configure `cors()` and `express.json()` middleware.
   - Create a helper `fetchFromDummyJson(url)` using Node's built-in `fetch`.
   - Maintain an in-memory `let cart = []` array for cart operations.
   - Implement the 3 product routes (`/products`, `/products/search`, `/products/:id`).
   - Implement the 6 cart routes (`/cart/summary`, `/cart`, `POST /cart`, `PUT /cart/:id`, `DELETE /cart/:id`, `DELETE /cart`).
   - Start the server on port `5000`.

### Step 2 — Create the React Frontend (`frontend/`)
1. Scaffold a Vite + React project:
   ```powershell
   npm create vite@latest frontend -- --template react
   cd frontend
   npm install
   ```
2. Create `src/api.js` with one helper function per Express endpoint:
   - `getProducts()`, `getProductById(id)`, `searchProducts(query)`
   - `getCart()`, `getCartSummary()`, `addToCart(productId, quantity)`
   - `updateCartItem(id, quantity)`, `deleteCartItem(id)`, `clearCart()`

### Step 3 — Build Modular React Components (`src/components/`)
- **`Navbar.jsx`:** Sticky header with the custom Veloura SVG mark, search slot, **Dark/Light theme toggle**, and Cart button showing the live item badge.
- **`SearchBar.jsx`:** Controlled input that queries `GET /products/search?q=...` via Express and includes a clear button.
- **`ProductList.jsx` & `ProductCard.jsx`:** Responsive CSS Grid showing loading skeletons, discount badges, low-stock alerts, star ratings, prices, and **Details / Add to Cart** buttons.
- **`ProductDetailModal.jsx`:** Fetches fresh details from `GET /products/:id`, supports `Escape` to close, and lets the user pick quantity before adding to cart.
- **`CartDrawer.jsx`, `CartItem.jsx` & `CartSummary.jsx`:** Slide-over drawer with quantity `+`/`−` controls, item removal, clear cart button, **free-shipping progress bar** (free over $100), and full order summary from `GET /cart/summary`.

### Step 4 — Theme System & Responsive Design (`src/index.css`)
- Implemented **Light** and **Dark** themes using CSS custom properties under `[data-theme="light"]` and `[data-theme="dark"]`.
- `App.jsx` detects the user's system theme and persists manual changes in `localStorage` under `veloura-theme`.
- Responsive breakpoints at `860px` (tablet) and `640px` (mobile) ensure clean layouts on all screen sizes.

---

## 5. How to Run the Project

Open **two terminals**:

**Terminal 1 — Backend Server (`http://localhost:5000`)**
```powershell
cd "d:\Second Year Clg Data\FSD mid term 2 practical\backend"
npm start
```

**Terminal 2 — Frontend App (`http://localhost:5173`)**
```powershell
cd "d:\Second Year Clg Data\FSD mid term 2 practical\frontend"
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## 6. Project Screenshots

### Home Page & Hero Banner (Dark Theme)
![Home Page - Dark Theme](./screenshots/home-dark.jpg)

### Product Grid & Toast Notification (Dark Theme)
![Product Grid - Dark Theme](./screenshots/products-dark.jpg)

### Shopping Cart Drawer & Order Summary
![Shopping Cart Drawer](./screenshots/cart-drawer-dark.jpg)

### Footer & Credit (Dark Theme)
![Footer - Dark Theme](./screenshots/footer-dark.jpg)

### Home Page & Hero Banner (Light Theme — Tablet View)
![Home Page - Light Theme](./screenshots/home-light.jpg)

### Search Results — `"phone"` (23 Results)
![Search Results for phone](./screenshots/search-results-dark.jpg)

### Product Detail Modal (`GET /products/:id`)
![Product Detail Modal](./screenshots/product-modal-dark.jpg)

### Empty Search State — `"perfume"` (0 Results)
![Empty Search State](./screenshots/search-empty-dark.jpg)

### Mobile Responsive View (Light Theme)
![Mobile View - Light Theme](./screenshots/mobile-light.jpg)

---

## 7. Quick Viva Questions & Answers

- **Q: Does React fetch directly from DummyJSON?**  
  **A:** No. React only calls the Express backend at `http://localhost:5000`, which proxies product requests to `https://dummyjson.com/products`.
- **Q: Why is `/products/search` placed before `/products/:id`?**  
  **A:** Express matches routes top-to-bottom. Placing `/products/search` first prevents Express from interpreting `"search"` as a dynamic `:id`.
- **Q: Where is the cart stored?**  
  **A:** In an in-memory JavaScript array on the Express server (`let cart = []`). It persists across page refreshes while the server runs and resets if the server restarts.
- **Q: How does the Dark/Light theme persist after reload?**  
  **A:** The selected theme is saved in `localStorage` (`veloura-theme`) and applied to `<html data-theme="...">` on mount.
