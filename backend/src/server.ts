import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 4000);
const required = ['JWT_SECRET'];
const missing = required.filter((key) => !process.env[key] || process.env[key]!.length < 32 || process.env[key]?.includes('GENERATE_'));
if (missing.length) throw new Error(`Missing required backend environment values: ${missing.join(', ')}. Configure backend/.env.`);
await connectDatabase();
const app = createApp();
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
app.listen(port, host, () => console.info(`CustomCart API listening on http://${host}:${port}/api/v1`));
