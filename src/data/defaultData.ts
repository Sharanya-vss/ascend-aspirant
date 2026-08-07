import { LockedRoutine, CollegeClass, StudyTargets, DayOfWeek, UPSCSyllabusTopic, CollegeAssignment } from '../types';

export const FIXED_LOCKED_ROUTINES: LockedRoutine[] = [
  {
    id: 'lr-1',
    title: 'Morning Walk 🚶',
    startTime: '05:45',
    endTime: '07:30',
    icon: 'Footprints',
    description: 'Outdoor walk, fresh air, mind priming'
  },
  {
    id: 'lr-2',
    title: 'Workout 💪',
    startTime: '07:30',
    endTime: '08:00',
    icon: 'Dumbbell',
    description: 'Strength / Movement / Core training'
  },
  {
    id: 'lr-3',
    title: 'Freshen Up + Shower + Skincare 🚿',
    startTime: '08:00',
    endTime: '08:30',
    icon: 'Sparkles',
    description: 'Morning hygiene & skincare routine'
  },
  {
    id: 'lr-4',
    title: 'Breakfast 🍳',
    startTime: '08:30',
    endTime: '09:00',
    icon: 'Utensils',
    description: 'Nutritious fuel for brain focus'
  },
  {
    id: 'lr-5',
    title: 'Dinner 🍽️',
    startTime: '21:00',
    endTime: '22:00',
    icon: 'UtensilsCrossed',
    description: 'Family time / relaxed dinner'
  },
  {
    id: 'lr-6',
    title: 'Night Skincare + Clean Room + Arrange Bag ✨',
    startTime: '22:00',
    endTime: '22:30',
    icon: 'Moon',
    description: 'Environment prep for frictionless morning'
  },
  {
    id: 'lr-7',
    title: 'Reflection + Gratitude + Plan Tomorrow 📖',
    startTime: '22:30',
    endTime: '23:00',
    icon: 'BookOpen',
    description: 'Journaling, log achievements, confirm schedule'
  },
  {
    id: 'lr-8',
    title: 'Sleep 😴',
    startTime: '23:15',
    endTime: '05:45',
    icon: 'Bed',
    description: 'Restorative deep sleep (7 hrs)'
  }
];

export const STUDY_TARGETS_BY_DAY: Record<DayOfWeek, StudyTargets> = {
  Monday: {
    upscHours: 3,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 30
  },
  Tuesday: {
    upscHours: 3,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 30
  },
  Wednesday: {
    upscHours: 3,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 30
  },
  Thursday: {
    upscHours: 3,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 30
  },
  Friday: {
    upscHours: 3,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 30
  },
  Saturday: {
    upscHours: 7,
    collegeHours: 3,
    newspaperMinutes: 30,
    revisionMinutes: 60
  },
  Sunday: {
    upscHours: 7,
    collegeHours: 2.5,
    newspaperMinutes: 30,
    revisionMinutes: 60,
    weeklyPlanningMinutes: 60
  }
};

export const DEFAULT_COLLEGE_CLASSES: CollegeClass[] = [
  // Monday
  { id: 'cc-m1', subject: 'MOS (Mechanics of Solids)', code: 'MOS', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Monday', startTime: '09:00', endTime: '09:50' },
  { id: 'cc-m2', subject: 'BM&CT (Building Materials & Construction Tech)', code: 'BM&CT', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Monday', startTime: '10:00', endTime: '10:50' },
  { id: 'cc-m3', subject: 'CE LAB-1 SECTION-A', code: 'CE-LAB1-A', room: 'Civil Lab 1', professor: 'Lab Staff', dayOfWeek: 'Monday', startTime: '13:00', endTime: '14:50' },

  // Tuesday
  { id: 'cc-t1', subject: 'MOS (Mechanics of Solids)', code: 'MOS', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Tuesday', startTime: '09:00', endTime: '09:50' },
  { id: 'cc-t2', subject: 'HE (Hydraulics Engineering)', code: 'HE', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Tuesday', startTime: '10:00', endTime: '10:50' },
  { id: 'cc-t3', subject: 'GEOINFORMATICS', code: 'GEO', room: 'Hall 102', professor: 'Dept. Faculty', dayOfWeek: 'Tuesday', startTime: '11:00', endTime: '11:50' },
  { id: 'cc-t4', subject: 'CE LAB-1 SECTION-B', code: 'CE-LAB1-B', room: 'Civil Lab 1', professor: 'Lab Staff', dayOfWeek: 'Tuesday', startTime: '15:00', endTime: '16:50' },

  // Wednesday
  { id: 'cc-w1', subject: 'HE (Hydraulics Engineering)', code: 'HE', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '09:50' },
  { id: 'cc-w2', subject: 'BM&CT (Building Materials & Construction Tech)', code: 'BM&CT', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Wednesday', startTime: '10:00', endTime: '10:50' },
  { id: 'cc-w3', subject: 'IML LAB (Machine Learning Lab)', code: 'IML-LAB', room: 'Computing Lab', professor: 'Dept. Faculty', dayOfWeek: 'Wednesday', startTime: '14:00', endTime: '15:50' },
  { id: 'cc-w4', subject: 'MOS TUTORIAL', code: 'MOS-TUT', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Wednesday', startTime: '17:00', endTime: '17:50' },
  { id: 'cc-w5', subject: 'IML (Intro to Machine Learning)', code: 'IML', room: 'Auditorium', professor: 'Dept. Faculty', dayOfWeek: 'Wednesday', startTime: '18:00', endTime: '19:30' },

  // Thursday
  { id: 'cc-th1', subject: 'MOS (Mechanics of Solids)', code: 'MOS', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Thursday', startTime: '09:00', endTime: '09:50' },
  { id: 'cc-th2', subject: 'BM&CT (Building Materials & Construction Tech)', code: 'BM&CT', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Thursday', startTime: '10:00', endTime: '10:50' },
  { id: 'cc-th3', subject: 'GEOINFORMATICS', code: 'GEO', room: 'Hall 102', professor: 'Dept. Faculty', dayOfWeek: 'Thursday', startTime: '11:00', endTime: '11:50' },
  { id: 'cc-th4', subject: 'HE TUTORIAL (Hydraulics Engineering Tutorial)', code: 'HE-TUT', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Thursday', startTime: '17:00', endTime: '17:50' },

  // Friday
  { id: 'cc-f1', subject: 'HE (Hydraulics Engineering)', code: 'HE', room: 'Hall 101', professor: 'Dept. Faculty', dayOfWeek: 'Friday', startTime: '10:00', endTime: '10:50' },
  { id: 'cc-f2', subject: 'GEOINFORMATICS', code: 'GEO', room: 'Hall 102', professor: 'Dept. Faculty', dayOfWeek: 'Friday', startTime: '11:00', endTime: '11:50' },
  { id: 'cc-f3', subject: 'GEOINFORMATICS LAB', code: 'GEO-LAB', room: 'Survey Lab', professor: 'Dept. Faculty', dayOfWeek: 'Friday', startTime: '15:00', endTime: '16:50' },

  // Saturday
  { id: 'cc-s1', subject: 'IML (Intro to Machine Learning)', code: 'IML', room: 'Auditorium', professor: 'Dept. Faculty', dayOfWeek: 'Saturday', startTime: '15:00', endTime: '15:50' }
];

export const INITIAL_UPSC_TOPICS: UPSCSyllabusTopic[] = [
  // GS-1
  { id: 'upsc-1', paper: 'GS-1', subject: 'Indian Heritage & History', topic: 'Ancient India - Indus Valley Civilization & Vedic Period', status: 'Completed', revisionCount: 2, lastRevised: '2026-08-01' },
  { id: 'upsc-2', paper: 'GS-1', subject: 'Indian Heritage & History', topic: 'Modern History - Freedom Struggle (1857 to 1947)', status: 'In Progress', revisionCount: 1, lastRevised: '2026-08-05' },
  { id: 'upsc-3', paper: 'GS-1', subject: 'Geography', topic: 'Physical Geography - Climatology & Oceanography', status: 'In Progress', revisionCount: 0 },
  
  // GS-2
  { id: 'upsc-4', paper: 'GS-2', subject: 'Polity & Governance', topic: 'Indian Constitution - Preamble, Fundamental Rights & DPSP', status: 'Completed', revisionCount: 3, lastRevised: '2026-08-04' },
  { id: 'upsc-5', paper: 'GS-2', subject: 'Polity & Governance', topic: 'Parliament, State Legislatures & Federal System', status: 'In Progress', revisionCount: 1 },
  { id: 'upsc-6', paper: 'GS-2', subject: 'International Relations', topic: 'India and its Neighborhood Relations (Act East, QUAD)', status: 'In Progress', revisionCount: 0 },

  // GS-3
  { id: 'upsc-7', paper: 'GS-3', subject: 'Economy', topic: 'Indian Economy - Growth, Budgeting & Inflation', status: 'In Progress', revisionCount: 1, lastRevised: '2026-08-06' },
  { id: 'upsc-8', paper: 'GS-3', subject: 'Environment', topic: 'Biodiversity, Climate Change & COP Summits', status: 'Not Started', revisionCount: 0 },
  
  // GS-4
  { id: 'upsc-9', paper: 'GS-4', subject: 'Ethics', topic: 'Human Values, Attitude & Emotional Intelligence', status: 'Not Started', revisionCount: 0 },

  // Optional
  { id: 'upsc-10', paper: 'Optional', subject: 'Public Administration / Geography', topic: 'Paper I - Section A Core Concepts', status: 'In Progress', revisionCount: 1 }
];

export const INITIAL_ASSIGNMENTS: CollegeAssignment[] = [];
