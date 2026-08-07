import { ScheduleItem, LockedRoutine, CollegeClass, StudyTargets, DayOfWeek } from '../types';
import { FIXED_LOCKED_ROUTINES } from '../data/defaultData';

/** Convert "HH:MM" (24h) string to total minutes since midnight */
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const [hours, minutes] = timeStr.split(':').map(Number);
  return (hours || 0) * 60 + (minutes || 0);
}

/** Convert total minutes since midnight back to "HH:MM" string */
export function minutesToTime(totalMinutes: number): string {
  let m = Math.max(0, totalMinutes % (24 * 60));
  const hours = Math.floor(m / 60);
  const mins = m % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

/** Format 24h "HH:MM" into readable 12h format e.g. "05:45" -> "5:45 AM" */
export function formatTo12Hour(timeStr: string): string {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const displayHours = h % 12 === 0 ? 12 : h % 12;
  return `${displayHours}:${m.toString().padStart(2, '0')} ${period}`;
}

/** Check if two time intervals [startA, endA) and [startB, endB) overlap */
export function doIntervalsOverlap(startA: string, endA: string, startB: string, endB: string): boolean {
  const sA = timeToMinutes(startA);
  const eA = timeToMinutes(endA);
  const sB = timeToMinutes(startB);
  const eB = timeToMinutes(endB);

  return Math.max(sA, sB) < Math.min(eA, eB);
}

/** Calculate duration in minutes between startTime and endTime */
export function getDurationMinutes(startTime: string, endTime: string): number {
  const start = timeToMinutes(startTime);
  let end = timeToMinutes(endTime);
  if (end < start) {
    end += 24 * 60; // Crosses midnight
  }
  return end - start;
}

/** Format duration into human readable string e.g. "1h 30m" */
export function formatDuration(minutes: number): string {
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

/** Sort schedule items chronologically */
export function sortScheduleItems(items: ScheduleItem[]): ScheduleItem[] {
  return [...items].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

/** Check for any overlaps across a schedule list. Returns list of conflicting items */
export function findScheduleConflicts(items: ScheduleItem[]): { itemA: ScheduleItem; itemB: ScheduleItem }[] {
  const conflicts: { itemA: ScheduleItem; itemB: ScheduleItem }[] = [];
  const sorted = sortScheduleItems(items);

  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (doIntervalsOverlap(sorted[i].startTime, sorted[i].endTime, sorted[j].startTime, sorted[j].endTime)) {
        conflicts.push({ itemA: sorted[i], itemB: sorted[j] });
      }
    }
  }

  return conflicts;
}

/**
 * Smart Rule-Based Auto-Scheduler Fallback
 * Generates an optimal conflict-free schedule given locked routines, college classes, and study targets.
 */
export function generateAutoSchedule(
  lockedRoutines: LockedRoutine[],
  collegeClasses: CollegeClass[],
  studyTargets: StudyTargets
): ScheduleItem[] {
  const items: ScheduleItem[] = [];

  // 1. Convert Locked Routines into ScheduleItems
  for (const lr of lockedRoutines) {
    if (lr.title.includes('Sleep')) continue; // Don't block whole sleep window in daytime timeline
    items.push({
      id: `lr-${lr.id}`,
      title: lr.title,
      type: 'routine',
      startTime: lr.startTime,
      endTime: lr.endTime,
      isLocked: true,
      notes: lr.description
    });
  }

  // 2. Convert College Classes into ScheduleItems
  for (const cc of collegeClasses) {
    items.push({
      id: `cc-${cc.id}`,
      title: `${cc.subject} 🏛️`,
      type: 'college_class',
      startTime: cc.startTime,
      endTime: cc.endTime,
      isLocked: true,
      category: cc.code || 'College',
      notes: `Room: ${cc.room || 'TBD'} | ${cc.professor || ''}`
    });
  }

  // Sort locked items
  items.sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  // Find all free continuous time gaps between 05:45 and 23:00
  const dayStartMinutes = timeToMinutes('05:45');
  const dayEndMinutes = timeToMinutes('23:00');

  // We will build occupied intervals
  const occupied: { start: number; end: number }[] = items.map(it => ({
    start: timeToMinutes(it.startTime),
    end: timeToMinutes(it.endTime)
  })).sort((a, b) => a.start - b.start);

  // Merge occupied intervals
  const mergedOccupied: { start: number; end: number }[] = [];
  for (const interval of occupied) {
    if (!mergedOccupied.length) {
      mergedOccupied.push({ ...interval });
    } else {
      const last = mergedOccupied[mergedOccupied.length - 1];
      if (interval.start < last.end) {
        last.end = Math.max(last.end, interval.end);
      } else {
        mergedOccupied.push({ ...interval });
      }
    }
  }

  // Find free intervals
  const freeIntervals: { start: number; end: number }[] = [];
  let currentStart = dayStartMinutes;

  for (const occ of mergedOccupied) {
    if (occ.start > currentStart) {
      freeIntervals.push({ start: currentStart, end: occ.start });
    }
    currentStart = Math.max(currentStart, occ.end);
  }
  if (currentStart < dayEndMinutes) {
    freeIntervals.push({ start: currentStart, end: dayEndMinutes });
  }

  // Targets to allocate in minutes:
  let remainingNewspaper = studyTargets.newspaperMinutes; // 30
  let remainingUpsc = studyTargets.upscHours * 60;        // e.g. 180 min
  let remainingCollege = studyTargets.collegeHours * 60;  // e.g. 180 min
  let remainingRevision = studyTargets.revisionMinutes;   // e.g. 30 min
  let remainingPlanning = (studyTargets.weeklyPlanningMinutes || 0); // e.g. 60 min if Sunday

  // Helper to place task in a free interval
  let taskIdCounter = 100;

  for (let gapIndex = 0; gapIndex < freeIntervals.length; gapIndex++) {
    let { start, end } = freeIntervals[gapIndex];
    let availableDuration = end - start;

    if (availableDuration < 15) continue; // Skip tiny gaps under 15 min

    // 1. Allocate Newspaper if not allocated yet
    if (remainingNewspaper > 0 && availableDuration >= 30) {
      const dur = 30;
      items.push({
        id: `auto-${taskIdCounter++}`,
        title: 'Newspaper & Current Affairs 📰',
        type: 'newspaper',
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + dur),
        category: 'UPSC Current Affairs',
        notes: 'The Hindu / Indian Express Editorial & Policy Analysis'
      });
      start += dur;
      availableDuration -= dur;
      remainingNewspaper = 0;
    }

    // 2. Allocate UPSC Study block (60-90 min focus block)
    while (remainingUpsc > 0 && availableDuration >= 45) {
      const blockLength = Math.min(remainingUpsc, availableDuration >= 90 ? 90 : availableDuration);
      items.push({
        id: `auto-${taskIdCounter++}`,
        title: 'UPSC Deep Study Session 🎯',
        type: 'upsc_study',
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + blockLength),
        category: 'UPSC Core GS',
        notes: 'Polity / History / Geography / Environment Focus'
      });
      start += blockLength;
      availableDuration -= blockLength;
      remainingUpsc -= blockLength;

      // Add a 10 min break if gap still allows
      if (availableDuration >= 15 && remainingUpsc > 0) {
        items.push({
          id: `auto-${taskIdCounter++}`,
          title: 'Restorative Break ☕',
          type: 'break',
          startTime: minutesToTime(start),
          endTime: minutesToTime(start + 10),
          notes: 'Hydrate, stretch, rest eyes'
        });
        start += 10;
        availableDuration -= 10;
      }
    }

    // 3. Allocate College Study block (45-60 min)
    while (remainingCollege > 0 && availableDuration >= 45) {
      const blockLength = Math.min(remainingCollege, availableDuration >= 60 ? 60 : availableDuration);
      items.push({
        id: `auto-${taskIdCounter++}`,
        title: 'College Academic Study 💻',
        type: 'college_study',
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + blockLength),
        category: 'College Semester',
        notes: 'Assignments / Lab Code / Semester Revision'
      });
      start += blockLength;
      availableDuration -= blockLength;
      remainingCollege -= blockLength;

      // Short break
      if (availableDuration >= 15 && remainingCollege > 0) {
        items.push({
          id: `auto-${taskIdCounter++}`,
          title: 'Quick Stretch Break 🌿',
          type: 'break',
          startTime: minutesToTime(start),
          endTime: minutesToTime(start + 10)
        });
        start += 10;
        availableDuration -= 10;
      }
    }

    // 4. Allocate Revision session
    if (remainingRevision > 0 && availableDuration >= 30) {
      const blockLength = Math.min(remainingRevision, availableDuration);
      items.push({
        id: `auto-${taskIdCounter++}`,
        title: 'Daily Core Revision ⚡',
        type: 'revision',
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + blockLength),
        category: 'Active Recall',
        notes: 'Flashcards, formula sheets, key polity articles'
      });
      start += blockLength;
      availableDuration -= blockLength;
      remainingRevision -= blockLength;
    }

    // 5. Allocate Weekly Planning (Sunday)
    if (remainingPlanning > 0 && availableDuration >= 30) {
      const blockLength = Math.min(remainingPlanning, availableDuration);
      items.push({
        id: `auto-${taskIdCounter++}`,
        title: 'Weekly Strategy & Target Planning 🗓️',
        type: 'custom',
        startTime: minutesToTime(start),
        endTime: minutesToTime(start + blockLength),
        category: 'Planning',
        notes: 'Review syllabus goals, map upcoming college exams'
      });
      start += blockLength;
      availableDuration -= blockLength;
      remainingPlanning -= blockLength;
    }
  }

  return sortScheduleItems(items);
}
