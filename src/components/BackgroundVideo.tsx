import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Animated Video of People Sitting & Playing Games */}
      <video
        src="/party_sitting.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-screen scale-105 transition-opacity duration-1000"
      />

      {/* Atmospheric Vignette & Fluid Mesh Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0716]/80 via-[#07040D]/75 to-[#0B0716]/90 backdrop-blur-[1px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(138,43,226,0.12),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(0,245,212,0.08),transparent_60%)]" />
    </div>
  );
};

