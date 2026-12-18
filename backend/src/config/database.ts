import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required. Set it in backend/.env before starting CustomCart.');
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.info('Connected to MongoDB.');
  } catch (error) {
    console.error('MongoDB connection failed. CustomCart will not start without its database.', error);
    throw error;
  }
}
