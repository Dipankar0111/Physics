import type { SimKind } from '../../data/physicsTypes';
import { drawArrow, drawTelemetryBox, type SimParams } from './simHelpers';

export function renderPartASim(
  kind: SimKind,
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  p: SimParams
): boolean {
  if (kind === 'scale-zoom') {
    const exp = Math.round(p.p1);
    const landmarks = [
      { e: -15, name: 'Proton' },
      { e: -10, name: 'Atom' },
      { e: 0, name: 'Human (1m)' },
      { e: 7, name: 'Earth' },
      { e: 27, name: 'Universe' },
    ];
    const cy = H / 2 + 12;
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(30, cy);
    ctx.lineTo(W - 210, cy);
    ctx.stroke();

    landmarks.forEach((lm) => {
      const lx = 36 + ((lm.e + 15) / 42) * (W - 260);
      ctx.fillStyle = '#57524A';
      ctx.beginPath();
      ctx.arc(lx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '500 10px JetBrains Mono, monospace';
      ctx.fillText(lm.name, lx - 14, cy + 20);
    });

    const curX = 36 + ((exp + 15) / 42) * (W - 260);
    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(curX, cy, 10 + 2 * Math.sin(t * 3), 0, Math.PI * 2);
    ctx.fill();

    drawTelemetryBox(ctx, W - 195, 16, 180, 115, 'SCALE ZOOM', [
      `Scale = 10^(${exp}) m`,
      `Order: 10^${exp}`,
      exp < -5 ? 'Quantum / Atomic' : exp < 4 ? 'Everyday Macro' : 'Astronomical',
    ]);
    return true;
  }

  if (kind === 'error-cube') {
    const l = p.p1;
    const dl = p.p2;
    const pctL = (dl / l) * 100;
    const pctV = 3 * pctL;
    const V = l * l * l;
    const dV = (pctV / 100) * V;

    const sidePx = 45 + l * 4.5 + Math.sin(t * 2) * (pctL * 1.2);
    const cx = 145;
    const cy = H / 2 + 14;
    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - sidePx / 2, cy - sidePx / 2, sidePx, sidePx);
    ctx.strokeRect(cx - sidePx / 2, cy - sidePx / 2, sidePx, sidePx);

    // Uncertainty halo
    ctx.strokeStyle = 'rgba(184, 51, 42, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(cx - sidePx / 2 - 6, cy - sidePx / 2 - 6, sidePx + 12, sidePx + 12);
    ctx.setLineDash([]);

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'ERROR CUBE (V=l³)', [
      `l = ${l.toFixed(1)} ± ${dl.toFixed(2)} cm`,
      `Δl/l = ${pctL.toFixed(2)}%`,
      `ΔV/V = 3×${pctL.toFixed(2)} = ${pctV.toFixed(2)}%`,
      `V = ${V.toFixed(0)} ± ${dV.toFixed(1)} cm³`,
    ]);
    return true;
  }

  if (kind === 'vector-2d') {
    const F = p.p1;
    const deg = p.p2;
    const rad = (deg * Math.PI) / 180;
    const fx = F * Math.cos(rad);
    const fy = F * Math.sin(rad);

    const ox = 85;
    const oy = H - 45;
    const scale = 6.5;

    ctx.strokeStyle = 'rgba(20,20,20,0.22)';
    ctx.beginPath();
    ctx.moveTo(ox, 28);
    ctx.lineTo(ox, oy);
    ctx.lineTo(W - 210, oy);
    ctx.stroke();

    drawArrow(ctx, ox, oy, fx * scale, 0, '#2E6F40', `Fx=${fx.toFixed(2)}`);
    drawArrow(ctx, ox, oy, 0, -fy * scale, '#57524A', `Fy=${fy.toFixed(2)}`);
    drawArrow(ctx, ox, oy, fx * scale, -fy * scale, '#B8332A', `F=${F}`);

    drawTelemetryBox(ctx, W - 200, 16, 185, 120, '2D RESOLUTION', [
      `F = ${F} N @ ${deg}°`,
      `Fx = F cosθ = ${fx.toFixed(2)} N`,
      `Fy = F sinθ = ${fy.toFixed(2)} N`,
    ]);
    return true;
  }

  if (kind === 'calculus-plot') {
    const tLim = p.p1;
    const isInt = p.p2 >= 1;
    const gx0 = 50;
    const gy0 = H - 36;
    const plotW = W - 270;

    ctx.strokeStyle = '#141414';
    ctx.beginPath();
    ctx.moveTo(gx0, 26);
    ctx.lineTo(gx0, gy0);
    ctx.lineTo(gx0 + plotW, gy0);
    ctx.stroke();

    if (isInt) {
      // Area under v(t) = 4t
      ctx.fillStyle = 'rgba(184, 51, 42, 0.2)';
      const xEnd = gx0 + (tLim / 5) * plotW;
      const yEnd = gy0 - ((4 * tLim) / 22) * 145;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(xEnd, yEnd);
      ctx.lineTo(xEnd, gy0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#B8332A';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(gx0, gy0);
      ctx.lineTo(gx0 + plotW, gy0 - (20 / 22) * 145);
      ctx.stroke();

      const area = 2 * tLim * tLim;
      drawTelemetryBox(ctx, W - 200, 16, 185, 120, 'INTEGRAL ∫4t dt', [
        `v(t) = 4t m/s`,
        `Limit t = ${tLim.toFixed(1)} s`,
        `Area s = ${area.toFixed(1)} m`,
      ]);
    } else {
      // x(t) = t^2 + 3t & tangent
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const tt = (i / 40) * 5;
        const xx = tt * tt + 3 * tt;
        const px = gx0 + (tt / 5) * plotW;
        const py = gy0 - (xx / 42) * 145;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const xVal = tLim * tLim + 3 * tLim;
      const vVal = 2 * tLim + 3;
      const cx = gx0 + (tLim / 5) * plotW;
      const cy = gy0 - (xVal / 42) * 145;
      ctx.fillStyle = '#B8332A';
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fill();

      drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'DERIVATIVE dx/dt', [
        `x(t) = t² + 3t`,
        `At t = ${tLim.toFixed(1)} s:`,
        `x = ${xVal.toFixed(1)} m`,
        `v = dx/dt = ${vVal.toFixed(1)} m/s`,
      ]);
    }
    return true;
  }

  if (kind === 'walk-1d') {
    const east = p.p1;
    const west = p.p2;
    const net = east - west;
    const total = east + west;
    const ox = 160;
    const cy = H / 2 + 12;
    const scale = 14;

    ctx.strokeStyle = 'rgba(20,20,20,0.25)';
    ctx.beginPath();
    ctx.moveTo(30, cy);
    ctx.lineTo(W - 210, cy);
    ctx.stroke();

    const phase = (t % 3.0) / 3.0;
    const pos = phase < 0.5 ? (phase * 2) * east : east - ((phase - 0.5) * 2) * west;

    drawArrow(ctx, ox, cy - 18, east * scale, 0, '#2E6F40', `+${east}m E`);
    drawArrow(ctx, ox + east * scale, cy + 18, -west * scale, 0, '#B8332A', `-${west}m W`);

    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(ox + pos * scale, cy, 7, 0, Math.PI * 2);
    ctx.fill();

    drawTelemetryBox(ctx, W - 200, 16, 185, 120, '1D WALK', [
      `East = +${east} m`,
      `West = -${west} m`,
      `Distance = ${total} m`,
      `Displ. = ${net >= 0 ? '+' : ''}${net} m`,
    ]);
    return true;
  }

  if (kind === 'accel-track') {
    const u = p.p1;
    const a = p.p2;
    const tMax = p.p3;
    const tCurr = t % Math.max(0.5, tMax);
    const vCurr = u + a * tCurr;
    const sCurr = u * tCurr + 0.5 * a * tCurr * tCurr;
    const vFinal = u + a * tMax;
    const sFinal = u * tMax + 0.5 * a * tMax * tMax;

    const xTrack = 36 + (sCurr / Math.max(20, sFinal)) * (W - 260);
    const yTrack = H - 48;

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, yTrack + 14);
    ctx.lineTo(W - 210, yTrack + 14);
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.fillRect(xTrack - 14, yTrack - 10, 28, 22);
    ctx.strokeRect(xTrack - 14, yTrack - 10, 28, 22);
    drawArrow(ctx, xTrack + 14, yTrack, vCurr * 2.5, 0, '#2E6F40', `v=${vCurr.toFixed(1)}`);

    drawTelemetryBox(ctx, W - 200, 16, 185, 130, 'UNIFORM ACCEL', [
      `u=${u} m/s, a=${a} m/s²`,
      `t_target = ${tMax} s`,
      `v_final = ${vFinal.toFixed(1)} m/s`,
      `s_final = ${sFinal.toFixed(1)} m`,
    ]);
    return true;
  }

  if (kind === 'relative-lanes') {
    const vA = p.p1;
    const vB = p.p2;
    const vRel = vA - vB;
    const xA = 40 + ((t * vA * 1.4) % (W - 260));
    const xB = 40 + (((t * vB * 1.4) % (W - 260) + (W - 260)) % (W - 260));

    ctx.strokeStyle = 'rgba(20,20,20,0.2)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(25, H / 2);
    ctx.lineTo(W - 210, H / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#B8332A';
    ctx.fillRect(xA, H / 2 - 42, 34, 20);
    ctx.fillStyle = '#141414';
    ctx.fillRect(xB, H / 2 + 22, 34, 20);

    drawTelemetryBox(ctx, W - 200, 16, 185, 120, 'RELATIVE MOTION', [
      `v_A = ${vA} km/h`,
      `v_B = ${vB} km/h`,
      `v_AB = ${vRel} km/h`,
    ]);
    return true;
  }

  if (kind === 'fbd-block') {
    const m = p.p1;
    const F = p.p2;
    const hasPseudo = p.p3 >= 1;
    const aFrame = p.p4;
    const g = 10;
    const aBlock = F / m;
    const fPseudo = hasPseudo ? m * aFrame : 0;

    const x = 60 + ((0.5 * aBlock * (t % 2.4) * (t % 2.4) * 28) % (W - 310));
    const y = H - 56;

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(25, y + 18);
    ctx.lineTo(W - 210, y + 18);
    ctx.stroke();

    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(x - 20, y - 22, 40, 40);
    ctx.strokeRect(x - 20, y - 22, 40, 40);

    drawArrow(ctx, x, y - 22, 0, -34, '#2E6F40', `N=${m * g}`);
    drawArrow(ctx, x, y + 18, 0, 34, '#141414', `mg=${m * g}`);
    drawArrow(ctx, x + 20, y - 2, F * 1.4, 0, '#B8332A', `F=${F}N`);
    if (hasPseudo && fPseudo > 0) {
      drawArrow(ctx, x - 20, y - 2, -fPseudo * 1.5, 0, '#6B4C9A', `Fp=${fPseudo}N`);
    }

    drawTelemetryBox(ctx, W - 200, 16, 185, 130, 'FBD & PSEUDO', [
      `m = ${m} kg, F = ${F} N`,
      `N = mg = ${m * g} N`,
      `a = F/m = ${aBlock.toFixed(2)} m/s²`,
      hasPseudo ? `Pseudo = -${fPseudo.toFixed(1)} N` : 'Inertial Frame',
    ]);
    return true;
  }

  if (kind === 'work-angle') {
    const isSpeedMode = p.p4 >= 1;
    if (isSpeedMode) {
      const m = p.p1;
      const vf = p.p2;
      const vi = p.p3;
      const dKE = 0.5 * m * (vf * vf - vi * vi);
      const x = 50 + ((t * vf * 15) % (W - 280));
      const y = H / 2 + 12;

      ctx.fillStyle = '#B8332A';
      ctx.fillRect(x - 16, y - 16, 32, 32);
      ctx.strokeRect(x - 16, y - 16, 32, 32);
      drawArrow(ctx, x + 16, y, vf * 5, 0, '#2E6F40', `v=${vf}`);

      drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'WORK–ENERGY', [
        `m = ${m} kg`,
        `u = ${vi} → v = ${vf} m/s`,
        `ΔKE = ${dKE.toFixed(1)} J`,
      ]);
      return true;
    }

    const F = p.p1;
    const s = p.p2;
    const deg = p.p3;
    const Wval = F * s * Math.cos((deg * Math.PI) / 180);
    const x = 55 + ((t * 45) % (s * 24));
    const y = H - 54;

    ctx.strokeStyle = '#141414';
    ctx.beginPath();
    ctx.moveTo(30, y + 16);
    ctx.lineTo(W - 210, y + 16);
    ctx.stroke();

    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(x - 16, y - 16, 32, 32);
    ctx.strokeRect(x - 16, y - 16, 32, 32);

    const rad = (deg * Math.PI) / 180;
    drawArrow(ctx, x, y - 16, F * 2.5 * Math.cos(rad), -F * 2.5 * Math.sin(rad), '#B8332A', `F=${F}N`);

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'WORK DONE', [
      `F=${F} N, s=${s} m, θ=${deg}°`,
      `W = Fs cosθ`,
      `W = ${Wval.toFixed(1)} J`,
    ]);
    return true;
  }

  if (kind === 'spring-hooke') {
    const k = p.p1;
    const A = p.p2;
    const m = p.p3;
    const omega = Math.sqrt(k / Math.max(0.5, m));
    const x = A * Math.cos(omega * t);
    const F = -k * x;
    const U = 0.5 * k * A * A;

    const wallX = 36;
    const eqX = 195;
    const bx = eqX + x * 75;
    const midY = H / 2 + 10;

    ctx.fillStyle = '#141414';
    ctx.fillRect(wallX - 8, midY - 35, 8, 70);

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wallX, midY);
    for (let i = 1; i < 12; i++) {
      const sx = wallX + (i / 12) * (bx - 18 - wallX);
      const sy = midY + (i % 2 === 0 ? -10 : 10);
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(bx - 18, midY);
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.fillRect(bx - 18, midY - 18, 36, 36);
    ctx.strokeRect(bx - 18, midY - 18, 36, 36);

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'HOOKE SPRING', [
      `k = ${k} N/m, A = ${A} m`,
      `F_max = ${(k * A).toFixed(1)} N`,
      `F_live = ${F.toFixed(1)} N`,
      `U_max = ${U.toFixed(1)} J`,
    ]);
    return true;
  }

  if (kind === 'com-beam') {
    const m1 = p.p1;
    const m2 = p.p2;
    const x2 = p.p3;
    const xCom = (m2 * x2) / (m1 + m2);

    const x0 = 60;
    const beamY = H / 2 + 12;
    const scale = 34;

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, beamY);
    ctx.lineTo(x0 + x2 * scale, beamY);
    ctx.stroke();

    // Fulcrum at COM
    const fx = x0 + xCom * scale;
    ctx.fillStyle = '#2E6F40';
    ctx.beginPath();
    ctx.moveTo(fx, beamY + 4);
    ctx.lineTo(fx - 10, beamY + 24);
    ctx.lineTo(fx + 10, beamY + 24);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(x0, beamY - 12, 8 + m1 * 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(x0 + x2 * scale, beamY - 12, 8 + m2 * 1.4, 0, Math.PI * 2);
    ctx.fill();

    drawTelemetryBox(ctx, W - 200, 16, 185, 125, 'CENTRE OF MASS', [
      `m₁=${m1}kg @ 0m`,
      `m₂=${m2}kg @ ${x2}m`,
      `x_COM = ${xCom.toFixed(2)} m`,
    ]);
    return true;
  }

  return false;
}
