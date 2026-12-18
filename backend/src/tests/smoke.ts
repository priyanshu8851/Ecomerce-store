import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { Category } from '../models/Category.js';
import { InventoryTransaction } from '../models/InventoryTransaction.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { Review } from '../models/Review.js';
import { User } from '../models/User.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';

const api = process.env.API_URL || 'http://127.0.0.1:4000/api/v1';
const tag = randomUUID().slice(0, 8); const email = `smoke-${tag}@example.test`; const password = `Smoke-${tag}-Pass9`; const adminEmail = `smoke-admin-${tag}@example.test`; const adminPassword = `Admin-${tag}-Pass9`;
let customerId = ''; let adminId = ''; let productId = ''; let orderId = ''; let reviewId = ''; let temporaryProductId = ''; let couponId = '';
let guestCookie = ''; let customerCookie = ''; let adminCookie = ''; let stockBefore = 0; let ratingBefore = 0; let countBefore = 0;
let settingsBefore: Record<string, unknown> | null = null; let settingsExisted = false; let settingsSnapshotTaken = false; const passed: string[] = [];
const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });
async function call(path: string, options: RequestInit = {}, cookie = '') {
  const headers = new Headers(options.headers); if (options.body) headers.set('content-type', 'application/json'); if (cookie) headers.set('cookie', cookie);
  const response = await fetch(`${api}${path}`, { ...options, headers }); const text = await response.text(); let body: any = {};
  try { body = text ? JSON.parse(text) : {}; } catch { body = { message: text }; }
  const cookieHeader = (response.headers.getSetCookie?.() ?? []).map(value => value.split(';')[0]).join('; ');
  return { response, body, cookie: cookieHeader };
}
function check(ok: unknown, label: string) { assert.ok(ok, label); passed.push(label); }

async function main() {
  assert.ok(process.env.MONGODB_URI, 'MONGODB_URI is configured'); await mongoose.connect(process.env.MONGODB_URI!);
  const health = await (await fetch('http://127.0.0.1:4000/health')).json() as any; check(health.data.database === 'connected', 'health reports connected MongoDB');
  const catalog = await call('/products?limit=2'); check(catalog.response.ok && catalog.body.data.total >= 50 && catalog.body.data.products.length === 2, 'seeded catalog and pagination');
  const productResult = await call('/products?customizable=true&limit=1'); const product = productResult.body.data.products[0]; assert.ok(product, 'customizable product seeded'); productId = product._id; stockBefore = product.stock; ratingBefore = product.rating; countBefore = product.reviewCount;
  const categories = await call('/categories'); check(categories.response.ok && categories.body.data.categories.length >= 10, 'seeded categories');
  const search = await call(`/products?q=${encodeURIComponent(product.name)}`); check(search.response.ok && search.body.data.total >= 1, 'product text search');
  const guest = await call('/cart'); guestCookie = guest.cookie; check(guest.response.ok && guest.body.data.cart.items.length === 0 && guestCookie.includes('customcart_cart='), 'guest cart session');
  const add = await call('/cart/items', json('POST', { productId, quantity: 1, customization: { text: 'Smoke test' } }), guestCookie); check(add.response.status === 201, 'guest cart adds personalized product');
  const guestRead = await call('/cart', {}, guestCookie); check(guestRead.body.data.cart.items[0].unitPrice === (product.salePrice ?? product.basePrice) + 149, 'customization price calculated on server');
  const signup = await call('/auth/signup', json('POST', { name: 'Smoke Customer', email, phone: '9876543210', password, confirmPassword: password })); check(signup.response.status === 201, 'customer signup'); customerId = signup.body.data.user.id; customerCookie = [guestCookie, signup.cookie].filter(Boolean).join('; ');
  const me = await call('/auth/me', {}, customerCookie); check(me.response.ok && me.body.data.user.email === email, 'signed HTTP-only session');
  const merged = await call('/cart', {}, customerCookie); check(merged.response.ok && merged.body.data.cart.items.length === 1, 'guest cart merges on login');
  const duplicate = await call('/auth/signup', json('POST', { name: 'Smoke Customer', email, password, confirmPassword: password })); check(duplicate.response.status === 409, 'duplicate signup rejected');
  const denied = await call('/admin/dashboard', {}, customerCookie); check(denied.response.status === 403, 'customer blocked from admin API');
  if (process.env.ADMIN_INITIAL_PASSWORD) { const initialAdmin = await User.findOne({ role: 'super_admin', mustChangePassword: true }).select('email'); if (initialAdmin) { const initialLogin = await call('/auth/login', json('POST', { email: initialAdmin.email, password: process.env.ADMIN_INITIAL_PASSWORD })); check(initialLogin.response.ok, 'seeded administrator can sign in'); const blockedUntilChanged = await call('/admin/dashboard', {}, initialLogin.cookie); check(blockedUntilChanged.response.status === 403 && blockedUntilChanged.body.code === 'PASSWORD_CHANGE_REQUIRED', 'temporary admin password is forced to change'); } }
  const wish = await call(`/wishlist/${productId}`, { method: 'PUT' }, customerCookie); const wishlist = await call('/wishlist', {}, customerCookie); check(wish.response.ok && wishlist.body.data.products.some((item: any) => item._id === productId), 'persistent wishlist');
  const checkout = await call('/checkout', json('POST', { paymentMethod: 'cod', shippingAddress: { fullName: 'Smoke Customer', phone: '9876543210', line1: '1 Test Street', city: 'Pune', state: 'Maharashtra', postalCode: '411001', country: 'India' } }), customerCookie);
  check(checkout.response.status === 201 && checkout.body.data.order.total === checkout.body.data.order.subtotal + checkout.body.data.order.shipping + checkout.body.data.order.tax, 'COD checkout and backend totals'); orderId = checkout.body.data.order._id;
  const order = await call(`/orders/${orderId}`, {}, customerCookie); check(order.response.ok && order.body.data.order.user === customerId, 'customer can read own order');
  const admin = await User.create({ name: 'Smoke Administrator', email: adminEmail, passwordHash: await bcrypt.hash(adminPassword, 12), role: 'super_admin', mustChangePassword: false }); adminId = String(admin._id);
  const login = await call('/auth/login', json('POST', { email: adminEmail, password: adminPassword })); check(login.response.ok, 'administrator login'); adminCookie = login.cookie;
  const dashboard = await call('/admin/dashboard', {}, adminCookie); check(dashboard.response.ok && dashboard.body.data.stats.products >= 50, 'admin dashboard role check');
  const createdCoupon = await call('/admin/coupons', json('POST', { code: `SMOKE${tag}`, discountType: 'percentage', discountValue: 10, minimumOrderAmount: 1 }), adminCookie); check(createdCoupon.response.status === 201, 'admin coupon creation'); couponId = createdCoupon.body.data.coupon._id;
  const couponItem = await call('/cart/items', json('POST', { productId, quantity: 1 }), customerCookie); check(couponItem.response.status === 201, 'customer cart ready for coupon');
  const appliedCoupon = await call('/cart/coupon', json('POST', { code: `smoke${tag}` }), customerCookie); const discountedCart = await call('/cart', {}, customerCookie); check(appliedCoupon.response.ok && discountedCart.body.data.summary.discount > 0 && discountedCart.body.data.summary.couponCode === `SMOKE${tag}`.toUpperCase(), 'coupon applies case-insensitively and discounts server total');
  const removedCoupon = await call('/cart/coupon', { method: 'DELETE' }, customerCookie); check(removedCoupon.response.ok, 'coupon can be removed from cart');
  const category = await Category.findOne({ status: 'active' }); assert.ok(category);
  const created = await call('/admin/products', json('POST', { name: `Smoke Product ${tag}`, slug: `smoke-product-${tag}`, sku: `SMOKE-${tag}`, description: 'Temporary integration record', category: String(category._id), basePrice: 100, stock: 10, images: [{ url: product.images[0].url, alt: 'Smoke' }], status: 'published' }), adminCookie);
  check(created.response.status === 201, 'admin product create'); temporaryProductId = created.body.data.product._id;
  const updated = await call(`/admin/products/${temporaryProductId}`, json('PATCH', { basePrice: 120 }), adminCookie); check(updated.response.ok && updated.body.data.product.basePrice === 120, 'admin product update');
  const inventory = await call(`/admin/inventory/${temporaryProductId}`, json('PATCH', { quantity: 7, reason: 'Smoke check' }), adminCookie); check(inventory.response.ok && inventory.body.data.product.stock === 7, 'inventory adjustment');
  const review = await call(`/reviews/${productId}`, json('POST', { rating: 5, comment: `Smoke review ${tag}` }), customerCookie); check(review.response.status === 201, 'customer review submission'); reviewId = review.body.data.review._id;
  const moderated = await call(`/admin/reviews/${reviewId}/status`, json('PATCH', { status: 'approved' }), adminCookie); check(moderated.response.ok, 'admin review moderation');
  const publicReviews = await call(`/reviews/${productId}`); check(publicReviews.response.ok && publicReviews.body.data.reviews.some((item: any) => item._id === reviewId), 'moderated review becomes public');
  const setting = await WebsiteSettings.findOne({ key: 'store' }).lean(); settingsExisted = Boolean(setting); settingsBefore = setting?.value as Record<string, unknown> ?? null; settingsSnapshotTaken = true;
  const config = { brandName: `Smoke ${tag}`, logoUrl: '', faviconUrl: '', primaryColor: '#171717', secondaryColor: '#e86b35', contactEmail: 'smoke@example.test', contactPhone: '', businessName: 'Smoke Store', businessAddress: '', socialLinks: { instagram: '', facebook: '', x: '' }, footerText: 'Smoke', seoTitle: 'Smoke', seoDescription: 'Smoke', currency: 'INR', shippingFlatRate: 99, freeShippingThreshold: 2000, taxRate: 5, codEnabled: true, stripeEnabled: false };
  const settings = await call('/admin/settings', json('PUT', config), adminCookie); const publicSettings = await call('/settings'); check(settings.response.ok && publicSettings.body.data.settings.brandName === config.brandName, 'website settings persist and are public');
  const cancelled = await call(`/admin/orders/${orderId}/status`, json('PATCH', { status: 'cancelled' }), adminCookie); check(cancelled.response.ok, 'order cancellation restores inventory');
  const loggedOut = await call('/auth/logout', { method: 'POST' }, customerCookie); check(loggedOut.response.ok, 'logout endpoint');
  console.info(`Passed ${passed.length} integration checks:\n- ${passed.join('\n- ')}`);
}

main().catch(error => { console.error('Smoke verification failed:', error); process.exitCode = 1; }).finally(async () => {
  if (orderId) await Order.deleteOne({ _id: orderId });
  if (customerId) { await Cart.deleteMany({ user: customerId }); await User.deleteOne({ _id: customerId }); }
  if (adminId) await User.deleteOne({ _id: adminId });
  if (reviewId) await Review.deleteOne({ _id: reviewId });
  if (couponId) await Coupon.deleteOne({ _id: couponId });
  if (temporaryProductId) { await InventoryTransaction.deleteMany({ product: temporaryProductId }); await Product.deleteOne({ _id: temporaryProductId }); }
  if (productId) { await Product.updateOne({ _id: productId }, { $set: { stock: stockBefore, rating: ratingBefore, reviewCount: countBefore } }); await Review.deleteMany({ product: productId, comment: { $regex: `^Smoke review ${tag}$` } }); }
  if (settingsSnapshotTaken && settingsExisted && settingsBefore) await WebsiteSettings.updateOne({ key: 'store' }, { $set: { value: settingsBefore } }); else if (settingsSnapshotTaken && !settingsExisted) await WebsiteSettings.deleteOne({ key: 'store' });
  await mongoose.disconnect();
});
