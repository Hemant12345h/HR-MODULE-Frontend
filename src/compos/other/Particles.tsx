// src/compos/other/Particles.tsx

"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { ThemeName } from "@/store/theme.store";

interface Props {
  theme: ThemeName;
  className?: string;
}

const CELL = 80;

export default function ParticlesPremium({ theme, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const mouse = { x: 0, y: 0, active: false, lastMove: Date.now() };

  const FPS = 30;
  const FRAME_INTERVAL = 1000 / FPS;

  const palettes = {
    light: { dots: ["0,0,0"], line: "0,0,0", bg: "rgba(255,255,255,0.10)" },
    dark: { dots: ["255,255,255", "0,180,255"], line: "150,150,255", bg: "rgba(0,0,0,0.18)" },
    ocean: { dots: ["0,255,240"], line: "0,200,255", bg: "rgba(0,40,60,0.18)" },
    sunset: { dots: ["255,120,60"], line: "255,160,80", bg: "rgba(60,20,0,0.18)" },
    emerald: { dots: ["0,255,180"], line: "0,255,180", bg: "rgba(0,50,30,0.18)" },
  } as const;

  const palette = palettes[theme] ?? palettes.dark;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d")!;
    const host = canvas.parentElement;

    let frameId = 0;
    let lastFrameTime = 0;

    const getSize = () => {
      const rect = host?.getBoundingClientRect();
      return {
        width: Math.max(1, Math.floor(rect?.width || window.innerWidth)),
        height: Math.max(1, Math.floor(rect?.height || window.innerHeight)),
      };
    };

    let { width, height } = getSize();
    canvas.width = width;
    canvas.height = height;

    const NUM = 100;
    const MAX_DIST = 150;
    const MAX_DIST_SQ = MAX_DIST * MAX_DIST;

    const particles = Array.from({ length: NUM }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1 + 0.8,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      dotIndex: Math.floor(Math.random() * palette.dots.length),
    }));

    const resize = () => {
      const next = getSize();
      width = canvas.width = next.width;
      height = canvas.height = next.height;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
      mouse.lastMove = Date.now();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);

    const ro = host ? new ResizeObserver(resize) : null;
    if (host && ro) ro.observe(host);

    const isIdle = () => Date.now() - mouse.lastMove > 4000;

    const draw = (timestamp: number) => {
      if (document.hidden || isIdle()) {
        frameId = requestAnimationFrame(draw);
        return;
      }

      if (timestamp - lastFrameTime < FRAME_INTERVAL) {
        frameId = requestAnimationFrame(draw);
        return;
      }
      lastFrameTime = timestamp;

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, width, height);

      const grid = new Map<string, number[]>();
      const keyOf = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

      particles.forEach((p, i) => {
        const key = keyOf(p.x, p.y);
        if (!grid.has(key)) grid.set(key, []);
        grid.get(key)!.push(i);
      });

      particles.forEach((p) => {
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const distSq = dxm * dxm + dym * dym;

        if (distSq < 20000) {
          p.x += dxm * 0.01;
          p.y += dym * 0.01;
        }

        p.x += p.dx;
        p.y += p.dy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.fillStyle = `rgb(${palette.dots[p.dotIndex]})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.lineWidth = 0.6;

      particles.forEach((p, i) => {
        const cx = Math.floor(p.x / CELL);
        const cy = Math.floor(p.y / CELL);

        for (let gx = cx - 1; gx <= cx + 1; gx++) {
          for (let gy = cy - 1; gy <= cy + 1; gy++) {
            const key = `${gx},${gy}`;
            const bucket = grid.get(key);
            if (!bucket) continue;

            bucket.forEach((j) => {
              if (j <= i) return;

              const p2 = particles[j];
              const dx = p.x - p2.x;
              const dy = p.y - p2.y;
              const distSq2 = dx * dx + dy * dy;

              if (distSq2 < MAX_DIST_SQ) {
                const a = 1 - distSq2 / MAX_DIST_SQ;
                ctx.strokeStyle = `rgba(${palette.line},${a * 0.5})`;
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            });
          }
        }
      });

      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frameId);
      ctx.clearRect(0, 0, width, height);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      ro?.disconnect();
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("absolute inset-0 h-full w-full pointer-events-none", className)}
    />
  );
}