import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const IntroView: React.FC = () => {
  const { setCurrentView, user } = useGame();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isMuted, setIsMuted] = useState(true);

  // Auto-play on mount
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.play().catch(() => {
        // Autoplay fallback
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
    if (user.username && user.username !== 'CyberPilot') {
      setCurrentView('dashboard');
    } else {
      setCurrentView('landing');
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playClick();
    if (!videoRef.current) return;
    const nextMuted = !isMuted;
    videoRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  return (
    <div 
      onClick={handleSkip}
      className="fixed inset-0 w-screen h-screen bg-black overflow-hidden z-50 flex items-center justify-center cursor-pointer select-none"
    >
      {/* Full Screen Cinematic Video */}
      <video
        ref={videoRef}
        src="/intro.mp4"
        poster="/intro-poster.jpg"
        onEnded={handleVideoEnded}
        playsInline
        muted={isMuted}
        autoPlay
        className="w-full h-full object-cover sm:object-contain bg-black"
      />

      {/* Sleek Apple-style Floating Skip Button (Top-Right) */}
      <div className="absolute top-6 right-6 z-30 flex items-center gap-3">
        {/* Sound toggle pill */}
        <button
          onClick={toggleMute}
          className="px-4 py-2 rounded-full backdrop-blur-2xl bg-black/40 hover:bg-black/60 border border-white/20 text-white/90 text-xs font-medium flex items-center gap-2 transition-all shadow-lg active:scale-95"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-white/70" />
              <span className="text-[11px] font-mono tracking-tight">Sound Off</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-[11px] font-mono tracking-tight text-cyan-300">Sound On</span>
            </>
          )}
        </button>

        {/* Minimalist Apple-style Skip pill */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="px-5 py-2 rounded-full backdrop-blur-2xl bg-white/20 hover:bg-white/30 border border-white/30 text-white font-medium text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.5)] hover:scale-105 active:scale-95 transition-all"
        >
          <span>Skip</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
