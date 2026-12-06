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
  title = "DAILY CARDS ⚔️",
  subtitle = "Updated daily",
  limit
}) => {
  const [filter, setFilter] = useState<'all' | 'truth' | 'dare'>('all');
  const [posters, setPosters] = useState<PartyPosterItem[]>(getDailyPartyPosters);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const matching = posters.filter(p => filter === 'all' || p.type === filter);
  const effectiveLimit = limit || (showAll ? matching.length : 4);
  const filtered = matching.slice(0, effectiveLimit);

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
          border: 'border-pink-500/50',
          badgeBg: 'bg-pink-500 text-white',
          tagText: 'text-pink-400'
        };
      case 'cyan':
        return {
          border: 'border-cyan-500/50',
          badgeBg: 'bg-cyan-500 text-black',
          tagText: 'text-cyan-400'
        };
      case 'amber':
        return {
          border: 'border-amber-500/50',
          badgeBg: 'bg-amber-500 text-black',
          tagText: 'text-amber-400'
        };
      case 'emerald':
        return {
          border: 'border-emerald-500/50',
          badgeBg: 'bg-emerald-500 text-black',
          tagText: 'text-emerald-400'
        };
      case 'purple':
      default:
        return {
          border: 'border-purple-500/50',
          badgeBg: 'bg-purple-500 text-white',
          tagText: 'text-purple-400'
        };
    }
  };

  return (
    <section className="relative z-10 w-full max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2 sm:pb-4 font-pixel">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 mb-5 sm:mb-7 text-center md:text-left">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/60 border border-[#444] text-[10px] font-mc tracking-wider text-emerald-400 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>DAILY SERVER POSTERS</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-mc text-yellow-300 mc-text-shadow">
            {title}
          </h2>
          <p className="mt-1 text-xs text-slate-300 max-w-xl font-pixel">
            {subtitle}
          </p>
        </div>

        {/* Filter Controls & Shuffle */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex items-center gap-1.5 p-1 bg-black/60 border border-[#444]">
            <button
              onClick={() => {
                sound.playClick();
                setFilter('all');
              }}
              className={`px-3 py-1 text-[11px] font-mc transition-all ${
                filter === 'all'
                  ? 'bg-[#2ecc71] text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setFilter('truth');
              }}
              className={`px-3 py-1 text-[11px] font-mc flex items-center gap-1 transition-all ${
                filter === 'truth'
                  ? 'bg-amber-400 text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Flame className="w-3 h-3 text-red-500" />
              <span>Truths</span>
            </button>
            <button
              onClick={() => {
                sound.playClick();
                setFilter('dare');
              }}
              className={`px-3 py-1 text-[11px] font-mc flex items-center gap-1 transition-all ${
                filter === 'dare'
                  ? 'bg-rose-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smile className="w-3 h-3 text-cyan-400" />
              <span>Dares</span>
            </button>
          </div>

          <button
            onClick={handleShuffle}
            className="mc-btn px-3 py-1.5 text-[11px] font-mc flex items-center gap-1.5"
            title="Shuffle posters"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>
      </div>

      {/* Posters Exhibition Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {filtered.map((poster) => {
          const styles = getThemeStyles(poster.theme);
          const isCopied = copiedId === poster.id;

          return (
            <div
              key={poster.id}
              className={`mc-panel-dark p-4 sm:p-5 border-2 ${styles.border} flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 relative`}
            >
              {/* Decorative Corner Hologram Tape */}
              <div className="absolute -top-2.5 left-4 px-2.5 py-0.5 bg-black border border-yellow-400/50 text-[9px] font-mc text-yellow-300 uppercase tracking-wider">
                <span>{poster.dailyDate || `ITEM #${poster.id.replace('post-', '')}`}</span>
              </div>

              {/* Top Header with Badge & Rating */}
              <div className="relative z-10 pt-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
                  <span className={`px-2 py-0.5 text-[9px] font-mc uppercase border border-black ${styles.badgeBg}`}>
                    {poster.badge}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mc flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-400" />
                    +{poster.xpBonus} XP
                  </span>
                </div>

                <div className="text-[10px] font-pixel text-slate-400 mb-1">
                  {poster.category} • <span className="font-semibold text-slate-200">{poster.difficulty}</span>
                </div>

                <h3 className="text-xs font-mc text-yellow-300 mc-text-shadow">
                  {poster.title}
                </h3>

                {/* Poster Challenge Content */}
                <p className="mt-2 text-xs text-slate-200 font-pixel leading-relaxed">
                  "{poster.content}"
                </p>
              </div>

              {/* Poster Bottom Card & Verification Details */}
              <div className="relative z-10 mt-3 pt-3 border-t border-[#444] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-pixel">
                  <span className="text-slate-400">Squad Reaction:</span>
                  <span className={`${styles.tagText} font-bold text-right`}>
                    {poster.squadRating}
                  </span>
                </div>

                <div className="p-2 bg-black/60 border border-[#333] text-[10px] text-slate-300 font-pixel flex items-start gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-yellow-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{poster.penaltyOrProof}</span>
                </div>

                {/* Copy / Test Action */}
                <button
                  onClick={() => handleCopyCard(poster)}
                  className="mc-btn w-full mt-2 py-2 text-[10px] font-mc flex items-center justify-center gap-1.5"
                >
                  {isCopied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                      <span>Copy Challenge</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!limit && matching.length > 4 && (
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              sound.playClick();
              setShowAll(!showAll);
            }}
            className="mc-btn px-4 py-1.5 text-[10px] font-mc uppercase"
          >
            {showAll ? 'Show Less' : `Show All (${matching.length})`}
          </button>
        </div>
      )}
    </section>
  );
};

