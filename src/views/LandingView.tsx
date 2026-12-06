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
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden px-4 sm:px-6 lg:px-8 pt-6 pb-20 select-none font-pixel">
      
      {/* Minecraft Voxel Grid Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px'
          }}
        />
        <div className="absolute top-[12%] left-[15%] w-80 h-80 rounded-none bg-[#2ecc71]/15 blur-[120px]" />
        <div className="absolute bottom-[20%] right-[15%] w-96 h-96 rounded-none bg-[#00e5ff]/15 blur-[130px]" />
      </div>

      {/* Hero Minecraft Title Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-6 sm:pt-10 pb-12">
        
        {/* 3D Voxel Socrates Mascot */}
        <div 
          onClick={() => handleAction('dashboard')}
          className="relative mb-4 group cursor-pointer"
        >
          <div className="mc-slot w-36 h-36 sm:w-44 sm:h-44 p-2 bg-[#222] shadow-2xl relative">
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
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/80 border border-white/20 text-white font-mc text-[10px] tracking-wider uppercase whitespace-nowrap mc-text-shadow">
            [NPC] SOCRATES
          </div>

          {/* Minecraft Badge */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#2ecc71] text-black font-mc text-[10px] uppercase font-bold tracking-wider shadow-md border-2 border-black whitespace-nowrap">
            WORLD MASTER
          </div>
        </div>

        {/* Server Status Pill */}
        <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-1 bg-black/60 border border-[#444] text-[#55FF55] font-mc text-[10px] uppercase tracking-wider mb-2">
          <span>●</span>
          <span>SOCRATES CRAFT • MULTIPLAYER PARTY SERVER</span>
        </div>

        {/* Minecraft Big Logo Title */}
        <h1 className="font-mc text-4xl sm:text-6xl text-yellow-300 mc-text-shadow tracking-wider mt-1">
          SOCRATES CRAFT
        </h1>

        {/* Dynamic Typewriter Yellow Splash */}
        <div className="min-h-[50px] sm:min-h-[60px] flex items-center justify-center max-w-3xl px-2 mt-2">
          <div className="transform -rotate-2">
            <span className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow bg-black/70 px-3 py-1.5 border border-yellow-400/50">
              {displayText}
              <span className="inline-block w-1.5 h-3 ml-1 bg-yellow-300 animate-pulse align-middle" />
            </span>
          </div>
        </div>

        {/* Subtitle */}
        <p className="mt-3 text-xs sm:text-sm text-slate-300 font-pixel max-w-2xl leading-relaxed">
          Craft parties, dare your squad, and test your honesty with the Redstone Lie Detector! Real-time multiplayer with video, audio & canvas drawing!
        </p>

        {/* Big Minecraft Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => handleAction('create_room')}
            className="mc-btn-emerald px-6 py-4 text-xs font-mc tracking-wider uppercase flex items-center gap-2.5"
          >
            <Swords className="w-4 h-4" />
            <span>CRAFT PARTY ROOM</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>

          <button
            onClick={() => handleAction('join_room')}
            className="mc-btn-diamond px-6 py-4 text-xs font-mc tracking-wider uppercase flex items-center gap-2"
          >
            <span>🔑</span>
            <span>JOIN SERVER</span>
          </button>

          <button
            onClick={() => handleAction('dashboard')}
            className="mc-btn-gold px-6 py-4 text-xs font-mc tracking-wider uppercase flex items-center gap-2"
          >
            <span>⚡</span>
            <span>SINGLEPLAYER DEMO</span>
          </button>
        </div>

        {/* Minecraft Item Badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-[11px] font-pixel">
          <span className="flex items-center gap-1.5 px-3 py-1 mc-panel-dark text-yellow-300">
            <Disc className="w-3.5 h-3.5 text-yellow-400" /> Chaos Wheel
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 mc-panel-dark text-rose-400">
            <Send className="w-3.5 h-3.5 text-rose-400" /> Redstone Lie Detector
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 mc-panel-dark text-cyan-300">
            <Camera className="w-3.5 h-3.5 text-cyan-400" /> Dare Proof Cam & Mic
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 mc-panel-dark text-pink-300">
            <Heart className="w-3.5 h-3.5 text-pink-400" /> Cuppid Multiplayer 💘
          </span>
        </div>

        {/* 3 Minecraft Showcase Blocks */}
        <div className="mt-12 w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="mc-panel p-6 text-left space-y-3">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222]">
              🎡
            </div>
            <h3 className="font-mc text-sm text-yellow-300 mc-text-shadow">
              IN-GAME SPIN WHEEL
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-pixel">
              Inside your game room, the wheel spins between connected players in real-time. Only live action with your party squad!
            </p>
          </div>

          <div className="mc-panel p-6 text-left space-y-3">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222]">
              🔴
            </div>
            <h3 className="font-mc text-sm text-yellow-300 mc-text-shadow">
              REDSTONE VERIFICATION!
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-pixel">
              No free points! Truths undergo verification checks, and Dares require real photo proof or player squad witness!
            </p>
          </div>

          <div className="mc-panel p-6 text-left space-y-3">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222]">
              💘
            </div>
            <h3 className="font-mc text-sm text-yellow-300 mc-text-shadow">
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
