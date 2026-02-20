import { Request, Response } from 'express';
import { UserService } from '../../services/userService';
import { CreateUserDto, UpdateUserDto } from '../../types';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  public createUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const userData: CreateUserDto = req.body;

      if (
        !userData.firstName ||
        !userData.lastName ||
        !userData.email ||
        !userData.birthday ||
        !userData.timezone
      ) {
        res.status(400).json({
          error:
            'Missing required fields: firstName, lastName, email, birthday, timezone',
        });
        return;
      }

      const user = this.userService.createUser(userData);

      res.status(201).json({
        message: 'User created successfully',
        data: user,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: errorMessage });
    }
  };

  public getUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;

      const user = this.userService.getUserById(id);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.status(200).json({ data: user });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  };

  public getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const users = this.userService.getAllUsers();

      res.status(200).json({
        data: users,
        count: users.length,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: errorMessage });
    }
  };

  public updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;
      const userData: UpdateUserDto = req.body;

      const user = this.userService.updateUser(id, userData);

      res.status(200).json({
        message: 'User updated successfully',
        data: user,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage === 'User not found' ? 404 : 400;
      res.status(statusCode).json({ error: errorMessage });
    }
  };

  public deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id as string;

      this.userService.deleteUser(id);

      res.status(200).json({
        message: 'User deleted successfully',
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const statusCode = errorMessage === 'User not found' ? 404 : 500;
      res.status(statusCode).json({ error: errorMessage });
    }
  };
}
