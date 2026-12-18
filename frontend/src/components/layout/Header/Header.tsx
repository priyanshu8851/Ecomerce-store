import { Menu, Search, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../../services/api';
import { fetchSettings } from '../../../services/queries';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import './Header.css';

export function Header({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(false);
  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings });
  const { data: cart } = useQuery({ queryKey: ['cart'], queryFn: async () => (await api.get('/cart')).data.data.cart, retry: false });
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: async () => (await api.get('/auth/me')).data.data.user, retry: false });
  useEffect(() => { if (!settings) return; const root = document.documentElement; if (typeof settings.primaryColor === 'string') root.style.setProperty('--ink', settings.primaryColor); if (typeof settings.secondaryColor === 'string') root.style.setProperty('--orange', settings.secondaryColor); if (typeof settings.brandName === 'string') document.title = `${settings.brandName} — Made personal`; if (typeof settings.faviconUrl === 'string' && settings.faviconUrl) { let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]'); if (!icon) { icon = document.createElement('link'); icon.rel = 'icon'; document.head.append(icon); } icon.href = settings.faviconUrl; } }, [settings]);
  const count = cart?.items?.reduce((sum: number, item: { quantity: number }) => sum + item.quantity, 0) ?? 0;
  const toggleMenu = () => { setOpen(!open); onMenu(); };
  return <><header className="site-header"><button className="mobile-menu-toggle" onClick={toggleMenu} aria-label="Open menu"><Menu size={21}/></button><Link className="brand" to="/">{settings?.logoUrl ? <img className="brand-logo" src={String(settings.logoUrl)} alt={String(settings.brandName ?? 'Store')}/> : <>{String(settings?.brandName ?? 'CustomCart')}<i>✳</i></>}</Link><nav className="main-nav"><Link to="/products">Shop all</Link><Link to="/products?sort=popular">The edit <span className="nav-new">NEW</span></Link><Link to="/products?customizable=true">Make it yours</Link><Link to="/about">Our little story</Link></nav><div className="header-actions"><Link aria-label="Search products" to="/products"><Search size={19}/></Link><Link className="bag-button" aria-label="Shopping bag" to="/cart"><ShoppingBag size={19}/><span>{count}</span></Link><Link className="header-account" to={user ? '/account' : '/login'}>{user?.name?.split(' ')[0] ?? 'Sign in'}</Link></div></header>{open && <nav className="mobile-menu"><button className="menu-close" onClick={toggleMenu} aria-label="Close menu"><X/></button><Link onClick={() => setOpen(false)} to="/products">Shop all</Link><Link onClick={() => setOpen(false)} to="/products?sort=popular">The edit</Link><Link onClick={() => setOpen(false)} to="/products?customizable=true">Make it yours</Link><Link onClick={() => setOpen(false)} to="/about">Our story</Link><Link onClick={() => setOpen(false)} to="/account">Your account</Link></nav>}</>;
}
