import * as yup from 'yup';

export const weatherLogSchema = yup.object({
  _id: yup.string().required(),
  temperature: yup.string().required(),
  humidity: yup.string().required(),
  windSpeed: yup.string().required(),
  weatherCode: yup.string().required(),
  condition: yup.string().optional(),
  rain: yup.string().required(),
  timestamp: yup.string().required(),
  createdAt: yup.string().required(),
  updatedAt: yup.string().required(),
});

export const weatherLogsResponseSchema = yup.object({
  data: yup.array().of(weatherLogSchema).required(),
  total: yup.number().required(),
  page: yup.number().required(),
  limit: yup.number().required(),
  totalPages: yup.number().required(),
});

export const weatherInsightSchema = yup.object({
  summary: yup.object({
    totalRecords: yup.number().required(),
    dateRange: yup.object({
      from: yup.string().required(),
      to: yup.string().required(),
    }).required(),
  }).required(),
  temperature: yup.object({
    average: yup.string().required(),
    maximum: yup.string().required(),
    minimum: yup.string().required(),
  }).required(),
  humidity: yup.object({
    average: yup.string().required(),
  }).required(),
  conditions: yup.object({
    distribution: yup.object().required(),
    mostCommon: yup.string().required(),
  }).required(),
  recommendations: yup.array().of(yup.string().required()).required(),
});

export type WeatherLog = yup.InferType<typeof weatherLogSchema>;
export type WeatherLogsResponse = yup.InferType<typeof weatherLogsResponseSchema>;
export type WeatherInsight = yup.InferType<typeof weatherInsightSchema>;
