import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { Flame, Trophy, Award, TrendingUp, Target, Calendar } from 'lucide-react';

interface AnalyticsDashboardProps {
  streakCount: number;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ streakCount }) => {
  // Mock weekly performance data
  const weeklyData = [
    { day: 'Mon', target: 7, actual: 6.8, upsc: 3.2, college: 2.8, news: 0.8 },
    { day: 'Tue', target: 7, actual: 7.2, upsc: 3.5, college: 3.0, news: 0.7 },
    { day: 'Wed', target: 7, actual: 6.5, upsc: 3.0, college: 2.7, news: 0.8 },
    { day: 'Thu', target: 7, actual: 7.0, upsc: 3.2, college: 3.1, news: 0.7 },
    { day: 'Fri', target: 7, actual: 7.5, upsc: 3.8, college: 3.0, news: 0.7 },
    { day: 'Sat', target: 11, actual: 10.5, upsc: 7.0, college: 2.8, news: 0.7 },
    { day: 'Sun', target: 11, actual: 10.0, upsc: 6.8, college: 2.5, news: 0.7 }
  ];

  const categoryDistribution = [
    { name: 'UPSC Deep Study', value: 30.5, color: '#6B705C' }, // Olive / Sage
    { name: 'College Academic', value: 19.9, color: '#A5A58D' }, // Muted Olive
    { name: 'Newspaper & CA', value: 5.2, color: '#CB997E' },   // Terracotta
    { name: 'Core Revision', value: 5.5, color: '#B5838D' }     // Dusty Rose
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
              Performance Intelligence
            </span>
            <span className="text-xs text-[#8A877D]">Weekly Consistency Analysis</span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">Analytics & Discipline Score</h1>
          <p className="text-xs text-[#6B705C] mt-1">
            Track daily execution rate, target adherence, and streak consistency.
          </p>
        </div>

        {/* Top Metric Cards */}
        <div className="flex items-center space-x-4">
          <div className="bg-white p-4 rounded-xl border border-[#E5E2DB] text-center shadow-xs">
            <div className="flex items-center justify-center space-x-1 text-[#CB997E]">
              <Flame className="w-5 h-5 fill-[#CB997E]" />
              <span className="text-xl font-bold font-mono">{streakCount} Days</span>
            </div>
            <span className="text-[10px] text-[#8A877D] font-semibold uppercase tracking-wider">Current Streak</span>
          </div>

          <div className="bg-white p-4 rounded-xl border border-[#E5E2DB] text-center shadow-xs">
            <div className="flex items-center justify-center space-x-1 text-[#6B705C]">
              <TrendingUp className="w-5 h-5" />
              <span className="text-xl font-bold font-mono">93.4%</span>
            </div>
            <span className="text-[10px] text-[#8A877D] font-semibold uppercase tracking-wider">Target Completion</span>
          </div>
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Target vs Actual Bar Chart */}
        <div className="lg:col-span-2 bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#6B705C]" />
              <span>Weekly Target vs Actual Hours Logged</span>
            </h2>
            <span className="text-xs text-[#8A877D] font-medium">Monday – Sunday</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DB" />
                <XAxis dataKey="day" stroke="#8A877D" fontSize={11} />
                <YAxis stroke="#8A877D" fontSize={11} unit="h" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E2DB', borderRadius: '12px', fontSize: '12px', color: '#2D3028' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="target" name="Target Hours" fill="#DDE5B6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual Hours Logged" fill="#6B705C" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Distribution Pie Chart */}
        <div className="bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#CB997E]" />
            <span>Weekly Study Time Split</span>
          </h2>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E2DB', borderRadius: '12px', fontSize: '11px', color: '#2D3028' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {categoryDistribution.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between text-[#3D4035]">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span>{cat.name}</span>
                </div>
                <strong className="font-mono">{cat.value} hrs</strong>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
