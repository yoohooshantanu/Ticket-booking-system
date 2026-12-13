import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { AuthService } from '../services/auth.service';

const registerSchema = z.object({
  name: z.string('Name is required').trim().min(1, 'Name is required'),
  email: z.string('Email is required').trim().email('Valid email is required'),
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string('Email is required').trim().email('Valid email is required'),
  password: z.string('Password is required').min(1, 'Password is required'),
});

/**
 * Handles HTTP requests and responses for user registration and login endpoints.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = registerSchema.parse(req.body);
      const result = await this.authService.register(input);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = loginSchema.parse(req.body);
      const result = await this.authService.login(input);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
