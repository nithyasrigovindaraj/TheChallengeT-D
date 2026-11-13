import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Deep Midnight Purple Base */}
      <div className="absolute inset-0 bg-[#0d071e]" />

      {/* Animated Video of Friends/Players Playing (Clean & Subtle) */}
      <video
        src="/party_sitting.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen scale-105 transition-opacity duration-1000"
      />

      {/* Clean, Translucent Gradient Overlay for Neat Legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#14082c]/80 via-[#0e0520]/75 to-[#120726]/85 backdrop-blur-[0.5px]" />

      {/* Soft Ambient Blurred Glowing Accents (Clean, in corners only) */}
      <div className="absolute top-[5%] left-[10%] w-[450px] h-[450px] rounded-full bg-amber-400/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[5%] w-[500px] h-[500px] rounded-full bg-purple-600/20 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[5%] left-[15%] w-[420px] h-[420px] rounded-full bg-cyan-400/15 blur-[120px] pointer-events-none" />
    </div>
  );
};
