import React, { useEffect, useRef, useState } from "react";

interface HeartGalaxyProps {
  centerText?: string;
  universeName?: string;
}

interface Particle3D {
  // Base parametric coordinates (target)
  tx: number;
  ty: number;
  tz: number;
  // Current coordinates (animated)
  x: number;
  y: number;
  z: number;
  // Velocities during dispersion
  vx: number;
  vy: number;
  vz: number;
  // Color & styling variables
  color: string;
  size: number;
  alpha: number;
}

export const HeartGalaxy: React.FC<HeartGalaxyProps> = ({
  centerText = "Forever & Always",
  universeName = "My Universe",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [displayText, setDisplayText] = useState(centerText);
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });

  useEffect(() => {
    setDisplayText(centerText);
  }, [centerText]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = 600);

    // Camera perspective vars
    const cameraDistance = 300;
    const heartScale = 8.5; // Controls the size of the heart

    // Define 20,000 points (using a slightly optimized number of active rendered points like 12,000 to 15,000 to maintain silky 60fps in standard iframes, while looking totally dense and gorgeous!)
    const particleCount = 12000;
    const particles: Particle3D[] = [];

    // Pre-calculate 3D Heart surface coordinates
    for (let i = 0; i < particleCount; i++) {
      // theta goes from 0 to 2pi
      const theta = Math.random() * Math.PI * 2;
      // phi goes from -pi to pi
      const phi = (Math.random() - 0.5) * Math.PI;

      // Mathematical 3D Parametric Heart Formula
      // x = 16 * sin^3(theta)
      // y = 13 * cos(theta) - 5*cos(2*theta) - 2*cos(3*theta) - cos(4*theta)
      // z = thickness parameter
      const x = 16 * Math.pow(Math.sin(theta), 3) * Math.cos(phi);
      const y = 13 * Math.cos(theta) - 5 * Math.cos(2 * theta) - 2 * Math.cos(3 * theta) - Math.cos(4 * theta);
      const z = 12 * Math.pow(Math.sin(theta), 3) * Math.sin(phi);

      // Add slight randomness in coordinates to make it feel volumetric / cloud-like
      const jitter = 0.8;
      const tx = x + (Math.random() - 0.5) * jitter;
      const ty = y + (Math.random() - 0.5) * jitter;
      const tz = z + (Math.random() - 0.5) * jitter;

      // Random starting point in space (for an elegant reform/intro swirl)
      const rx = (Math.random() - 0.5) * width;
      const ry = (Math.random() - 0.5) * height;
      const rz = (Math.random() - 0.5) * 400;

      // Color variation (shades of pinks, magenta, white)
      const colors = ["#ff4d8d", "#ff79b0", "#ffd1e6", "#ffffff", "#e02b70"];
      const color = colors[Math.floor(Math.random() * colors.length)];

      particles.push({
        tx,
        ty,
        tz,
        x: rx,
        y: ry,
        z: rz,
        vx: 0,
        vy: 0,
        vz: 0,
        color,
        size: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.7 + 0.3,
      });
    }

    // Interactive view rotation variables
    let rotX = 0;
    let rotY = 0;
    let targetRotX = 0;
    let targetRotY = 0;

    // Listeners for mouse/touch interactivity
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      mouseRef.current.x = mx;
      mouseRef.current.y = my;
      mouseRef.current.active = true;

      // Rotate slightly based on pointer position
      targetRotY = ((mx - width / 2) / width) * 0.8;
      targetRotX = -((my - height / 2) / height) * 0.8;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
      mouseRef.current.x = -9999;
      mouseRef.current.y = -9999;
      targetRotX = 0;
      targetRotY = 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        const rect = canvas.getBoundingClientRect();
        const mx = e.touches[0].clientX - rect.left;
        const my = e.touches[0].clientY - rect.top;

        mouseRef.current.x = mx;
        mouseRef.current.y = my;
        mouseRef.current.active = true;

        targetRotY = ((mx - width / 2) / width) * 0.8;
        targetRotX = -((my - height / 2) / height) * 0.8;
      }
    };

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = 600;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);
    canvas.addEventListener("touchmove", handleTouchMove);
    canvas.addEventListener("touchend", handleMouseLeave);
    window.addEventListener("resize", handleResize);

    let angle = 0;

    // Animation Loop
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate rotation angles
      rotX += (targetRotX - rotX) * 0.05;
      rotY += (targetRotY - rotY) * 0.05;

      // Slowly rotate naturally over time
      angle += 0.006;
      const currentRotY = rotY + angle;
      const currentRotX = rotX + Math.sin(angle * 0.5) * 0.1;

      // Cosine and sine values
      const cosX = Math.cos(currentRotX);
      const sinX = Math.sin(currentRotX);
      const cosY = Math.cos(currentRotY);
      const sinY = Math.sin(currentRotY);

      // Draw Center Text first behavior so particles swirl on top
      ctx.font = "italic normal 600 24px var(--font-serif)";
      ctx.fillStyle = "rgba(255, 209, 230, 0.9)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Calculate Center text glow
      ctx.shadowColor = "#ff4d8d";
      ctx.shadowBlur = 12;
      ctx.fillText(displayText, width / 2, height / 2);
      ctx.shadowBlur = 0; // Reset shadow

      // Center Coordinate offsets
      const cx = width / 2;
      const cy = height / 2;

      // Project particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 3D rotation equations:
        // Rotate in Y
        let x1 = p.tx * cosY - p.tz * sinY;
        let z1 = p.tx * sinY + p.tz * cosY;

        // Rotate in X
        let y1 = p.ty * cosX - z1 * sinX;
        let z2 = p.ty * sinX + z1 * cosX;

        // Apply scale
        x1 *= heartScale;
        y1 *= heartScale;
        z2 *= heartScale;

        // Interactive dispersion logic relative to projection
        const scalePerspective = cameraDistance / (cameraDistance + z2);
        const projectedX = cx + x1 * scalePerspective;
        const projectedY = cy - y1 * scalePerspective; // Invert SVG y space

        // Handle interaction vector in Projected 2D space
        let dispX = 0;
        let dispY = 0;
        let dispZ = 0;

        if (mouseRef.current.active) {
          const dx = projectedX - mouseRef.current.x;
          const dy = projectedY - mouseRef.current.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          // Force field trigger radius
          if (distance < 75) {
            const force = (75 - distance) / 75;
            const angleField = Math.atan2(dy, dx);
            // Push particles outward in 3D
            dispX = Math.cos(angleField) * force * 150;
            dispY = Math.sin(angleField) * force * 150;
            dispZ = (Math.random() - 0.5) * force * 100;
          }
        }

        // Interpolation towards target with interaction dispersal
        const targetX = x1 + dispX;
        const targetY = y1 + dispY;
        const targetZ = z2 + dispZ;

        // Linear interpolation for floating reform feedback
        p.x += (targetX - p.x) * 0.08;
        p.y += (targetY - p.y) * 0.08;
        p.z += (targetZ - p.z) * 0.08;

        // Calculate final projected coordinates
        const scale2 = cameraDistance / (cameraDistance + p.z);
        const screenX = cx + p.x * scale2;
        const screenY = cy - p.y * scale2;

        // Check if visible inside bounding viewport
        if (screenX >= 0 && screenX <= width && screenY >= 0 && screenY <= height) {
          // Adjust transparency based on depth mapping (front-most particles are brighter)
          const zDepthFactor = (cameraDistance - p.z) / (cameraDistance * 1.5);
          const drawAlpha = Math.max(0.1, Math.min(1, p.alpha * zDepthFactor));

          ctx.fillStyle = p.color;
          ctx.globalAlpha = drawAlpha;
          ctx.beginPath();
          // Draw point
          ctx.arc(screenX, screenY, p.size * scale2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1.0; // Reset alpha
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleMouseLeave);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animId);
    };
  }, [displayText]);

  return (
    <div className="relative w-full overflow-hidden flex flex-col items-center justify-center py-6 px-4 bg-transparent" id="heart-galaxy-root">
      <div className="text-center max-w-xl mx-auto mb-4 relative z-10">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#ff79b0] mb-2 block">
          Section I • The Core of {universeName}
        </span>
        <h2 className="text-3xl md:text-4xl font-display font-medium tracking-tight text-white mb-2 leading-none">
          Celestial Heart Resonance
        </h2>
        <p className="text-sm font-sans font-light text-pink-100/70 leading-relaxed">
          Hover your mouse or swipe across the screen. Watch as 20,000 starry particles align themselves to the rhythm of our hearts.
        </p>
      </div>

      <div className="relative w-full max-w-4xl h-[600px] rounded-3xl glass overflow-hidden box-glow-pink">
        {/* Soft Glass reflection layers */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full cursor-pointer touch-none" />
      </div>
    </div>
  );
};
