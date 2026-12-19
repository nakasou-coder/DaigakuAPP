import { useEffect, useMemo, useState } from 'react';
import { ContactModal } from './components/ContactModal';
import { CourseDetailPanel } from './components/CourseDetailPanel';
import { CourseFormModal } from './components/CourseFormModal';
import { HandbookModal } from './components/HandbookModal';
import { ItemsModal } from './components/ItemsModal';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { TimetableGrid } from './components/TimetableGrid';
import { fiscalYear, isBeforeStart, isNoClassDay, upcomingEvents } from './data/academicCalendar';
import { useTimetableStore } from './hooks/useTimetableStore';
import {
  Course,
  CourseColor,
  DayOfWeek,
  PeriodNumber,
  Semester,
  Year,
  Grade,
  Assignment,
  getCurrentPeriodTime,
  getSemester,
} from './types/timetable';

type ModalState =
  | { type: 'none' }
  | { type: 'create'; day: DayOfWeek; period: PeriodNumber }
  | { type: 'edit'; course: Course }
  | { type: 'settings' }
  | { type: 'contact' }
  | { type: 'handbook' }
  | { type: 'items' };

export default function App() {
  const [semester, setSemester] = useState<Semester>(() => getSemester(new Date()));
  const {
    courses: allCourses,
    settings: savedSettings,
    events,
    setEvents,
    setCourses,
    setSettings,
    clearAllCourses,
    cloud,
  } = useTimetableStore();

  const [now, setNow] = useState<Date>(() => new Date());

  // 年度が替わったら学年を自動で繰り上げる（4年まで）
  const fy = fiscalYear(now);
  const settings = {
    ...savedSettings,
    currentYear: Math.max(1, Math.min(4, savedSettings.currentYear + fy - savedSettings.yearSetIn)) as Year,
    yearSetIn: fy,
  };

  // null の間は「現在の学年」を表示する
  const [pickedYear, setPickedYear] = useState<Year | null>(null);
  const year = pickedYear ?? settings.currentYear;

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>({ type: 'none' });
  // Update real-time clock every 15 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Escapeキーでモーダル、なければ授業の詳細を閉じる
  useEffect(() => {
    if (modalState.type === 'none' && !selectedCourseId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (modalState.type !== 'none') setModalState({ type: 'none' });
      else setSelectedCourseId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalState.type, selectedCourseId]);

  const courses = useMemo(
    () => allCourses.filter((c) => c.year === year && c.semester === semester),
    [allCourses, year, semester]
  );

  const clockInfo = useMemo(
    () => getCurrentPeriodTime(now, settings.showSixthPeriod),
    [now, settings.showSixthPeriod]
  );

  // 表示中の学期が今の学期でなければ「今日」「受講中」を出さない
  const timeInfo =
    year === settings.currentYear && semester === getSemester(now) && !isBeforeStart(now) && !isNoClassDay(events, now)
      ? clockInfo
      : { ...clockInfo, dayKey: null, currentPeriod: null };

  const totalCredits = useMemo(
    () => courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0),
    [courses]
  );

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const handleAdjustAttendance = (
    courseId: string,
    field: 'attended' | 'lates' | 'absences',
    delta: 1 | -1
  ) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        const nextVal = Math.max(0, c[field] + delta);
        return { ...c, [field]: nextVal };
      })
    );
  };

  const handleSetGrade = (courseId: string, grade: Grade | undefined) => {
    setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, grade } : c)));
  };

  const handleToggleChecklistItem = (courseId: string, itemId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          checklist: c.checklist.map((item) =>
            item.id === itemId ? { ...item, checked: !item.checked } : item
          ),
        };
      })
    );
  };

  const handleChangeAssignments = (courseId: string, update: (list: Assignment[]) => Assignment[]) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, assignments: update(c.assignments ?? []) } : c))
    );
  };

  const handleSetItemDate = (courseId: string, itemId: string, date?: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? { ...c, checklist: c.checklist.map((i) => (i.id === itemId ? { ...i, date } : i)) }
          : c
      )
    );
  };

  const handleAddChecklistItem = (courseId: string, label: string, date?: string) => {
    const newId = `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          checklist: [...c.checklist, { id: newId, label, date, checked: false }],
        };
      })
    );
  };

  const handleRemoveChecklistItem = (courseId: string, itemId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          checklist: c.checklist.filter((item) => item.id !== itemId),
        };
      })
    );
  };

  const handleResetChecklist = (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          checklist: c.checklist.map((item) => ({ ...item, checked: false })),
        };
      })
    );
  };

  const handleSaveCourse = (data: {
    name: string;
    instructor: string;
    room: string;
    day: DayOfWeek;
    period: PeriodNumber;
    credits: number;
    totalSessions: number;
    color: CourseColor;
  }) => {
    if (modalState.type === 'create') {
      const newCourse: Course = {
        id: `course-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...data,
        year,
        semester,
        attended: 0,
        lates: 0,
        absences: 0,
        checklist: [],
      };
      setCourses((prev) => [...prev, newCourse]);
      setSelectedCourseId(newCourse.id);
    } else if (modalState.type === 'edit') {
      const targetId = modalState.course.id;
      setCourses((prev) =>
        prev.map((c) => (c.id === targetId ? { ...c, ...data } : c))
      );
    }
    setModalState({ type: 'none' });
  };

  const handleDeleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    if (selectedCourseId === courseId) {
      setSelectedCourseId(null);
    }
  };

  const handleClearAll = () => {
    clearAllCourses(year, semester);
    setSelectedCourseId(null);
  };

  return (
    <div className="h-dvh min-h-[480px] flex flex-col bg-[#F6F8F7] text-slate-900">
      <Header
        timeInfo={clockInfo}
        onOpenItems={() => setModalState({ type: 'items' })}
        onOpenHandbook={() => setModalState({ type: 'handbook' })}
        totalCredits={totalCredits}
        settings={settings}
        onOpenSettings={() => setModalState({ type: 'settings' })}
        onOpenContact={() => setModalState({ type: 'contact' })}
      />

      {/* 2-Pane MacBook Desktop Dashboard */}
      <main className="flex-1 min-h-0 max-w-[1600px] w-full mx-auto p-2 lg:px-6 lg:py-4">
        <div className="h-full flex flex-col min-h-0">
          <div className="flex-1 min-w-0 min-h-0 flex flex-col">
            <TimetableGrid
              courses={courses}
              nextEvent={upcomingEvents(events, now)[0]}
              onOpenCalendar={() => setModalState({ type: 'handbook' })}
              year={year}
              semester={semester}
              selectedCourseId={selectedCourseId}
              settings={settings}
              timeInfo={timeInfo}
              onSelectCourse={(id) => setSelectedCourseId(id)}
              onClickEmptySlot={(day, period) =>
                setModalState({ type: 'create', day, period })
              }
              onClearAllCourses={handleClearAll}
            />
          </div>
        </div>

        {/* 授業を選んだときだけ、右からかぶせて表示する */}
        {selectedCourse && (
          <div className="slide-in-right fixed z-40 top-14 bottom-0 right-0 w-full max-w-md p-2 lg:p-3 bg-[#F6F8F7]/95 border-l border-slate-200 shadow-2xl overflow-y-auto">
            <CourseDetailPanel
              key={selectedCourse.id}
              selectedCourse={selectedCourse}
              events={events}
              allCourses={courses}
              settings={settings}
              timeInfo={timeInfo}
              onCloseSelection={() => setSelectedCourseId(null)}
              onSelectCourse={(id) => setSelectedCourseId(id)}
              onAdjustAttendance={handleAdjustAttendance}
              onToggleChecklistItem={handleToggleChecklistItem}
              onAddChecklistItem={handleAddChecklistItem}
              onSetItemDate={handleSetItemDate}
              onChangeAssignments={handleChangeAssignments}
              onRemoveChecklistItem={handleRemoveChecklistItem}
              onResetChecklist={handleResetChecklist}
              onSetGrade={handleSetGrade}
              onEditCourse={(course) => setModalState({ type: 'edit', course })}
              onDeleteCourse={handleDeleteCourse}
            />
          </div>
        )}
      </main>

      {/* Modals */}
      {modalState.type === 'create' && (
        <CourseFormModal
          mode="create"
          initialDay={modalState.day}
          initialPeriod={modalState.period}
          existingCourses={courses}
          showSixthPeriod={settings.showSixthPeriod}
          showSaturday={settings.showSaturday}
          onClose={() => setModalState({ type: 'none' })}
          onSave={handleSaveCourse}
        />
      )}

      {modalState.type === 'edit' && (
        <CourseFormModal
          mode="edit"
          initialDay={modalState.course.day}
          initialPeriod={modalState.course.period}
          initialCourse={modalState.course}
          existingCourses={courses}
          showSixthPeriod={settings.showSixthPeriod}
          showSaturday={settings.showSaturday}
          onClose={() => setModalState({ type: 'none' })}
          onSave={handleSaveCourse}
        />
      )}

      {modalState.type === 'settings' && (
        <SettingsModal
          settings={settings}
          courseCount={courses.length}
          onUpdateSettings={setSettings}
          cloud={cloud}
          year={year}
          semester={semester}
          onChangeYear={(next) => {
            setSettings({ ...settings, currentYear: next });
            setPickedYear(null);
            setSelectedCourseId(null);
          }}
          onChangeSemester={(next) => {
            setSemester(next);
            setSelectedCourseId(null);
          }}
          onClearAllCourses={handleClearAll}
          onClose={() => setModalState({ type: 'none' })}
        />
      )}

      {modalState.type === 'handbook' && (
        <HandbookModal
          now={now}
          events={events}
          onAddEvent={(event) => setEvents((prev) => [...prev, event])}
          onRemoveEvent={(id) => setEvents((prev) => prev.filter((e) => e.id !== id))}
          courses={allCourses}
          year={year}
          semester={semester}
          onClose={() => setModalState({ type: 'none' })} />
      )}

      {modalState.type === 'items' && (
        <ItemsModal
          now={now}
          courses={allCourses}
          events={events}
          currentYear={settings.currentYear}
          onToggle={handleToggleChecklistItem}
          onToggleAssignment={(courseId, id) =>
            handleChangeAssignments(courseId, (list) => list.map((a) => (a.id === id ? { ...a, done: !a.done } : a)))
          }
          onClose={() => setModalState({ type: 'none' })}
        />
      )}

      {modalState.type === 'contact' && (
        <ContactModal onClose={() => setModalState({ type: 'none' })} />
      )}
    </div>
  );
}
