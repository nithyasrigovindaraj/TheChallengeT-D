import React, { useState } from 'react';
import { X, Sparkles, Award } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

interface ChaosWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SEGMENTS = [
  { label: '50 Coins', color: '#8b5cf6', coins: 50, xp: 20 },
  { label: '100 XP', color: '#06b6d4', coins: 0, xp: 100 },
  { label: 'Double XP', color: '#ec4899', coins: 25, xp: 50 },
  { label: 'Free Skip', color: '#3b82f6', coins: 15, xp: 30 },
  { label: 'JACKPOT! 250 Coins', color: '#eab308', coins: 250, xp: 150 },
  { label: 'Mystery Modifier', color: '#10b981', coins: 40, xp: 60 },
  { label: '75 Coins', color: '#f97316', coins: 75, xp: 25 },
  { label: '150 XP', color: '#d946ef', coins: 10, xp: 150 },
];

export const ChaosWheelModal: React.FC<ChaosWheelModalProps> = ({ isOpen, onClose }) => {
  const { dailyRewardsRemaining, maxDailyRewards, spinChaosWheel } = useGame();
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [wonPrize, setWonPrize] = useState<(typeof SEGMENTS)[0] | null>(null);

  if (!isOpen) return null;

  const handleSpin = () => {
    if (isSpinning) return;
    if (dailyRewardsRemaining <= 0) {
      alert("Daily reward limit reached! You have used your maximum of 2 daily claims for today. Come back tomorrow!");
      return;
    }

    setIsSpinning(true);
    setWonPrize(null);
    sound.playWheelTick();

    const selectedIndex = Math.floor(Math.random() * SEGMENTS.length);
    const segmentDegree = 360 / SEGMENTS.length;
    // Calculate rotation to land on selected index
    const totalSpins = 5 + Math.floor(Math.random() * 3);
    const targetDegree = totalSpins * 360 + (SEGMENTS.length - selectedIndex) * segmentDegree - segmentDegree / 2;

    const newRotation = rotation + targetDegree;
    setRotation(newRotation);

    // Audio ticks during rotation
    const tickInterval = setInterval(() => {
      sound.playWheelTick();
    }, 180);

    setTimeout(() => {
      clearInterval(tickInterval);
      setIsSpinning(false);
      const prize = SEGMENTS[selectedIndex];
      setWonPrize(prize);

      // Record daily reward claim in central engine
      spinChaosWheel();

      sound.playSuccess();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }, 4000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900/90 border border-purple-500/40 shadow-[0_0_50px_rgba(168,85,247,0.3)] text-center flex flex-col items-center">
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          disabled={isSpinning}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60 hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Daily Luck Engine</span>
        </div>
        <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 mb-1 font-['Orbitron']">
          SPIN THE CHAOS WHEEL
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Spin every day to claim bonus Cyber Coins, XP boosts, and exclusive perks!
        </p>

        {/* Wheel Container */}
        <div className="relative w-72 h-72 my-2 flex items-center justify-center">
          {/* Wheel Pointer */}
          <div className="absolute -top-3 z-20 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-amber-400 drop-shadow-[0_4px_8px_rgba(251,191,36,0.8)]" />

          {/* SVG Wheel */}
          <div
            className="w-full h-full rounded-full border-4 border-slate-700/80 shadow-[0_0_30px_rgba(168,85,247,0.4)] overflow-hidden transition-transform duration-[4000ms] cubic-bezier(0.15, 0.9, 0.2, 1)"
            style={{ transform: `rotate(${rotation}deg)` }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {SEGMENTS.map((seg, idx) => {
                const angle = 360 / SEGMENTS.length;
                const startAngle = idx * angle;
                const endAngle = (idx + 1) * angle;
                const startRad = ((startAngle - 90) * Math.PI) / 180;
                const endRad = ((endAngle - 90) * Math.PI) / 180;

                const x1 = 50 + 50 * Math.cos(startRad);
                const y1 = 50 + 50 * Math.sin(startRad);
                const x2 = 50 + 50 * Math.cos(endRad);
                const y2 = 50 + 50 * Math.sin(endRad);

                const d = `M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`;

                const midAngle = startAngle + angle / 2;
                const textRad = ((midAngle - 90) * Math.PI) / 180;
                const tx = 50 + 32 * Math.cos(textRad);
                const ty = 50 + 32 * Math.sin(textRad);

                return (
                  <g key={idx}>
                    <path d={d} fill={seg.color} stroke="#070913" strokeWidth="1" />
                    <text
                      x={tx}
                      y={ty}
                      fill="#ffffff"
                      fontSize="4.2"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                      style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
                    >
                      {seg.label.slice(0, 10)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Center Hub */}
          <div className="absolute w-14 h-14 rounded-full bg-slate-900 border-2 border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)] flex items-center justify-center z-10 pointer-events-none">
            <Award className="w-6 h-6 text-amber-400" />
          </div>
        </div>

        {/* Won Prize Display */}
        {wonPrize && (
          <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-purple-900/60 to-pink-900/60 border border-purple-400/40 animate-bounce">
            <p className="text-xs text-purple-200">YOU UNLOCKED</p>
            <p className="text-lg font-black text-amber-300 font-['Orbitron']">
              {wonPrize.label}
            </p>
          </div>
        )}

        {/* Daily Limit Badge */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-mono font-medium border ${
            dailyRewardsRemaining > 0
              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
          }`}>
            Daily Claims Left: {dailyRewardsRemaining}/{maxDailyRewards}
          </span>
        </div>

        {/* Spin CTA Button */}
        <button
          onClick={handleSpin}
          disabled={isSpinning || dailyRewardsRemaining <= 0}
          className={`mt-4 w-full py-3.5 rounded-2xl font-bold font-['Orbitron'] text-sm tracking-wider uppercase transition-all shadow-lg ${
            isSpinning || dailyRewardsRemaining <= 0
              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98]'
          }`}
        >
          {isSpinning 
            ? 'SPINNING THE COSMOS...' 
            : dailyRewardsRemaining <= 0 
              ? 'DAILY LIMIT REACHED (2/2 CLAIMED)' 
              : 'SPIN THE WHEEL'}
        </button>
      </div>
    </div>
  );
};

