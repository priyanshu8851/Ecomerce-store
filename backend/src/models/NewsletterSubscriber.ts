import { Schema, model } from 'mongoose';
const schema = new Schema({ email: { type: String, required: true, lowercase: true, trim: true, unique: true }, status: { type: String, enum: ['subscribed', 'unsubscribed'], default: 'subscribed' }, subscribedAt: { type: Date, default: Date.now } }, { timestamps: true });
export const NewsletterSubscriber = model('NewsletterSubscriber', schema);
