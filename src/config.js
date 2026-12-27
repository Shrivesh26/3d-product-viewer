import 'dotenv/config';
import path from 'node:path';
export const config = {
  port: Number(process.env.PORT || 5000),
  mongo: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/forma',
  origins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim()),
  uploadDir: path.resolve(process.env.UPLOAD_DIR || './uploads'),
  publicUrl: (process.env.PUBLIC_API_URL || '').replace(/\/$/, ''),
};
