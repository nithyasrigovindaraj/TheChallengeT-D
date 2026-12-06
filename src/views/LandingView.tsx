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
  Smile,
  Swords,
  Pickaxe,
  Box
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { sound } from '../services/soundEngine';
import { PartyPostersGallery } from '../components/PartyPostersGallery';

export const LandingView: React.FC = () => {
  const { user, setCurrentView } = useGame();

  // Minecraft-style splash / typewriter captions
  const minecraftCaptions = [
    "Mine truths, craft wild dares, conquer the hot seat! ⚔️",
    "Multiplayer Cuppid mode unlocked (2–10 players)! 💘",
    "Redstone Lie Detector 3000: No fake answers allowed! 🔴",
    "Spin the Chaos Wheel for Emeralds and Diamonds! 💎",
    "100+ Levels with 3D Voxel Socrates! ⛏️"
  ];

  const [captionIndex, setCaptionIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = minecraftCaptions[captionIndex];
    let typingSpeed = isDeleting ? 20 : 45;

    if (!isDeleting && displayText === currentFullText) {
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 2600);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && displayText === '') {
      setIsDeleting(false);
      setCaptionIndex((prev) => (prev + 1) % minecraftCaptions.length);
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
    // Require explicit player identity before entering personal dashboard/rooms (no default/anonymous user)
    if (!user.username.trim() && (view === 'dashboard' || view === 'create_room')) {
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
  };

  return (
    <div className="relative w-full flex flex-col items-center justify-start overflow-x-hidden px-3 sm:px-6 lg:px-8 pt-3 pb-0 select-none font-pixel">
      
      {/* Hero Minecraft Title Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-3 sm:pt-8 pb-6 sm:pb-8">
        
        {/* 3D Voxel Socrates Mascot */}
        <div 
          onClick={() => handleAction('dashboard')}
          className="relative mb-4 group cursor-pointer"
        >
          <div className="mc-slot w-28 h-28 sm:w-44 sm:h-44 p-2 bg-[#222] shadow-2xl relative">
            <img
              src="/socrates/socrates_minecraft.png"
              alt="Minecraft Socrates"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Minecraft Name Tag */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 sm:px-3 py-0.5 sm:py-1 bg-black/80 border border-white/20 text-white font-mc text-[9px] sm:text-[10px] tracking-wider uppercase whitespace-nowrap mc-text-shadow">
            [NPC] SOCRATES
          </div>

          {/* Minecraft Badge */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-2.5 sm:px-3 py-0.5 sm:py-1 bg-[#2ecc71] text-black font-mc text-[9px] sm:text-[10px] uppercase font-bold tracking-wider shadow-md border-2 border-black whitespace-nowrap">
            WORLD MASTER
          </div>
        </div>

        {/* Server Status Pill */}
        <div className="mt-4 inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 bg-black/60 border border-[#444] text-[#55FF55] font-mc text-[8px] sm:text-[10px] uppercase tracking-wider mb-2 max-w-full">
          <span>●</span>
          <span className="truncate">SOCRATES CRAFT • MULTIPLAYER SERVER</span>
        </div>

        {/* Minecraft Big Logo Title */}
        <h1 className="font-mc text-2xl sm:text-5xl md:text-6xl text-yellow-300 mc-text-shadow tracking-wider mt-1 max-w-full break-words leading-snug">
          SOCRATES CRAFT
        </h1>

        {/* Dynamic Typewriter Yellow Splash */}
        <div className="min-h-[44px] sm:min-h-[56px] flex items-center justify-center w-full max-w-2xl px-1 mt-2 overflow-hidden">
          <div className="sm:transform sm:-rotate-1 max-w-full">
            <span className="inline-block font-mc text-[10px] sm:text-sm text-yellow-300 mc-text-shadow bg-black/70 px-2.5 sm:px-3 py-1.5 border border-yellow-400/50 break-words leading-relaxed">
              {displayText}
              <span className="inline-block w-1.5 h-3 ml-1 bg-yellow-300 animate-pulse align-middle" />
            </span>
          </div>
        </div>

        {/* Subtitle */}
        <p className="mt-3 text-xs sm:text-sm text-slate-300 font-pixel max-w-2xl leading-relaxed px-1">
          Craft parties, dare your squad, and test your honesty with the Redstone Lie Detector! Real-time multiplayer with video, audio & canvas drawing!
        </p>

        {/* Big Minecraft Action Buttons */}
        <div className="mt-6 w-full sm:w-auto grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-center gap-3 sm:gap-4">
          <button
            onClick={() => handleAction('create_room')}
            className="mc-btn-emerald w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 text-[11px] sm:text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2"
          >
            <Swords className="w-4 h-4 shrink-0" />
            <span>CRAFT PARTY ROOM</span>
            <ArrowRight className="w-4 h-4 stroke-[3] shrink-0" />
          </button>

          <button
            onClick={() => handleAction('join_room')}
            className="mc-btn-diamond w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 text-[11px] sm:text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2"
          >
            <span>🔑</span>
            <span>JOIN SERVER</span>
          </button>

          <button
            onClick={() => handleAction('dashboard')}
            className="mc-btn-gold w-full sm:w-auto px-5 sm:px-6 py-3.5 sm:py-4 text-[11px] sm:text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2"
          >
            <span>⚡</span>
            <span>ENTER PLAYER HUB</span>
          </button>
        </div>

        {/* Minecraft Item Badges */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] font-pixel">
          <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 mc-panel-dark text-yellow-300">
            <Disc className="w-3.5 h-3.5 text-yellow-400" /> Chaos Wheel
          </span>
          <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 mc-panel-dark text-rose-400">
            <Send className="w-3.5 h-3.5 text-rose-400" /> Redstone Lie Detector
          </span>
          <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 mc-panel-dark text-cyan-300">
            <Camera className="w-3.5 h-3.5 text-cyan-400" /> Dare Proof Cam & Mic
          </span>
          <span className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 mc-panel-dark text-pink-300">
            <Heart className="w-3.5 h-3.5 text-pink-400" /> Cuppid Multiplayer 💘
          </span>
        </div>

        {/* 3 Minecraft Showcase Blocks */}
        <div className="mt-8 sm:mt-10 w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          
          <div className="mc-panel p-4 sm:p-6 text-left space-y-3">
            <div className="mc-slot w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center text-2xl bg-[#222]">
              🎡
            </div>
            <h3 className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow leading-snug">
              IN-GAME SPIN WHEEL
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-pixel">
              Inside your game room, the wheel spins between connected players in real-time. Only live action with your party squad!
            </p>
          </div>

          <div className="mc-panel p-4 sm:p-6 text-left space-y-3">
            <div className="mc-slot w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center text-2xl bg-[#222]">
              🔴
            </div>
            <h3 className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow leading-snug">
              REDSTONE VERIFICATION!
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-pixel">
              No free points! Truths undergo verification checks, and Dares require real photo proof or player squad witness!
            </p>
          </div>

          <div className="mc-panel p-4 sm:p-6 text-left space-y-3">
            <div className="mc-slot w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center text-2xl bg-[#222]">
              💘
            </div>
            <h3 className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow leading-snug">
              CUPPID MULTIPLAYER & DRAW
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-pixel">
              Enjoy playful Cuppid Mode for 2 to 10 players, or jump into Skribbl Arena where you doodle pixel art for players to guess!
            </p>
          </div>

        </div>

      </section>

      {/* Decorative Showcase of Daily Cards */}
      <PartyPostersGallery 
        title="TODAY'S POPULAR TRUTHS & WILD DARES ⚔️"
        subtitle="Server cards & crazy dares, updated daily for non-stop laughs!"
      />
    </div>
  );
};
