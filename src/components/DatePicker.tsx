import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, X } from 'lucide-react';
import { AcademicEvent, formatRange } from '../data/academicCalendar';
import { toDateKey } from '../types/timetable';

interface DatePickerProps {
  value: string; // YYYY-MM-DD または空
  onChange: (value: string) => void;
  label: string;
  events: AcademicEvent[];
  emptyLabel?: string;
  className?: string;
}

const toDate = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export function DatePicker({ value, onChange, label, events, emptyLabel = '毎回', className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const now = new Date();
  const todayKey = toDateKey(now);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  const show = () => {
    const base = value ? toDate(value) : new Date();
    setMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    setOpen(true);
  };
  const pick = (next: string) => {
    onChange(next);
    setOpen(false);
  };
  const move = (step: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + step, 1));

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const offset = new Date(year, monthIndex, 1).getDay();
  const length = new Date(year, monthIndex + 1, 0).getDate();
  const keys = Array.from({ length }, (_, i) => toDateKey(new Date(year, monthIndex, i + 1)));
  const covers = (e: AcademicEvent, key: string) => e.start <= key && key <= (e.end ?? e.start);
  const monthEvents = events
    .filter((e) => e.start <= keys[keys.length - 1] && (e.end ?? e.start) >= keys[0])
    .sort((a, b) => a.start.localeCompare(b.start));

  const text = value
    ? (() => {
        const d = toDate(value);
        const y = d.getFullYear() === now.getFullYear() ? '' : `${d.getFullYear()}/`;
        return `${y}${d.getMonth() + 1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）`;
      })()
    : emptyLabel;

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={`${label}: ${text}`}
        aria-haspopup="dialog"
        className={`inline-flex items-center justify-between gap-1 text-left whitespace-nowrap ${className ?? ''}`}
      >
        <span>{text}</span>
        <CalendarDays className="w-3.5 h-3.5 shrink-0 text-slate-500" aria-hidden="true" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] bg-slate-900/40 flex items-center justify-center p-3" onClick={() => setOpen(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${label}を選ぶ`}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl w-full max-w-sm max-h-full overflow-y-auto shadow-xl p-3 sm:p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <button type="button" onClick={() => move(-1)} aria-label="前の月" className="w-10 h-10 rounded-lg hover:bg-slate-100 text-slate-600">‹</button>
                <span className="text-[15px] font-bold text-slate-900">{year}年{monthIndex + 1}月</span>
                <button type="button" onClick={() => move(1)} aria-label="次の月" className="w-10 h-10 rounded-lg hover:bg-slate-100 text-slate-600">›</button>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center">
                {[...'日月火水木金土'].map((w) => (
                  <span key={w} className="text-[11px] font-semibold text-slate-500 py-1">{w}</span>
                ))}
                {Array.from({ length: offset }, (_, i) => (
                  <span key={`blank-${i}`} />
                ))}
                {keys.map((key, i) => {
                  const marked = events.filter((e) => covers(e, key));
                  const tone = key === value
                    ? 'bg-[#1B5E20] text-white font-bold'
                    : marked.some((e) => e.noClass)
                      ? 'bg-red-50 text-red-700'
                      : marked.length > 0
                        ? 'bg-emerald-50 text-[#1B5E20] font-semibold'
                        : 'text-slate-800 hover:bg-slate-100';
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => pick(key)}
                      aria-label={`${monthIndex + 1}月${i + 1}日`}
                      aria-pressed={key === value}
                      className={`h-10 [@media(max-height:700px)]:h-8 rounded-lg text-[13px] tabular-nums ${tone} ${key === todayKey ? 'ring-2 ring-[#1B5E20]/50' : ''}`}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              {monthEvents.length > 0 && (
                <ul className="mt-3 border-t border-slate-100 pt-2 space-y-1 text-[12px] text-slate-700">
                  {monthEvents.map((e) => (
                    <li key={e.id}>
                      <span className={e.noClass ? 'text-red-700' : 'text-[#1B5E20]'}>●</span> {e.label}
                      <span className="text-slate-500"> {formatRange(e)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex justify-between gap-2">
                <button type="button" onClick={() => pick('')} className="px-3 min-h-10 py-1.5 text-[12px] font-semibold text-slate-600 bg-slate-100 rounded-lg">
                  {emptyLabel}にする
                </button>
                <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 px-3 min-h-10 py-1.5 text-[12px] font-semibold text-slate-600 rounded-lg hover:bg-slate-100">
                  <X className="w-3.5 h-3.5" />閉じる
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
