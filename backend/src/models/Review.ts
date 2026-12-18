import { Schema, model } from 'mongoose';
const schema = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User', required: true }, product: { type: Schema.Types.ObjectId, ref: 'Product', required: true }, rating: { type: Number, min: 1, max: 5, required: true }, comment: { type: String, trim: true, maxlength: 2000, required: true }, status: { type: String, enum: ['pending', 'approved', 'hidden'], default: 'pending' } }, { timestamps: true });
schema.index({ user: 1, product: 1 }, { unique: true }); schema.index({ product: 1, status: 1, createdAt: -1 });
export const Review = model('Review', schema);
