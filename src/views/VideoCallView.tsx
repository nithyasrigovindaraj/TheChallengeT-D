import React from 'react';
import { ArrowLeft, Video, Mic, Headphones } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VideoGrid } from '../components/VideoGrid';
import { sound } from '../services/soundEngine';

export const VideoCallView: React.FC = () => {
  const { setCurrentView, activeRoom } = useGame();

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sound.playClick();
            setCurrentView(activeRoom ? 'game_room' : 'dashboard');
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Game</span>
        </button>

        <h1 className="text-xl font-black font-['Orbitron'] text-white flex items-center gap-2">
          <Video className="w-5 h-5 text-cyan-400" />
          <span>FULL-SCREEN LIVEKIT SUITE</span>
        </h1>
      </div>

      <div className="p-2 sm:p-6 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-2xl shadow-2xl">
        <VideoGrid />
      </div>
    </div>
  );
};

