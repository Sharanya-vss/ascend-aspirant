export type ActivityType = 
  | 'routine'
  | 'college_class'
  | 'upsc_study'
  | 'college_study'
  | 'newspaper'
  | 'revision'
  | 'break'
  | 'custom';

export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';

export interface ScheduleItem {
  id: string;
  title: string;
  type: ActivityType;
  startTime: string; // HH:MM 24hr format, e.g. "05:45"
  endTime: string;   // HH:MM 24hr format, e.g. "07:30"
  isLocked?: boolean;
  completed?: boolean;
  category?: string; // e.g. "GS-1", "Polity", "Data Structures", "Walk"
  notes?: string;
  focusScore?: number; // 1-5 rating on completion
}

export interface LockedRoutine {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  icon: string;
  description?: string;
}

export interface CollegeClass {
  id: string;
  subject: string;
  code?: string;
  room?: string;
  professor?: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface StudyTargets {
  upscHours: number;          // e.g. 3 for Mon-Fri, 7 for Sat/Sun
  collegeHours: number;       // e.g. 3 for Mon-Fri, 3 Sat, 2.5 Sun
  newspaperMinutes: number;   // 30
  revisionMinutes: number;    // 30 for Mon-Fri, 60 Sat/Sun
  weeklyPlanningMinutes?: number; // 60 for Sun
}

export interface UPSCSyllabusTopic {
  id: string;
  paper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'CSAT' | 'Optional' | 'Essay';
  subject: string;
  topic: string;
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Revised';
  revisionCount: number;
  lastRevised?: string;
}

export interface CollegeAssignment {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Submitted';
  estimatedHours: number;
}

export interface DailyLog {
  date: string; // YYYY-MM-DD
  dayOfWeek: DayOfWeek;
  completedItemIds: string[];
  actualUpscMinutes: number;
  actualCollegeMinutes: number;
  actualNewspaperMinutes: number;
  actualRevisionMinutes: number;
  gratitudeNotes?: string;
  reflectionNotes?: string;
  dayRating?: number; // 1-5
  aiRecap?: string;
}

export interface UserPreferences {
  userName: string;
  morningWalkTime: { start: string; end: string };
  pomodoroWorkMinutes: number;
  pomodoroBreakMinutes: number;
  soundEnabled: boolean;
  ambientSound: 'none' | 'rain' | 'lofi' | 'brown_noise' | 'forest';
  autoScheduleStrictness: 'balanced' | 'aggressive' | 'relaxed';
}
