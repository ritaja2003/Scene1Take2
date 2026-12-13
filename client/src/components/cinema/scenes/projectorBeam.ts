import { mulberry32, radial, type Scene } from './utils';

/** An empty picture house — the projector throws light through the dust toward the screen. */
export function projectorBeam(): Scene {
  const rand = mulberry32(808);
  const dust = Array.from({ length: 700 }, () => ({ x: rand(), y: rand(), z: rand(), s: 0.2 + rand(), p: rand() * 6.28 }));

  return {
    id: 'projector',
    title: 'The Picture House',
    subtitle: 'Every frame begins with a beam of light',
    render(ctx, w, h, t) {
      ctx.fillStyle = '#070607';
      ctx.fillRect(0, 0, w, h);

      // Screen glow on the left wall, flickering as frames change
      const flicker = 0.75 + 0.15 * Math.sin(t * 9.1) * Math.sin(t * 3.7) + 0.1 * Math.sin(t * 0.7);
      const scrX = w * 0.04;
      const scrY = h * 0.38;
      ctx.globalCompositeOperation = 'lighter';
      radial(ctx, scrX, scrY, Math.max(w, h) * 0.55, [
        [0, `rgba(190,200,230,${0.34 * flicker})`],
        [0.4, `rgba(120,110,120,${0.08 * flicker})`],
        [1, 'rgba(0,0,0,0)'],
      ]);

      // Projector booth source, upper right
      const ox = w * 0.9;
      const oy = h * 0.16;
      const spread = h * 0.32;
      const beam = ctx.createLinearGradient(ox, oy, scrX, scrY);
      beam.addColorStop(0, `rgba(255,240,210,${0.7 * flicker})`);
      beam.addColorStop(0.3, `rgba(235,210,170,${0.24 * flicker})`);
      beam.addColorStop(1, `rgba(200,190,180,${0.09 * flicker})`);
      ctx.beginPath();
      ctx.moveTo(ox, oy - 3);
      ctx.lineTo(scrX, scrY - spread);
      ctx.lineTo(scrX, scrY + spread);
      ctx.lineTo(ox, oy + 3);
      ctx.closePath();
      ctx.fillStyle = beam;
      ctx.fill();
      // Inner core
      ctx.beginPath();
      ctx.moveTo(ox, oy - 1);
      ctx.lineTo(scrX, scrY - spread * 0.4);
      ctx.lineTo(scrX, scrY + spread * 0.4);
      ctx.lineTo(ox, oy + 1);
      ctx.closePath();
      ctx.fillStyle = `rgba(255,236,200,${0.09 * flicker})`;
      ctx.fill();
      radial(ctx, ox, oy, h * 0.08, [
        [0, 'rgba(255,250,235,0.95)'],
        [0.2, 'rgba(255,220,170,0.4)'],
        [1, 'rgba(0,0,0,0)'],
      ]);

      // Dust drifting through the beam
      for (const d of dust) {
        const x = ((d.x + Math.sin(t * 0.1 * d.s + d.p) * 0.01 + t * 0.002 * d.s) % 1) * w;
        const y = ((d.y + t * 0.004 * (d.s - 0.6)) % 1 + 1) % 1 * h;
        const k = (ox - x) / (ox - scrX);
        if (k < 0 || k > 1) continue;
        const cy = oy + (scrY - oy) * k;
        const half = 3 + spread * k;
        const inside = 1 - Math.abs(y - cy) / half;
        if (inside <= 0) continue;
        ctx.globalAlpha = inside * (0.3 + d.z * 0.7) * flicker * (0.4 + 0.6 * Math.sin(t * d.s + d.p) ** 2);
        ctx.fillStyle = '#fff1d6';
        const size = (0.5 + d.z * 1.6) * (w / 1600 + 0.5);
        ctx.fillRect(x, y, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // Rows of seats in silhouette
      for (let row = 0; row < 6; row++) {
        const y = h * (0.68 + row * 0.06);
        const seatW = w * (0.045 + row * 0.006);
        const seatH = h * (0.05 + row * 0.01);
        ctx.fillStyle = `rgb(${8 - row},${7 - row},${8 - row})`;
        ctx.fillRect(0, y + seatH * 0.55, w, h);
        for (let x = (row % 2) * seatW * -0.5; x < w + seatW; x += seatW * 1.08) {
          const curve = Math.sin((x / w) * Math.PI) * h * 0.015;
          ctx.beginPath();
          ctx.roundRect(x, y - curve, seatW, seatH, [seatW * 0.35, seatW * 0.35, 4, 4]);
          ctx.fill();
        }
        // Rim light on seat tops from the screen
        ctx.fillStyle = `rgba(190,190,210,${0.12 * flicker * (1 - row / 6)})`;
        ctx.fillRect(0, y - h * 0.004, w * 0.6, 1.5);
      }
    },
  };
}
