import type { SimKind } from '../../data/physicsTypes';
import { drawArrow, drawTelemetryBox, type SimParams } from './simHelpers';

export function renderPartBSim(
  kind: SimKind,
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  p: SimParams
): boolean {
  if (kind === 'torque-wrench') {
    const F = p.p1;
    const r = p.p2;
    const deg = p.p3;
    const tau = r * F * Math.sin((deg * Math.PI) / 180);

    const px = 110;
    const py = H / 2 + 12;
    const armPx = 40 + r * 36;
    const sway = Math.sin(t * 2) * 0.12;

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(sway);
    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillRect(0, -8, armPx, 16);
    ctx.strokeRect(0, -8, armPx, 16);
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();

    const rad = (deg * Math.PI) / 180;
    drawArrow(ctx, armPx, 0, -F * 1.4 * Math.cos(rad), -F * 1.4 * Math.sin(rad), '#B8332A', `F=${F}N`);
    ctx.restore();

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'TORQUE WRENCH', [
      `F=${F} N, r=${r} m, θ=${deg}°`,
      `τ = rF sinθ`,
      `τ = ${tau.toFixed(1)} N·m`,
    ]);
    return true;
  }

  if (kind === 'moi-shapes') {
    const M = p.p1;
    const R = p.p2;
    const d = p.p3;
    const Icm = M * R * R;
    const I = Icm + M * d * d;

    const cx = 155;
    const cy = H / 2 + 10;
    const radPx = 24 + R * 12;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2.2);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, radPx, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(radPx, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'MOMENT OF INERTIA', [
      `M = ${M} kg, r = ${R} m`,
      `I_base = ${Icm.toFixed(1)} kg·m²`,
      d > 0 ? `Shift d = ${d} m` : 'Central Axis',
      `I_total = ${I.toFixed(1)} kg·m²`,
    ]);
    return true;
  }

  if (kind === 'biker-lean') {
    const v = p.p1;
    const r = p.p2;
    const g = p.p3 || 10;
    const rad = Math.atan((v * v) / (r * g));
    const deg = (rad * 180) / Math.PI;

    const cx = 175;
    const cy = H - 40;
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, cy);
    ctx.lineTo(W - 220, cy);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-rad);
    ctx.strokeStyle = '#B8332A';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -105);
    ctx.stroke();
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(0, -112, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawTelemetryBox(ctx, W - 200, 16, 185, 120, 'BIKER LEAN', [
      `v = ${v} m/s, r = ${r} m`,
      `tanθ = v²/(rg)`,
      `θ = ${deg.toFixed(1)}°`,
    ]);
    return true;
  }

  if (kind === 'belt-pulley') {
    const r1 = p.p1;
    const w1 = p.p2;
    const r2 = p.p3;
    const w2 = (r1 * w1) / Math.max(1, r2);

    const x1 = 95;
    const x2 = 250;
    const cy = H / 2 + 10;
    const px1 = 22 + r1 * 2.6;
    const px2 = 22 + r2 * 2.6;

    // Belt lines
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, cy - px1);
    ctx.lineTo(x2, cy - px2);
    ctx.moveTo(x1, cy + px1);
    ctx.lineTo(x2, cy + px2);
    ctx.stroke();

    const drawPulley = (cx: number, rPx: number, ang: number, col: string) => {
      ctx.fillStyle = '#EDE6D6';
      ctx.beginPath();
      ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawArrow(ctx, cx, cy, (rPx - 5) * Math.cos(ang), (rPx - 5) * Math.sin(ang), col);
    };

    const a1 = t * (w1 / 25);
    const a2 = t * (w2 / 25);
    drawPulley(x1, px1, a1, '#B8332A');
    drawPulley(x2, px2, a2, '#2E6F40');

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'BELT–PULLEY R2R', [
      `r₁=${r1}cm, ω₁=${w1} rad/s`,
      `r₂=${r2}cm`,
      `ω₂ = ${w2.toFixed(1)} rad/s`,
      `v_belt = ${(r1 * w1).toFixed(0)} cm/s`,
    ]);
    return true;
  }

  if (kind === 'tensile-bar') {
    const F = p.p1;
    const A = p.p2;
    const L = p.p3;
    const dL = p.p4;
    const sigma = F / A;
    const eps = dL / L;
    const Y = sigma / eps;

    const stretchPx = Math.min(48, dL * 4500);
    const yMid = H / 2 + 12;

    ctx.fillStyle = '#141414';
    ctx.fillRect(34, yMid - 34, 10, 68);
    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillRect(44, yMid - 14, 195 + stretchPx, 28);
    ctx.strokeRect(44, yMid - 14, 195 + stretchPx, 28);
    drawArrow(ctx, 44 + 195 + stretchPx, yMid, 40, 0, '#B8332A', `F=${F}N`);

    drawTelemetryBox(ctx, W - 205, 16, 190, 130, 'TENSILE TESTER', [
      `σ = ${sigma.toFixed(0)} Pa`,
      `ε = ${eps.toFixed(4)}`,
      `Y = ${Y.toExponential(2)} Pa`,
      `ΔL = ${(dL * 1000).toFixed(1)} mm`,
    ]);
    return true;
  }

  if (kind === 'density-calc') {
    const m = p.p1;
    const V = p.p2;
    const rho = m / Math.max(0.1, V);
    const sizePx = 40 + V * 12;
    const cx = 155;
    const cy = H / 2 + 12;

    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - sizePx / 2, cy - sizePx / 2, sizePx, sizePx);
    ctx.strokeRect(cx - sizePx / 2, cy - sizePx / 2, sizePx, sizePx);

    drawTelemetryBox(ctx, W - 200, 16, 185, 120, 'MASS DENSITY', [
      `m = ${m} kg`,
      `V = ${V} m³`,
      `ρ = m/V = ${rho.toFixed(2)} kg/m³`,
    ]);
    return true;
  }

  return false;
}
