import mongoose from 'mongoose';
import { env } from './env.js';

let cached = globalThis.__reelvaultLiteMongoose;
if (!cached) {
  cached = globalThis.__reelvaultLiteMongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (!env.mongodbUri) {
    throw new Error('MONGODB_URI environment variable is not set.');
  }
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }
  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(env.mongodbUri, {
        bufferCommands: false,
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m);
  }
  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}
