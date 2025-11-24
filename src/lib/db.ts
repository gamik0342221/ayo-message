import Database from 'better-sqlite3';
import { hashPassword } from './auth';

export interface User {
  id: number;
  username: string;
  password: string;
  isAdmin: boolean;
  subscriptionType: 'none' | 'basic' | 'premium';
  subscriptionExpiry: number | null;
  createdAt: number;
}

export interface TelegramAccount {
  id: number;
  userId: number;
  phone: string;
  apiId: string;
  apiHash: string;
  sessionString: string;
  name: string;
  createdAt: number;
}

export interface Chat {
  id: number;
  userId: number;
  chatId: string;
  chatName: string;
  chatType: string;
  createdAt: number;
}

export interface Campaign {
  id: number;
  userId: number;
  accountId: number;
  message: string;
  mediaUrl: string | null;
  mediaType: string | null;
  interval: number;
  startTime: number;
  endTime: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  sentCount: number;
  targetChats: string;
  createdAt: number;
}

export interface Message {
  id: number;
  campaignId: number;
  chatId: string;
  messageId: string | null;
  status: 'pending' | 'sent' | 'failed';
  error: string | null;
  sentAt: number | null;
  createdAt: number;
}

let db: Database.Database | null = null;

export function initDatabase(dbPath: string = './data/ayo.db') {
  db = new Database(dbPath);
  
  // Создаем таблицы
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      isAdmin INTEGER DEFAULT 0,
      subscriptionType TEXT DEFAULT 'none',
      subscriptionExpiry INTEGER,
      createdAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS telegram_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      phone TEXT NOT NULL,
      apiId TEXT NOT NULL,
      apiHash TEXT NOT NULL,
      sessionString TEXT NOT NULL,
      name TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS chats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      chatId TEXT NOT NULL,
      chatName TEXT NOT NULL,
      chatType TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(userId, chatId)
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      accountId INTEGER NOT NULL,
      message TEXT NOT NULL,
      mediaUrl TEXT,
      mediaType TEXT,
      interval INTEGER NOT NULL,
      startTime INTEGER NOT NULL,
      endTime INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      sentCount INTEGER DEFAULT 0,
      targetChats TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (accountId) REFERENCES telegram_accounts(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaignId INTEGER NOT NULL,
      chatId TEXT NOT NULL,
      messageId TEXT,
      status TEXT DEFAULT 'pending',
      error TEXT,
      sentAt INTEGER,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (campaignId) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS payment_transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      subscriptionType TEXT NOT NULL,
      subscriptionDays INTEGER NOT NULL,
      paymentMethod TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      invoiceId TEXT,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    CREATE INDEX IF NOT EXISTS idx_accounts_userId ON telegram_accounts(userId);
    CREATE INDEX IF NOT EXISTS idx_chats_userId ON chats(userId);
    CREATE INDEX IF NOT EXISTS idx_campaigns_userId ON campaigns(userId);
    CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status);
    CREATE INDEX IF NOT EXISTS idx_messages_campaignId ON messages(campaignId);
  `);

  // Создаем админа по умолчанию
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('helper001');
  if (!adminExists) {
    const hashedPassword = hashPassword('de_Dust2');
    db.prepare(`
      INSERT INTO users (username, password, isAdmin, subscriptionType, createdAt)
      VALUES (?, ?, 1, 'premium', ?)
    `).run('helper001', hashedPassword, Date.now());
  }

  return db;
}

export function getDb(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized');
  }
  return db;
}

// User operations
export function createUser(username: string, password: string): User | null {
  try {
    const result = getDb().prepare(`
      INSERT INTO users (username, password, isAdmin, subscriptionType, createdAt)
      VALUES (?, ?, 0, 'none', ?)
    `).run(username, password, Date.now());
    
    return getUserById(result.lastInsertRowid as number);
  } catch (error) {
    return null;
  }
}

export function getUserByUsername(username: string): User | null {
  return getDb().prepare('SELECT * FROM users WHERE username = ?').get(username) as User | null;
}

export function getUserById(id: number): User | null {
  return getDb().prepare('SELECT * FROM users WHERE id = ?').get(id) as User | null;
}

export function updateUserSubscription(
  userId: number,
  subscriptionType: 'basic' | 'premium',
  days: number
): void {
  const user = getUserById(userId);
  const currentExpiry = user?.subscriptionExpiry || Date.now();
  const newExpiry = Math.max(currentExpiry, Date.now()) + days * 24 * 60 * 60 * 1000;
  
  getDb().prepare(`
    UPDATE users 
    SET subscriptionType = ?, subscriptionExpiry = ? 
    WHERE id = ?
  `).run(subscriptionType, newExpiry, userId);
}

export function removeUserSubscription(userId: number): void {
  getDb().prepare(`
    UPDATE users 
    SET subscriptionType = 'none', subscriptionExpiry = NULL 
    WHERE id = ?
  `).run(userId);
}

export function getAllUsers(): User[] {
  return getDb().prepare('SELECT * FROM users ORDER BY createdAt DESC').all() as User[];
}

// Telegram Account operations
export function addTelegramAccount(
  userId: number,
  phone: string,
  apiId: string,
  apiHash: string,
  sessionString: string,
  name: string
): TelegramAccount | null {
  try {
    const result = getDb().prepare(`
      INSERT INTO telegram_accounts (userId, phone, apiId, apiHash, sessionString, name, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(userId, phone, apiId, apiHash, sessionString, name, Date.now());
    
    return getTelegramAccountById(result.lastInsertRowid as number);
  } catch (error) {
    return null;
  }
}

export function getTelegramAccountById(id: number): TelegramAccount | null {
  return getDb().prepare('SELECT * FROM telegram_accounts WHERE id = ?').get(id) as TelegramAccount | null;
}

export function getUserTelegramAccounts(userId: number): TelegramAccount[] {
  return getDb().prepare('SELECT * FROM telegram_accounts WHERE userId = ? ORDER BY createdAt DESC').all(userId) as TelegramAccount[];
}

export function deleteTelegramAccount(id: number, userId: number): boolean {
  const result = getDb().prepare('DELETE FROM telegram_accounts WHERE id = ? AND userId = ?').run(id, userId);
  return result.changes > 0;
}

// Chat operations
export function addChat(userId: number, chatId: string, chatName: string, chatType: string): Chat | null {
  try {
    const result = getDb().prepare(`
      INSERT INTO chats (userId, chatId, chatName, chatType, createdAt)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, chatId, chatName, chatType, Date.now());
    
    return getChatById(result.lastInsertRowid as number);
  } catch (error) {
    return null;
  }
}

export function getChatById(id: number): Chat | null {
  return getDb().prepare('SELECT * FROM chats WHERE id = ?').get(id) as Chat | null;
}

export function getUserChats(userId: number): Chat[] {
  return getDb().prepare('SELECT * FROM chats WHERE userId = ? ORDER BY chatName ASC').all(userId) as Chat[];
}

export function deleteChat(id: number, userId: number): boolean {
  const result = getDb().prepare('DELETE FROM chats WHERE id = ? AND userId = ?').run(id, userId);
  return result.changes > 0;
}

// Campaign operations
export function createCampaign(
  userId: number,
  accountId: number,
  message: string,
  mediaUrl: string | null,
  mediaType: string | null,
  interval: number,
  startTime: number,
  endTime: number,
  targetChats: number[]
): Campaign | null {
  try {
    const result = getDb().prepare(`
      INSERT INTO campaigns (userId, accountId, message, mediaUrl, mediaType, interval, startTime, endTime, status, sentCount, targetChats, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', 0, ?, ?)
    `).run(userId, accountId, message, mediaUrl, mediaType, interval, startTime, endTime, JSON.stringify(targetChats), Date.now());
    
    return getCampaignById(result.lastInsertRowid as number);
  } catch (error) {
    return null;
  }
}

export function getCampaignById(id: number): Campaign | null {
  return getDb().prepare('SELECT * FROM campaigns WHERE id = ?').get(id) as Campaign | null;
}

export function getUserCampaigns(userId: number): Campaign[] {
  return getDb().prepare('SELECT * FROM campaigns WHERE userId = ? ORDER BY createdAt DESC').all(userId) as Campaign[];
}

export function getActiveCampaigns(): Campaign[] {
  return getDb().prepare("SELECT * FROM campaigns WHERE status = 'active' AND endTime > ?").all(Date.now()) as Campaign[];
}

export function updateCampaignStatus(id: number, status: Campaign['status']): void {
  getDb().prepare('UPDATE campaigns SET status = ? WHERE id = ?').run(status, id);
}

export function incrementCampaignSentCount(id: number): void {
  getDb().prepare('UPDATE campaigns SET sentCount = sentCount + 1 WHERE id = ?').run(id);
}

export function deleteCampaign(id: number, userId: number): boolean {
  const result = getDb().prepare('DELETE FROM campaigns WHERE id = ? AND userId = ?').run(id, userId);
  return result.changes > 0;
}

// Message operations
export function createMessage(campaignId: number, chatId: string): Message | null {
  try {
    const result = getDb().prepare(`
      INSERT INTO messages (campaignId, chatId, status, createdAt)
      VALUES (?, ?, 'pending', ?)
    `).run(campaignId, chatId, Date.now());
    
    return getMessageById(result.lastInsertRowid as number);
  } catch (error) {
    return null;
  }
}

export function getMessageById(id: number): Message | null {
  return getDb().prepare('SELECT * FROM messages WHERE id = ?').get(id) as Message | null;
}

export function updateMessageStatus(
  id: number,
  status: Message['status'],
  messageId?: string,
  error?: string
): void {
  getDb().prepare(`
    UPDATE messages 
    SET status = ?, messageId = ?, error = ?, sentAt = ?
    WHERE id = ?
  `).run(status, messageId || null, error || null, Date.now(), id);
}

export function getCampaignMessages(campaignId: number): Message[] {
  return getDb().prepare('SELECT * FROM messages WHERE campaignId = ? ORDER BY createdAt DESC').all(campaignId) as Message[];
}

// Stats
export function getUserStats(userId: number) {
  const db = getDb();
  const accountsCount = db.prepare('SELECT COUNT(*) as count FROM telegram_accounts WHERE userId = ?').get(userId) as { count: number };
  const chatsCount = db.prepare('SELECT COUNT(*) as count FROM chats WHERE userId = ?').get(userId) as { count: number };
  const campaignsCount = db.prepare('SELECT COUNT(*) as count FROM campaigns WHERE userId = ?').get(userId) as { count: number };
  const messagesSent = db.prepare('SELECT COUNT(*) as count FROM messages WHERE campaignId IN (SELECT id FROM campaigns WHERE userId = ?) AND status = "sent"').get(userId) as { count: number };
  
  return {
    accounts: accountsCount.count,
    chats: chatsCount.count,
    campaigns: campaignsCount.count,
    messagesSent: messagesSent.count
  };
}
