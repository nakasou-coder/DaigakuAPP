import { useState } from 'react';
import { X } from 'lucide-react';
import { DatePicker } from './DatePicker';
import { AcademicEvent, formatRange, upcomingEvents } from '../data/academicCalendar';
import { Course, SEMESTER_LABELS, Semester, YEARS, Year, calculateGrades, pendingAssignments } from '../types/timetable';

const TABS = ['予定', '成績', 'ルール・窓口'] as const;

const CONTACTS: [string, string][] = [
  ['履修・単位・進級の相談', 'アドバイザー教員'],
  ['証明書・学生証の再発行・長期欠席', '教務課'],
  ['奨学金・学割証・授業中のケガの保険', '学生課'],
  ['就職相談・就活の公認欠席', 'キャリア・就職課'],
  ['ケガや急病・健康相談', '保健室'],
  ['悩みの相談', 'カウンセリングルーム'],
  ['落とし物・教室の空調や機材', '管理課'],
  ['PCの使い方・印刷', 'コンピュータプラザ'],
];

interface HandbookModalProps {
  now: Date;
  events: AcademicEvent[];
  onAddEvent: (event: AcademicEvent) => void;
  onRemoveEvent: (id: string) => void;
  courses: Course[];
  year: Year;
  semester: Semester;
  onClose: () => void;
}

const REASONS: [string, string][] = [
  ['忌引（配偶者・1親等は7日以内／2親等・姻族1親等は3日以内／3親等・姻族2親等は1日）', '会葬状など'],
  ['学校感染症（第3種は原則対象外）', '医療機関の診断書など'],
  ['授業に準ずる学習（教育実習・博物館実習など）', '教職・資格課程室の承認'],
  ['承認された行事', '実施計画書など'],
  ['就職活動（キャリア・就職課へ事前相談）', '会社訪問証明書など'],
  ['指定・認定サークルの公式戦・コンクール本選', '監督・顧問の承認'],
  ['公共交通機関の途絶・遅延', '交通機関発行の証明書'],
  ['裁判員への選任', '選任証明書類'],
  ['その他大学が認めた事由', '法定伝染病以外の病気・怪我・入院は原則対象外'],
];

function deadlineLabel(value: string): string | null {
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d + 7);
  const week = '日月火水木金土'[date.getDay()];
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日（${week}）`;
}

export function HandbookModal({ now, events, onAddEvent, onRemoveEvent, courses, year, semester, onClose }: HandbookModalProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('予定');
  const upcoming = upcomingEvents(events, now);
  const [label, setLabel] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [noClass, setNoClass] = useState(false);
  const canAdd = label.trim() !== '' && start !== '' && (end === '' || end >= start);
  const input = 'h-9 px-2 border border-slate-300 rounded-lg bg-white';
  const total = calculateGrades(courses);
  const current = calculateGrades(courses.filter((c) => c.year === year && c.semester === semester));
  const [lastAbsence, setLastAbsence] = useState('');
  const deadline = deadlineLabel(lastAbsence);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="handbook-title"
    >
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-full shadow-xl flex flex-col">
        <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <h2 id="handbook-title" className="text-[16px] font-bold">大学情報</h2>
          <button type="button" onClick={onClose} aria-label="閉じる" className="p-3 -m-2 text-slate-500 hover:bg-slate-100 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-5 pt-3 flex gap-1">
          {TABS.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
              className={`px-3 min-h-10 py-1.5 text-[13px] font-semibold rounded-lg ${
                tab === name ? 'bg-[#1B5E20] text-white' : 'text-slate-600 bg-slate-100'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="p-5 overflow-y-auto space-y-5 text-[13px] text-slate-700 leading-relaxed">
          <p className="text-[12px] text-slate-500">
            非公式のまとめです。ルールは2026年度版の内容なので、2027年度の大学のハンドブックで必ず確認してください。
          </p>

          {tab === '予定' && (
            <>
              <p className="text-[12px]">
                2027年度の学事予定はまだ入っていません。大学の学事予定表を見て登録してください。
              </p>
              <form
                className="p-3 rounded-lg border border-slate-200 space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!canAdd) return;
                  onAddEvent({ id: `event-${Date.now()}`, label: label.trim(), start, end: end || undefined, noClass });
                  setLabel('');
                  setStart('');
                  setEnd('');
                  setNoClass(false);
                }}
              >
                <input className={`${input} w-full`} placeholder="予定の名前（例: 期末試験期間）" aria-label="予定の名前" value={label} onChange={(e) => setLabel(e.target.value)} />
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1 flex-1 min-w-[140px]">開始<DatePicker value={start} onChange={setStart} label="開始日" emptyLabel="選択" events={events} className="flex-1 h-10 px-2 border border-slate-300 rounded-lg bg-white" /></div>
                  <div className="flex items-center gap-1 flex-1 min-w-[140px]">終了<DatePicker value={end} onChange={setEnd} label="終了日（任意）" emptyLabel="なし" events={events} className="flex-1 h-10 px-2 border border-slate-300 rounded-lg bg-white" /></div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={noClass} onChange={(e) => setNoClass(e.target.checked)} />授業がない日</label>
                  <button type="submit" disabled={!canAdd} className="px-4 min-h-10 py-1.5 font-semibold text-white bg-[#1B5E20] rounded-lg disabled:opacity-40">追加</button>
                </div>
              </form>
              {pendingAssignments(courses).some((t) => t.assignment.due) && (
                <section>
                  <h3 className="font-bold text-slate-900 mb-1">課題の締切</h3>
                  <ul className="divide-y divide-slate-100">
                    {pendingAssignments(courses)
                      .filter((t) => t.assignment.due)
                      .map(({ course, assignment }) => (
                        <li key={assignment.id} className="py-2">
                          {assignment.title}
                          <span className="block text-[12px] text-slate-500">
                            {formatRange({ id: assignment.id, label: '', start: assignment.due! })} · {course.name}
                          </span>
                        </li>
                      ))}
                  </ul>
                </section>
              )}
              <ul className="divide-y divide-slate-100">
                {upcoming.map((e) => (
                  <li key={e.id} className="py-2 flex items-start justify-between gap-3">
                    <span>
                      {e.label}
                      <span className="block text-[12px] text-slate-500">{formatRange(e)}</span>
                    </span>
                    <span className="shrink-0 flex items-center gap-2 font-semibold text-[#1B5E20]">
                      {e.daysUntil === 0 ? '今日' : `あと${e.daysUntil}日`}
                      <button type="button" aria-label={`${e.label}を削除`} onClick={() => onRemoveEvent(e.id)} className="p-1 text-slate-400 hover:text-red-700">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {tab === '成績' && (
            <>
              <section className="grid grid-cols-2 gap-2">
                {[
                  [`${year}年 ${SEMESTER_LABELS[semester]}のGPA`, current.gpa],
                  ['通算GPA', total.gpa],
                  ['この学期の修得単位', `${current.earned}単位`],
                  ['通算の修得単位', `${total.earned}単位`],
                ].map(([label, value]) => (
                  <div key={label} className="p-3 rounded-lg border border-slate-200">
                    <div className="text-[11.5px] text-slate-500">{label}</div>
                    <div className="text-[20px] font-bold text-slate-900">{value}</div>
                  </div>
                ))}
              </section>
              <p>
                3年次への進級には36単位以上の修得が必要です。
                <span className="font-semibold">
                  {(() => {
                    const earned = calculateGrades(courses.filter((c) => (c.year ?? YEARS[0]) <= 2)).earned;
                    return earned >= 36 ? '（1・2年で達成）' : `（1・2年の入力分であと${36 - earned}単位）`;
                  })()}
                </span>
              </p>
              <p className="text-[12px] text-slate-500">
                成績は授業を選ぶと入力できます。秀4・優3・良2・可1で計算し、不可は0点と仮定しています。自由科目はGPAの対象外なので、成績を入力しないでください。
              </p>
            </>
          )}

          {tab === 'ルール・窓口' && (
          <>
          <section>
            <h3 className="font-bold text-slate-900 mb-1">定期試験・追試験・再試験</h3>
            <ul className="list-disc pl-5">
              <li>学生証を忘れると受験できません。教務課で仮学生証を受け取ります。</li>
              <li>追試験: 認められる理由と証明書が必要（1科目2,100円）。スクールバスの遅れは対象外です。</li>
              <li>再試験: 卒業予定者だけが対象。</li>
              <li>成績の問い合わせは、発表から1週間以内に教務課へ。</li>
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 mb-1">窓口一覧</h3>
            <ul className="divide-y divide-slate-100">
              {CONTACTS.map(([need, office]) => (
                <li key={need} className="py-1.5 flex justify-between gap-3">
                  <span>{need}</span>
                  <span className="shrink-0 font-semibold">{office}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 mb-1">出席と試験</h3>
            <p>出席回数が3分の2に満たない場合、原則として失格となり、試験を受けられません。</p>
          </section>

          <section className="p-3.5 rounded-lg border border-[#1B5E20]/25 bg-[#F3F8F4] space-y-2">
            <h3 className="font-bold text-slate-900">公認欠席願の提出期限</h3>
            <label className="flex flex-wrap items-center gap-2">
              最終欠席日
              <DatePicker value={lastAbsence} onChange={setLastAbsence} label="最終欠席日" emptyLabel="日付を選ぶ" events={events} className="h-10 px-3 border border-slate-300 rounded-lg bg-white" />
            </label>
            <p className="font-semibold">
              {deadline ? `提出期限: ${deadline}` : '翌日から土日を含めて7日以内に提出します。'}
            </p>
            <p className="text-[12px]">証明書類を添えて教務課へ（メール提出も可）。遅れる場合も、同じ期限内に事前の報告が必要です。</p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 mb-1">公認欠席の対象と書類</h3>
            <ul className="divide-y divide-slate-100">
              {REASONS.map(([reason, doc]) => (
                <li key={reason} className="py-1.5">
                  {reason}
                  <span className="block text-[12px] text-slate-500">{doc}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2">該当しない欠席は欠席届で提出できます。</p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 mb-1">休講・補講・教室変更</h3>
            <p>休講はポータルシステムで通知されます。補講の日程と教室変更は、授業中かポータルシステムで確認します。学期初めの1〜3週目は教室変更が多くなります。</p>
          </section>

          <section>
            <h3 className="font-bold text-slate-900 mb-1">履修と進級</h3>
            <p>履修登録はポータルシステムのWeb履修申請で行います。自由科目は卒業に必要な単位になりません。</p>
            <ul className="mt-1 list-disc pl-5">
              <li>2年次: 2学期以上在学</li>
              <li>3年次: 4学期以上在学し、36単位以上修得</li>
              <li>4年次: 3学年に在籍し、6学期以上在学</li>
            </ul>
          </section>
          </>
          )}
        </div>
      </div>
    </div>
  );
}
