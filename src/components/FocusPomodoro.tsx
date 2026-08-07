import React, { useState, useEffect, useRef } from 'react';
import { ScheduleItem } from '../types';
import { Play, Pause, RotateCcw, CheckCircle2, Volume2, VolumeX, Sparkles, Flame, Coffee, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface FocusPomodoroProps {
  activeTask: ScheduleItem | null;
  onCompleteTask: (taskId: string, focusScore: number) => void;
  onSelectAnotherTask: () => void;
}

export const FocusPomodoro: React.FC<FocusPomodoroProps> = ({
  activeTask,
  onCompleteTask,
  onSelectAnotherTask
}) => {
  // Timer state in seconds
  const [workMinutes, setWorkMinutes] = useState<number>(activeTask ? 45 : 25);
  const [breakMinutes, setBreakMinutes] = useState<number>(5);
  const [secondsLeft, setSecondsLeft] = useState<number>(workMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [completedSessionsCount, setCompletedSessionsCount] = useState<number>(0);
  const [focusRating, setFocusRating] = useState<number>(5);

  // Web Audio Ambient Synthesizer state
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'brown_noise' | 'lofi'>('none');
  const [volume, setVolume] = useState<number>(0.3);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Sync timer when activeTask changes
  useEffect(() => {
    if (activeTask) {
      setWorkMinutes(45);
      setSecondsLeft(45 * 60);
      setIsRunning(false);
      setMode('work');
    }
  }, [activeTask]);

  // Main countdown effect
  useEffect(() => {
    let interval: any = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsLeft === 0) {
      // Session finished
      setIsRunning(false);
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });

      if (mode === 'work') {
        setCompletedSessionsCount((c) => c + 1);
        if (activeTask) {
          onCompleteTask(activeTask.id, focusRating);
        }
        // Switch to break
        setMode('break');
        setSecondsLeft(breakMinutes * 60);
      } else {
        // Switch back to work
        setMode('work');
        setSecondsLeft(workMinutes * 60);
      }
    }

    return () => clearInterval(interval);
  }, [isRunning, secondsLeft, mode, workMinutes, breakMinutes, activeTask, focusRating, onCompleteTask]);

  // Web Audio Sound Generator setup
  useEffect(() => {
    if (ambientSound === 'none') {
      stopAmbientSound();
      return;
    }

    startAmbientSound(ambientSound, volume);

    return () => {
      stopAmbientSound();
    };
  }, [ambientSound]);

  // Volume adjuster
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  const startAmbientSound = (type: 'rain' | 'brown_noise' | 'lofi', vol: number) => {
    stopAmbientSound();

    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.connect(ctx.destination);
      gainNodeRef.current = gain;

      if (type === 'rain' || type === 'brown_noise') {
        // Create brown/pink noise buffer
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (type === 'brown_noise') {
            data[i] = (lastOut + 0.02 * white) / 1.02;
            lastOut = data[i];
            data[i] *= 3.5; // Boost brown noise
          } else {
            // Soft rain
            data[i] = white * 0.15;
          }
        }

        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        if (type === 'rain') {
          // Lowpass filter to mimic rain sound
          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, ctx.currentTime);
          noise.connect(filter);
          filter.connect(gain);
        } else {
          noise.connect(gain);
        }

        noise.start();
        noiseNodeRef.current = noise;
      } else if (type === 'lofi') {
        // Create soothing ambient 432Hz dual-sine drone chord
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(216, ctx.currentTime); // A3 (432Hz harmonic)

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(288, ctx.currentTime); // E4 (Fifth chord)

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);

        osc1.start();
        osc2.start();

        noiseNodeRef.current = osc1; // Store ref
      }
    } catch (e) {
      console.error('Web Audio API error:', e);
    }
  };

  const stopAmbientSound = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop?.();
      } catch {}
      noiseNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {}
      audioCtxRef.current = null;
    }
  };

  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalDurationSecs = (mode === 'work' ? workMinutes : breakMinutes) * 60;
  const progressPct = Math.min(100, Math.round(((totalDurationSecs - secondsLeft) / (totalDurationSecs || 1)) * 100));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-[#F3F1ED] rounded-2xl p-6 border border-[#E5E2DB] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]">
            Deep Work Focus Engine
          </span>
          <h1 className="text-2xl font-serif font-bold text-[#2D3028] mt-1.5">
            {activeTask ? activeTask.title : 'Focus & Pomodoro Timer'}
          </h1>
          <p className="text-xs text-[#6B705C] mt-1">
            {activeTask ? `Target: ${activeTask.category || 'Study Session'}` : 'Select an active task from your schedule or set a custom focus block.'}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="px-3 py-1.5 rounded-xl bg-white border border-[#E5E2DB] text-xs text-[#3D4035] flex items-center space-x-1.5 font-medium shadow-xs">
            <Flame className="w-4 h-4 text-[#CB997E]" />
            <span>Completed Today: <strong>{completedSessionsCount} Sessions</strong></span>
          </div>

          <button
            onClick={onSelectAnotherTask}
            className="px-3.5 py-1.5 rounded-xl bg-[#6B705C] hover:bg-[#585C4C] text-white border border-[#6B705C] text-xs font-semibold cursor-pointer transition-all shadow-xs"
          >
            Switch Task
          </button>
        </div>
      </div>

      {/* Main Clock Card */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-8 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
        
        {/* Glow backdrop */}
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 ${
          mode === 'work' ? 'bg-[#E9EDC6]/40' : 'bg-[#DDE5B6]/40'
        }`} />

        {/* Work vs Break Mode Selector Tabs */}
        <div className="flex items-center space-x-2 bg-[#F3F1ED] p-1.5 rounded-xl border border-[#E5E2DB] mb-8 relative z-10">
          <button
            onClick={() => {
              setMode('work');
              setIsRunning(false);
              setSecondsLeft(workMinutes * 60);
            }}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'work' ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-xs border border-[#DDE5B6]' : 'text-[#6B705C] hover:text-[#2D3028]'
            }`}
          >
            🎯 Work Focus Block ({workMinutes}m)
          </button>

          <button
            onClick={() => {
              setMode('break');
              setIsRunning(false);
              setSecondsLeft(breakMinutes * 60);
            }}
            className={`px-5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'break' ? 'bg-[#E9EDC6] text-[#4A4E3E] shadow-xs border border-[#DDE5B6]' : 'text-[#6B705C] hover:text-[#2D3028]'
            }`}
          >
            ☕ Restorative Break ({breakMinutes}m)
          </button>
        </div>

        {/* Circular Progress Display */}
        <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-4 z-10">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="144" cy="144" r="120" stroke="currentColor" strokeWidth="10" className="text-[#E5E2DB]" fill="transparent" />
            <circle
              cx="144"
              cy="144"
              r="120"
              stroke="currentColor"
              strokeWidth="10"
              className={`transition-all duration-500 ${mode === 'work' ? 'text-[#6B705C]' : 'text-[#A5A58D]'}`}
              strokeDasharray={753}
              strokeDashoffset={753 - (753 * progressPct) / 100}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl sm:text-6xl font-mono font-bold text-[#2D3028] tracking-tight">
              {formatTime(secondsLeft)}
            </span>
            <span className="text-xs font-bold text-[#6B705C] mt-2 uppercase tracking-widest">
              {mode === 'work' ? 'Stay Focused' : 'Relax & Hydrate'}
            </span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center space-x-4 mt-6 z-10">
          <button
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft((mode === 'work' ? workMinutes : breakMinutes) * 60);
            }}
            className="p-3 rounded-full bg-[#F3F1ED] hover:bg-[#E5E2DB] text-[#3D4035] transition-all cursor-pointer border border-[#E5E2DB]"
            title="Reset Timer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsRunning(!isRunning)}
            className={`px-8 py-3.5 rounded-2xl text-sm font-bold shadow-sm transition-all cursor-pointer flex items-center space-x-2 ${
              isRunning
                ? 'bg-[#CB997E] hover:bg-[#B57F60] text-white'
                : 'bg-[#6B705C] hover:bg-[#585C4C] text-white'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-white" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-white" />
                <span>Start Session</span>
              </>
            )}
          </button>

          {activeTask && (
            <button
              onClick={() => {
                onCompleteTask(activeTask.id, focusRating);
                confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
              }}
              className="px-4 py-3.5 rounded-2xl bg-[#E9EDC6] hover:bg-[#DDE5B6] text-[#4A4E3E] text-xs font-bold border border-[#DDE5B6] transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#6B705C]" />
              <span>Complete Task</span>
            </button>
          )}
        </div>

        {/* Preset Durations Selector */}
        <div className="flex items-center space-x-2 mt-6 z-10">
          <span className="text-xs text-[#8A877D]">Duration:</span>
          {[25, 45, 60, 90].map((mins) => (
            <button
              key={mins}
              onClick={() => {
                setWorkMinutes(mins);
                if (mode === 'work') {
                  setSecondsLeft(mins * 60);
                  setIsRunning(false);
                }
              }}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-semibold cursor-pointer ${
                workMinutes === mins ? 'bg-[#E9EDC6] text-[#4A4E3E] border border-[#DDE5B6]' : 'bg-[#F3F1ED] text-[#6B705C] hover:bg-[#E5E2DB]'
              }`}
            >
              {mins}m
            </button>
          ))}
        </div>

      </div>

      {/* Ambient Sound Synthesizer Controls */}
      <div className="bg-white border border-[#E5E2DB] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Volume2 className="w-4 h-4 text-[#6B705C]" />
            <h3 className="text-sm font-serif font-bold text-[#2D3028]">Built-in Ambient Focus Sound Generator</h3>
          </div>
          <span className="text-[11px] text-[#8A877D]">Real-time Web Audio Synthesizer</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => setAmbientSound('none')}
            className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              ambientSound === 'none'
                ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]'
                : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            <VolumeX className="w-4 h-4" />
            <span>Mute / Silent</span>
          </button>

          <button
            onClick={() => setAmbientSound('rain')}
            className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              ambientSound === 'rain'
                ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]'
                : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            <span>🌧️ Soft Rain</span>
            <span className="text-[10px] text-[#8A877D] font-normal">Gentle Drops</span>
          </button>

          <button
            onClick={() => setAmbientSound('brown_noise')}
            className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              ambientSound === 'brown_noise'
                ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]'
                : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            <span>☕ Coffee / Brown Noise</span>
            <span className="text-[10px] text-[#8A877D] font-normal">Deep Focus Hum</span>
          </button>

          <button
            onClick={() => setAmbientSound('lofi')}
            className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer transition-all ${
              ambientSound === 'lofi'
                ? 'bg-[#E9EDC6] border-[#DDE5B6] text-[#4A4E3E]'
                : 'bg-[#F8F7F4] border-[#E5E2DB] text-[#6B705C] hover:bg-[#F3F1ED]'
            }`}
          >
            <span>🎵 432 Hz Drone</span>
            <span className="text-[10px] text-[#8A877D] font-normal">Harmonic Chord</span>
          </button>
        </div>

        {/* Volume Slider */}
        {ambientSound !== 'none' && (
          <div className="flex items-center space-x-3 pt-2">
            <span className="text-xs text-[#8A877D]">Master Volume:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-[#6B705C]"
            />
            <span className="text-xs font-mono text-[#3D4035]">{Math.round(volume * 100)}%</span>
          </div>
        )}
      </div>

    </div>
  );
};
