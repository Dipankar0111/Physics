import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SlidersHorizontal, StepForward } from 'lucide-react';
import type { SubTopicSimConfig, WorkedExample } from '../../data/physicsTypes';
import { drawParchmentGrid, type SimParams } from './simHelpers';
import { renderUnit1to8 } from './simUnits1to8';
import { renderUnit9to16 } from './simUnits9to16';
import { renderPartASim } from './simRenderersA';
import { renderPartBSim } from './simRenderersB';

interface TopicExampleSimulatorProps {
  simConfig: SubTopicSimConfig;
  workedExample?: WorkedExample;
}

export const TopicExampleSimulator: React.FC<TopicExampleSimulatorProps> = ({
  simConfig,
  workedExample,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [params, setParams] = useState<SimParams>(simConfig.defaults);
  const [isPlaying, setIsPlaying] = useState(true);
  const timeRef = useRef(0);

  // Reset to solved example defaults whenever sub-topic changes
  useEffect(() => {
    setParams(simConfig.defaults);
    timeRef.current = 0;
    setIsPlaying(true);
  }, [simConfig]);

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

      const t = timeRef.current;
      const k = simConfig.kind;

      // Try specialized sub-topic renderers first, then unit-level renderers
      const handledA = renderPartASim(k, ctx, W, H, t, params);
      const handledB = !handledA && renderPartBSim(k, ctx, W, H, t, params);

      if (!handledA && !handledB) {
        if (k === 'projectile') renderUnit1to8('unit-02', ctx, W, H, t, params);
        else if (k === 'incline-friction') renderUnit1to8('unit-04', ctx, W, H, t, params);
        else if (k === 'circular-orbit') renderUnit1to8('unit-05', ctx, W, H, t, params);
        else if (k === 'collision-1d') renderUnit1to8('unit-08', ctx, W, H, t, params);
        else if (k === 'pure-rolling') renderUnit9to16('unit-09', ctx, W, H, t, params);
        else if (k === 'joint-explorer') renderUnit9to16('unit-10', ctx, W, H, t, params);
        else if (k === 'dof-builder') renderUnit9to16('unit-11', ctx, W, H, t, params);
        else if (k === 'four-bar') renderUnit9to16('unit-12', ctx, W, H, t, params);
        else if (k === 'slider-crank') renderUnit9to16('unit-13', ctx, W, H, t, params);
        else if (k === 'gear-train') renderUnit9to16('unit-14', ctx, W, H, t, params);
        else if (k === 'cam-profile') renderUnit9to16('unit-14', ctx, W, H, t, params);
        else if (k === 'synthesis-tracer') renderUnit9to16('unit-15', ctx, W, H, t, params);
      }

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [simConfig.kind, params, isPlaying]);

  return (
    <div className="rounded-xl border border-[#141414]/15 bg-[#F6F2E9] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#141414]/12 bg-[#EDE6D6]/60 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#141414]">
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#B8332A]" />
          <span>{simConfig.title}</span>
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
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4] hover:border-[#141414]"
          >
            <StepForward className="w-3 h-3" />
            Step
          </button>

          <button
            type="button"
            onClick={() => {
              setParams(simConfig.defaults);
              timeRef.current = 0;
              setIsPlaying(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4] hover:border-[#141414]"
          >
            <RotateCcw className="w-3 h-3" />
            Reset to Solved Example
          </button>
        </div>
      </div>

      <div className="p-3">
        <canvas
          ref={canvasRef}
          width={640}
          height={225}
          className="w-full h-auto rounded-lg border border-[#141414]/12"
        />
      </div>

      {simConfig.sliders.length > 0 && (
        <div className="px-4 py-3 border-t border-[#141414]/12 bg-[#EDE6D6]/35 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono-tech">
          {simConfig.sliders.map((sl) => (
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
      )}

      {workedExample && (
        <div className="px-4 py-2 border-t border-[#141414]/10 bg-[#FBF9F4] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#57524A]">
          <span>Pre-loaded: {workedExample.title}</span>
          <span className="text-[#141414]">Adjust sliders to test variations live</span>
        </div>
      )}
    </div>
  );
};
