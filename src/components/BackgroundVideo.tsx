import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Classical Socratic Agora Painting Backdrop with Subtle Film Grain */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-15 mix-blend-screen scale-105 pointer-events-none filter blur-[1px]"
        style={{ backgroundImage: `url('/socrates/socrates_painting.jpg')` }}
      />

      {/* Animated Video of Philosophers Gathering & Playing Games */}
      <video
        src="/party_sitting.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen scale-105 transition-opacity duration-1000"
      />

      {/* Warm Golden Vignette & Classical Greek Agora Atmosphere (Matching Intro) */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#07050d]/85 via-[#0d0918]/80 to-[#07050d]/90 backdrop-blur-[0.5px]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(245,158,11,0.14),transparent_65%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_75%,rgba(217,119,6,0.08),transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_85%,rgba(180,83,9,0.08),transparent_60%)]" />
    </div>
  );
};
