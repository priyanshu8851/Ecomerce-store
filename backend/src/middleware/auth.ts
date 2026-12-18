import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { User } from '../models/User.js';
import { asyncHandler } from './asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const token = req.signedCookies?.customcart_token ?? req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) { res.status(401).json({ success: false, message: 'Please sign in to continue.' }); return; }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    const user = await User.findById(payload.sub).select('name email phone role status mustChangePassword');
    if (!user || user.status !== 'active') { res.status(401).json({ success: false, message: 'Your session is no longer valid.' }); return; }
    res.locals.user = user;
    next();
  } catch { res.status(401).json({ success: false, message: 'Your session has expired. Please sign in again.' }); }
});

export const optionalProtect: RequestHandler = (req, res, next) => {
  const token = req.signedCookies?.customcart_token ?? req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) { next(); return; }
  try { const payload = jwt.verify(token, process.env.JWT_SECRET!) as jwt.JwtPayload; void User.findById(payload.sub).select('name email phone role status mustChangePassword').then(user => { if (user?.status === 'active') res.locals.user = user; next(); }).catch(next); }
  catch { next(); }
};

export const adminOnly: RequestHandler = (req, res, next) => {
  const user = res.locals.user as { role?: string; mustChangePassword?: boolean } | undefined;
  if (user?.role !== 'super_admin') { res.status(403).json({ success: false, message: 'Administrator access required.' }); return; }
  if (user.mustChangePassword) { res.status(403).json({ success: false, message: 'Change your temporary password before using administrator tools.', code: 'PASSWORD_CHANGE_REQUIRED' }); return; }
  next();
};
