import Database from 'better-sqlite3';
import { config } from '../config';
import * as fs from 'fs';
import * as path from 'path';

export class DatabaseManager {
  private static instance: Database.Database;

  public static getInstance(): Database.Database {
    if (!DatabaseManager.instance) {
      const dbPath = config.database.path;
      const dbDir = path.dirname(dbPath);

      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
      }

      DatabaseManager.instance = new Database(dbPath);
      DatabaseManager.initialize();
    }
    return DatabaseManager.instance;
  }

  private static initialize(): void {
    const db = DatabaseManager.instance;

    db.pragma('foreign_keys = ON');

    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        birthday TEXT NOT NULL,
        timezone TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    db.exec(`
      CREATE TABLE IF NOT EXISTS message_logs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        message_type TEXT NOT NULL,
        scheduled_date TEXT NOT NULL,
        sent_at DATETIME,
        status TEXT NOT NULL,
        attempts INTEGER DEFAULT 0,
        last_error TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, message_type, scheduled_date)
      )
    `);

    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_users_birthday ON users(birthday);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_message_logs_status ON message_logs(status);
      CREATE INDEX IF NOT EXISTS idx_message_logs_scheduled ON message_logs(scheduled_date, status);
      CREATE INDEX IF NOT EXISTS idx_message_logs_user ON message_logs(user_id);
    `);
  }

  public static close(): void {
    if (DatabaseManager.instance) {
      DatabaseManager.instance.close();
    }
  }
}
