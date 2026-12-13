/** Small deterministic helpers shared by the procedural scenes. */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 1-D smooth value noise in [0,1]. */
export function makeNoise1D(seed: number, size = 256) {
  const rand = mulberry32(seed);
  const values = Array.from({ length: size }, rand);
  return (x: number) => {
    const i = Math.floor(x);
    const f = x - i;
    const a = values[((i % size) + size) % size];
    const b = values[(((i + 1) % size) + size) % size];
    const t = f * f * (3 - 2 * f);
    return a + (b - a) * t;
  };
}

/** Fractal (multi-octave) 1-D noise. */
export function fbm1D(noise: (x: number) => number, x: number, octaves = 4) {
  let amp = 0.5;
  let freq = 1;
  let sum = 0;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(x * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  hue: number;
}

export function makeStars(count: number, seed: number): Star[] {
  const rand = mulberry32(seed);
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    r: Math.pow(rand(), 3) * 1.6 + 0.25,
    phase: rand() * Math.PI * 2,
    speed: 0.4 + rand() * 1.6,
    hue: rand() < 0.15 ? 30 + rand() * 20 : rand() < 0.2 ? 210 : 45,
  }));
}

export function drawStars(ctx: CanvasRenderingContext2D, stars: Star[], w: number, h: number, t: number, driftX = 0, driftY = 0, brightness = 1) {
  for (const s of stars) {
    const x = (((s.x * w + driftX * t * s.r) % w) + w) % w;
    const y = (((s.y * h + driftY * t * s.r) % h) + h) % h;
    const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
    ctx.globalAlpha = Math.min(1, tw * brightness * (0.35 + s.r * 0.45));
    ctx.fillStyle = `hsl(${s.hue} 60% 92%)`;
    const size = s.r * (w / 1600 + 0.6);
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
}

export function radial(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, stops: [number, string][]) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r));
  for (const [o, c] of stops) g.addColorStop(o, c);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export interface Scene {
  id: string;
  title: string;
  subtitle: string;
  /** Called on mount and when the canvas resizes. */
  setup?(w: number, h: number): void;
  /** t = seconds since the scene mounted. */
  render(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void;
}
