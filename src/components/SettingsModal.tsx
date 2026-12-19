import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { CloudState } from '../hooks/useCloudSync';
import { AppSettings, SEMESTER_LABELS, Semester, YEARS, Year } from '../types/timetable';

interface SettingsModalProps {
  settings: AppSettings;
  courseCount: number;
  onUpdateSettings: (next: AppSettings) => void;
  cloud: CloudState;
  year: Year;
  semester: Semester;
  onChangeYear: (year: Year) => void;
  onChangeSemester: (semester: Semester) => void;
  onClearAllCourses: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  courseCount,
  onUpdateSettings,
  cloud,
  year,
  semester,
  onChangeYear,
  onChangeSemester,
  onClearAllCourses,
  onClose,
}: SettingsModalProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md max-h-full shadow-xl overflow-y-auto">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="settings-modal-title" className="text-[16px] font-bold text-slate-900">
            時間割・ルール設定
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

        <div className="p-6 space-y-5">

          <section className="space-y-2">
            <h3 className="text-[13.5px] font-semibold text-slate-900">クラウド同期</h3>
            {cloud.userEmail ? (
              <>
                <p className="text-[12.5px] text-slate-600 break-all">
                  {cloud.userEmail} でログイン中（
                  {cloud.status === 'synced' ? '同期済み' : cloud.status === 'syncing' ? '同期中…' : '同期できていません'}
                  ）
                </p>
                <button
                  type="button"
                  onClick={() => void cloud.signOut()}
                  className="min-h-10 px-4 text-[13px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  ログアウト
                </button>
              </>
            ) : (
              <>
                <p className="text-[12.5px] text-slate-600">
                  Googleでログインすると、パソコンとスマホで同じデータを使えます。
                </p>
                <button
                  type="button"
                  onClick={() => void cloud.signIn()}
                  className="min-h-10 px-4 text-[13px] font-semibold text-white bg-[#1B5E20] hover:bg-[#164d1a] rounded-lg"
                >
                  Googleでログイン
                </button>
              </>
            )}
            {cloud.error && <p className="text-[12px] text-red-600">{cloud.error}</p>}
          </section>

          <div className="border-t border-slate-100" />

          <label className="flex items-center justify-between gap-4">
            <span className="text-[13.5px] font-semibold text-slate-900">学年</span>
            <select
              value={year}
              onChange={(e) => onChangeYear(Number(e.target.value) as Year)}
              className="h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg bg-white"
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}年次</option>
              ))}
            </select>
          </label>

          <label className="flex items-center justify-between gap-4 pt-4 border-t border-slate-100">
            <span className="text-[13.5px] font-semibold text-slate-900">学期</span>
            <select
              value={semester}
              onChange={(e) => onChangeSemester(e.target.value as Semester)}
              className="h-10 px-3 text-[13.5px] border border-slate-300 rounded-lg bg-white"
            >
              {(Object.keys(SEMESTER_LABELS) as Semester[]).map((k) => (
                <option key={k} value={k}>{SEMESTER_LABELS[k]}</option>
              ))}
            </select>
          </label>

          <label className="flex items-center justify-between gap-4 cursor-pointer pt-4 border-t border-slate-100">
            <span className="text-[13.5px] font-semibold text-slate-900">土曜日を表示する</span>
            <input
              type="checkbox"
              checked={settings.showSaturday}
              onChange={(e) => onUpdateSettings({ ...settings, showSaturday: e.target.checked })}
              className="w-4 h-4 shrink-0"
            />
          </label>

          {/* 3 lates = 1 absence toggle */}
          <label className="flex items-start justify-between gap-4 cursor-pointer pt-4 border-t border-slate-100">
            <div>
              <div className="text-[13.5px] font-semibold text-slate-900">
                遅刻3回で欠席1回換算
              </div>
              <p className="text-[12px] text-slate-500 mt-0.5">
                大学の授業ページに遅刻の規定はありません。担当教員のルールに合わせて切り替えてください。
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.lateThreeEqualsAbsence}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  lateThreeEqualsAbsence: e.target.checked,
                })
              }
              className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1B5E20] focus:ring-[#1B5E20] cursor-pointer"
            />
          </label>

          {/* CAP credit limit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
            <div>
              <div className="text-[13.5px] font-semibold text-slate-900">
                CAP制（履修上限単位数）
              </div>
              <p className="text-[12px] text-slate-500 mt-0.5">
                1学期の上限単位数。大学の授業ページに記載がないため、自分の学科の値を確認して入力してください。
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <input
                type="number"
                min={1}
                max={40}
                value={settings.maxCreditsCap}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    maxCreditsCap: Math.max(1, Math.min(40, Number(e.target.value) || 22)),
                  })
                }
                className="w-16 h-9 px-2 text-center text-[13.5px] font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B5E20]"
              />
              <span className="text-[12px] text-slate-600">単位</span>
            </div>
          </div>

          {/* Data management */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="text-[12.5px] font-bold text-slate-900">
              データ管理（localStorage自動保存）
            </div>
            <div className="flex flex-wrap items-center gap-2">

              {courseCount > 0 && !confirmClear && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>登録授業を一括クリア</span>
                </button>
              )}

              {confirmClear && (
                <div className="w-full p-3 rounded-lg bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-red-800">
                    表示中の学年・学期の授業を削除しますか？
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllCourses();
                        setConfirmClear(false);
                        onClose();
                      }}
                      className="px-2.5 py-1 text-[11.5px] font-semibold bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      すべて削除
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-2 py-1 text-[11.5px] text-slate-600 hover:text-slate-900"
                    >
                      中止
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-[13px] font-semibold text-white bg-[#1B5E20] hover:bg-[#154A19] rounded-lg transition-colors"
          >
            完了
          </button>
        </div>
      </div>
    </div>
  );
}
