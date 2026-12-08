/** One stage as GET /api/trail and GET /api/students/:id give it. */
export interface Stage {
  number: number;
  meetingAt: string | null;
  task: string;
  attended: boolean;
  submission: string | null;
  done: boolean;
}

export const formatMeeting = (iso: string): string => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'full', timeStyle: 'short' });

/** ISO -> the local value of <input type="datetime-local">. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export const PANEL = 'rounded-[18px] border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-7';
export const FIELD = 'w-full rounded-[10px] border border-[var(--line)] bg-[var(--bg)] p-3 text-[var(--text)]';
