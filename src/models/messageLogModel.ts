import { DatabaseManager } from './database';
import { MessageLog, MessageStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class MessageLogModel {
  private db = DatabaseManager.getInstance();

  public create(
    userId: string,
    messageType: string,
    scheduledDate: string
  ): MessageLog {
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO message_logs (
        id, user_id, message_type, scheduled_date, status, attempts, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(id, userId, messageType, scheduledDate, MessageStatus.PENDING, 0, now, now);

    return this.findById(id)!;
  }

  public findById(id: string): MessageLog | null {
    const stmt = this.db.prepare('SELECT * FROM message_logs WHERE id = ?');
    const row = stmt.get(id) as any;

    if (!row) return null;

    return this.mapRowToMessageLog(row);
  }

  public findByUserAndDate(
    userId: string,
    messageType: string,
    scheduledDate: string
  ): MessageLog | null {
    const stmt = this.db.prepare(`
      SELECT * FROM message_logs
      WHERE user_id = ? AND message_type = ? AND scheduled_date = ?
    `);
    const row = stmt.get(userId, messageType, scheduledDate) as any;

    if (!row) return null;

    return this.mapRowToMessageLog(row);
  }

  public findPendingMessages(): MessageLog[] {
    const stmt = this.db.prepare(`
      SELECT * FROM message_logs
      WHERE status = ? OR status = ?
      ORDER BY scheduled_date ASC, created_at ASC
    `);
    const rows = stmt.all(MessageStatus.PENDING, MessageStatus.FAILED) as any[];

    return rows.map(this.mapRowToMessageLog);
  }

  public updateStatus(
    id: string,
    status: MessageStatus,
    error?: string
  ): MessageLog | null {
    const now = new Date().toISOString();
    const sentAt = status === MessageStatus.SENT ? now : null;

    const stmt = this.db.prepare(`
      UPDATE message_logs
      SET status = ?,
          sent_at = COALESCE(?, sent_at),
          last_error = ?,
          updated_at = ?
      WHERE id = ?
    `);

    stmt.run(status, sentAt, error || null, now, id);

    return this.findById(id);
  }

  public incrementAttempts(id: string): MessageLog | null {
    const stmt = this.db.prepare(`
      UPDATE message_logs
      SET attempts = attempts + 1,
          updated_at = ?
      WHERE id = ?
    `);

    stmt.run(new Date().toISOString(), id);

    return this.findById(id);
  }

  public findUnsentMessagesForDate(scheduledDate: string): MessageLog[] {
    const stmt = this.db.prepare(`
      SELECT * FROM message_logs
      WHERE scheduled_date = ?
        AND (status = ? OR status = ?)
      ORDER BY created_at ASC
    `);
    const rows = stmt.all(
      scheduledDate,
      MessageStatus.PENDING,
      MessageStatus.FAILED
    ) as any[];

    return rows.map(this.mapRowToMessageLog);
  }

  public deleteByUserId(userId: string): number {
    const stmt = this.db.prepare('DELETE FROM message_logs WHERE user_id = ?');
    const result = stmt.run(userId);
    return result.changes;
  }

  private mapRowToMessageLog(row: any): MessageLog {
    return {
      id: row.id,
      userId: row.user_id,
      messageType: row.message_type,
      scheduledDate: row.scheduled_date,
      sentAt: row.sent_at ? new Date(row.sent_at) : null,
      status: row.status as MessageStatus,
      attempts: row.attempts,
      lastError: row.last_error,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
