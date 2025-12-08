export function formatDate(date: string | Date, includeTime = true): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (includeTime) {
    return dateObj.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  
  return dateObj.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return dateObj.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getRelativeTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'agora mesmo';
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `há ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`;
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `há ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
  }
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `há ${diffInDays} dia${diffInDays > 1 ? 's' : ''}`;
}

export function getHoursDifference(date1: string | Date, date2: string | Date): number {
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2;
  
  return Math.abs(d1.getTime() - d2.getTime()) / (1000 * 60 * 60);
}

export function isWithinTimeRange(
  date: string | Date,
  range: 'all' | '24h' | '48h' | '72h' | '7d'
): boolean {
  if (range === 'all') return true;
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const cutoff = new Date(now);
  
  switch (range) {
    case '24h':
      cutoff.setHours(now.getHours() - 24);
      break;
    case '48h':
      cutoff.setHours(now.getHours() - 48);
      break;
    case '72h':
      cutoff.setHours(now.getHours() - 72);
      break;
    case '7d':
      cutoff.setDate(now.getDate() - 7);
      break;
  }
  
  return dateObj >= cutoff;
}
