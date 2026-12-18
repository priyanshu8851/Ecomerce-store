import { Schema, model } from 'mongoose';

const itemSchema = new Schema({ product: { type: Schema.Types.ObjectId, ref: 'Product', required: true }, quantity: { type: Number, min: 1, max: 50, required: true }, variant: { type: String, default: '' }, customization: { type: Schema.Types.Mixed, default: {} } }, { _id: true });
const cartSchema = new Schema({ user: { type: Schema.Types.ObjectId, ref: 'User', unique: true, sparse: true }, sessionId: { type: String, unique: true, sparse: true }, items: { type: [itemSchema], default: [] }, couponCode: { type: String, default: '' }, checkoutLock: { type: Boolean, default: false } }, { timestamps: true });
export const Cart = model('Cart', cartSchema);
