// このアプリは2027年度から運用する。大学の2027年度の学事予定は未反映。
export const FIRST_FISCAL_YEAR = 2027;

export interface AcademicEvent {
  id: string;
  start: string;
  end?: string;
  label: string;
  noClass?: boolean;
}

// 4月始まりの年度。運用開始前は2027年度として扱う
export function fiscalYear(date: Date): number {
  const year = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return Math.max(FIRST_FISCAL_YEAR, year);
}

export const isBeforeStart = (now: Date) => now < new Date(FIRST_FISCAL_YEAR, 3, 1);

const toDate = (value: string) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function upcomingEvents(events: AcademicEvent[], now: Date) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return events
    .filter((e) => toDate(e.end ?? e.start) >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
    .map((e) => ({
      ...e,
      daysUntil: Math.max(0, Math.round((toDate(e.start).getTime() - today.getTime()) / 86_400_000)),
    }));
}

export function isNoClassDay(events: AcademicEvent[], now: Date): boolean {
  return upcomingEvents(events, now).some((e) => e.noClass && e.daysUntil === 0);
}

export function formatRange(e: AcademicEvent): string {
  const format = (value: string) => {
    const date = toDate(value);
    return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}（${'日月火水木金土'[date.getDay()]}）`;
  };
  return e.end ? `${format(e.start)}〜${format(e.end)}` : format(e.start);
}
