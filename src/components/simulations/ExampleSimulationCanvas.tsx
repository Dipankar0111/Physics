import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal, StepForward } from 'lucide-react';
import type { WorkedExample } from '../../data/physicsTypes';
import { drawParchmentGrid, type SimParams } from './simHelpers';
import { renderUnit1to8 } from './simUnits1to8';
import { renderUnit9to16 } from './simUnits9to16';

interface SliderMeta {
  key: keyof SimParams;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

interface UnitSimConfig {
  title: string;
  defaults: SimParams;
  sliders: SliderMeta[];
}

const UNIT_SIM_CONFIGS: Record<string, UnitSimConfig> = {
  'unit-01': {
    title: 'Pendulum & Error Propagation Lab',
    defaults: { p1: 1.0, p2: 10.0, p3: 1.0, p4: 2.0 },
    sliders: [
      { key: 'p1', label: 'Length L', unit: 'm', min: 0.4, max: 2.2, step: 0.1 },
      { key: 'p3', label: 'ΔL/L Error', unit: '%', min: 0.5, max: 5.0, step: 0.5 },
      { key: 'p4', label: 'ΔT/T Error', unit: '%', min: 0.5, max: 5.0, step: 0.5 },
    ],
  },
  'unit-02': {
    title: 'Projectile Trajectory Lab',
    defaults: { p1: 20, p2: 30, p3: 10, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Launch Speed u', unit: 'm/s', min: 10, max: 40, step: 1 },
      { key: 'p2', label: 'Angle θ', unit: '°', min: 15, max: 75, step: 5 },
      { key: 'p3', label: 'Gravity g', unit: 'm/s²', min: 5, max: 15, step: 0.5 },
    ],
  },
  'unit-03': {
    title: 'Accelerating Elevator FBD Lab',
    defaults: { p1: 60, p2: 2.0, p3: 10, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Mass m', unit: 'kg', min: 30, max: 100, step: 5 },
      { key: 'p2', label: 'Elevator a', unit: 'm/s²', min: -5, max: 6, step: 0.5 },
      { key: 'p3', label: 'Gravity g', unit: 'm/s²', min: 9.8, max: 10, step: 0.2 },
    ],
  },
  'unit-04': {
    title: 'Inclined Plane Friction Lab',
    defaults: { p1: 5, p2: 37, p3: 0.8, p4: 0.5 },
    sliders: [
      { key: 'p2', label: 'Incline θ', unit: '°', min: 15, max: 55, step: 1 },
      { key: 'p3', label: 'Static μ_s', unit: '', min: 0.2, max: 1.0, step: 0.05 },
      { key: 'p4', label: 'Kinetic μ_k', unit: '', min: 0.1, max: 0.8, step: 0.05 },
    ],
  },
  'unit-05': {
    title: 'Banked Road & Centripetal Lab',
    defaults: { p1: 40, p2: 45, p3: 20, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Radius r', unit: 'm', min: 20, max: 80, step: 5 },
      { key: 'p2', label: 'Bank Angle θ', unit: '°', min: 15, max: 60, step: 5 },
      { key: 'p3', label: 'Car Speed v', unit: 'm/s', min: 10, max: 35, step: 1 },
    ],
  },
  'unit-06': {
    title: 'Ramp-to-Spring Energy Lab',
    defaults: { p1: 2, p2: 5, p3: 200, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Mass m', unit: 'kg', min: 1, max: 6, step: 0.5 },
      { key: 'p2', label: 'Ramp Height h', unit: 'm', min: 1, max: 8, step: 0.5 },
      { key: 'p3', label: 'Spring k', unit: 'N/m', min: 100, max: 600, step: 25 },
    ],
  },
  'unit-07': {
    title: 'CoM & Shell Explosion Lab',
    defaults: { p1: 2, p2: 4, p3: 10, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Stopped m₁', unit: 'kg', min: 1, max: 5, step: 0.5 },
      { key: 'p2', label: 'Moving m₂', unit: 'kg', min: 1, max: 6, step: 0.5 },
      { key: 'p3', label: 'Initial u', unit: 'm/s', min: 4, max: 16, step: 1 },
    ],
  },
  'unit-08': {
    title: '1D Collision & Restitution Lab',
    defaults: { p1: 2, p2: 2, p3: 6, p4: 0.5 },
    sliders: [
      { key: 'p1', label: 'Mass m₁', unit: 'kg', min: 1, max: 6, step: 0.5 },
      { key: 'p3', label: 'Speed u₁', unit: 'm/s', min: 2, max: 10, step: 1 },
      { key: 'p4', label: 'Restitution e', unit: '', min: 0, max: 1, step: 0.1 },
    ],
  },
  'unit-09': {
    title: 'Pure Rolling Kinetic Energy Lab',
    defaults: { p1: 5, p2: 4, p3: 0.4, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Mass M', unit: 'kg', min: 1, max: 10, step: 0.5 },
      { key: 'p2', label: 'Speed v_cm', unit: 'm/s', min: 1, max: 8, step: 0.5 },
      { key: 'p3', label: 'Shape k²/R²', unit: '', min: 0.4, max: 1.0, step: 0.1 },
    ],
  },
  'unit-10': {
    title: 'Lower vs Higher Kinematic Pairs Lab',
    defaults: { p1: 1.5, p2: 0, p3: 0, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Drive Speed', unit: 'rad/s', min: 0.5, max: 3.5, step: 0.25 },
    ],
  },
  'unit-11': {
    title: 'Kutzbach Planar Mobility Lab',
    defaults: { p1: 6, p2: 7, p3: 0, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Links L', unit: '', min: 4, max: 8, step: 1 },
      { key: 'p2', label: 'Lower Pairs J₁', unit: '', min: 4, max: 10, step: 1 },
      { key: 'p3', label: 'Higher Pairs J₂', unit: '', min: 0, max: 2, step: 1 },
    ],
  },
  'unit-12': {
    title: '4-Bar Grashof Linkage Lab',
    defaults: { p1: 3, p2: 7, p3: 6, p4: 8 },
    sliders: [
      { key: 'p1', label: 'AB (Crank)', unit: 'cm', min: 2, max: 8, step: 1 },
      { key: 'p2', label: 'BC (Coupler)', unit: 'cm', min: 4, max: 10, step: 1 },
      { key: 'p4', label: 'DA (Ground)', unit: 'cm', min: 4, max: 10, step: 1 },
    ],
  },
  'unit-13': {
    title: 'Slider-Crank R2T Stroke Lab',
    defaults: { p1: 0.1, p2: 0.5, p3: 0, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Crank r', unit: 'm', min: 0.05, max: 0.2, step: 0.01 },
      { key: 'p2', label: 'Rod l', unit: 'm', min: 0.3, max: 0.8, step: 0.05 },
    ],
  },
  'unit-14': {
    title: 'Gear Train & Cycloidal Cam Lab',
    defaults: { p1: 20, p2: 40, p3: 1200, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Driver Teeth', unit: '', min: 12, max: 40, step: 2 },
      { key: 'p2', label: 'Driven Teeth', unit: '', min: 20, max: 60, step: 2 },
      { key: 'p3', label: 'Input RPM', unit: '', min: 300, max: 2400, step: 100 },
    ],
  },
  'unit-15': {
    title: 'Transmission Angle Synthesis Lab',
    defaults: { p1: 45, p2: 0, p3: 0, p4: 0 },
    sliders: [
      { key: 'p1', label: 'Min Angle μ_min', unit: '°', min: 20, max: 65, step: 5 },
    ],
  },
  'unit-16': {
    title: 'Tensile Steel Wire Elasticity Lab',
    defaults: { p1: 2, p2: 100, p3: 200, p4: 1 },
    sliders: [
      { key: 'p1', label: 'Length L', unit: 'm', min: 1, max: 5, step: 0.5 },
      { key: 'p2', label: 'Load F', unit: 'N', min: 50, max: 350, step: 25 },
      { key: 'p3', label: 'Modulus E', unit: 'GPa', min: 70, max: 250, step: 10 },
    ],
  },
};

interface ExampleSimulationCanvasProps {
  unitId: string;
  workedExample?: WorkedExample;
}

export const ExampleSimulationCanvas: React.FC<ExampleSimulationCanvasProps> = ({
  unitId,
  workedExample,
}) => {
  const config = UNIT_SIM_CONFIGS[unitId] || UNIT_SIM_CONFIGS['unit-02'];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [params, setParams] = useState<SimParams>(config.defaults);
  const [isPlaying, setIsPlaying] = useState(true);
  const timeRef = useRef(0);

  // Reset to worked-example exact defaults whenever unit changes
  useEffect(() => {
    setParams(config.defaults);
    timeRef.current = 0;
    setIsPlaying(true);
  }, [unitId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (isPlaying) {
        timeRef.current += dt;
      }

      const W = canvas.width;
      const H = canvas.height;
      drawParchmentGrid(ctx, W, H);

      const num = parseInt(unitId.replace('unit-', ''), 10);
      if (num <= 8) {
        renderUnit1to8(unitId, ctx, W, H, timeRef.current, params);
      } else {
        renderUnit9to16(unitId, ctx, W, H, timeRef.current, params);
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [unitId, params, isPlaying]);

  return (
    <div className="rounded-xl border border-[#141414]/15 bg-[#F6F2E9] overflow-hidden">
      {/* Header & Playback Controls */}
      <div className="px-4 py-2.5 border-b border-[#141414]/12 bg-[#EDE6D6]/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#141414]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#B8332A]" />
          <span>{config.title}</span>
        </div>

        <div className="flex items-center gap-1.5">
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
              setIsPlaying(false);
              timeRef.current += 0.12;
            }}
            title="Step forward 0.12s"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4] hover:border-[#141414]"
          >
            <StepForward className="w-3 h-3" />
            Step
          </button>

          <button
            type="button"
            onClick={() => {
              setParams(config.defaults);
              timeRef.current = 0;
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4] hover:border-[#141414]"
          >
            <RotateCcw className="w-3 h-3" />
            Reset to Example
          </button>
        </div>
      </div>

      {/* Live Canvas */}
      <div className="p-3">
        <canvas
          ref={canvasRef}
          width={640}
          height={225}
          className="w-full h-auto rounded-lg border border-[#141414]/12"
        />
      </div>

      {/* Parameter Sliders */}
      <div className="px-4 py-3 border-t border-[#141414]/12 bg-[#EDE6D6]/35 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono-tech">
        {config.sliders.map((sl) => (
          <label key={sl.key} className="space-y-1">
            <div className="flex justify-between">
              <span className="text-[#141414]">{sl.label}</span>
              <span className="text-[#B8332A] font-semibold">
                {params[sl.key]} {sl.unit}
              </span>
            </div>
            <input
              type="range"
              min={sl.min}
              max={sl.max}
              step={sl.step}
              value={params[sl.key]}
              onChange={(e) =>
                setParams((prev) => ({ ...prev, [sl.key]: Number(e.target.value) }))
              }
              className="w-full accent-[#141414]"
            />
          </label>
        ))}
      </div>

      {workedExample && (
        <div className="px-4 py-2 border-t border-[#141414]/10 bg-[#FBF9F4] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#57524A]">
          <span>Pre-loaded: {workedExample.title}</span>
          <span className="text-[#141414]">Use sliders above to test variations</span>
        </div>
      )}
    </div>
  );
};
