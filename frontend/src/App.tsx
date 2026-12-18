import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductPage } from './pages/ProductPage';
import { AuthPage } from './pages/AuthPage';
import { AccountPage, CartPage, CheckoutPage } from './pages/AccountPages';
import { AdminPage } from './pages/AdminPage';
import { InfoPage, OrderDetailPage, PasswordPage, WishlistPage } from './pages/ExtraPages';
import './styles/app.css';

export default function App() {
  return <Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/products" element={<ProductsPage/>}/><Route path="/category/:slug" element={<ProductsPage/>}/><Route path="/product/:slug" element={<ProductPage/>}/>
    <Route path="/cart" element={<CartPage/>}/><Route path="/checkout" element={<CheckoutPage/>}/><Route path="/wishlist" element={<WishlistPage/>}/>
    <Route path="/login" element={<AuthPage/>}/><Route path="/signup" element={<AuthPage signup/>}/><Route path="/forgot-password" element={<PasswordPage/>}/><Route path="/reset-password/:token" element={<PasswordPage reset/>}/>
    <Route path="/account" element={<AccountPage/>}/><Route path="/account/orders" element={<AccountPage/>}/><Route path="/account/orders/:id" element={<OrderDetailPage/>}/><Route path="/account/addresses" element={<AccountPage/>}/><Route path="/account/settings" element={<AccountPage/>}/>
    <Route path="/admin" element={<AdminPage/>}/><Route path="/admin/*" element={<AdminPage/>}/>
    <Route path="/contact" element={<InfoPage title="Get in touch"/>}/><Route path="/about" element={<InfoPage title="Our little story"/>}/><Route path="/privacy-policy" element={<InfoPage title="Privacy policy"/>}/><Route path="/terms-and-conditions" element={<InfoPage title="Terms and conditions"/>}/><Route path="/shipping-policy" element={<InfoPage title="Shipping & returns"/>}/><Route path="/return-policy" element={<InfoPage title="Returns"/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes>;
}
