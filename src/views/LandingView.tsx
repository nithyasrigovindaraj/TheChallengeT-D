import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Flame, 
  Heart, 
  Users, 
  Sparkles, 
  ArrowRight, 
  Video, 
  ShieldCheck,
  Disc,
  Send,
  HelpCircle,
  Layers,
  Award
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const LandingView: React.FC = () => {
  const { setCurrentView } = useGame();

  // Typewriter effect state in infinite repeat mode
  const captions = [
    "Dare to be honest. Ready to be wild?",
    "100 Levels. 100 Truths. 100 Dares.",
    "Put your squad on the hot seat.",
    "Unlimited memories. Zero boring moments."
  ];

  const [captionIndex, setCaptionIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = captions[captionIndex];
    let typingSpeed = isDeleting ? 30 : 60;

    if (!isDeleting && displayText === currentFullText) {
      // Pause at full text before deleting
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 2400);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && displayText === '') {
      // Transition to next caption in repeat mode
      setIsDeleting(false);
      setCaptionIndex((prev) => (prev + 1) % captions.length);
      return;
    }

    const timer = setTimeout(() => {
      setDisplayText(prev => {
        if (isDeleting) {
          return currentFullText.substring(0, prev.length - 1);
        } else {
          return currentFullText.substring(0, prev.length + 1);
        }
      });
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [displayText, isDeleting, captionIndex]);

  const handleAction = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden px-4 sm:px-6 lg:px-8 pt-8 pb-20 select-none">
      
      {/* 1. Background Video of Players with Controlled Opacity & Dark Gradient Overlay (Requirement #4) */}
      <video
        src="/intro.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="fixed inset-0 w-full h-full object-cover pointer-events-none opacity-20 transition-opacity"
      />
      <div className="fixed inset-0 bg-gradient-to-b from-[#07040D]/90 via-[#0B0716]/85 to-[#07040D]/95 backdrop-blur-[2px] pointer-events-none" />

      {/* Ambient Iridescent Fluid Mesh Orbs */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-cyan-500/15 to-purple-600/15 rounded-full blur-[140px] pointer-events-none animate-float" />
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-gradient-to-br from-pink-500/15 to-violet-600/15 rounded-full blur-[140px] pointer-events-none animate-float" style={{ animationDelay: '2s' }} />

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-8 sm:pt-14 pb-12">
        
        {/* Subtle Frosted Capsule Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-2xl bg-white/[0.06] border border-white/[0.12] text-white/90 text-xs font-medium tracking-wide shadow-sm mb-6 animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
          <span>The Live Multiplayer Social Party Game</span>
        </div>

        {/* Dynamic Typewriter Headline (Repeat Mode, Perfectly Fitted) */}
        <div className="min-h-[96px] sm:min-h-[120px] flex items-center justify-center max-w-4xl px-2">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-100 to-pink-200">
              {displayText}
            </span>
            <span className="inline-block w-1.5 h-8 sm:h-12 ml-1 bg-cyan-400 animate-pulse align-middle" />
          </h1>
        </div>

        {/* Sub-headline */}
        <p className="mt-4 text-sm sm:text-base text-slate-300/90 max-w-2xl font-normal leading-relaxed animate-fadeIn" style={{ animationDelay: '150ms' }}>
          Connect with friends in a private room. Spin the hot seat wheel to choose who answers, beam questions digitally to their screen, and verify completion in real time.
        </p>

        {/* Apple-style Frosted Glass CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 animate-fadeIn" style={{ animationDelay: '300ms' }}>
          <button
            onClick={() => handleAction('create_room')}
            className="group px-7 py-3.5 rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 hover:from-cyan-300 hover:to-pink-400 text-slate-950 font-bold text-sm tracking-wide shadow-[0_4px_24px_rgba(0,245,212,0.4)] hover:shadow-[0_6px_30px_rgba(255,0,127,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Zap className="w-4 h-4 fill-slate-950 text-slate-950" />
            <span>Create Private Room</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            onClick={() => handleAction('join_room')}
            className="px-6 py-3.5 rounded-full backdrop-blur-2xl bg-white/[0.06] hover:bg-white/[0.12] text-white border border-white/[0.15] hover:border-white/[0.3] font-medium text-sm tracking-wide shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-cyan-300" />
            <span>Join with Code</span>
          </button>
        </div>

        {/* Feature Highlights Pills */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300 font-medium">
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-white/[0.1]">
            <Disc className="w-3.5 h-3.5 text-cyan-400" /> In-Game Spin Wheel
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-white/[0.1]">
            <Send className="w-3.5 h-3.5 text-purple-400" /> Digital Question Beaming
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-white/[0.1]">
            <Video className="w-3.5 h-3.5 text-pink-400" /> Built-in Live Video
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-white/[0.1]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> 2 Free Skips & Consent Safe
          </span>
        </div>

        {/* Apple-Style Frosted Feature Cards (No homepage wheel - strictly in-game!) */}
        <div className="mt-14 w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          
          <div className="p-6 rounded-3xl backdrop-blur-3xl bg-white/[0.04] border border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-left space-y-3 hover:border-cyan-400/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 flex items-center justify-center">
              <Disc className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              In-Game Spin Wheel
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Inside your private match, the animated physics wheel spins between connected players to decide who faces the hot seat each round.
            </p>
          </div>

          <div className="p-6 rounded-3xl backdrop-blur-3xl bg-white/[0.04] border border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-left space-y-3 hover:border-purple-400/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-300 flex items-center justify-center">
              <Send className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Digital Question Beaming
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              The question giver chooses a level Truth or Dare or types a custom test. The challenge is instantly displayed on everyone's screen.
            </p>
          </div>

          <div className="p-6 rounded-3xl backdrop-blur-3xl bg-white/[0.04] border border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-left space-y-3 hover:border-pink-400/40 transition-all">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/30 text-pink-300 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              One-Click Verification
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Once the challenger completes the dare or answers truthfully, the question giver clicks the Completed button to award points!
            </p>
          </div>

        </div>

      </section>
    </div>
  );
};