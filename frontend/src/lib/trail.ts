/** One stage as GET /api/trail and GET /api/students/:id give it. */
export interface Stage {
  number: number;
  meetingAt: string | null;
  task: string;
  callUrl: string;
  attended: boolean;
  delivered: boolean;
  submission: string | null;
  checks: number[];
  quiz: number[];
  scores: number[];
  feedback: string;
  done: boolean;
}

export const CRITERIA = ['Resolução', 'Código', 'Comunicação', 'Design', 'Histórias', 'Inglês'];

const part = (iso: string, options: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString('pt-BR', options).replaceAll('.', '');
export const dayOfMonth = (iso: string) => part(iso, { day: '2-digit' });
export const weekdayMonth = (iso: string) => `${part(iso, { weekday: 'short' })} · ${part(iso, { month: 'short' })}`;
export const shortDate = (iso: string) => `${part(iso, { weekday: 'short' })} ${part(iso, { day: 'numeric' })} ${part(iso, { month: 'short' })}`;
export const hour = (iso: string) => part(iso, { hour: '2-digit', minute: '2-digit' });
export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

/** ISO -> the local value of <input type="datetime-local">. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

/** A calendar file (.ics) for a one-hour meeting. */
export function calendarFile(title: string, iso: string, url: string): string {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '');
  const start = new Date(iso).getTime();
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Trilha//PT', 'BEGIN:VEVENT', `UID:${stamp(start)}@trilha`, `DTSTAMP:${stamp(start)}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 3_600_000)}`, `SUMMARY:Trilha: ${title}`, ...(url ? [`URL:${url}`] : []), 'END:VEVENT', 'END:VCALENDAR'];
  return lines.join('\r\n');
}

export function addToCalendar(title: string, iso: string, url: string): void {
  const link = document.createElement('a');
  link.href = `data:text/calendar;charset=utf-8,${encodeURIComponent(calendarFile(title, iso, url))}`;
  link.download = 'trilha.ics';
  link.click();
}

export const PANEL = 'rounded-[18px] border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-7';
export const FIELD = 'w-full rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-3 text-[var(--text)]';
