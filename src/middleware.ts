import { defineMiddleware } from 'astro:middleware';
import { initDatabase } from './lib/db';
import { campaignWorker } from './lib/campaign-worker';
import fs from 'fs';
import path from 'path';

// Ensure data directory exists
const dataDir = './data';
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
try {
  initDatabase();
  console.log('✅ Database initialized successfully');
} catch (error) {
  console.error('❌ Failed to initialize database:', error);
}

// Start campaign worker in production
if (process.env.NODE_ENV === 'production' || process.env.START_WORKER === 'true') {
  try {
    campaignWorker.start(10000); // Проверка каждые 10 секунд
    console.log('✅ Campaign worker started');
  } catch (error) {
    console.error('❌ Failed to start campaign worker:', error);
  }
}

export const onRequest = defineMiddleware(async (context, next) => {
  return next();
});
