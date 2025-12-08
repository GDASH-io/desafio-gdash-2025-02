export interface DataWeatherProps {
  _id: string;
  location: string;
  temp_c: number;
  source: string;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
  humidity?: number;
  windSpeed?: number;
  windDirection?: number;
  windGusts?: number;
  weatherCode?: number;
  summary?: string;
  recommendation?: string;
  precipitationProbabilityDaily?: string;
  precipitationProbabilityHourly?: string;
}

export interface UserProps {
  _id?: string
  name: string
  email: string
  password?: string
  createdAt?: string
}