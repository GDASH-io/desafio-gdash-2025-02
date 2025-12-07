export interface WeatherLog {
  _id: string;
  city: string;
  temp: number;
  humidity: number;
  condition: string;
  wind_speed: number;
  timestamp: number;
}

export interface InsightData {
  ai_response: {
    resumo: string;
    recomendacao: string;
    alerta: string | null;
  };
  source: string;
}
