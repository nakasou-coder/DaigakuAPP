import { FormEvent, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Backpack,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  AppSettings,
  COURSE_COLORS,
  Course,
  CurrentTimeInfo,
  DAYS_OF_WEEK,
  PERIOD_DEFINITIONS,
  calculateAttendanceStats,
  GRADE_POINTS,
  Grade,
  Assignment,
  toDateKey,
} from '../types/timetable';
import { DatePicker } from './DatePicker';
import { AcademicEvent } from '../data/academicCalendar';
import { AssignmentList } from './AssignmentList';

interface CourseDetailPanelProps {
  selectedCourse: Course | null;
  allCourses: Course[];
  settings: AppSettings;
  timeInfo: CurrentTimeInfo;
  onCloseSelection: () => void;
  onSelectCourse: (courseId: string) => void;
  onAdjustAttendance: (
    courseId: string,
    field: 'attended' | 'lates' | 'absences',
    delta: 1 | -1
  ) => void;
  onToggleChecklistItem: (courseId: string, itemId: string) => void;
  onAddChecklistItem: (courseId: string, label: string, date?: string) => void;
  onChangeAssignments: (courseId: string, update: (list: Assignment[]) => Assignment[]) => void;
  events: AcademicEvent[];
  onSetItemDate: (courseId: string, itemId: string, date?: string) => void;
  onRemoveChecklistItem: (courseId: string, itemId: string) => void;
  onResetChecklist: (courseId: string) => void;
  onSetGrade: (courseId: string, grade: Grade | undefined) => void;
  onEditCourse: (course: Course) => void;
  onDeleteCourse: (courseId: string) => void;
}

export function CourseDetailPanel({
  selectedCourse,
  allCourses,
  settings,
  timeInfo,
  onCloseSelection,
  onSelectCourse,
  onAdjustAttendance,
  onToggleChecklistItem,
  onAddChecklistItem,
  events,
  onSetItemDate,
  onChangeAssignments,
  onRemoveChecklistItem,
  onResetChecklist,
  onSetGrade,
  onEditCourse,
  onDeleteCourse,
}: CourseDetailPanelProps) {
  const [newItemLabel, setNewItemLabel] = useState('');
  const [newItemDate, setNewItemDate] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tab, setTab] = useState<'出席' | '持ち物' | '課題'>('出席');

  // Overview state when no course is selected
  if (!selectedCourse) {
    const todaysCourses = timeInfo.dayKey
      ? allCourses
          .filter((c) => c.day === timeInfo.dayKey && (settings.showSixthPeriod || c.period <= 5))
          .sort((a, b) => a.period - b.period)
      : [];

    const nextCourseToday =
      todaysCourses.find((c) => {
        const pDef = PERIOD_DEFINITIONS.find((p) => p.period === c.period);
        return pDef ? timeInfo.minutesNow <= pDef.endMinutes : false;
      }) ?? null;

    const atRiskCourses = allCourses
      .map((course) => ({
        course,
        stats: calculateAttendanceStats(course, settings.lateThreeEqualsAbsence),
      }))
      .filter(({ stats }) => stats.statusLevel !== 'safe')
      .sort((a, b) => a.stats.remainingAbsences - b.stats.remainingAbsences);

    return (
      <aside
        aria-label="授業概要とガイド"
        className="bg-white border border-slate-200/90 rounded-xl p-5 flex flex-col gap-6"
      >
        {/* Next Class Today */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-[15px] font-bold text-slate-900">
              今日の次の授業
            </h2>
            <span className="text-[12px] text-slate-500 tabular-nums">
              {timeInfo.dayFullLabel}
            </span>
          </div>

          {nextCourseToday ? (
            (() => {
              const pDef = PERIOD_DEFINITIONS.find(
                (p) => p.period === nextCourseToday.period
              )!;
              const isOngoing =
                timeInfo.currentPeriod?.period === nextCourseToday.period;
              const todayKey = toDateKey(new Date());
              const uncheckedCount = nextCourseToday.checklist.filter(
                (i) => !i.checked && (!i.date || i.date === todayKey)
              ).length;
              const stats = calculateAttendanceStats(
                nextCourseToday,
                settings.lateThreeEqualsAbsence
              );

              return (
                <button
                  type="button"
                  onClick={() => onSelectCourse(nextCourseToday.id)}
                  className="w-full text-left p-4 rounded-lg border border-[#1B5E20]/25 bg-[#F3F8F4] hover:bg-[#EAF3EC] transition-colors group"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[12px] font-semibold text-[#1B5E20] tabular-nums">
                      {isOngoing ? '現在受講中 · ' : ''}
                      {pDef.label} ({pDef.start}–{pDef.end})
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#1B5E20] transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <div className="text-[16px] font-bold text-slate-900 mb-1">
                    {nextCourseToday.name}
                  </div>
                  <div className="flex items-center gap-2 text-[12px] text-slate-600 tabular-nums">
                    <span>{nextCourseToday.room || '教室未設定'}</span>
                    <span aria-hidden="true">·</span>
                    <span>未チェック持ち物 {uncheckedCount}件</span>
                    <span aria-hidden="true">·</span>
                    <span>{stats.shortBadgeLabel}</span>
                  </div>
                </button>
              );
            })()
          ) : (
            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/70">
              <p className="text-[13px] font-medium text-slate-700">
                {todaysCourses.length > 0
                  ? '本日の授業はすべて終了しました。'
                  : '本日の予定授業はありません。'}
              </p>
              <p className="mt-1 text-[12px] text-slate-500 leading-relaxed">
                左の時間割から授業をクリックすると、出席カウントや持ち物チェックを操作できます。
              </p>
            </div>
          )}
        </div>

        {/* 2/3 Rule Caution List */}
        {atRiskCourses.length > 0 && (
          <div className="pt-5 border-t border-slate-200/80">
            <h3 className="text-[13px] font-bold text-slate-900 mb-2.5">
              2/3ルール 注意科目 ({atRiskCourses.length}件)
            </h3>
            <div className="space-y-2">
              {atRiskCourses.map(({ course, stats }) => {
                const dayLabel =
                  DAYS_OF_WEEK.find((d) => d.key === course.day)?.full ?? '';
                const isDanger = stats.statusLevel === 'danger';
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => onSelectCourse(course.id)}
                    className="w-full text-left px-3.5 py-2.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-slate-900 truncate">
                        {course.name}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {dayLabel} {course.period}限 · {course.room || '教室未設定'}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded border text-[11px] font-semibold whitespace-nowrap shrink-0 tabular-nums ${
                        isDanger
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {stats.shortBadgeLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Quick Operation Guide */}
        <div className="pt-5 border-t border-slate-200/80">
          <h3 className="text-[13px] font-bold text-slate-900 mb-3">
            基本操作ガイド
          </h3>
          <ol className="space-y-2.5 text-[12.5px] text-slate-600 leading-relaxed">
            <li className="flex gap-2.5">
              <span className="font-mono font-semibold text-[#1B5E20] shrink-0">
                01.
              </span>
              <span>
                空きコマをクリックして、科目名・教室・単位数・総授業回数を登録します。
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="font-mono font-semibold text-[#1B5E20] shrink-0">
                02.
              </span>
              <span>
                授業カードを選択すると、このパネルで出席・遅刻・欠席のカウントと2/3基準の残回数を即座に確認できます。
              </span>
            </li>
            <li className="flex gap-2.5">
              <span className="font-mono font-semibold text-[#1B5E20] shrink-0">
                03.
              </span>
              <span>
                持ち物リストは毎週の授業後に「チェックをリセット」することで繰り返し活用できます。
              </span>
            </li>
          </ol>
        </div>
      </aside>
    );
  }

  // Selected Course Detail View
  const stats = calculateAttendanceStats(
    selectedCourse,
    settings.lateThreeEqualsAbsence
  );
  const colorStyle = COURSE_COLORS[selectedCourse.color];
  const dayLabel =
    DAYS_OF_WEEK.find((d) => d.key === selectedCourse.day)?.full ?? '';
  const periodDef = PERIOD_DEFINITIONS.find(
    (p) => p.period === selectedCourse.period
  );

  const handleAddChecklist = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newItemLabel.trim();
    if (!trimmed) return;
    onAddChecklistItem(selectedCourse.id, trimmed, newItemDate || undefined);
    setNewItemLabel('');
    setNewItemDate('');
  };

  const checkedCount = selectedCourse.checklist.filter((i) => i.checked).length;

  const statusConfig =
    stats.statusLevel === 'safe'
      ? {
          box: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />,
          bar: 'bg-[#1B5E20]',
        }
      : stats.statusLevel === 'warning'
        ? {
            box: 'bg-amber-50 border-amber-200 text-amber-900',
            icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />,
            bar: 'bg-amber-600',
          }
        : {
            box: 'bg-red-50 border-red-200 text-red-900',
            icon: <AlertOctagon className="w-4 h-4 text-red-700 shrink-0" />,
            bar: 'bg-red-600',
          };

  return (
    <aside
      aria-label={`${selectedCourse.name}の詳細パネル`}
      className="bg-white border border-slate-200/90 rounded-xl flex flex-col"
    >
      {/* Course Header */}
      <div className="p-5 border-b border-slate-200/80">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span
              className={`mt-1.5 w-3 h-3 rounded-sm shrink-0 ${colorStyle.dot}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <h2 className="text-[17px] font-bold text-slate-900 leading-snug break-words">
                {selectedCourse.name}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {dayLabel} {periodDef?.label} ({periodDef?.start}–{periodDef?.end})
                </span>
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {selectedCourse.credits}単位 · 全{selectedCourse.totalSessions}回
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {selectedCourse.room || '教室未設定'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {selectedCourse.instructor || '教員未設定'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Edit & Delete Actions */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onEditCourse(selectedCourse)}
            className="inline-flex items-center gap-1.5 px-3 min-h-10 py-1.5 text-[12px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>授業情報を編集</span>
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1">
              <span className="text-[11px] font-medium text-red-800 whitespace-nowrap">
                削除しますか？
              </span>
              <button
                type="button"
                onClick={() => {
                  onDeleteCourse(selectedCourse.id);
                  setConfirmDelete(false);
                }}
                className="px-3 min-h-9 text-[12px] font-semibold bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                削除
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 min-h-9 text-[12px] text-slate-600 hover:text-slate-900"
              >
                キャンセル
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1 px-3 min-h-10 py-1.5 ml-4 text-[12px] font-medium text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>削除</span>
            </button>
          )}
        </div>
      </div>

      <div role="tablist" aria-label="授業の項目" className="sticky top-0 z-10 bg-white border-b border-slate-200/80 flex items-stretch">
        {(['出席', '持ち物', '課題'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 min-h-11 text-[13px] font-semibold border-b-2 ${
              tab === t ? 'border-[#1B5E20] text-[#1B5E20]' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
          </button>
        ))}
        <button
            type="button"
            onClick={() => {
              setConfirmDelete(false);
              onCloseSelection();
            }}
            aria-label="授業の詳細を閉じる"
            className="w-11 min-h-11 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-slate-100 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
      </div>

      {tab === '出席' && (
      <>
      <label className="px-5 py-3 border-b border-slate-200/80 flex items-center justify-between gap-3">
        <span className="text-[13px] font-bold text-slate-900">成績</span>
        <select
          value={selectedCourse.grade ?? ''}
          onChange={(e) => onSetGrade(selectedCourse.id, (e.target.value || undefined) as Grade | undefined)}
          className="h-9 px-3 text-[13px] border border-slate-300 rounded-lg bg-white"
        >
          <option value="">未発表</option>
          {(Object.keys(GRADE_POINTS) as Grade[]).map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </label>

      {/* Section 1: Attendance Counter */}
      <div className="p-5 border-b border-slate-200/80 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-[13px] font-bold text-slate-900">
            出席管理（2/3ルール判定）
          </h3>
          <span className="text-[12px] font-mono font-semibold text-slate-700 tabular-nums">
            出席率: {stats.attendanceRate !== null ? `${stats.attendanceRate}%` : '--%'}
          </span>
        </div>

        {/* Status Banner */}
        <div
          className={`px-3.5 py-2.5 rounded-lg border flex items-center gap-2.5 text-[12.5px] font-semibold ${statusConfig.box}`}
        >
          {statusConfig.icon}
          <span className="tabular-nums">{stats.detailStatusLabel}</span>
        </div>

        <p className="text-[11.5px] text-slate-500">
          出席が3分の2に満たないと、原則として試験を受けられません。公認欠席の扱いは担当教員か教務課に確認してください。
        </p>

        {/* Counter Controls */}
        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              {
                key: 'attended',
                label: '出席',
                value: selectedCourse.attended,
                accent: 'text-[#1B5E20]',
              },
              {
                key: 'lates',
                label: '遅刻',
                value: selectedCourse.lates,
                accent: 'text-amber-700',
              },
              {
                key: 'absences',
                label: '欠席',
                value: selectedCourse.absences,
                accent: 'text-red-700',
              },
            ] as const
          ).map((item) => (
            <div
              key={item.key}
              className="border border-slate-200 rounded-lg p-2.5 bg-slate-50/50 flex flex-col items-center"
            >
              <span className="text-[11px] font-medium text-slate-600">
                {item.label}
              </span>
              <span
                className={`mt-0.5 text-[22px] font-bold font-mono tabular-nums ${item.accent}`}
              >
                {item.value}
              </span>
              <div className="mt-2 flex items-center gap-1.5 w-full">
                <button
                  type="button"
                  onClick={() => onAdjustAttendance(selectedCourse.id, item.key, -1)}
                  disabled={item.value <= 0}
                  aria-label={`${item.label}を1減らす`}
                  className="flex-1 h-10 rounded-md border border-slate-200 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-white flex items-center justify-center text-slate-700 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustAttendance(selectedCourse.id, item.key, 1)}
                  aria-label={`${item.label}を1増やす`}
                  className="flex-1 h-10 rounded-md border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* 2/3 Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
            <span>
              実質出席 {stats.effectiveAttended} / {selectedCourse.totalSessions}回
            </span>
            <span>
              2/3ライン: {stats.requiredAttendance}回以上
            </span>
          </div>
          <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
            <div
              className={`h-full transition-all duration-200 ${statusConfig.bar}`}
              style={{ width: `${stats.progressPercent}%` }}
            />
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-700/70"
              style={{ left: `${stats.requiredPercent}%` }}
              title={`単位取得ライン (${stats.requiredAttendance}回)`}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
            <span>
              実質欠席: {stats.effectiveAbsences} / 上限 {stats.maxAllowedAbsences}回
            </span>
            {settings.lateThreeEqualsAbsence && (
              <span>遅刻3回＝欠席1回換算中</span>
            )}
          </div>
        </div>
      </div>

      </>
      )}

      {/* Section 2: Belongings Checklist */}
      {tab === '持ち物' && (
      <div className="p-5 flex-1 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Backpack className="w-4 h-4 text-[#1B5E20]" aria-hidden="true" />
            <h3 className="text-[13px] font-bold text-slate-900">
              持ち物チェックリスト
            </h3>
            <span className="text-[11px] font-mono text-slate-500 tabular-nums">
              ({checkedCount}/{selectedCourse.checklist.length})
            </span>
          </div>

          <button
            type="button"
            onClick={() => onResetChecklist(selectedCourse.id)}
            disabled={checkedCount === 0}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 disabled:opacity-40 disabled:hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>チェックをリセット</span>
          </button>
        </div>

        {/* Add Item Form */}
        <form onSubmit={handleAddChecklist} className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={newItemLabel}
            onChange={(e) => setNewItemLabel(e.target.value)}
            placeholder="例: ノートPC、楽譜、ジャージ..."
            className="w-full h-9 px-3 text-[13px] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-[#1B5E20] transition-colors"
          />
          <div className="flex-1 min-w-0 flex items-center gap-1.5 text-[12px] text-slate-600 whitespace-nowrap">
            使う日
            <DatePicker
              value={newItemDate}
              onChange={setNewItemDate}
              label="使う日"
              events={events}
              className="flex-1 min-w-0 h-9 px-2 bg-slate-50 border border-slate-200 rounded-lg"
            />
          </div>
          <button
            type="submit"
            disabled={!newItemLabel.trim()}
            className="h-9 px-3.5 text-[12px] font-semibold text-white bg-[#1B5E20] hover:bg-[#154A19] disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            追加
          </button>
        </form>

        {/* Checklist Items */}
        {selectedCourse.checklist.length === 0 ? (
          <p className="text-[12px] text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-lg">
            持ち物はまだ登録されていません
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 border border-slate-200/80 rounded-lg overflow-hidden">
            {[...selectedCourse.checklist]
              .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
              .map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white hover:bg-slate-50/70 transition-colors"
              >
                <label className="flex items-center gap-2.5 flex-1 min-w-0 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleChecklistItem(selectedCourse.id, item.id)}
                    className="w-4 h-4 rounded border-slate-300 text-[#1B5E20] focus:ring-[#1B5E20] cursor-pointer shrink-0"
                  />
                  <span
                    className={`text-[13px] truncate ${
                      item.checked
                        ? 'line-through text-slate-400'
                        : 'text-slate-800 font-medium'
                    }`}
                  >
                    {item.label}
                  </span>
                </label>
                <DatePicker
                  events={events}
                  value={item.date ?? ''}
                  onChange={(value) => onSetItemDate(selectedCourse.id, item.id, value || undefined)}
                  label={`${item.label}を使う日`}
                  className={`w-[8.75rem] shrink-0 text-[12px] bg-white border border-slate-200 rounded px-2 py-1 ${
                    item.date ? 'text-[#1B5E20] font-semibold' : 'text-slate-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => onRemoveChecklistItem(selectedCourse.id, item.id)}
                  aria-label={`${item.label}を削除`}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-600 rounded transition-colors shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      )}

      {/* Section 3: Assignments */}
      {tab === '課題' && <AssignmentList key={selectedCourse.id} events={events} course={selectedCourse} onChange={onChangeAssignments} />}
    </aside>
  );
}
