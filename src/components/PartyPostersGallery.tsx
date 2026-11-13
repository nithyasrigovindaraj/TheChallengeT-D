import React, { useState } from 'react';
import { 
  Sparkles, 
  Flame, 
  Smile, 
  Shuffle, 
  Award, 
  ShieldAlert, 
  Zap, 
  CheckCircle2, 
  Volume2 
} from 'lucide-react';
import { RANDOM_PARTY_POSTERS, PartyPosterItem, getDailyPartyPosters } from '../data/partyPosters';
import { sound } from '../services/soundEngine';

interface PartyPostersGalleryProps {
  title?: string;
  subtitle?: string;
  limit?: number;
}

export const PartyPostersGallery: React.FC<PartyPostersGalleryProps> = ({
  title = "🎉 CARTOON PARTY POSTERS: TRUTHS & WILD DARES!",
  subtitle = "Hilarious party cards & crazy dares, updated daily for non-stop laughs!",
  limit
}) => {
  const [filter, setFilter] = useState<'all' | 'truth' | 'dare'>('all');
  const [posters, setPosters] = useState<PartyPosterItem[]>(getDailyPartyPosters);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = posters
    .filter(p => filter === 'all' || p.type === filter)
    .slice(0, limit || posters.length);

  const handleShuffle = () => {
    sound.playCardFlip();
    const shuffled = [...posters].sort(() => Math.random() - 0.5);
    setPosters(shuffled);
  };

  const handleCopyCard = (card: PartyPosterItem) => {
    sound.playSuccess();
    navigator.clipboard.writeText(`[${card.badge}] ${card.content}`);
    setCopiedId(card.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getThemeStyles = (theme: PartyPosterItem['theme']) => {
    switch (theme) {
      case 'pink':
        return {
          glow: 'shadow-[0_8px_32px_rgba(255,0,128,0.25)] hover:shadow-[0_12px_45px_rgba(255,0,128,0.45)]',
          border: 'border-pink-500/35 hover:border-pink-400',
          badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
          accentGradient: 'from-pink-500/10 via-purple-900/15 to-transparent',
          tagText: 'text-pink-400'
        };
      case 'cyan':
        return {
          glow: 'shadow-[0_8px_32px_rgba(0,245,212,0.25)] hover:shadow-[0_12px_45px_rgba(0,245,212,0.45)]',
          border: 'border-cyan-500/35 hover:border-cyan-400',
          badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
          accentGradient: 'from-cyan-500/10 via-blue-900/15 to-transparent',
          tagText: 'text-cyan-400'
        };
      case 'amber':
        return {
          glow: 'shadow-[0_8px_32px_rgba(245,158,11,0.25)] hover:shadow-[0_12px_45px_rgba(245,158,11,0.45)]',
          border: 'border-amber-500/35 hover:border-amber-400',
          badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          accentGradient: 'from-amber-500/10 via-orange-900/15 to-transparent',
          tagText: 'text-amber-400'
        };
      case 'emerald':
        return {
          glow: 'shadow-[0_8px_32px_rgba(16,185,129,0.25)] hover:shadow-[0_12px_45px_rgba(16,185,129,0.45)]',
          border: 'border-emerald-500/35 hover:border-emerald-400',
          badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          accentGradient: 'from-emerald-500/10 via-teal-900/15 to-transparent',
          tagText: 'text-emerald-400'
        };
      case 'purple':
      default:
        return {
          glow: 'shadow-[0_8px_32px_rgba(168,85,247,0.25)] hover:shadow-[0_12px_45px_rgba(168,85,247,0.45)]',
          border: 'border-purple-500/35 hover:border-purple-400',
          badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          accentGradient: 'from-purple-500/10 via-violet-900/15 to-transparent',
          tagText: 'text-purple-400'
        };
    }
  };

  return (
    <section className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 text-center md:text-left">
        <div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-semibold tracking-wider text-cyan-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FEATURED PARTY POSTERS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-['Luckiest_Guy',cursive] text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-400 drop-shadow-[0_2px_0_#78350f] tracking-wide">
            {title}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-300/80 max-w-xl">
            {subtitle}
          </p>
        </div>

        {/* Filter Controls & Shuffle */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center bg-white/[0.04] p-1 rounded-full border border-white/[0.08] backdrop-blur-xl">
            <button
              onClick={() => {
                sound.playClick();
                setFilter('all');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                filter === 'all'
                  ? 'bg-white/[0.14] text-white shadow-sm border border-white/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All Posters
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setFilter('truth');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 transition-all ${
                filter === 'truth'
                  ? 'bg-purple-600/30 text-purple-200 shadow-sm border border-purple-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3 text-pink-400" />
              <span>Truths</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setFilter('dare');
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 transition-all ${
                filter === 'dare'
                  ? 'bg-cyan-600/30 text-cyan-200 shadow-sm border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smile className="w-3 h-3 text-cyan-400" />
              <span>Funny Dares</span>
            </button>
          </div>

          <button
            onClick={handleShuffle}
            className="px-3.5 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 active:scale-95 transition-all"
            title="Shuffle posters"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>
      </div>

      {/* Posters Exhibition Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((poster) => {
          const styles = getThemeStyles(poster.theme);
          const isCopied = copiedId === poster.id;

          return (
            <div
              key={poster.id}
              className={`relative group rounded-3xl p-6 backdrop-blur-2xl bg-[#12092B]/80 border ${styles.border} ${styles.glow} flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${poster.tilt}`}
            >
              {/* Decorative Corner Hologram Tape */}
              <div className="absolute -top-2.5 left-6 px-3 py-0.5 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-400/40 text-[9px] font-mono text-amber-300 uppercase tracking-wider pointer-events-none shadow-sm flex items-center gap-1">
                <span>🏛️</span>
                <span>{poster.dailyDate || `POSTER #${poster.id.replace('post-', '')}`}</span>
              </div>

              {/* Background Ambient Glow */}
              <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${styles.accentGradient} pointer-events-none`} />

              {/* Top Header with Badge & Rating */}
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold tracking-wider border ${styles.badgeBg}`}>
                    {poster.badge}
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono font-semibold flex items-center gap-1">
                    <Zap className="w-3 h-3 text-amber-400 fill-amber-400" />
                    +{poster.xpBonus} XP
                  </span>
                </div>

                <div className="text-[11px] font-mono text-slate-400 mb-1">
                  {poster.category} • <span className="font-semibold text-slate-200">{poster.difficulty}</span>
                </div>

                <h3 className="text-base font-bold font-['Orbitron'] text-white group-hover:text-cyan-200 transition-colors">
                  {poster.title}
                </h3>

                {/* Poster Challenge Content */}
                <p className="mt-3 text-xs sm:text-[13px] text-slate-200 font-normal leading-relaxed min-h-[72px]">
                  "{poster.content}"
                </p>
              </div>

              {/* Poster Bottom Card & Verification Details */}
              <div className="relative z-10 mt-5 pt-3 border-t border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">Squad Reaction:</span>
                  <span className={`${styles.tagText} font-semibold`}>
                    {poster.squadRating}
                  </span>
                </div>

                <div className="p-2 rounded-xl bg-black/40 border border-white/[0.06] text-[10px] text-slate-300 font-mono flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{poster.penaltyOrProof}</span>
                </div>

                {/* Copy / Test Action */}
                <button
                  onClick={() => handleCopyCard(poster)}
                  className="w-full mt-2 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
                >
                  {isCopied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Copy & Challenge Squad</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

