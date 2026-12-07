import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { SimulationType } from '../../types';

interface PhysicsSimulationProps {
  type: SimulationType;
  onRunInteraction?: () => void;
}

export const PhysicsSimulation: React.FC<PhysicsSimulationProps> = ({
  type,
  onRunInteraction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  // Projectile params
  const [v0, setV0] = useState(32);
  const [angle, setAngle] = useState(45);
  const [gravity, setGravity] = useState(9.8);

  // Pendulum params
  const [length, setLength] = useState(1.6);
  const [damping, setDamping] = useState(0.08);
  const [initAngleDeg, setInitAngleDeg] = useState(35);

  // SHM params
  const [mass, setMass] = useState(1.2);
  const [springK, setSpringK] = useState(24);
  const [shmDamping, setShmDamping] = useState(0.25);

  // Wave params
  const [phaseDeg, setPhaseDeg] = useState(60);
  const [ampRatio, setAmpRatio] = useState(1.0);
  const [waveFreq, setWaveFreq] = useState(1.5);

  // Electric field params
  const [q1, setQ1] = useState(2);
  const [q2, setQ2] = useState(-2);
  const [separation, setSeparation] = useState(160);

  const simStateRef = useRef<{
    t: number;
    trail: { x: number; y: number }[];
    history: number[];
    theta: number;
    omega: number;
  }>({
    t: 0,
    trail: [],
    history: [],
    theta: (35 * Math.PI) / 180,
    omega: 0,
  });

  // Reset simulation state when type or resetTick changes
  useEffect(() => {
    simStateRef.current = {
      t: 0,
      trail: [],
      history: [],
      theta: (initAngleDeg * Math.PI) / 180,
      omega: 0,
    };
  }, [type, resetTick, initAngleDeg]);

  useEffect(() => {
    if (type === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const drawArrow = (
      x1: number,
      y1: number,
      dx: number,
      dy: number,
      color: string,
      label?: string
    ) => {
      const len = Math.hypot(dx, dy);
      if (len < 3) return;
      const x2 = x1 + dx;
      const y2 = y1 + dy;
      const head = 7;
      const ang = Math.atan2(dy, dx);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(ang - Math.PI / 6), y2 - head * Math.sin(ang - Math.PI / 6));
      ctx.lineTo(x2 - head * Math.cos(ang + Math.PI / 6), y2 - head * Math.sin(ang + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      if (label) {
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText(label, x2 + 5, y2 - 4);
      }
      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      const isDark = document.documentElement.classList.contains('dark');
      const W = canvas.width;
      const H = canvas.height;

      // Background + subtle grid
      ctx.fillStyle = isDark ? '#0F1219' : '#FFFFFF';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.05)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const st = simStateRef.current;

      if (type === 'projectile') {
        const rad = (angle * Math.PI) / 180;
        const vx0 = v0 * Math.cos(rad);
        const vy0 = v0 * Math.sin(rad);
        const totalT = (2 * vy0) / gravity;
        const maxRange = Math.max(10, vx0 * totalT);
        const maxH = Math.max(5, (vy0 * vy0) / (2 * gravity));

        const padL = 42;
        const padB = 34;
        const plotW = W - 210;
        const plotH = H - 56;
        const scale = Math.min(plotW / Math.max(maxRange, 40), plotH / Math.max(maxH, 25));

        if (isPlaying) {
          st.t += dt * 1.1;
          if (st.t > totalT) {
            st.t = 0;
            st.trail = [];
          }
        }

        const xPhys = vx0 * st.t;
        const yPhys = Math.max(0, vy0 * st.t - 0.5 * gravity * st.t * st.t);
        const vx = vx0;
        const vy = vy0 - gravity * st.t;

        const px = padL + xPhys * scale;
        const py = H - padB - yPhys * scale;

        if (isPlaying) {
          st.trail.push({ x: px, y: py });
          if (st.trail.length > 180) st.trail.shift();
        }

        // Ground line
        ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20, H - padB);
        ctx.lineTo(W - 165, H - padB);
        ctx.stroke();

        // Trail
        if (st.trail.length > 1) {
          ctx.strokeStyle = '#6366F1';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          st.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
        }

        // Projectile ball
        ctx.fillStyle = '#4F46E5';
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();

        // Velocity & Gravity vectors
        drawArrow(px, py, vx * 1.4, -vy * 1.4, '#10B981', 'v');
        drawArrow(px, py, 0, gravity * 2.8, '#EF4444', 'g');

        // Live telemetry box & mini y(t) graph on right
        const gx0 = W - 150;
        ctx.fillStyle = isDark ? 'rgba(30,41,59,0.75)' : 'rgba(248,250,252,0.92)';
        ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
        ctx.lineWidth = 1;
        ctx.fillRect(gx0, 14, 136, H - 28);
        ctx.strokeRect(gx0, 14, 136, H - 28);

        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('Live Telemetry', gx0 + 10, 32);
        ctx.font = '500 11px JetBrains Mono, monospace';
        ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
        ctx.fillText(`t  = ${st.t.toFixed(2)} s`, gx0 + 10, 52);
        ctx.fillText(`x  = ${xPhys.toFixed(1)} m`, gx0 + 10, 68);
        ctx.fillText(`y  = ${yPhys.toFixed(1)} m`, gx0 + 10, 84);
        ctx.fillText(`vy = ${vy.toFixed(1)} m/s`, gx0 + 10, 100);
        ctx.fillText(`R  = ${maxRange.toFixed(1)} m`, gx0 + 10, 120);
        ctx.fillText(`H  = ${maxH.toFixed(1)} m`, gx0 + 10, 136);

        // Mini y(t) curve
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const tt = (i / 40) * totalT;
          const yy = vy0 * tt - 0.5 * gravity * tt * tt;
          const cx = gx0 + 12 + (i / 40) * 112;
          const cy = H - 28 - (yy / Math.max(1, maxH)) * 65;
          if (i === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      } else if (type === 'pendulum') {
        if (isPlaying) {
          const alpha = -(gravity / length) * Math.sin(st.theta) - damping * st.omega;
          st.omega += alpha * dt;
          st.theta += st.omega * dt;
          st.t += dt;
          st.history.push(st.theta);
          if (st.history.length > 140) st.history.shift();
        }

        const pivotX = (W - 170) / 2;
        const pivotY = 34;
        const rodPx = 70 + length * 45;
        const bobX = pivotX + rodPx * Math.sin(st.theta);
        const bobY = pivotY + rodPx * Math.cos(st.theta);

        // Equilibrium dashed line
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(pivotX, pivotY + rodPx + 20);
        ctx.stroke();
        ctx.restore();

        // Rod
        ctx.strokeStyle = isDark ? '#94A3B8' : '#475569';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(pivotX, pivotY);
        ctx.lineTo(bobX, bobY);
        ctx.stroke();

        // Pivot
        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.beginPath();
        ctx.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
        ctx.fill();

        // Bob
        ctx.fillStyle = '#4F46E5';
        ctx.beginPath();
        ctx.arc(bobX, bobY, 13, 0, Math.PI * 2);
        ctx.fill();

        // Tangential velocity vector
        const vt = st.omega * length;
        drawArrow(
          bobX,
          bobY,
          vt * 18 * Math.cos(st.theta),
          -vt * 18 * Math.sin(st.theta),
          '#10B981',
          'v'
        );

        // Live theta(t) graph
        const gx0 = W - 165;
        ctx.fillStyle = isDark ? 'rgba(30,41,59,0.75)' : 'rgba(248,250,252,0.92)';
        ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
        ctx.fillRect(gx0, 14, 151, H - 28);
        ctx.strokeRect(gx0, 14, 151, H - 28);

        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('Angle θ(t)', gx0 + 10, 32);

        const midY = H / 2 + 10;
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        st.history.forEach((th, idx) => {
          const cx = gx0 + 10 + (idx / 140) * 130;
          const cy = midY - th * 55;
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();
      } else if (type === 'shm') {
        if (isPlaying) {
          st.t += dt;
        }
        const omega0 = Math.sqrt(springK / mass);
        const gamma = shmDamping / (2 * mass);
        const A = 75;
        let x = 0;
        let v = 0;

        if (gamma < omega0) {
          const wd = Math.sqrt(omega0 * omega0 - gamma * gamma);
          x = A * Math.exp(-gamma * st.t) * Math.cos(wd * st.t);
          v =
            A *
            Math.exp(-gamma * st.t) *
            (-gamma * Math.cos(wd * st.t) - wd * Math.sin(wd * st.t));
        } else {
          x = A * Math.exp(-gamma * st.t) * (1 + gamma * st.t);
          v = -A * gamma * gamma * st.t * Math.exp(-gamma * st.t);
        }

        if (isPlaying) {
          st.history.push(x);
          if (st.history.length > 140) st.history.shift();
        }

        const wallX = 36;
        const eqX = (W - 180) / 2 + 20;
        const blockX = eqX + x;
        const midY = H / 2;

        // Wall
        ctx.fillStyle = isDark ? '#334155' : '#CBD5E1';
        ctx.fillRect(wallX - 8, midY - 45, 8, 90);

        // Spring coils
        ctx.strokeStyle = isDark ? '#94A3B8' : '#475569';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const coils = 12;
        const span = blockX - 20 - wallX;
        ctx.moveTo(wallX, midY);
        for (let i = 1; i < coils; i++) {
          const sx = wallX + (i / coils) * span;
          const sy = midY + (i % 2 === 0 ? -12 : 12);
          ctx.lineTo(sx, sy);
        }
        ctx.lineTo(blockX - 20, midY);
        ctx.stroke();

        // Mass block
        ctx.fillStyle = '#4F46E5';
        ctx.fillRect(blockX - 20, midY - 22, 40, 44);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText(`${mass.toFixed(1)}kg`, blockX - 15, midY + 4);

        // Velocity & Restoring Force vectors
        drawArrow(blockX, midY - 30, v * 0.16, 0, '#10B981', 'v');
        drawArrow(blockX, midY + 34, -x * 0.6, 0, '#EF4444', 'F');

        // Live x(t) graph
        const gx0 = W - 165;
        ctx.fillStyle = isDark ? 'rgba(30,41,59,0.75)' : 'rgba(248,250,252,0.92)';
        ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
        ctx.fillRect(gx0, 14, 151, H - 28);
        ctx.strokeRect(gx0, 14, 151, H - 28);

        ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('Displacement x(t)', gx0 + 10, 32);

        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        st.history.forEach((val, idx) => {
          const cx = gx0 + 10 + (idx / 140) * 130;
          const cy = midY - val * 0.7;
          if (idx === 0) ctx.moveTo(cx, cy);
          else ctx.lineTo(cx, cy);
        });
        ctx.stroke();
      } else if (type === 'wave') {
        if (isPlaying) {
          st.t += dt;
        }
        const midY = H / 2;
        const k = 0.032;
        const w = waveFreq * 3.0;
        const phi = (phaseDeg * Math.PI) / 180;
        const A1 = 36;
        const A2 = 36 * ampRatio;

        // Wave 1 (subtle)
        ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.45)' : 'rgba(14,165,233,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let px = 16; px <= W - 16; px += 3) {
          const y1 = A1 * Math.sin(k * px - w * st.t);
          if (px === 16) ctx.moveTo(px, midY - y1);
          else ctx.lineTo(px, midY - y1);
        }
        ctx.stroke();

        // Wave 2 (subtle)
        ctx.strokeStyle = isDark ? 'rgba(16,185,129,0.45)' : 'rgba(16,185,129,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let px = 16; px <= W - 16; px += 3) {
          const y2 = A2 * Math.sin(k * px - w * st.t + phi);
          if (px === 16) ctx.moveTo(px, midY - y2);
          else ctx.lineTo(px, midY - y2);
        }
        ctx.stroke();

        // Resultant Superposition
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let px = 16; px <= W - 16; px += 3) {
          const y = A1 * Math.sin(k * px - w * st.t) + A2 * Math.sin(k * px - w * st.t + phi);
          if (px === 16) ctx.moveTo(px, midY - y);
          else ctx.lineTo(px, midY - y);
        }
        ctx.stroke();

        // Legend
        ctx.font = '500 11px Inter, sans-serif';
        ctx.fillStyle = '#0EA5E9';
        ctx.fillText('— Wave 1', 20, 24);
        ctx.fillStyle = '#10B981';
        ctx.fillText('— Wave 2', 90, 24);
        ctx.fillStyle = '#6366F1';
        ctx.fillText('— Resultant (y₁ + y₂)', 160, 24);
      } else if (type === 'electric-field') {
        const cx = W / 2;
        const cy = H / 2;
        const p1x = cx - separation / 2;
        const p2x = cx + separation / 2;

        // Vector field grid
        for (let gx = 32; gx < W - 20; gx += 32) {
          for (let gy = 28; gy < H - 20; gy += 32) {
            const dx1 = gx - p1x;
            const dy1 = gy - cy;
            const r1Sq = Math.max(350, dx1 * dx1 + dy1 * dy1);
            const r1 = Math.sqrt(r1Sq);

            const dx2 = gx - p2x;
            const dy2 = gy - cy;
            const r2Sq = Math.max(350, dx2 * dx2 + dy2 * dy2);
            const r2 = Math.sqrt(r2Sq);

            const ex = (q1 * dx1) / (r1Sq * r1) + (q2 * dx2) / (r2Sq * r2);
            const ey = (q1 * dy1) / (r1Sq * r1) + (q2 * dy2) / (r2Sq * r2);
            const mag = Math.hypot(ex, ey);
            if (mag > 1e-6) {
              const len = Math.min(18, Math.max(6, mag * 6500));
              const ux = (ex / mag) * len;
              const uy = (ey / mag) * len;
              const alpha = Math.min(0.9, 0.25 + mag * 4500);
              drawArrow(gx - ux / 2, gy - uy / 2, ux, uy, `rgba(99, 102, 241, ${alpha})`);
            }
          }
        }

        // Charges
        const drawCharge = (x: number, y: number, q: number, label: string) => {
          ctx.fillStyle = q >= 0 ? '#EF4444' : '#3B82F6';
          ctx.beginPath();
          ctx.arc(x, y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 12px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${q >= 0 ? '+' : ''}${q}µC`, x, y + 4);
          ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
          ctx.font = '500 11px Inter, sans-serif';
          ctx.fillText(label, x, y + 28);
          ctx.textAlign = 'start';
        };

        drawCharge(p1x, cy, q1, 'q₁');
        drawCharge(p2x, cy, q2, 'q₂');
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [type, isPlaying, v0, angle, gravity, length, damping, mass, springK, shmDamping, phaseDeg, ampRatio, waveFreq, q1, q2, separation]);

  if (type === 'none') return null;

  const handleControlChange = (setter: () => void) => {
    setter();
    onRunInteraction?.();
  };

  return (
    <div className="my-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-500" />
          <span>Interactive Physics Lab • {type.replace('-', ' ')}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {type !== 'electric-field' && (
            <button
              type="button"
              onClick={() => {
                setIsPlaying((p) => !p);
                onRunInteraction?.();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setResetTick((t) => t + 1);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="p-3">
        <canvas
          ref={canvasRef}
          width={680}
          height={260}
          className="w-full h-auto rounded-lg border border-slate-200/70 dark:border-slate-800/80"
        />
      </div>

      <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        {type === 'projectile' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Initial Speed (v₀)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{v0} m/s</span>
              </div>
              <input type="range" min={10} max={60} value={v0} onChange={(e) => handleControlChange(() => setV0(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Launch Angle (θ)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{angle}°</span>
              </div>
              <input type="range" min={10} max={85} value={angle} onChange={(e) => handleControlChange(() => setAngle(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Gravity (g)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{gravity.toFixed(1)} m/s²</span>
              </div>
              <input type="range" min={1.6} max={20} step={0.2} value={gravity} onChange={(e) => handleControlChange(() => setGravity(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
          </>
        )}

        {type === 'pendulum' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Length (L)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{length.toFixed(1)} m</span>
              </div>
              <input type="range" min={0.5} max={2.8} step={0.1} value={length} onChange={(e) => handleControlChange(() => setLength(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Damping (b)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{damping.toFixed(2)}</span>
              </div>
              <input type="range" min={0} max={0.6} step={0.02} value={damping} onChange={(e) => handleControlChange(() => setDamping(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Initial Angle (θ₀)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{initAngleDeg}°</span>
              </div>
              <input type="range" min={5} max={75} value={initAngleDeg} onChange={(e) => handleControlChange(() => setInitAngleDeg(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
          </>
        )}

        {type === 'shm' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Mass (m)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{mass.toFixed(1)} kg</span>
              </div>
              <input type="range" min={0.4} max={4} step={0.1} value={mass} onChange={(e) => handleControlChange(() => setMass(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Spring Constant (k)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{springK} N/m</span>
              </div>
              <input type="range" min={5} max={60} value={springK} onChange={(e) => handleControlChange(() => setSpringK(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Damping (b)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{shmDamping.toFixed(2)}</span>
              </div>
              <input type="range" min={0} max={4} step={0.05} value={shmDamping} onChange={(e) => handleControlChange(() => setShmDamping(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
          </>
        )}

        {type === 'wave' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Phase Shift (Δφ)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{phaseDeg}°</span>
              </div>
              <input type="range" min={0} max={360} step={5} value={phaseDeg} onChange={(e) => handleControlChange(() => setPhaseDeg(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Wave 2 Amplitude</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{ampRatio.toFixed(1)}×</span>
              </div>
              <input type="range" min={0} max={1.5} step={0.1} value={ampRatio} onChange={(e) => handleControlChange(() => setAmpRatio(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Frequency</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{waveFreq.toFixed(1)} Hz</span>
              </div>
              <input type="range" min={0.5} max={3.5} step={0.1} value={waveFreq} onChange={(e) => handleControlChange(() => setWaveFreq(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
          </>
        )}

        {type === 'electric-field' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Charge q₁</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{q1} µC</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={q1} onChange={(e) => handleControlChange(() => setQ1(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Charge q₂</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{q2} µC</span>
              </div>
              <input type="range" min={-5} max={5} step={1} value={q2} onChange={(e) => handleControlChange(() => setQ2(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-medium text-slate-700 dark:text-slate-300">
                <span>Separation (d)</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">{separation} px</span>
              </div>
              <input type="range" min={80} max={340} step={10} value={separation} onChange={(e) => handleControlChange(() => setSeparation(Number(e.target.value)))} className="w-full accent-indigo-600" />
            </label>
          </>
        )}
      </div>
    </div>
  );
};
