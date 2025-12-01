export function getLastHours(h: number) {
  const now = new Date();
  const hours: {
    date: string
    hour: number
    label: string
    timestamp: Date
  }[] = [];

  for (let i = h; i >= 0; i--) {
    const d = new Date(now);
    d.setHours(now.getHours() - i, 0, 0, 0) // reset minutes

    hours.push({
      date: d.toISOString(),
      hour: d.getHours(),
      label: `${String(d.getHours()).padStart(2, "0")}h`,
      timestamp: d
    });
  }

  return hours
}