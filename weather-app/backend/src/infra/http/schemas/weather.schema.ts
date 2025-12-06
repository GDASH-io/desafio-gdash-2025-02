import { z } from 'zod';

export const createWeatherLogBodySchema = z.object({
  location: z.string().min(1, 'Localização é obrigatória'),
  latitude: z.coerce
    .number()
    .min(-90, 'Latitude deve estar entre -90 e 90')
    .max(90, 'Latitude deve estar entre -90 e 90'),
  longitude: z.coerce
    .number()
    .min(-180, 'Longitude deve estar entre -180 e 180')
    .max(180, 'Longitude deve estar entre -180 e 180'),
  temperature: z.coerce.number(),
  humidity: z.coerce
    .number()
    .min(0, 'Umidade deve estar entre 0 e 100')
    .max(100, 'Umidade deve estar entre 0 e 100'),
  windSpeed: z.coerce
    .number()
    .min(0, 'Velocidade do vento não pode ser negativa'),
  weatherCondition: z.string().min(1, 'Condição climática é obrigatória'),
  rainProbability: z.coerce
    .number()
    .min(0, 'Probabilidade de chuva deve estar entre 0 e 100')
    .max(100, 'Probabilidade de chuva deve estar entre 0 e 100')
    .optional(),
  timestamp: z.string().transform((val) => {
    if (!val.endsWith('Z') && !val.includes('+') && !val.includes('-', 10)) {
      return new Date(val + 'Z');
    }
    return new Date(val);
  }),
});

export const getWeatherLogsQuerySchema = z.object({
  startDate: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  endDate: z
    .string()
    .transform((val) => new Date(val))
    .optional(),
  location: z.string().optional(),
});

export type CreateWeatherLogBodySchema = z.infer<
  typeof createWeatherLogBodySchema
>;
export type GetWeatherLogsQuerySchema = z.infer<
  typeof getWeatherLogsQuerySchema
>;
