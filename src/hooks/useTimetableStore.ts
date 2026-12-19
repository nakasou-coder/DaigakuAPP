import { useEffect, useState } from 'react';
import { AcademicEvent } from '../data/academicCalendar';
import { DEFAULT_SETTINGS } from '../data/defaultSettings';
import { AppSettings, Course, Semester, Year, getSemester } from '../types/timetable';

const STORAGE_KEY = 'weekly_schedule_v1';

interface PersistedState {
  events: AcademicEvent[];
  initialized: boolean;
  courses: Course[];
  settings: AppSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        initialized: true,
        courses: [],
        events: [],
        settings: DEFAULT_SETTINGS,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      initialized: true,
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        showSixthPeriod: true,
      },
    };
  } catch {
    return {
      initialized: true,
      courses: [],
      events: [],
      settings: DEFAULT_SETTINGS,
    };
  }
}

export function useTimetableStore() {
  const [state, setState] = useState<PersistedState>(() => {
    const loaded = loadInitialState();
    // 学期の情報がない授業は、今の学期の授業として扱う
    const semester = getSemester(new Date());
    return { ...loaded, courses: loaded.courses.map((c) => ({
      ...c,
      year: c.year ?? loaded.settings.currentYear,
      semester: c.semester ?? semester,
    })) };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode errors safely
    }
  }, [state]);

  const setCourses = (updater: Course[] | ((prev: Course[]) => Course[])) => {
    setState((prev) => ({
      ...prev,
      courses: typeof updater === 'function' ? updater(prev.courses) : updater,
    }));
  };

  const setSettings = (updater: AppSettings | ((prev: AppSettings) => AppSettings)) => {
    setState((prev) => ({
      ...prev,
      settings: typeof updater === 'function' ? updater(prev.settings) : updater,
    }));
  };

  const clearAllCourses = (year: Year, semester: Semester) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.year !== year || c.semester !== semester),
    }));
  };

  const setEvents = (updater: (prev: AcademicEvent[]) => AcademicEvent[]) => {
    setState((prev) => ({ ...prev, events: updater(prev.events) }));
  };

  return {
    events: state.events,
    setEvents,
    courses: state.courses,
    settings: state.settings,
    setCourses,
    setSettings,
    clearAllCourses,
  };
}
