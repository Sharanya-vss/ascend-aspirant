import React, { useState } from 'react';
import { LockedRoutine, StudyTargets, DayOfWeek, UserPreferences } from '../types';
import { exportAllDataJSON, importAllDataJSON, resetAllToDefaults } from '../utils/storage';
import { formatTo12Hour } from '../utils/timeUtils';
import { Settings, Download, Upload, RotateCcw, Save, ShieldAlert, Check } from 'lucide-react';

interface SettingsModalProps {
  lockedRoutines: LockedRoutine[];
  onSaveLockedRoutines: (routines: LockedRoutine[]) => void;
  preferences: UserPreferences;
  onSavePreferences: (prefs: UserPreferences) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  lockedRoutines,
  onSaveLockedRoutines,
  preferences,
  onSavePreferences
}) => {
  const [routines, setRoutines] = useState<LockedRoutine[]>(lockedRoutines);
  const [prefs, setPrefs] = useState<UserPreferences>(preferences);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const handleRoutineTimeChange = (id: string, field: 'startTime' | 'endTime', val: string) => {
    setRoutines((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: val } : r))
    );
  };

  const handleSaveAll = () => {
    onSaveLockedRoutines(routines);
    onSavePreferences(prefs);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleExport = () => {
    const jsonStr = exportAllDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aspirant_planner_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (importAllDataJSON(content)) {
        setImportStatus('Data imported successfully! Reloading...');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setImportStatus('Failed to import JSON data.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all data and schedules to factory default?')) {
      resetAllToDefaults();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
              System Configuration
            </span>
          </div>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">Planner Settings & Custom Routines</h1>
          <p className="text-xs text-[#6B705C] mt-1">
            Customize locked daily routine times, auto-scheduler preferences, and data backup.
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
        >
          {saveSuccess ? <Check className="w-4 h-4 text-[#E9EDC6]" /> : <Save className="w-4 h-4" />}
          <span>{saveSuccess ? 'Saved Settings!' : 'Save All Changes'}</span>
        </button>
      </div>

      {/* 1. Locked Routine Timings Editor */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-serif font-bold text-[#2D3028] flex items-center gap-2">
          <Settings className="w-4 h-4 text-[#6B705C]" />
          <span>Fixed Locked Daily Routine Timings</span>
        </h2>
        <p className="text-xs text-[#8A877D]">
          These fixed events form the anchor of your daily schedule. Auto-Scheduler builds study blocks around them.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {routines.map((r) => (
            <div
              key={r.id}
              className="bg-[#F8F7F4] border border-[#E5E2DB] rounded-xl p-3.5 flex items-center justify-between text-xs"
            >
              <div className="space-y-0.5 max-w-[60%]">
                <strong className="text-[#2D3028] font-semibold">{r.title}</strong>
                {r.description && <p className="text-[10px] text-[#8A877D] truncate">{r.description}</p>}
              </div>

              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-mono font-semibold text-[#6B705C] bg-[#E9EDC6]/70 px-1.5 py-0.5 rounded border border-[#DDE5B6]">
                  {formatTo12Hour(r.startTime)} – {formatTo12Hour(r.endTime)}
                </span>
                <div className="flex items-center space-x-1 font-mono">
                  <input
                    type="time"
                    value={r.startTime}
                    onChange={(e) => handleRoutineTimeChange(r.id, 'startTime', e.target.value)}
                    className="bg-white border border-[#E5E2DB] rounded px-1.5 py-1 text-[#2D3028] focus:outline-none focus:ring-1 focus:ring-[#6B705C] text-xs"
                  />
                  <span className="text-[#8A877D]">–</span>
                  <input
                    type="time"
                    value={r.endTime}
                    onChange={(e) => handleRoutineTimeChange(r.id, 'endTime', e.target.value)}
                    className="bg-white border border-[#E5E2DB] rounded px-1.5 py-1 text-[#2D3028] focus:outline-none focus:ring-1 focus:ring-[#6B705C] text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Backup & Data Export/Import */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-6 shadow-xs space-y-4">
        <h2 className="text-sm font-serif font-bold text-[#2D3028]">Data Backup & Export/Import</h2>

        <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-3 text-xs">
          <button
            onClick={handleExport}
            className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#F8F7F4] hover:bg-[#E9EDC6] text-[#3D4035] border border-[#E5E2DB] font-semibold cursor-pointer w-full sm:w-auto transition-colors"
          >
            <Download className="w-4 h-4 text-[#6B705C]" />
            <span>Export Data to JSON</span>
          </button>

          <label className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#F8F7F4] hover:bg-[#E9EDC6] text-[#3D4035] border border-[#E5E2DB] font-semibold cursor-pointer w-full sm:w-auto transition-colors">
            <Upload className="w-4 h-4 text-[#6B705C]" />
            <span>Import Data from JSON</span>
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>

          <button
            onClick={handleReset}
            className="flex items-center justify-center space-x-1.5 px-4 py-2.5 rounded-xl bg-[#CB997E]/15 hover:bg-[#CB997E]/25 text-[#CB997E] border border-[#CB997E]/30 font-semibold cursor-pointer w-full sm:w-auto transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-[#CB997E]" />
            <span>Reset Factory Defaults</span>
          </button>
        </div>

        {importStatus && <p className="text-xs text-[#CB997E] font-medium">{importStatus}</p>}
      </div>

    </div>
  );
};
