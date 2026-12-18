import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../../services/api';
import { money, type Product } from '../../../types';
import './ProductCard.css';

export function ProductCard({ product }: { product: Product }) {
  const queryClient = useQueryClient();
  const add = useMutation({ mutationFn: () => api.post('/cart/items', { productId: product._id, quantity: 1 }), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['cart'] }); toast.success('Added to your bag'); }, onError: (error: { response?: { data?: { message?: string } } }) => toast.error(error.response?.data?.message ?? 'Could not add this item.') });
  const image = product.images?.[0];
  const category = typeof product.category === 'object' ? product.category.name : '';
  return <article className="product-card"><Link className="product-image sage" to={`/product/${product.slug}`} aria-label={`View ${product.name}`}><img src={image?.url} alt={image?.alt || product.name} loading="lazy"/>{product.bestSeller && <span className="product-tag">BESTSELLER</span>}{product.customizable && <span className="product-tag product-custom-tag">MAKE IT YOURS</span>}<span className="product-open"><ArrowUpRight size={16}/></span></Link><div className="product-info"><div><Link to={`/product/${product.slug}`}><h3>{product.name}</h3></Link><p>{category || product.shortDescription}</p></div><div className="product-prices">{product.salePrice && <del>{money(product.basePrice, product.currency)}</del>}<span className="product-price">{money(product.salePrice ?? product.basePrice, product.currency)}</span></div></div><button className="quick-add" disabled={!product.stock || add.isPending} onClick={() => add.mutate()}><Plus size={14}/>{!product.stock ? 'SOLD OUT' : add.isPending ? 'ADDING…' : 'QUICK ADD'}</button></article>;
}
