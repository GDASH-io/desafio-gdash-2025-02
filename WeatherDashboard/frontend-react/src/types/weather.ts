export type Weather = {
  _id: string;
  temperature: number;
  humidity: number;
  date: string;
  location: string;
  rain: number;
  rainProbability: number;
  windSpeed: number;
  clouds: number;
  createdAt: string;
  updatedAt: string;
};

export type WeatherApiResponse = {
  weatherEntries: Weather[];
  totalEntries: number;
  totalPages: number;
  page: number;
  limit: number;
};