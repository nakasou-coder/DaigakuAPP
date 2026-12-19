export type DayOfWeek = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export type PeriodNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type CourseColor =
  | 'forest'
  | 'teal'
  | 'indigo'
  | 'amber'
  | 'slate'
  | 'rose';

export interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
  date?: string; // YYYY-MM-DD。未設定なら毎回持っていく
}

// 端末の時刻での YYYY-MM-DD
export function toDateKey(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export interface Assignment {
  id: string;
  title: string;
  url?: string; // http(s)のリンク
  due?: string; // YYYY-MM-DD
  done: boolean;
}

// 未提出の課題を締切順に並べる（期限なしは最後）
export function pendingAssignments(courses: Course[]) {
  return courses
    .flatMap((course) => (course.assignments ?? []).filter((a) => !a.done).map((assignment) => ({ course, assignment })))
    .sort((a, b) => (a.assignment.due ?? '9').localeCompare(b.assignment.due ?? '9'));
}

// http・https以外は受け付けない。「example.com」のような入力は https を補う
export function normalizeUrl(input: string): string | undefined {
  const text = input.trim();
  if (!text) return undefined;
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.')
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}

export type Semester = 'spring' | 'fall';

export const SEMESTER_LABELS: Record<Semester, string> = { spring: '春学期', fall: '秋学期' };

// 春学期は4〜9月、秋学期は10〜3月
export function getSemester(date: Date): Semester {
  // 2027年度の運用開始前は春学期を表示する
  if (date < new Date(2027, 3, 1)) return 'spring';
  const month = date.getMonth() + 1;
  return month >= 4 && month <= 9 ? 'spring' : 'fall';
}

export type Year = 1 | 2 | 3 | 4;
export const YEARS: Year[] = [1, 2, 3, 4];

export type Grade = '秀' | '優' | '良' | '可' | '不可';
export const GRADE_POINTS: Record<Grade, number> = { 秀: 4, 優: 3, 良: 2, 可: 1, 不可: 0 };

// 不可は授業ページにGPの記載がないため0点として計算する
export function calculateGrades(courses: Course[]) {
  let graded = 0;
  let points = 0;
  let earned = 0;
  for (const c of courses) {
    if (!c.grade) continue;
    graded += c.credits;
    points += GRADE_POINTS[c.grade] * c.credits;
    if (c.grade !== '不可') earned += c.credits;
  }
  return { gpa: graded > 0 ? (points / graded).toFixed(2) : '—', earned };
}

export interface Course {
  grade?: Grade;
  year?: Year;
  semester?: Semester;
  id: string;
  name: string;
  instructor: string;
  room: string;
  day: DayOfWeek;
  period: PeriodNumber;
  credits: number;
  totalSessions: number;
  attended: number;
  lates: number;
  absences: number;
  color: CourseColor;
  checklist: ChecklistItem[];
  assignments?: Assignment[];
}

export interface AppSettings {
  currentYear: Year;
  yearSetIn: number; // currentYearを選んだ年度
  showSixthPeriod: boolean;
  showSaturday: boolean;
  lateThreeEqualsAbsence: boolean;
  maxCreditsCap: number;
}

export interface PeriodDefinition {
  period: PeriodNumber;
  label: string;
  start: string;
  end: string;
  startMinutes: number;
  endMinutes: number;
}

export const DAYS_OF_WEEK: { key: DayOfWeek; short: string; full: string; jsDay: number }[] = [
  { key: 'mon', short: '月', full: '月曜', jsDay: 1 },
  { key: 'tue', short: '火', full: '火曜', jsDay: 2 },
  { key: 'wed', short: '水', full: '水曜', jsDay: 3 },
  { key: 'thu', short: '木', full: '木曜', jsDay: 4 },
  { key: 'fri', short: '金', full: '金曜', jsDay: 5 },
  { key: 'sat', short: '土', full: '土曜', jsDay: 6 },
];

export const PERIOD_DEFINITIONS: PeriodDefinition[] = [
  { period: 1, label: '1限', start: '09:00', end: '10:30', startMinutes: 9 * 60, endMinutes: 10 * 60 + 30 },
  { period: 2, label: '2限', start: '10:40', end: '12:10', startMinutes: 10 * 60 + 40, endMinutes: 12 * 60 + 10 },
  { period: 3, label: '3限', start: '13:00', end: '14:30', startMinutes: 13 * 60, endMinutes: 14 * 60 + 30 },
  { period: 4, label: '4限', start: '14:40', end: '16:10', startMinutes: 14 * 60 + 40, endMinutes: 16 * 60 + 10 },
  { period: 5, label: '5限', start: '16:20', end: '17:50', startMinutes: 16 * 60 + 20, endMinutes: 17 * 60 + 50 },
  { period: 6, label: '6限', start: '18:00', end: '19:30', startMinutes: 18 * 60, endMinutes: 19 * 60 + 30 },
];

export const COURSE_COLORS: Record<
  CourseColor,
  {
    name: string;
    dot: string;
    cardBg: string;
    cardBorder: string;
    activeRing: string;
    accentText: string;
  }
> = {
  forest: {
    name: 'グリーン',
    dot: 'bg-[#1B5E20]',
    cardBg: 'bg-[#F3F8F4]',
    cardBorder: 'border-[#C8DFCA]',
    activeRing: 'ring-2 ring-[#1B5E20] border-[#1B5E20]',
    accentText: 'text-[#1B5E20]',
  },
  teal: {
    name: 'ティール',
    dot: 'bg-teal-700',
    cardBg: 'bg-teal-50/70',
    cardBorder: 'border-teal-200',
    activeRing: 'ring-2 ring-teal-700 border-teal-700',
    accentText: 'text-teal-800',
  },
  indigo: {
    name: 'インディゴ',
    dot: 'bg-indigo-700',
    cardBg: 'bg-indigo-50/70',
    cardBorder: 'border-indigo-200',
    activeRing: 'ring-2 ring-indigo-700 border-indigo-700',
    accentText: 'text-indigo-800',
  },
  amber: {
    name: 'アンバー',
    dot: 'bg-amber-700',
    cardBg: 'bg-amber-50/70',
    cardBorder: 'border-amber-200',
    activeRing: 'ring-2 ring-amber-700 border-amber-700',
    accentText: 'text-amber-900',
  },
  slate: {
    name: 'スレート',
    dot: 'bg-slate-700',
    cardBg: 'bg-slate-100/80',
    cardBorder: 'border-slate-300',
    activeRing: 'ring-2 ring-slate-700 border-slate-700',
    accentText: 'text-slate-800',
  },
  rose: {
    name: 'ローズ',
    dot: 'bg-rose-700',
    cardBg: 'bg-rose-50/70',
    cardBorder: 'border-rose-200',
    activeRing: 'ring-2 ring-rose-700 border-rose-700',
    accentText: 'text-rose-800',
  },
};

export type AttendanceStatusLevel = 'safe' | 'warning' | 'danger';

export interface AttendanceStats {
  requiredAttendance: number;
  maxAllowedAbsences: number;
  latePenaltyAbsences: number;
  effectiveAbsences: number;
  effectiveAttended: number;
  remainingAbsences: number;
  conductedSessions: number;
  attendanceRate: number | null;
  progressPercent: number;
  requiredPercent: number;
  statusLevel: AttendanceStatusLevel;
  shortBadgeLabel: string;
  detailStatusLabel: string;
}

export function calculateAttendanceStats(
  course: Course,
  lateThreeEqualsAbsence: boolean
): AttendanceStats {
  const total = Math.max(1, course.totalSessions);
  const requiredAttendance = Math.ceil((total * 2) / 3);
  const maxAllowedAbsences = Math.max(0, total - requiredAttendance);
  const latePenaltyAbsences = lateThreeEqualsAbsence ? Math.floor(course.lates / 3) : 0;
  const effectiveAbsences = course.absences + latePenaltyAbsences;
  const remainingAbsences = maxAllowedAbsences - effectiveAbsences;
  const conductedSessions = course.attended + course.lates + course.absences;

  const effectiveAttended = Math.max(0, course.attended + course.lates - latePenaltyAbsences);
  const attendanceRate =
    conductedSessions > 0
      ? Math.max(0, Math.min(100, Math.round((effectiveAttended / conductedSessions) * 100)))
      : null;

  const progressPercent = Math.min(100, Math.round((effectiveAttended / total) * 100));
  const requiredPercent = Math.min(100, Math.round((requiredAttendance / total) * 100));

  let statusLevel: AttendanceStatusLevel = 'safe';
  let shortBadgeLabel = `あと${remainingAbsences}回休める`;
  let detailStatusLabel = `余裕あり（あと${remainingAbsences}回欠席可能）`;

  if (remainingAbsences === 1) {
    statusLevel = 'warning';
    shortBadgeLabel = '残り1回';
    detailStatusLabel = '注意：残り1回でボーダー到達';
  } else if (remainingAbsences === 0) {
    statusLevel = 'danger';
    shortBadgeLabel = 'あと0回';
    detailStatusLabel = 'ボーダー到達（これ以上休めません）';
  } else if (remainingAbsences < 0) {
    statusLevel = 'danger';
    const over = Math.abs(remainingAbsences);
    shortBadgeLabel = `超過 (-${over})`;
    detailStatusLabel = `欠席上限を超過（${over}回オーバー）`;
  }

  return {
    requiredAttendance,
    maxAllowedAbsences,
    latePenaltyAbsences,
    effectiveAbsences,
    effectiveAttended,
    remainingAbsences,
    conductedSessions,
    attendanceRate,
    progressPercent,
    requiredPercent,
    statusLevel,
    shortBadgeLabel,
    detailStatusLabel,
  };
}

export interface CurrentTimeInfo {
  dayKey: DayOfWeek | null;
  dayFullLabel: string;
  timeString: string;
  currentPeriod: PeriodDefinition | null;
  nextPeriod: PeriodDefinition | null;
  minutesNow: number;
}

export function getCurrentPeriodTime(date: Date, showSixthPeriod: boolean): CurrentTimeInfo {
  const jsDay = date.getDay();
  const dayObj = DAYS_OF_WEEK.find((d) => d.jsDay === jsDay) ?? null;
  const dayNames = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];
  const dayFullLabel = dayNames[jsDay];

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const minutesNow = hours * 60 + minutes;
  const timeString = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

  const activePeriods = PERIOD_DEFINITIONS.filter((p) => showSixthPeriod || p.period <= 5);

  if (!dayObj) {
    return {
      dayKey: null,
      dayFullLabel,
      timeString,
      currentPeriod: null,
      nextPeriod: null,
      minutesNow,
    };
  }

  const currentPeriod =
    activePeriods.find((p) => minutesNow >= p.startMinutes && minutesNow <= p.endMinutes) ?? null;

  const nextPeriod = !currentPeriod
    ? activePeriods.find((p) => minutesNow < p.startMinutes) ?? null
    : null;

  return {
    dayKey: dayObj.key,
    dayFullLabel,
    timeString,
    currentPeriod,
    nextPeriod,
    minutesNow,
  };
}
