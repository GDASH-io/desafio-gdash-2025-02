export const weatherCodeToPtBr: Record<number, string> = {
  0: "Céu limpo",

  1: "Principalmente limpo",
  2: "Parcialmente nublado",
  3: "Encoberto",

  45: "Nevoeiro",
  48: "Nevoeiro com depósito de geada",

  51: "Garoa fraca",
  53: "Garoa moderada",
  55: "Garoa intensa",

  56: "Garoa congelante leve",
  57: "Garoa congelante intensa",

  61: "Chuva fraca",
  63: "Chuva moderada",
  65: "Chuva forte",

  66: "Chuva congelante leve",
  67: "Chuva congelante forte",

  71: "Neve leve",
  73: "Neve moderada",
  75: "Neve forte",

  77: "Grãos de neve",

  80: "Pancadas de chuva leves",
  81: "Pancadas de chuva moderadas",
  82: "Pancadas de chuva fortes",

  85: "Pancadas de neve leves",
  86: "Pancadas de neve fortes",

  95: "Trovoada",
  96: "Trovoada com granizo leve",
  99: "Trovoada com granizo forte",
};

export function translateWeather(code?: number, fallback?: string) {
  if (code == null) return fallback || "—";
  return weatherCodeToPtBr[code] || fallback || "—";
}
