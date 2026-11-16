import React from 'react';

export const BackgroundVideo: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* Deep Obsidian / Netherite Minecraft Night Canvas */}
      <div className="absolute inset-0 bg-[#120f18]" />

      {/* Minecraft 16px Voxel Pixel Grid Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 255, 255, 0.15) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 255, 255, 0.15) 1px, transparent 1px)
          `,
          backgroundSize: '16px 16px'
        }}
      />

      {/* Looping Party Video (Subtle 20% in background) */}
      <video
        src="/party_sitting.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen scale-105"
      />

      {/* Minecraft Biome Colored Glowing Ambient Lights (Diamond, Emerald, Gold & Redstone) */}
      <div className="absolute top-[8%] left-[10%] w-[450px] h-[450px] rounded-full bg-[#16a34a]/15 blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-[8%] w-[480px] h-[480px] rounded-full bg-[#0284c7]/15 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[20%] w-[420px] h-[420px] rounded-full bg-[#d97706]/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[25%] w-[400px] h-[400px] rounded-full bg-[#dc2626]/12 blur-[110px] pointer-events-none" />

      {/* Ambient Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#14101d]/75 via-[#0e0a16]/70 to-[#120e1a]/85" />
    </div>
  );
};
