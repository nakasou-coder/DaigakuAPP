import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import {
  COURSE_COLORS,
  Course,
  CourseColor,
  DAYS_OF_WEEK,
  DayOfWeek,
  PERIOD_DEFINITIONS,
  PeriodNumber,
} from '../types/timetable';

interface CourseFormModalProps {
  mode: 'create' | 'edit';
  initialDay: DayOfWeek;
  initialPeriod: PeriodNumber;
  initialCourse?: Course;
  existingCourses: Course[];
  showSixthPeriod: boolean;
  showSaturday: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    instructor: string;
    room: string;
    day: DayOfWeek;
    period: PeriodNumber;
    credits: number;
    totalSessions: number;
    color: CourseColor;
  }) => void;
}

export function CourseFormModal({
  mode,
  initialDay,
  initialPeriod,
  initialCourse,
  existingCourses,
  showSixthPeriod,
  showSaturday,
  onClose,
  onSave,
}: CourseFormModalProps) {
  const [name, setName] = useState(initialCourse?.name ?? '');
  const [instructor, setInstructor] = useState(initialCourse?.instructor ?? '');
  const [room, setRoom] = useState(initialCourse?.room ?? '');
  const [day, setDay] = useState<DayOfWeek>(initialCourse?.day ?? initialDay);
  const [period, setPeriod] = useState<PeriodNumber>(
    initialCourse?.period ?? initialPeriod
  );
  const [credits, setCredits] = useState<number>(initialCourse?.credits ?? 2);
  const [totalSessions, setTotalSessions] = useState<number>(
    initialCourse?.totalSessions ?? 15
  );
  const [color, setColor] = useState<CourseColor>(
    initialCourse?.color ?? 'forest'
  );
  const [error, setError] = useState<string | null>(null);

  const availablePeriods = PERIOD_DEFINITIONS.filter(
    (p) => showSixthPeriod || p.period <= 5 || p.period === period
  );

  const conflictingCourse = existingCourses.find(
    (c) => c.day === day && c.period === period && c.id !== initialCourse?.id
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('科目名を入力してください。');
      return;
    }
    if (conflictingCourse) {
      setError(
        `このコマには既に「${conflictingCourse.name}」が登録されています。別の曜日・時限を選んでください。`
      );
      return;
    }
    onSave({
      name: name.trim(),
      instructor: instructor.trim(),
      room: room.trim(),
      day,
      period,
      credits: Math.max(0, Math.min(10, Number(credits) || 0)),
      totalSessions: Math.max(1, Math.min(30, Number(totalSessions) || 15)),
      color,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="course-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg max-h-full shadow-xl overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="course-modal-title" className="text-[16px] font-bold text-slate-900">
            {mode === 'create' ? '新しい授業を登録' : '授業情報を編集'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-[12.5px] font-medium text-red-800">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              科目名 <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="例: 情報処理演習"
              autoFocus
              className="w-full h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <div className="grid grid-cols-[1fr_1.7fr] gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                曜日
              </label>
              <select
                value={day}
                onChange={(e) => {
                  setDay(e.target.value as DayOfWeek);
                  setError(null);
                }}
                className="w-full h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#1B5E20]"
              >
                {DAYS_OF_WEEK.filter((d) => showSaturday || d.key !== 'sat' || initialDay === 'sat').map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.full}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                時限
              </label>
              <select
                value={period}
                onChange={(e) => {
                  setPeriod(Number(e.target.value) as PeriodNumber);
                  setError(null);
                }}
                className="w-full h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-[#1B5E20]"
              >
                {availablePeriods.map((p) => (
                  <option key={p.period} value={p.period}>
                    {p.label} {p.start}–{p.end}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                教室名
              </label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="例: 本館 401講義室"
                className="w-full h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                担当教員名
              </label>
              <input
                type="text"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                placeholder="例: 高橋 健太"
                className="w-full h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                単位数
              </label>
              <input
                type="number"
                min={0}
                max={10}
                step={1}
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
                className="w-full h-10 px-3 text-[13.5px] font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
                総授業回数（2/3基準の分母）
              </label>
              <input
                type="number"
                min={1}
                max={30}
                step={1}
                value={totalSessions}
                onChange={(e) => setTotalSessions(Number(e.target.value))}
                className="w-full h-10 px-3 text-[13.5px] font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-2">
              カラーラベル
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(COURSE_COLORS) as CourseColor[]).map((key) => {
                const c = COURSE_COLORS[key];
                const active = color === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setColor(key)}
                    className={`px-3 min-h-10 py-2 rounded-lg border text-[12px] font-medium flex items-center gap-2 transition-colors ${
                      active
                        ? 'border-[#1B5E20] bg-[#1B5E20]/8 text-slate-900 font-semibold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-xs shrink-0 ${c.dot}`} />
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-[13px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              キャンセル
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-[13px] font-semibold text-white bg-[#1B5E20] hover:bg-[#154A19] rounded-lg transition-colors"
            >
              {mode === 'create' ? '登録する' : '保存する'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
