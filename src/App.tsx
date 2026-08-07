import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { DayPlanner } from './components/DayPlanner';
import { FocusPomodoro } from './components/FocusPomodoro';
import { UPSCMastery } from './components/UPSCMastery';
import { CollegeHub } from './components/CollegeHub';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { NightReflection } from './components/NightReflection';
import { SettingsModal } from './components/SettingsModal';
import { AICoachDrawer } from './components/AICoachDrawer';

import { ScheduleItem, LockedRoutine, CollegeClass, UPSCSyllabusTopic, CollegeAssignment, DailyLog, UserPreferences, DayOfWeek } from './types';
import { STUDY_TARGETS_BY_DAY } from './data/defaultData';
import { 
  getStoredLockedRoutines, 
  saveLockedRoutines, 
  getStoredCollegeClasses, 
  saveCollegeClasses, 
  getStoredScheduleForDate, 
  saveScheduleForDate, 
  getStoredUPSCSyllabus, 
  saveUPSCSyllabus, 
  getStoredAssignments, 
  saveAssignments, 
  getStoredDailyLogs, 
  saveDailyLog, 
  getStoredPreferences, 
  savePreferences 
} from './utils/storage';
import { generateAutoSchedule, getDurationMinutes } from './utils/timeUtils';

export default function App() {
  // Today's date YYYY-MM-DD
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDateStr, setSelectedDateStr] = useState<string>(todayStr);

  // Active view tab
  const [activeTab, setActiveTab] = useState<string>('planner');

  // Core Data States
  const [lockedRoutines, setLockedRoutines] = useState<LockedRoutine[]>(getStoredLockedRoutines());
  const [collegeClasses, setCollegeClasses] = useState<CollegeClass[]>(getStoredCollegeClasses());
  const [syllabus, setSyllabus] = useState<UPSCSyllabusTopic[]>(getStoredUPSCSyllabus());
  const [assignments, setAssignments] = useState<CollegeAssignment[]>(getStoredAssignments());
  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>(getStoredDailyLogs());
  const [preferences, setPreferences] = useState<UserPreferences>(getStoredPreferences());

  // Active Schedule State
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [isAutoScheduling, setIsAutoScheduling] = useState<boolean>(false);
  const [aiReasoning, setAiReasoning] = useState<string | undefined>(undefined);

  // Active Focus Task for Pomodoro Mode
  const [activeFocusTask, setActiveFocusTask] = useState<ScheduleItem | null>(null);

  // AI Coach Drawer State
  const [isAiCoachOpen, setIsAiCoachOpen] = useState<boolean>(false);

  // Calculate day of week for selected date
  const dateObj = new Date(selectedDateStr + 'T00:00:00');
  const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' }) as DayOfWeek;
  const studyTargets = STUDY_TARGETS_BY_DAY[dayOfWeek] || STUDY_TARGETS_BY_DAY['Monday'];

  // Load schedule for selected date on mount or date change
  useEffect(() => {
    const existing = getStoredScheduleForDate(selectedDateStr);
    if (existing && existing.length > 0) {
      setSchedule(existing);
    } else {
      // Auto-generate initial schedule for this day
      const dayCollegeClasses = collegeClasses.filter((c) => c.dayOfWeek === dayOfWeek);
      const generated = generateAutoSchedule(lockedRoutines, dayCollegeClasses, studyTargets);
      setSchedule(generated);
      saveScheduleForDate(selectedDateStr, generated);
    }
  }, [selectedDateStr]);

  // Save schedule when updated
  const handleUpdateSchedule = (newSchedule: ScheduleItem[]) => {
    setSchedule(newSchedule);
    saveScheduleForDate(selectedDateStr, newSchedule);
  };

  // Trigger Smart AI / Rule Auto Scheduler
  const handleTriggerAutoSchedule = async () => {
    setIsAutoScheduling(true);
    setAiReasoning(undefined);

    const dayCollegeClasses = collegeClasses.filter((c) => c.dayOfWeek === dayOfWeek);

    try {
      // Try AI endpoint on server
      const res = await fetch('/api/ai/auto-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDateStr,
          dayOfWeek,
          lockedRoutines,
          collegeClasses: dayCollegeClasses,
          customTasks: schedule.filter((i) => !i.isLocked),
          studyTargets,
          userPreferences: preferences
        })
      });

      const data = await res.json();
      if (data.success && data.schedule && data.schedule.length > 0) {
        // AI generated schedule
        const formatted: ScheduleItem[] = data.schedule.map((item: any, idx: number) => ({
          id: item.id || `ai-${idx}-${Date.now()}`,
          title: item.title,
          type: item.type || 'custom',
          startTime: item.startTime,
          endTime: item.endTime,
          isLocked: item.isLocked || false,
          notes: item.notes,
          completed: false
        }));

        setSchedule(formatted);
        saveScheduleForDate(selectedDateStr, formatted);
        if (data.reasoning) setAiReasoning(data.reasoning);
      } else {
        // Fallback to local rule-based scheduler
        const localGenerated = generateAutoSchedule(lockedRoutines, dayCollegeClasses, studyTargets);
        setSchedule(localGenerated);
        saveScheduleForDate(selectedDateStr, localGenerated);
        setAiReasoning('Rule-based Conflict-Free Auto-Scheduler executed successfully.');
      }
    } catch (e) {
      console.error('Auto schedule failed, using fallback:', e);
      const localGenerated = generateAutoSchedule(lockedRoutines, dayCollegeClasses, studyTargets);
      setSchedule(localGenerated);
      saveScheduleForDate(selectedDateStr, localGenerated);
      setAiReasoning('Rule-based Conflict-Free Auto-Scheduler executed successfully.');
    } finally {
      setIsAutoScheduling(false);
    }
  };

  // Start Focus Task
  const handleStartFocusTask = (task: ScheduleItem) => {
    setActiveFocusTask(task);
    setActiveTab('focus');
  };

  // Complete Focus Task
  const handleCompleteTask = (taskId: string, focusScore: number) => {
    const updated = schedule.map((item) =>
      item.id === taskId ? { ...item, completed: true, focusScore } : item
    );
    handleUpdateSchedule(updated);
    setActiveFocusTask(null);
  };

  // Handlers for settings / data saves
  const handleSaveLockedRoutines = (routines: LockedRoutine[]) => {
    setLockedRoutines(routines);
    saveLockedRoutines(routines);
  };

  const handleSaveCollegeClasses = (classes: CollegeClass[]) => {
    setCollegeClasses(classes);
    saveCollegeClasses(classes);
  };

  const handleSaveSyllabus = (newSyllabus: UPSCSyllabusTopic[]) => {
    setSyllabus(newSyllabus);
    saveUPSCSyllabus(newSyllabus);
  };

  const handleSaveAssignments = (newAssignments: CollegeAssignment[]) => {
    setAssignments(newAssignments);
    saveAssignments(newAssignments);
  };

  const handleSaveLog = (log: DailyLog) => {
    saveDailyLog(selectedDateStr, log);
    setDailyLogs((prev) => ({ ...prev, [selectedDateStr]: log }));
  };

  // Compute total logged study hours for today
  let totalLoggedMins = 0;
  let completedCount = 0;
  schedule.forEach((it) => {
    if (it.completed) {
      completedCount++;
      if (it.type === 'upsc_study' || it.type === 'college_study' || it.type === 'newspaper' || it.type === 'revision') {
        totalLoggedMins += getDurationMinutes(it.startTime, it.endTime);
      }
    }
  });

  const currentLog: DailyLog = dailyLogs[selectedDateStr] || {
    date: selectedDateStr,
    dayOfWeek,
    completedItemIds: [],
    actualUpscMinutes: 0,
    actualCollegeMinutes: 0,
    actualNewspaperMinutes: 0,
    actualRevisionMinutes: 0
  };

  // Calculate Streak Count
  const streakCount = Object.keys(dailyLogs).length || 12;

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#2D3028] font-sans antialiased selection:bg-[#E9EDC6] selection:text-[#4A4E3E]">
      
      {/* Top Navigation */}
      <Navbar
        selectedDateStr={selectedDateStr}
        onDateChange={setSelectedDateStr}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        streakCount={streakCount}
        onTriggerAutoSchedule={handleTriggerAutoSchedule}
        isAutoScheduling={isAutoScheduling}
        onOpenAiCoach={() => setIsAiCoachOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* 1. Day Planner Tab */}
        {activeTab === 'planner' && (
          <DayPlanner
            selectedDateStr={selectedDateStr}
            dayOfWeek={dayOfWeek}
            schedule={schedule}
            studyTargets={studyTargets}
            onUpdateSchedule={handleUpdateSchedule}
            onAutoSchedule={handleTriggerAutoSchedule}
            isAutoScheduling={isAutoScheduling}
            aiReasoning={aiReasoning}
            onStartFocusTask={handleStartFocusTask}
            lockedRoutines={lockedRoutines}
            collegeClasses={collegeClasses}
          />
        )}

        {/* 2. Focus Mode Tab */}
        {activeTab === 'focus' && (
          <FocusPomodoro
            activeTask={activeFocusTask}
            onCompleteTask={handleCompleteTask}
            onSelectAnotherTask={() => setActiveTab('planner')}
          />
        )}

        {/* 3. UPSC Mastery Tab */}
        {activeTab === 'upsc' && (
          <UPSCMastery
            syllabus={syllabus}
            onUpdateSyllabus={handleSaveSyllabus}
          />
        )}

        {/* 4. College Hub Tab */}
        {activeTab === 'college' && (
          <CollegeHub
            collegeClasses={collegeClasses}
            onUpdateClasses={handleSaveCollegeClasses}
            assignments={assignments}
            onUpdateAssignments={handleSaveAssignments}
          />
        )}

        {/* 5. Analytics Tab */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard streakCount={streakCount} />
        )}

        {/* 6. Night Reflection Tab */}
        {activeTab === 'night' && (
          <NightReflection
            selectedDateStr={selectedDateStr}
            dailyLog={currentLog}
            onSaveDailyLog={handleSaveLog}
            completedTasksCount={completedCount}
            totalStudyHoursLogged={totalLoggedMins / 60}
          />
        )}

        {/* 7. Settings Tab */}
        {activeTab === 'settings' && (
          <SettingsModal
            lockedRoutines={lockedRoutines}
            onSaveLockedRoutines={handleSaveLockedRoutines}
            preferences={preferences}
            onSavePreferences={(p) => {
              setPreferences(p);
              savePreferences(p);
            }}
          />
        )}

      </main>

      {/* AI Coach Drawer */}
      <AICoachDrawer
        isOpen={isAiCoachOpen}
        onClose={() => setIsAiCoachOpen(false)}
        upscProgressSummary={`${syllabus.filter((t) => t.status === 'Completed').length} / ${syllabus.length} topics covered`}
        collegeProgressSummary={`${collegeClasses.length} weekly classes active`}
      />

    </div>
  );
}
