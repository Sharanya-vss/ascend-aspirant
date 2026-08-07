import React, { useState } from 'react';
import { Bot, Send, X, Sparkles, BookOpen, GraduationCap, Flame } from 'lucide-react';

interface AICoachDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  upscProgressSummary: string;
  collegeProgressSummary: string;
}

export const AICoachDrawer: React.FC<AICoachDrawerProps> = ({
  isOpen,
  onClose,
  upscProgressSummary,
  collegeProgressSummary
}) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text: "Namaste Aspirant! I am your AI UPSC & Academic Success Mentor. Ask me anything about balancing 3h UPSC + 3h College study, Hydraulics Engineering concepts, answer-writing frameworks, or focus strategies!"
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim() || isLoading) return;

    const userText = inputQuery.trim();
    setInputQuery('');
    setMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/coaching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: userText,
          upsProgress: { summary: upscProgressSummary },
          collegeProgress: { summary: collegeProgressSummary },
          recentHours: [7, 6.5, 7, 8, 7]
        })
      });

      const data = await res.json();
      if (data.success && data.advice) {
        setMessages((prev) => [...prev, { role: 'assistant', text: data.advice }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: "Remember: Consistency beats intensity. Break down 3 hours of UPSC study into two 90-minute deep focus sessions. Treat college labs as active hands-on application!"
          }
        ]);
      }
    } catch (e) {
      console.error('AI Coaching error:', e);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: "Focus on active retrieval today. Revise 1 core topic, outline 1 Mains answer, and solve 10 MCQs." }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D3028]/40 backdrop-blur-xs flex justify-end">
      <div className="bg-[#FDFCFB] border-l border-[#E5E2DB] w-full max-w-lg h-full flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 bg-[#F3F1ED] border-b border-[#E5E2DB] flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-[#E9EDC6] border border-[#DDE5B6] flex items-center justify-center">
              <Bot className="w-5 h-5 text-[#6B705C]" />
            </div>
            <div>
              <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-1.5">
                <span>UPSC & Academic AI Mentor</span>
                <Sparkles className="w-3.5 h-3.5 text-[#CB997E]" />
              </h2>
              <p className="text-[11px] text-[#8A877D]">Powered by Gemini 3.6 Flash</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-[#E5E2DB] hover:bg-[#F8F7F4] text-[#6B705C] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Prompt Pills */}
        <div className="p-3 bg-[#F8F7F4] border-b border-[#E5E2DB] flex items-center gap-2 overflow-x-auto text-[11px]">
          <button
            onClick={() => setInputQuery('How to revise Hydraulics Engineering and Civil labs effectively?')}
            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E9EDC6] text-[#4A4E3E] border border-[#E5E2DB] shrink-0 cursor-pointer font-medium transition-colors"
          >
            🌊 Hydraulics Study Tips
          </button>
          <button
            onClick={() => setInputQuery('Mains answer writing strategy for GS-2 Polity')}
            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E9EDC6] text-[#4A4E3E] border border-[#E5E2DB] shrink-0 cursor-pointer font-medium transition-colors"
          >
            ✍️ GS-2 Answer Structure
          </button>
          <button
            onClick={() => setInputQuery('I have college exams next week, how should I balance UPSC?')}
            className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#E9EDC6] text-[#4A4E3E] border border-[#E5E2DB] shrink-0 cursor-pointer font-medium transition-colors"
          >
            🎓 College Exam Strategy
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#6B705C] text-white rounded-br-none shadow-xs'
                    : 'bg-[#F3F1ED] border border-[#E5E2DB] text-[#2D3028] rounded-bl-none shadow-xs'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center space-x-2 text-xs text-[#6B705C] bg-[#F3F1ED] p-3 rounded-2xl max-w-xs border border-[#E5E2DB]">
              <Sparkles className="w-4 h-4 animate-spin text-[#CB997E]" />
              <span>Analyzing syllabus and generating strategy advice...</span>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-[#F3F1ED] border-t border-[#E5E2DB] flex items-center space-x-2">
          <input
            type="text"
            placeholder="Ask mentor a question..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            className="flex-1 bg-white border border-[#E5E2DB] rounded-xl px-3.5 py-2.5 text-xs text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            className="p-2.5 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white disabled:opacity-50 transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
