import React, { useState } from 'react';
import { Sparkles, Trophy, CheckCircle2, Lock, Gift, Coins, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ACHIEVEMENTS } from '../data/achievements';
import { sound } from '../services/soundEngine';

export const AchievementsView: React.FC = () => {
  const { user, claimAchievement } = useGame();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const filteredAchievements = ACHIEVEMENTS.filter((ach) => {
    const isUnlocked = user.unlockedAchievements.includes(ach.id) || (ach.id === 'first_step' && user.stats.truthsCompleted + user.stats.daresCompleted > 0);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>BADGES & TROPHY HALL</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            HONOR ACHIEVEMENTS
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete milestones in the arena to unlock rare titles, XP bundles, and coins.
          </p>
        </div>

        {/* Progress summary */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
          <span className="text-[10px] text-slate-400 font-mono uppercase">Unlocked Badges</span>
          <div className="text-2xl font-black font-['Orbitron'] text-cyan-400 mt-0.5">
            {user.unlockedAchievements.length} / {ACHIEVEMENTS.length}
          </div>
          <span className="text-xs text-purple-300 font-mono">
            {Math.round((user.unlockedAchievements.length / ACHIEVEMENTS.length) * 100)}% Complete
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {['all', 'unlocked', 'locked'].map((f) => (
          <button
            key={f}
            onClick={() => {
              sound.playClick();
              setFilter(f as any);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-['Orbitron'] font-bold capitalize transition-all ${
              filter === f
                ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-slate-900/80 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Achievements Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredAchievements.map((ach) => {
          const isUnlocked = user.unlockedAchievements.includes(ach.id) || (ach.id === 'first_step' && user.stats.truthsCompleted + user.stats.daresCompleted > 0);
          const isClaimed = user.claimedAchievements.includes(ach.id);

          return (
            <div
              key={ach.id}
              className={`p-5 rounded-2xl border flex items-start justify-between gap-4 transition-all ${
                isUnlocked
                  ? 'bg-slate-900/80 border-purple-500/40 shadow-sm'
                  : 'bg-slate-950/50 border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-center text-2xl shrink-0">
                  {ach.icon}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold font-['Orbitron'] text-white">
                      {ach.title}
                    </h3>
                    {isUnlocked && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>

                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {ach.description}
                  </p>

                  <div className="flex items-center gap-3 mt-3 text-[11px] font-mono">
                    <span className="text-amber-400 font-bold">+{ach.coinReward} Coins</span>
                    <span className="text-purple-400 font-bold">+{ach.xpReward} XP</span>
                  </div>
                </div>
              </div>

              {/* Claim Button */}
              <div className="shrink-0 self-center">
                {isClaimed ? (
                  <span className="px-3 py-1 rounded-xl bg-slate-800 text-slate-500 text-[10px] font-mono uppercase">
                    Claimed
                  </span>
                ) : isUnlocked ? (
                  <button
                    onClick={() => claimAchievement(ach.id)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 font-bold font-['Orbitron'] text-[11px] shadow-lg shadow-amber-500/20 active:scale-95 transition-all animate-pulse"
                  >
                    CLAIM
                  </button>
                ) : (
                  <div className="p-2 text-slate-600">
                    <Lock className="w-4 h-4" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

