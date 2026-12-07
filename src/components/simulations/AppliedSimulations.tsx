import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { ChapterSimulationType } from '../../data/physicsData';

interface AppliedSimulationsProps {
  type?: ChapterSimulationType;
}

export const AppliedSimulations: React.FC<AppliedSimulationsProps> = ({ type = 'none' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);

  // Projectile vs Incline sub-mode
  const [mode, setMode] = useState<'projectile' | 'incline'>('projectile');
  const [speed, setSpeed] = useState(30);
  const [angle, setAngle] = useState(35);
  const [muK, setMuK] = useState(0.2);

  // Four-bar linkage lengths (default matching Q2: AB=3, BC=7, CD=6, DA=8)
  const [ab, setAb] = useState(3);
  const [bc, setBc] = useState(7);
  const [cd] = useState(6);
  const [da, setDa] = useState(8);

  const stateRef = useRef({ t: 0, theta: 0, dir: 1, trail: [] as { x: number; y: number }[] });

  useEffect(() => {
    stateRef.current = { t: 0, theta: 0.4, dir: 1, trail: [] };
  }, [type, mode, resetTick]);

  // Grashof check for four-bar
  const links = [ab, bc, cd, da].slice().sort((a, b) => a - b);
  const sPlusL = links[0] + links[3];
  const pPlusQ = links[1] + links[2];
  const isGrashof = sPlusL <= pPlusQ;

  useEffect(() => {
    if (type === 'none') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let last = performance.now();

    const drawArrow = (
      x1: number,
      y1: number,
      dx: number,
      dy: number,
      color: string,
      label?: string
    ) => {
      if (Math.hypot(dx, dy) < 4) return;
      const x2 = x1 + dx;
      const y2 = y1 + dy;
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
      ctx.lineTo(x2 - 7 * Math.cos(ang - Math.PI / 6), y2 - 7 * Math.sin(ang - Math.PI / 6));
      ctx.lineTo(x2 - 7 * Math.cos(ang + Math.PI / 6), y2 - 7 * Math.sin(ang + Math.PI / 6));
      ctx.closePath();
      ctx.fill();

      if (label) {
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.fillText(label, x2 + 5, y2 - 3);
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const W = canvas.width;
      const H = canvas.height;
      const st = stateRef.current;

      // Parchment background + subtle grid
      ctx.fillStyle = '#FBF9F4';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(20, 20, 20, 0.05)';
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

      if (type === 'projectile-incline') {
        const g = 10;
        if (mode === 'projectile') {
          const rad = (angle * Math.PI) / 180;
          const vx0 = speed * Math.cos(rad);
          const vy0 = speed * Math.sin(rad);
          const totalT = (2 * vy0) / g;
          const range = Math.max(10, vx0 * totalT);
          const maxH = Math.max(5, (vy0 * vy0) / (2 * g));
          const scale = Math.min((W - 180) / Math.max(range, 35), (H - 60) / Math.max(maxH, 20));

          if (isPlaying) {
            st.t += dt;
            if (st.t > totalT) {
              st.t = 0;
              st.trail = [];
            }
          }

          const xPhys = vx0 * st.t;
          const yPhys = Math.max(0, vy0 * st.t - 0.5 * g * st.t * st.t);
          const vy = vy0 - g * st.t;
          const px = 44 + xPhys * scale;
          const py = H - 34 - yPhys * scale;

          if (isPlaying) {
            st.trail.push({ x: px, y: py });
            if (st.trail.length > 180) st.trail.shift();
          }

          ctx.strokeStyle = 'rgba(20,20,20,0.25)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(24, H - 34);
          ctx.lineTo(W - 120, H - 34);
          ctx.stroke();

          if (st.trail.length > 1) {
            ctx.strokeStyle = '#B8332A';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            st.trail.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
            ctx.stroke();
          }

          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(px, py, 6.5, 0, Math.PI * 2);
          ctx.fill();

          drawArrow(px, py, vx0 * 1.4, -vy * 1.4, '#2E6F40', 'v');
          drawArrow(px, py, 0, g * 2.5, '#B8332A', 'g');

          // Telemetry box
          ctx.fillStyle = '#F6F2E9';
          ctx.strokeStyle = 'rgba(20,20,20,0.18)';
          ctx.fillRect(W - 148, 16, 132, 108);
          ctx.strokeRect(W - 148, 16, 132, 108);
          ctx.fillStyle = '#141414';
          ctx.font = '600 11px JetBrains Mono, monospace';
          ctx.fillText(`T = ${totalT.toFixed(2)} s`, W - 138, 38);
          ctx.fillText(`R = ${range.toFixed(1)} m`, W - 138, 58);
          ctx.fillText(`H = ${maxH.toFixed(1)} m`, W - 138, 78);
          ctx.fillText(`vy= ${vy.toFixed(1)} m/s`, W - 138, 98);
        } else {
          // Rough Inclined Plane
          const rad = (angle * Math.PI) / 180;
          const a = g * (Math.sin(rad) - muK * Math.cos(rad));
          const slopeLenPx = 280;
          const xTop = 120;
          const yBot = H - 34;
          const yTop = yBot - slopeLenPx * Math.sin(rad);
          const xBot = xTop + slopeLenPx * Math.cos(rad);

          if (isPlaying) {
            if (a > 0) {
              st.t += dt;
              const s = 0.5 * a * st.t * st.t * 25;
              if (s > slopeLenPx - 36) st.t = 0;
            }
          }

          const distPx = a > 0 ? Math.min(slopeLenPx - 36, 0.5 * a * st.t * st.t * 25) : 0;
          const bx = xTop + (distPx + 18) * Math.cos(rad);
          const by = yTop + (distPx + 18) * Math.sin(rad);

          // Wedge triangle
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

          // Block
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(rad);
          ctx.fillStyle = '#B8332A';
          ctx.fillRect(-14, -24, 28, 24);
          ctx.strokeStyle = '#141414';
          ctx.strokeRect(-14, -24, 28, 24);
          ctx.restore();

          // Normal & Friction vectors
          drawArrow(bx, by - 10, 32 * Math.sin(rad), -32 * Math.cos(rad), '#141414', 'N');
          drawArrow(bx, by - 10, 0, 38, '#B8332A', 'mg');

          ctx.fillStyle = '#141414';
          ctx.font = '600 11px JetBrains Mono, monospace';
          ctx.fillText(`a = ${Math.max(0, a).toFixed(2)} m/s²`, W - 165, 36);
          ctx.fillText(a <= 0 ? 'STATIC (f_s ≥ mg sinθ)' : 'SLIDING DOWN', W - 165, 56);
        }
      } else if (type === 'four-bar') {
        // Scale link lengths (cm -> px)
        const scale = 22;
        const ax = W / 2 - (da * scale) / 2;
        const ay = H / 2 + 45;
        const dx = ax + da * scale;
        const dy = ay;

        if (isPlaying) {
          if (isGrashof) {
            st.theta += dt * 1.6;
          } else {
            st.theta += dt * 1.1 * st.dir;
            if (st.theta > 1.25 || st.theta < 0.25) st.dir *= -1;
          }
        }

        const r1 = ab * scale;
        const r2 = bc * scale;
        const r3 = cd * scale;

        const bx = ax + r1 * Math.cos(st.theta);
        const by = ay - r1 * Math.sin(st.theta);

        // Circle-circle intersection for C
        const ddx = dx - bx;
        const ddy = dy - by;
        const dist = Math.hypot(ddx, ddy);

        let cx = dx;
        let cy = dy - r3;
        let validAssembly = false;

        if (dist <= r2 + r3 && dist >= Math.abs(r2 - r3) && dist > 1) {
          validAssembly = true;
          const aLen = (r2 * r2 - r3 * r3 + dist * dist) / (2 * dist);
          const hLen = Math.sqrt(Math.max(0, r2 * r2 - aLen * aLen));
          const xm = bx + (aLen * ddx) / dist;
          const ym = by + (aLen * ddy) / dist;
          cx = xm + (hLen * ddy) / dist;
          cy = ym - (hLen * ddx) / dist;
        }

        // Ground link AD
        ctx.strokeStyle = 'rgba(20,20,20,0.35)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(dx, dy);
        ctx.stroke();
        ctx.setLineDash([]);

        if (validAssembly) {
          // Links AB, BC, CD
          const drawLink = (x1: number, y1: number, x2: number, y2: number, color: string) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          };
          drawLink(ax, ay, bx, by, '#B8332A');
          drawLink(bx, by, cx, cy, '#141414');
          drawLink(dx, dy, cx, cy, '#57524A');

          // Joints
          [
            { x: ax, y: ay, lbl: 'A' },
            { x: bx, y: by, lbl: 'B' },
            { x: cx, y: cy, lbl: 'C' },
            { x: dx, y: dy, lbl: 'D' },
          ].forEach((j) => {
            ctx.fillStyle = '#FBF9F4';
            ctx.strokeStyle = '#141414';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(j.x, j.y, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#141414';
            ctx.font = '600 11px JetBrains Mono, monospace';
            ctx.fillText(j.lbl, j.x + 8, j.y - 6);
          });
        } else {
          ctx.fillStyle = '#B8332A';
          ctx.font = '600 12px JetBrains Mono, monospace';
          ctx.fillText('Linkage cannot close at this angle — adjust lengths', 140, 60);
        }

        ctx.fillStyle = '#141414';
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.fillText(
          `S+L = ${sPlusL} cm  ${isGrashof ? '≤' : '>'}  P+Q = ${pPlusQ} cm  (${isGrashof ? 'GRASHOF' : 'NON-GRASHOF'})`,
          18,
          26
        );
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [type, mode, isPlaying, speed, angle, muK, ab, bc, cd, da, isGrashof, sPlusL, pPlusQ]);

  if (type === 'none') return null;

  return (
    <div className="my-6 rounded-xl border border-[#141414]/15 bg-[#F6F2E9] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#141414]/12 bg-[#EDE6D6]/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#141414]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#B8332A]" />
          <span>
            {type === 'projectile-incline'
              ? 'Interactive Lab: Projectile & Incline'
              : 'Interactive Lab: Four-Bar Linkage'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {type === 'projectile-incline' && (
            <div className="flex rounded-full border border-[#141414]/20 bg-[#FBF9F4] p-0.5 text-[10px] font-mono-tech">
              <button
                type="button"
                onClick={() => setMode('projectile')}
                className={`px-2.5 py-0.5 rounded-full ${
                  mode === 'projectile' ? 'bg-[#141414] text-[#F6F2E9]' : 'text-[#57524A]'
                }`}
              >
                Projectile
              </button>
              <button
                type="button"
                onClick={() => setMode('incline')}
                className={`px-2.5 py-0.5 rounded-full ${
                  mode === 'incline' ? 'bg-[#141414] text-[#F6F2E9]' : 'text-[#57524A]'
                }`}
              >
                Rough Incline
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech bg-[#141414] text-[#F6F2E9]"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setResetTick((t) => t + 1);
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4]"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      <div className="p-3">
        <canvas
          ref={canvasRef}
          width={640}
          height={230}
          className="w-full h-auto rounded-lg border border-[#141414]/12"
        />
      </div>

      <div className="px-4 py-3 border-t border-[#141414]/12 bg-[#EDE6D6]/35 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono-tech">
        {type === 'projectile-incline' && mode === 'projectile' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Speed u</span>
                <span className="text-[#B8332A]">{speed} m/s</span>
              </div>
              <input type="range" min={15} max={45} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Angle θ</span>
                <span className="text-[#B8332A]">{angle}°</span>
              </div>
              <input type="range" min={15} max={75} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <div className="flex items-center text-[11px] text-[#57524A]">
              g = 10 m/s² (Exam Standard)
            </div>
          </>
        )}

        {type === 'projectile-incline' && mode === 'incline' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Incline θ</span>
                <span className="text-[#B8332A]">{angle}°</span>
              </div>
              <input type="range" min={15} max={50} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>Friction μ_k</span>
                <span className="text-[#B8332A]">{muK.toFixed(2)}</span>
              </div>
              <input type="range" min={0} max={0.6} step={0.05} value={muK} onChange={(e) => setMuK(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <div className="flex items-center text-[11px] text-[#57524A]">
              a = g(sinθ − μ_k cosθ)
            </div>
          </>
        )}

        {type === 'four-bar' && (
          <>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>AB (Input)</span>
                <span className="text-[#B8332A]">{ab} cm</span>
              </div>
              <input type="range" min={2} max={8} value={ab} onChange={(e) => setAb(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>BC / CD</span>
                <span className="text-[#B8332A]">{bc}/{cd} cm</span>
              </div>
              <input type="range" min={4} max={10} value={bc} onChange={(e) => setBc(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between">
                <span>DA (Ground)</span>
                <span className="text-[#B8332A]">{da} cm</span>
              </div>
              <input type="range" min={4} max={10} value={da} onChange={(e) => setDa(Number(e.target.value))} className="w-full accent-[#141414]" />
            </label>
          </>
        )}
      </div>
    </div>
  );
};
