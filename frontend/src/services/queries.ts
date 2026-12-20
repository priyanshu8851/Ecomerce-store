import { api } from './api';

export async function fetchCart() {
  return (await api.get('/cart')).data.data;
}
import type { Category, Product, User } from '../types';

export const fetchProducts = async (params: Record<string, string | number> = {}) => (await api.get('/products', { params })).data.data as { products: Product[]; page: number; pages: number; total: number };
export const fetchProduct = async (slug: string) => (await api.get(`/products/${slug}`)).data.data.product as Product;
export const fetchCategories = async () => (await api.get('/categories')).data.data.categories as Category[];
export const fetchSettings = async () => (await api.get('/settings')).data.data.settings as Record<string, unknown>;
export const fetchMe = async () => (await api.get('/auth/me')).data.data.user as User;
