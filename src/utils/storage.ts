import { ScheduleItem, LockedRoutine, CollegeClass, UPSCSyllabusTopic, CollegeAssignment, DailyLog, UserPreferences, DayOfWeek } from '../types';
import { FIXED_LOCKED_ROUTINES, DEFAULT_COLLEGE_CLASSES, INITIAL_UPSC_TOPICS, INITIAL_ASSIGNMENTS } from '../data/defaultData';

const STORAGE_KEYS = {
  SCHEDULE_BY_DATE: 'upsc_planner_schedules_v2',
  LOCKED_ROUTINES: 'upsc_planner_locked_routines_v1',
  COLLEGE_CLASSES: 'upsc_planner_college_classes_v3',
  UPSC_SYLLABUS: 'upsc_planner_upsc_syllabus_v1',
  ASSIGNMENTS: 'upsc_planner_assignments_v2',
  DAILY_LOGS: 'upsc_planner_daily_logs_v1',
  PREFERENCES: 'upsc_planner_user_prefs_v1'
};

export function getStoredLockedRoutines(): LockedRoutine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LOCKED_ROUTINES);
    return raw ? JSON.parse(raw) : FIXED_LOCKED_ROUTINES;
  } catch {
    return FIXED_LOCKED_ROUTINES;
  }
}

export function saveLockedRoutines(routines: LockedRoutine[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.LOCKED_ROUTINES, JSON.stringify(routines));
  } catch (e) {
    console.error('Error saving locked routines:', e);
  }
}

export function getStoredCollegeClasses(): CollegeClass[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COLLEGE_CLASSES);
    return raw ? JSON.parse(raw) : DEFAULT_COLLEGE_CLASSES;
  } catch {
    return DEFAULT_COLLEGE_CLASSES;
  }
}

export function saveCollegeClasses(classes: CollegeClass[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.COLLEGE_CLASSES, JSON.stringify(classes));
  } catch (e) {
    console.error('Error saving college classes:', e);
  }
}

export function getStoredScheduleForDate(dateStr: string): ScheduleItem[] | null {
  try {
    const rawMap = localStorage.getItem(STORAGE_KEYS.SCHEDULE_BY_DATE);
    if (!rawMap) return null;
    const map = JSON.parse(rawMap);
    return map[dateStr] || null;
  } catch {
    return null;
  }
}

export function saveScheduleForDate(dateStr: string, items: ScheduleItem[]) {
  try {
    const rawMap = localStorage.getItem(STORAGE_KEYS.SCHEDULE_BY_DATE);
    const map = rawMap ? JSON.parse(rawMap) : {};
    map[dateStr] = items;
    localStorage.setItem(STORAGE_KEYS.SCHEDULE_BY_DATE, JSON.stringify(map));
  } catch (e) {
    console.error('Error saving schedule for date:', e);
  }
}

export function getStoredUPSCSyllabus(): UPSCSyllabusTopic[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.UPSC_SYLLABUS);
    return raw ? JSON.parse(raw) : INITIAL_UPSC_TOPICS;
  } catch {
    return INITIAL_UPSC_TOPICS;
  }
}

export function saveUPSCSyllabus(topics: UPSCSyllabusTopic[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.UPSC_SYLLABUS, JSON.stringify(topics));
  } catch (e) {
    console.error('Error saving UPSC syllabus:', e);
  }
}

export function getStoredAssignments(): CollegeAssignment[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ASSIGNMENTS);
    return raw ? JSON.parse(raw) : INITIAL_ASSIGNMENTS;
  } catch {
    return INITIAL_ASSIGNMENTS;
  }
}

export function saveAssignments(assignments: CollegeAssignment[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  } catch (e) {
    console.error('Error saving assignments:', e);
  }
}

export function getStoredDailyLogs(): Record<string, DailyLog> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_LOGS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveDailyLog(dateStr: string, log: DailyLog) {
  try {
    const logs = getStoredDailyLogs();
    logs[dateStr] = log;
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(logs));
  } catch (e) {
    console.error('Error saving daily log:', e);
  }
}

export function getStoredPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return raw ? JSON.parse(raw) : {
      userName: 'Aspirant',
      morningWalkTime: { start: '05:45', end: '07:30' },
      pomodoroWorkMinutes: 25,
      pomodoroBreakMinutes: 5,
      soundEnabled: true,
      ambientSound: 'none',
      autoScheduleStrictness: 'balanced'
    };
  } catch {
    return {
      userName: 'Aspirant',
      morningWalkTime: { start: '05:45', end: '07:30' },
      pomodoroWorkMinutes: 25,
      pomodoroBreakMinutes: 5,
      soundEnabled: true,
      ambientSound: 'none',
      autoScheduleStrictness: 'balanced'
    };
  }
}

export function savePreferences(prefs: UserPreferences) {
  try {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(prefs));
  } catch (e) {
    console.error('Error saving preferences:', e);
  }
}

export function exportAllDataJSON(): string {
  const data = {
    lockedRoutines: getStoredLockedRoutines(),
    collegeClasses: getStoredCollegeClasses(),
    syllabus: getStoredUPSCSyllabus(),
    assignments: getStoredAssignments(),
    dailyLogs: getStoredDailyLogs(),
    preferences: getStoredPreferences(),
    schedules: JSON.parse(localStorage.getItem(STORAGE_KEYS.SCHEDULE_BY_DATE) || '{}'),
    exportDate: new Date().toISOString()
  };
  return JSON.stringify(data, null, 2);
}

export function importAllDataJSON(jsonStr: string): boolean {
  try {
    const parsed = JSON.parse(jsonStr);
    if (parsed.lockedRoutines) saveLockedRoutines(parsed.lockedRoutines);
    if (parsed.collegeClasses) saveCollegeClasses(parsed.collegeClasses);
    if (parsed.syllabus) saveUPSCSyllabus(parsed.syllabus);
    if (parsed.assignments) saveAssignments(parsed.assignments);
    if (parsed.preferences) savePreferences(parsed.preferences);
    if (parsed.dailyLogs) localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(parsed.dailyLogs));
    if (parsed.schedules) localStorage.setItem(STORAGE_KEYS.SCHEDULE_BY_DATE, JSON.stringify(parsed.schedules));
    return true;
  } catch (e) {
    console.error('Failed to import data:', e);
    return false;
  }
}

export function resetAllToDefaults() {
  localStorage.clear();
}
