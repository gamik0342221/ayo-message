/**
 * Universal database adapter
 * Automatically selects between SQLite (Railway) and Postgres (Vercel)
 */

// Определяем платформу по переменным окружения
const isVercel = process.env.VERCEL === '1' || process.env.POSTGRES_URL !== undefined;
const isRailway = process.env.RAILWAY_ENVIRONMENT !== undefined;

export interface Database {
  run(query: string, params?: any[]): Promise<{ changes: number; lastInsertRowid: number | bigint }>;
  get(query: string, params?: any[]): Promise<any>;
  all(query: string, params?: any[]): Promise<any[]>;
}

let dbInstance: Database | null = null;

/**
 * Get database instance based on environment
 */
export async function getDatabase(): Promise<Database> {
  if (dbInstance) {
    return dbInstance;
  }

  if (isVercel) {
    // Use Vercel Postgres
    const { getDatabase: getVercelDb } = await import('./db-vercel');
    dbInstance = getVercelDb();
    console.log('✅ Using Vercel Postgres');
  } else {
    // Use SQLite for Railway/Local
    const { getDatabase: getSqliteDb } = await import('./db-sqlite');
    dbInstance = getSqliteDb();
    console.log('✅ Using SQLite');
  }

  return dbInstance;
}

/**
 * Initialize database
 */
export async function initDatabase() {
  if (isVercel) {
    const { initDatabase: initVercel } = await import('./db-vercel');
    await initVercel();
  } else {
    const { initDatabase: initSqlite } = await import('./db-sqlite');
    await initSqlite();
  }
}

/**
 * Helper to convert SQLite queries to Postgres
 */
export function convertQuery(query: string, isPostgres: boolean): string {
  if (!isPostgres) return query;

  // Convert SQLite syntax to Postgres
  return query
    .replace(/INTEGER PRIMARY KEY AUTOINCREMENT/gi, 'SERIAL PRIMARY KEY')
    .replace(/DATETIME\('now'\)/gi, 'CURRENT_TIMESTAMP')
    .replace(/\?/g, (match, offset) => {
      // Replace ? with $1, $2, etc.
      const count = query.substring(0, offset).split('?').length;
      return `$${count}`;
    });
}
