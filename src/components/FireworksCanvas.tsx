"use client";

import { useEffect, useRef } from "react";

interface FireworksCanvasProps {
  colors: string[];
  intensity?: "calm" | "celebration" | "finale";
  interactive?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

interface Rocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

export default function FireworksCanvas({
  colors,
  intensity = "calm",
  interactive = true,
}: FireworksCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const palette = colors.length > 0 ? colors : ["#f59e0b", "#fde047", "#ffffff"];

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId = 0;

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const spawnBurst = (x: number, y: number, color: string) => {
      const count = intensity === "finale" ? 72 : intensity === "celebration" ? 54 : 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = Math.random() * 4.2 + 1.1;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: Math.random() * 0.015 + 0.008,
          color: Math.random() > 0.25 ? color : "#ffffff",
          size: Math.random() * 2.2 + 0.8,
        });
      }
    };

    const launchRocket = (x?: number, targetY?: number) => {
      const color = palette[Math.floor(Math.random() * palette.length)];
      rockets.push({
        x: x ?? Math.random() * width * 0.8 + width * 0.1,
        y: height + 10,
        targetY: targetY ?? Math.random() * height * 0.42 + height * 0.1,
        vy: -(Math.random() * 3.5 + 6.5),
        color,
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      const color = palette[Math.floor(Math.random() * palette.length)];
      spawnBurst(e.clientX, e.clientY, color);
    };

    window.addEventListener("resize", handleResize);
    if (interactive) {
      window.addEventListener("pointerdown", handlePointerDown);
    }

    const intervalMs =
      intensity === "finale" ? 380 : intensity === "celebration" ? 850 : 2100;
    let lastLaunch = 0;

    // Initial subtle welcome burst
    setTimeout(() => launchRocket(width * 0.5, height * 0.26), 250);

    const loop = (time: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = "lighter";

      if (time - lastLaunch > intervalMs && particles.length < 450) {
        launchRocket();
        lastLaunch = time;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.vy += 0.04;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = r.color;
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= 0) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045; // gravity
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      if (interactive) {
        window.removeEventListener("pointerdown", handlePointerDown);
      }
    };
  }, [colors, intensity, interactive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
