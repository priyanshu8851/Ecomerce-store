import { Schema, model } from 'mongoose';

const categorySchema = new Schema({ name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, lowercase: true }, description: String, image: String, parentCategory: { type: Schema.Types.ObjectId, ref: 'Category', default: null }, displayOrder: { type: Number, default: 0 }, status: { type: String, enum: ['active', 'inactive'], default: 'active' } }, { timestamps: true });
export const Category = model('Category', categorySchema);
