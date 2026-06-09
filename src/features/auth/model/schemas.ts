import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().min(1, "Обов'язкове поле"),

  password: z
    .string()
    .min(6, 'Пароль мінімум 6 символів'),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .min(2, "Введіть повне ім'я"),

  email: z
    .string()
    .email('Некоректний email'),

  password: z
    .string()
    .min(6, 'Пароль мінімум 6 символів'),
});

export type LoginFormValues =
  z.infer<typeof loginSchema>;

export type RegisterFormValues =
  z.infer<typeof registerSchema>;