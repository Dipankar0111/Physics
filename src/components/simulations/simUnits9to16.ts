import { drawArrow, drawTelemetryBox, type SimParams } from './simHelpers';

export function renderUnit9to16(
  unitId: string,
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  p: SimParams
) {
  if (unitId === 'unit-09') {
    // Pure Rolling Solid Sphere / Disc (M=5kg, v_cm=4 m/s, k^2/R^2=0.4)
    const M = p.p1;
    const vCm = p.p2;
    const kRatio = p.p3;
    const kTrans = 0.5 * M * vCm * vCm;
    const kRot = kTrans * kRatio;
    const kTot = kTrans + kRot;

    const R = 36;
    const x = 60 + ((t * vCm * 24) % (W - 290));
    const y = H - 44 - R;
    const theta = x / R;

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(25, H - 44);
    ctx.lineTo(W - 210, H - 44);
    ctx.stroke();

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(theta);
    ctx.fillStyle = '#EDE6D6';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(R, 0);
    ctx.strokeStyle = '#B8332A';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    drawArrow(ctx, x, y, vCm * 8, 0, '#2E6F40', 'v_cm');

    drawTelemetryBox(ctx, W - 205, 16, 190, 130, 'PURE ROLLING', [
      `M = ${M} kg, v = ${vCm} m/s`,
      `K_trans = ${kTrans.toFixed(1)} J`,
      `K_rot   = ${kRot.toFixed(1)} J`,
      `K_total = ${kTot.toFixed(1)} J`,
    ]);
  } else if (unitId === 'unit-10') {
    // Rigid Bodies & Joints: Lower Pair (R) vs Higher Pair (Cam-Follower)
    const speed = p.p1;
    const ang = t * speed * 1.5;

    // Left: Revolute Lower Pair (R)
    const rx = 110;
    const ry = H / 2 + 10;
    ctx.fillStyle = '#EDE6D6';
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    ctx.fillRect(-10, -55, 20, 65);
    ctx.strokeRect(-10, -55, 20, 65);
    ctx.restore();
    ctx.fillStyle = '#B8332A';
    ctx.beginPath();
    ctx.arc(rx, ry, 7, 0, Math.PI * 2);
    ctx.fill();

    // Right: Higher Pair (Cam-Follower line contact)
    const cx = 290;
    const cy = H / 2 + 25;
    const camR = 34;
    const ecc = 14;
    const camY = cy - ecc * Math.sin(ang);
    ctx.fillStyle = '#EDE6D6';
    ctx.beginPath();
    ctx.arc(cx, camY, camR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const follY = camY - camR;
    ctx.fillStyle = '#141414';
    ctx.fillRect(cx - 5, follY - 48, 10, 48);

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'KINEMATIC PAIRS', [
      `Left: Revolute (R)`,
      `Surface contact (1 DoF)`,
      `Right: Cam Pair (J₂)`,
      `Line contact (2 DoF)`,
    ]);
  } else if (unitId === 'unit-11') {
    // Kutzbach Mobility M = 3(L-1) - 2J1 - J2 (L=6, J1=7, J2=0 -> M=1)
    const L = Math.round(p.p1);
    const J1 = Math.round(p.p2);
    const J2 = Math.round(p.p3);
    const M = 3 * (L - 1) - 2 * J1 - J2;

    const cx = 190;
    const cy = H / 2 + 12;
    const sway = M > 0 ? Math.sin(t * 2.4) * 0.45 : 0;

    // Draw schematic polygon linkage
    const pts = [
      { x: cx - 80, y: cy + 45 },
      { x: cx - 80 + 55 * Math.cos(1.1 + sway), y: cy + 45 - 55 * Math.sin(1.1 + sway) },
      { x: cx + 10 + 25 * Math.sin(sway), y: cy - 35 },
      { x: cx + 75, y: cy + 45 },
    ];

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    pts.slice(1).forEach((pt) => ctx.lineTo(pt.x, pt.y));
    ctx.stroke();

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(20,20,20,0.4)';
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.stroke();
    ctx.setLineDash([]);

    pts.forEach((pt) => {
      ctx.fillStyle = '#B8332A';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    drawTelemetryBox(ctx, W - 205, 16, 190, 130, 'KUTZBACH MOBILITY', [
      `L = ${L}, J1 = ${J1}, J2 = ${J2}`,
      `M = 3(${L - 1}) - 2(${J1}) - ${J2}`,
      `Mobility M = ${M}`,
      M > 0 ? `${M}-DoF Mechanism` : M === 0 ? 'Locked Truss' : 'Overconstrained',
    ]);
  } else if (unitId === 'unit-12') {
    // 4-Bar Grashof Linkage (AB=3, BC=7, CD=6, DA=8)
    const ab = p.p1;
    const bc = p.p2;
    const cd = p.p3;
    const da = p.p4;
    const sorted = [ab, bc, cd, da].slice().sort((a, b) => a - b);
    const isGrashof = sorted[0] + sorted[3] <= sorted[1] + sorted[2];

    const scale = 20;
    const ax = 120;
    const ay = H / 2 + 48;
    const dx = ax + da * scale;
    const dy = ay;

    const theta = isGrashof ? t * 1.8 : 0.65 + Math.sin(t * 1.8) * 0.45;
    const r1 = ab * scale;
    const r2 = bc * scale;
    const r3 = cd * scale;
    const bx = ax + r1 * Math.cos(theta);
    const by = ay - r1 * Math.sin(theta);

    const ddx = dx - bx;
    const ddy = dy - by;
    const dist = Math.hypot(ddx, ddy);

    if (dist <= r2 + r3 && dist >= Math.abs(r2 - r3) && dist > 1) {
      const aLen = (r2 * r2 - r3 * r3 + dist * dist) / (2 * dist);
      const hLen = Math.sqrt(Math.max(0, r2 * r2 - aLen * aLen));
      const xm = bx + (aLen * ddx) / dist;
      const ym = by + (aLen * ddy) / dist;
      const cx = xm + (hLen * ddy) / dist;
      const cy = ym - (hLen * ddx) / dist;

      const drawLink = (x1: number, y1: number, x2: number, y2: number, col: string) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };
      drawLink(ax, ay, bx, by, '#B8332A');
      drawLink(bx, by, cx, cy, '#141414');
      drawLink(dx, dy, cx, cy, '#57524A');
    }

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, '4-BAR GRASHOF', [
      `s+l = ${(sorted[0] + sorted[3]).toFixed(0)} cm`,
      `p+q = ${(sorted[1] + sorted[2]).toFixed(0)} cm`,
      isGrashof ? 'GRASHOF (s+l ≤ p+q)' : 'NON-GRASHOF',
      isGrashof ? 'Crank-Rocker' : 'Triple-Rocker',
    ]);
  } else if (unitId === 'unit-13') {
    // Slider-Crank Stroke & Displacement (r=0.1m -> 10cm, l=0.5m -> 50cm)
    const r = p.p1;
    const l = p.p2;
    const theta = t * 2.2;
    const xDisp = r * (1 - Math.cos(theta)) + l * (1 - Math.sqrt(Math.max(0.01, 1 - Math.pow((r / l) * Math.sin(theta), 2))));

    const cx = 110;
    const cy = H / 2 + 12;
    const rPx = 32;
    const lPx = Math.min(180, (l / Math.max(0.05, r)) * rPx * 0.75);
    const pinX = cx + rPx * Math.cos(theta);
    const pinY = cy - rPx * Math.sin(theta);
    const sliderX = pinX + Math.sqrt(Math.max(100, lPx * lPx - (pinY - cy) * (pinY - cy)));

    ctx.strokeStyle = 'rgba(20,20,20,0.25)';
    ctx.beginPath();
    ctx.moveTo(cx - 45, cy);
    ctx.lineTo(W - 210, cy);
    ctx.stroke();

    ctx.strokeStyle = '#B8332A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(pinX, pinY);
    ctx.stroke();

    ctx.strokeStyle = '#141414';
    ctx.beginPath();
    ctx.moveTo(pinX, pinY);
    ctx.lineTo(sliderX, cy);
    ctx.stroke();

    ctx.fillStyle = '#141414';
    ctx.fillRect(sliderX - 14, cy - 12, 28, 24);

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'SLIDER-CRANK R2T', [
      `r = ${r.toFixed(2)} m, l = ${l.toFixed(2)} m`,
      `Stroke = ${(2 * r).toFixed(2)} m`,
      `θ = ${(((theta * 180) / Math.PI) % 360).toFixed(0)}°`,
      `x(θ) = ${xDisp.toFixed(3)} m`,
    ]);
  } else if (unitId === 'unit-14') {
    // Gears & Cam Motion Profile (Cycloidal vs SHM displacement curve)
    const nIn = p.p1;
    const nOut = p.p2;
    const rpmIn = p.p3;
    const rpmOut = rpmIn * (nIn / Math.max(1, nOut));

    // Draw meshing gear circles on left
    const g1x = 95;
    const g2x = 195;
    const gy = H / 2 + 10;
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#EDE6D6';
    ctx.beginPath();
    ctx.arc(g1x, gy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(g2x, gy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating spokes
    const a1 = t * 3.0;
    const a2 = -a1 * (nIn / nOut);
    drawArrow(ctx, g1x, gy, 28 * Math.cos(a1), 28 * Math.sin(a1), '#B8332A');
    drawArrow(ctx, g2x, gy, 44 * Math.cos(a2), 44 * Math.sin(a2), '#2E6F40');

    // Cycloidal cam curve preview
    ctx.strokeStyle = '#B8332A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const yVal = f - Math.sin(2 * Math.PI * f) / (2 * Math.PI);
      const px = 270 + f * 120;
      const py = H - 40 - yVal * 110;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'GEARS & CYCLOID CAM', [
      `N_in = ${nIn}, N_out = ${nOut}`,
      `ω_in = ${rpmIn} RPM`,
      `ω_out = ${rpmOut.toFixed(0)} RPM`,
      `Cam: Zero end-accel`,
    ]);
  } else if (unitId === 'unit-15') {
    // Designing a Mechanism: Transmission Angle mu >= 40°
    const muMin = p.p1;
    const theta2 = (t * 1.4) % (Math.PI * 2);
    const mu = muMin + 35 * (0.5 + 0.5 * Math.sin(theta2));
    const safe = mu >= 40;

    // Plot transmission angle curve mu(theta2)
    const gx0 = 45;
    const gy0 = H - 40;
    ctx.strokeStyle = 'rgba(20,20,20,0.3)';
    ctx.beginPath();
    ctx.moveTo(gx0, 30);
    ctx.lineTo(gx0, gy0);
    ctx.lineTo(W - 220, gy0);
    ctx.stroke();

    // 40 deg safe threshold line
    const y40 = gy0 - (40 / 120) * 140;
    ctx.strokeStyle = '#B8332A';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(gx0, y40);
    ctx.lineTo(W - 220, y40);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 50; i++) {
      const f = i / 50;
      const mVal = muMin + 35 * (0.5 + 0.5 * Math.sin(f * Math.PI * 2));
      const px = gx0 + f * (W - 275);
      const py = gy0 - (mVal / 120) * 140;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curX = gx0 + (theta2 / (Math.PI * 2)) * (W - 275);
    const curY = gy0 - (mu / 120) * 140;
    ctx.fillStyle = safe ? '#2E6F40' : '#B8332A';
    ctx.beginPath();
    ctx.arc(curX, curY, 6, 0, Math.PI * 2);
    ctx.fill();

    drawTelemetryBox(ctx, W - 205, 16, 190, 125, 'MECHANISM DESIGN', [
      `μ_min = ${muMin.toFixed(0)}° (req ≥40°)`,
      `μ_live = ${mu.toFixed(1)}°`,
      safe ? 'SMOOTH TRANSMISSION' : 'RISK OF LOCK-UP!',
      `Ideal μ = 90°`,
    ]);
  } else if (unitId === 'unit-16') {
    // Tensile Steel Wire (L=2m, A=1mm^2, F=100N, E=200GPa, yield=250MPa)
    const L = p.p1;
    const F = p.p2;
    const E_GPa = p.p3;
    const A_mm2 = p.p4;
    const stressMPa = F / A_mm2; // N / mm^2 = MPa!
    const strain = (stressMPa * 1e6) / (E_GPa * 1e9);
    const dL_mm = strain * L * 1000;
    const K_Npm = (E_GPa * 1e9 * (A_mm2 * 1e-6)) / L;
    const yielded = stressMPa >= 250;

    const stretchPx = Math.min(48, dL_mm * 14);
    const yMid = H / 2 + 12;

    // Fixed wall + stretching bar
    ctx.fillStyle = '#141414';
    ctx.fillRect(36, yMid - 36, 10, 72);

    ctx.fillStyle = yielded ? 'rgba(184, 51, 42, 0.35)' : '#EDE6D6';
    ctx.strokeStyle = yielded ? '#B8332A' : '#141414';
    ctx.lineWidth = 2;
    ctx.fillRect(46, yMid - 14, 210 + stretchPx, 28);
    ctx.strokeRect(46, yMid - 14, 210 + stretchPx, 28);

    drawArrow(ctx, 46 + 210 + stretchPx, yMid, 42, 0, '#B8332A', `F=${F}N`);

    drawTelemetryBox(ctx, W - 205, 16, 190, 136, 'TENSILE ELASTICITY', [
      `σ = ${stressMPa.toFixed(1)} MPa`,
      `ε = ${(strain * 1e4).toFixed(2)}×10⁻⁴`,
      `ΔL = ${dL_mm.toFixed(2)} mm`,
      `K = ${(K_Npm / 1e5).toFixed(2)}×10⁵ N/m`,
      yielded ? 'PERMANENT YIELD!' : 'ELASTIC (<250 MPa)',
    ]);
  }
}
