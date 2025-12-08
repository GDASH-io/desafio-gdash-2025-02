import type { WeatherResponse } from "../api/types";

interface Props {
  data: WeatherResponse;
}

export function WeatherCard({ data }: Props) {
  const c = data.current;

  return (
    <div style={{
      padding: 20,
      border: "1px solid #e2e2e2",
      borderRadius: 12,
      maxWidth: 320
    }}>
      <h2>Clima Atual</h2>

      <p>Temperatura: {c.temperature_2m}°C</p>
      <p>Sensação: {c.apparent_temperature}°C</p>
      <p>Umidade: {c.relative_humidity_2m}%</p>
      <p>Vento: {c.wind_speed_10m} km/h</p>
      <p>Chuva: {c.rain} mm</p>
      <small>Atualizado: {c.time}</small>
    </div>
  );
}