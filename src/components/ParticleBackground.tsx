import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  alpha: number;
  pulseSpeed: number;
  color: string;
}

const PARTICLE_COLORS = [
  'rgba(99, 102, 241, ', // Indigo
  'rgba(6, 182, 212, ',  // Cyan
  'rgba(168, 85, 247, ', // Purple/Violet
  'rgba(56, 189, 248, ', // Sky blue
];

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let mouseX = -1000;
    let mouseY = -1000;
    let isVisible = true;

    // Determine particle count based on screen width for optimal performance
    const getParticleCount = () => {
      const w = window.innerWidth;
      if (w < 640) return 35; // Mobile
      if (w < 1024) return 60; // Tablet
      return 85; // Desktop
    };

    let particles: Particle[] = [];

    const initParticles = () => {
      const count = getParticleCount();
      particles = [];
      for (let i = 0; i < count; i++) {
        const colorPrefix = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
        const baseAlpha = 0.15 + Math.random() * 0.35;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          radius: 0.8 + Math.random() * 1.6,
          baseAlpha,
          alpha: baseAlpha,
          pulseSpeed: 0.008 + Math.random() * 0.015,
          color: colorPrefix,
        });
      }
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
    };

    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    initParticles();

    let step = 0;
    const maxLineDist = 115;
    const mouseRadius = 140;

    const render = () => {
      if (!isVisible) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);
      step += 1;

      // Update & Draw Particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Move
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around boundaries smoothly
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;

        if (p.y < -10) p.y = height + 10;
        else if (p.y > height + 10) p.y = -10;

        // Subtle pulsing brightness
        p.alpha = p.baseAlpha + Math.sin(step * p.pulseSpeed + i) * 0.12;
        if (p.alpha < 0.05) p.alpha = 0.05;

        // Mouse interaction: subtle push / interactive glow
        const dxMouse = mouseX - p.x;
        const dyMouse = mouseY - p.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        let extraAlpha = 0;

        if (distMouse < mouseRadius) {
          const force = (1 - distMouse / mouseRadius);
          extraAlpha = force * 0.35;
          // Very gentle repulsion
          p.x -= (dxMouse / distMouse) * force * 0.6;
          p.y -= (dyMouse / distMouse) * force * 0.6;
        }

        // Draw particle dot with soft glow
        const finalAlpha = Math.min(0.85, p.alpha + extraAlpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (1 + extraAlpha * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${finalAlpha})`;
        ctx.shadowBlur = extraAlpha > 0 ? 8 : 4;
        ctx.shadowColor = `${p.color}0.6)`;
        ctx.fill();

        // Connect nearby particles with subtle constellation lines
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxLineDist) {
            const lineAlpha = (1 - dist / maxLineDist) * 0.12;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(129, 140, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.75;
            ctx.shadowBlur = 0;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-[1] opacity-75 transition-opacity duration-1000"
    />
  );
}
