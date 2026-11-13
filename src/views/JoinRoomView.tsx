import React, { useState } from 'react';
import { ArrowRight, KeyRound, Sparkles, AlertCircle } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const JoinRoomView: React.FC = () => {
  const { joinRoom, setCurrentView } = useGame();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = code.trim().toUpperCase();
    if (!clean) {
      setError('Please input a 6-character room code');
      return;
    }

    const success = joinRoom(clean);
    if (!success) {
      setError('Room could not be found or is full.');
    }
  };

  const handleKeypadPress = (val: string) => {
    sound.playClick();
    if (code.length < 8) {
      setCode(prev => prev + val);
    }
  };

  const handleBackspace = () => {
    sound.playClick();
    setCode(prev => prev.slice(0, -1));
  };

  return (
    <div className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl text-center">
        
        {/* Header */}
        <div className="w-12 h-12 mx-auto rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3">
          <KeyRound className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black font-['Orbitron'] text-white">
          JOIN PRIVATE ROOM
        </h1>
        <p className="text-xs text-slate-400 mt-1 mb-6">
          Enter the room code shared by your squad host (e.g. TV-8472).
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="TV-XXXX"
            className="w-full text-center tracking-[0.25em] font-['Orbitron'] text-2xl font-black py-3 rounded-2xl bg-slate-950 border border-cyan-500/40 text-cyan-300 focus:outline-none focus:border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
          />

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black font-['Orbitron'] text-xs tracking-wider uppercase shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <span>CONNECT TO ARENA</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Simulated Room Presets */}
        <div className="mt-6 pt-4 border-t border-white/10 text-left">
          <span className="block text-[10px] text-slate-500 font-mono uppercase mb-2">
            Quick Connect Test Rooms:
          </span>
          <div className="flex flex-wrap gap-2">
            {['TV-9021', 'TV-4482', 'TV-7719'].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  sound.playClick();
                  setCode(preset);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-mono text-xs border border-white/5"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
