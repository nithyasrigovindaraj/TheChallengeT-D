import React from 'react';
import { 
  Zap, 
  Flame, 
  Heart, 
  Users, 
  Swords, 
  Dice5, 
  Timer, 
  Layers, 
  ArrowRight, 
  ShieldCheck, 
  Video, 
  Sparkles,
  Trophy,
  Play,
  Film
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const LandingView: React.FC = () => {
  const { setCurrentView } = useGame();

  const handleAction = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
  };

  const gameModes = [
    {
      title: 'Classic Mode',
      desc: 'Take turns choosing Truth or Dare in the classic party format.',
      icon: <Flame className="w-6 h-6 text-amber-400" />,
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30'
    },
    {
      title: 'Couple Mode',
      desc: 'Deep romantic questions, first kiss memories, and mutual appreciation.',
      icon: <Heart className="w-6 h-6 text-pink-400" />,
      color: 'from-pink-500/20 to-rose-500/20 border-pink-500/30'
    },
    {
      title: 'Squad Mode',
      desc: 'Group challenges, collaborative missions, and room-wide voting.',
      icon: <Users className="w-6 h-6 text-cyan-400" />,
      color: 'from-cyan-500/20 to-blue-500/20 border-cyan-500/30'
    },
    {
      title: '1 vs 1 Battle',
      desc: 'Two players duel simultaneously on the exact same challenge.',
      icon: <Swords className="w-6 h-6 text-purple-400" />,
      color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30'
    },
    {
      title: 'Mystery Mode',
      desc: 'Sudden chaos modifiers, random twists, and secret missions.',
      icon: <Dice5 className="w-6 h-6 text-fuchsia-400" />,
      color: 'from-fuchsia-500/20 to-pink-500/20 border-fuchsia-500/30'
    },
    {
      title: 'Quick Play',
      desc: 'Fast-paced 5 rounds with 30s timers for high-octane gaming sessions.',
      icon: <Timer className="w-6 h-6 text-emerald-400" />,
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30'
    }
  ];

  return (
    <div className="relative z-10 flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full max-w-7xl mx-auto px-4 pt-16 pb-20 flex flex-col items-center text-center">
        {/* Futuristic Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold tracking-wider uppercase mb-6 animate-pulse">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span>The Next Generation Multiplayer Social Party Game</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-black font-['Orbitron'] tracking-tight max-w-5xl leading-tight">
          <span className="text-white">UNLEASH THE </span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400">
            TRUTHVERSE
          </span>
        </h1>

        {/* Tagline */}
        <p className="mt-4 text-base sm:text-xl text-slate-300 font-medium max-w-2xl font-['Rajdhani'] tracking-wide">
          "100 Levels. 100 Truths. 100 Dares. Unlimited Memories."
        </p>

        <p className="mt-2 text-xs sm:text-sm text-slate-400 max-w-xl">
          Connect with friends, partners, and squads in real-time. Experience integrated video calls, interactive neon drawings, voice submissions, the Chaos Wheel, and 100 progressive levels.
        </p>

        {/* Primary CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => handleAction('login')}
            className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black font-['Orbitron'] text-sm tracking-wider shadow-glow-neon hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
          >
            <Zap className="w-5 h-5 text-amber-300" />
            <span>PLAY NOW</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleAction('create_room')}
            className="px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold font-['Orbitron'] text-sm tracking-wider hover:border-cyan-400 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all flex items-center gap-2"
          >
            <Users className="w-5 h-5" />
            <span>CREATE PRIVATE ROOM</span>
          </button>

          <button
            onClick={() => handleAction('intro')}
            className="px-6 py-4 rounded-2xl bg-gradient-to-r from-pink-500/20 to-purple-600/20 hover:from-pink-500/30 hover:to-purple-600/30 text-pink-300 border border-pink-500/40 font-bold font-['Orbitron'] text-sm tracking-wider hover:border-pink-400 hover:shadow-[0_0_20px_rgba(255,0,127,0.3)] transition-all flex items-center gap-2"
          >
            <Film className="w-5 h-5 text-cyan-300" />
            <span>WATCH INTRO (10s)</span>
          </button>
        </div>

        {/* Cinematic Video Showcase Card matching video aesthetics */}
        <div 
          onClick={() => handleAction('intro')}
          className="mt-12 relative w-full max-w-2xl rounded-3xl overflow-hidden border-2 border-cyan-400/40 bg-slate-950/80 shadow-[0_0_40px_rgba(0,245,212,0.25)] cursor-pointer group hover:scale-[1.01] transition-all"
        >
          <img 
            src="/intro-poster.jpg" 
            alt="Truthverse Cinematic Preview" 
            className="w-full aspect-video object-cover opacity-85 group-hover:opacity-100 transition-opacity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0716] via-transparent to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-1 shadow-[0_0_30px_rgba(0,245,212,0.7)] group-hover:scale-110 transition-transform">
              <div className="w-full h-full bg-[#0B0716] rounded-full flex items-center justify-center">
                <Play className="w-8 h-8 text-cyan-300 fill-cyan-300 translate-x-0.5" />
              </div>
            </div>
          </div>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-slate-950/80 border border-cyan-500/40 text-cyan-300 font-bold flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5 text-pink-400" />
              OFFICIAL 3D INTRO CINEMATIC
            </span>
            <span className="text-purple-300 font-bold bg-[#0B0716]/90 px-3 py-1 rounded-full border border-purple-500/30">
              Click to Experience (10s)
            </span>
          </div>
        </div>

        {/* Feature Pills */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono">
          <span className="flex items-center gap-1.5">
            <Video className="w-4 h-4 text-cyan-400" /> LiveKit Video & Audio
          </span>
          <span className="flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-purple-400" /> 100 Level System
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> 2 Free Skips & Consent Safe
          </span>
          <span className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-400" /> Realtime Leaderboards
          </span>
        </div>
      </section>

      {/* 6 Game Modes Showcase */}
      <section className="w-full max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-black font-['Orbitron'] text-white">
            SIX ICONIC GAME MODES
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tailored experiences for every gathering, romance, and fierce duel.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gameModes.map((mode, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-3xl bg-slate-900/60 backdrop-blur-xl border ${mode.color} glass-card-hover text-left flex flex-col justify-between`}
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center mb-4">
                  {mode.icon}
                </div>
                <h3 className="text-lg font-bold text-white font-['Orbitron'] mb-2">
                  {mode.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {mode.desc}
                </p>
              </div>

              <button
                onClick={() => handleAction('create_room')}
                className="mt-6 text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 group font-mono"
              >
                <span>Launch Mode</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 100 Level Progression Teaser */}
      <section className="w-full max-w-7xl mx-auto px-4 py-16">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-purple-950/60 via-slate-900/80 to-cyan-950/60 border border-purple-500/30 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <h2 className="text-2xl sm:text-4xl font-black font-['Orbitron'] text-white mb-3">
            CONQUER 100 LEVELS ACROSS 10 ZONES
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto mb-8">
            From the Newbie Zone to the Legendary Zone. Answer truths, complete dares, unlock cyberpunk cosmetics, and claim the Ultimate Truthverse Champion Crown at Level 100.
          </p>

          <button
            onClick={() => handleAction('levels')}
            className="px-6 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-cyan-500/30 transition-all"
          >
            EXPLORE 100 LEVELS MAP
          </button>
        </div>
      </section>
    </div>
  );
};

