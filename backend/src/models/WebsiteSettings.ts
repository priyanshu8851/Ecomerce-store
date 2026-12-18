import { Schema, model } from 'mongoose';

const schema = new Schema({ key: { type: String, unique: true, required: true }, value: { type: Schema.Types.Mixed, default: {} } }, { timestamps: true });
export const WebsiteSettings = model('WebsiteSettings', schema);
