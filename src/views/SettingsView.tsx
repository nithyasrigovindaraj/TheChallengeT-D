import React, { useState } from 'react';
import { 
  Settings, 
  Volume2, 
  VolumeX, 
  Video, 
  Mic, 
  ShieldCheck, 
  Database, 
  RotateCcw, 
  Check, 
  Eye, 
  EyeOff 
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { isSupabaseConfigured } from '../services/supabase';
import { sound } from '../services/soundEngine';

export const SettingsView: React.FC = () => {
  const { 
    user, 
    updateProfile, 
    isMuted, 
    toggleMute, 
    isCameraOn, 
    toggleCamera, 
    isMicOn, 
    toggleMic 
  } = useGame();

  const [is18Plus, setIs18Plus] = useState(user.is18Plus);
  const [supabaseUrl, setSupabaseUrl] = useState(import.meta.env.VITE_SUPABASE_URL || '');
  const [supabaseKey, setSupabaseKey] = useState(import.meta.env.VITE_SUPABASE_ANON_KEY || '');
  const [showKey, setShowKey] = useState(false);

  const handleSaveSafety = () => {
    sound.playSuccess();
    updateProfile({ is18Plus });
    alert("Settings updated successfully!");
  };

  const handleResetData = () => {
    sound.playFail();
    if (confirm("Are you sure you want to reset all local progress, coins, and XP? This cannot be undone.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase mb-2">
            <Settings className="w-3.5 h-3.5" />
            <span>SYSTEM CALIBRATION</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            SETTINGS & PREFERENCES
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure audio synthesizer, video peripherals, age permissions, and database sync.
          </p>
        </div>
      </div>

      {/* 1. Audio & Visuals */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4">
        <h2 className="text-sm font-bold font-['Orbitron'] text-white flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-cyan-400" />
          <span>AUDIO & DEVICE PERIPHERALS</span>
        </h2>

        <div className="space-y-3">
          {/* Sound FX Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-white/5">
            <div>
              <span className="block text-xs font-semibold text-white">Web Audio Synthesizer</span>
              <span className="text-[11px] text-slate-400">Tactile sci-fi click sounds, turn chimes, and victory fanfares</span>
            </div>
            <button
              onClick={toggleMute}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-colors ${
                !isMuted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              }`}
            >
              {!isMuted ? 'ENABLED' : 'MUTED'}
            </button>
          </div>

          {/* Camera Access Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-white/5">
            <div>
              <span className="block text-xs font-semibold text-white">Webcam Stream</span>
              <span className="text-[11px] text-slate-400">Used for LiveKit video room calls and video challenges</span>
            </div>
            <button
              onClick={toggleCamera}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-colors ${
                isCameraOn
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isCameraOn ? 'CAM ON' : 'CAM OFF'}
            </button>
          </div>

          {/* Microphone Access Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-white/5">
            <div>
              <span className="block text-xs font-semibold text-white">Microphone Input</span>
              <span className="text-[11px] text-slate-400">Voice revelations and live audio communication</span>
            </div>
            <button
              onClick={toggleMic}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-colors ${
                isMicOn
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {isMicOn ? 'MIC ON' : 'MIC OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Safety & Age Verification */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4">
        <h2 className="text-sm font-bold font-['Orbitron'] text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-pink-400" />
          <span>SAFETY, AGE & CONSENT SETTINGS</span>
        </h2>

        <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-3">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={is18Plus}
              onChange={(e) => setIs18Plus(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <div>
              <span className="block text-xs font-semibold text-white">
                Multiplayer Cuppid Mode Enabled
              </span>
              <span className="text-[11px] text-slate-400">
                Allows participation in sweet & playful multiplayer Cuppid challenges (2–10 players).
              </span>
            </div>
          </label>

          <button
            onClick={handleSaveSafety}
            className="px-4 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold font-['Orbitron'] text-xs"
          >
            UPDATE SAFETY PREFERENCES
          </button>
        </div>
      </div>

      {/* 3. Database & Supabase Integration Status */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold font-['Orbitron'] text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span>SUPABASE REALTIME & LIVEKIT BACKEND</span>
          </h2>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
            isSupabaseConfigured
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
          }`}>
            {isSupabaseConfigured ? 'CONNECTED TO CLOUD' : 'LOCAL REALTIME SYNC (OFFLINE READY)'}
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          TRUTHVERSE features an intelligent multi-tab realtime synchronization engine that functions seamlessly out of the box. To connect directly to your own Supabase project, supply credentials in your <code>.env</code> file.
        </p>

        <div className="p-4 rounded-2xl bg-slate-950 font-mono text-xs text-slate-400 space-y-1">
          <div>VITE_SUPABASE_URL: {supabaseUrl ? `${supabaseUrl.slice(0, 20)}...` : 'Not set (Local mode active)'}</div>
          <div>VITE_SUPABASE_ANON_KEY: {supabaseKey ? '••••••••••••••••' : 'Not set'}</div>
        </div>
      </div>

      {/* 4. Danger Zone */}
      <div className="p-6 rounded-3xl bg-rose-950/20 border border-rose-500/30 flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold font-['Orbitron'] text-rose-300">
            RESET ALL LOCAL PROGRESS
          </h3>
          <p className="text-[11px] text-slate-400">
            Wipes all local user stats, completed levels, inventory, and coins.
          </p>
        </div>
        <button
          onClick={handleResetData}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold font-['Orbitron'] text-xs flex items-center gap-1.5 shadow-sm"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Everything</span>
        </button>
      </div>
    </div>
  );
};

