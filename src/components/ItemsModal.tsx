import { X } from 'lucide-react';
import { AcademicEvent, FIRST_FISCAL_YEAR, fiscalYear, isNoClassDay } from '../data/academicCalendar';
import { Assignment, ChecklistItem, Course, DAYS_OF_WEEK, Year, getSemester, toDateKey } from '../types/timetable';

interface ItemsModalProps {
  now: Date;
  courses: Course[];
  events: AcademicEvent[];
  currentYear: Year;
  onToggle: (courseId: string, itemId: string) => void;
  onToggleAssignment: (courseId: string, assignmentId: string) => void;
  onClose: () => void;
}

type Entry =
  | { course: Course; item: ChecklistItem; weekly: boolean; task?: undefined }
  | { course: Course; task: Assignment; item?: undefined };

// 課題の締切、日付指定の持ち物、毎回の持ち物（授業がある向こう7日分）を日付順にまとめる
function buildSchedule({ now, courses, events, currentYear }: ItemsModalProps) {
  const days = new Map<string, Entry[]>();
  const add = (key: string, entry: Entry) => days.set(key, [...(days.get(key) ?? []), entry]);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const todayKey = toDateKey(today);
  for (const course of courses) {
    // 期限切れの未提出課題は残し、提出済みは今日以降の分だけ出す
    for (const task of course.assignments ?? []) {
      if (!task.due) {
        if (!task.done) add('none', { course, task });
      } else if (task.due >= todayKey || !task.done) {
        add(task.due, { course, task });
      }
    }
    for (const item of course.checklist) {
      if (item.date && item.date >= todayKey) add(item.date, { course, item, weekly: false });
    }
  }

  const start = new Date(Math.max(today.getTime(), new Date(FIRST_FISCAL_YEAR, 3, 1).getTime()));
  for (let i = 0; i < 7; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    if (isNoClassDay(events, date)) continue;
    const year = Math.min(4, currentYear + fiscalYear(date) - fiscalYear(now));
    for (const course of courses) {
      const day = DAYS_OF_WEEK.find((d) => d.key === course.day);
      if (day?.jsDay !== date.getDay() || course.year !== year || course.semester !== getSemester(date)) continue;
      for (const item of course.checklist) {
        if (!item.date) add(toDateKey(date), { course, item, weekly: true });
      }
    }
  }
  return [...days.entries()].sort(([a], [b]) => a.localeCompare(b));
}

export function ItemsModal(props: ItemsModalProps) {
  const { now, onToggle, onToggleAssignment, onClose } = props;
  const schedule = buildSchedule(props);
  const todayKey = toDateKey(now);
  const tomorrowKey = toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));

  const label = (key: string) => {
    if (key === 'none') return '期限のない課題';
    const [y, m, d] = key.split('-').map(Number);
    const text = `${m}/${d}（${'日月火水木金土'[new Date(y, m - 1, d).getDay()]}）`;
    if (key < todayKey) return `期限切れ ${text}`;
    return key === todayKey ? `今日 ${text}` : key === tomorrowKey ? `明日 ${text}` : text;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-labelledby="items-title">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-full shadow-xl flex flex-col">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 id="items-title" className="text-[16px] font-bold">持ち物と課題の日程</h2>
          <button type="button" onClick={onClose} aria-label="閉じる" className="p-3 -m-2 text-slate-500 hover:bg-slate-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          {schedule.length === 0 && (
            <p className="text-[13px] text-slate-500">
              表示できる持ち物や課題はありません。授業を選んで登録してください。
            </p>
          )}
          {schedule.map(([key, entries]) => (
            <section key={key}>
              <h3 className="text-[14px] font-bold text-[#1B5E20] mb-1">{label(key)}</h3>
              <ul className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {entries.map((entry) => {
                  const { course, task, item } = entry;
                  const done = task ? task.done : item!.checked;
                  return (
                    <li key={`${course.id}-${task ? task.id : item!.id}`}>
                      <label className="flex items-center gap-2.5 px-3 py-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={done}
                          onChange={() => (task ? onToggleAssignment(course.id, task.id) : onToggle(course.id, item!.id))}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="min-w-0">
                          <span className={`block text-[13px] break-words [text-wrap:pretty] ${done ? 'line-through text-slate-400' : 'font-medium text-slate-800'}`}>
                            {task && <span className="mr-1.5 px-1.5 rounded bg-amber-100 text-amber-900 text-[11px] font-bold">課題</span>}
                            {task ? task.title : item!.label}
                          </span>
                          <span className="block text-[11.5px] text-slate-500">
                            {course.period}限 {course.name}
                            {entry.item && entry.weekly ? ' · 毎回' : ''}
                          </span>
                        </span>
                      </label>
                      {task?.url && (
                        <a
                          href={task.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block pl-9.5 pr-3 py-2.5 -mt-1 text-[12px] font-semibold text-[#1B5E20] underline underline-offset-2"
                        >
                          リンクを開く
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <p className="text-[11.5px] text-slate-500">
            日付のない持ち物は「毎回」として、{FIRST_FISCAL_YEAR}年4月以降の授業日に表示します。
          </p>
        </div>
      </div>
    </div>
  );
}
