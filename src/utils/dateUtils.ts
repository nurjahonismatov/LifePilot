import type { Language, RepeatOption } from '../types';

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getOffsetDateKey(days: number, baseDate?: Date): string {
  const d = baseDate ? new Date(baseDate) : new Date();
  d.setDate(d.getDate() + days);
  return formatDateKey(d);
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

export function combineDateTimeIso(dateStr: string, timeStr: string): string {
  const d = parseDateKey(dateStr);
  const [hh, mm] = (timeStr || '09:00').split(':').map(Number);
  d.setHours(hh || 0, mm || 0, 0, 0);
  return d.toISOString();
}

export function isTaskOverdue(dateStr: string, timeStr: string, completed: boolean): boolean {
  if (completed) return false;
  const today = getTodayKey();
  if (dateStr < today) return true;
  if (dateStr === today && timeStr) {
    return timeStr < getCurrentTimeHHMM();
  }
  return false;
}

export function isWithinNextDays(dateStr: string, days: number): boolean {
  const today = getTodayKey();
  const limit = getOffsetDateKey(days);
  return dateStr >= today && dateStr <= limit;
}

export function getWeekDates(anchorKey: string): string[] {
  const d = parseDateKey(anchorKey);
  const day = d.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMonday);
  return Array.from({ length: 7 }, (_, i) => {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    return formatDateKey(cur);
  });
}

export function getMonthGrid(year: number, monthIndex: number): { dateKey: string; inMonth: boolean; dayNum: number }[] {
  const first = new Date(year, monthIndex, 1);
  const startDay = first.getDay();
  const offset = startDay === 0 ? 6 : startDay - 1; // Monday first
  const start = new Date(year, monthIndex, 1 - offset);
  const cells: { dateKey: string; inMonth: boolean; dayNum: number }[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    cells.push({
      dateKey: formatDateKey(d),
      inMonth: d.getMonth() === monthIndex,
      dayNum: d.getDate(),
    });
  }
  return cells;
}

export function advanceReminderDate(
  dateStr: string,
  repeat: RepeatOption,
  customIntervalDays: number
): string | null {
  if (repeat === 'none') return null;
  const d = parseDateKey(dateStr);
  switch (repeat) {
    case 'daily':
      d.setDate(d.getDate() + 1);
      break;
    case 'weekly':
      d.setDate(d.getDate() + 7);
      break;
    case 'monthly':
      d.setMonth(d.getMonth() + 1);
      break;
    case 'yearly':
      d.setFullYear(d.getFullYear() + 1);
      break;
    case 'custom': {
      const step = Math.max(1, Math.min(3650, customIntervalDays || 1));
      d.setDate(d.getDate() + step);
      break;
    }
    default:
      return null;
  }
  return formatDateKey(d);
}

export function computeStreak(completedDates: string[]): number {
  if (!completedDates.length) return 0;
  const set = new Set(completedDates);
  const today = getTodayKey();
  const yesterday = getOffsetDateKey(-1);
  let cursor = set.has(today) ? today : set.has(yesterday) ? yesterday : '';
  if (!cursor) return 0;
  let streak = 0;
  let d = parseDateKey(cursor);
  while (set.has(formatDateKey(d))) {
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function computeWeeklyCount(completedDates: string[]): number {
  const weekSet = new Set(getWeekDates(getTodayKey()));
  return completedDates.filter((d) => weekSet.has(d)).length;
}

const LOCALE_MAP: Record<Language, string> = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-US',
};

export function formatReadableDate(dateKey: string, lang: Language): string {
  const d = parseDateKey(dateKey);
  try {
    return new Intl.DateTimeFormat(LOCALE_MAP[lang], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return dateKey;
  }
}

export function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}
