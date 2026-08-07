import React, { useState } from 'react';
import { DailyLog } from '../types';
import { Moon, Sparkles, Heart, Star, CheckCircle2, Circle, Send, BookOpen, Coffee } from 'lucide-react';
import confetti from 'canvas-confetti';

interface NightReflectionProps {
  selectedDateStr: string;
  dailyLog: DailyLog;
  onSaveDailyLog: (log: DailyLog) => void;
  completedTasksCount: number;
  totalStudyHoursLogged: number;
}

export const NightReflection: React.FC<NightReflectionProps> = ({
  selectedDateStr,
  dailyLog,
  onSaveDailyLog,
  completedTasksCount,
  totalStudyHoursLogged
}) => {
  const [gratitude, setGratitude] = useState<string>(dailyLog.gratitudeNotes || '');
  const [reflection, setReflection] = useState<string>(dailyLog.reflectionNotes || '');
  const [rating, setRating] = useState<number>(dailyLog.dayRating || 5);
  const [aiRecapText, setAiRecapText] = useState<string>(dailyLog.aiRecap || '');
  const [isGeneratingRecap, setIsGeneratingRecap] = useState<boolean>(false);

  // Bedtime checklist items
  const [skincareDone, setSkincareDone] = useState(false);
  const [roomCleanDone, setRoomCleanDone] = useState(false);
  const [bagArrangedDone, setBagArrangedDone] = useState(false);
  const [tomorrowPlannedDone, setTomorrowPlannedDone] = useState(false);

  // Generate AI Evening Recap
  const handleGenerateAiRecap = async () => {
    setIsGeneratingRecap(true);
    try {
      const res = await fetch('/api/ai/recap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completedTasks: [{ title: `${completedTasksCount} planned study blocks completed` }],
          totalStudyMinutes: totalStudyHoursLogged * 60,
          gratitudeNotes: gratitude,
          dayRating: rating
        })
      });

      const data = await res.json();
      if (data.success && data.recap) {
        setAiRecapText(data.recap);
        const updatedLog: DailyLog = {
          ...dailyLog,
          gratitudeNotes: gratitude,
          reflectionNotes: reflection,
          dayRating: rating,
          aiRecap: data.recap
        };
        onSaveDailyLog(updatedLog);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }
    } catch (e) {
      console.error('Recap generation failed:', e);
    } finally {
      setIsGeneratingRecap(false);
    }
  };

  const handleSaveJournal = () => {
    const updatedLog: DailyLog = {
      ...dailyLog,
      gratitudeNotes: gratitude,
      reflectionNotes: reflection,
      dayRating: rating,
      aiRecap: aiRecapText
    };
    onSaveDailyLog(updatedLog);
    confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
              Night Ritual & Journal
            </span>
            <span className="text-xs text-[#8A877D]">10:00 PM – 11:15 PM Bedtime Routine</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">Evening Reflection & Gratitude</h1>
          <p className="text-xs text-[#6B705C] mt-1">
            Unwind, acknowledge your efforts, prepare environment for tomorrow, and sleep peacefully.
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-white p-3.5 rounded-xl border border-[#E5E2DB] shadow-xs">
          <Moon className="w-6 h-6 text-[#6B705C]" />
          <div className="text-xs">
            <span className="block text-[#8A877D] font-medium">Logged Study Today</span>
            <strong className="text-base text-[#2D3028] font-mono">{totalStudyHoursLogged.toFixed(1)} Hours</strong>
          </div>
        </div>
      </div>

      {/* Bedtime Checklist Card */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-4">
        <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#6B705C]" />
          <span>Locked Night Routine Checklist</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => setSkincareDone(!skincareDone)}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center space-x-3 cursor-pointer transition-all ${
              skincareDone ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]' : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            {skincareDone ? <CheckCircle2 className="w-5 h-5 text-[#6B705C] shrink-0" /> : <Circle className="w-5 h-5 text-[#C4C0B5] shrink-0" />}
            <span>Shower + Night Skincare Routine 🚿</span>
          </button>

          <button
            onClick={() => setRoomCleanDone(!roomCleanDone)}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center space-x-3 cursor-pointer transition-all ${
              roomCleanDone ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]' : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            {roomCleanDone ? <CheckCircle2 className="w-5 h-5 text-[#6B705C] shrink-0" /> : <Circle className="w-5 h-5 text-[#C4C0B5] shrink-0" />}
            <span>Clean Study Desk & Room ✨</span>
          </button>

          <button
            onClick={() => setBagArrangedDone(!bagArrangedDone)}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center space-x-3 cursor-pointer transition-all ${
              bagArrangedDone ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]' : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            {bagArrangedDone ? <CheckCircle2 className="w-5 h-5 text-[#6B705C] shrink-0" /> : <Circle className="w-5 h-5 text-[#C4C0B5] shrink-0" />}
            <span>Arrange College Bag & UPSC Notes 🎒</span>
          </button>

          <button
            onClick={() => setTomorrowPlannedDone(!tomorrowPlannedDone)}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center space-x-3 cursor-pointer transition-all ${
              tomorrowPlannedDone ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]' : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            {tomorrowPlannedDone ? <CheckCircle2 className="w-5 h-5 text-[#6B705C] shrink-0" /> : <Circle className="w-5 h-5 text-[#C4C0B5] shrink-0" />}
            <span>Confirm Tomorrow's Auto-Schedule 📖</span>
          </button>
        </div>
      </div>

      {/* Journal & Gratitude Card */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-6 shadow-xs space-y-5">
        
        {/* Discipline Rating */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E2DB]">
          <div>
            <h3 className="text-sm font-serif font-bold text-[#2D3028]">Self Discipline Score for Today</h3>
            <p className="text-xs text-[#8A877D]">How closely did you follow your schedule?</p>
          </div>

          <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className="cursor-pointer p-1"
              >
                <Star
                  className={`w-6 h-6 ${
                    rating >= star ? 'text-[#CB997E] fill-[#CB997E]' : 'text-[#E5E2DB] hover:text-[#CB997E]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Gratitude Notes */}
        <div>
          <label className="block text-xs font-bold text-[#3D4035] uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[#CB997E]" />
            <span>3 Things I Am Grateful For Today</span>
          </label>
          <textarea
            value={gratitude}
            onChange={(e) => setGratitude(e.target.value)}
            placeholder="1. Completed 3 hours of UPSC Polity revision without distractions..."
            className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl p-3 text-xs text-[#2D3028] h-24 focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
          />
        </div>

        {/* Reflection Notes */}
        <div>
          <label className="block text-xs font-bold text-[#3D4035] uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-[#6B705C]" />
            <span>Evening Reflection & Key Wins</span>
          </label>
          <textarea
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="Key takeaways from today's study sessions..."
            className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl p-3 text-xs text-[#2D3028] h-24 focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
          />
        </div>

        {/* AI Recap Output if generated */}
        {aiRecapText && (
          <div className="bg-[#E9EDC6]/50 border border-[#DDE5B6] rounded-xl p-4 space-y-2 text-xs text-[#3D4035]">
            <span className="font-bold text-[#2D3028] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#6B705C]" />
              <span>AI Personalized Evening Reflection Summary</span>
            </span>
            <div className="whitespace-pre-line text-[#3D4035] leading-relaxed font-sans">
              {aiRecapText}
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            onClick={handleGenerateAiRecap}
            disabled={isGeneratingRecap}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 text-[#E9EDC6] ${isGeneratingRecap ? 'animate-spin' : ''}`} />
            <span>{isGeneratingRecap ? 'Synthesizing Evening Recap...' : 'Generate AI Bedtime Recap'}</span>
          </button>

          <button
            onClick={handleSaveJournal}
            className="px-5 py-2.5 rounded-xl bg-[#E9EDC6] hover:bg-[#DDE5B6] text-[#4A4E3E] border border-[#DDE5B6] text-xs font-semibold cursor-pointer transition-all"
          >
            Save Journal Entry
          </button>
        </div>

      </div>

    </div>
  );
};
