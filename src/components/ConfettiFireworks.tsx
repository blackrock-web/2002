import React, { useEffect, useRef } from "react";

interface ConfettiFireworksProps {
  active: boolean;
}

interface BlastParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  gravity: number;
  fade: number;
  type: "circle" | "heart";
}

export const ConfettiFireworks: React.FC<ConfettiFireworksProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles: BlastParticle[] = [];
    const colors = ["#ff4d8d", "#ff79b0", "#ffd1e6", "#ffffff", "#ffd700"];

    // Spawn regular burst of fireworks
    const spawnExplosion = (targetX: number, targetY: number) => {
      const pCount = 80;
      for (let i = 0; i < pCount; i++) {
        // Random velocities in circular plane
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        particles.push({
          x: targetX,
          y: targetY,
          vx,
          vy,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 4 + 2,
          alpha: 1.0,
          gravity: 0.08,
          fade: Math.random() * 0.015 + 0.01,
          type: Math.random() > 0.4 ? "heart" : "circle",
        });
      }
    };

    // Spawn at initialization
    spawnExplosion(width / 3, height / 3);
    spawnExplosion(width * 0.66, height / 2.5);
    spawnExplosion(width / 2, height / 2);

    // Dynamic timer to keep popping random fireworks
    const fireworksTimer = setInterval(() => {
      const rx = Math.random() * width;
      const ry = Math.random() * (height * 0.6) + height * 0.1;
      spawnExplosion(rx, ry);
    }, 1800);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    // Animation frames runner
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Apply physics
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.alpha -= p.fade;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;

        if (p.type === "heart") {
          // Draw a small heart particle
          ctx.translate(p.x, p.y);
          ctx.beginPath();
          const d = p.size;
          ctx.moveTo(0, -d / 4);
          ctx.bezierCurveTo(-d / 2, -d, -d, -d / 3, 0, d);
          ctx.bezierCurveTo(d, -d / 3, d / 2, -d, 0, -d / 4);
          ctx.fill();
        } else {
          // Draw standard circle glow spark
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      clearInterval(fireworksTimer);
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none w-full h-full"
      style={{ mixBlendMode: "screen" }}
    />
  );
};
