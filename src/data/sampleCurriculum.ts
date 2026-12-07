import type { LectureChapter, MockPaper } from '../types';

export const SAMPLE_CURRICULUM: LectureChapter[] = [
  {
    id: 'ch-mechanics',
    title: '1. Mechanics & Motion',
    description: 'Kinematics in 2D, Newton’s laws, projectile trajectories, and rotational dynamics.',
    topics: [
      {
        id: 'topic-projectile',
        chapterId: 'ch-mechanics',
        title: 'Projectile Motion & Trajectories',
        summary:
          '2D motion under uniform gravity: decomposing velocity vectors, parabolic trajectory derivation, range, and maximum height.',
        readTimeMinutes: 8,
        simulation: 'projectile',
        source: 'builtin',
        keyEquations: [
          { label: 'Trajectory Equation', latex: 'y(x) = x\\tan\\theta - \\frac{g x^2}{2 v_0^2 \\cos^2\\theta}' },
          { label: 'Time of Flight', latex: 'T = \\frac{2 v_0 \\sin\\theta}{g}' },
          { label: 'Horizontal Range', latex: 'R = \\frac{v_0^2 \\sin(2\\theta)}{g}' },
          { label: 'Maximum Height', latex: 'H_{\\max} = \\frac{v_0^2 \\sin^2\\theta}{2g}' },
        ],
        contentMarkdown: `## First-Principles Decomposition
When an object is launched with initial speed $v_0$ at an angle $\\theta$ above the horizontal (neglecting air resistance), the horizontal and vertical motions are **completely independent**:

- **Horizontal axis ($x$):** Zero acceleration ($a_x = 0$), so $v_x(t) = v_0 \\cos\\theta$ remains constant, and $x(t) = (v_0 \\cos\\theta)t$.
- **Vertical axis ($y$):** Constant downward gravitational acceleration ($a_y = -g$), giving $v_y(t) = v_0 \\sin\\theta - gt$ and $y(t) = (v_0 \\sin\\theta)t - \\frac{1}{2}gt^2$.

## Eliminating Time to Prove Parabolic Path
Solving $x(t)$ for $t = \\frac{x}{v_0 \\cos\\theta}$ and substituting into $y(t)$ yields:
$$
y(x) = x\\tan\\theta - \\frac{g}{2 v_0^2 \\cos^2\\theta}x^2
$$
Because $y$ is quadratic in $x$ with a negative $x^2$ coefficient, the path is always a **downward-opening parabola**. Notice that complementary angles $\\theta$ and $(90^\\circ - \\theta)$ produce the exact same horizontal range $R$.`,
        workedExamples: [
          {
            title: 'Range & Peak Velocity of a Mortar Shell',
            problem:
              'A projectile is launched at $v_0 = 40\\text{ m/s}$ at $\\theta = 37^\\circ$ ($\\sin 37^\\circ \\approx 0.6$, $\\cos 37^\\circ \\approx 0.8$, $g = 9.8\\text{ m/s}^2$). Find the maximum height and horizontal range.',
            steps: [
              'Decompose initial velocity: $v_{0x} = 40(0.8) = 32\\text{ m/s}$, $v_{0y} = 40(0.6) = 24\\text{ m/s}$.',
              'Maximum height occurs when $v_y = 0$: $H_{\\max} = \\frac{v_{0y}^2}{2g} = \\frac{24^2}{2(9.8)} = \\frac{576}{19.6} \\approx 29.39\\text{ m}$.',
              'Time of flight: $T = \\frac{2 v_{0y}}{g} = \\frac{48}{9.8} \\approx 4.90\\text{ s}$.',
              'Range: $R = v_{0x} \\cdot T = 32 \\times 4.90 \\approx 156.7\\text{ m}$.',
            ],
            finalAnswer: '$H_{\\max} \\approx 29.39\\text{ m}$, $R \\approx 156.7\\text{ m}$',
          },
        ],
      },
      {
        id: 'topic-pendulum',
        chapterId: 'ch-mechanics',
        title: 'Simple & Damped Pendulum Dynamics',
        summary:
          'Restoring torque, small-angle linearization, phase space, and energy dissipation in real pendulums.',
        readTimeMinutes: 7,
        simulation: 'pendulum',
        source: 'builtin',
        keyEquations: [
          { label: 'Equation of Motion', latex: '\\frac{d^2\\theta}{dt^2} + \\frac{b}{m}\\frac{d\\theta}{dt} + \\frac{g}{L}\\sin\\theta = 0' },
          { label: 'Small-Angle Period', latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}' },
        ],
        contentMarkdown: `## Rotational Torque & Restoring Force
For a point mass $m$ suspended on a rigid massless rod of length $L$, gravity exerts a tangential restoring force $-mg\\sin\\theta$. Applying Newton's second law for rotation $\\tau = I\\alpha$ with $I = mL^2$:
$$
mL^2 \\frac{d^2\\theta}{dt^2} = -mgL\\sin\\theta - bL^2\\frac{d\\theta}{dt}
$$
Dividing by $mL^2$ gives the nonlinear damped pendulum equation. For small displacements ($|\\theta| \\ll 1\\text{ rad}$), $\\sin\\theta \\approx \\theta$, reducing the system to a linear harmonic oscillator with natural angular frequency $\\omega_0 = \\sqrt{g/L}$.`,
        workedExamples: [
          {
            title: 'Length of a Seconds Pendulum',
            problem: 'Calculate the length $L$ of a simple pendulum whose period is exactly $T = 2.00\\text{ s}$ at $g = 9.81\\text{ m/s}^2$.',
            steps: [
              'Start from $T = 2\\pi\\sqrt{L/g}$.',
              'Square both sides: $T^2 = 4\\pi^2 \\frac{L}{g} \\implies L = \\frac{g T^2}{4\\pi^2}$.',
              'Substitute values: $L = \\frac{9.81 \\times 4}{39.478} \\approx 0.994\\text{ m}$.',
            ],
            finalAnswer: '$L \\approx 0.994\\text{ m}$',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-waves',
    title: '2. Oscillations & Waves',
    description: 'Simple harmonic motion, damping, resonance, and traveling/standing wave superposition.',
    topics: [
      {
        id: 'topic-shm',
        chapterId: 'ch-waves',
        title: 'Damped Simple Harmonic Motion (SHM)',
        summary:
          'Spring-mass systems, underdamped vs. critically damped regimes, and mechanical energy decay.',
        readTimeMinutes: 9,
        simulation: 'shm',
        source: 'builtin',
        keyEquations: [
          { label: 'Damped Differential Eq.', latex: 'm\\ddot{x} + b\\dot{x} + kx = 0' },
          { label: 'Underdamped Solution', latex: 'x(t) = A e^{-\\gamma t}\\cos(\\omega_d t + \\phi)' },
          { label: 'Damped Frequency', latex: '\\omega_d = \\sqrt{\\omega_0^2 - \\gamma^2}, \\quad \\gamma = \\frac{b}{2m}' },
        ],
        contentMarkdown: `## Restoring Force & Exponential Envelope
In an ideal spring-mass system, Hooke's law $F = -kx$ yields sinusoidal oscillations at $\\omega_0 = \\sqrt{k/m}$. When viscous drag $F_{\\text{drag}} = -b\\dot{x}$ is present, the characteristic equation $r^2 + 2\\gamma r + \\omega_0^2 = 0$ determines three regimes:

- **Underdamped ($\\gamma < \\omega_0$):** Oscillates with exponentially decaying amplitude $A e^{-\\gamma t}$.
- **Critically damped ($\\gamma = \\omega_0$):** Returns to equilibrium in minimum time without overshooting.
- **Overdamped ($\\gamma > \\omega_0$):** Slowly creeps back to equilibrium with no oscillation.`,
        workedExamples: [
          {
            title: 'Damped Angular Frequency',
            problem: 'A $0.5\\text{ kg}$ mass on a $k = 50\\text{ N/m}$ spring experiences damping $b = 1.0\\text{ kg/s}$. Find $\\omega_0$ and $\\omega_d$.',
            steps: [
              'Natural frequency: $\\omega_0 = \\sqrt{k/m} = \\sqrt{50/0.5} = 10\\text{ rad/s}$.',
              'Damping coefficient: $\\gamma = \\frac{b}{2m} = \\frac{1.0}{2(0.5)} = 1.0\\text{ s}^{-1}$.',
              'Damped frequency: $\\omega_d = \\sqrt{10^2 - 1^2} = \\sqrt{99} \\approx 9.95\\text{ rad/s}$.',
            ],
            finalAnswer: '$\\omega_0 = 10\\text{ rad/s}$, $\\omega_d \\approx 9.95\\text{ rad/s}$',
          },
        ],
      },
      {
        id: 'topic-waves',
        chapterId: 'ch-waves',
        title: 'Wave Superposition & Interference',
        summary:
          'Traveling sinusoidal waves, phase velocity, constructive/destructive interference, and beats.',
        readTimeMinutes: 8,
        simulation: 'wave',
        source: 'builtin',
        keyEquations: [
          { label: 'Wave Equation', latex: '\\frac{\\partial^2 y}{\\partial x^2} = \\frac{1}{v^2}\\frac{\\partial^2 y}{\\partial t^2}' },
          { label: 'Superposition', latex: 'y(x,t) = y_1(x,t) + y_2(x,t)' },
          { label: 'Phase Velocity', latex: 'v = \\frac{\\omega}{k} = f\\lambda' },
        ],
        contentMarkdown: `## Principle of Linear Superposition
Because the 1D wave equation is linear, any linear combination of solutions is also a solution. When two harmonic waves of equal amplitude $A$ and frequency $\\omega$ travel with a phase difference $\\Delta\\phi$:
$$
y_1 + y_2 = 2A\\cos\\left(\\frac{\\Delta\\phi}{2}\\right)\\sin\\left(kx - \\omega t + \\frac{\\Delta\\phi}{2}\\right)
$$
- **Constructive interference** occurs when $\\Delta\\phi = 2n\\pi$ (amplitude doubles to $2A$).
- **Destructive interference** occurs when $\\Delta\\phi = (2n+1)\\pi$ (waves cancel completely).`,
        workedExamples: [
          {
            title: 'Wavelength & Wave Speed',
            problem: 'A transverse wave is described by $y(x,t) = 0.04\\sin(5x - 20t)$ in SI units. Find its wavelength $\\lambda$ and speed $v$.',
            steps: [
              'Compare with $y = A\\sin(kx - \\omega t)$: $k = 5\\text{ m}^{-1}$ and $\\omega = 20\\text{ rad/s}$.',
              'Wavelength: $\\lambda = \\frac{2\\pi}{k} = \\frac{2\\pi}{5} \\approx 1.257\\text{ m}$.',
              'Wave speed: $v = \\frac{\\omega}{k} = \\frac{20}{5} = 4.0\\text{ m/s}$.',
            ],
            finalAnswer: '$\\lambda \\approx 1.26\\text{ m}$, $v = 4.0\\text{ m/s}$',
          },
        ],
      },
    ],
  },
  {
    id: 'ch-em',
    title: '3. Electromagnetism',
    description: 'Electrostatic fields, Gauss’s law, electric potential, and Maxwell’s foundations.',
    topics: [
      {
        id: 'topic-efield',
        chapterId: 'ch-em',
        title: 'Coulomb’s Law & Electric Field Lines',
        summary:
          'Vector superposition of point-charge electric fields, dipole fields, and Gauss’s flux law.',
        readTimeMinutes: 9,
        simulation: 'electric-field',
        source: 'builtin',
        keyEquations: [
          { label: 'Electric Field', latex: '\\vec{E}(\\vec{r}) = \\frac{1}{4\\pi\\varepsilon_0} \\sum_i \\frac{q_i (\\vec{r} - \\vec{r}_i)}{|\\vec{r} - \\vec{r}_i|^3}' },
          { label: 'Gauss’s Law (Integral)', latex: '\\oint_S \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}' },
        ],
        contentMarkdown: `## Field Concept & Superposition
An electric charge $q$ modifies the space around it by establishing a vector field $\\vec{E}(\\vec{r}) = \\vec{F}/q_0$. Unlike scalars, electric fields add **vectorially**:
$$
\\vec{E}_{\\text{net}} = \\vec{E}_1 + \\vec{E}_2 + \\dots
$$
Field lines originate on positive charges ($+q$), terminate on negative charges ($-q$), never cross, and their local density is proportional to $|\\vec{E}|$.`,
        workedExamples: [
          {
            title: 'Flux Through a Closed Sphere',
            problem: 'A point charge $q = +4.425\\text{ nC}$ is placed at the center of a sphere of radius $R = 0.2\\text{ m}$. Find the total electric flux $\\Phi_E$.',
            steps: [
              'By Gauss’s Law, $\\Phi_E = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}$, independent of the sphere radius.',
              'Substitute $Q_{\\text{enc}} = 4.425 \\times 10^{-9}\\text{ C}$ and $\\varepsilon_0 = 8.85 \\times 10^{-12}\\text{ C}^2/(\\text{N}\\cdot\\text{m}^2)$.',
              '$\\Phi_E = \\frac{4.425 \\times 10^{-9}}{8.85 \\times 10^{-12}} = 500\\text{ N}\\cdot\\text{m}^2/\\text{C}$.',
            ],
            finalAnswer: '$\\Phi_E = 500\\text{ N}\\cdot\\text{m}^2/\\text{C}$',
          },
        ],
      },
    ],
  },
];

export interface FormulaEntry {
  id: string;
  category: 'Mechanics' | 'Waves & Optics' | 'Electromagnetism' | 'Constants';
  name: string;
  latex: string;
  note: string;
}

export const FORMULA_SHEET: FormulaEntry[] = [
  { id: 'c1', category: 'Constants', name: 'Gravitational Acceleration', latex: 'g = 9.81\\text{ m/s}^2', note: 'Standard Earth surface gravity' },
  { id: 'c2', category: 'Constants', name: 'Vacuum Permittivity', latex: '\\varepsilon_0 = 8.854 \\times 10^{-12}\\text{ F/m}', note: 'Coulomb constant k = 8.99e9 N·m²/C²' },
  { id: 'c3', category: 'Constants', name: 'Speed of Light', latex: 'c = 2.998 \\times 10^8\\text{ m/s}', note: 'In vacuum' },
  { id: 'c4', category: 'Constants', name: 'Planck Constant', latex: 'h = 6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s}', note: 'ℏ = h / 2π = 1.055 × 10⁻³⁴ J·s' },
  { id: 'm1', category: 'Mechanics', name: 'Projectile Range', latex: 'R = \\frac{v_0^2 \\sin(2\\theta)}{g}', note: 'Level ground launch' },
  { id: 'm2', category: 'Mechanics', name: 'Rotational Kinetic Energy', latex: 'K_{\\text{rot}} = \\frac{1}{2} I \\omega^2', note: 'I = moment of inertia' },
  { id: 'm3', category: 'Mechanics', name: 'Work-Energy Theorem', latex: 'W_{\\text{net}} = \\Delta K = \\frac{1}{2}mv_f^2 - \\frac{1}{2}mv_i^2', note: 'Valid in inertial frames' },
  { id: 'w1', category: 'Waves & Optics', name: 'Simple Pendulum Period', latex: 'T = 2\\pi\\sqrt{\\frac{L}{g}}', note: 'Small-angle approximation' },
  { id: 'w2', category: 'Waves & Optics', name: 'Damped SHM Frequency', latex: '\\omega_d = \\sqrt{\\frac{k}{m} - \\left(\\frac{b}{2m}\\right)^2}', note: 'Underdamped regime' },
  { id: 'w3', category: 'Waves & Optics', name: 'Doppler Effect (Light/Sound)', latex: "f' = f\\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right)", note: 'Upper signs: toward each other' },
  { id: 'e1', category: 'Electromagnetism', name: 'Gauss’s Law', latex: '\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}', note: 'Electrostatics' },
  { id: 'e2', category: 'Electromagnetism', name: 'Faraday’s Law', latex: '\\mathcal{E} = -\\frac{d\\Phi_B}{dt}', note: 'Induced EMF opposes flux change' },
  { id: 'e3', category: 'Electromagnetism', name: 'Capacitor Energy Density', latex: 'u_E = \\frac{1}{2}\\varepsilon_0 E^2', note: 'Energy per unit volume' },
];

export const SAMPLE_COLLEGE_PAPER_TEXT = `ENGINEERING PHYSICS — MID-SEMESTER EXAMINATION
Duration: 45 Minutes | Maximum Marks: 25

Q1. [MCQ | 3 Marks | Kinematics]
A projectile is fired at 45 degrees with an initial speed of 20 m/s (take g = 10 m/s^2). What is its horizontal range?
A) 20 m
B) 40 m
C) 60 m
D) 80 m

Q2. [Numerical | 4 Marks | Oscillations]
A 2.0 kg mass is attached to a spring with spring constant k = 200 N/m. Calculate its angular frequency omega_0 in rad/s.

Q3. [MCQ | 3 Marks | Electromagnetism]
According to Gauss's Law, the total electric flux through a closed spherical surface enclosing a net charge +Q is:
A) Q / (4 * pi * epsilon_0)
B) Q / epsilon_0
C) Zero
D) Q * epsilon_0

Q4. [Numerical | 5 Marks | Waves]
A sinusoidal wave is given by y(x, t) = 0.05 sin(4x - 12t) in SI units. Find the wave speed v in m/s.

Q5. [Subjective | 10 Marks | Mechanics]
Derive the equation of trajectory y(x) for a projectile launched with speed v_0 at angle theta under uniform gravity g, and prove that the path is parabolic.`;

export const SAMPLE_PARSED_PAPER: MockPaper = {
  id: 'sample-college-paper-1',
  title: 'Engineering Physics Mid-Sem Sample Paper',
  sourceType: 'college_mock',
  durationMinutes: 45,
  totalMarks: 25,
  createdAt: new Date().toISOString(),
  rawText: SAMPLE_COLLEGE_PAPER_TEXT,
  questions: [
    {
      id: 'sq-1',
      number: 1,
      type: 'mcq',
      topic: 'Kinematics',
      difficulty: 'Easy',
      marks: 3,
      prompt: 'A projectile is fired at $\\theta = 45^\\circ$ with initial speed $v_0 = 20\\text{ m/s}$ ($g = 10\\text{ m/s}^2$). What is its horizontal range $R$?',
      options: ['20 m', '40 m', '60 m', '80 m'],
      correctAnswer: '40 m',
      solutionSteps: [
        'Use $R = \\frac{v_0^2 \\sin(2\\theta)}{g}$.',
        'Substitute $v_0 = 20$, $\\theta = 45^\\circ$, $g = 10$: $R = \\frac{400 \\cdot \\sin(90^\\circ)}{10} = 40\\text{ m}$.',
      ],
    },
    {
      id: 'sq-2',
      number: 2,
      type: 'numerical',
      topic: 'Oscillations',
      difficulty: 'Easy',
      marks: 4,
      prompt: 'A $2.0\\text{ kg}$ mass is attached to a spring with $k = 200\\text{ N/m}$. Calculate its natural angular frequency $\\omega_0$ in $\\text{rad/s}$.',
      correctAnswer: '10',
      tolerance: 0.1,
      solutionSteps: [
        'Natural angular frequency is $\\omega_0 = \\sqrt{k/m}$.',
        '$\\omega_0 = \\sqrt{200 / 2.0} = \\sqrt{100} = 10\\text{ rad/s}$.',
      ],
    },
    {
      id: 'sq-3',
      number: 3,
      type: 'mcq',
      topic: 'Electromagnetism',
      difficulty: 'Easy',
      marks: 3,
      prompt: 'According to Gauss’s Law, the total electric flux $\\Phi_E$ through a closed surface enclosing net charge $+Q$ is:',
      options: ['Q / (4πε₀)', 'Q / ε₀', 'Zero', 'Q · ε₀'],
      correctAnswer: 'Q / ε₀',
      solutionSteps: [
        'Gauss’s law states $\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}$.',
      ],
    },
    {
      id: 'sq-4',
      number: 4,
      type: 'numerical',
      topic: 'Waves',
      difficulty: 'Medium',
      marks: 5,
      prompt: 'A sinusoidal wave is given by $y(x,t) = 0.05\\sin(4x - 12t)$ in SI units. Find the wave speed $v$ in $\\text{m/s}$.',
      correctAnswer: '3',
      tolerance: 0.05,
      solutionSteps: [
        'From $y = A\\sin(kx - \\omega t)$, $k = 4\\text{ m}^{-1}$ and $\\omega = 12\\text{ rad/s}$.',
        'Wave speed $v = \\omega / k = 12 / 4 = 3\\text{ m/s}$.',
      ],
    },
    {
      id: 'sq-5',
      number: 5,
      type: 'subjective',
      topic: 'Kinematics',
      difficulty: 'Medium',
      marks: 10,
      prompt: 'Derive the equation of trajectory $y(x)$ for a projectile launched with speed $v_0$ at angle $\\theta$ under uniform gravity $g$, and prove that the path is parabolic.',
      correctAnswer: 'Write x(t) = (v0 cos θ)t and y(t) = (v0 sin θ)t - 0.5 g t^2. Eliminate t = x/(v0 cos θ) to obtain y(x) = x tan θ - (g x^2)/(2 v0^2 cos^2 θ), which is quadratic in x (parabola).',
      solutionSteps: [
        'Horizontal motion: $a_x = 0 \\implies x(t) = (v_0 \\cos\\theta)t \\implies t = \\frac{x}{v_0 \\cos\\theta}$.',
        'Vertical motion: $a_y = -g \\implies y(t) = (v_0 \\sin\\theta)t - \\frac{1}{2}gt^2$.',
        'Substitute $t$ into $y(t)$: $y(x) = x\\tan\\theta - \\frac{g x^2}{2 v_0^2 \\cos^2\\theta}$, which is of the form $y = ax - bx^2$ (a parabola).',
      ],
    },
  ],
};
