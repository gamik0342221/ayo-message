import Database from 'better-sqlite3';
import { hashPassword } from './auth';
import type { Database as DbInterface } from './db-universal';

let db: Database.Database | null = null;

/**
 * SQLite adapter for Railway/Local development
 */
export function getDatabase(): DbInterface {
  if (!db) {
    db = new Database('./data/ayo.db');
    db.pragma('journal_mode = WAL');
  }

  return {
    async run(query: string, params?: any[]) {
      const stmt = db!.prepare(query);
      const result = stmt.run(...(params || []));
      return {
        changes: result.changes,
        lastInsertRowid: result.lastInsertRowid,
      };
    },

    async get(query: string, params?: any[]) {
      const stmt = db!.prepare(query);
      return stmt.get(...(params || [])) || null;
    },

    async all(query: string, params?: any[]) {
      const stmt = db!.prepare(query);
      return stmt.all(...(params || []));
    },
  };
}

/**
 * Initialize SQLite database
 */
export async function initDatabase() {
  if (!db) {
    db = new Database('./data/ayo.db');
    db.pragma('journal_mode = WAL');
  }

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      subscription_type TEXT DEFAULT 'basic',
      subscription_expires_at INTEGER,
      created_at INTEGER DEFAULT (strftime('%s', 'now'))
    );

    CREATE TABLE IF NOT EXISTS telegram_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      phone_number TEXT NOT NULL,
      session_string TEXT,
      api_id TEXT NOT NULL,
      api_hash TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, phone_number)
    );

    CREATE TABLE IF NOT EXISTS chats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      account_id INTEGER NOT NULL,
      chat_id TEXT NOT NULL,
      chat_title TEXT NOT NULL,
      chat_username TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (account_id) REFERENCES telegram_accounts(id) ON DELETE CASCADE,
      UNIQUE(account_id, chat_id)
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      message_text TEXT NOT NULL,
      interval_minutes INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaign_chats (
      campaign_id INTEGER NOT NULL,
      chat_id INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, chat_id),
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
      FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER NOT NULL,
      chat_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      sent_at INTEGER,
      next_send_at INTEGER,
      error TEXT,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
      FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      status TEXT DEFAULT 'pending',
      payment_method TEXT,
      transaction_id TEXT UNIQUE,
      created_at INTEGER DEFAULT (strftime('%s', 'now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Create indexes
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_telegram_accounts_user_id ON telegram_accounts(user_id);
    CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
    CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_campaign_id ON messages(campaign_id);
    CREATE INDEX IF NOT EXISTS idx_messages_next_send_at ON messages(next_send_at);
  `);

  // Create default admin user
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('helper001');
  if (!adminExists) {
    const hashedPassword = hashPassword('de_Dust2');
    db.prepare(`
      INSERT INTO users (username, password, is_admin, subscription_type)
      VALUES (?, ?, 1, 'premium')
    `).run('helper001', hashedPassword);
    console.log('✅ Default admin user created (username: helper001, password: de_Dust2)');
  }

  console.log('✅ SQLite database initialized');
}
