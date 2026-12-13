import { fbm1D, makeNoise1D, mulberry32, radial, type Scene } from './utils';

/** Endless farmland at golden hour, a wall of dust rolling in from the horizon. */
export function dustHorizon(): Scene {
  const noise = makeNoise1D(11);
  const noise2 = makeNoise1D(23);
  const rand = mulberry32(5);
  const motes = Array.from({ length: 260 }, () => ({ x: rand(), y: rand(), s: 0.2 + rand(), z: rand() }));
  const clouds = Array.from({ length: 40 }, () => ({ x: rand(), y: rand(), r: 0.06 + rand() * 0.12, s: rand() }));

  return {
    id: 'dust-horizon',
    title: 'Dust Horizon',
    subtitle: 'The last harvest before the storm',
    render(ctx, w, h, t) {
      const horizon = h * 0.64;
      const sky = ctx.createLinearGradient(0, 0, 0, horizon);
      sky.addColorStop(0, '#12141a');
      sky.addColorStop(0.45, '#3a3128');
      sky.addColorStop(0.8, '#a2703d');
      sky.addColorStop(1, '#e7b06a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizon + 2);

      // Sun
      const sx = w * 0.72;
      const sy = horizon - h * 0.05 + Math.sin(t * 0.08) * 2;
      ctx.globalCompositeOperation = 'lighter';
      radial(ctx, sx, sy, Math.max(w, h) * 0.6, [
        [0, 'rgba(255,214,150,0.55)'],
        [0.12, 'rgba(255,170,90,0.25)'],
        [0.4, 'rgba(160,90,40,0.10)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      ctx.globalCompositeOperation = 'source-over';
      radial(ctx, sx, sy, h * 0.05, [
        [0, 'rgba(255,244,214,1)'],
        [0.45, 'rgba(255,214,140,0.95)'],
        [0.75, 'rgba(240,160,80,0.45)'],
        [1, 'rgba(220,130,60,0)'],
      ]);

      // Rolling dust wall on the left horizon
      for (const c of clouds) {
        const cx = ((c.x * 0.55 + t * 0.004 * (0.5 + c.s)) % 0.65) * w;
        const cy = horizon - c.y * h * 0.32;
        const r = c.r * w * (1 - c.y * 0.3);
        radial(ctx, cx, cy, r, [
          [0, `rgba(92,66,44,${0.38 - c.y * 0.2})`],
          [1, 'rgba(92,66,44,0)'],
        ]);
      }

      // Distant ridges (three parallax layers)
      const layers: [number, string, number, number][] = [
        [0.012, '#5f4632', 0.035, 0.6],
        [0.02, '#3a2b20', 0.025, 1.2],
        [0.03, '#21190f', 0.015, 2.2],
      ];
      layers.forEach(([amp, color, freq, speed], i) => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 6) {
          const n = fbm1D(i % 2 ? noise2 : noise, x * freq * 0.1 + t * speed * 0.02 + i * 40, 4);
          ctx.lineTo(x, horizon - amp * h * 2.2 * n + i * h * 0.012);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      });

      // Field rows converging to the vanishing point
      const fieldTop = horizon + h * 0.02;
      const field = ctx.createLinearGradient(0, fieldTop, 0, h);
      field.addColorStop(0, '#2a1f13');
      field.addColorStop(1, '#0c0906');
      ctx.fillStyle = field;
      ctx.fillRect(0, fieldTop, w, h - fieldTop);
      const vpX = w * 0.5 + Math.sin(t * 0.05) * w * 0.02;
      ctx.lineWidth = 1;
      for (let i = -40; i <= 40; i++) {
        const bx = vpX + i * w * 0.045;
        ctx.beginPath();
        ctx.moveTo(vpX + i * 2, fieldTop);
        ctx.lineTo(bx, h);
        const lit = 1 - Math.min(1, Math.abs(bx - sx) / w);
        ctx.strokeStyle = `rgba(${150 + lit * 80},${100 + lit * 60},${50 + lit * 30},${0.08 + lit * 0.14})`;
        ctx.stroke();
      }
      // Sunlit sheen across the field
      ctx.globalCompositeOperation = 'lighter';
      const sheen = ctx.createLinearGradient(0, fieldTop, 0, fieldTop + h * 0.12);
      sheen.addColorStop(0, 'rgba(230,160,80,0.22)');
      sheen.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, fieldTop, w, h * 0.12);

      // Dust motes catching the light
      for (const m of motes) {
        const x = ((m.x + t * 0.01 * m.s) % 1) * w;
        const y = (m.y * 0.9 + Math.sin(t * 0.6 * m.s + m.x * 20) * 0.01) * h;
        const near = 1 - Math.min(1, Math.hypot(x - sx, y - sy) / (w * 0.6));
        ctx.globalAlpha = 0.15 + near * 0.6 * m.z;
        ctx.fillStyle = '#ffd9a0';
        const size = (0.6 + m.z * 1.8) * (w / 1600 + 0.5);
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
