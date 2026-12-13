import { fbm1D, makeNoise1D, mulberry32, radial, type Scene } from './utils';

/** A shallow ocean planet. On the horizon, a mountain that turns out to be a wave. */
export function tidalWorld(): Scene {
  const noise = makeNoise1D(77);
  const rand = mulberry32(9);
  const glints = Array.from({ length: 320 }, () => ({ x: rand(), y: rand(), p: rand() * 6.28, s: 0.5 + rand() * 2 }));
  const mist = Array.from({ length: 34 }, () => ({ x: rand(), r: 0.05 + rand() * 0.1, s: rand() }));

  return {
    id: 'tidal-world',
    title: 'Tidal World',
    subtitle: 'Every hour here is a year somewhere else',
    render(ctx, w, h, t) {
      const horizon = h * 0.6;
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#0d1418');
      sky.addColorStop(0.6, '#3d4c50');
      sky.addColorStop(1, '#8c9a96');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizon + 1);

      // Diffuse sun behind the overcast
      ctx.globalCompositeOperation = 'lighter';
      radial(ctx, w * 0.3, h * 0.22, Math.max(w, h) * 0.5, [
        [0, 'rgba(220,225,210,0.28)'],
        [0.3, 'rgba(160,175,170,0.12)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      ctx.globalCompositeOperation = 'source-over';

      // The wave — slowly rising wall across the horizon
      const rise = 0.5 + 0.5 * Math.sin(t * 0.18 - 1.2);
      const waveH = h * (0.12 + rise * 0.2);
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      for (let x = 0; x <= w; x += 5) {
        const n = fbm1D(noise, x * 0.004 + t * 0.03, 4);
        const crest = Math.pow(Math.sin((x / w) * Math.PI * 0.9 + 0.25), 1.4);
        ctx.lineTo(x, horizon - waveH * (0.35 + 0.65 * crest) * (0.8 + n * 0.4));
      }
      ctx.lineTo(w, horizon);
      ctx.closePath();
      const wave = ctx.createLinearGradient(0, horizon - waveH, 0, horizon);
      wave.addColorStop(0, '#5f706f');
      wave.addColorStop(0.25, '#2c3a3c');
      wave.addColorStop(1, '#141c1e');
      ctx.fillStyle = wave;
      ctx.fill();

      // Spray & mist along the crest
      for (const m of mist) {
        const x = ((m.x + t * 0.006 * (m.s + 0.3)) % 1.1) * w;
        const crest = Math.pow(Math.sin((x / w) * Math.PI * 0.9 + 0.25), 1.4);
        const y = horizon - waveH * (0.35 + 0.65 * crest) - h * 0.01;
        radial(ctx, x, y, m.r * w, [
          [0, `rgba(200,210,205,${0.18 * (0.4 + rise)})`],
          [1, 'rgba(200,210,205,0)'],
        ]);
      }

      // Water plane
      const water = ctx.createLinearGradient(0, horizon, 0, h);
      water.addColorStop(0, '#6f7d79');
      water.addColorStop(0.15, '#2f3b3b');
      water.addColorStop(1, '#070b0c');
      ctx.fillStyle = water;
      ctx.fillRect(0, horizon, w, h - horizon);

      // Reflection of the wave, compressed and broken
      ctx.globalAlpha = 0.35;
      for (let y = 0; y < h - horizon; y += 3) {
        const k = y / (h - horizon);
        const off = Math.sin(y * 0.15 + t * 1.5) * 6 * k;
        ctx.fillStyle = `rgba(20,30,32,${0.5 * (1 - k)})`;
        ctx.fillRect(off, horizon + y, w, 1.5);
      }
      ctx.globalAlpha = 1;

      // Glints on the shallows
      ctx.globalCompositeOperation = 'lighter';
      for (const g of glints) {
        const y = horizon + Math.pow(g.y, 1.8) * (h - horizon);
        const k = (y - horizon) / (h - horizon);
        const a = Math.max(0, Math.sin(t * g.s + g.p)) * (1 - k * 0.6);
        ctx.globalAlpha = a * 0.5;
        ctx.fillStyle = '#e6efe9';
        ctx.fillRect(g.x * w, y, 2 + k * 18, 1 + k * 1.5);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
