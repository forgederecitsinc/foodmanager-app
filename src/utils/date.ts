export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateKey: string, days: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function getWeekday(dateKey: string): number {
  return parseDateKey(dateKey).getDay();
}

export function formatReadableDate(dateKey: string): string {
  const today = getTodayKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  if (dateKey === addDays(today, 1)) return 'Tomorrow';
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function getMonthGridDays(year: number, monthIndex: number): string[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const gridStart = new Date(year, monthIndex, 1 - startOffset);
  const days: string[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    days.push(toDateKey(d));
  }
  return days;
}

export function getWeekDays(anchorDateKey: string): string[] {
  const anchor = parseDateKey(anchorDateKey);
  const day = anchor.getDay();
  const sunday = new Date(anchor);
  sunday.setDate(anchor.getDate() - day);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return toDateKey(d);
  });
}
