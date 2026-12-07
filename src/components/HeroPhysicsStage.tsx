import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, Hand, Pause, Play, Sparkles } from 'lucide-react';
import { HERO_FLOATING_EQUATIONS } from '../data/physicsData';
import { renderKatex } from './EquationRenderer';

interface HeroPhysicsStageProps {
  onExploreClick: () => void;
}

interface EquationBody {
  id: string;
  baseX: number; // percentage 0..100
  baseY: number; // percentage 0..100
  ox: number; // pixel offset x
  oy: number; // pixel offset y
  vx: number;
  vy: number;
  phase: number;
  depth: number;
}

interface HalftoneParticle {
  x: number;
  y: number;
  bx: number;
  by: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

export const HeroPhysicsStage: React.FC<HeroPhysicsStageProps> = ({ onExploreClick }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eqRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [isCaught, setIsCaught] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [reducedDensity, setReducedDensity] = useState(false);

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  // Pre-render KaTeX HTML once for 60fps transform-only updates
  const renderedEquations = useMemo(() => {
    const anchors = [
      { bx: 9, by: 16 },
      { bx: 84, by: 15 },
      { bx: 14, by: 36 },
      { bx: 82, by: 34 },
      { bx: 7, by: 62 },
      { bx: 87, by: 58 },
      { bx: 18, by: 82 },
      { bx: 78, by: 80 },
      { bx: 31, by: 14 },
      { bx: 66, by: 13 },
      { bx: 28, by: 73 },
      { bx: 68, by: 70 },
      { bx: 48, by: 86 },
      { bx: 52, by: 11 },
    ];

    return HERO_FLOATING_EQUATIONS.map((eq, idx) => ({
      ...eq,
      html: renderKatex(eq.latex, false),
      anchor: anchors[idx % anchors.length],
    }));
  }, []);

  const bodiesRef = useRef<EquationBody[]>(
    renderedEquations.map((eq, idx) => ({
      id: eq.id,
      baseX: eq.anchor.bx,
      baseY: eq.anchor.by,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      phase: idx * 0.9,
      depth: eq.depth,
    }))
  );

  // Trigger radial scatter impulse across all equations & halftone particles
  const triggerScatterWave = (strength = 1) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const cx = rect.width * 0.5;
    const cy = rect.height * 0.52;

    bodiesRef.current.forEach((b) => {
      const px = (b.baseX / 100) * rect.width;
      const py = (b.baseY / 100) * rect.height;
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.max(40, Math.hypot(dx, dy));
      const impulse = (520 / dist) * 14 * strength;
      b.vx += (dx / dist) * impulse + (Math.random() - 0.5) * 4;
      b.vy += (dy / dist) * impulse + (Math.random() - 0.5) * 4;
    });
  };

  const handleToggleCatch = () => {
    setIsCaught((prev) => {
      const next = !prev;
      triggerScatterWave(next ? 1.35 : 0.85);
      return next;
    });
  };

  // 60fps physics loop for floating equations + halftone particle canvas
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let particles: HalftoneParticle[] = [];

    const initParticles = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      canvas.width = W;
      canvas.height = H;
      const count = reducedDensity ? 36 : 92;
      particles = Array.from({ length: count }, () => {
        const bx = Math.random() * W;
        const by = Math.random() * H;
        return {
          x: bx,
          y: by,
          bx,
          by,
          vx: 0,
          vy: 0,
          r: 1.2 + Math.random() * 2.1,
          alpha: 0.08 + Math.random() * 0.16,
        };
      });
    };

    initParticles();
    window.addEventListener('resize', initParticles);

    let t = 0;
    const step = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const ptr = pointerRef.current;

      if (!motionPaused) {
        t += 0.016;
      }

      // 1. Update halftone scatter particles
      for (const p of particles) {
        if (!motionPaused) {
          const driftX = Math.sin(t * 0.7 + p.by * 0.01) * 6;
          const driftY = Math.cos(t * 0.6 + p.bx * 0.01) * 6;
          const targetX = p.bx + driftX;
          const targetY = p.by + driftY;

          if (ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 130 && dist > 1) {
              const force = ((130 - dist) / 130) * 2.4;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx += (targetX - p.x) * 0.045;
          p.vy += (targetY - p.y) * 0.045;
          p.vx *= 0.86;
          p.vy *= 0.86;
          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.fillStyle = `rgba(20, 20, 20, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Update floating equation bodies
      bodiesRef.current.forEach((b, idx) => {
        const el = eqRefs.current[idx];
        if (!el) return;

        if (!motionPaused) {
          const px = (b.baseX / 100) * W + b.ox;
          const py = (b.baseY / 100) * H + b.oy;

          // Cursor repulsion
          if (ptr.active) {
            const dx = px - ptr.x;
            const dy = py - ptr.y;
            const dist = Math.hypot(dx, dy);
            const radius = 155;
            if (dist < radius && dist > 1) {
              const push = ((radius - dist) / radius) * 2.8 * b.depth;
              b.vx += (dx / dist) * push;
              b.vy += (dy / dist) * push;
            }
          }

          // Subtle parallax + harmonic drift
          const parX = ptr.active ? ((ptr.x - W / 2) / W) * -18 * b.depth : 0;
          const parY = ptr.active ? ((ptr.y - H / 2) / H) * -14 * b.depth : 0;
          const targetOx = parX + Math.sin(t * 0.9 + b.phase) * 9 * b.depth;
          const targetOy = parY + Math.cos(t * 0.75 + b.phase) * 8 * b.depth;

          // Spring back + damping
          b.vx += (targetOx - b.ox) * 0.045;
          b.vy += (targetOy - b.oy) * 0.045;
          b.vx *= 0.87;
          b.vy *= 0.87;
          b.ox += b.vx;
          b.oy += b.vy;
        }

        el.style.transform = `translate3d(${b.ox.toFixed(2)}px, ${b.oy.toFixed(2)}px, 0)`;
      });

      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', initParticles);
    };
  }, [motionPaused, reducedDensity]);

  const visibleCount = reducedDensity ? 7 : renderedEquations.length;

  return (
    <section
      ref={stageRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative min-h-[88vh] w-full parchment-grid border-b border-[#141414]/15 overflow-hidden flex flex-col justify-between select-none"
    >
      {/* Dynamic Halftone Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full z-0"
      />

      {/* Soft Radial Parchment Vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(251,249,244,0.65) 0%, rgba(246,242,233,0.15) 55%, rgba(237,230,214,0.55) 100%)',
        }}
      />

      {/* Floating & Scattering Physics Equations Layer */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {renderedEquations.slice(0, visibleCount).map((eq, idx) => (
          <div
            key={eq.id}
            ref={(el) => {
              eqRefs.current[idx] = el;
            }}
            style={{
              left: `${eq.anchor.bx}%`,
              top: `${eq.anchor.by}%`,
              opacity: 0.35 + eq.depth * 0.5,
              fontSize: `${0.78 + eq.depth * 0.34}rem`,
            }}
            className="hidden sm:block absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md border border-[#141414]/10 bg-[#FBF9F4]/75 backdrop-blur-[2px] text-[#141414] shadow-xs will-change-transform"
          >
            <span dangerouslySetInnerHTML={{ __html: eq.html }} />
          </div>
        ))}
      </div>

      {/* Top Comfort Controls */}
      <div className="relative z-20 max-w-6xl w-full mx-auto px-5 pt-5 flex items-center justify-between">
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#57524A]">
          Plate I • Classical Mechanics &amp; Gravitation
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMotionPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4]/90 hover:bg-[#141414] hover:text-[#F6F2E9] transition-colors"
          >
            {motionPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
            {motionPaused ? 'Resume Motion' : 'Pause Motion'}
          </button>
          <button
            type="button"
            onClick={() => setReducedDensity((d) => !d)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono-tech border border-[#141414]/20 bg-[#FBF9F4]/90 hover:bg-[#141414] hover:text-[#F6F2E9] transition-colors"
          >
            <Sparkles className="w-3 h-3" />
            {reducedDensity ? 'Full Density' : 'Calm Density'}
          </button>
        </div>
      </div>

      {/* Centerpiece Editorial Composition: Title + Hand Catching Apple */}
      <div className="relative z-20 max-w-5xl w-full mx-auto px-5 py-6 flex flex-col items-center text-center">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#B8332A] mb-2">
          Principia • Interactive Physics Monograph
        </p>
        <h1 className="font-serif-display text-4xl sm:text-6xl md:text-[4.25rem] font-semibold tracking-tight leading-[1.03] text-[#141414] max-w-3xl">
          Gravity, Motion &amp; the{' '}
          <span className="italic font-medium text-[#B8332A]">Moment of Catch</span>
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#57524A] max-w-xl leading-relaxed">
          Move your cursor to scatter the field of equations, or trigger the catch below to watch momentum transfer into rest.
        </p>

        {/* Interactive Hand + Falling/Caught Apple SVG Stage */}
        <div
          onClick={handleToggleCatch}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleToggleCatch();
          }}
          title="Click to Catch or Release the Apple"
          className="relative mt-4 w-[310px] sm:w-[370px] h-[250px] sm:h-[280px] cursor-pointer group"
        >
          {/* Halftone Halo behind Apple & Hand */}
          <div className="absolute inset-6 rounded-full halftone-dots opacity-45 group-hover:opacity-65 transition-opacity" />

          <svg
            viewBox="0 0 380 290"
            className="relative w-full h-full overflow-visible drop-shadow-[0_14px_24px_rgba(20,20,20,0.08)]"
          >
            {/* Architectural measurement ticks */}
            <line
              x1="40"
              y1="255"
              x2="340"
              y2="255"
              stroke="#141414"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="3 4"
            />
            <line
              x1="190"
              y1="20"
              x2="190"
              y2="255"
              stroke="#141414"
              strokeOpacity="0.12"
              strokeWidth="1"
              strokeDasharray="2 5"
            />

            {/* Force / Gravity vector annotation */}
            <g
              className="transition-all duration-500"
              style={{
                opacity: isCaught ? 0.35 : 0.85,
                transform: isCaught ? 'translateY(10px)' : 'translateY(0px)',
              }}
            >
              <line x1="252" y1="54" x2="252" y2="112" stroke="#B8332A" strokeWidth="1.5" />
              <polygon points="252,118 248,109 256,109" fill="#B8332A" />
              <text
                x="262"
                y="88"
                fill="#B8332A"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                F = mg
              </text>
            </g>

            {/* THE PAINTERLY RED APPLE (drops smoothly into palm on catch) */}
            <g
              className="transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: isCaught ? 'translate(0px, 68px) scale(0.96)' : 'translate(0px, 0px)',
              }}
            >
              {/* Soft shadow on palm when caught */}
              <ellipse
                cx="190"
                cy="126"
                rx={isCaught ? 26 : 16}
                ry={isCaught ? 7 : 4}
                fill="#141414"
                fillOpacity={isCaught ? 0.16 : 0.05}
                className="transition-all duration-500"
              />
              {/* Apple body */}
              <path
                d="M190,54 C174,47 154,57 152,79 C150,104 168,123 183,122 C187,122 189,120 190,120 C191,120 193,122 197,122 C212,123 230,104 228,79 C226,57 206,47 190,54 Z"
                fill="#B8332A"
                stroke="#141414"
                strokeWidth="2"
              />
              {/* Painterly highlight & etching lines */}
              <path
                d="M167,68 C162,77 162,92 168,103"
                fill="none"
                stroke="#FBF9F4"
                strokeOpacity="0.55"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M214,72 C218,83 216,97 210,106"
                fill="none"
                stroke="#141414"
                strokeOpacity="0.28"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Stem & Leaf */}
              <path
                d="M190,55 C190,44 194,37 199,34"
                fill="none"
                stroke="#141414"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M193,43 C203,35 215,38 214,47 C206,50 197,48 193,43 Z"
                fill="#5E714B"
                stroke="#141414"
                strokeWidth="1.5"
              />
            </g>

            {/* CLASSICAL ANATOMICAL HAND REACHING UP TO CATCH */}
            <g
              className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: isCaught ? 'translateY(6px)' : 'translateY(0px)',
              }}
            >
              {/* Wrist & Forearm */}
              <path
                d="M158,275 L162,226 C152,216 144,202 142,188 L136,158 C134,151 143,147 148,154 L158,176 L160,145 C160,138 170,138 171,146 L174,174 L182,138 C183,131 193,131 194,139 L194,175 L204,142 C206,135 216,137 215,145 L210,178 L225,158 C230,152 239,157 235,165 L218,198 C214,212 206,222 202,229 L204,275 Z"
                fill="#EFE8D8"
                stroke="#141414"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* Classical engraving shading lines on palm & wrist */}
              <path
                d="M167,232 C178,236 190,236 198,231 M164,205 C176,210 193,210 205,204 M168,244 L196,244 M167,252 L197,252 M166,260 L198,260"
                fill="none"
                stroke="#141414"
                strokeOpacity="0.32"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Fingers curling inward when caught */}
              <path
                d={
                  isCaught
                    ? 'M148,162 C152,149 162,147 168,158'
                    : 'M158,176 L160,145'
                }
                fill="none"
                stroke="#141414"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d={
                  isCaught
                    ? 'M216,172 C226,162 232,155 224,148'
                    : 'M210,178 L225,158'
                }
                fill="none"
                stroke="#141414"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>
          </svg>
        </div>

        {/* Primary Actions */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleToggleCatch}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] bg-[#141414] text-[#F6F2E9] hover:bg-[#B8332A] transition-colors shadow-sm"
          >
            <Hand className="w-3.5 h-3.5" />
            {isCaught ? 'Release Apple' : 'Catch Apple'}
          </button>

          <button
            type="button"
            onClick={onExploreClick}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] border border-[#141414]/25 bg-[#FBF9F4]/90 text-[#141414] hover:border-[#141414] transition-colors"
          >
            Explore Chapters
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Editorial Ticker / Legend */}
      <div className="relative z-20 max-w-6xl w-full mx-auto px-5 pb-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-[#57524A]">
        <span>State: {isCaught ? 'EQUILIBRIUM (F_hand = mg)' : 'FREE FALL (a = -g)'}</span>
        <span>Hover equations to repel • Click stage to scatter</span>
      </div>
    </section>
  );
};
