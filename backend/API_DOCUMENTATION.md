# API reference

Base path: `/api/v1`. JSON responses use `{ success, data?, message? }`. The app uses signed HTTP-only cookies for browser sessions. Admin endpoints require the `super_admin` role and the administrator’s initial password to have been changed.

## Public

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | API and Mongo connection status |
| POST | `/auth/signup` | Create a customer account |
| POST | `/auth/login` | Start a session |
| POST | `/auth/logout` | Clear the session |
| POST | `/auth/forgot-password` | Send an expiring password reset link when SMTP is configured |
| POST | `/auth/reset-password/:token` | Consume a password reset token |
| GET | `/products` | Search/filter/sort/paginate published products |
| GET | `/products/:slug` | Published product detail |
| GET | `/categories` | Active categories |
| GET | `/settings` | Public store settings |
| GET | `/reviews/:productId` | Approved product reviews |
| POST | `/newsletter` | Subscribe an email address |
| GET/POST/PATCH/DELETE | `/cart` and `/cart/items/:itemId` | Guest/session cart operations |
| POST | `/payments/webhook` | Verify Stripe webhook signature and apply payment events |

## Signed-in customer

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/auth/me` | Current account |
| PATCH | `/auth/change-password` | Change current password |
| PATCH | `/profile` | Update name and phone |
| GET/PUT | `/wishlist` and `/wishlist/:productId` | Read and toggle wishlist items |
| POST | `/reviews/:productId` | Submit a review for moderation |
| POST | `/uploads/image` | Store validated customer artwork locally |
| POST | `/checkout` | Server-validated COD or Stripe Checkout order |
| GET | `/orders/my-orders` | Current customer order history |
| GET | `/orders/:id` | Own order details |

## Administrator

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/admin/dashboard` | Store totals, recent orders, low stock |
| GET/POST/PATCH/DELETE | `/admin/products` and `/admin/products/:id` | Product catalog management |
| POST/PATCH/DELETE | `/admin/categories` and `/admin/categories/:id` | Category management |
| GET/PATCH | `/admin/orders` and `/admin/orders/:id/status` | Order processing |
| GET/PATCH | `/admin/customers` and `/admin/customers/:id/status` | Customer search and account status |
| GET/PATCH | `/admin/inventory` and `/admin/inventory/:id` | Inventory levels and adjustment history |
| GET/PATCH | `/admin/reviews` and `/admin/reviews/:id/status` | Review moderation |
| PUT | `/admin/settings` | Store identity, contact, currency, shipping, tax and payment switches |
