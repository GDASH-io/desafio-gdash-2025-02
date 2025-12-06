import { z } from 'zod';

export const registerUserBodySchema = z.object({
  name: z.string().min(3, { message: 'Nome deve ter no mínimo 3 caracteres' }),
  email: z.string().email({ message: 'Email inválido' }),
  password: z
    .string()
    .min(6, { message: 'Senha deve ter no mínimo 6 caracteres' }),
});

export const updateUserBodySchema = z.object({
  name: z
    .string()
    .min(3, { message: 'Nome deve ter no mínimo 3 caracteres' })
    .optional(),
  email: z.string().email({ message: 'Email inválido' }).optional(),
  password: z
    .string()
    .min(6, { message: 'Senha deve ter no mínimo 6 caracteres' })
    .optional()
    .or(z.literal('')),
});

export const userIdParamSchema = z.object({
  id: z.string().uuid({ message: 'ID inválido' }).or(z.string().min(1)),
});

export type RegisterUserBodySchema = z.infer<typeof registerUserBodySchema>;
export type UpdateUserBodySchema = z.infer<typeof updateUserBodySchema>;
export type UserIdParamSchema = z.infer<typeof userIdParamSchema>;
