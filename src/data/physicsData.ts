export * from './physicsTypes';
import type { FloatingHeroEquation, PhysicsDataset } from './physicsTypes';
import { UNITS_1_TO_8 } from './units1to8';
import { UNITS_9_TO_16 } from './units9to16';

export const HERO_FLOATING_EQUATIONS: FloatingHeroEquation[] = [
  { id: 'h1', latex: 'F = ma', label: 'Newton’s Second Law', domain: 'Unit 03', depth: 0.95 },
  { id: 'h2', latex: 'g = 10\\,\\text{m/s}^2', label: 'Gravity (Exam Standard)', domain: 'Unit 02', depth: 0.72 },
  { id: 'h3', latex: 'N = mg\\cos\\theta', label: 'Normal on Incline', domain: 'Unit 04', depth: 0.88 },
  { id: 'h4', latex: 's = ut + \\tfrac{1}{2}at^2', label: 'Uniform Acceleration', domain: 'Unit 02', depth: 0.82 },
  { id: 'h5', latex: 'v_{\\min} = \\sqrt{gr}', label: 'Vertical Circle Top', domain: 'Unit 05', depth: 0.76 },
  { id: 'h6', latex: 'I = I_{\\text{cm}} + Md^2', label: 'Parallel Axis Theorem', domain: 'Unit 09', depth: 0.85 },
  { id: 'h7', latex: 'M = 3(L-1) - 2J_1 - J_2', label: 'Kutzbach Criterion', domain: 'Unit 11', depth: 0.68 },
  { id: 'h8', latex: 's + l \\le p + q', label: 'Grashof Criterion', domain: 'Unit 12', depth: 0.90 },
  { id: 'h9', latex: '\\sigma = \\dfrac{F}{A}', label: 'Tensile Stress', domain: 'Unit 16', depth: 0.80 },
  { id: 'h10', latex: 'K = \\dfrac{EA}{L}', label: 'Axial Stiffness', domain: 'Unit 16', depth: 0.65 },
  { id: 'h11', latex: 'W_{\\text{all}} = \\Delta K', label: 'Work–Energy Theorem', domain: 'Unit 06', depth: 0.74 },
  { id: 'h12', latex: 'e = \\dfrac{v_2 - v_1}{u_1 - u_2}', label: 'Restitution', domain: 'Unit 08', depth: 0.60 },
  { id: 'h13', latex: '\\mathbf{r}_{\\text{cm}} = \\dfrac{\\Sigma m_i\\mathbf{r}_i}{\\Sigma m_i}', label: 'Centre of Mass', domain: 'Unit 07', depth: 0.70 },
  { id: 'h14', latex: '\\sqrt{E}/\\rho', label: 'Ashby Beam Index', domain: 'Unit 16', depth: 0.58 },
];

export const APPLIED_PHYSICS_DATA: PhysicsDataset = {
  chapters: [...UNITS_1_TO_8, ...UNITS_9_TO_16],
  equations: [
    {
      id: 'eq-dim-force',
      name: 'Dimensional Formulas (Force, Work, Pressure)',
      latex: '[F] = MLT^{-2}, \\quad [W] = ML^2T^{-2}, \\quad [P] = ML^{-1}T^{-2}',
      domain: 'Unit 01: Math & Units',
      units: 'N, J, Pa',
      symbolLegend: [
        { symbol: 'M, L, T', meaning: 'Mass, Length, Time base dimensions' },
      ],
      intuition: 'Principle of homogeneity requires every additive term to share identical dimensions.',
    },
    {
      id: 'eq-error-prop',
      name: 'Power-Law Error Propagation',
      latex: 'Z = A^p B^q C^r \\implies \\frac{\\Delta Z}{Z} = |p|\\frac{\\Delta A}{A} + |q|\\frac{\\Delta B}{B} + |r|\\frac{\\Delta C}{C}',
      domain: 'Unit 01: Math & Units',
      units: 'dim-less / %',
      symbolLegend: [
        { symbol: 'p, q, r', meaning: 'Exponents of measured variables' },
      ],
      intuition: 'Exponents multiply relative errors; errors always add constructively.',
    },
    {
      id: 'eq-vector-products',
      name: 'Dot & Cross Products',
      latex: '\\mathbf{A}\\cdot\\mathbf{B} = AB\\cos\\theta, \\quad \\mathbf{A}\\times\\mathbf{B} = AB\\sin\\theta\\,\\hat{n}',
      domain: 'Unit 01: Math & Units',
      units: 'Scalar / Vector',
      symbolLegend: [
        { symbol: '\\theta', meaning: 'Angle between vectors A and B' },
      ],
      intuition: 'Dot product extracts parallel projection; cross product extracts perpendicular area/torque.',
    },
    {
      id: 'eq-calculus-kin',
      name: 'Calculus in Kinematics',
      latex: 'v = \\frac{dx}{dt}, \\quad a = \\frac{dv}{dt} = v\\frac{dv}{dx}, \\quad \\Delta x = \\int v\\,dt',
      domain: 'Unit 02: Kinematics',
      units: 'm/s, m/s², m',
      symbolLegend: [
        { symbol: 'dx/dt', meaning: 'Instantaneous slope of x–t graph' },
      ],
      intuition: 'Derivatives measure instantaneous slope; integrals accumulate area under curves.',
    },
    {
      id: 'eq-kinematics-3',
      name: 'Constant-Acceleration Equations',
      latex: 'v = u + at, \\quad s = ut + \\frac{1}{2}at^2, \\quad v^2 = u^2 + 2as',
      domain: 'Unit 02: Kinematics',
      units: 'm, m/s, m/s²',
      symbolLegend: [
        { symbol: 'u, v', meaning: 'Initial and final velocity', unit: 'm/s' },
        { symbol: 's_n', meaning: 'n-th second distance = u + a(n − ½)', unit: 'm' },
      ],
      intuition: 'Valid strictly when acceleration a is constant in magnitude and direction.',
    },
    {
      id: 'eq-projectile',
      name: 'Projectile Motion & Trajectory',
      latex: 'T = \\frac{2u\\sin\\theta}{g}, \\quad R = \\frac{u^2\\sin 2\\theta}{g}, \\quad y = x\\tan\\theta - \\frac{gx^2}{2u^2\\cos^2\\theta}',
      domain: 'Unit 02: Kinematics',
      units: 's, m',
      symbolLegend: [
        { symbol: 'H', meaning: 'Max height = u²sin²θ / (2g)', unit: 'm' },
      ],
      intuition: 'Horizontal velocity stays constant u cos θ while vertical motion obeys free fall.',
    },
    {
      id: 'eq-newton-2',
      name: 'Newton’s Second Law',
      latex: '\\mathbf{F}_{\\text{net}} = \\frac{d\\mathbf{p}}{dt} = m\\mathbf{a}',
      domain: 'Unit 03: NLMs & FBDs',
      units: 'N (kg·m/s²)',
      symbolLegend: [
        { symbol: '\\mathbf{F}_{\\text{net}}', meaning: 'Vector sum of external forces on FBD', unit: 'N' },
      ],
      intuition: 'Isolate one body, resolve along acceleration, and balance ΣF = ma.',
    },
    {
      id: 'eq-pseudo',
      name: 'Non-Inertial Pseudo Force',
      latex: '\\mathbf{F}_{\\text{pseudo}} = -m\\mathbf{a}_{\\text{frame}}',
      domain: 'Unit 03: NLMs & FBDs',
      units: 'N',
      symbolLegend: [
        { symbol: '\\mathbf{a}_{\\text{frame}}', meaning: 'Acceleration of observer frame', unit: 'm/s²' },
      ],
      intuition: 'Always points opposite to the accelerating frame’s acceleration.',
    },
    {
      id: 'eq-incline-friction',
      name: 'Static, Kinetic & Incline Friction',
      latex: '0 \\le f_s \\le \\mu_s N, \\quad f_k = \\mu_k N, \\quad a = g(\\sin\\theta - \\mu_k\\cos\\theta)',
      domain: 'Unit 04: Friction',
      units: 'N, m/s²',
      symbolLegend: [
        { symbol: 'N', meaning: 'Normal reaction = mg cos θ on incline', unit: 'N' },
      ],
      intuition: 'Static friction self-adjusts up to μ_s N; rolling friction is much smaller than sliding.',
    },
    {
      id: 'eq-repose-min',
      name: 'Angle of Repose & Minimum Pull',
      latex: '\\tan\\theta_r = \\mu_s, \\quad F_{\\min} = \\frac{\\mu mg}{\\sqrt{1 + \\mu^2}} \\;(\\tan\\alpha = \\mu)',
      domain: 'Unit 04: Friction',
      units: 'deg, N',
      symbolLegend: [
        { symbol: '\\theta_r', meaning: 'Critical incline angle for impending slip' },
      ],
      intuition: 'Pulling slightly upward at tan α = μ minimizes the force needed to slide a block.',
    },
    {
      id: 'eq-circular',
      name: 'Circular Motion & Vertical Circle',
      latex: 'a_c = \\frac{v^2}{r} = \\omega^2 r, \\quad a = \\sqrt{a_c^2 + a_t^2}, \\quad v_{\\min,\\text{top}} = \\sqrt{gr}',
      domain: 'Unit 05: Circular Motion',
      units: 'm/s², m/s',
      symbolLegend: [
        { symbol: '\\omega', meaning: 'Angular velocity = 2πf', unit: 'rad/s' },
      ],
      intuition: 'Inward centripetal force curves the path; tension vanishes at top when v = √(gr).',
    },
    {
      id: 'eq-banking',
      name: 'Banking of Roads',
      latex: 'v_{\\text{ideal}} = \\sqrt{rg\\tan\\theta}, \\quad v_{\\max} = \\sqrt{rg\\frac{\\mu + \\tan\\theta}{1 - \\mu\\tan\\theta}}',
      domain: 'Unit 05: Circular Motion',
      units: 'm/s',
      symbolLegend: [
        { symbol: '\\theta', meaning: 'Road banking angle' },
      ],
      intuition: 'Tilting the road lets normal reaction supply inward centripetal force.',
    },
    {
      id: 'eq-work-collision',
      name: 'Work–Energy Theorem & Restitution',
      latex: 'W_{\\text{all}} = \\Delta K, \\quad K = \\frac{1}{2}mv^2, \\quad e = \\frac{v_2 - v_1}{u_1 - u_2}',
      domain: 'Unit 06 & 08: Energy & Collisions',
      units: 'J, dim-less',
      symbolLegend: [
        { symbol: 'e', meaning: 'Restitution (1 elastic, 0 perfectly inelastic)' },
      ],
      intuition: 'Net work equals change in KE; e measures relative separation speed to approach speed.',
    },
    {
      id: 'eq-energy-cons',
      name: 'Mechanical Energy & Springs',
      latex: 'K_i + U_i + W_{\\text{nc}} = K_f + U_f, \\quad U_s = \\frac{1}{2}kx^2, \\quad F = -\\frac{dU}{dx}',
      domain: 'Unit 06 & 08: Energy & Collisions',
      units: 'J, N',
      symbolLegend: [
        { symbol: 'W_{\\text{nc}}', meaning: 'Work by non-conservative forces (e.g. friction)', unit: 'J' },
      ],
      intuition: 'Total mechanical energy is conserved whenever only gravity and springs do work.',
    },
    {
      id: 'eq-com',
      name: 'Centre of Mass & Cavity Formula',
      latex: '\\mathbf{r}_{\\text{cm}} = \\frac{\\Sigma m_i\\mathbf{r}_i}{\\Sigma m_i}, \\quad x_{\\text{cm}} = \\frac{m_1 x_1 - m_2 x_2}{m_1 - m_2}, \\quad \\mathbf{P}_{\\text{sys}} = M\\mathbf{v}_{\\text{cm}}',
      domain: 'Unit 07: CoM & Momentum',
      units: 'm, kg·m/s',
      symbolLegend: [
        { symbol: 'm_2', meaning: 'Cutout cavity mass treated as negative' },
      ],
      intuition: 'When external force is zero, COM velocity stays constant regardless of internal explosions.',
    },
    {
      id: 'eq-collision-1d',
      name: '1D General Head-On Collision',
      latex: 'v_1 = \\frac{(m_1 - e m_2)u_1 + (1+e)m_2 u_2}{m_1 + m_2}',
      domain: 'Unit 06 & 08: Energy & Collisions',
      units: 'm/s',
      symbolLegend: [
        { symbol: 'u_1, u_2', meaning: 'Pre-impact velocities along line of impact', unit: 'm/s' },
      ],
      intuition: 'Combines linear momentum conservation with Newton’s restitution law.',
    },
    {
      id: 'eq-torque',
      name: 'Torque & Rotational Dynamics',
      latex: '\\boldsymbol{\\tau} = \\mathbf{r}\\times\\mathbf{F}, \\quad \\tau_{\\text{net}} = I\\alpha, \\quad L = I\\omega',
      domain: 'Unit 09: Rotational Motion',
      units: 'N·m, kg·m²/s',
      symbolLegend: [
        { symbol: 'I', meaning: 'Moment of Inertia = ∫r² dm', unit: 'kg·m²' },
      ],
      intuition: 'Torque is the rotational analogue of force; Iα mirrors F = ma.',
    },
    {
      id: 'eq-moi',
      name: 'Parallel & Perpendicular Axis Theorems',
      latex: 'I = I_{\\text{cm}} + Md^2, \\quad I_z = I_x + I_y',
      domain: 'Unit 09: Rotational Motion',
      units: 'kg·m²',
      symbolLegend: [
        { symbol: 'd', meaning: 'Distance from centroidal axis', unit: 'm' },
      ],
      intuition: 'Disc rim MOI = 3/2 MR²; thin ring diameter MOI = ½MR².',
    },
    {
      id: 'eq-rolling',
      name: 'Pure Rolling & Biker Lean',
      latex: 'K_{\\text{total}} = \\frac{1}{2}Mv_{\\text{cm}}^2\\left(1 + \\frac{k^2}{R^2}\\right), \\quad \\tan\\theta = \\frac{v^2}{rg}',
      domain: 'Unit 09: Rotational Motion',
      units: 'J, rad',
      symbolLegend: [
        { symbol: 'k', meaning: 'Radius of gyration √(I/M)', unit: 'm' },
      ],
      intuition: 'Total rolling KE splits cleanly into translational and rotational terms.',
    },
    {
      id: 'eq-mechanisms',
      name: 'Kutzbach & Grübler Mobility',
      latex: 'M = 3(L - 1) - 2J_1 - J_2',
      domain: 'Unit 10–15: Mechanisms & Gears',
      units: 'DOF',
      symbolLegend: [
        { symbol: 'L, J_1, J_2', meaning: 'Links, 1-DoF lower pairs, 2-DoF higher pairs' },
      ],
      intuition: 'Each k-link pin counts as (k − 1) binary lower pairs.',
    },
    {
      id: 'eq-grashof',
      name: 'Grashof’s 4-Bar Criterion',
      latex: 's + l \\le p + q \\quad (\\text{Offset Slider: } r + e \\le l)',
      domain: 'Unit 10–15: Mechanisms & Gears',
      units: 'cm / m',
      symbolLegend: [
        { symbol: 's, l', meaning: 'Shortest and longest link lengths' },
      ],
      intuition: 'Determines whether at least one link can rotate a full 360°.',
    },
    {
      id: 'eq-freudenstein',
      name: 'Freudenstein’s 4-Bar Equation',
      latex: 'k_1\\cos\\theta_4 - k_2\\cos\\theta_2 + k_3 = \\cos(\\theta_2 - \\theta_4)',
      domain: 'Unit 10–15: Mechanisms & Gears',
      units: 'dim-less',
      symbolLegend: [
        { symbol: '\\theta_2, \\theta_4', meaning: 'Input crank and output rocker angles' },
      ],
      intuition: 'Closed-loop vector algebra relating input and output angles without θ₃.',
    },
    {
      id: 'eq-drives',
      name: 'Gear Trains, Belts & Chains',
      latex: '\\frac{\\omega_2}{\\omega_1} = \\frac{N_1}{N_2} = \\frac{D_1}{D_2}, \\quad \\text{TV} = \\frac{\\Pi N_{\\text{drivers}}}{\\Pi N_{\\text{driven}}}',
      domain: 'Unit 10–15: Mechanisms & Gears',
      units: 'ratio',
      symbolLegend: [
        { symbol: 'N_i, D_i', meaning: 'Tooth count or pulley diameter' },
      ],
      intuition: 'Compound gear trains multiply ratios across intermediate shafts.',
    },
    {
      id: 'eq-slider-crank',
      name: 'Slider-Crank Piston Displacement',
      latex: 'x(\\theta) = r(1 - \\cos\\theta) + l\\left(1 - \\sqrt{1 - (r/l)^2\\sin^2\\theta}\\right)',
      domain: 'Unit 10–15: Mechanisms & Gears',
      units: 'm',
      symbolLegend: [
        { symbol: '2r', meaning: 'Total reciprocating stroke length', unit: 'm' },
      ],
      intuition: 'Exact piston position from Top Dead Center; approaches SHM when l ≫ r.',
    },
    {
      id: 'eq-elasticity',
      name: 'Hooke’s Law, Moduli & Stiffness',
      latex: '\\sigma = \\frac{F}{A}, \\; \\Delta L = \\frac{FL}{AE}, \\; K = \\frac{EA}{L}, \\; E = 2G(1+\\nu) = 3K(1-2\\nu)',
      domain: 'Unit 16: Materials',
      units: 'Pa, N/m',
      symbolLegend: [
        { symbol: 'E, G, K', meaning: 'Young’s, Shear, and Bulk moduli', unit: 'GPa' },
      ],
      intuition: 'Below yield strength, axial stiffness K = EA/L acts like a linear spring.',
    },
    {
      id: 'eq-ashby',
      name: 'Ashby Performance Indices',
      latex: 'M_{\\text{tie}} = \\frac{E}{\\rho}, \\quad M_{\\text{beam}} = \\frac{\\sqrt{E}}{\\rho}',
      domain: 'Unit 16: Materials',
      units: 'GPa·m³/kg',
      symbolLegend: [
        { symbol: '\\rho', meaning: 'Material density', unit: 'kg/m³' },
      ],
      intuition: 'Maximizes stiffness for minimum mass in tension rods and bending beams.',
    },
  ],
};
