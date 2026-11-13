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
  ArrowRight
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LEVELS, ZONES } from '../data/levels';
import { sound } from '../services/soundEngine';

export const LevelsView: React.FC = () => {
  const { user, createRoom } = useGame();
  const [selectedZone, setSelectedZone] = useState<number>(1);
  const [activeLevelModal, setActiveLevelModal] = useState<typeof LEVELS[0] | null>(null);

  const zoneInfo = ZONES.find(z => z.id === selectedZone) || ZONES[0];
  const levelsInZone = LEVELS.filter(l => l.zoneId === selectedZone);

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 space-y-8">
      
      {/* 1. Header & Level 100 Showcase Banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-cyan-950/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>THE 100-LEVEL MASTER PROGRESSION</span>
            </div>
            <h1 className="text-3xl font-black font-['Orbitron'] text-white">
              100 LEVELS • 10 CODEX ZONES
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-xl">
              Climb through the Newbie Zone, Fun Factory, and Connection Zone all the way to Level 100 to conquer the Final Boss and claim the Ultimate Truthverse Champion Crown.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/40 text-center shrink-0">
            <span className="text-[10px] text-amber-300 font-mono uppercase font-bold">Your Status</span>
            <div className="text-2xl font-black font-['Orbitron'] text-white mt-0.5">
              LEVEL {user.level} / 100
            </div>
            <span className="text-xs text-purple-300 font-mono">
              Zone {Math.min(10, Math.floor((user.level - 1) / 10) + 1)} Active
            </span>
          </div>
        </div>
      </div>

      {/* 2. Zone Navigation Tabs (1 to 10) */}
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
                  ? 'bg-purple-600/30 border-purple-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]'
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
      <div className="p-4 rounded-2xl bg-slate-900/40 border border-white/5 flex items-center justify-between">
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

      {/* 3. Level Grid for Selected Zone (10 levels per zone) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        {levelsInZone.map((lvl) => {
          const isUnlocked = user.level >= lvl.level;
          const isCurrent = user.level === lvl.level;
          const isBoss = lvl.level === 100;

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
                  ? 'bg-slate-900/80 border-purple-500/40 hover:border-purple-300'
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
                <span className="text-amber-400">+{lvl.rewardCoins} 💰</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Level Detail Modal */}
      {activeLevelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-purple-500/40 shadow-2xl text-center">
            <span className="text-4xl">{activeLevelModal.icon}</span>
            <h3 className="text-xl font-black font-['Orbitron'] text-white mt-2">
              {activeLevelModal.name}
            </h3>
            <p className="text-xs text-purple-300 font-mono mt-0.5">
              Zone {activeLevelModal.zoneId}: {activeLevelModal.zoneName} • Difficulty: {activeLevelModal.difficulty}
            </p>

            <div className="my-6 p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">XP Requirement:</span>
                <span className="font-mono text-cyan-400 font-bold">{activeLevelModal.xpRequired.toLocaleString()} XP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Clear Reward:</span>
                <span className="font-mono text-amber-400 font-bold">+{activeLevelModal.rewardCoins} Cyber Coins</span>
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
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black font-['Orbitron'] text-xs uppercase flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
              >
                <span>PLAY LEVEL {activeLevelModal.level}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

