# Development progress

## Implemented

- Separate React 18/TypeScript/Vite frontend and Express/TypeScript/Mongoose backend; root `npm run dev` starts both and backend waits for MongoDB.
- Reusable storefront components with per-component CSS and responsive styles.
- Public category/settings endpoints; paginated database-backed product search, category, price, rating, brand, stock, customization, and sort filters.
- Product/category admin create, update, and archive/deactivate APIs; administrator UI for products, categories, customers, orders, inventory, review moderation, and website settings.
- Customer registration/login/logout, bcrypt password hashing, JWT in a signed HTTP-only cookie, role checks, password change, hashed one-hour reset tokens, SMTP delivery when configured, profile management, and wishlist.
- Guest and account carts, cart merge after login, quantity/stock validation, color/text/artwork customization persistence, local PNG/JPG/WebP upload validation (5 MB), server-side customization pricing.
- COD orders, Stripe hosted Checkout session architecture, signed Stripe webhooks, order status history, server-side shipping and tax, stock reservation/rollback, cancellation restock, and order ownership checks.
- Percentage/fixed coupons with minimum spend, usage limits, date/status validation, cart apply/remove, server-side discount totals, admin management, and usage restoration on cancelled/expired payment orders.
- Newsletter subscription, moderated reviews, inventory adjustment history, dynamic store identity/contact/shipping/tax/payment settings.
- Idempotent seeder adds 10 categories and 50 INR sample products without overwriting existing products; admin is created only when absent and requires password change.
- Updated Mongoose and Zod to patched major releases after the npm advisory report; both backend and frontend audits now report zero vulnerabilities.
- `.env.example`, ignored local `.env`, setup documentation and API route reference.

## External setup required

- The local MongoDB service is running at `mongodb://127.0.0.1:27017/customcart`. `backend/.env` is generated locally, ignored by Git, and the 10 categories, 50 products, and requested administrator account have been seeded.
- Stripe requires test keys and a webhook secret. SMTP credentials are needed for password-reset email.

## Not implemented from the broader brief

- Separate billing address, saved address book, return/refund workflow, product tax categories, homepage banner/content editor, testimonial management, category image uploads, multiple product image administration, broader analytics, and deployment/container configuration.
- Full payment/email workflow verification against live Stripe/SMTP credentials; local MongoDB integration is covered by smoke checks.

## Verification

- `npm run build` passes for backend TypeScript and frontend Vite production bundle.
- `npm run smoke --prefix backend` passes 32 integration checks against local MongoDB, including guest cart merge, customization pricing, coupon application and totals, COD order totals, admin authorization and CRUD, temporary-admin password enforcement, review moderation, dynamic settings, and stock restoration. Temporary test records are removed afterward.
- Running the seed a second time added zero duplicate products.
- `npm audit --prefix backend` and `npm audit --prefix frontend` both report zero vulnerabilities.
- Browser verification confirmed the storefront, database-fed customizable catalog, product detail, guest add-to-bag, and cart/empty states.
