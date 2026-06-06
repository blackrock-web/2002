import React, { useEffect, useRef } from "react";

interface BackgroundWorldProps {
  surpriseMode: boolean;
}

export const BackgroundWorld: React.FC<BackgroundWorldProps> = ({ surpriseMode }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Particle classes
    class Star {
      x: number;
      y: number;
      size: number;
      alpha: number;
      fadeSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.5;
        this.alpha = Math.random();
        this.fadeSpeed = (Math.random() * 0.01 + 0.005) * (Math.random() > 0.5 ? 1 : -1);
      }

      update() {
        this.alpha += this.fadeSpeed;
        if (this.alpha <= 0 || this.alpha >= 1) {
          this.fadeSpeed = -this.fadeSpeed;
        }
      }

      draw() {
        ctx!.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(1, this.alpha))})`;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    class Firefly {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      alpha: number;
      angle: number;
      angleSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 1;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.alpha = Math.random() * 0.5 + 0.3;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.02 - 0.01;
      }

      update() {
        this.x += this.vx + Math.sin(this.angle) * 0.1;
        this.y += this.vy + Math.cos(this.angle) * 0.1;
        this.angle += this.angleSpeed;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
      }

      draw() {
        // Glowing firefly
        const glowColor = surpriseMode ? "rgba(255, 215, 0, " : "rgba(255, 77, 141, ";
        const grad = ctx!.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.size * 4
        );
        grad.addColorStop(0, `${glowColor}${this.alpha})`);
        grad.addColorStop(1, `${glowColor}0)`);

        ctx!.fillStyle = grad;
        ctx!.beginPath();
        ctx!.arc(this.x, this.y, this.size * 4, 0, Math.PI * 2);
        ctx!.fill();
      }
    }

    class Petal {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      rotation: number;
      rotationSpeed: number;
      color: string;

      constructor() {
        this.x = Math.random() * width;
        this.y = -20 - Math.random() * height;
        this.size = Math.random() * 6 + 4;
        this.speedY = Math.random() * 1 + 0.8;
        this.speedX = Math.random() * 0.6 - 0.3;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = Math.random() * 0.02 - 0.01;
        
        // Madhumalati flower petal colors (white turning pink/red!)
        const colors = [
          "rgba(255, 255, 255, 0.75)", // White
          "rgba(255, 121, 176, 0.7)",  // Soft Pink
          "rgba(255, 77, 141, 0.7)",   // Hot Pink
          "rgba(255, 209, 230, 0.65)"  // Pastel Pink
        ];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.y * 0.01) * 0.2;
        this.rotation += this.rotationSpeed;

        if (surpriseMode) {
          this.y += 0.8; // Faster during surprise mode
          this.x += Math.sin(this.y * 0.03) * 0.5;
        }

        if (this.y > height + 20) {
          this.y = -20;
          this.x = Math.random() * width;
        }
      }

      draw() {
        ctx!.save();
        ctx!.translate(this.x, this.y);
        ctx!.rotate(this.rotation);
        ctx!.fillStyle = surpriseMode ? "rgba(255, 215, 0, 0.7)" : this.color;
        
        // Draw petal shape
        ctx!.beginPath();
        ctx!.ellipse(0, 0, this.size, this.size / 1.8, 0, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.restore();
      }
    }

    class FloatingHeart {
      x: number;
      y: number;
      size: number;
      speedY: number;
      alpha: number;
      scaleSpeed: number;
      phase: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = height + Math.random() * 100;
        this.size = Math.random() * 8 + 4;
        this.speedY = -(Math.random() * 0.8 + 0.4);
        this.alpha = Math.random() * 0.4 + 0.2;
        this.scaleSpeed = Math.random() * 0.01 + 0.005;
        this.phase = Math.random() * Math.PI * 2;
      }

      update() {
        this.y += this.speedY;
        this.x += Math.sin(this.phase + this.y * 0.015) * 0.3;
        
        if (surpriseMode) {
          this.y += -0.8; // Faster float
        }

        if (this.y < -20) {
          this.y = height + 20;
          this.x = Math.random() * width;
        }
      }

      draw() {
        ctx!.save();
        ctx!.translate(this.x, this.y);
        ctx!.globalAlpha = this.alpha;
        ctx!.fillStyle = surpriseMode ? "#ffd700" : "#ff4d8d";
        
        // Heart drawing logic on Canvas
        ctx!.beginPath();
        const d = this.size;
        ctx!.moveTo(0, -d / 4);
        ctx!.bezierCurveTo(-d / 2, -d, -d, -d / 3, 0, d);
        ctx!.bezierCurveTo(d, -d / 3, d / 2, -d, 0, -d / 4);
        ctx!.fill();
        ctx!.restore();
      }
    }

    // Initialize pools
    const stars: Star[] = Array.from({ length: 150 }, () => new Star());
    const fireflies: Firefly[] = Array.from({ length: 40 }, () => new Firefly());
    const petals: Petal[] = Array.from({ length: surpriseMode ? 120 : 60 }, () => new Petal());
    const hearts: FloatingHeart[] = Array.from({ length: surpriseMode ? 80 : 30 }, () => new FloatingHeart());

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const checkSurpriseModeChanges = () => {
      // Scale arrays up if surprise mode is enabled dynamically
      if (surpriseMode) {
        if (petals.length < 120) {
          petals.push(...Array.from({ length: 60 }, () => new Petal()));
        }
        if (hearts.length < 80) {
          hearts.push(...Array.from({ length: 50 }, () => new FloatingHeart()));
        }
      }
    };

    // Main animation loop
    const render = () => {
      checkSurpriseModeChanges();
      
      // Clear with dark, space gradient overlay
      ctx.fillStyle = "#07030f";
      ctx.fillRect(0, 0, width, height);

      // Draw starry galaxy glow
      const radialGlow = ctx.createRadialGradient(
        width / 2,
        height * 0.3,
        0,
        width / 2,
        height * 0.3,
        width * 0.8
      );
      radialGlow.addColorStop(0, surpriseMode ? "rgba(37, 21, 69, 0.55)" : "rgba(18, 7, 31, 0.7)");
      radialGlow.addColorStop(0.5, "rgba(7, 3, 15, 0.95)");
      radialGlow.addColorStop(1, "rgba(3, 1, 7, 1)");
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, width, height);

      // Update and Draw stars
      stars.forEach((star) => {
        star.update();
        star.draw();
      });

      // Update and Draw fireflies
      fireflies.forEach((firefly) => {
        firefly.update();
        firefly.draw();
      });

      // Update and Draw petals
      petals.forEach((petal) => {
        petal.update();
        petal.draw();
      });

      // Update and Draw hearts
      hearts.forEach((heart) => {
        heart.update();
        heart.draw();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [surpriseMode]);

  return (
    <div className="fixed inset-0 -z-50 pointer-events-none" id="background-world-container">
      {/* Underlying WebGL / Canvas simulation */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Moonlight Spotlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-b from-[#ffd1e6]/10 to-transparent rounded-full blur-[100px] pointer-events-none opacity-60 animate-slow-pulse" />

      {/* Floating Ambient Glow Orbs */}
      <div className="absolute top-1/4 -left-40 w-96 h-96 bg-[#ff4d8d]/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-40 w-96 h-96 bg-[#251545]/40 rounded-full blur-[120px] pointer-events-none" />

      {/* Madhumalati Flower Vines Vector Drapes (Left and Right Top Corners) */}
      <svg className="absolute top-0 left-0 w-48 h-48 opacity-25 pointer-events-none select-none text-pink-500/20" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 0 C 30 10, 40 40, 30 60 C 20 80, 50 90, 70 80 C 80 70, 90 40, 100 0" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path d="M10 20 C 20 25, 25 40, 15 50" stroke="currentColor" strokeWidth="0.8" />
        {/* Soft Floral Ornaments */}
        <circle cx="30" cy="60" r="3" fill="#ff79b0" />
        <circle cx="15" cy="50" r="2" fill="#ffd1e6" />
        <circle cx="70" cy="80" r="4" fill="#ff4d8d" />
        <circle cx="45" cy="45" r="2.5" fill="#ffffff" />
      </svg>

      <svg className="absolute top-0 right-0 w-48 h-48 opacity-25 pointer-events-none select-none text-pink-500/20 scale-x-[-1]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0 0 C 30 10, 40 40, 30 60 C 20 80, 50 90, 70 80 C 80 70, 90 40, 100 0" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path d="M10 20 C 20 25, 25 40, 15 50" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="30" cy="60" r="3" fill="#ff79b0" />
        <circle cx="15" cy="50" r="2" fill="#ffd1e6" />
        <circle cx="70" cy="80" r="4" fill="#ff4d8d" />
      </svg>
    </div>
  );
};
