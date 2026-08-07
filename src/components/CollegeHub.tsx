import React, { useState } from 'react';
import { CollegeClass, CollegeAssignment, DayOfWeek } from '../types';
import { formatTo12Hour } from '../utils/timeUtils';
import { Layers, Calendar, Clock, Plus, CheckCircle2, AlertCircle, Trash2, BookOpen } from 'lucide-react';

interface CollegeHubProps {
  collegeClasses: CollegeClass[];
  onUpdateClasses: (classes: CollegeClass[]) => void;
  assignments: CollegeAssignment[];
  onUpdateAssignments: (assignments: CollegeAssignment[]) => void;
}

export const CollegeHub: React.FC<CollegeHubProps> = ({
  collegeClasses,
  onUpdateClasses,
  assignments,
  onUpdateAssignments
}) => {
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [showAddClassModal, setShowAddClassModal] = useState(false);
  const [showAddAssignmentModal, setShowAddAssignmentModal] = useState(false);

  // New Class Form
  const [newSubject, setNewSubject] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newRoom, setNewRoom] = useState('');
  const [newProf, setNewProf] = useState('');
  const [newDay, setNewDay] = useState<DayOfWeek>('Monday');
  const [newStart, setNewStart] = useState('09:00');
  const [newEnd, setNewEnd] = useState('10:30');

  // New Assignment Form
  const [asSubject, setAsSubject] = useState('');
  const [asTitle, setAsTitle] = useState('');
  const [asDueDate, setAsDueDate] = useState('2026-08-15');
  const [asPriority, setAsPriority] = useState<CollegeAssignment['priority']>('High');
  const [asHours, setAsHours] = useState(3);

  const days: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  const dayClasses = collegeClasses.filter((c) => c.dayOfWeek === selectedDay);

  // Add Class
  const handleAddClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    const newCls: CollegeClass = {
      id: `cc-${Date.now()}`,
      subject: newSubject.trim(),
      code: newCode || undefined,
      room: newRoom || undefined,
      professor: newProf || undefined,
      dayOfWeek: newDay,
      startTime: newStart,
      endTime: newEnd
    };

    onUpdateClasses([...collegeClasses, newCls]);
    setShowAddClassModal(false);
    setNewSubject('');
  };

  // Delete Class
  const handleDeleteClass = (id: string) => {
    onUpdateClasses(collegeClasses.filter((c) => c.id !== id));
  };

  // Add Assignment
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asTitle.trim()) return;

    const newAs: CollegeAssignment = {
      id: `as-${Date.now()}`,
      subject: asSubject.trim() || 'Computer Science',
      title: asTitle.trim(),
      dueDate: asDueDate,
      priority: asPriority,
      status: 'Pending',
      estimatedHours: asHours
    };

    onUpdateAssignments([...assignments, newAs]);
    setShowAddAssignmentModal(false);
    setAsTitle('');
  };

  // Toggle Assignment Status
  const handleToggleAssignment = (id: string) => {
    const updated = assignments.map((a) => {
      if (a.id === id) {
        const nextStatus: CollegeAssignment['status'] =
          a.status === 'Pending' ? 'In Progress' : a.status === 'In Progress' ? 'Submitted' : 'Pending';
        return { ...a, status: nextStatus };
      }
      return a;
    });
    onUpdateAssignments(updated);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
              Academic Hub
            </span>
            <span className="text-xs text-[#8A877D]">B.Tech Civil Engineering Timetable</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">College Time Table</h1>
          <p className="text-xs text-[#6B705C] mt-1">
            Classes defined here automatically lock in your Daily Auto-Scheduler to prevent conflicts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowAddClassModal(true)}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#E9EDC6]" />
            <span>Add Class</span>
          </button>
        </div>
      </div>

      {/* Main Content Grid: Full Width Weekly Time Table */}
      <div className="space-y-4">
        
        {/* Class Timetable Grid */}
        <div className="space-y-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-4">
            
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#6B705C]" />
                <span>Weekly Time Table</span>
              </h2>
              <span className="text-xs text-[#8A877D] font-medium">{dayClasses.length} Classes on {selectedDay}</span>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex items-center space-x-1 bg-[#F3F1ED] p-1 rounded-xl border border-[#E5E2DB] overflow-x-auto text-xs">
              {days.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDay(d)}
                  className={`flex-1 min-w-[70px] py-2 rounded-lg font-semibold transition-all cursor-pointer ${
                    selectedDay === d ? 'bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6] shadow-xs' : 'text-[#6B705C] hover:text-[#2D3028]'
                  }`}
                >
                  {d.slice(0, 3)}
                </button>
              ))}
            </div>

            {/* Class Cards List */}
            <div className="space-y-3">
              {dayClasses.length === 0 ? (
                <p className="text-xs text-[#8A877D] text-center py-8">
                  No classes scheduled for {selectedDay}. Enjoy free study hours!
                </p>
              ) : (
                dayClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className="bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl p-4 flex items-center justify-between hover:border-[#C4C0B5] transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-mono font-bold text-[#4A4E3E] bg-[#E9EDC6] px-2 py-0.5 rounded border border-[#DDE5B6]">
                          {formatTo12Hour(cls.startTime)} – {formatTo12Hour(cls.endTime)}
                        </span>
                        {cls.code && (
                          <span className="text-[10px] bg-[#E5E2DB] text-[#3D4035] px-2 py-0.5 rounded font-mono font-medium">
                            {cls.code}
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-[#2D3028]">{cls.subject}</h3>

                      <p className="text-xs text-[#6B705C]">
                        Room: <strong className="text-[#2D3028]">{cls.room || 'TBA'}</strong> | Professor: <strong className="text-[#2D3028]">{cls.professor || 'N/A'}</strong>
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteClass(cls.id)}
                      className="p-2 rounded-lg bg-white hover:bg-[#F3F1ED] text-[#8A877D] hover:text-[#CB997E] border border-[#E5E2DB] transition-colors cursor-pointer"
                      title="Delete Class"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Add Class Modal */}
      {showAddClassModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-serif font-bold text-[#2D3028]">Add College Class Slot</h3>

            <form onSubmit={handleAddClass} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Operating Systems"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Course Code</label>
                  <input
                    type="text"
                    placeholder="e.g. CS303"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Day of Week</label>
                  <select
                    value={newDay}
                    onChange={(e) => setNewDay(e.target.value as any)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">End Time</label>
                  <input
                    type="time"
                    required
                    value={newEnd}
                    onChange={(e) => setNewEnd(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C] font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddClassModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B705C] text-white hover:bg-[#585C4C] font-semibold cursor-pointer shadow-xs"
                >
                  Save Class
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Assignment Modal */}
      {showAddAssignmentModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5E2DB] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-serif font-bold text-[#2D3028]">Add College Assignment</h3>

            <form onSubmit={handleAddAssignment} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Subject</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Computer Networks"
                  value={asSubject}
                  onChange={(e) => setAsSubject(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div>
                <label className="block text-[#3D4035] font-medium mb-1">Assignment Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TCP/IP Socket Programming Lab"
                  value={asTitle}
                  onChange={(e) => setAsTitle(e.target.value)}
                  className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={asDueDate}
                    onChange={(e) => setAsDueDate(e.target.value)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  />
                </div>

                <div>
                  <label className="block text-[#3D4035] font-medium mb-1">Priority</label>
                  <select
                    value={asPriority}
                    onChange={(e) => setAsPriority(e.target.value as any)}
                    className="w-full bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl px-3 py-2 text-[#2D3028] focus:outline-none focus:ring-2 focus:ring-[#6B705C]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAssignmentModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B705C] text-white hover:bg-[#585C4C] font-semibold cursor-pointer shadow-xs"
                >
                  Save Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
