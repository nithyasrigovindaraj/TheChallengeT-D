import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Base Canvas */}
      <div className="absolute inset-0 bg-[#0d071e]" />

      {/* Animated Video of Friends/Players Sitting and Playing Games */}
      <video
        src="/party_sitting.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-screen scale-105 transition-opacity duration-1000"
      />

      {/* Frosted Translucent Gradient Tint Overlay: Lets the background animation be seen a bit while ensuring text is readable */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#14082c]/75 via-[#0e0520]/70 to-[#120726]/80 backdrop-blur-[0.5px]" />

      {/* Floating Animated Colorful Glowing Orbs */}
      <div className="absolute top-[8%] left-[12%] w-[420px] h-[420px] rounded-full bg-amber-400/25 blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute top-[35%] right-[8%] w-[480px] h-[480px] rounded-full bg-purple-600/30 blur-[120px] animate-pulse pointer-events-none" style={{ animationDuration: '6s' }} />
      <div className="absolute bottom-[8%] left-[20%] w-[380px] h-[380px] rounded-full bg-cyan-400/25 blur-[100px] animate-pulse pointer-events-none" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[18%] right-[25%] w-[400px] h-[400px] rounded-full bg-pink-500/25 blur-[90px] animate-pulse pointer-events-none" style={{ animationDuration: '7s' }} />

      {/* Floating Cartoon Party Emojis with Bobbing Animations */}
      <div className="absolute inset-0 opacity-[0.35] pointer-events-none">
        <span className="absolute top-[10%] left-[6%] text-4xl animate-float" style={{ animationDuration: '7s' }}>🎈</span>
        <span className="absolute top-[22%] right-[10%] text-3xl animate-float" style={{ animationDuration: '9s', animationDelay: '1s' }}>⭐</span>
        <span className="absolute top-[48%] left-[8%] text-4xl animate-float" style={{ animationDuration: '8s', animationDelay: '2s' }}>🎲</span>
        <span className="absolute top-[65%] right-[8%] text-4xl animate-float" style={{ animationDuration: '10s', animationDelay: '0.5s' }}>💘</span>
        <span className="absolute top-[82%] left-[15%] text-3xl animate-float" style={{ animationDuration: '6s', animationDelay: '3s' }}>👑</span>
        <span className="absolute top-[30%] right-[32%] text-3xl animate-float" style={{ animationDuration: '11s', animationDelay: '1.5s' }}>🎉</span>
        <span className="absolute bottom-[10%] right-[15%] text-4xl animate-float" style={{ animationDuration: '8s', animationDelay: '2.5s' }}>🤪</span>
        <span className="absolute top-[75%] left-[28%] text-3xl animate-float" style={{ animationDuration: '9s', animationDelay: '1.2s' }}>⚡</span>
      </div>

      {/* Comic Polka Dot Texture for Playful Cartoon Feel */}
      <div 
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1.5px 1.5px, rgba(255, 255, 255, 0.7) 1.5px, transparent 0)`,
          backgroundSize: '28px 28px'
        }}
      />
    </div>
  );
};
