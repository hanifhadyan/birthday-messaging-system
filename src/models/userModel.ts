import { DatabaseManager } from './database';
import { User, CreateUserDto, UpdateUserDto } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class UserModel {
  private db = DatabaseManager.getInstance();

  public create(userData: CreateUserDto): User {
    const id = uuidv4();
    const now = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO users (id, first_name, last_name, email, birthday, timezone, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      userData.firstName,
      userData.lastName,
      userData.email,
      userData.birthday,
      userData.timezone,
      now,
      now
    );

    return this.findById(id)!;
  }

  public findById(id: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
    const row = stmt.get(id) as any;

    if (!row) return null;

    return this.mapRowToUser(row);
  }

  public findByEmail(email: string): User | null {
    const stmt = this.db.prepare('SELECT * FROM users WHERE email = ?');
    const row = stmt.get(email) as any;

    if (!row) return null;

    return this.mapRowToUser(row);
  }

  public findAll(): User[] {
    const stmt = this.db.prepare('SELECT * FROM users ORDER BY created_at DESC');
    const rows = stmt.all() as any[];

    return rows.map(this.mapRowToUser);
  }

  public update(id: string, userData: UpdateUserDto): User | null {
    const existingUser = this.findById(id);
    if (!existingUser) return null;

    const updates: string[] = [];
    const values: any[] = [];

    if (userData.firstName !== undefined) {
      updates.push('first_name = ?');
      values.push(userData.firstName);
    }
    if (userData.lastName !== undefined) {
      updates.push('last_name = ?');
      values.push(userData.lastName);
    }
    if (userData.email !== undefined) {
      updates.push('email = ?');
      values.push(userData.email);
    }
    if (userData.birthday !== undefined) {
      updates.push('birthday = ?');
      values.push(userData.birthday);
    }
    if (userData.timezone !== undefined) {
      updates.push('timezone = ?');
      values.push(userData.timezone);
    }

    if (updates.length === 0) {
      return existingUser;
    }

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE users SET ${updates.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);

    return this.findById(id);
  }

  public delete(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(id);

    return result.changes > 0;
  }

  public findByBirthday(monthDay: string): User[] {
    const stmt = this.db.prepare('SELECT * FROM users WHERE substr(birthday, 6) = ?');
    const rows = stmt.all(monthDay) as any[];

    return rows.map(this.mapRowToUser);
  }

  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      email: row.email,
      birthday: row.birthday,
      timezone: row.timezone,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
