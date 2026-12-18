import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

export const cartSession: RequestHandler = (req, res, next) => {
  let id = req.signedCookies?.customcart_cart as string | undefined;
  if (!id) { id = randomUUID(); res.cookie('customcart_cart', id, { httpOnly: true, signed: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 * 1000, path: '/' }); }
  res.locals.cartSession = id;
  next();
};
