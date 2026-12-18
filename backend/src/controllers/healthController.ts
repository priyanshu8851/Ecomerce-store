import type { Request, Response } from 'express';
import mongoose from 'mongoose';

export function getApiStatus(_req: Request, res: Response) {
  res.json({ success: true, data: { name: 'CustomCart API', status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' } });
}
