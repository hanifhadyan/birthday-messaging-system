import { UserService } from '../../services/userService';
import { UserModel } from '../../models/userModel';
import { CreateUserDto } from '../../types';

// Mock the database
jest.mock('../../models/userModel');
jest.mock('../../models/messageLogModel');

describe('UserService', () => {
  let userService: UserService;
  let mockUserModel: jest.Mocked<UserModel>;

  beforeEach(() => {
    userService = new UserService();
    mockUserModel = new UserModel() as jest.Mocked<UserModel>;
  });

  describe('createUser', () => {
    it('should create a user with valid data', () => {
      const userData: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        birthday: '1990-01-15',
        timezone: 'America/New_York',
      };

      mockUserModel.findByEmail = jest.fn().mockReturnValue(null);
      mockUserModel.create = jest.fn().mockReturnValue({
        id: '123',
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = userService.createUser(userData);

      expect(result).toBeDefined();
      expect(result.email).toBe(userData.email);
    });

    it('should throw error for invalid email', () => {
      const userData: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'invalid-email',
        birthday: '1990-01-15',
        timezone: 'America/New_York',
      };

      expect(() => userService.createUser(userData)).toThrow(
        'Invalid email format'
      );
    });

    it('should throw error for invalid birthday format', () => {
      const userData: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthday: '15-01-1990',
        timezone: 'America/New_York',
      };

      expect(() => userService.createUser(userData)).toThrow(
        'Invalid birthday format'
      );
    });

    it('should throw error for invalid timezone', () => {
      const userData: CreateUserDto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        birthday: '1990-01-15',
        timezone: 'Invalid/Timezone',
      };

      expect(() => userService.createUser(userData)).toThrow(
        'Invalid timezone'
      );
    });
  });
});
