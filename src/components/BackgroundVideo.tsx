import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface Cloud {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  blocks: { dx: number; dy: number; w: number; h: number }[];
}

interface Particle {
  x: number;
  y: number;
  size: number;
  color: string;
  glowColor: string;
  speedY: number;
  speedX: number;
  alpha: number;
  wobbleSpeed: number;
  wobblePhase: number;
}

export const BackgroundVideo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initElements();
    };

    window.addEventListener('resize', handleResize);

    // ==========================================
    // 1. MINECRAFT SQUARE PIXEL STARS
    // ==========================================
    let stars: Star[] = [];
    const initStars = () => {
      stars = [];
      const count = Math.floor((width * height) / 18000); // Responsive star density
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.75), // Upper 75% of sky
          size: Math.random() > 0.8 ? 3 : Math.random() > 0.4 ? 2 : 1.5,
          alpha: 0.3 + Math.random() * 0.7,
          twinkleSpeed: 0.02 + Math.random() * 0.03,
          twinkleOffset: Math.random() * Math.PI * 2
        });
      }
    };

    // ==========================================
    // 2. MINECRAFT BLOCKY CLOUDS (PARALLAX)
    // ==========================================
    let clouds: Cloud[] = [];
    const initClouds = () => {
      clouds = [];
      const cloudCount = Math.max(3, Math.min(6, Math.floor(width / 320)));
      for (let i = 0; i < cloudCount; i++) {
        const baseW = 140 + Math.random() * 180;
        const baseH = 24 + Math.random() * 20;

        // Construct blocky voxel cloud clusters
        const blocks: { dx: number; dy: number; w: number; h: number }[] = [];
        const numSteps = 4 + Math.floor(Math.random() * 4);
        for (let b = 0; b < numSteps; b++) {
          blocks.push({
            dx: (b * (baseW / numSteps)) + (Math.random() * 10 - 5),
            dy: Math.random() * 8,
            w: (baseW / numSteps) + 16,
            h: baseH + (Math.random() * 12 - 6)
          });
        }

        clouds.push({
          x: (i * (width / cloudCount)) + (Math.random() * 100),
          y: 30 + Math.random() * (height * 0.4),
          width: baseW,
          height: baseH,
          speed: 0.15 + Math.random() * 0.25, // Slow majestic drift
          blocks
        });
      }
    };

    // ==========================================
    // 3. MINECRAFT FLOATING XP ORBS & REDSTONE PARTICLES
    // ==========================================
    let particles: Particle[] = [];
    const particleColors = [
      { color: '#55FF55', glow: 'rgba(85, 255, 85, 0.4)' },   // Minecraft XP Green
      { color: '#00E5FF', glow: 'rgba(0, 229, 255, 0.35)' },  // Diamond Cyan
      { color: '#FF3333', glow: 'rgba(255, 51, 51, 0.35)' },   // Redstone Red
      { color: '#FFD700', glow: 'rgba(255, 215, 0, 0.35)' },   // Gold Amber
      { color: '#E056FD', glow: 'rgba(224, 86, 253, 0.3)' }    // Netherite / End Purple
    ];

    const initParticles = () => {
      particles = [];
      const particleCount = Math.max(25, Math.min(50, Math.floor(width / 40)));
      for (let i = 0; i < particleCount; i++) {
        const preset = particleColors[Math.floor(Math.random() * particleColors.length)];
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() > 0.7 ? 4 : Math.random() > 0.4 ? 3 : 2,
          color: preset.color,
          glowColor: preset.glow,
          speedY: 0.3 + Math.random() * 0.6, // Float upwards
          speedX: (Math.random() - 0.5) * 0.3,
          alpha: 0.2 + Math.random() * 0.6,
          wobbleSpeed: 0.02 + Math.random() * 0.03,
          wobblePhase: Math.random() * Math.PI * 2
        });
      }
    };

    const initElements = () => {
      initStars();
      initClouds();
      initParticles();
    };

    initElements();

    let frame = 0;

    // ==========================================
    // RENDER LOOP (60 FPS)
    // ==========================================
    const render = () => {
      frame++;

      // 1. Deep Minecraft Night / Twilight Sky Gradient
      const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
      skyGradient.addColorStop(0, '#0a0712'); // Deep obsidian night
      skyGradient.addColorStop(0.5, '#120d20'); // Netherite purple-gray
      skyGradient.addColorStop(1, '#181128'); // Biome horizon
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, width, height);

      // 2. Minecraft 16px Voxel Pixel Lattice (Crisp, aligned with UI)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.lineWidth = 1;
      const gridSize = 32;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 3. Render Minecraft Square Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset);
        const currentAlpha = Math.max(0.15, Math.min(1, s.alpha + twinkle * 0.3));

        ctx.fillStyle = `rgba(240, 245, 255, ${currentAlpha})`;
        // Strictly square pixel stars (no round circles!)
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), s.size, s.size);
      }

      // 4. Render Minecraft Block Clouds (Drifting smoothly)
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.x += c.speed;
        if (c.x > width + 100) {
          c.x = -c.width - 100;
          c.y = 20 + Math.random() * (height * 0.4);
        }

        ctx.fillStyle = 'rgba(220, 230, 255, 0.055)';
        for (let b = 0; b < c.blocks.length; b++) {
          const blk = c.blocks[b];
          // Blocky stepped cloud rectangles
          ctx.fillRect(
            Math.floor(c.x + blk.dx),
            Math.floor(c.y + blk.dy),
            Math.floor(blk.w),
            Math.floor(blk.h)
          );
        }

        // Top highlight on clouds
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        ctx.fillRect(Math.floor(c.x), Math.floor(c.y), Math.floor(c.width), 4);
      }

      // 5. Render Floating Minecraft XP & Redstone Orbs (Bobbing up)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.y -= p.speedY;
        p.wobblePhase += p.wobbleSpeed;
        const currentX = p.x + Math.sin(p.wobblePhase) * 1.5;

        // Reset when reaching top
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        // Square particle body
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(Math.floor(currentX), Math.floor(p.y), p.size, p.size);

        // Subtle square pixel glow halo
        ctx.fillStyle = p.glowColor;
        ctx.globalAlpha = p.alpha * 0.4;
        ctx.fillRect(Math.floor(currentX - 1), Math.floor(p.y - 1), p.size + 2, p.size + 2);

        ctx.globalAlpha = 1.0;
      }

      // 6. Minecraft Stepped Mountain Horizon at Bottom
      const horizonY = height - 70;
      ctx.fillStyle = 'rgba(14, 9, 24, 0.7)';
      // Layer 1 (Far background stepped mountains)
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 32) {
        const stepHeight = Math.sin(x * 0.005) * 35 + Math.cos(x * 0.01) * 20;
        ctx.lineTo(x, horizonY - stepHeight);
        ctx.lineTo(x + 32, horizonY - stepHeight);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Layer 2 (Near foreground block ridge)
      ctx.fillStyle = 'rgba(10, 6, 18, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += 48) {
        const stepHeight = Math.sin((x + 100) * 0.007) * 25 + Math.cos(x * 0.015) * 15;
        ctx.lineTo(x, height - 35 - stepHeight);
        ctx.lineTo(x + 48, height - 35 - stepHeight);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full pointer-events-none z-0 overflow-hidden select-none">
      {/* 60fps Minecraft Canvas (Pixel Stars, Block Clouds, XP Orbs, Horizon) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block"
      />
      {/* Soft Vignette Overlay to enhance contrast for front cards */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0e0a17]/60 via-transparent to-[#0a0712]/40 pointer-events-none" />
    </div>
  );
};
