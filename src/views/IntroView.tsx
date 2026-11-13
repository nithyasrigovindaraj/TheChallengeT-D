import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  SkipForward, 
  Sparkles, 
  Zap, 
  Flame, 
  HelpCircle,
  Maximize2
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const IntroView: React.FC = () => {
  const { setCurrentView, user } = useGame();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(10);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Auto-play on mount
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }

    // Keyboard shortcut: Escape or Space to skip/pause
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleSkip();
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (videoRef.current.duration) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  const handleVideoEnded = () => {
    sound.playSuccess();
    transitionToNext();
  };

  const handleSkip = () => {
    sound.playClick();
    transitionToNext();
  };

  const transitionToNext = () => {
    try {
      localStorage.setItem('truthverse_intro_completed', 'true');
    } catch {
      // ignore
    }
    // If user is already authenticated/onboarded, go to dashboard, else landing
    if (user.username && user.username !== 'CyberPilot') {
      setCurrentView('dashboard');
    } else {
      setCurrentView('landing');
    }
  };

  const togglePlay = () => {
    sound.playClick();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    sound.playClick();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
    setHasInteracted(true);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#0B0716] text-white overflow-hidden p-4 sm:p-6 md:p-8 select-none">
      
      {/* Ambient background glows matching video atmosphere (violet, cyan, magenta) */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/15 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Top Floating Header & Skip Button */}
      <div className="w-full max-w-5xl flex items-center justify-between py-3 mb-3 z-20">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-400 to-pink-500 p-0.5 shadow-[0_0_15px_rgba(0,245,212,0.4)]">
            <div className="w-full h-full bg-[#0B0716] rounded-[10px] flex items-center justify-center">
              <Zap className="w-4 h-4 text-cyan-300" />
            </div>
          </div>
          <div>
            <span className="block font-['Orbitron'] font-black tracking-widest text-xs sm:text-sm text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-pink-400 to-purple-300">
              TRUTHVERSE
            </span>
            <span className="text-[10px] font-mono text-purple-300 tracking-wider">
              CINEMATIC PROLOGUE
            </span>
          </div>
        </div>

        {/* Prominent SKIP INTRO button */}
        <button
          onClick={handleSkip}
          className="group px-4 sm:px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-purple-500/20 to-pink-500/20 hover:from-cyan-500/40 hover:to-pink-500/40 border border-cyan-400/50 hover:border-pink-400 text-white font-['Orbitron'] font-black text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_0_20px_rgba(0,245,212,0.3)] hover:shadow-[0_0_25px_rgba(255,0,127,0.5)] active:scale-95 transition-all"
          title="Skip straight to the game (or press ESC / Enter)"
        >
          <span>SKIP INTRO</span>
          <SkipForward className="w-4 h-4 text-cyan-300 group-hover:translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">
            ESC
          </span>
        </button>
      </div>

      {/* Main Cinematic Video Viewport */}
      <div className="relative w-full max-w-5xl rounded-3xl overflow-hidden border-2 border-cyan-400/40 bg-slate-950/90 shadow-[0_0_50px_rgba(11,7,22,0.9),0_0_30px_rgba(0,245,212,0.25)] z-10 group">
        
        {/* Holographic HUD corner brackets matching video aesthetic */}
        <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-cyan-400 pointer-events-none z-20" />
        <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-pink-500 pointer-events-none z-20" />
        <div className="absolute bottom-16 left-3 w-6 h-6 border-b-2 border-l-2 border-cyan-400 pointer-events-none z-20" />
        <div className="absolute bottom-16 right-3 w-6 h-6 border-b-2 border-r-2 border-pink-500 pointer-events-none z-20" />

        {/* Video Player */}
        <div className="relative aspect-video w-full bg-black flex items-center justify-center">
          <video
            ref={videoRef}
            src="/intro.mp4"
            poster="/intro-poster.jpg"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            playsInline
            muted={isMuted}
            autoPlay
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
          />

          {/* Sound Unmute Prompter for first-time viewers */}
          {isMuted && (
            <div 
              onClick={toggleMute}
              className="absolute top-4 right-4 z-30 px-3.5 py-2 rounded-2xl bg-[#0B0716]/90 backdrop-blur-md border border-pink-500/50 text-pink-300 hover:text-white hover:border-pink-400 text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(255,0,127,0.4)] animate-pulse transition-all"
            >
              <VolumeX className="w-4 h-4 text-pink-400" />
              <span>TAP FOR SOUND</span>
            </div>
          )}

          {/* Center Play Overlay when paused */}
          {!isPlaying && (
            <div
              onClick={togglePlay}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center cursor-pointer z-20"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-cyan-400 to-pink-500 p-1 shadow-[0_0_30px_rgba(0,245,212,0.6)] animate-pulse">
                <div className="w-full h-full bg-[#0B0716] rounded-full flex items-center justify-center">
                  <Play className="w-8 h-8 text-cyan-300 fill-cyan-300 translate-x-0.5" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Control Bar */}
        <div className="p-3 sm:p-4 bg-gradient-to-t from-[#0B0716] via-[#12092B]/95 to-[#12092B]/80 border-t border-white/10 flex flex-col gap-2.5">
          
          {/* Progress Timeline */}
          <div className="relative w-full h-1.5 bg-slate-900 rounded-full overflow-hidden cursor-pointer">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded-full transition-all duration-150 shadow-[0_0_10px_#00f5d4]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs font-mono">
            
            {/* Play/Pause & Audio */}
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                onClick={togglePlay}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-300 border border-white/10 transition-colors"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <button
                onClick={toggleMute}
                className={`p-2 rounded-xl border transition-colors flex items-center gap-1.5 ${
                  !isMuted 
                    ? 'bg-pink-500/20 border-pink-500/50 text-pink-300' 
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border-white/10'
                }`}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {!isMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline text-[11px] font-bold">
                  {!isMuted ? 'AUDIO ON' : 'MUTED'}
                </span>
              </button>

              <span className="text-slate-400 text-[11px] pl-1">
                00:0{Math.floor(currentTime)} / 00:10
              </span>
            </div>

            {/* Holographic Theme Badge */}
            <div className="hidden md:flex items-center gap-2 text-[11px] text-purple-300">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>100 Levels • 100 Truths • 100 Dares</span>
            </div>

            {/* Skip / Enter Action */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleSkip}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-slate-950 font-black font-['Orbitron'] text-xs uppercase flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,245,212,0.4)] active:scale-95 transition-all"
              >
                <span>ENTER ARENA</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Holographic HUD Pedestal Beam under the video player */}
      <div className="w-full max-w-md h-8 bg-gradient-to-b from-cyan-500/20 via-purple-500/10 to-transparent blur-md pointer-events-none mt-1" />

      {/* Quick Mode Teasers matching the video aesthetic */}
      <div className="w-full max-w-4xl mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 z-10 text-center">
        <div className="p-2.5 rounded-2xl bg-[#12092B]/80 border border-cyan-500/30 backdrop-blur-md flex items-center justify-center gap-2 text-xs font-mono text-cyan-300">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>100 TRUTHS</span>
        </div>
        <div className="p-2.5 rounded-2xl bg-[#12092B]/80 border border-pink-500/30 backdrop-blur-md flex items-center justify-center gap-2 text-xs font-mono text-pink-300">
          <Flame className="w-3.5 h-3.5 text-pink-400" />
          <span>100 DARES</span>
        </div>
        <div className="p-2.5 rounded-2xl bg-[#12092B]/80 border border-purple-500/30 backdrop-blur-md flex items-center justify-center gap-2 text-xs font-mono text-purple-300">
          <Zap className="w-3.5 h-3.5 text-purple-400" />
          <span>100 LEVELS</span>
        </div>
        <div className="p-2.5 rounded-2xl bg-[#12092B]/80 border border-amber-500/30 backdrop-blur-md flex items-center justify-center gap-2 text-xs font-mono text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>UNLIMITED MEMORIES</span>
        </div>
      </div>
    </div>
  );
};
