import { Schema, model } from 'mongoose';
const schema = new Schema({ product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true }, changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }, previousQuantity: { type: Number, min: 0, required: true }, newQuantity: { type: Number, min: 0, required: true }, reason: { type: String, maxlength: 300, default: 'Stock adjustment' } }, { timestamps: true });
export const InventoryTransaction = model('InventoryTransaction', schema);
