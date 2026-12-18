import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Category } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';

const categoryNames = ['Electronics', 'Fashion', 'Men', 'Women', 'Home and Living', 'Accessories', 'Beauty', 'Sports', 'Footwear', 'Gadgets'];
const nouns: Record<string, string[]> = {
  Electronics: ['Wireless Headphones', 'Studio Speaker', 'Smart Desk Lamp', 'Portable Monitor', 'Mechanical Keyboard'],
  Fashion: ['Everyday Cotton Tee', 'Relaxed Linen Shirt', 'Utility Overshirt', 'Classic Denim Jacket', 'Weekend Hoodie'],
  Men: ['Oxford Button-Down', 'Straight-Leg Chinos', 'Merino Crew Sweater', 'Everyday Polo', 'Canvas Field Jacket'],
  Women: ['Wrap Midi Dress', 'Soft Knit Cardigan', 'Wide-Leg Trousers', 'Ribbed Tank', 'Linen Co-ord Set'],
  'Home and Living': ['Ceramic Table Lamp', 'Handwoven Cushion', 'Stoneware Mug Set', 'Linen Throw Blanket', 'Oak Serving Tray'],
  Accessories: ['Leather Card Holder', 'Canvas Everyday Tote', 'Minimal Pendant Necklace', 'Classic Analog Watch', 'Woven Weekend Belt'],
  Beauty: ['Daily Hydration Serum', 'Botanical Face Wash', 'Nourishing Hand Cream', 'Mineral Sunscreen SPF 50', 'Calm Night Oil'],
  Sports: ['Training Yoga Mat', 'Insulated Gym Bottle', 'Resistance Band Set', 'Running Waist Pack', 'Recovery Foam Roller'],
  Footwear: ['Everyday Canvas Sneaker', 'Leather Chelsea Boot', 'Lightweight Running Shoe', 'Suede Slide Sandal', 'Classic Court Trainer'],
  Gadgets: ['Magnetic Charging Stand', 'Compact Power Bank', 'Smart Tracker Tag', 'USB-C Travel Hub', 'Pocket Bluetooth Printer'],
};
const colors = ['#d98c6c', '#71836f', '#486274', '#b9a3c7', '#d2b94f'];
const images = ['photo-1523275335684-37898b6baf30','photo-1542291026-7eec264c27ff','photo-1526170375885-4d8ecf77b99f','photo-1529139574466-a303027c1d8b','photo-1523381210434-271e8be1f52b','photo-1505740420928-5e560c06d30e','photo-1542291026-7eec264c27ff','photo-1515886657613-9f3515b0c78f','photo-1521572163474-6864f9cf17ab','photo-1523275335684-37898b6baf30'];
const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
  await mongoose.connect(process.env.MONGODB_URI);
  const categoryMap = new Map<string, string>();
  for (const [index, name] of categoryNames.entries()) {
    const category = await Category.findOneAndUpdate({ slug: slugify(name) }, { $setOnInsert: { name, slug: slugify(name), description: `Explore considered ${name.toLowerCase()} for everyday living.`, status: 'active', displayOrder: index } }, { upsert: true, returnDocument: "after" });
    categoryMap.set(name, String(category._id));
  }
  let inserted = 0;
  for (const [categoryIndex, categoryName] of categoryNames.entries()) {
    for (const [itemIndex, name] of (nouns[categoryName] ?? []).entries()) {
      const slug = slugify(name); const basePrice = [899, 1299, 1599, 2199, 2799][(categoryIndex + itemIndex) % 5];
      const existed = await Product.exists({ slug });
      await Product.findOneAndUpdate({ slug }, { $setOnInsert: { name, slug, sku: `CC-${String(categoryIndex + 1).padStart(2, '0')}-${String(itemIndex + 1).padStart(2, '0')}`, description: `${name}, made with considered materials for the things you do every day. Designed to feel good, work beautifully, and last beyond the season.`, shortDescription: `A thoughtful everyday essential from ${categoryName}.`, category: categoryMap.get(categoryName), brand: 'CustomCart Studio', images: [{ url: `https://images.unsplash.com/${images[(categoryIndex * 5 + itemIndex) % images.length]}?auto=format&fit=crop&w=900&q=85`, alt: name }], basePrice, ...(itemIndex % 2 === 0 ? { salePrice: Math.round(basePrice * 0.9) } : {}), currency: 'INR', stock: 8 + ((categoryIndex * 7 + itemIndex * 3) % 42), customizable: itemIndex === 0 || itemIndex === 3, customizationOptions: { text: { enabled: itemIndex === 0 || itemIndex === 3, optional: true, price: 149 }, colors: [{ name: 'Terracotta', hex: colors[0] }, { name: 'Sage', hex: colors[1] }, { name: 'Ink', hex: colors[2] }] }, featured: itemIndex === 0, trending: itemIndex === 1, bestSeller: itemIndex === 2, sizes: categoryName === 'Fashion' || categoryName === 'Men' || categoryName === 'Women' || categoryName === 'Footwear' ? ['S', 'M', 'L', 'XL'] : [], colors: [{ name: 'Terracotta', hex: colors[0] }, { name: 'Sage', hex: colors[1] }, { name: 'Ink', hex: colors[2] }], status: 'published' } }, { upsert: true, returnDocument: "after" });
      if (!existed) inserted++;
    }
  }
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_INITIAL_PASSWORD) {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    if (!await User.exists({ email })) await User.create({ name: 'CustomCart Administrator', email, passwordHash: await bcrypt.hash(process.env.ADMIN_INITIAL_PASSWORD, 12), role: 'super_admin', mustChangePassword: true });
  } else console.info('Admin not seeded: set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD in backend/.env.');
  console.info(`Seed complete. Categories ensured: ${categoryNames.length}; sample products added: ${inserted} (existing edits preserved).`);
  await mongoose.disconnect();
}
seed().catch(async error => { console.error(error); await mongoose.disconnect(); process.exitCode = 1; });
