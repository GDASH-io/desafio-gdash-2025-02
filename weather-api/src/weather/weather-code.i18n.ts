import { WeatherCode } from "./weather-code.enum";

export const WeatherCodePtBr: Record<WeatherCode, string> = {
  [WeatherCode.CLEAR_SKY]: "Céu limpo",

  [WeatherCode.MAINLY_CLEAR]: "Principalmente limpo",
  [WeatherCode.PARTLY_CLOUDY]: "Parcialmente nublado",
  [WeatherCode.OVERCAST]: "Nublado",

  [WeatherCode.FOG]: "Névoa",
  [WeatherCode.DEPOSITING_RIME_FOG]: "Névoa com gelo",

  [WeatherCode.DRIZZLE_LIGHT]: "Garoa leve",
  [WeatherCode.DRIZZLE_MODERATE]: "Garoa moderada",
  [WeatherCode.DRIZZLE_DENSE]: "Garoa intensa",

  [WeatherCode.FREEZING_DRIZZLE_LIGHT]: "Garoa congelante leve",
  [WeatherCode.FREEZING_DRIZZLE_DENSE]: "Garoa congelante intensa",

  [WeatherCode.RAIN_SLIGHT]: "Chuva leve",
  [WeatherCode.RAIN_MODERATE]: "Chuva moderada",
  [WeatherCode.RAIN_HEAVY]: "Chuva forte",

  [WeatherCode.FREEZING_RAIN_LIGHT]: "Chuva congelante leve",
  [WeatherCode.FREEZING_RAIN_HEAVY]: "Chuva congelante forte",

  [WeatherCode.SNOW_SLIGHT]: "Nevando leve",
  [WeatherCode.SNOW_MODERATE]: "Nevando moderado",
  [WeatherCode.SNOW_HEAVY]: "Nevando forte",

  [WeatherCode.SNOW_GRAINS]: "Flocos de neve granulados",

  [WeatherCode.RAIN_SHOWERS_SLIGHT]: "Pancadas de chuva leves",
  [WeatherCode.RAIN_SHOWERS_MODERATE]: "Pancadas de chuva moderadas",
  [WeatherCode.RAIN_SHOWERS_VIOLENT]: "Pancadas de chuva intensas",

  [WeatherCode.SNOW_SHOWERS_SLIGHT]: "Pancadas de neve leves",
  [WeatherCode.SNOW_SHOWERS_HEAVY]: "Pancadas de neve fortes",

  [WeatherCode.THUNDERSTORM]: "Trovoadas",
  [WeatherCode.THUNDERSTORM_HAIL_SLIGHT]: "Tempestade com granizo leve",
  [WeatherCode.THUNDERSTORM_HAIL_HEAVY]: "Tempestade com granizo forte",
};
