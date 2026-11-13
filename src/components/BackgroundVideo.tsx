import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Deep Playful Dark Purple / Midnight Canvas */}
      <div className="absolute inset-0 bg-[#090614]" />

      {/* Floating Animated Colorful Glowing Orbs */}
      <div className="absolute top-[10%] left-[15%] w-96 h-96 rounded-full bg-amber-500/15 blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute top-[40%] right-[10%] w-[420px] h-[420px] rounded-full bg-purple-600/20 blur-[120px] animate-pulse pointer-events-none" style={{ animationDuration: '6s' }} />
      <div className="absolute bottom-[10%] left-[25%] w-80 h-80 rounded-full bg-cyan-500/15 blur-[100px] animate-pulse pointer-events-none" style={{ animationDuration: '8s' }} />
      <div className="absolute bottom-[20%] right-[30%] w-72 h-72 rounded-full bg-pink-500/15 blur-[90px] animate-pulse pointer-events-none" style={{ animationDuration: '7s' }} />

      {/* Subtle Playful Floating Geometric Icons in Background */}
      <div className="absolute inset-0 opacity-[0.12] pointer-events-none">
        <span className="absolute top-[12%] left-[8%] text-3xl animate-float" style={{ animationDuration: '7s' }}>🎲</span>
        <span className="absolute top-[25%] right-[15%] text-2xl animate-float" style={{ animationDuration: '9s', animationDelay: '1s' }}>✨</span>
        <span className="absolute top-[55%] left-[12%] text-3xl animate-float" style={{ animationDuration: '8s', animationDelay: '2s' }}>⚡</span>
        <span className="absolute top-[70%] right-[10%] text-3xl animate-float" style={{ animationDuration: '10s', animationDelay: '0.5s' }}>💘</span>
        <span className="absolute top-[85%] left-[22%] text-2xl animate-float" style={{ animationDuration: '6s', animationDelay: '3s' }}>👑</span>
        <span className="absolute top-[35%] right-[35%] text-2xl animate-float" style={{ animationDuration: '11s', animationDelay: '1.5s' }}>🎭</span>
      </div>

      {/* Subtle Grid / Texture for Modern Playful Game Aesthetics */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.4) 1px, transparent 0)`,
          backgroundSize: '36px 36px'
        }}
      />
    </div>
  );
};
