import React, { useState } from 'react';
import { 
  Layers, 
  Crown, 
  Lock, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Coins, 
  Zap,
  ArrowRight,
  Calendar,
  RotateCw
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { getLevelData, ZONES } from '../data/levels';
import { getDailySeed } from '../data/levelQuestions';
import { sound } from '../services/soundEngine';

export const LevelsView: React.FC = () => {
  const { user, createRoom } = useGame();
  const [selectedZone, setSelectedZone] = useState<number>(1);
  const [activeLevelModal, setActiveLevelModal] = useState<ReturnType<typeof getLevelData> | null>(null);

  const zoneInfo = ZONES.find(z => z.id === selectedZone) || ZONES[0];
  const levelsInZone = Array.from(
    { length: zoneInfo.levelEnd - zoneInfo.levelStart + 1 },
    (_, i) => getLevelData(zoneInfo.levelStart + i)
  );

  const dailySeed = getDailySeed();

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* 1. Header & Endless Socratic Progression Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-[#160c2b]/90 via-slate-950/90 to-[#0e172a]/90 border border-amber-500/30 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-mono font-semibold uppercase mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>ENDLESS SOCRATIC CODEX • ITERATIVE PROGRESSION</span>
            </div>
            <h1 className="text-3xl font-black font-['Cinzel',serif] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-white to-amber-400">
              100+ LEVELS & ASCENSION TIERS
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl font-sans leading-relaxed">
              Ascend through 10 classical zones and endless Prestige Tiers. Each level delivers <strong>5 distinct questions</strong> that evolve daily with fresh Socratic nuances. The journey never stops at 100!
            </p>

            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[11px] font-mono text-cyan-300">
              <Calendar className="w-3.5 h-3.5" />
              <span>Daily Question Cycle Active: {dailySeed.dateString}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/40 text-center shrink-0 shadow-lg">
            <span className="text-[10px] text-amber-300 font-mono uppercase font-bold">Your Status</span>
            <div className="text-2xl font-black font-['Orbitron'] text-white mt-0.5">
              LEVEL {user.level}
            </div>
            <span className="text-xs text-purple-300 font-mono">
              Zone {Math.min(12, Math.floor((user.level - 1) / 10) + 1)} Active
            </span>
          </div>
        </div>
      </div>

      {/* 2. Zone Navigation Tabs (Zones 1 to 12+) */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none">
        {ZONES.map((z) => {
          const isSelected = selectedZone === z.id;
          const isUserInZone = user.level >= z.levelStart && user.level <= z.levelEnd;
          const isCompletedZone = user.level > z.levelEnd;

          return (
            <button
              key={z.id}
              onClick={() => {
                sound.playClick();
                setSelectedZone(z.id);
              }}
              className={`px-4 py-3 rounded-2xl border text-left shrink-0 transition-all ${
                isSelected
                  ? 'bg-amber-600/30 border-amber-400 text-white shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                  : 'bg-slate-900/60 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className="text-base">{z.badge}</span>
                <span className="text-xs font-bold font-['Orbitron'] whitespace-nowrap">
                  Zone {z.id}: {z.name}
                </span>
                {isCompletedZone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isUserInZone ? (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                ) : null}
              </div>
              <span className="block text-[10px] text-slate-500 font-mono mt-0.5">
                Levels {z.levelStart}–{z.levelEnd}
              </span>
            </button>
          );
        })}
      </div>

      {/* Zone Description Card */}
      <div className="p-4 rounded-2xl bg-slate-900/50 border border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{zoneInfo.badge}</span>
          <div>
            <h3 className="text-sm font-bold font-['Orbitron'] text-white">
              ZONE {zoneInfo.id}: {zoneInfo.name.toUpperCase()}
            </h3>
            <p className="text-xs text-slate-400">{zoneInfo.description}</p>
          </div>
        </div>
      </div>

      {/* 3. Level Grid for Selected Zone */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {levelsInZone.map((lvl) => {
          const isUnlocked = user.level >= lvl.level;
          const isCurrent = user.level === lvl.level;
          const isBoss = lvl.level % 100 === 0;

          return (
            <div
              key={lvl.level}
              onClick={() => {
                sound.playClick();
                setActiveLevelModal(lvl);
              }}
              className={`p-4 rounded-2xl border cursor-pointer flex flex-col justify-between min-h-[170px] transition-all ${
                isBoss
                  ? 'bg-gradient-to-br from-amber-950/80 to-slate-900 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.5)] scale-105'
                  : isCurrent
                  ? 'bg-purple-900/40 border-cyan-400 ring-2 ring-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                  : isUnlocked
                  ? 'bg-slate-900/80 border-amber-500/40 hover:border-amber-300'
                  : 'bg-slate-950/60 border-white/5 opacity-50'
              }`}
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-black font-['Orbitron'] text-white">
                  LVL {lvl.level}
                </span>
                {isBoss ? (
                  <Crown className="w-5 h-5 text-amber-400 animate-bounce" />
                ) : isUnlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-600" />
                )}
              </div>

              <div className="my-2">
                <span className="text-base">{lvl.icon}</span>
                <h4 className="text-xs font-bold text-slate-200 mt-1 line-clamp-2">
                  {lvl.name.replace(`Level ${lvl.level}: `, '')}
                </h4>
              </div>

              <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono">
                <span className="text-cyan-400">{lvl.xpRequired.toLocaleString()} XP</span>
                <span className="text-amber-400">+{lvl.rewardCoins} 🪙</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Level Detail Modal with Daily Nuances */}
      {activeLevelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-amber-500/40 shadow-2xl text-center">
            <span className="text-4xl">{activeLevelModal.icon}</span>
            <h3 className="text-xl font-black font-['Cinzel',serif] text-white mt-2">
              {activeLevelModal.name}
            </h3>
            <p className="text-xs text-amber-300 font-mono mt-0.5">
              Zone {activeLevelModal.zoneId}: {activeLevelModal.zoneName} • Difficulty: {activeLevelModal.difficulty}
            </p>

            <div className="my-6 p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">XP Requirement:</span>
                <span className="font-mono text-cyan-400 font-bold">{activeLevelModal.xpRequired.toLocaleString()} XP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Clear Reward:</span>
                <span className="font-mono text-amber-400 font-bold">+{activeLevelModal.rewardCoins} Drachmas</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/5">
                <span className="text-slate-400">Daily Trial Deck:</span>
                <span className="font-bold text-cyan-300">5 Distinct Questions (Updated Today)</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/5">
                <span className="text-slate-400">Unlockable Content:</span>
                <span className="font-bold text-white text-right max-w-[200px]">{activeLevelModal.unlockable}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setActiveLevelModal(null)}
                className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold font-['Orbitron'] text-xs uppercase"
              >
                CLOSE
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  createRoom({
                    name: `${user.username}'s Level ${activeLevelModal.level} Match`,
                    mode: 'classic',
                    selectedLevel: activeLevelModal.level,
                    categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
                    maxPlayers: 6,
                    turnDuration: 60
                  });
                }}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(245,158,11,0.4)]"
              >
                <span>CONVENE LVL {activeLevelModal.level}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
