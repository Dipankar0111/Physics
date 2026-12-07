import { drawArrow, drawTelemetryBox, type SimParams } from './simHelpers';

export function renderUnit1to8(
  unitId: string,
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  p: SimParams
) {
  if (unitId === 'unit-01') {
    // Pendulum & Error Propagation (L, g, dL%, dT%)
    const L = p.p1;
    const g = p.p2;
    const errL = p.p3;
    const errT = p.p4;
    const T = 2 * Math.PI * Math.sqrt(L / g);
    const omega = (2 * Math.PI) / T;
    const errG = errL + 2 * errT;
    const thetaMax = 0.42;
    const theta = thetaMax * Math.cos(omega * t);

    const pivotX = (W - 210) / 2;
    const pivotY = 26;
    const rodPx = 65 + L * 55;
    const bobX = pivotX + rodPx * Math.sin(theta);
    const bobY = pivotY + rodPx * Math.cos(theta);

    // Uncertainty band arc
    ctx.save();
    ctx.strokeStyle = 'rgba(184, 51, 42, 0.25)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, rodPx, Math.PI / 2 - thetaMax, Math.PI / 2 + thetaMax);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(bobX, bobY, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawTelemetryBox(ctx, W - 205, 16, 190, 130, 'PENDULUM ERROR', [
      `L = ${L.toFixed(2)} m (±${errL.toFixed(1)}%)`,
      `T = ${T.toFixed(2)} s (±${errT.toFixed(1)}%)`,
      `g = ${g.toFixed(1)} m/s²`,
      `Δg/g = ${errL.toFixed(1)} + 2(${errT.toFixed(1)})`,
      `Max Error = ${errG.toFixed(1)}%`,
    ]);
  } else if (unitId === 'unit-02') {
    // Projectile Motion (u=20, theta=30, g=10)
    const u = p.p1;
    const ang = p.p2;
    const g = p.p3;
    const rad = (ang * Math.PI) / 180;
    const vx0 = u * Math.cos(rad);
    const vy0 = u * Math.sin(rad);
    const totalT = (2 * vy0) / g;
    const R = vx0 * totalT;
    const Hmax = (vy0 * vy0) / (2 * g);
    const tMod = t % Math.max(0.2, totalT);

    const scale = Math.min((W - 240) / Math.max(20, R), (H - 65) / Math.max(5, Hmax));
    const x0 = 36;
    const y0 = H - 34;

    ctx.strokeStyle = 'rgba(20,20,20,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, y0);
    ctx.lineTo(W - 200, y0);
    ctx.stroke();

    // Full parabolic path preview
    ctx.strokeStyle = 'rgba(184, 51, 42, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const tt = (i / 40) * totalT;
      const px = x0 + vx0 * tt * scale;
      const py = y0 - (vy0 * tt - 0.5 * g * tt * tt) * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const xCurr = vx0 * tMod;
    const yCurr = Math.max(0, vy0 * tMod - 0.5 * g * tMod * tMod);
    const vyCurr = vy0 - g * tMod;
    const bx = x0 + xCurr * scale;
    const by = y0 - yCurr * scale;

    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(bx, by, 7, 0, Math.PI * 2);
    ctx.fill();

    drawArrow(ctx, bx, by, vx0 * 1.8, 0, '#2E6F40', 'vx');
    drawArrow(ctx, bx, by, 0, -vyCurr * 1.8, '#B8332A', 'vy');

    drawTelemetryBox(ctx, W - 195, 16, 180, 130, 'PROJECTILE LIVE', [
      `t = ${tMod.toFixed(2)} / ${totalT.toFixed(2)} s`,
      `T = ${totalT.toFixed(2)} s`,
      `H = ${Hmax.toFixed(2)} m`,
      `R = ${R.toFixed(2)} m`,
      `vy = ${vyCurr.toFixed(1)} m/s`,
    ]);
  } else if (unitId === 'unit-03') {
    // Accelerating Elevator Scale FBD (m=60kg, a=2 m/s^2, g=10)
    const m = p.p1;
    const a = p.p2;
    const g = p.p3;
    const N = m * (g + a);
    const yOsc = Math.sin(t * 2) * 14 - a * 3;
    const cx = (W - 210) / 2;
    const cabY = 48 + yOsc;

    // Elevator cabin
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#EDE6D6';
    ctx.fillRect(cx - 65, cabY, 130, 135);
    ctx.strokeRect(cx - 65, cabY, 130, 135);

    // Cable
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cabY);
    ctx.stroke();

    // Scale + Person block
    ctx.fillStyle = '#141414';
    ctx.fillRect(cx - 32, cabY + 115, 64, 12);
    ctx.fillStyle = '#B8332A';
    ctx.fillRect(cx - 20, cabY + 65, 40, 50);
    ctx.strokeRect(cx - 20, cabY + 65, 40, 50);

    drawArrow(ctx, cx, cabY + 90, 0, -Math.min(55, N / 15), '#2E6F40', `N=${N.toFixed(0)}N`);
    drawArrow(ctx, cx - 28, cabY + 90, 0, (m * g) / 15, '#141414', `mg`);
    if (Math.abs(a) > 0.1) {
      drawArrow(ctx, cx + 28, cabY + 90, 0, (m * a) / 8, '#B8332A', `ma`);
    }

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'ELEVATOR FBD', [
      `m = ${m} kg, a = ${a.toFixed(1)} m/s²`,
      `mg = ${(m * g).toFixed(0)} N`,
      `Pseudo = ${(-m * a).toFixed(0)} N`,
      `Scale N = ${N.toFixed(0)} N`,
    ]);
  } else if (unitId === 'unit-04') {
    // 37° Incline Block Stability (m=5kg, theta=37, mu_s=0.8, mu_k=0.5)
    const m = p.p1;
    const deg = p.p2;
    const muS = p.p3;
    const muK = p.p4;
    const g = 10;
    const rad = (deg * Math.PI) / 180;
    const fDrive = m * g * Math.sin(rad);
    const N = m * g * Math.cos(rad);
    const fMax = muS * N;
    const slides = fDrive > fMax;
    const acc = slides ? g * (Math.sin(rad) - muK * Math.cos(rad)) : 0;

    const xTop = 75;
    const yBot = H - 30;
    const slopeLen = 240;
    const yTop = yBot - slopeLen * Math.sin(rad);
    const xBot = xTop + slopeLen * Math.cos(rad);

    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xTop, yBot);
    ctx.lineTo(xTop, yTop);
    ctx.lineTo(xBot, yBot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const sPx = slides ? ((0.5 * acc * (t % 2.5) * (t % 2.5) * 35) % (slopeLen - 50)) + 40 : 100;
    const bx = xTop + sPx * Math.cos(rad);
    const by = yTop + sPx * Math.sin(rad);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rad);
    ctx.fillStyle = '#B8332A';
    ctx.fillRect(-16, -26, 32, 26);
    ctx.strokeRect(-16, -26, 32, 26);
    ctx.restore();

    drawArrow(ctx, bx, by - 10, 34 * Math.sin(rad), -34 * Math.cos(rad), '#2E6F40', 'N');
    drawArrow(ctx, bx, by - 10, -28 * Math.cos(rad), -28 * Math.sin(rad), '#141414', slides ? 'fk' : 'fs');
    drawArrow(ctx, bx, by - 10, 0, 42, '#B8332A', 'mg');

    drawTelemetryBox(ctx, W - 205, 16, 190, 130, 'INCLINE STABILITY', [
      `mg sinθ = ${fDrive.toFixed(1)} N`,
      `N = ${N.toFixed(1)} N`,
      `fs,max = ${fMax.toFixed(1)} N`,
      slides ? `SLIDES (a=${acc.toFixed(2)}m/s²)` : `NO SLIP (fs=${fDrive.toFixed(1)}N)`,
    ]);
  } else if (unitId === 'unit-05') {
    // Banked Road & Circular Motion (r=40m, theta=45 deg, v=20 m/s)
    const r = p.p1;
    const deg = p.p2;
    const v = p.p3;
    const g = 10;
    const rad = (deg * Math.PI) / 180;
    const vIdeal = Math.sqrt(r * g * Math.tan(rad));
    const ac = (v * v) / r;

    const cx = 135;
    const cy = H / 2 + 8;
    const orbitR = 72;
    const omegaVis = v / 15;
    const ang = t * omegaVis;
    const px = cx + orbitR * Math.cos(ang);
    const py = cy + orbitR * Math.sin(ang);

    ctx.strokeStyle = 'rgba(20,20,20,0.22)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(px, py, 8, 0, Math.PI * 2);
    ctx.fill();

    drawArrow(ctx, px, py, -Math.sin(ang) * 34, Math.cos(ang) * 34, '#2E6F40', 'v');
    drawArrow(ctx, px, py, -Math.cos(ang) * 34, -Math.sin(ang) * 34, '#B8332A', 'ac');

    // Banked road cross-section
    const rx = 275;
    const ry = H - 55;
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 120, ry);
    ctx.lineTo(rx + 120, ry - 110 * Math.tan(rad) * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#EDE6D6';
    ctx.fill();
    ctx.stroke();

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'BANKED TURN', [
      `r = ${r} m, θ = ${deg}°`,
      `v_ideal = ${vIdeal.toFixed(1)} m/s`,
      `v_curr  = ${v.toFixed(1)} m/s`,
      `a_c = ${ac.toFixed(2)} m/s²`,
    ]);
  } else if (unitId === 'unit-06') {
    // Ramp-into-Spring Energy Conservation (m=2kg, h=5m, k=200 N/m, x_max=1.0m)
    const m = p.p1;
    const h = p.p2;
    const k = p.p3;
    const g = 10;
    const Etotal = m * g * h;
    const xMax = Math.sqrt((2 * Etotal) / k);

    const cycle = t % 3.2;
    let pe = Etotal;
    let ke = 0;
    let se = 0;
    let bx = 65;
    let by = 52;
    let compPx = 0;

    if (cycle < 1.2) {
      const f = cycle / 1.2;
      bx = 65 + f * 120;
      by = 52 + f * 115;
      pe = Etotal * (1 - f * f);
      ke = Etotal - pe;
    } else if (cycle < 2.0) {
      const f = (cycle - 1.2) / 0.8;
      bx = 185 + f * 90;
      by = 167;
      pe = 0;
      ke = Etotal;
    } else {
      const f = Math.sin(((cycle - 2.0) / 1.2) * Math.PI);
      compPx = f * 48;
      bx = 275 + compPx;
      by = 167;
      pe = 0;
      se = Etotal * f * f;
      ke = Etotal - se;
    }

    // Ramp & floor
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(45, 52);
    ctx.lineTo(185, 180);
    ctx.lineTo(395, 180);
    ctx.stroke();

    // Spring on right wall
    const wallX = 395;
    const springStart = 290 + compPx;
    ctx.beginPath();
    ctx.moveTo(wallX, 165);
    for (let i = 1; i <= 8; i++) {
      const sx = wallX - (i / 8) * (wallX - springStart);
      const sy = 165 + (i % 2 === 0 ? -9 : 9);
      ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.fillStyle = '#B8332A';
    ctx.fillRect(bx - 12, by - 12, 24, 24);
    ctx.strokeRect(bx - 12, by - 12, 24, 24);

    // Energy Bars
    const barX = W - 195;
    drawTelemetryBox(ctx, barX, 16, 180, 140, 'ENERGY CONSERVATION', [
      `E_tot = ${Etotal.toFixed(0)} J`,
      `PE = ${pe.toFixed(0)} J`,
      `KE = ${ke.toFixed(0)} J`,
      `Spring = ${se.toFixed(0)} J`,
      `x_max = ${xMax.toFixed(2)} m`,
    ]);
  } else if (unitId === 'unit-07') {
    // CoM & Shell Explosion (M=6kg, u=10 m/s, m1=2kg v1=0, m2=4kg v2=15)
    const m1 = p.p1;
    const m2 = p.p2;
    const u = p.p3;
    const M = m1 + m2;
    const v2 = (M * u) / Math.max(0.5, m2);

    const tExp = 1.2;
    const tMod = t % 3.2;
    const xStart = 45;
    const yMid = H / 2 + 10;
    const pxPerM = 7;

    let xCm = xStart + u * tMod * pxPerM;
    let x1 = xCm;
    let x2 = xCm;

    if (tMod > tExp) {
      const dtExp = tMod - tExp;
      const xSplit = xStart + u * tExp * pxPerM;
      x1 = xSplit; // stops dead
      x2 = xSplit + v2 * dtExp * pxPerM;
    }

    ctx.strokeStyle = 'rgba(20,20,20,0.2)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(30, yMid);
    ctx.lineTo(W - 210, yMid);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw masses
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(x1, yMid - 14, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(x2, yMid + 14, 13, 0, Math.PI * 2);
    ctx.fill();

    // COM Crosshair
    ctx.strokeStyle = '#2E6F40';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xCm - 8, yMid);
    ctx.lineTo(xCm + 8, yMid);
    ctx.moveTo(xCm, yMid - 8);
    ctx.lineTo(xCm, yMid + 8);
    ctx.stroke();

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'COM & MOMENTUM', [
      `P_sys = ${(M * u).toFixed(0)} kg·m/s`,
      `v_cm = ${u.toFixed(1)} m/s (const)`,
      `m1=${m1}kg (v1=0)`,
      `m2=${m2}kg (v2=${v2.toFixed(1)}m/s)`,
    ]);
  } else if (unitId === 'unit-08') {
    // 1D Collision with Restitution e (m1=2, m2=2, u1=6, e=0.5)
    const m1 = p.p1;
    const m2 = p.p2;
    const u1 = p.p3;
    const e = p.p4;
    const v1 = ((m1 - e * m2) * u1) / (m1 + m2);
    const v2 = ((1 + e) * m1 * u1) / (m1 + m2);

    const tHit = 1.4;
    const tMod = t % 3.2;
    const xImpact = 185;
    const yMid = H / 2 + 12;

    const x1 = tMod < tHit ? xImpact - (tHit - tMod) * u1 * 18 : xImpact + (tMod - tHit) * v1 * 18;
    const x2 = tMod < tHit ? xImpact + 26 : xImpact + 26 + (tMod - tHit) * v2 * 18;

    ctx.strokeStyle = 'rgba(20,20,20,0.25)';
    ctx.beginPath();
    ctx.moveTo(25, yMid + 20);
    ctx.lineTo(W - 210, yMid + 20);
    ctx.stroke();

    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.arc(x1, yMid, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(x2, yMid, 13, 0, Math.PI * 2);
    ctx.fill();

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, '1D COLLISION', [
      `e = ${e.toFixed(2)}, u1 = ${u1} m/s`,
      `v1 = ${v1.toFixed(2)} m/s`,
      `v2 = ${v2.toFixed(2)} m/s`,
      `P_tot = ${(m1 * u1).toFixed(1)} kg·m/s`,
    ]);
  }
}
