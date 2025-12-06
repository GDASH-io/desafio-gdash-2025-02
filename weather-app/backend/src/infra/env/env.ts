import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.coerce.number().default(3003),
  MONGODB_URI: z.string().url(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  DEFAULT_USER_EMAIL: z.string().email(),
  DEFAULT_USER_PASSWORD: z.string().min(6),
});

export type Env = z.infer<typeof envSchema>;
