import * as yup from 'yup';

export const createUserSchema = yup.object({
  email: yup
    .string()
    .required('Email é obrigatório')
    .email('Email inválido'),
  password: yup
    .string()
    .required('Senha é obrigatória')
    .min(6, 'Senha deve ter no mínimo 6 caracteres'),
  name: yup.string().optional(),
});

export const updateUserSchema = yup.object({
  email: yup.string().email('Email inválido').optional(),
  password: yup
    .string()
    .min(6, 'Senha deve ter no mínimo 6 caracteres')
    .optional(),
  name: yup.string().optional(),
  isActive: yup.boolean().optional(),
});

export const userSchema = yup.object({
  _id: yup.string().required(),
  email: yup.string().email().required(),
  name: yup.string().optional(),
  isActive: yup.boolean().required(),
  createdAt: yup.string().required(),
  updatedAt: yup.string().required(),
});

export type CreateUserFormData = yup.InferType<typeof createUserSchema>;
export type UpdateUserFormData = yup.InferType<typeof updateUserSchema>;
export type User = yup.InferType<typeof userSchema>;

