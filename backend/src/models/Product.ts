import { Schema, model } from 'mongoose';

const productSchema = new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, lowercase: true }, sku: { type: String, required: true, unique: true, uppercase: true },
  description: { type: String, default: '' }, shortDescription: { type: String, default: '' }, category: { type: Schema.Types.ObjectId, ref: 'Category', required: true }, brand: { type: String, default: '' }, images: [{ url: String, alt: String }],
  basePrice: { type: Number, required: true, min: 0 }, salePrice: { type: Number, min: 0 }, currency: { type: String, default: 'INR' }, variants: [{ name: String, sku: String, priceAdjustment: { type: Number, default: 0 }, stock: { type: Number, min: 0, default: 0 } }],
  sizes: [String], colors: [{ name: String, hex: String }], stock: { type: Number, min: 0, default: 0 }, customizable: { type: Boolean, default: false }, customizationOptions: { type: Schema.Types.Mixed, default: {} }, featured: { type: Boolean, default: false }, trending: { type: Boolean, default: false }, bestSeller: { type: Boolean, default: false }, rating: { type: Number, min: 0, max: 5, default: 0 }, reviewCount: { type: Number, min: 0, default: 0 }, status: { type: String, enum: ['draft', 'published', 'archived'], default: 'draft' },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', shortDescription: 'text' });
export const Product = model('Product', productSchema);
