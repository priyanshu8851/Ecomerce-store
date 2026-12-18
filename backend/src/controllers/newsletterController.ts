import { z } from 'zod';
import { NewsletterSubscriber } from '../models/NewsletterSubscriber.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
export const subscribe = asyncHandler(async (req, res) => { const input = z.object({ email: z.string().email().max(254) }).safeParse(req.body); if (!input.success) { res.status(422).json({ success: false, message: 'Enter a valid email address.' }); return; } await NewsletterSubscriber.findOneAndUpdate({ email: input.data.email.toLowerCase() }, { $set: { status: 'subscribed', subscribedAt: new Date() } }, { upsert: true, returnDocument: "after" }); res.status(201).json({ success: true, message: 'You’re on the list.' }); });
