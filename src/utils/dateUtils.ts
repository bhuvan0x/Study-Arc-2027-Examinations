import { DayType, UserSettings, CalendarEvent } from '../types';

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function safeParseDateParts(dateStr?: string): [number, number, number] {
  const fallback = getTodayDateString().split('-').map(Number) as [number, number, number];
  if (!dateStr || typeof dateStr !== 'string') return fallback;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return fallback;
  return [parts[0], parts[1], parts[2]];
}

export function formatDateDisplay(dateStr: string): string {
  const [y, m, d] = safeParseDateParts(dateStr);
  const date = new Date(y, m - 1, d);
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${d}, ${y}`;
}

export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = safeParseDateParts(dateStr);
  const date = new Date(y, m - 1, d);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${d}`;
}

export function formatTime12h(timeStr: string): string {
  if (!timeStr) return '';
  const [hRaw, mRaw] = timeStr.split(':').map(Number);
  const h = Number.isFinite(hRaw) ? hRaw : 0;
  const m = Number.isFinite(mRaw) ? mRaw : 0;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function parseTimeToMinutes(timeStr: string): number {
  return timeStringToMinutes(timeStr);
}

export function formatDateShort(dateStr: string): string {
  const [y, m, d] = safeParseDateParts(dateStr);
  const date = new Date(y, m - 1, d);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[date.getMonth()]} ${d}`;
}

export function calculateDayNumber(startDateStr: string, targetDateStr: string): number {
  if (!startDateStr || !targetDateStr) return 1;
  const [sy, sm, sd] = safeParseDateParts(startDateStr);
  const [ty, tm, td] = safeParseDateParts(targetDateStr);

  const start = new Date(sy, sm - 1, sd);
  const target = new Date(ty, tm - 1, td);

  const diffTime = target.getTime() - start.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, diffDays + 1);
}

export function detectDayType(
  dateStr: string,
  settings: UserSettings | null,
  calendarEvents: CalendarEvent[] = []
): DayType {
  const event = calendarEvents.find((e) => e.date === dateStr);
  if (event) {
    if (event.type === 'HOLIDAY') return 'HOLIDAY';
    if (event.type === 'SCHOOL') return 'SCHOOL';
    if (event.type === 'CUSTOM') return 'CUSTOM';
  }

  const [y, m, d] = safeParseDateParts(dateStr);
  const date = new Date(y, m - 1, d);
  const dayOfWeek = date.getDay();

  const schoolDays = settings?.schoolDays ?? [1, 2, 3, 4, 5, 6];
  if (schoolDays.includes(dayOfWeek)) {
    return 'SCHOOL';
  }
  return 'HOLIDAY';
}

export function timeStringToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

export function minutesToTimeString(minutes: number): string {
  const safe = Number.isFinite(minutes) ? minutes : 0;
  const h = Math.floor(safe / 60) % 24;
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatMinutes(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return '0m';
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

export function isTimeInRange(startTimeStr: string, endTimeStr: string, currentMinutes: number): boolean {
  const start = timeStringToMinutes(startTimeStr);
  let end = timeStringToMinutes(endTimeStr);
  if (end < start) end += 1440;

  let cur = currentMinutes;
  if (cur < start && end >= 1440) cur += 1440;

  return cur >= start && cur < end;
}

export function getCurrentTimeMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

export function getCurrentTimeHHMMSS(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function addDaysToDate(dateStr: string, days: number): string {
  const [y, m, d] = safeParseDateParts(dateStr);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const ry = date.getFullYear();
  const rm = String(date.getMonth() + 1).padStart(2, '0');
  const rd = String(date.getDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}
