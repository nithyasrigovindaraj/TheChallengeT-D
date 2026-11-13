import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Flame, 
  Heart, 
  Users, 
  Sparkles, 
  ArrowRight, 
  Disc, 
  Send, 
  Camera,
  Layers,
  Award,
  Play,
  CheckCircle2,
  Smile
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { sound } from '../services/soundEngine';
import { PartyPostersGallery } from '../components/PartyPostersGallery';

export const LandingView: React.FC = () => {
  const { setCurrentView } = useGame();

  // Playful Cartoon Typewriter Captions in repeat mode
  const cartoonCaptions = [
    "Spill your funniest secrets or face crazy dares! 🤪",
    "Truth or Dare with friends: No boring answers allowed! 🚀",
    "Spin the wheel, climb the ranks, and earn gold coins! 🪙",
    "100+ Wild Levels with cartoon Socrates! 🎉"
  ];

  const [captionIndex, setCaptionIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = cartoonCaptions[captionIndex];
    let typingSpeed = isDeleting ? 20 : 45;

    if (!isDeleting && displayText === currentFullText) {
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 2600);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && displayText === '') {
      setIsDeleting(false);
      setCaptionIndex((prev) => (prev + 1) % cartoonCaptions.length);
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
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden px-4 sm:px-6 lg:px-8 pt-6 pb-20 select-none">
      
      {/* Playful Floating Glowing Orbs & Confetti Particles in BG */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[12%] left-[15%] w-80 h-80 rounded-full bg-amber-400/20 blur-[100px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[15%] w-96 h-96 rounded-full bg-pink-500/20 blur-[120px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute top-[50%] right-[30%] w-72 h-72 rounded-full bg-cyan-400/20 blur-[90px] animate-pulse" style={{ animationDuration: '8s' }} />

        {/* Floating Cartoon Emojis */}
        <span className="absolute top-[12%] left-[8%] text-4xl animate-float" style={{ animationDuration: '7s' }}>🎉</span>
        <span className="absolute top-[25%] right-[12%] text-4xl animate-float" style={{ animationDuration: '9s', animationDelay: '1s' }}>🔥</span>
        <span className="absolute bottom-[25%] left-[15%] text-4xl animate-float" style={{ animationDuration: '8s', animationDelay: '2s' }}>🤪</span>
        <span className="absolute bottom-[20%] right-[18%] text-4xl animate-float" style={{ animationDuration: '10s', animationDelay: '0.5s' }}>💘</span>
      </div>

      {/* Hero Cartoon Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-6 sm:pt-10 pb-12">
        
        {/* 3D Cartoon Socrates Mascot */}
        <div 
          onClick={() => handleAction('dashboard')}
          className="relative mb-4 group cursor-pointer animate-float"
        >
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 blur-2xl opacity-70 animate-pulse pointer-events-none" />
          
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[38px] p-2 bg-gradient-to-b from-yellow-300 via-amber-400 to-yellow-500 shadow-[0_10px_0_#92400e,0_20px_40px_rgba(0,0,0,0.6)] border-4 border-white overflow-hidden group-hover:scale-105 transition-transform duration-300">
            <img
              src="/socrates/socrates_cartoon.png"
              alt="Cartoon Socrates"
              className="w-full h-full object-cover rounded-[28px]"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Comic Badge */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-pink-500 text-white font-black text-xs shadow-[0_4px_0_#9f1239] border-2 border-white flex items-center gap-1.5 whitespace-nowrap">
            <span>✨</span>
            <span>CHIEF MASTER OF FUN</span>
            <span>✨</span>
          </div>
        </div>

        {/* Playful Pill Badge */}
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_3px_0_#92400e] border-2 border-white mb-2">
          <span>🎮</span>
          <span>THE ULTIMATE MULTIPLAYER CARTOON PARTY GAME!</span>
        </div>

        {/* Dynamic Typewriter Headline */}
        <div className="min-h-[80px] sm:min-h-[100px] flex items-center justify-center max-w-4xl px-2">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-['Luckiest_Guy',cursive] tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-400 drop-shadow-[0_4px_0_#78350f] leading-tight">
            {displayText}
            <span className="inline-block w-2 h-8 sm:h-12 ml-1 bg-yellow-300 animate-pulse align-middle rounded-full" />
          </h1>
        </div>

        {/* Playful Subtitle */}
        <p className="mt-2 text-sm sm:text-base text-amber-200 font-bold max-w-2xl leading-relaxed">
          Spin the wheel, dare your friends, and test your honesty with the Lie Detector 3000! Play online together with live video and fun challenges! 🚀
        </p>

        {/* Giant 3D Cartoon Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => handleAction('create_room')}
            className="btn-toon-yellow px-8 py-4 text-sm tracking-wider uppercase flex items-center gap-2.5"
          >
            <span className="text-xl">🚀</span>
            <span>CREATE PARTY ROOM</span>
            <ArrowRight className="w-5 h-5 stroke-[4]" />
          </button>

          <button
            onClick={() => handleAction('join_room')}
            className="btn-toon-cyan px-7 py-4 text-sm tracking-wider uppercase flex items-center gap-2"
          >
            <span className="text-xl">🔑</span>
            <span>JOIN WITH CODE</span>
          </button>

          <button
            onClick={() => handleAction('dashboard')}
            className="btn-toon-pink px-7 py-4 text-sm tracking-wider uppercase flex items-center gap-2"
          >
            <span className="text-xl">⚡</span>
            <span>PLAY DEMO NOW</span>
          </button>
        </div>

        {/* Cartoon Feature Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-black">
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-amber-400 text-amber-300 shadow-[0_3px_0_#92400e]">
            <Disc className="w-4 h-4 text-amber-400" /> In-Game Spin Wheel
          </span>
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-cyan-400 text-cyan-300 shadow-[0_3px_0_#0e7490]">
            <Send className="w-4 h-4 text-cyan-400" /> Lie Detector 3000
          </span>
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-pink-500 text-pink-300 shadow-[0_3px_0_#9f1239]">
            <Camera className="w-4 h-4 text-pink-400" /> Dare Proof Cam & Video
          </span>
          <span className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-emerald-400 text-emerald-300 shadow-[0_3px_0_#065f46]">
            <Heart className="w-4 h-4 text-emerald-400" /> Cuppid Mode 💘
          </span>
        </div>

        {/* 3 Cartoon Showcase Cards */}
        <div className="mt-12 w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-[28px] bg-[#1a0f35] border-4 border-amber-400 shadow-[0_8px_0_#92400e] text-left space-y-3 hover:translate-y-[-4px] transition-transform">
            <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center text-3xl shadow-[0_4px_0_#92400e] border-2 border-white">
              🎡
            </div>
            <h3 className="font-['Luckiest_Guy',cursive] text-xl text-white tracking-wide">
              IN-GAME SPIN WHEEL
            </h3>
            <p className="text-xs text-amber-200 font-bold leading-relaxed">
              Inside your game room, the wheel spins between connected players in real-time. No random picker on home, only live action!
            </p>
          </div>

          <div className="p-6 rounded-[28px] bg-[#1a0f35] border-4 border-pink-500 shadow-[0_8px_0_#9f1239] text-left space-y-3 hover:translate-y-[-4px] transition-transform">
            <div className="w-14 h-14 rounded-2xl bg-pink-500 text-white flex items-center justify-center text-3xl shadow-[0_4px_0_#9f1239] border-2 border-white">
              🚨
            </div>
            <h3 className="font-['Luckiest_Guy',cursive] text-xl text-white tracking-wide">
              REAL VERIFICATION!
            </h3>
            <p className="text-xs text-pink-200 font-bold leading-relaxed">
              No free points! Truths go through our hilarious Lie Detector scan, and Dares require real photo proof or squad witness!
            </p>
          </div>

          <div className="p-6 rounded-[28px] bg-[#1a0f35] border-4 border-cyan-400 shadow-[0_8px_0_#0e7490] text-left space-y-3 hover:translate-y-[-4px] transition-transform">
            <div className="w-14 h-14 rounded-2xl bg-cyan-400 text-slate-950 flex items-center justify-center text-3xl shadow-[0_4px_0_#0e7490] border-2 border-white">
              💘
            </div>
            <h3 className="font-['Luckiest_Guy',cursive] text-xl text-white tracking-wide">
              CUPPID & DRAW MODES
            </h3>
            <p className="text-xs text-cyan-200 font-bold leading-relaxed">
              Enjoy sweet & romantic Cuppid Mode, or jump into Scribble & Guess where you draw hilarious party doodles for friends to guess!
            </p>
          </div>

        </div>

      </section>

      {/* Decorative Showcase of Random Truth & Funny Dare Posters */}
      <PartyPostersGallery 
        title="TODAY'S POPULAR CARTOON PARTY POSTERS 🎉"
        subtitle="Hilarious cards trending today! Tap to challenge your friends!"
      />
    </div>
  );
};
