import { sql } from '@vercel/postgres';
import type { Database } from './db';

/**
 * Vercel Postgres adapter for the database
 * Uses Vercel Postgres instead of SQLite
 */

export function getDatabase(): Database {
  return {
    async run(query: string, params?: any[]) {
      try {
        const result = await sql.query(query, params || []);
        return {
          changes: result.rowCount || 0,
          lastInsertRowid: 0, // Postgres doesn't return this directly
        };
      } catch (error: any) {
        throw new Error(`Database error: ${error.message}`);
      }
    },

    async get(query: string, params?: any[]) {
      try {
        const result = await sql.query(query, params || []);
        return result.rows[0] || null;
      } catch (error: any) {
        throw new Error(`Database error: ${error.message}`);
      }
    },

    async all(query: string, params?: any[]) {
      try {
        const result = await sql.query(query, params || []);
        return result.rows;
      } catch (error: any) {
        throw new Error(`Database error: ${error.message}`);
      }
    },
  };
}

/**
 * Initialize database tables for Vercel Postgres
 */
export async function initDatabase() {
  try {
    // Users table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        is_admin BOOLEAN DEFAULT FALSE,
        subscription_type TEXT DEFAULT 'basic',
        subscription_expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Telegram accounts table
    await sql`
      CREATE TABLE IF NOT EXISTS telegram_accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        phone_number TEXT NOT NULL,
        session_string TEXT,
        api_id TEXT NOT NULL,
        api_hash TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, phone_number)
      )
    `;

    // Chats table
    await sql`
      CREATE TABLE IF NOT EXISTS chats (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        account_id INTEGER NOT NULL REFERENCES telegram_accounts(id) ON DELETE CASCADE,
        chat_id TEXT NOT NULL,
        chat_title TEXT NOT NULL,
        chat_username TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(account_id, chat_id)
      )
    `;

    // Campaigns table
    await sql`
      CREATE TABLE IF NOT EXISTS campaigns (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        message_text TEXT NOT NULL,
        interval_minutes INTEGER NOT NULL,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Campaign chats (many-to-many)
    await sql`
      CREATE TABLE IF NOT EXISTS campaign_chats (
        campaign_id INTEGER NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
        chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
        PRIMARY KEY (campaign_id, chat_id)
      )
    `;

    // Messages table
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        campaign_id INTEGER NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
        chat_id INTEGER NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
        status TEXT DEFAULT 'pending',
        sent_at TIMESTAMP,
        next_send_at TIMESTAMP,
        error TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Payment transactions table
    await sql`
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount DECIMAL(10, 2) NOT NULL,
        currency TEXT DEFAULT 'USD',
        status TEXT DEFAULT 'pending',
        payment_method TEXT,
        transaction_id TEXT UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create indexes for better performance
    await sql`CREATE INDEX IF NOT EXISTS idx_telegram_accounts_user_id ON telegram_accounts(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_messages_campaign_id ON messages(campaign_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_messages_next_send_at ON messages(next_send_at)`;

    console.log('✅ Database tables initialized successfully');
  } catch (error: any) {
    console.error('❌ Error initializing database:', error.message);
    throw error;
  }
}
