export function getWeatherDescription(code: number): string {
  switch (code) {
    case 0: return 'Céu limpo';
    case 1: case 2: case 3: return 'Nublado';
    case 45: case 48: return 'Nevoeiro';
    case 51: case 53: case 55: return 'Chuvisco';
    case 61: case 63: case 65: return 'Chuva';
    case 71: case 73: case 75: return 'Neve';
    case 80: case 81: case 82: return 'Pancadas de Chuva';
    case 95: case 96: case 99: return 'Tempestade';
    default: return 'Desconhecido';
  }
}