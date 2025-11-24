// Database adapter for Cloudflare D1
// Works with Cloudflare Workers environment

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  dump(): Promise<ArrayBuffer>;
  batch<T = unknown>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec(query: string): Promise<D1ExecResult>;
}

export interface D1PreparedStatement {
  bind(...values: any[]): D1PreparedStatement;
  first<T = unknown>(colName?: string): Promise<T>;
  run(): Promise<D1Result>;
  all<T = unknown>(): Promise<D1Result<T>>;
  raw<T = unknown>(): Promise<T[]>;
}

export interface D1Result<T = unknown> {
  results?: T[];
  success: boolean;
  error?: string;
  meta?: any;
}

export interface D1ExecResult {
  count: number;
  duration: number;
}

// Initialize D1 database with schema
export async function initD1Database(db: D1Database) {
  try {
    // Create tables
    await db.exec(`
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        subscription_type TEXT DEFAULT 'free',
        subscription_expires_at INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      );

      -- Telegram accounts table
      CREATE TABLE IF NOT EXISTS telegram_accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        phone TEXT NOT NULL,
        session TEXT,
        api_id TEXT,
        api_hash TEXT,
        is_active INTEGER DEFAULT 1,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Chats table
      CREATE TABLE IF NOT EXISTS chats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        account_id INTEGER NOT NULL,
        chat_id TEXT NOT NULL,
        chat_name TEXT NOT NULL,
        chat_type TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (account_id) REFERENCES telegram_accounts(id) ON DELETE CASCADE
      );

      -- Campaigns table
      CREATE TABLE IF NOT EXISTS campaigns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        message TEXT NOT NULL,
        media_url TEXT,
        interval_minutes INTEGER DEFAULT 15,
        status TEXT DEFAULT 'active',
        last_sent_at INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Campaign chats (many-to-many)
      CREATE TABLE IF NOT EXISTS campaign_chats (
        campaign_id INTEGER NOT NULL,
        chat_id INTEGER NOT NULL,
        PRIMARY KEY (campaign_id, chat_id),
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
      );

      -- Messages log
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        campaign_id INTEGER NOT NULL,
        chat_id INTEGER NOT NULL,
        message TEXT NOT NULL,
        status TEXT DEFAULT 'pending',
        sent_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
        FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
      );

      -- Payment transactions
      CREATE TABLE IF NOT EXISTS payment_transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        amount REAL NOT NULL,
        currency TEXT DEFAULT 'USD',
        status TEXT DEFAULT 'pending',
        subscription_type TEXT,
        subscription_duration INTEGER,
        payment_method TEXT,
        transaction_id TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_telegram_accounts_user_id ON telegram_accounts(user_id);
      CREATE INDEX IF NOT EXISTS idx_chats_user_id ON chats(user_id);
      CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
      CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
      CREATE INDEX IF NOT EXISTS idx_messages_campaign_id ON messages(campaign_id);
      CREATE INDEX IF NOT EXISTS idx_payment_transactions_user_id ON payment_transactions(user_id);
    `);

    console.log('✅ D1 Database initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize D1 database:', error);
    throw error;
  }
}

// Helper functions for D1 operations
export class D1Helper {
  constructor(private db: D1Database) {}

  // Users
  async createUser(username: string, password: string) {
    const result = await this.db
      .prepare('INSERT INTO users (username, password) VALUES (?, ?)')
      .bind(username, password)
      .run();
    return result.meta?.last_row_id;
  }

  async getUserByUsername(username: string) {
    return await this.db
      .prepare('SELECT * FROM users WHERE username = ?')
      .bind(username)
      .first();
  }

  async getUserById(id: number) {
    return await this.db
      .prepare('SELECT * FROM users WHERE id = ?')
      .bind(id)
      .first();
  }

  async getAllUsers() {
    const result = await this.db
      .prepare('SELECT id, username, subscription_type, subscription_expires_at, created_at FROM users')
      .all();
    return result.results || [];
  }

  async updateUserSubscription(userId: number, subscriptionType: string, expiresAt: number) {
    return await this.db
      .prepare('UPDATE users SET subscription_type = ?, subscription_expires_at = ? WHERE id = ?')
      .bind(subscriptionType, expiresAt, userId)
      .run();
  }

  // Telegram Accounts
  async createTelegramAccount(userId: number, phone: string, session: string, apiId: string, apiHash: string) {
    const result = await this.db
      .prepare('INSERT INTO telegram_accounts (user_id, phone, session, api_id, api_hash) VALUES (?, ?, ?, ?, ?)')
      .bind(userId, phone, session, apiId, apiHash)
      .run();
    return result.meta?.last_row_id;
  }

  async getTelegramAccountsByUserId(userId: number) {
    const result = await this.db
      .prepare('SELECT * FROM telegram_accounts WHERE user_id = ? AND is_active = 1')
      .bind(userId)
      .all();
    return result.results || [];
  }

  async getTelegramAccountById(id: number) {
    return await this.db
      .prepare('SELECT * FROM telegram_accounts WHERE id = ?')
      .bind(id)
      .first();
  }

  async updateTelegramAccountSession(id: number, session: string) {
    return await this.db
      .prepare('UPDATE telegram_accounts SET session = ? WHERE id = ?')
      .bind(session, id)
      .run();
  }

  async deleteTelegramAccount(id: number) {
    return await this.db
      .prepare('UPDATE telegram_accounts SET is_active = 0 WHERE id = ?')
      .bind(id)
      .run();
  }

  // Chats
  async createChat(userId: number, accountId: number, chatId: string, chatName: string, chatType: string) {
    const result = await this.db
      .prepare('INSERT INTO chats (user_id, account_id, chat_id, chat_name, chat_type) VALUES (?, ?, ?, ?, ?)')
      .bind(userId, accountId, chatId, chatName, chatType)
      .run();
    return result.meta?.last_row_id;
  }

  async getChatsByUserId(userId: number) {
    const result = await this.db
      .prepare('SELECT * FROM chats WHERE user_id = ?')
      .bind(userId)
      .all();
    return result.results || [];
  }

  async deleteChat(id: number) {
    return await this.db
      .prepare('DELETE FROM chats WHERE id = ?')
      .bind(id)
      .run();
  }

  // Campaigns
  async createCampaign(userId: number, name: string, message: string, mediaUrl: string | null, intervalMinutes: number) {
    const result = await this.db
      .prepare('INSERT INTO campaigns (user_id, name, message, media_url, interval_minutes) VALUES (?, ?, ?, ?, ?)')
      .bind(userId, name, message, mediaUrl, intervalMinutes)
      .run();
    return result.meta?.last_row_id;
  }

  async getCampaignsByUserId(userId: number) {
    const result = await this.db
      .prepare('SELECT * FROM campaigns WHERE user_id = ?')
      .bind(userId)
      .all();
    return result.results || [];
  }

  async getCampaignById(id: number) {
    return await this.db
      .prepare('SELECT * FROM campaigns WHERE id = ?')
      .bind(id)
      .first();
  }

  async updateCampaignStatus(id: number, status: string) {
    return await this.db
      .prepare('UPDATE campaigns SET status = ? WHERE id = ?')
      .bind(status, id)
      .run();
  }

  async updateCampaignLastSent(id: number, timestamp: number) {
    return await this.db
      .prepare('UPDATE campaigns SET last_sent_at = ? WHERE id = ?')
      .bind(timestamp, id)
      .run();
  }

  async deleteCampaign(id: number) {
    return await this.db
      .prepare('DELETE FROM campaigns WHERE id = ?')
      .bind(id)
      .run();
  }

  // Campaign Chats
  async addChatToCampaign(campaignId: number, chatId: number) {
    return await this.db
      .prepare('INSERT OR IGNORE INTO campaign_chats (campaign_id, chat_id) VALUES (?, ?)')
      .bind(campaignId, chatId)
      .run();
  }

  async getCampaignChats(campaignId: number) {
    const result = await this.db
      .prepare(`
        SELECT c.* FROM chats c
        INNER JOIN campaign_chats cc ON c.id = cc.chat_id
        WHERE cc.campaign_id = ?
      `)
      .bind(campaignId)
      .all();
    return result.results || [];
  }

  // Messages
  async createMessage(campaignId: number, chatId: number, message: string, status: string) {
    const result = await this.db
      .prepare('INSERT INTO messages (campaign_id, chat_id, message, status) VALUES (?, ?, ?, ?)')
      .bind(campaignId, chatId, message, status)
      .run();
    return result.meta?.last_row_id;
  }

  // Payment Transactions
  async createPaymentTransaction(
    userId: number,
    amount: number,
    currency: string,
    subscriptionType: string,
    subscriptionDuration: number,
    paymentMethod: string
  ) {
    const result = await this.db
      .prepare(`
        INSERT INTO payment_transactions 
        (user_id, amount, currency, subscription_type, subscription_duration, payment_method) 
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .bind(userId, amount, currency, subscriptionType, subscriptionDuration, paymentMethod)
      .run();
    return result.meta?.last_row_id;
  }

  async updatePaymentTransactionStatus(id: number, status: string, transactionId: string) {
    return await this.db
      .prepare('UPDATE payment_transactions SET status = ?, transaction_id = ? WHERE id = ?')
      .bind(status, transactionId, id)
      .run();
  }

  async getPaymentTransactionsByUserId(userId: number) {
    const result = await this.db
      .prepare('SELECT * FROM payment_transactions WHERE user_id = ? ORDER BY created_at DESC')
      .bind(userId)
      .all();
    return result.results || [];
  }

  // Stats
  async getStats() {
    const [users, accounts, campaigns, messages] = await Promise.all([
      this.db.prepare('SELECT COUNT(*) as count FROM users').first(),
      this.db.prepare('SELECT COUNT(*) as count FROM telegram_accounts WHERE is_active = 1').first(),
      this.db.prepare('SELECT COUNT(*) as count FROM campaigns').first(),
      this.db.prepare('SELECT COUNT(*) as count FROM messages').first(),
    ]);

    return {
      totalUsers: (users as any)?.count || 0,
      totalAccounts: (accounts as any)?.count || 0,
      totalCampaigns: (campaigns as any)?.count || 0,
      totalMessages: (messages as any)?.count || 0,
    };
  }
}
