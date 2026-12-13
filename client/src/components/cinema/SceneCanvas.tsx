import { useEffect, useRef } from 'react';
import type { Scene } from './scenes';

interface Props {
  factory: () => Scene;
  playing: boolean;
  className?: string;
}

/** Runs one procedural scene in a canvas, paused when off-screen or when the tab is hidden. */
export function SceneCanvas({ factory, playing, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const playingRef = useRef(playing);
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const scene = factory();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Atmospheric scenes look great slightly under-sampled; this keeps them cheap on large screens.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (window.innerWidth > 1600 ? 0.6 : 0.8);
    let w = 0;
    let h = 0;
    let raf = 0;
    let t = 0;
    let last = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width * scale));
      h = Math.max(1, Math.round(rect.height * scale));
      canvas.width = w;
      canvas.height = h;
      scene.setup?.(w, h);
      scene.render(ctx, w, h, t);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current && !document.hidden && !reduced) {
        t += dt;
        scene.render(ctx, w, h, t);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [factory]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
