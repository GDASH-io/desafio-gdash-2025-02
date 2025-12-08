import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup
    .string()
    .required('Email é obrigatório')
    .email('Email inválido'),
  password: yup
    .string()
    .required('Senha é obrigatória')
    .min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export type LoginFormData = yup.InferType<typeof loginSchema>;

export const authResponseSchema = yup.object({
  access_token: yup.string().required(),
  user: yup.object({
    id: yup.string().required(),
    email: yup.string().email().required(),
    name: yup.string().optional(),
  }).required(),
});

export type AuthResponse = yup.InferType<typeof authResponseSchema>;
