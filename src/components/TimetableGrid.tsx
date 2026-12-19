import { useState } from 'react';
import { ArrowRight, Backpack, Plus, Trash2 } from 'lucide-react';
import {
  AppSettings,
  COURSE_COLORS,
  Course,
  CurrentTimeInfo,
  DAYS_OF_WEEK,
  DayOfWeek,
  SEMESTER_LABELS,
  Semester,
  Year,
  PERIOD_DEFINITIONS,
  PeriodNumber,
  calculateAttendanceStats,
} from '../types/timetable';
import { pendingAssignments, toDateKey } from '../types/timetable';
import { upcomingEvents } from '../data/academicCalendar';

interface TimetableGridProps {
  courses: Course[];
  nextEvent?: ReturnType<typeof upcomingEvents>[number];
  onOpenCalendar: () => void;
  year: Year;
  semester: Semester;
  selectedCourseId: string | null;
  settings: AppSettings;
  timeInfo: CurrentTimeInfo;
  onSelectCourse: (courseId: string) => void;
  onClickEmptySlot: (day: DayOfWeek, period: PeriodNumber) => void;
  onClearAllCourses: () => void;
}

export function TimetableGrid({
  courses,
  nextEvent,
  onOpenCalendar,
  year,
  semester,
  selectedCourseId,
  settings,
  timeInfo,
  onSelectCourse,
  onClickEmptySlot,
  onClearAllCourses,
}: TimetableGridProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const visiblePeriods = PERIOD_DEFINITIONS.filter(
    (p) => settings.showSixthPeriod || p.period <= 5
  );
  const days = DAYS_OF_WEEK.filter((d) => settings.showSaturday || d.key !== 'sat');
  const columns = settings.showSaturday
    ? 'grid-cols-[44px_repeat(6,minmax(0,1fr))] md:grid-cols-[60px_repeat(6,minmax(0,1fr))]'
    : 'grid-cols-[44px_repeat(5,minmax(0,1fr))] md:grid-cols-[60px_repeat(5,minmax(0,1fr))]';
  const hiddenSaturday = settings.showSaturday ? 0 : courses.filter((c) => c.day === 'sat').length;

  const findCourse = (day: DayOfWeek, period: PeriodNumber) =>
    courses.find((c) => c.day === day && c.period === period);

  return (
    <section
      aria-label="1週間時間割グリッド"
      className="bg-white border border-slate-200/90 rounded-xl flex-1 min-h-0 flex flex-col overflow-hidden"
    >
      {/* Workspace Toolbar */}
      <div className="px-2 sm:px-3 py-1.5 sm:py-2 border-b border-slate-200/80 flex items-center justify-between gap-2 bg-white">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[13px] font-bold text-slate-800 whitespace-nowrap">
            {year}年 {SEMESTER_LABELS[semester]}
          </span>
          <span className="hidden sm:inline text-[12px] text-slate-500 tabular-nums whitespace-nowrap">
            登録 {courses.length}科目
            {hiddenSaturday > 0 && `（土曜${hiddenSaturday}件は非表示）`}
          </span>
        </div>

        <div className="hidden sm:flex items-center gap-2.5 shrink-0">

          {/* Bulk Clear / Sample Restore */}
          {courses.length > 0 ? (
            confirmClear ? (
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2 py-1">
                <span className="text-[11px] font-medium text-red-800 whitespace-nowrap">
                  表示中の授業を削除しますか？
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllCourses();
                    setConfirmClear(false);
                  }}
                  className="px-2 py-0.5 text-[11px] font-semibold bg-red-600 text-white rounded hover:bg-red-700 transition-colors whitespace-nowrap"
                >
                  削除する
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
                >
                  戻る
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>一括クリア</span>
              </button>
            )
          ) : null}
        </div>
      </div>

      {nextEvent && (
        <button
          type="button"
          onClick={onOpenCalendar}
          className="shrink-0 w-full px-3 py-1.5 border-b border-slate-200/80 bg-[#F3F8F4] text-left text-[12px] text-[#1B5E20] truncate"
        >
          <span className="font-bold">
            {nextEvent.daysUntil === 0 ? '今日' : `あと${nextEvent.daysUntil}日`}
          </span>
          {' · '}
          {nextEvent.label}
        </button>
      )}

      {/* Timetable Matrix */}
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="h-full flex flex-col">
          {/* Day Headers */}
          <div className={`shrink-0 grid ${columns} border-b border-slate-200 bg-slate-50/70`}>
            <div className="py-1.5 text-[11px] font-semibold text-slate-500 flex items-center justify-center border-r border-slate-200/80">
              時限
            </div>
            {days.map((day) => {
              const isToday = timeInfo.dayKey === day.key;
              return (
                <div
                  key={day.key}
                  className={`py-1.5 text-center border-r last:border-r-0 border-slate-200/80 flex items-center justify-center gap-1.5 ${
                    isToday ? 'bg-[#1B5E20]/8 text-[#1B5E20]' : 'text-slate-700'
                  }`}
                >
                  <span className="text-[13px] font-bold">{day.short}</span>
                  {isToday && (
                    <span className="hidden md:inline text-[10px] font-semibold text-[#1B5E20] bg-[#1B5E20]/12 px-1.5 py-0.5 rounded">
                      今日
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Period Rows */}
          <div className="flex-1 flex flex-col divide-y divide-slate-200/80">
            {visiblePeriods.map((periodDef) => {
              const isCurrentPeriod = timeInfo.currentPeriod?.period === periodDef.period;

              return (
                <div
                  key={periodDef.period}
                  className={`flex-1 min-h-[44px] grid grid-rows-[minmax(0,1fr)] ${columns}`}
                >
                  {/* Period Time Column */}
                  <div
                    className={`overflow-hidden border-r border-slate-200/80 flex flex-col items-center justify-center text-center transition-colors ${
                      isCurrentPeriod ? 'bg-[#1B5E20]/8' : 'bg-slate-50/40'
                    }`}
                  >
                    <span
                      className={`text-[13px] font-bold tabular-nums ${
                        isCurrentPeriod ? 'text-[#1B5E20]' : 'text-slate-800'
                      }`}
                    >
                      {periodDef.label}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 leading-tight">
                      {periodDef.start}
                    </span>
                    <span className="text-[10px] font-mono tabular-nums text-slate-400 leading-tight">
                      {periodDef.end}
                    </span>
                  </div>

                  {/* Day Slots */}
                  {days.map((day) => {
                    const course = findCourse(day.key, periodDef.period);
                    const isCurrentSlot =
                      timeInfo.dayKey === day.key && isCurrentPeriod;
                    const isTodayColumn = timeInfo.dayKey === day.key;

                    if (!course) {
                      return (
                        <div
                          key={`${day.key}-${periodDef.period}`}
                          className={`p-1 border-r last:border-r-0 border-slate-200/80 min-h-0 min-w-0 flex ${
                            isCurrentSlot
                              ? 'bg-[#1B5E20]/[0.06]'
                              : isTodayColumn || isCurrentPeriod
                                ? 'bg-slate-50/50'
                                : 'bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onClickEmptySlot(day.key, periodDef.period)}
                            aria-label={`${day.full} ${periodDef.label}に授業を登録`}
                            className="group w-full h-full rounded-lg border border-dashed border-transparent hover:border-[#2E7D32]/40 hover:bg-[#1B5E20]/[0.04] flex flex-col items-center justify-center gap-1 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
                          >
                            <Plus
                              className="w-4 h-4 text-slate-300 group-hover:text-[#1B5E20] transition-colors"
                              aria-hidden="true"
                            />
                            <span className="text-[11px] font-medium text-slate-400 opacity-0 group-hover:opacity-100 group-hover:text-[#1B5E20] transition-opacity">
                              登録
                            </span>
                          </button>
                        </div>
                      );
                    }

                    const isSelected = selectedCourseId === course.id;
                    const colorStyle = COURSE_COLORS[course.color];
                    const stats = calculateAttendanceStats(
                      course,
                      settings.lateThreeEqualsAbsence
                    );

                    const statusBadgeClass =
                      stats.statusLevel === 'safe'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : stats.statusLevel === 'warning'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-red-50 text-red-800 border-red-200';

                    const tasks = pendingAssignments([course]).map((t) => t.assignment);
                    const todayKey = toDateKey(new Date());
                    const linked = tasks.find((t) => t.url);
                    return (
                      <div
                        key={course.id}
                        className={`relative p-1 border-r last:border-r-0 border-slate-200/80 min-h-0 min-w-0 flex ${
                          isCurrentSlot
                            ? 'bg-[#1B5E20]/[0.08]'
                            : isTodayColumn || isCurrentPeriod
                              ? 'bg-slate-50/40'
                              : 'bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectCourse(course.id)}
                          aria-pressed={isSelected}
                          className={`w-full h-full min-h-0 overflow-hidden [container-type:size] rounded-lg border px-1.5 py-1 flex flex-col justify-between gap-0.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20] ${
                            isSelected
                              ? `bg-white ${colorStyle.activeRing} shadow-sm`
                              : `${colorStyle.cardBg} ${colorStyle.cardBorder} hover:border-slate-400 hover:bg-white`
                          }`}
                        >
                          {/* Top: Course Name & Room */}
                          <div className="space-y-0.5 min-w-0 min-h-0 overflow-hidden w-full">
                            <div className="flex items-start gap-1.5">
                              <span
                                className={`hidden md:block mt-1.5 w-2 h-2 rounded-xs shrink-0 ${colorStyle.dot}`}
                                aria-hidden="true"
                              />
                              <span className="text-[12.5px] font-bold text-slate-900 leading-tight line-clamp-3 sm:line-clamp-2 break-all [text-wrap:pretty] [@container(max-height:76px)]:line-clamp-2 sm:[@container(max-height:76px)]:line-clamp-1">
                                {course.name}
                              </span>
                            </div>
                            {tasks.length > 0 && (
                              <div
                                className={`flex items-center gap-1 text-[11px] leading-tight font-semibold md:pl-3.5 ${
                                  tasks[0].due && tasks[0].due < todayKey ? 'text-red-700' : 'text-amber-800'
                                }`}
                              >
                                <span className="min-w-0 truncate [@container(max-width:90px)]:whitespace-normal [@container(max-width:90px)]:break-all [@container(max-width:90px)]:line-clamp-2">
                                  {tasks[0].due && (
                                    <span className="[@container(max-width:90px)]:hidden">
                                      {Number(tasks[0].due.slice(5, 7))}/{Number(tasks[0].due.slice(8))}{' '}
                                    </span>
                                  )}
                                  {tasks[0].title}
                                </span>
                                {tasks.length > 1 && <span className="shrink-0 [@container(max-width:90px)]:hidden">+{tasks.length - 1}</span>}
                              </div>
                            )}
                            <div
                              className={`hidden sm:flex items-center justify-between gap-1 md:pl-3.5 ${
                                tasks.length > 0 ? '[@container(max-height:90px)]:hidden' : '[@container(max-height:74px)]:hidden'
                              }`}
                            >
                              <span className="text-[11px] text-slate-600 truncate">
                                {course.room || '教室未設定'}
                              </span>
                              {isCurrentSlot && (
                                <span className="text-[10px] font-bold text-[#1B5E20] shrink-0">
                                  受講中
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Bottom: Belongings Count & Remaining Absences */}
                          <div className="shrink-0 flex flex-col gap-0.5 w-full">
                            <div className="flex items-center justify-between gap-1 text-[10.5px] text-slate-600 tabular-nums hidden sm:flex [@container(max-height:84px)]:hidden">
                              <span className="inline-flex items-center gap-1 truncate">
                                <Backpack className="w-3 h-3 text-slate-500 shrink-0" aria-hidden="true" />
                                <span>持ち物 {course.checklist.length}件</span>
                              </span>
                            </div>
                            <div
                              className={`w-full px-1.5 py-0.5 rounded border text-[10.5px] font-semibold tabular-nums truncate [@container(max-width:70px)]:text-[0px] [@container(max-width:70px)]:h-2 [@container(max-width:70px)]:p-0 [@container(max-width:70px)]:mx-0.5 ${linked ? 'mr-6' : ''} ${statusBadgeClass} ${
                                tasks.length > 0 && stats.statusLevel === 'safe'
                                  ? '[@container(max-height:68px)]:hidden [@container(max-width:90px)]:hidden'
                                  : ''
                              }`}
                            >
                              {stats.shortBadgeLabel}
                            </div>
                          </div>
                        </button>
                        {linked && (
                          <a
                            href={linked.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${linked.title}のリンクを開く`}
                            title={`${linked.title}のリンクを開く`}
                            className="absolute bottom-0.5 right-0.5 w-8 h-8 rounded-md bg-[#1B5E20] text-white flex items-center justify-center shadow-sm hover:bg-[#154A19]"
                          >
                            <ArrowRight className="w-3.5 h-3.5 -rotate-45" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
