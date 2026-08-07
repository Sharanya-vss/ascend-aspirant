import React, { useState } from 'react';
import { UPSCSyllabusTopic } from '../types';
import { BookOpen, CheckCircle2, Circle, Plus, RefreshCw, Search, Sparkles, Trophy, FileText, Award } from 'lucide-react';

interface UPSCMasteryProps {
  syllabus: UPSCSyllabusTopic[];
  onUpdateSyllabus: (newSyllabus: UPSCSyllabusTopic[]) => void;
}

export const UPSCMastery: React.FC<UPSCMasteryProps> = ({ syllabus, onUpdateSyllabus }) => {
  const [selectedPaper, setSelectedPaper] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New Topic Form
  const [newPaper, setNewPaper] = useState<UPSCSyllabusTopic['paper']>('GS-1');
  const [newSubject, setNewSubject] = useState<string>('');
  const [newTopic, setNewTopic] = useState<string>('');

  // Daily Newspaper Log state
  const [newspaperNotes, setNewspaperNotes] = useState<string>(
    'Editorial 1: Semiconductor Mission Phase 2 & Industrial Growth\nEditorial 2: Climate Finance at COP & Renewable Targets'
  );

  // Filter topics
  const filteredTopics = syllabus.filter((item) => {
    const matchesPaper = selectedPaper === 'All' || item.paper === selectedPaper;
    const matchesSearch = item.topic.toLowerCase().includes(searchQuery.toLowerCase()) || item.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPaper && matchesSearch;
  });

  const totalCount = syllabus.length;
  const completedCount = syllabus.filter((t) => t.status === 'Completed' || t.status === 'Revised').length;
  const overallPct = Math.round((completedCount / (totalCount || 1)) * 100);

  const papers: UPSCSyllabusTopic['paper'][] = ['GS-1', 'GS-2', 'GS-3', 'GS-4', 'CSAT', 'Optional', 'Essay'];

  // Toggle status
  const handleToggleStatus = (id: string) => {
    const updated = syllabus.map((item) => {
      if (item.id === id) {
        let newStatus: UPSCSyllabusTopic['status'] = 'Not Started';
        if (item.status === 'Not Started') newStatus = 'In Progress';
        else if (item.status === 'In Progress') newStatus = 'Completed';
        else if (item.status === 'Completed') newStatus = 'Revised';
        else newStatus = 'In Progress';

        return { ...item, status: newStatus };
      }
      return item;
    });
    onUpdateSyllabus(updated);
  };

  // Increment revision
  const handleIncrementRevision = (id: string) => {
    const updated = syllabus.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          revisionCount: item.revisionCount + 1,
          lastRevised: new Date().toISOString().split('T')[0],
          status: 'Revised' as const
        };
      }
      return item;
    });
    onUpdateSyllabus(updated);
  };

  // Add topic
  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    const newItem: UPSCSyllabusTopic = {
      id: `upsc-${Date.now()}`,
      paper: newPaper,
      subject: newSubject.trim() || 'Core Subject',
      topic: newTopic.trim(),
      status: 'Not Started',
      revisionCount: 0
    };

    onUpdateSyllabus([...syllabus, newItem]);
    setShowAddModal(false);
    setNewTopic('');
    setNewSubject('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
              Civil Services Prep Hub
            </span>
            <span className="text-xs text-[#8A877D]">Prelims & Mains Mastery</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">UPSC Syllabus Tracker</h1>
          <p className="text-xs text-[#6B705C] mt-1">
            Track syllabus completion, multiple revisions, and daily current affairs editorials.
          </p>
        </div>

        {/* Overall Completion Metric */}
        <div className="flex items-center space-x-4 bg-white p-4 rounded-xl border border-[#E5E2DB] shadow-xs">
          <div className="text-center">
            <span className="text-2xl font-bold text-[#6B705C]">{overallPct}%</span>
            <span className="block text-[10px] text-[#8A877D] uppercase tracking-wider font-semibold">Syllabus Covered</span>
          </div>
          <div className="h-8 w-px bg-[#E5E2DB]" />
          <div className="text-xs space-y-1">
            <p className="text-[#3D4035]">Completed: <strong className="text-[#6B705C] font-bold">{completedCount}</strong> / {totalCount}</p>
            <p className="text-[#3D4035]">Revisions Logged: <strong className="text-[#A06042] font-bold">{syllabus.reduce((acc, t) => acc + t.revisionCount, 0)}</strong></p>
          </div>
        </div>
      </div>

      {/* Grid Layout: Left Syllabus Checklist, Right Newspaper & Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Syllabus List (2 Cols on Large) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Controls: Search & Paper Filter Tabs */}
          <div className="bg-white p-4 rounded-2xl border border-[#E5E2DB] shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8A877D] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search topics, Polity, History, Economy..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] text-xs text-[#2D3028] rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 text-[#E9EDC6]" />
                <span>Add Syllabus Topic</span>
              </button>
            </div>

            {/* Paper Filter Pills */}
            <div className="flex items-center space-x-1 overflow-x-auto pb-1 text-xs">
              <button
                onClick={() => setSelectedPaper('All')}
                className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
                  selectedPaper === 'All' ? 'bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]' : 'bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB]'
                }`}
              >
                All Papers
              </button>
              {papers.map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPaper(p)}
                  className={`px-3 py-1.5 rounded-lg font-semibold shrink-0 cursor-pointer ${
                    selectedPaper === p ? 'bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]' : 'bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Cards List */}
          <div className="space-y-3">
            {filteredTopics.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E5E2DB] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#C4C0B5] shadow-xs transition-all"
              >
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() => handleToggleStatus(item.id)}
                    className="mt-0.5 cursor-pointer shrink-0"
                    title="Click to cycle status: Not Started -> In Progress -> Completed -> Revised"
                  >
                    {item.status === 'Completed' || item.status === 'Revised' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#6B705C] fill-[#6B705C]/20" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#C4C0B5]" />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E9EDC6]/80 text-[#4A4E3E] border border-[#DDE5B6]">
                        {item.paper}
                      </span>
                      <span className="text-xs text-[#8A877D] font-medium">{item.subject}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#2D3028] mt-1">{item.topic}</h3>

                    {item.lastRevised && (
                      <p className="text-[10px] text-[#8A877D] mt-1">
                        Last Revised: {item.lastRevised}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status & Revision Counter */}
                <div className="flex items-center space-x-2 self-end sm:self-center shrink-0">
                  <span
                    className={`text-[10px] font-semibold px-2 py-1 rounded-full border ${
                      item.status === 'Completed' || item.status === 'Revised'
                        ? 'bg-[#6B705C]/15 border-[#6B705C]/35 text-[#525745]'
                        : item.status === 'In Progress'
                        ? 'bg-[#E9EDC6]/60 border-[#DDE5B6] text-[#4A4E3E]'
                        : 'bg-[#F3F1ED] border-[#E5E2DB] text-[#8A877D]'
                    }`}
                  >
                    {item.status}
                  </span>

                  <button
                    onClick={() => handleIncrementRevision(item.id)}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-[#E9EDC6] hover:bg-[#DDE5B6] text-[#4A4E3E] border border-[#DDE5B6] text-xs font-semibold cursor-pointer transition-all"
                    title="Log revision pass"
                  >
                    <RefreshCw className="w-3 h-3 text-[#6B705C]" />
                    <span>Rev #{item.revisionCount}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Daily Newspaper & Current Affairs Journal */}
        <div className="space-y-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-[#6B705C]">
              <FileText className="w-5 h-5" />
              <h2 className="text-sm font-serif font-bold text-[#2D3028]">Newspaper & Editorial Log</h2>
            </div>
            <p className="text-xs text-[#8A877D]">
              Note down key constitutional articles, Supreme Court verdicts, and international summits from today's Hindu or Indian Express.
            </p>

            <textarea
              value={newspaperNotes}
              onChange={(e) => setNewspaperNotes(e.target.value)}
              className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl p-3 text-xs text-[#2D3028] h-48 focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
            />

            <div className="flex justify-between items-center text-xs text-[#8A877D]">
              <span>Target: 30 mins daily</span>
              <span className="text-[#6B705C] font-semibold">✓ Logged Today</span>
            </div>
          </div>

          {/* Quick UPSC Strategy Tips */}
          <div className="bg-[#E9EDC6]/50 border border-[#DDE5B6] rounded-2xl p-5 space-y-2">
            <div className="flex items-center space-x-2 text-[#4A4E3E]">
              <Sparkles className="w-4 h-4 text-[#6B705C]" />
              <h3 className="text-xs font-bold uppercase tracking-wider">Active Recall Golden Rule</h3>
            </div>
            <p className="text-xs text-[#3D4035] leading-relaxed">
              Don't just re-read notes! Test yourself with <strong>blank page retrieval</strong> or solve 5 PYQs immediately after completing a topic. Minimum 3 revisions required before Prelims.
            </p>
          </div>
        </div>

      </div>

      {/* Add Topic Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-serif font-bold text-[#2D3028]">Add UPSC Syllabus Topic</h3>

            <form onSubmit={handleAddTopic} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Paper</label>
                  <select
                    value={newPaper}
                    onChange={(e) => setNewPaper(e.target.value as any)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  >
                    {papers.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Indian Polity"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Topic Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Panchayati Raj & 73rd Amendment"
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B705C] text-white hover:bg-[#585C4C] font-semibold cursor-pointer shadow-xs"
                >
                  Add Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
