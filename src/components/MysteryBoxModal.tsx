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

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 text-xs font-black uppercase mb-2 shadow-[0_2px_0_#0e7490]">
          <span>🎁</span>
          <span>SURPRISE TOY BOX</span>
        </div>

        <h3 className="text-3xl font-['Luckiest_Guy',cursive] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-300 to-cyan-400 mb-1 drop-shadow-[0_2px_0_#0e7490]">
          MYSTERY GIFT BOX!
        </h3>

        <p className="text-xs text-cyan-200 font-bold mb-6">
          Tap the bouncing gift box to pop open secret party loot! 🎉
        </p>

        {/* Box animation */}
        <div
          onClick={handleOpen}
          className={`relative w-40 h-40 my-4 flex items-center justify-center cursor-pointer transition-all duration-300 ${
            isOpening ? 'scale-110 animate-pulse' : 'hover:scale-105'
          }`}
        >
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-cyan-500/20 via-purple-500/20 to-pink-500/20 blur-xl animate-pulse" />
          <div className="relative w-32 h-32 rounded-3xl bg-gradient-to-br from-cyan-400 to-sky-600 border-4 border-white shadow-[0_8px_0_#0e7490] flex flex-col items-center justify-center">
            {openedPrize ? (
              <Gift className="w-16 h-16 text-yellow-300 animate-bounce" />
            ) : (
              <Package className={`w-16 h-16 text-white ${isOpening ? 'animate-spin' : ''}`} />
            )}
            <span className="text-[11px] text-white mt-1 font-black tracking-wider uppercase">
              {isOpening ? 'OPENING...' : openedPrize ? 'UNLOCKED! 🎉' : 'TAP TO POP! 🎈'}
            </span>
          </div>
        </div>

        {/* Prize Reveal */}
        {openedPrize && (
          <div className="w-full mt-4 p-4 rounded-2xl bg-amber-400 text-slate-950 border-2 border-white shadow-[0_4px_0_#92400e] animate-bounce">
            <p className="text-xs font-black uppercase tracking-wider mb-1">
              {openedPrize.title}
            </p>
            <div className="flex justify-center gap-4 text-base font-['Luckiest_Guy',cursive]">
              <span>+{openedPrize.coins} 🪙 COINS</span>
              <span>+{openedPrize.xp} ⭐ XP</span>
            </div>
          </div>
        )}

        {/* Daily Limit Badge */}
        <div className="mt-2 flex items-center justify-center">
          <span className={`px-3 py-1 rounded-full text-xs font-black border-2 ${
            dailyRewardsRemaining > 0
              ? 'bg-emerald-400 text-slate-950 border-white shadow-[0_2px_0_#065f46]'
              : 'bg-rose-500 text-white border-white shadow-[0_2px_0_#9f1239]'
          }`}>
            Daily Opens Left: {dailyRewardsRemaining}/{maxDailyRewards}
          </span>
        </div>

        {/* CTA */}
        <button
          onClick={openedPrize ? handleReset : handleOpen}
          disabled={isOpening || (!openedPrize && dailyRewardsRemaining <= 0)}
          className={`mt-4 w-full py-4 text-xs tracking-wider uppercase transition-all ${
            !openedPrize && dailyRewardsRemaining <= 0
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed rounded-2xl border-2 border-white/10'
              : 'btn-toon-cyan'
          }`}
        >
          {openedPrize 
            ? 'CLAIM & CLOSE! 🎁' 
            : isOpening 
              ? 'OPENING...' 
              : dailyRewardsRemaining <= 0 
                ? 'DAILY LIMIT REACHED (2/2 CLAIMED)' 
                : 'POP OPEN SURPRISE BOX! 🚀'}
        </button>
      </div>
    </div>
  );
};

