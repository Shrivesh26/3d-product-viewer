import 'dotenv/config';
import path from 'node:path';
export const config = {
  port: Number(process.env.PORT),
  mongo: process.env.MONGODB_URI,
  origins: (process.env.CLIENT_ORIGIN).split(',').map(s => s.trim()),
  uploadDir: path.resolve(process.env.UPLOAD_DIR || 'uploads'),
  publicUrl: (process.env.PUBLIC_API_URL || '').replace(/\/$/, ''),
};
