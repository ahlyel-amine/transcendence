import { z } from 'zod';

export const registerSchema = z.object({
  username: z.string().min(1, 'Username is required').min(3, 'Username must be at least 3 characters long'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters long'),
  password2: z.string().min(1, 'Confirm Password is required').min(6, 'Password must be at least 6 characters long'),
}).refine(data => data.password === data.password2, {
  message: "Passwords don't match",
  path: ['password2'],
});

export const loginSchema = z.object({
  emailOrUsername: z.string().min(1, 'Email or Username is required'),
  password: z.string().min(1, 'Password is required').min(6, 'Password must be at least 6 characters long'),
});

export const resetPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  token: z.string().min(1, 'Token is required'),
  newPassword: z.string().min(1, 'New Password is required').min(6, 'Password must be at least 6 characters long'),
  confirmPassword: z.string().min(1, 'Confirm Password is required').min(6, 'Password must be at least 6 characters long'),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, 'Old Password is required').min(6, 'Password must be at least 6 characters long'),
  newPassword: z.string().min(1, 'New Password is required').min(6, 'Password must be at least 6 characters long'),
  confirmPassword: z.string().min(1, 'Confirm Password is required').min(6, 'Password must be at least 6 characters long'),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});