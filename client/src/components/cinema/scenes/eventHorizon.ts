import { drawStars, makeStars, mulberry32, radial, type Scene } from './utils';

/** A gravitational giant swallowing light: luminous accretion disk, lensed halo, photon ring. */
export function eventHorizon(): Scene {
  const stars = makeStars(520, 7);
  const rand = mulberry32(42);
  const motes = Array.from({ length: 900 }, () => ({
    a: rand() * Math.PI * 2,
    d: 1.25 + Math.pow(rand(), 1.6) * 2.6, // in hole radii
    s: 0.35 + rand() * 0.9,
    size: 0.4 + rand() * 1.6,
    warm: rand(),
  }));

  return {
    id: 'event-horizon',
    title: 'Event Horizon',
    subtitle: 'Where light bends to the story',
    render(ctx, w, h, t) {
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, w, h);
      radial(ctx, w * 0.5, h * 0.45, Math.max(w, h) * 0.8, [
        [0, 'rgba(40,28,14,0.55)'],
        [0.5, 'rgba(10,10,18,0.4)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      drawStars(ctx, stars, w, h, t, -2.5, 0.6, 0.9);

      const cx = w * 0.5 + Math.sin(t * 0.07) * w * 0.012;
      const cy = h * 0.44 + Math.cos(t * 0.05) * h * 0.01;
      const r = Math.min(w, h) * 0.13;
      const tilt = 0.17 + Math.sin(t * 0.04) * 0.015;

      ctx.globalCompositeOperation = 'lighter';
      // Bloom
      radial(ctx, cx, cy, r * 5.5, [
        [0, 'rgba(255,190,110,0.28)'],
        [0.25, 'rgba(214,140,60,0.14)'],
        [0.6, 'rgba(120,60,20,0.05)'],
        [1, 'rgba(0,0,0,0)'],
      ]);

      // Lensed halo — the far side of the disk bent over and under the hole
      for (let i = 0; i < 26; i++) {
        const rr = r * (1.08 + i * 0.018);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rr, rr * 0.98, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,${200 - i * 3},${130 - i * 3},${0.07 * (1 - i / 26)})`;
        ctx.lineWidth = r * 0.06;
        ctx.stroke();
      }

      const drawDisk = (front: boolean) => {
        const start = front ? 0 : Math.PI;
        const end = front ? Math.PI : Math.PI * 2;
        for (let i = 0; i < 30; i++) {
          const k = i / 30;
          const rx = r * (1.35 + k * 2.4);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, rx * tilt, 0, start, end);
          const heat = 1 - k;
          ctx.strokeStyle = `rgba(255,${Math.round(150 + heat * 90)},${Math.round(70 + heat * 120)},${0.05 + heat * 0.09})`;
          ctx.lineWidth = r * (0.05 + heat * 0.08);
          ctx.stroke();
        }
        // Orbiting clumps of plasma (Doppler-brightened on the approaching side)
        for (const m of motes) {
          const ang = m.a + (t * m.s) / (m.d * m.d) * 0.9;
          const sinA = Math.sin(ang);
          if (front ? sinA < 0 : sinA >= 0) continue;
          const x = cx + Math.cos(ang) * r * m.d;
          const y = cy + sinA * r * m.d * tilt;
          const doppler = 0.55 + 0.45 * Math.cos(ang + 0.4);
          ctx.globalAlpha = (0.25 + doppler * 0.6) * (1.3 - m.d / 4);
          ctx.fillStyle = m.warm > 0.7 ? '#fff3dc' : m.warm > 0.3 ? '#ffc879' : '#e48a3c';
          ctx.fillRect(x, y, m.size * (w / 1400 + 0.5), m.size * 0.6 * (w / 1400 + 0.5));
        }
        ctx.globalAlpha = 1;
      };

      drawDisk(false);
      ctx.globalCompositeOperation = 'source-over';

      // The shadow
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#000';
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      // Photon ring
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.015, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,236,200,0.85)';
      ctx.lineWidth = Math.max(1, r * 0.018);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.04, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,190,110,0.25)';
      ctx.lineWidth = r * 0.05;
      ctx.stroke();

      drawDisk(true);
      // Hot inner edge in front
      radial(ctx, cx, cy + r * 0.05, r * 1.6, [
        [0.55, 'rgba(0,0,0,0)'],
        [0.7, 'rgba(255,210,150,0.10)'],
        [1, 'rgba(0,0,0,0)'],
      ]);
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
