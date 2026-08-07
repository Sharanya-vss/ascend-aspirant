import React from 'react';
import { Sparkles, Calendar, Flame, Timer, Moon, Bot, Settings, BookOpen, Layers } from 'lucide-react';

interface NavbarProps {
  selectedDateStr: string;
  onDateChange: (dateStr: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  streakCount: number;
  onTriggerAutoSchedule: () => void;
  isAutoScheduling: boolean;
  onOpenAiCoach: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedDateStr,
  onDateChange,
  activeTab,
  setActiveTab,
  streakCount,
  onTriggerAutoSchedule,
  isAutoScheduling,
  onOpenAiCoach
}) => {
  // Format selected date
  const dateObj = new Date(selectedDateStr + 'T00:00:00');
  const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
  const formattedDate = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Quick jump dates: Today, Tomorrow
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <header className="sticky top-0 z-40 bg-[#FDFCFB]/90 backdrop-blur-md border-b border-[#E5E2DB] text-[#2D3028]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('planner')}>
            <div className="w-9 h-9 rounded-xl bg-[#6B705C] text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5 text-[#E9EDC6] animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-lg text-[#3D4035]">
                  Ascend Aspirant
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
                  UPSC & Academic
                </span>
              </div>
              <p className="text-[11px] text-[#A5A58D] font-medium">Natural Smart Scheduler</p>
            </div>
          </div>

          {/* Center: Navigation Tabs */}
          <nav className="hidden md:flex items-center space-x-1 bg-[#F3F1ED] p-1 rounded-xl border border-[#E5E2DB]">
            <button
              id="nav-tab-planner"
              onClick={() => setActiveTab('planner')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'planner'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-sm font-bold border border-[#DDE5B6]'
                  : 'text-[#6B705C] hover:text-[#2D3028] hover:bg-white/60'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Day Planner</span>
            </button>

            <button
              id="nav-tab-focus"
              onClick={() => setActiveTab('focus')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'focus'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-sm font-bold border border-[#DDE5B6]'
                  : 'text-[#6B705C] hover:text-[#2D3028] hover:bg-white/60'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>Focus Mode</span>
            </button>

            <button
              id="nav-tab-upsc"
              onClick={() => setActiveTab('upsc')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'upsc'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-sm font-bold border border-[#DDE5B6]'
                  : 'text-[#6B705C] hover:text-[#2D3028] hover:bg-white/60'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>UPSC Mastery</span>
            </button>

            <button
              id="nav-tab-college"
              onClick={() => setActiveTab('college')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'college'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-sm font-bold border border-[#DDE5B6]'
                  : 'text-[#6B705C] hover:text-[#2D3028] hover:bg-white/60'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>College Hub</span>
            </button>

            <button
              id="nav-tab-night"
              onClick={() => setActiveTab('night')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'night'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-sm font-bold border border-[#DDE5B6]'
                  : 'text-[#6B705C] hover:text-[#2D3028] hover:bg-white/60'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Night Reflection</span>
            </button>
          </nav>

          {/* Right Actions: Streak, Date Selector, Auto-Schedule, AI Mentor */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Streak Counter Badge */}
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#E9EDC6]/80 border border-[#DDE5B6] text-[#4A4E3E] text-xs font-bold shadow-xs">
              <Flame className="w-4 h-4 text-[#CB997E] fill-[#CB997E] animate-bounce" />
              <span>{streakCount} Day Streak</span>
            </div>

            {/* Date Picker Input */}
            <div className="relative">
              <input
                id="date-picker-input"
                type="date"
                value={selectedDateStr}
                onChange={(e) => onDateChange(e.target.value)}
                className="bg-white border border-[#E5E2DB] text-[#2D3028] text-xs rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-[#6B705C] focus:outline-none font-medium"
              />
            </div>

            {/* AI Auto Schedule Button */}
            <button
              id="auto-schedule-btn-top"
              onClick={onTriggerAutoSchedule}
              disabled={isAutoScheduling}
              className="hidden sm:flex items-center space-x-1.5 bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm shadow-[#6B705C]/20 transition-all disabled:opacity-50 active:scale-95 cursor-pointer"
            >
              <Sparkles className={`w-3.5 h-3.5 text-[#E9EDC6] ${isAutoScheduling ? 'animate-spin' : ''}`} />
              <span>{isAutoScheduling ? 'Planning...' : 'Auto-Schedule'}</span>
            </button>

            {/* AI Coach Floating Icon */}
            <button
              id="ai-coach-btn"
              onClick={onOpenAiCoach}
              title="UPSC & Academic AI Coach"
              className="p-2 rounded-lg bg-[#F3F1ED] hover:bg-[#E9EDC6]/50 border border-[#E5E2DB] text-[#6B705C] hover:text-[#3D4035] transition-all cursor-pointer relative"
            >
              <Bot className="w-4 h-4" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#6B705C] rounded-full ring-2 ring-[#FDFCFB] animate-ping" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#6B705C] rounded-full ring-2 ring-[#FDFCFB]" />
            </button>

            {/* Settings */}
            <button
              id="settings-tab-btn"
              onClick={() => setActiveTab('settings')}
              className={`p-2 rounded-lg border text-xs transition-all cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-[#E9EDC6] text-[#4A4E3E] border-[#DDE5B6]'
                  : 'bg-[#F3F1ED] text-[#6B705C] border-[#E5E2DB] hover:bg-white hover:text-[#2D3028]'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-[#E5E2DB] overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('planner')}
            className={`px-3 py-1 rounded-md ${activeTab === 'planner' ? 'bg-[#E9EDC6] text-[#4A4E3E] font-bold' : 'text-[#6B705C]'}`}
          >
            Planner
          </button>
          <button
            onClick={() => setActiveTab('focus')}
            className={`px-3 py-1 rounded-md ${activeTab === 'focus' ? 'bg-[#E9EDC6] text-[#4A4E3E] font-bold' : 'text-[#6B705C]'}`}
          >
            Focus
          </button>
          <button
            onClick={() => setActiveTab('upsc')}
            className={`px-3 py-1 rounded-md ${activeTab === 'upsc' ? 'bg-[#E9EDC6] text-[#4A4E3E] font-bold' : 'text-[#6B705C]'}`}
          >
            UPSC
          </button>
          <button
            onClick={() => setActiveTab('college')}
            className={`px-3 py-1 rounded-md ${activeTab === 'college' ? 'bg-[#E9EDC6] text-[#4A4E3E] font-bold' : 'text-[#6B705C]'}`}
          >
            College
          </button>
          <button
            onClick={() => setActiveTab('night')}
            className={`px-3 py-1 rounded-md ${activeTab === 'night' ? 'bg-[#E9EDC6] text-[#4A4E3E] font-bold' : 'text-[#6B705C]'}`}
          >
            Reflection
          </button>
        </div>

      </div>
    </header>
  );
};
