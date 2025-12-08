export function formatNumber(value: number, decimals = 0): string {
  return value.toFixed(decimals);
}

export function formatTemperature(value: number, unit: 'C' | 'F' = 'C'): string {
  return `${formatNumber(value, 1)}°${unit}`;
}

export function formatPercentage(value: number): string {
  return `${formatNumber(value, 0)}%`;
}

export function formatWindSpeed(value: number): string {
  return `${formatNumber(value, 1)} km/h`;
}

export function formatPrecipitation(value: number): string {
  return `${formatNumber(value, 1)} mm`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}
