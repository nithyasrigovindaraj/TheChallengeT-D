import React, { useState } from 'react';
import { X, Package, Gift, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

interface MysteryBoxModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MysteryBoxModal: React.FC<MysteryBoxModalProps> = ({ isOpen, onClose }) => {
  const { openMysteryBox, dailyRewardsRemaining, maxDailyRewards } = useGame();
  const [isOpening, setIsOpening] = useState(false);
  const [openedPrize, setOpenedPrize] = useState<{ title: string; coins: number; xp: number } | null>(null);

  if (!isOpen) return null;

  const handleOpen = () => {
    if (isOpening || openedPrize) return;
    if (dailyRewardsRemaining <= 0) {
      alert("Daily reward limit reached! You have already claimed your maximum of 2 rewards for today. Come back tomorrow!");
      return;
    }
    setIsOpening(true);
    sound.playCardFlip();

    setTimeout(() => {
      const prize = openMysteryBox();
      setIsOpening(false);
      setOpenedPrize(prize);
      if (prize) {
        sound.playSuccess();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    }, 1500);
  };

  const handleReset = () => {
    setOpenedPrize(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-sm p-6 rounded-3xl bg-slate-900/90 border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.3)] text-center flex flex-col items-center">
        <button
          onClick={() => {
            sound.playClick();
            handleReset();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>CYBER VAULT DROP</span>
        </div>

        <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 font-['Orbitron'] mb-2">
          MYSTERY CACHE
        </h3>

        <p className="text-xs text-slate-400 mb-6">
          Tap the holographic chest to reveal hidden cyber treasures.
        </p>

        {/* Box animation */}
        <div
          onClick={handleOpen}
          className={`relative w-40 h-40 my-4 flex items-center justify-center cursor-pointer transition-all duration-300 ${
            isOpening ? 'scale-110 animate-pulse' : 'hover:scale-105'
          }`}
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-cyan-500/20 via-purple-500/20 to-pink-500/20 blur-xl animate-pulse" />
          <div className="relative w-32 h-32 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 border-2 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.5)] flex flex-col items-center justify-center">
            {openedPrize ? (
              <Gift className="w-16 h-16 text-amber-400 animate-bounce" />
            ) : (
              <Package className={`w-16 h-16 text-cyan-400 ${isOpening ? 'animate-spin' : ''}`} />
            )}
            <span className="text-[10px] text-cyan-200 mt-1 font-mono tracking-wider">
              {isOpening ? 'DECRYPTING...' : openedPrize ? 'UNLOCKED' : 'TAP TO CRACK'}
            </span>
          </div>
        </div>

        {/* Prize Reveal */}
        {openedPrize && (
          <div className="w-full mt-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-950/80 to-purple-950/80 border border-cyan-400/50">
            <p className="text-xs text-cyan-300 font-bold uppercase tracking-wider mb-1">
              {openedPrize.title}
            </p>
            <div className="flex justify-center gap-4 text-sm font-black font-['Orbitron']">
              <span className="text-amber-400">+{openedPrize.coins} COINS</span>
              <span className="text-purple-400">+{openedPrize.xp} XP</span>
            </div>
          </div>
        )}

        {/* Daily Limit Badge */}
        <div className="mt-2 flex items-center justify-center">
          <span className={`px-3 py-1 rounded-full text-xs font-mono font-medium border ${
            dailyRewardsRemaining > 0
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
          }`}>
            Daily Claims Left: {dailyRewardsRemaining}/{maxDailyRewards}
          </span>
        </div>

        {/* CTA */}
        <button
          onClick={openedPrize ? handleReset : handleOpen}
          disabled={isOpening || (!openedPrize && dailyRewardsRemaining <= 0)}
          className={`mt-4 w-full py-3 rounded-2xl font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg active:scale-95 transition-all ${
            !openedPrize && dailyRewardsRemaining <= 0
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white shadow-cyan-500/20'
          }`}
        >
          {openedPrize 
            ? 'CLAIM & CLOSE' 
            : isOpening 
              ? 'OPENING...' 
              : dailyRewardsRemaining <= 0 
                ? 'DAILY LIMIT REACHED (2/2 CLAIMED)' 
                : 'OPEN MYSTERY BOX'}
        </button>
      </div>
    </div>
  );
};

