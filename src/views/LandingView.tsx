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
import { PartyPostersGallery } from '../components/PartyPostersGallery';

export const LandingView: React.FC = () => {
  const { setCurrentView } = useGame();

  // Socratic Typewriter Captions in repeat mode
  const captions = [
    "An unexamined life is not worth living. — Socrates",
    "I know that I know nothing. Can you survive the Hot Seat?",
    "Speak the philosophical truth, or face the hemlock trial!",
    "100 Dialogues. 100 Socratic Truths. 100 Dares. Unlimited Wisdom."
  ];

  const [captionIndex, setCaptionIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = captions[captionIndex];
    let typingSpeed = isDeleting ? 25 : 55;

    if (!isDeleting && displayText === currentFullText) {
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 2600);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && displayText === '') {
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
    <div className="relative min-h-screen flex flex-col items-center justify-start overflow-hidden px-4 sm:px-6 lg:px-8 pt-6 pb-20 select-none">
      
      {/* Ambient Iridescent Fluid Mesh Orbs */}
      <div className="absolute top-10 left-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-amber-500/15 to-yellow-600/15 rounded-full blur-[140px] pointer-events-none animate-float" />
      <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-gradient-to-br from-cyan-500/15 to-blue-600/15 rounded-full blur-[140px] pointer-events-none animate-float" style={{ animationDelay: '2s' }} />

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto flex flex-col items-center text-center pt-6 sm:pt-10 pb-12">
        
        {/* Classical Socrates Hero Bust with Golden Laurel Aura */}
        <div className="relative mb-6 group cursor-pointer animate-fadeIn">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-400/30 via-yellow-500/20 to-amber-600/30 blur-2xl group-hover:scale-110 transition-transform duration-700" />
          <div className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full p-1 bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-600 shadow-[0_0_40px_rgba(251,191,36,0.45)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-[#0a0818] border-2 border-amber-200/40 flex items-center justify-center">
              <img
                src="/socrates/socrates_hero.png"
                alt="Socrates Classical Sculpture"
                className="w-full h-full object-cover object-top scale-105 group-hover:scale-115 transition-transform duration-500"
              />
            </div>
          </div>
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-slate-950/90 text-amber-300 border border-amber-400/50 font-['Cinzel',serif] text-[10px] font-bold tracking-widest uppercase shadow-md whitespace-nowrap">
            🏛️ SOCRATES OF ATHENS
          </span>
        </div>

        {/* Subtle Frosted Capsule Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full backdrop-blur-2xl bg-amber-500/10 border border-amber-400/30 text-amber-200 text-xs font-semibold tracking-wider shadow-sm mb-4 animate-fadeIn">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>THE ATHENIAN SYMPOSIUM • PHILOSOPHICAL TRUTH & DARE</span>
        </div>

        {/* Dynamic Typewriter Headline (Repeat Mode, Perfectly Fitted) */}
        <div className="min-h-[96px] sm:min-h-[120px] flex items-center justify-center max-w-4xl px-2">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-['Cinzel',serif] tracking-tight text-white leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-100 via-yellow-200 to-amber-300">
              {displayText}
            </span>
            <span className="inline-block w-1.5 h-7 sm:h-10 ml-1 bg-amber-400 animate-pulse align-middle" />
          </h1>
        </div>

        {/* Sub-headline */}
        <p className="mt-4 text-xs sm:text-sm text-slate-300/90 max-w-2xl font-normal leading-relaxed animate-fadeIn" style={{ animationDelay: '150ms' }}>
          Convene your fellow philosophers in the digital agora. Face the Socratic Hot Seat, endure dialectic refutations, or complete wild trials under the gaze of Athens.
        </p>

        {/* Apple-style Frosted Glass CTA Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4 animate-fadeIn" style={{ animationDelay: '300ms' }}>
          <button
            onClick={() => handleAction('create_room')}
            className="group px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-sm tracking-wide shadow-[0_4px_24px_rgba(251,191,36,0.45)] hover:shadow-[0_6px_30px_rgba(251,191,36,0.6)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <span>🏛️</span>
            <span>Convene Symposium</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          <button
            onClick={() => handleAction('join_room')}
            className="px-6 py-3.5 rounded-full backdrop-blur-2xl bg-white/[0.06] hover:bg-white/[0.12] text-white border border-amber-400/30 hover:border-amber-400/60 font-medium text-sm tracking-wide shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-2"
          >
            <Users className="w-4 h-4 text-amber-300" />
            <span>Enter with Scroll Code</span>
          </button>
        </div>

        {/* Feature Highlights Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300 font-medium">
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-amber-500/20">
            <Disc className="w-3.5 h-3.5 text-amber-400" /> Socratic Dialectic Wheel
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-cyan-500/20">
            <Send className="w-3.5 h-3.5 text-cyan-400" /> Digital Elenchus Inquiries
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-purple-500/20">
            <Video className="w-3.5 h-3.5 text-purple-400" /> Built-in Agora Video
          </span>
          <span className="flex items-center gap-1.5 backdrop-blur-md bg-white/[0.04] px-4 py-2 rounded-full border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Virtue (+Pts) or Disagree (-Pts)
          </span>
        </div>

        {/* Socratic Masterpiece Painting Card: The Death of Socrates */}
        <div className="mt-12 w-full max-w-4xl p-4 sm:p-6 rounded-3xl backdrop-blur-2xl bg-[#0f0e24]/75 border border-amber-500/25 shadow-2xl flex flex-col md:flex-row items-center gap-6 text-left">
          <div className="w-full md:w-1/2 h-52 rounded-2xl overflow-hidden border border-amber-400/30 shadow-lg relative group">
            <img
              src="/socrates/socrates_painting.jpg"
              alt="The Death of Socrates by Jacques-Louis David"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
              <span className="text-[10px] font-mono text-amber-200">
                Jacques-Louis David (1787) — Metropolitan Museum of Art
              </span>
            </div>
          </div>

          <div className="w-full md:w-1/2 space-y-2">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40">
              PHILOSOPHICAL HERITAGE
            </span>
            <h3 className="text-lg font-bold font-['Cinzel',serif] text-white">
              The Trial & The Dialogue
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              In 399 BC, Socrates stood before Athens and proclaimed that truth was greater than convenience. Truthverse reinvents this classical courage into the ultimate social gathering for you and your squad.
            </p>
            <div className="pt-2 flex items-center gap-4 text-xs font-mono text-amber-300">
              <span>🏛️ Real Session Ledger</span>
              <span>•</span>
              <span>⚖️ Socratic Refutations</span>
            </div>
          </div>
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

      {/* Decorative Showcase of Random Truth & Funny Dare Posters */}
      <PartyPostersGallery />
    </div>
  );
};