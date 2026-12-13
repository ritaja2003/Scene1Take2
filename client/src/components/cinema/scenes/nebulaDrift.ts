import { drawStars, makeStars, mulberry32, radial, type Scene } from './utils';

/** Drifting through a stellar nursery, a planet rising out of the dark. */
export function nebulaDrift(): Scene {
  const far = makeStars(500, 101);
  const near = makeStars(120, 202);
  const rand = mulberry32(303);
  const palette = [
    [196, 120, 64],
    [160, 70, 58],
    [52, 92, 110],
    [210, 170, 110],
    [90, 60, 90],
  ];
  const clouds = Array.from({ length: 34 }, () => ({
    x: 0.15 + rand() * 0.8,
    y: 0.1 + rand() * 0.6,
    r: 0.12 + rand() * 0.28,
    c: palette[Math.floor(rand() * palette.length)],
    a: 0.05 + rand() * 0.1,
    p: rand() * 6.28,
  }));

  return {
    id: 'nebula-drift',
    title: 'Nebula Drift',
    subtitle: 'Somewhere beyond the edge of the map',
    render(ctx, w, h, t) {
      ctx.fillStyle = '#04050a';
      ctx.fillRect(0, 0, w, h);
      drawStars(ctx, far, w, h, t, -1.2, 0, 0.8);

      ctx.globalCompositeOperation = 'screen';
      for (const c of clouds) {
        const x = (c.x + Math.sin(t * 0.03 + c.p) * 0.03 - t * 0.0015) * w;
        const y = (c.y + Math.cos(t * 0.025 + c.p) * 0.02) * h;
        const [r, g, b] = c.c;
        radial(ctx, x, y, c.r * Math.max(w, h), [
          [0, `rgba(${r},${g},${b},${c.a * 1.6})`],
          [0.45, `rgba(${r},${g},${b},${c.a * 0.6})`],
          [1, 'rgba(0,0,0,0)'],
        ]);
      }
      ctx.globalCompositeOperation = 'source-over';
      drawStars(ctx, near, w, h, t, -6, 0, 1.2);

      // Planetrise, bottom right
      const pr = Math.max(w, h) * 0.55;
      const px = w * 0.86;
      const py = h * 1.32 - Math.min(t * 0.004, 0.05) * h;
      const body = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.4, pr * 0.1, px, py, pr);
      body.addColorStop(0, '#1d1a18');
      body.addColorStop(0.8, '#0a0908');
      body.addColorStop(1, '#050404');
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fillStyle = body;
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      // Atmosphere rim
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(px, py, pr + i * 2.2, Math.PI * 1.05, Math.PI * 1.75);
        ctx.strokeStyle = `rgba(240,190,120,${0.22 * (1 - i / 12)})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      radial(ctx, px - pr * 0.55, py - pr * 0.82, pr * 0.5, [
        [0, 'rgba(255,200,130,0.18)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
