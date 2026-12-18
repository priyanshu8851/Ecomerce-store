import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createHash, randomBytes } from 'node:crypto';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { User } from '../models/User.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const signupSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254), phone: z.string().trim().max(30).optional().default(''), password: z.string().min(8).max(72).regex(/[A-Za-z]/, 'Password must include a letter.').regex(/[0-9]/, 'Password must include a number.'), confirmPassword: z.string() }).refine(data => data.password === data.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' });
const publicUser = (user: { _id: unknown; name: string; email: string; phone?: string; role: string; mustChangePassword?: boolean }) => ({ id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, mustChangePassword: user.mustChangePassword });
function setSession(res: import('express').Response, user: { _id: unknown }) {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];
  const token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET!, { expiresIn });
  res.cookie('customcart_token', token, { httpOnly: true, signed: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000, path: '/' });
}

export const signup = asyncHandler(async (req, res) => {
  const input = signupSchema.safeParse(req.body);
  if (!input.success) { res.status(422).json({ success: false, message: input.error.issues[0]?.message, errors: input.error.flatten().fieldErrors }); return; }
  const { name, email, phone, password } = input.data;
  if (await User.exists({ email: email.toLowerCase() })) { res.status(409).json({ success: false, message: 'An account with that email already exists.' }); return; }
  const user = await User.create({ name, email, phone, passwordHash: await bcrypt.hash(password, 12), role: 'customer' });
  setSession(res, user);
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
});

export const login = asyncHandler(async (req, res) => {
  const input = z.object({ email: z.string().email(), password: z.string().min(1) }).safeParse(req.body);
  if (!input.success) { res.status(422).json({ success: false, message: 'Enter a valid email and password.' }); return; }
  const user = await User.findOne({ email: input.data.email.toLowerCase() }).select('+passwordHash');
  if (!user || user.status !== 'active' || !(await bcrypt.compare(input.data.password, user.passwordHash))) { res.status(401).json({ success: false, message: 'Email or password is incorrect.' }); return; }
  setSession(res, user);
  res.json({ success: true, data: { user: publicUser(user) } });
});

export const logout = asyncHandler(async (_req, res) => { res.clearCookie('customcart_token', { httpOnly: true, signed: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' }); res.json({ success: true, message: 'Signed out.' }); });
export const me = asyncHandler(async (_req, res) => { const user = res.locals.user as Parameters<typeof publicUser>[0]; res.json({ success: true, data: { user: publicUser(user) } }); });
export const changePassword = asyncHandler(async (req, res) => {
  const parsed = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8).max(72).regex(/[A-Za-z]/).regex(/[0-9]/) }).safeParse(req.body);
  if (!parsed.success) { res.status(422).json({ success: false, message: parsed.error.issues[0]?.message ?? 'Invalid password.' }); return; }
  const user = await User.findById((res.locals.user as { _id: string })._id).select('+passwordHash');
  if (!user || !(await bcrypt.compare(parsed.data.currentPassword, user.passwordHash))) { res.status(400).json({ success: false, message: 'Current password is incorrect.' }); return; }
  user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12); user.mustChangePassword = false; await user.save();
  res.json({ success: true, message: 'Password updated.' });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const parsed = z.object({ email: z.string().email() }).safeParse(req.body);
  if (!parsed.success) { res.status(422).json({ success: false, message: 'Enter a valid email address.' }); return; }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) { res.status(503).json({ success: false, message: 'Password reset email is not configured. Contact the store administrator.' }); return; }
  const user = await User.findOne({ email: parsed.data.email.toLowerCase(), status: 'active' });
  if (user) {
    const token = randomBytes(32).toString('hex');
    user.passwordResetHash = createHash('sha256').update(token).digest('hex'); user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); await user.save();
    const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: Number(process.env.SMTP_PORT) === 465, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } });
    const link = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password/${token}`;
    await transport.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to: user.email, subject: 'Reset your CustomCart password', text: `Use this secure link within one hour to reset your password: ${link}\nIf you did not request this, you can ignore this email.` });
  }
  res.json({ success: true, message: 'If an account exists for this email, a reset link has been sent.' });
});
export const resetPassword = asyncHandler(async (req, res) => {
  const input = z.object({ password: z.string().min(8).max(72).regex(/[A-Za-z]/).regex(/[0-9]/), confirmPassword: z.string() }).refine(data => data.password === data.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match.' }).safeParse(req.body);
  if (!input.success) { res.status(422).json({ success: false, message: input.error.issues[0]?.message ?? 'Invalid password.' }); return; }
  const hash = createHash('sha256').update(req.params.token).digest('hex'); const user = await User.findOne({ passwordResetHash: hash, passwordResetExpires: { $gt: new Date() } }).select('+passwordHash +passwordResetHash +passwordResetExpires');
  if (!user) { res.status(400).json({ success: false, message: 'This reset link is invalid or expired.' }); return; }
  user.passwordHash = await bcrypt.hash(input.data.password, 12); user.passwordResetHash = undefined; user.passwordResetExpires = undefined; user.mustChangePassword = false; await user.save(); res.json({ success: true, message: 'Password reset. You can now sign in.' });
});
