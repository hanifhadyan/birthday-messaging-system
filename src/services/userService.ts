import { UserModel } from '../models/userModel';
import { MessageLogModel } from '../models/messageLogModel';
import { User, CreateUserDto, UpdateUserDto } from '../types';

export class UserService {
  private userModel: UserModel;
  private messageLogModel: MessageLogModel;

  constructor() {
    this.userModel = new UserModel();
    this.messageLogModel = new MessageLogModel();
  }

  public createUser(userData: CreateUserDto): User {
    if (!this.isValidEmail(userData.email)) {
      throw new Error('Invalid email format');
    }

    if (!this.isValidDate(userData.birthday)) {
      throw new Error('Invalid birthday format. Use YYYY-MM-DD');
    }

    if (!this.isValidTimezone(userData.timezone)) {
      throw new Error('Invalid timezone');
    }

    const existingUser = this.userModel.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    return this.userModel.create(userData);
  }

  public getUserById(id: string): User | null {
    return this.userModel.findById(id);
  }

  public getAllUsers(): User[] {
    return this.userModel.findAll();
  }

  public updateUser(id: string, userData: UpdateUserDto): User {
    const user = this.userModel.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (userData.email && !this.isValidEmail(userData.email)) {
      throw new Error('Invalid email format');
    }

    if (userData.birthday && !this.isValidDate(userData.birthday)) {
      throw new Error('Invalid birthday format. Use YYYY-MM-DD');
    }

    if (userData.timezone && !this.isValidTimezone(userData.timezone)) {
      throw new Error('Invalid timezone');
    }

    if (userData.email && userData.email !== user.email) {
      const existingUser = this.userModel.findByEmail(userData.email);
      if (existingUser) {
        throw new Error('User with this email already exists');
      }
    }

    const updatedUser = this.userModel.update(id, userData);
    if (!updatedUser) {
      throw new Error('Failed to update user');
    }

    return updatedUser;
  }

  public deleteUser(id: string): boolean {
    const user = this.userModel.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    this.messageLogModel.deleteByUserId(id);

    return this.userModel.delete(id);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidDate(dateString: string): boolean {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateString)) {
      return false;
    }

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  }

  private isValidTimezone(timezone: string): boolean {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: timezone });
      return true;
    } catch (error) {
      return false;
    }
  }
}
