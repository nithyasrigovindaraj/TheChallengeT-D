import React, { useState } from 'react';
import { Flame, ArrowLeft, Shuffle, Sparkles, Clock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { DARE_CARDS } from '../data/dares';
import { sound } from '../services/soundEngine';

export const DareCardView: React.FC = () => {
  const { setCurrentView } = useGame();
  const [currentIndex, setCurrentIndex] = useState(0);

  const card = DARE_CARDS[currentIndex] || DARE_CARDS[0];

  const handleShuffle = () => {
    sound.playCardFlip();
    const nextIdx = Math.floor(Math.random() * DARE_CARDS.length);
    setCurrentIndex(nextIdx);
  };

  return (
    <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sound.playClick();
            setCurrentView('dashboard');
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </button>

        <span className="font-mono text-xs text-pink-400 font-bold">
          DARE {currentIndex + 1} OF {DARE_CARDS.length}
        </span>
      </div>

      {/* Holographic Dare Card */}
      <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-b from-pink-950/80 via-slate-900 to-slate-950 border-2 border-pink-500/50 shadow-glow-pink text-center relative overflow-hidden min-h-[380px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <span className="px-3 py-1 rounded-full text-xs font-mono uppercase bg-pink-500/20 text-pink-300 border border-pink-500/40 flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              <span>{card.category}</span>
            </span>

            <span className="text-xs font-mono text-cyan-400 font-bold">
              +{card.xpReward} XP
            </span>
          </div>

          <p className="text-xl sm:text-2xl font-bold text-white font-['Plus_Jakarta_Sans'] leading-relaxed my-8">
            "{card.description}"
          </p>
        </div>

        <div className="pt-6 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 font-mono">
          <span>Difficulty: <strong className="text-amber-400">{card.difficulty}</strong></span>
          <span>Est. Time: {card.estimatedTime}s</span>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={handleShuffle}
          className="px-6 py-3 rounded-2xl bg-pink-600 hover:bg-pink-500 text-white font-bold font-['Orbitron'] text-xs flex items-center gap-2 shadow-lg shadow-pink-600/30 transition-all active:scale-95"
        >
          <Shuffle className="w-4 h-4" />
          <span>RANDOMIZE DARE CARD</span>
        </button>
      </div>
    </div>
  );
};

