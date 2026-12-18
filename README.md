# CustomCart

CustomCart is a separate React/Vite storefront and Express API backed by MongoDB. Frontend components keep their CSS alongside the component. The backend uses an MVC layout: `models/`, `controllers/`, `routes/`, `middleware/`, and `config/`.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+), npm, and MongoDB listening at `mongodb://127.0.0.1:27017`.

1. Install dependencies from the project root:

   ```sh
   npm install
   npm install --prefix frontend
   npm install --prefix backend
   ```

2. Copy `backend/.env.example` to `backend/.env` if it does not already exist. Replace `JWT_SECRET` with a random secret of at least 32 characters. `.env` is ignored by Git. The local development environment uses the requested temporary admin account; seeding never changes an existing account’s password.
3. Start MongoDB locally.
4. Create initial categories, sample catalog data, and the initial administrator:

   ```sh
   npm run seed --prefix backend
   ```

   The seed is repeat-safe. It creates 10 categories and 50 sample products with INR prices, and leaves existing product edits untouched. Reviews are not fabricated. The admin must change the initial password before using admin routes.
5. Start both applications:

   ```sh
   npm run dev
   ```

   Storefront: `http://127.0.0.1:5173` (Vite selects the next available port if 5173 is busy) · API: `http://127.0.0.1:4000/api/v1` · health: `http://127.0.0.1:4000/health`.

The backend waits for MongoDB and exits with a connection error if it is unavailable. The product listing, accounts, cart, orders, and settings use MongoDB; there is no in-memory product fallback.

## Optional integrations

- Stripe Checkout is disabled by default. Set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, enable Stripe in Website Settings, and configure a webhook to `POST /api/v1/payments/webhook` for `checkout.session.completed` and `checkout.session.expired` events. Payments are only marked paid by a verified webhook.
- Password-reset email requires `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and optionally `SMTP_FROM`.
- Product artwork uploads are stored locally under `backend/uploads/`, limited to PNG/JPG/WebP and 5 MB. The upload directory is ignored by Git.

## Commands

```sh
npm run dev       # run Vite and Express together
npm run build     # build both apps
npm start         # start the compiled backend
npm run seed --prefix backend
npm run smoke --prefix backend # integration checks; dev server and MongoDB must be running
```

The frontend reads `VITE_API_URL` from `frontend/.env` (defaults to `/api/v1`, proxied by Vite). Backend settings are documented in `backend/.env.example`.

## Implemented flows

- Responsive storefront with database-backed categories and products, search, category filtering, pagination and sorting.
- Product detail, variants, colors, text personalization, validated image upload, wishlist, and reviews with administrator moderation.
- Signup/login, HTTP-only signed session cookies, password hashing, password reset via SMTP, profile/password updates, and role-gated admin pages.
- Guest and signed-in carts, stock checks, server-side price/tax/shipping calculation, COD checkout, persistent order history, order status updates, stock reservation and restoration on cancellation.
- Hosted Stripe Checkout session support and signature-verified payment webhooks.
- Admin product/category CRUD, customers, orders, inventory changes, reviews and store identity/contact/shipping/tax settings.
- Admin coupon management with percentage/fixed discounts, minimum order values, status/usage controls, and customer cart coupon redemption.
- Idempotent sample seeder for 50 products across the requested 10 categories.

Some items in the full project brief still need a later implementation pass: address book and billing/shipping split, returns/refunds, product-level tax categories, full content/banner management, review purchase verification defaults, product image gallery administration, broader analytics, and deployment/API reference docs. See `DEVELOPMENT_PROGRESS.md` for known limitations and current verification.
