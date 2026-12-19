import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { Assignment, Course, normalizeUrl, toDateKey } from '../types/timetable';
import { DatePicker } from './DatePicker';
import { AcademicEvent } from '../data/academicCalendar';

interface AssignmentListProps {
  course: Course;
  events: AcademicEvent[];
  onChange: (courseId: string, update: (list: Assignment[]) => Assignment[]) => void;
}

const dateClass = 'bg-white border border-slate-200 rounded py-1 px-2 text-[12px]';

export function AssignmentList({ course, events, onChange }: AssignmentListProps) {
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  const [url, setUrl] = useState('');
  const [editing, setEditing] = useState<{ id: string; url: string } | null>(null);
  const urlError = url.trim() !== '' && !normalizeUrl(url);
  const list = course.assignments ?? [];
  const todayKey = toDateKey(new Date());

  const add = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || urlError) return;
    const id = `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    onChange(course.id, (prev) => [...prev, { id, title: trimmed, url: normalizeUrl(url), due: due || undefined, done: false }]);
    setTitle('');
    setDue('');
    setUrl('');
  };

  const update = (id: string, patch: Partial<Assignment>) =>
    onChange(course.id, (prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));

  return (
    <div className="p-5 border-t border-slate-200/80 flex flex-col gap-3">
      <div className="flex items-center gap-1.5">
        <BookOpen className="w-4 h-4 text-[#1B5E20]" aria-hidden="true" />
        <h3 className="text-[13px] font-bold text-slate-900">課題</h3>
        <span className="text-[11px] text-slate-500">（未提出 {list.filter((a) => !a.done).length}件）</span>
      </div>

      <form onSubmit={add} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="例: レポート提出、発表準備..."
          aria-label="課題の内容"
          className="w-full h-9 px-3 text-[13px] bg-slate-50 border border-slate-200 rounded-lg"
        />
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="URL（任意）"
          aria-label="課題のURL"
          aria-invalid={urlError}
          className="w-full h-9 px-3 text-[13px] bg-slate-50 border border-slate-200 rounded-lg"
        />
        {urlError && <p className="w-full text-[11px] text-red-700">URLの形式を確認してください。</p>}
        <div className="flex-1 min-w-0 flex items-center gap-1.5 text-[12px] text-slate-600 whitespace-nowrap">
          締切
          <DatePicker value={due} onChange={setDue} label="締切" emptyLabel="期限なし" events={events} className={`flex-1 min-w-0 h-9 ${dateClass}`} />
        </div>
        <button
          type="submit"
          disabled={!title.trim() || urlError}
          className="h-9 px-3.5 text-[12px] font-semibold text-white bg-[#1B5E20] disabled:opacity-40 rounded-lg shrink-0"
        >
          課題を追加
        </button>
      </form>

      {list.length > 0 && (
        <ul className="divide-y divide-slate-100 border border-slate-200/80 rounded-lg">
          {[...list]
            .sort((a, b) => Number(a.done) - Number(b.done) || (a.due ?? '9').localeCompare(b.due ?? '9'))
            .map((a) => {
              const overdue = !a.done && !!a.due && a.due < todayKey;
              return (
                <li key={a.id} className="px-3 py-2.5 space-y-1.5">
                  <div className="flex items-start gap-2.5">
                    <label className="flex items-start gap-2.5 flex-1 min-w-0 cursor-pointer">
                      <input type="checkbox" checked={a.done} onChange={() => update(a.id, { done: !a.done })} className="mt-0.5 w-4 h-4 shrink-0" />
                      <span className={`text-[13px] break-words min-w-0 ${a.done ? 'line-through text-slate-400' : 'font-medium text-slate-800'}`}>
                        {a.title}
                      </span>
                    </label>
                    <button type="button" aria-label={`${a.title}を削除`} onClick={() => onChange(course.id, (prev) => prev.filter((x) => x.id !== a.id))} className="w-10 h-10 -mt-2 -mr-2 flex items-center justify-center text-slate-400 hover:text-red-600 shrink-0">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="pl-6.5 flex items-center gap-2">
                    <DatePicker value={a.due ?? ''} onChange={(value) => update(a.id, { due: value || undefined })} label={`${a.title}の締切`} emptyLabel="期限なし" events={events} className={dateClass} />
                    {overdue && <span className="text-[11px] font-semibold text-red-700">期限切れ</span>}
                  </div>
                  <div className="pl-6.5 flex flex-wrap items-center gap-2 text-[12px]">
                    {editing?.id === a.id ? (
                      <form
                        className="w-full flex items-center gap-1.5"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (editing.url.trim() && !normalizeUrl(editing.url)) return;
                          update(a.id, { url: normalizeUrl(editing.url) });
                          setEditing(null);
                        }}
                      >
                        <input
                          type="text"
                          inputMode="url"
                          autoFocus
                          value={editing.url}
                          onChange={(e) => setEditing({ id: a.id, url: e.target.value })}
                          aria-label={`${a.title}のURL`}
                          placeholder="URL（空欄で削除）"
                          className="flex-1 min-w-0 h-8 px-2 bg-slate-50 border border-slate-200 rounded"
                        />
                        <button
                          type="submit"
                          disabled={editing.url.trim() !== '' && !normalizeUrl(editing.url)}
                          className="h-8 px-2.5 font-semibold text-white bg-[#1B5E20] rounded disabled:opacity-40"
                        >
                          保存
                        </button>
                      </form>
                    ) : (
                      <>
                        {a.url && (
                          <a href={a.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#1B5E20] underline underline-offset-2">
                            リンクを開く<ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                        <button type="button" onClick={() => setEditing({ id: a.id, url: a.url ?? '' })} className="text-slate-500 hover:text-slate-800">
                          {a.url ? 'URLを編集' : '＋URLを追加'}
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
        </ul>
      )}
    </div>
  );
}
