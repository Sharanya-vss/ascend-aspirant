import React, { useState } from 'react';
import { 
  ScheduleItem, 
  StudyTargets, 
  DayOfWeek, 
  LockedRoutine, 
  CollegeClass 
} from '../types';
import { 
  formatTo12Hour, 
  getDurationMinutes, 
  formatDuration, 
  findScheduleConflicts, 
  timeToMinutes,
  minutesToTime
} from '../utils/timeUtils';
import { 
  CheckCircle2, 
  Circle, 
  Lock, 
  Sparkles, 
  Plus, 
  Trash2, 
  Clock, 
  AlertTriangle, 
  Play, 
  Star, 
  ChevronDown, 
  ChevronUp, 
  BookOpen, 
  Layers, 
  Newspaper, 
  RotateCw,
  Zap,
  Info
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface DayPlannerProps {
  selectedDateStr: string;
  dayOfWeek: DayOfWeek;
  schedule: ScheduleItem[];
  studyTargets: StudyTargets;
  onUpdateSchedule: (newSchedule: ScheduleItem[]) => void;
  onAutoSchedule: () => void;
  isAutoScheduling: boolean;
  aiReasoning?: string;
  onStartFocusTask: (task: ScheduleItem) => void;
  lockedRoutines: LockedRoutine[];
  collegeClasses: CollegeClass[];
}

export const DayPlanner: React.FC<DayPlannerProps> = ({
  selectedDateStr,
  dayOfWeek,
  schedule,
  studyTargets,
  onUpdateSchedule,
  onAutoSchedule,
  isAutoScheduling,
  aiReasoning,
  onStartFocusTask,
  lockedRoutines,
  collegeClasses
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  
  // New Task Form State
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<ScheduleItem['type']>('upsc_study');
  const [newStartTime, setNewStartTime] = useState('16:00');
  const [newEndTime, setNewEndTime] = useState('17:30');
  const [newCategory, setNewCategory] = useState('');
  const [newNotes, setNewNotes] = useState('');

  // Check conflicts
  const conflicts = findScheduleConflicts(schedule);

  // Calculate actual logged study minutes by category
  let completedUpscMins = 0;
  let completedCollegeMins = 0;
  let completedNewspaperMins = 0;
  let completedRevisionMins = 0;

  let totalUpscMinsInSchedule = 0;
  let totalCollegeMinsInSchedule = 0;

  schedule.forEach(item => {
    const dur = getDurationMinutes(item.startTime, item.endTime);
    if (item.type === 'upsc_study') totalUpscMinsInSchedule += dur;
    if (item.type === 'college_study') totalCollegeMinsInSchedule += dur;

    if (item.completed) {
      if (item.type === 'upsc_study') completedUpscMins += dur;
      if (item.type === 'college_study') completedCollegeMins += dur;
      if (item.type === 'newspaper') completedNewspaperMins += dur;
      if (item.type === 'revision') completedRevisionMins += dur;
    }
  });

  const targetUpscMins = studyTargets.upscHours * 60;
  const targetCollegeMins = studyTargets.collegeHours * 60;
  const targetNewspaperMins = studyTargets.newspaperMinutes;
  const targetRevisionMins = studyTargets.revisionMinutes;

  const totalTargetMins = targetUpscMins + targetCollegeMins + targetNewspaperMins + targetRevisionMins;
  const totalCompletedMins = completedUpscMins + completedCollegeMins + completedNewspaperMins + completedRevisionMins;
  const overallCompletionPct = Math.min(100, Math.round((totalCompletedMins / (totalTargetMins || 1)) * 100));

  // Toggle item completion
  const handleToggleComplete = (id: string) => {
    const updated = schedule.map(item => {
      if (item.id === id) {
        const isNowCompleted = !item.completed;
        if (isNowCompleted) {
          // Fire mini celebratory confetti
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.7 }
          });
        }
        return { ...item, completed: isNowCompleted };
      }
      return item;
    });
    onUpdateSchedule(updated);
  };

  // Delete non-locked item
  const handleDeleteItem = (id: string) => {
    const updated = schedule.filter(item => item.id !== id);
    onUpdateSchedule(updated);
  };

  // Set focus rating
  const handleSetFocusRating = (id: string, score: number) => {
    const updated = schedule.map(item => item.id === id ? { ...item, focusScore: score } : item);
    onUpdateSchedule(updated);
  };

  // Add Custom Task
  const handleCreateCustomTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: ScheduleItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      type: newType,
      startTime: newStartTime,
      endTime: newEndTime,
      category: newCategory || undefined,
      notes: newNotes || undefined,
      completed: false
    };

    const newSched = [...schedule, newItem].sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
    onUpdateSchedule(newSched);
    setShowAddModal(false);
    setNewTitle('');
    setNewNotes('');
  };

  // Save Edit Item
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated = schedule.map(item => item.id === editingItem.id ? editingItem : item)
      .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

    onUpdateSchedule(updated);
    setEditingItem(null);
  };

  // Auto Resolve Conflicts
  const handleResolveConflicts = () => {
    onAutoSchedule();
  };

  // Style helper for activity types
  const getActivityBadge = (type: ScheduleItem['type']) => {
    switch (type) {
      case 'routine':
        return { bg: 'bg-[#CB997E]/15 border-[#CB997E]/40 text-[#A06042]', icon: '🔒 Routine', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'college_class':
        return { bg: 'bg-[#A5A58D]/20 border-[#A5A58D]/40 text-[#4A4E3E]', icon: '🏛️ College Class', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'upsc_study':
        return { bg: 'bg-[#6B705C]/15 border-[#6B705C]/35 text-[#525745]', icon: '🎯 UPSC Study', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'college_study':
        return { bg: 'bg-[#DDE5B6]/50 border-[#C4D09A] text-[#3D4231]', icon: '💻 College Study', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'newspaper':
        return { bg: 'bg-[#E9EDC6]/80 border-[#C9D09A] text-[#4A4E3E]', icon: '📰 Current Affairs', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'revision':
        return { bg: 'bg-[#CB997E]/20 border-[#CB997E]/40 text-[#8C5237]', icon: '⚡ Revision', cardBg: 'bg-white border-[#E5E2DB]' };
      case 'break':
        return { bg: 'bg-[#F8F7F4] border-[#E5E2DB] text-[#8A877D]', icon: '☕ Rest Break', cardBg: 'bg-[#FDFCFB] border-[#E5E2DB]/80' };
      default:
        return { bg: 'bg-[#E9EDC6]/60 border-[#DDE5B6] text-[#4A4E3E]', icon: '📝 Custom Task', cardBg: 'bg-white border-[#E5E2DB]' };
    }
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* 1. Daily Study Targets Dashboard Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-5 border border-[#E5E2DB] shadow-sm relative overflow-hidden">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
                {dayOfWeek} Targets
              </span>
              <span className="text-xs text-[#8A877D] font-mono">{selectedDateStr}</span>
            </div>
            <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">
              Daily Master Execution Plan
            </h1>
            <p className="text-xs text-[#6B705C] mt-1">
              Target Study Hours: <strong className="text-[#525745] font-bold">{studyTargets.upscHours}h UPSC</strong> + <strong className="text-[#4A4E3E] font-bold">{studyTargets.collegeHours}h College</strong> + <strong className="text-[#4A4E3E] font-bold">{studyTargets.newspaperMinutes}m News</strong> + <strong className="text-[#A06042] font-bold">{studyTargets.revisionMinutes}m Revision</strong>
            </p>
          </div>

          {/* Overall Completion Circle & Stats */}
          <div className="flex items-center space-x-6 bg-white p-4 rounded-xl border border-[#E5E2DB] shadow-xs">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="6" className="text-[#E5E2DB]" fill="transparent" />
                <circle 
                  cx="32" 
                  cy="32" 
                  r="26" 
                  stroke="currentColor" 
                  strokeWidth="6" 
                  className="text-[#6B705C] transition-all duration-700 ease-out" 
                  strokeDasharray={163} 
                  strokeDashoffset={163 - (163 * overallCompletionPct) / 100} 
                  strokeLinecap="round" 
                  fill="transparent" 
                />
              </svg>
              <span className="absolute font-bold text-sm text-[#2D3028]">{overallCompletionPct}%</span>
            </div>

            <div className="text-xs space-y-1">
              <div className="flex items-center space-x-2 text-[#3D4035]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6B705C]" />
                <span>UPSC Logged: <strong>{(completedUpscMins / 60).toFixed(1)} / {studyTargets.upscHours}h</strong></span>
              </div>
              <div className="flex items-center space-x-2 text-[#3D4035]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#A5A58D]" />
                <span>College Logged: <strong>{(completedCollegeMins / 60).toFixed(1)} / {studyTargets.collegeHours}h</strong></span>
              </div>
              <div className="flex items-center space-x-2 text-[#3D4035]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#CB997E]" />
                <span>News & Rev: <strong>{completedNewspaperMins + completedRevisionMins} / {studyTargets.newspaperMinutes + studyTargets.revisionMinutes}m</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown Progress Bars */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-4 border-t border-[#E5E2DB]">
          {/* UPSC */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#3D4035]">
              <span className="font-semibold text-[#525745]">UPSC Study</span>
              <span className="text-[#6B705C] font-mono">{completedUpscMins} / {targetUpscMins} m</span>
            </div>
            <div className="w-full bg-[#E5E2DB] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#6B705C] h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (completedUpscMins / (targetUpscMins || 1)) * 100)}%` }} 
              />
            </div>
          </div>

          {/* College */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#3D4035]">
              <span className="font-semibold text-[#4A4E3E]">College Study</span>
              <span className="text-[#6B705C] font-mono">{completedCollegeMins} / {targetCollegeMins} m</span>
            </div>
            <div className="w-full bg-[#E5E2DB] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#A5A58D] h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (completedCollegeMins / (targetCollegeMins || 1)) * 100)}%` }} 
              />
            </div>
          </div>

          {/* Newspaper */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#3D4035]">
              <span className="font-semibold text-[#4A4E3E]">Newspaper</span>
              <span className="text-[#6B705C] font-mono">{completedNewspaperMins} / {targetNewspaperMins} m</span>
            </div>
            <div className="w-full bg-[#E5E2DB] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#DDE5B6] h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (completedNewspaperMins / (targetNewspaperMins || 1)) * 100)}%` }} 
              />
            </div>
          </div>

          {/* Revision */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-[#3D4035]">
              <span className="font-semibold text-[#A06042]">Revision</span>
              <span className="text-[#A06042] font-mono">{completedRevisionMins} / {targetRevisionMins} m</span>
            </div>
            <div className="w-full bg-[#E5E2DB] h-2 rounded-full overflow-hidden">
              <div 
                className="bg-[#CB997E] h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, (completedRevisionMins / (targetRevisionMins || 1)) * 100)}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Conflict Alert Banner (If overlaps exist) */}
      {conflicts.length > 0 && (
        <div className="bg-[#CB997E]/15 border border-[#CB997E]/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[#7C4025] text-xs shadow-xs">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-[#CB997E] shrink-0" />
            <div>
              <strong className="font-bold text-[#7C4025]">Schedule Overlap Detected ({conflicts.length}):</strong>
              <p className="text-[#8C5237] mt-0.5">
                "{conflicts[0].itemA.title}" ({formatTo12Hour(conflicts[0].itemA.startTime)}) overlaps with "{conflicts[0].itemB.title}" ({formatTo12Hour(conflicts[0].itemB.startTime)}).
              </p>
            </div>
          </div>
          <button
            onClick={handleResolveConflicts}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#CB997E] hover:bg-[#B57F60] text-white rounded-lg font-semibold shrink-0 transition-all cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E9EDC6]" />
            <span>Auto-Resolve Conflicts</span>
          </button>
        </div>
      )}

      {/* 3. AI Smart Scheduler Bar & Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-[#E5E2DB] shadow-xs">
        <div className="flex items-center space-x-2">
          <button
            id="trigger-auto-schedule-btn"
            onClick={onAutoSchedule}
            disabled={isAutoScheduling}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 text-[#E9EDC6] ${isAutoScheduling ? 'animate-spin' : ''}`} />
            <span>{isAutoScheduling ? 'AI Generating Optimal Timeline...' : 'Smart Auto-Schedule Day'}</span>
          </button>

          <span className="text-xs text-[#8A877D] hidden md:inline">
            Fills available slots around locked routines & college classes automatically.
          </span>
        </div>

        <button
          id="add-custom-task-btn"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#F3F1ED] hover:bg-[#E9EDC6]/50 text-[#3D4035] border border-[#E5E2DB] text-xs font-semibold transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#6B705C]" />
          <span>Add Custom Task</span>
        </button>
      </div>

      {/* AI Reasoning Callout if available */}
      {aiReasoning && (
        <div className="bg-[#E9EDC6]/40 border border-[#DDE5B6] rounded-xl p-3.5 text-xs text-[#4A4E3E] flex items-start space-x-3">
          <Info className="w-4 h-4 text-[#6B705C] shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold text-[#2D3028]">AI Scheduler Optimization Logic:</strong>
            <p className="text-[#4A4E3E] mt-0.5">{aiReasoning}</p>
          </div>
        </div>
      )}

      {/* 4. Timeline Schedule Items List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-serif font-bold text-[#3D4035] uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#6B705C]" />
            <span>Chronological Day Timeline ({schedule.length} Activities)</span>
          </h2>
          <span className="text-xs text-[#8A877D]">05:45 AM – 11:15 PM</span>
        </div>

        {schedule.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E5E2DB] border-dashed p-6">
            <Sparkles className="w-10 h-10 text-[#6B705C] mx-auto mb-3 animate-pulse" />
            <h3 className="text-base font-serif font-semibold text-[#2D3028]">No Timeline Generated Yet</h3>
            <p className="text-xs text-[#8A877D] max-w-md mx-auto mt-1">
              Click <strong className="text-[#6B705C]">"Smart Auto-Schedule Day"</strong> to automatically arrange UPSC study, college study, newspaper, and revision around your fixed routines!
            </p>
            <button
              onClick={onAutoSchedule}
              className="mt-4 px-4 py-2 bg-[#6B705C] hover:bg-[#585C4C] text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
            >
              Generate Schedule Now
            </button>
          </div>
        ) : (
          <div className="relative border-l-2 border-[#E5E2DB] ml-4 sm:ml-6 pl-4 sm:pl-6 space-y-3.5">
            {schedule.map((item) => {
              const badge = getActivityBadge(item.type);
              const durationMins = getDurationMinutes(item.startTime, item.endTime);

              return (
                <div
                  key={item.id}
                  className={`group relative rounded-xl p-4 transition-all duration-200 border ${badge.cardBg} ${
                    item.completed ? 'opacity-60 bg-[#F3F1ED]/50 border-[#E5E2DB]' : 'hover:border-[#C4C0B5] shadow-xs'
                  }`}
                >
                  {/* Timeline Dot Indicator */}
                  <div 
                    className={`absolute -left-[25px] sm:-left-[33px] top-5 w-3.5 h-3.5 rounded-full ring-4 ring-[#FDFCFB] ${
                      item.completed ? 'bg-[#6B705C]' : item.isLocked ? 'bg-[#CB997E]' : 'bg-[#A5A58D]'
                    }`} 
                  />

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    
                    {/* Left: Checkbox & Info */}
                    <div className="flex items-start space-x-3.5 flex-1">
                      <button
                        onClick={() => handleToggleComplete(item.id)}
                        className="mt-0.5 text-[#8A877D] hover:text-[#6B705C] transition-colors cursor-pointer shrink-0"
                        title={item.completed ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {item.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-[#6B705C] fill-[#6B705C]/20" />
                        ) : (
                          <Circle className="w-5 h-5 text-[#C4C0B5] hover:text-[#6B705C]" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Time display */}
                          <span className="text-xs font-mono font-bold text-[#4A4E3E] bg-[#E9EDC6]/70 px-2 py-0.5 rounded border border-[#DDE5B6]">
                            {formatTo12Hour(item.startTime)} – {formatTo12Hour(item.endTime)}
                          </span>

                          <span className="text-xs text-[#8A877D] font-mono">
                            ({formatDuration(durationMins)})
                          </span>

                          {/* Category Badge */}
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                            {badge.icon}
                          </span>

                          {item.category && (
                            <span className="text-[10px] bg-[#F3F1ED] text-[#4A4E3E] px-2 py-0.5 rounded border border-[#E5E2DB]">
                              {item.category}
                            </span>
                          )}
                        </div>

                        <h3 className={`text-sm font-semibold ${item.completed ? 'line-through text-[#8A877D]' : 'text-[#2D3028]'}`}>
                          {item.title}
                        </h3>

                        {item.notes && (
                          <p className="text-xs text-[#6B705C] italic">
                            {item.notes}
                          </p>
                        )}

                        {/* Focus Score Rating if Completed */}
                        {item.completed && !item.isLocked && item.type !== 'break' && (
                          <div className="flex items-center space-x-1 pt-1">
                            <span className="text-[10px] text-[#8A877D] mr-1">Focus Quality:</span>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onClick={() => handleSetFocusRating(item.id, star)}
                                className="cursor-pointer"
                              >
                                <Star
                                  className={`w-3.5 h-3.5 ${
                                    (item.focusScore || 0) >= star
                                      ? 'text-[#CB997E] fill-[#CB997E]'
                                      : 'text-[#E5E2DB] hover:text-[#CB997E]'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                      {/* Start Focus Timer button for study tasks */}
                      {(item.type === 'upsc_study' || item.type === 'college_study' || item.type === 'newspaper' || item.type === 'revision') && !item.completed && (
                        <button
                          onClick={() => onStartFocusTask(item)}
                          className="flex items-center space-x-1 px-2.5 py-1.2 rounded-lg bg-[#E9EDC6] hover:bg-[#DDE5B6] text-[#4A4E3E] border border-[#DDE5B6] text-xs font-semibold transition-all cursor-pointer"
                          title="Start Focus Timer for this session"
                        >
                          <Play className="w-3 h-3 fill-[#4A4E3E]" />
                          <span>Focus</span>
                        </button>
                      )}

                      {/* Edit button */}
                      {!item.isLocked && (
                        <button
                          onClick={() => setEditingItem(item)}
                          className="p-1.5 rounded-lg bg-[#F3F1ED] hover:bg-[#E5E2DB] text-[#3D4035] text-xs font-medium transition-colors cursor-pointer border border-[#E5E2DB]"
                          title="Edit task time"
                        >
                          Edit
                        </button>
                      )}

                      {/* Delete button (only non-locked) */}
                      {!item.isLocked && (
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 rounded-lg bg-[#CB997E]/15 hover:bg-[#CB997E]/25 text-[#A06042] text-xs transition-colors cursor-pointer border border-[#CB997E]/30"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      {item.isLocked && (
                        <span className="flex items-center space-x-1 text-[10px] text-[#A06042] bg-[#CB997E]/15 px-2 py-1 rounded border border-[#CB997E]/30 font-medium">
                          <Lock className="w-3 h-3" />
                          <span>Fixed Routine</span>
                        </span>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Modal: Add Custom Task */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#2D3028]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-serif font-bold text-[#2D3028] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#6B705C]" />
              <span>Add Task to Daily Schedule</span>
            </h3>

            <form onSubmit={handleCreateCustomTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UPSC GS-2 Polity Answer Writing"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Category Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  >
                    <option value="upsc_study">🎯 UPSC Study</option>
                    <option value="college_study">💻 College Study</option>
                    <option value="newspaper">📰 Newspaper / Current Affairs</option>
                    <option value="revision">⚡ Revision</option>
                    <option value="break">☕ Rest Break</option>
                    <option value="custom">📝 Custom Task</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Subject / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. Polity / DSA"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newStartTime}
                    onChange={(e) => setNewStartTime(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={newEndTime}
                    onChange={(e) => setNewEndTime(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Notes / Sub-goals</label>
                <textarea
                  placeholder="Specific topics to cover..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] h-20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F3F1ED] text-[#3D4035] hover:bg-[#E5E2DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B705C] text-white hover:bg-[#585C4C] font-semibold cursor-pointer shadow-xs"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal: Edit Existing Task */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-[#2D3028]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-serif font-bold text-[#2D3028]">Edit Task Details</h3>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={editingItem.title}
                  onChange={(e) => setEditingItem({ ...editingItem, title: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={editingItem.startTime}
                    onChange={(e) => setEditingItem({ ...editingItem, startTime: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={editingItem.endTime}
                    onChange={(e) => setEditingItem({ ...editingItem, endTime: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Notes</label>
                <textarea
                  value={editingItem.notes || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] h-20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#F3F1ED] text-[#3D4035] hover:bg-[#E5E2DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B705C] text-white hover:bg-[#585C4C] font-semibold cursor-pointer shadow-xs"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
