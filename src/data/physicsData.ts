export * from './physicsTypes';
import type { FloatingHeroEquation, PhysicsDataset } from './physicsTypes';
import { PART_A_CHAPTERS } from './partAData';
import { PART_B_CHAPTERS } from './partBData';
import { PART_C_CHAPTERS } from './partCData';
import { REVISION_EQUATIONS } from './revisionEquations';

export const HERO_FLOATING_EQUATIONS: FloatingHeroEquation[] = [
  { id: 'h1', latex: 'F = ma', label: 'Newton’s Second Law', domain: 'Unit 03', depth: 0.95 },
  { id: 'h2', latex: 'g = 10\\,\\text{m/s}^2', label: 'Gravity (Exam Standard)', domain: 'Unit 02', depth: 0.72 },
  { id: 'h3', latex: 'N = mg\\cos\\theta', label: 'Normal on Incline', domain: 'Unit 04', depth: 0.88 },
  { id: 'h4', latex: 's = ut + \\tfrac{1}{2}at^2', label: 'Uniform Acceleration', domain: 'Unit 02', depth: 0.82 },
  { id: 'h5', latex: 'F_c = \\dfrac{mv^2}{r}', label: 'Centripetal Force', domain: 'Unit 05', depth: 0.76 },
  { id: 'h6', latex: 'I = I_{\\text{cm}} + Md^2', label: 'Parallel Axis Theorem', domain: 'Unit 09', depth: 0.85 },
  { id: 'h7', latex: 'M = 3(n-1) - 2J_1 - J_2', label: 'Kutzbach Criterion', domain: 'Unit 11', depth: 0.68 },
  { id: 'h8', latex: 'S + L \\le P + Q', label: 'Grashof Criterion', domain: 'Unit 12', depth: 0.90 },
  { id: 'h9', latex: '\\sigma = \\dfrac{F}{A}', label: 'Tensile Stress', domain: 'Unit 16', depth: 0.80 },
  { id: 'h10', latex: 'Y = \\dfrac{\\sigma}{\\varepsilon}', label: 'Young’s Modulus', domain: 'Unit 16', depth: 0.65 },
  { id: 'h11', latex: 'W_{\\text{net}} = \\Delta KE', label: 'Work–Energy Theorem', domain: 'Unit 06', depth: 0.74 },
  { id: 'h12', latex: 'e = \\dfrac{v_2 - v_1}{u_1 - u_2}', label: 'Restitution', domain: 'Unit 08', depth: 0.60 },
  { id: 'h13', latex: 'x_{\\text{COM}} = \\dfrac{\\Sigma m_i x_i}{\\Sigma m_i}', label: 'Centre of Mass', domain: 'Unit 07', depth: 0.70 },
  { id: 'h14', latex: 'r_1\\omega_1 = r_2\\omega_2', label: 'Belt Speed', domain: 'Unit 13', depth: 0.58 },
];

export const APPLIED_PHYSICS_DATA: PhysicsDataset = {
  chapters: [...PART_A_CHAPTERS, ...PART_B_CHAPTERS, ...PART_C_CHAPTERS],
  equations: REVISION_EQUATIONS,
};
