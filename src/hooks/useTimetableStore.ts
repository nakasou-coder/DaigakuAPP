import { useEffect, useState } from 'react';
import { useCloudSync } from './useCloudSync';
import { AcademicEvent } from '../data/academicCalendar';
import { DEFAULT_SETTINGS } from '../data/defaultSettings';
import { AppSettings, Course, Semester, Year, getSemester, normalizeUrl } from '../types/timetable';

const STORAGE_KEY = 'weekly_schedule_v1';

interface PersistedState {
  events: AcademicEvent[];
  initialized: boolean;
  courses: Course[];
  settings: AppSettings;
}

function normalize(parsed: Partial<PersistedState>): PersistedState {
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.settings ?? {}),
    showSixthPeriod: true,
  };
  // 学期の情報がない授業は、今の学期の授業として扱う
  const semester = getSemester(new Date());
  const courses = (Array.isArray(parsed.courses) ? parsed.courses : []).map((c) => ({
    ...c,
    // 保存データ由来のURLも、http/https 以外は使わない
    assignments: (c.assignments ?? []).map((a) => ({ ...a, url: a.url ? normalizeUrl(a.url) : undefined })),
    year: c.year ?? settings.currentYear,
    semester: c.semester ?? semester,
  }));
  return {
    initialized: true,
    courses,
    events: Array.isArray(parsed.events) ? parsed.events : [],
    settings,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return normalize(raw ? (JSON.parse(raw) as Partial<PersistedState>) : {});
  } catch {
    return normalize({});
  }
}

export function useTimetableStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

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

  const cloud = useCloudSync(state, (remote) => setState(normalize(remote as Partial<PersistedState>)));

  return {
    cloud,
    events: state.events,
    setEvents,
    courses: state.courses,
    settings: state.settings,
    setCourses,
    setSettings,
    clearAllCourses,
  };
}
