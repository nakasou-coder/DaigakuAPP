import { CalendarClock, GraduationCap, Mail, SlidersHorizontal } from 'lucide-react';
import { AppSettings, CurrentTimeInfo } from '../types/timetable';

interface HeaderProps {
  timeInfo: CurrentTimeInfo;
  totalCredits: number;
  settings: AppSettings;
  onOpenSettings: () => void;
  onOpenContact: () => void;
  onOpenHandbook: () => void;
  onOpenItems: () => void;
}

export function Header({
  timeInfo,
  totalCredits,
  settings,
  onOpenSettings,
  onOpenContact,
  onOpenHandbook,
  onOpenItems,
}: HeaderProps) {
  const isOverCap = totalCredits > settings.maxCreditsCap;
  const isAtCap = totalCredits === settings.maxCreditsCap;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
      <div className="max-w-[1600px] mx-auto px-3 lg:px-6 h-14 flex items-center justify-between gap-3">
        {/* Brand Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="hidden sm:flex w-8 h-8 rounded-lg bg-[#1B5E20] text-white items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <GraduationCap className="w-4.5 h-4.5" />
          </div>
          <h1 className="text-[13px] sm:text-[14px] lg:text-[17px] font-bold tracking-tight text-slate-900 truncate min-w-0">
            <span className="sm:hidden">大学マネージャー</span>
            <span className="hidden sm:inline">大学マネージャー</span>
          </h1>
        </div>

        {/* Status Metrics & Actions */}
        <div className="flex items-center gap-3 lg:gap-6 shrink-0">
          {/* Real-time Period Indicator */}
          <div className="hidden xl:flex items-center gap-2 text-[13px] text-slate-600 tabular-nums whitespace-nowrap shrink-0">
            <CalendarClock className="w-4 h-4 text-[#2E7D32] shrink-0" aria-hidden="true" />
            <span className="font-medium text-slate-800">
              {timeInfo.dayFullLabel} {timeInfo.timeString}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            {timeInfo.currentPeriod ? (
              <span className="font-semibold text-[#1B5E20]">
                {timeInfo.currentPeriod.label} 授業中 ({timeInfo.currentPeriod.start}–{timeInfo.currentPeriod.end})
              </span>
            ) : timeInfo.nextPeriod ? (
              <span className="text-slate-600">
                次は {timeInfo.nextPeriod.label} ({timeInfo.nextPeriod.start}–{timeInfo.nextPeriod.end})
              </span>
            ) : (
              <span className="text-slate-500">授業時間外</span>
            )}
          </div>

          <div className="h-4 w-px bg-slate-200 hidden xl:block" aria-hidden="true" />

          {/* CAP Credit Counter */}
          <div
            className={`hidden sm:flex items-center gap-1.5 text-[13px] tabular-nums whitespace-nowrap shrink-0 ${
              isOverCap
                ? 'text-red-700 font-semibold'
                : isAtCap
                  ? 'text-amber-700 font-semibold'
                  : 'text-slate-700 font-medium'
            }`}
            title={`学期履修上限 (CAP): ${settings.maxCreditsCap}単位`}
          >
            <span className="hidden md:inline text-slate-500 font-normal">登録単位:</span>
            <span className="font-mono font-semibold text-slate-900">
              {totalCredits} / {settings.maxCreditsCap}
            </span>
            <span>単位</span>
            {isOverCap && (
              <span className="ml-1 text-[11px] font-semibold text-red-700 bg-red-50 border border-red-200 rounded px-1.5 py-0.5">
                CAP超過
              </span>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-1 lg:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenItems}
              className="px-2 sm:px-3 min-h-10 md:min-h-0 py-1.5 text-[13px] font-semibold text-white bg-[#1B5E20] hover:bg-[#154A19] rounded-lg whitespace-nowrap shrink-0"
            >
              持ち物・課題
            </button>

            <button
              type="button"
              onClick={onOpenHandbook}
              className="px-2 sm:px-3 min-h-10 md:min-h-0 py-1.5 text-[13px] font-semibold text-[#1B5E20] bg-[#1B5E20]/8 hover:bg-[#1B5E20]/15 rounded-lg whitespace-nowrap shrink-0"
            >
              大学情報
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="設定"
              title="設定"
              className="inline-flex items-center justify-center gap-1.5 min-w-9 min-h-10 md:min-h-0 px-2 py-1.5 text-[13px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
            >
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
              <span className="hidden md:inline">設定</span>
            </button>

            <button
              type="button"
              onClick={onOpenContact}
              aria-label="お問い合わせ"
              title="お問い合わせ"
              className="inline-flex items-center justify-center gap-1 text-[12px] font-medium text-slate-500 hover:text-[#1B5E20] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 min-w-9 min-h-10 md:min-h-0 py-1.5 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E20]"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span className="hidden md:inline">お問い合わせ</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
