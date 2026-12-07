import type { ChapterEntry } from './physicsTypes';

export const UNITS_1_TO_8: ChapterEntry[] = [
  {
    id: 'unit-01',
    number: '01',
    title: 'Mathematics of the Physical World',
    epigraph: 'Dimensional consistency and calculus turn physical intuition into exact prediction.',
    summary: 'Scale in the universe, SI base units, error propagation, vector algebra, and calculus in kinematics.',
    topics: [
      {
        id: 'u01-basic',
        level: 'BASIC',
        title: 'Scale, SI Base Units, Homogeneity & Sig-Figs',
        summary: 'Cosmic-to-subatomic scales ($10^{-18}\\,\\text{m}$ to $10^{26}\\,\\text{m}$), SI base quantities, $3.16$ order-of-magnitude rule, and significant digits.',
        coreIntuition: 'Before measuring anything, physics fixes seven independent base dimensions so every equation compares apples to apples—you can never add a mass to a velocity.',
        realWorldExample: 'When a baker checks a recipe in grams and millilitres, mixing them without unit conversion ruins the batter; similarly, NASA lost the Mars Climate Orbiter because one team used pound-seconds and another used newton-seconds.',
        notes: [
          '**Scale & Order of Magnitude:** Lengths span from quarks ($10^{-18}\\,\\text{m}$) to the observable universe ($10^{26}\\,\\text{m}$). For $N = a \\times 10^b$, if $a \\le 3.16$ ($\\approx \\sqrt{10}$), order is $10^b$; if $a > 3.16$, order is $10^{b+1}$.',
          '**Principle of Homogeneity:** Every additive term on both sides of a valid physical equation must share identical dimensions ($[M^a L^b T^c]$).',
          '**Significant Digits:** Leading zeros are never significant; trailing zeros after a decimal point ARE significant (`0.004050` has 4 sig-figs).',
        ],
        keyEquations: ['eq-dim-force'],
        workedExamples: [
          {
            id: 'ex-u01-b',
            title: 'Order of Magnitude & Sig-Figs',
            question: 'Find the order of magnitude of Earth’s radius $R = 6.37 \\times 10^6\\,\\text{m}$ and count significant figures in `0.004050`.',
            given: ['$R = 6.37 \\times 10^6\\,\\text{m}$', 'Measurement $= 0.004050$'],
            steps: [
              'Compare mantissa $6.37$ against $3.16$: since $6.37 > 3.16$, round up the exponent by $+1$.',
              'For `0.004050`, ignore the three leading zeros; count `4, 0, 5, 0`.',
            ],
            finalAnswer: 'Order of magnitude $= 10^7\\,\\text{m}$; Significant figures $= 4$.',
          },
        ],
      },
      {
        id: 'u01-inter',
        level: 'INTERMEDIATE',
        title: 'Error Propagation & Vector Products',
        summary: 'Additive/fractional error rules, 2D/3D vector resolution, Dot Product ($AB\\cos\\theta$) & Cross Product ($AB\\sin\\theta\\,\\hat{n}$).',
        coreIntuition: 'Every instrument has uncertainty, and errors always compound—never cancel—while vectors let us track both magnitude and direction in 3D space.',
        realWorldExample: 'Measuring a room’s area with a slightly stretched tape measure doubles the percentage error because both length and width are squared in $A = L \\times W$.',
        notes: [
          '**Error Propagation:** Addition/subtraction: $\\Delta Z = \\Delta A + \\Delta B$. Multiplication/division: $\\frac{\\Delta Z}{Z} = \\frac{\\Delta A}{A} + \\frac{\\Delta B}{B}$. Power law $Z = A^p B^q C^r$: $\\frac{\\Delta Z}{Z} = |p|\\frac{\\Delta A}{A} + |q|\\frac{\\Delta B}{B} + |r|\\frac{\\Delta C}{C}$.',
          '**Dot vs Cross Product:** $\\mathbf{A}\\cdot\\mathbf{B} = AB\\cos\\theta$ yields a scalar (work, flux); $\\mathbf{A}\\times\\mathbf{B} = AB\\sin\\theta\\,\\hat{n}$ yields a perpendicular vector (torque, angular momentum).',
        ],
        keyEquations: ['eq-error-prop', 'eq-vector-products'],
        workedExamples: [
          {
            id: 'ex-u01-i',
            title: 'Dot & Cross Product Angle',
            question: 'If $|\\mathbf{A}\\times\\mathbf{B}| = \\sqrt{3}(\\mathbf{A}\\cdot\\mathbf{B})$, find the angle $\\theta$ between $\\mathbf{A}$ and $\\mathbf{B}$.',
            given: ['$AB\\sin\\theta = \\sqrt{3}\\,AB\\cos\\theta$'],
            steps: [
              'Divide both sides by $AB\\cos\\theta$: $\\tan\\theta = \\sqrt{3}$.',
              'Take $\\arctan(\\sqrt{3}) = 60^\\circ$.',
            ],
            finalAnswer: '$\\theta = 60^\\circ$',
          },
        ],
      },
      {
        id: 'u01-adv',
        level: 'ADVANCED',
        title: 'Calculus in Physics & Pendulum Error',
        summary: 'Instantaneous derivatives ($v = dx/dt$, $a = v\\,dv/dx$), integrals ($\\Delta x = \\int v\\,dt$, $W = \\int F\\,dx$), and $T = 2\\pi\\sqrt{L/g}$ error.',
        coreIntuition: 'Derivatives zoom into a single instant of change; integrals sum infinitely many tiny slices of motion or force.',
        realWorldExample: 'A car’s speedometer reads the instantaneous derivative $dx/dt$ at this exact second, whereas the odometer sums $\\int v\\,dt$ over the entire trip.',
        notes: [
          '**Kinematics Calculus:** $v = \\frac{dx}{dt}$, $a = \\frac{dv}{dt} = v\\frac{dv}{dx}$, $\\Delta x = \\int v\\,dt$, and $W = \\int F\\,dx$.',
          '**Pendulum Error:** From $T = 2\\pi\\sqrt{L/g} \\implies g = 4\\pi^2 L / T^2$, percentage error in $g$ is $\\frac{\\Delta g}{g}\\% = \\frac{\\Delta L}{L}\\% + 2\\frac{\\Delta T}{T}\\%$.',
        ],
        keyEquations: ['eq-calculus-kin', 'eq-error-prop'],
        workedExamples: [
          {
            id: 'ex-u01-a',
            title: 'Gravity Error from Simple Pendulum',
            question: 'In a pendulum experiment, length $L$ has $1\\%$ error and time period $T$ has $2\\%$ error. Find the maximum percentage error in $g$.',
            given: ['$\\Delta L/L = 1\\%$', '$\\Delta T/T = 2\\%$'],
            steps: [
              'Rearrange $T = 2\\pi\\sqrt{L/g} \\implies g = 4\\pi^2 L T^{-2}$.',
              'Apply power-law error: $\\frac{\\Delta g}{g}\\% = 1\\left(\\frac{\\Delta L}{L}\\%\\right) + 2\\left(\\frac{\\Delta T}{T}\\%\\right) = 1\\% + 2(2\\%) = 5\\%$.',
            ],
            finalAnswer: '$5\\%$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-02',
    number: '02',
    title: 'Exploring Kinematics',
    epigraph: 'Horizontal inertia and vertical gravity compose every parabolic trajectory.',
    summary: 'Distance vs displacement, graphical slopes/areas, constant-acceleration equations, relative motion, and projectiles.',
    topics: [
      {
        id: 'u02-basic',
        level: 'BASIC',
        title: 'Displacement, Velocity, Acceleration & Jerk',
        summary: 'Vector displacement $\\Delta\\mathbf{r} = \\mathbf{r}_2 - \\mathbf{r}_1$, instantaneous velocity $v = dr/dt$, acceleration $a = dv/dt$, and jerk $j = da/dt$.',
        coreIntuition: 'Distance tracks total footsteps taken; displacement is just the straight arrow from start to finish. Acceleration changes velocity, and jerk changes acceleration.',
        realWorldExample: 'Running one full lap around a $400\\,\\text{m}$ track covers $400\\,\\text{m}$ of distance, yet your displacement is zero because you ended where you began.',
        notes: [
          '**Distance vs Displacement:** Distance is a non-negative scalar path length; $\\Delta\\mathbf{r} = \\mathbf{r}_2 - \\mathbf{r}_1$ is a vector.',
          '**Rate Hierarchy:** $v = \\frac{dr}{dt}$, $a = \\frac{dv}{dt}$, and $j = \\frac{da}{dt}$ (smooth elevator rides minimize jerk!).',
        ],
        keyEquations: ['eq-calculus-kin'],
        workedExamples: [
          {
            id: 'ex-u02-b',
            title: '3D Position to Velocity',
            question: 'A drone’s position is $\\mathbf{r}(t) = (3t^2\\hat{i} + 4t\\hat{j})\\,\\text{m}$. Find its speed at $t = 2\\,\\text{s}$.',
            given: ['$\\mathbf{r}(t) = 3t^2\\hat{i} + 4t\\hat{j}$', '$t = 2\\,\\text{s}$'],
            steps: [
              'Differentiate: $\\mathbf{v}(t) = \\frac{d\\mathbf{r}}{dt} = 6t\\hat{i} + 4\\hat{j}$.',
              'At $t = 2\\,\\text{s}$, $\\mathbf{v} = 12\\hat{i} + 4\\hat{j}\\,\\text{m/s}$.',
              'Speed $|\\mathbf{v}| = \\sqrt{12^2 + 4^2} = \\sqrt{160} \\approx 12.65\\,\\text{m/s}$.',
            ],
            finalAnswer: '$12.65\\,\\text{m/s}$',
          },
        ],
      },
      {
        id: 'u02-inter',
        level: 'INTERMEDIATE',
        title: 'Graphical Analysis & Constant-Acceleration Equations',
        summary: 'Slopes & areas of $x$-$t$, $v$-$t$, $a$-$t$ graphs, plus $v=u+at$, $s=ut+\\frac{1}{2}at^2$, $v^2=u^2+2as$, and $n$-th second displacement.',
        coreIntuition: 'When acceleration stays steady, velocity grows linearly like a ramp, and the triangular/trapezoidal area under that ramp gives exact displacement.',
        realWorldExample: 'When a train brakes smoothly at a station, its $v$-$t$ graph is a straight downward line; the area of that triangle tells the driver the exact stopping distance.',
        notes: [
          '**Graph Rules:** Slope of $x$-$t$ = velocity; Slope of $v$-$t$ = acceleration; **Area under $v$-$t$** = displacement; Area under $a$-$t$ = change in velocity ($\\Delta v$).',
          '**$n$-th Second Displacement:** Distance travelled specifically during the $n$-th second is $s_n = u + a\\left(n - \\frac{1}{2}\\right)$.',
        ],
        keyEquations: ['eq-kinematics-3'],
        workedExamples: [
          {
            id: 'ex-u02-i',
            title: 'Uniform Acceleration Over 25 m',
            question: 'A car speeds up uniformly from $5\\,\\text{m/s}$ to $15\\,\\text{m/s}$ over $25\\,\\text{m}$. Find its acceleration.',
            given: ['$u = 5\\,\\text{m/s}$', '$v = 15\\,\\text{m/s}$', '$s = 25\\,\\text{m}$'],
            steps: [
              'Use $v^2 = u^2 + 2as$: $15^2 = 5^2 + 2a(25)$.',
              '$225 = 25 + 50a \\implies 50a = 200 \\implies a = 4\\,\\text{m/s}^2$.',
            ],
            finalAnswer: '$a = 4\\,\\text{m/s}^2$',
          },
        ],
      },
      {
        id: 'u02-adv',
        level: 'ADVANCED',
        title: 'Relative Motion & 2D Projectile Trajectory',
        summary: 'Relative velocity $\\mathbf{v}_{AB} = \\mathbf{v}_A - \\mathbf{v}_B$, orthogonal decomposition, $T$, $H$, $R$, trajectory equation, and live simulator.',
        coreIntuition: 'Gravity pulls strictly downward—it never pushes sideways—so a thrown ball glides horizontally at constant speed while rising and falling vertically.',
        realWorldExample: 'A cricketer throwing a boundary throw sends the ball along a symmetric parabola; at the very top of its arc, it has zero vertical speed and moves purely horizontally.',
        simulation: 'projectile-incline',
        notes: [
          '**Relative Velocity:** $\\mathbf{v}_{AB} = \\mathbf{v}_A - \\mathbf{v}_B$. For a boat crossing at $4\\,\\text{m/s}$ perpendicular to a $3\\,\\text{m/s}$ river, ground speed is $\\sqrt{4^2 + 3^2} = 5\\,\\text{m/s}$.',
          '**Projectile Equations:** $T = \\frac{2u\\sin\\theta}{g}$, $H = \\frac{u^2\\sin^2\\theta}{2g}$, $R = \\frac{u^2\\sin 2\\theta}{g}$, and parabolic trajectory $y = x\\tan\\theta - \\frac{gx^2}{2u^2\\cos^2\\theta}$.',
        ],
        keyEquations: ['eq-projectile'],
        workedExamples: [
          {
            id: 'ex-u02-a',
            title: 'Projectile Time of Flight, Height & Range',
            question: 'A ball is projected from level ground at $u = 20\\,\\text{m/s}$ at $\\theta = 30^\\circ$ ($g = 10\\,\\text{m/s}^2$). Find time of flight $T$, max height $H$, and range $R$.',
            given: ['$u = 20\\,\\text{m/s}$', '$\\theta = 30^\\circ$', '$g = 10\\,\\text{m/s}^2$'],
            steps: [
              '$T = \\frac{2u\\sin\\theta}{g} = \\frac{2(20)(0.5)}{10} = 2\\,\\text{s}$.',
              '$H = \\frac{u^2\\sin^2\\theta}{2g} = \\frac{400(0.25)}{20} = 5\\,\\text{m}$.',
              '$R = \\frac{u^2\\sin 60^\\circ}{g} = \\frac{400(0.866)}{10} \\approx 34.64\\,\\text{m}$.',
            ],
            finalAnswer: '$T = 2\\,\\text{s}$, $H = 5\\,\\text{m}$, $R \\approx 34.64\\,\\text{m}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-03',
    number: '03',
    title: 'NLMs & FBDs (Newton’s Laws & Free Body Diagrams)',
    epigraph: 'Isolate the body, draw every contact and field force, and let ΣF = ma solve the rest.',
    summary: 'Force types, Newton’s 3 laws, the 4-step FBD isolation protocol, and non-inertial pseudo forces.',
    topics: [
      {
        id: 'u03-basic',
        level: 'BASIC',
        title: 'Forces & Newton’s Three Laws',
        summary: 'Weight $mg$, Normal $N$, Tension $T$, Spring $kx$, Friction $f$, and $F_{\\text{net}} = dp/dt = ma$.',
        coreIntuition: 'Objects naturally resist changes to their motion (inertia); force is simply what changes momentum, and every push between two objects is mutual.',
        realWorldExample: 'When a bus brakes suddenly, passengers lurch forward not because a force pushed them forward, but because their bodies kept moving at the bus’s previous speed.',
        notes: [
          '**Newton’s 1st Law:** Defines inertial frames—velocity stays constant unless $\\mathbf{F}_{\\text{net}} \\neq 0$.',
          '**Newton’s 2nd Law:** $\\mathbf{F}_{\\text{net}} = \\frac{d\\mathbf{p}}{dt} = m\\mathbf{a}$ (for constant mass).',
          '**Newton’s 3rd Law:** Action and reaction are equal and opposite, and **always act on two different bodies** (so they never cancel in one FBD!).',
        ],
        keyEquations: ['eq-newton-2'],
        workedExamples: [
          {
            id: 'ex-u03-b',
            title: 'Tension in a Two-Block Pull',
            question: 'Two blocks ($2\\,\\text{kg}$ and $3\\,\\text{kg}$) connected by a light string are pulled on a smooth floor by $F = 20\\,\\text{N}$ on the $3\\,\\text{kg}$ block. Find string tension $T$.',
            given: ['$m_1 = 2\\,\\text{kg}$', '$m_2 = 3\\,\\text{kg}$', '$F = 20\\,\\text{N}$'],
            steps: [
              'System acceleration: $a = \\frac{F}{m_1 + m_2} = \\frac{20}{5} = 4\\,\\text{m/s}^2$.',
              'FBD of $2\\,\\text{kg}$ block: $T = m_1 a = 2 \\times 4 = 8\\,\\text{N}$.',
            ],
            finalAnswer: '$T = 8\\,\\text{N}$',
          },
        ],
      },
      {
        id: 'u03-inter',
        level: 'INTERMEDIATE',
        title: '4-Step FBD Isolation Protocol',
        summary: 'Isolate body, pick axes along acceleration, resolve forces, and solve $\\Sigma F_x = ma_x$, $\\Sigma F_y = ma_y$.',
        coreIntuition: 'A Free Body Diagram declutters the universe: you erase every other object and replace each touch with a clean force arrow.',
        realWorldExample: 'To design a bridge cable, engineers isolate a single steel joint and balance all horizontal and vertical tension components.',
        notes: [
          '**Step 1:** Sketch the isolated body alone. **Step 2:** Draw field forces ($mg$) + contact forces ($N, T, f$).',
          '**Step 3:** Align $+x$ along expected acceleration. **Step 4:** Write $\\Sigma F_x = ma_x$ and $\\Sigma F_y = ma_y$.',
        ],
        keyEquations: ['eq-newton-2'],
        workedExamples: [
          {
            id: 'ex-u03-i',
            title: 'Atwood Machine Acceleration',
            question: 'Masses $3\\,\\text{kg}$ and $5\\,\\text{kg}$ hang over a frictionless massless pulley ($g = 10\\,\\text{m/s}^2$). Find acceleration $a$.',
            given: ['$m_1 = 3\\,\\text{kg}$', '$m_2 = 5\\,\\text{kg}$'],
            steps: [
              'Equations: $5g - T = 5a$ and $T - 3g = 3a$.',
              'Add both: $(5 - 3)g = (5 + 3)a \\implies 20 = 8a \\implies a = 2.5\\,\\text{m/s}^2$.',
            ],
            finalAnswer: '$a = 2.5\\,\\text{m/s}^2$',
          },
        ],
      },
      {
        id: 'u03-adv',
        level: 'ADVANCED',
        title: 'Non-Inertial Frames & Pseudo Force',
        summary: 'Applying $\\mathbf{F}_{\\text{pseudo}} = -m\\mathbf{a}_{\\text{frame}}$ inside accelerating elevators, trains, or wedges.',
        coreIntuition: 'If you stand inside an accelerating elevator and treat it as stationary, you must invent a backward "ghost" push $-m\\mathbf{a}_{\\text{frame}}$ to make Newton’s laws work.',
        realWorldExample: 'Standing on a bathroom scale in an upward-accelerating elevator makes you feel heavier because the floor must push up with $N = m(g + a)$.',
        notes: [
          '**Pseudo Force Rule:** Always directed **opposite** to the frame’s acceleration $\\mathbf{a}_{\\text{frame}}$, with magnitude $m a_{\\text{frame}}$.',
          'In an elevator accelerating upward at $a$, apparent weight is $N = m(g + a)$; accelerating downward, $N = m(g - a)$.',
        ],
        keyEquations: ['eq-pseudo'],
        workedExamples: [
          {
            id: 'ex-u03-a',
            title: 'Accelerating Elevator Scale Reading',
            question: 'A $60\\,\\text{kg}$ student stands on a scale in an elevator accelerating upward at $2\\,\\text{m/s}^2$ ($g = 10\\,\\text{m/s}^2$). What does the scale read in Newtons?',
            given: ['$m = 60\\,\\text{kg}$', '$a_{\\text{frame}} = 2\\,\\text{m/s}^2$ upward'],
            steps: [
              'In the elevator frame, pseudo force $F_p = m a_{\\text{frame}} = 60(2) = 120\\,\\text{N}$ acts downward.',
              'Balance vertical forces: $N = mg + F_p = 60(10) + 120 = 720\\,\\text{N}$.',
            ],
            finalAnswer: '$N = 720\\,\\text{N}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-04',
    number: '04',
    title: 'Friction',
    epigraph: 'Static friction matches your push up to a limit; kinetic friction taxes every sliding meter.',
    summary: 'Self-adjusting static friction, kinetic & rolling friction, angle of repose, and minimum pulling force.',
    topics: [
      {
        id: 'u04-basic',
        level: 'BASIC',
        title: 'Static, Kinetic, Rolling Friction & Normal Variations',
        summary: 'Self-adjusting $0 \\le f_s \\le \\mu_s N$, kinetic $f_k = \\mu_k N$, rolling friction, and $N$ on inclines or angled pulls.',
        coreIntuition: 'Friction is not a fixed number—static friction is smart and only pushes back as hard as needed to stop slipping, up to a breaking threshold $\\mu_s N$.',
        realWorldExample: 'Pulling a heavy suitcase at an upward angle feels easier than pushing it downward because lifting slightly reduces the normal force $N$, shrinking friction.',
        notes: [
          '**Static vs Kinetic:** $0 \\le f_s \\le \\mu_s N$, whereas once sliding begins, $f_k = \\mu_k N$ (typically $\\mu_k < \\mu_s$). Rolling friction is much smaller than sliding friction.',
          '**Normal Force Variations:** On an incline, $N = mg\\cos\\theta$. With an angled pull $F$ at angle $\\alpha$ above horizontal, $N = mg - F\\sin\\alpha$.',
        ],
        keyEquations: ['eq-incline-friction'],
        workedExamples: [
          {
            id: 'ex-u04-b',
            title: 'Self-Adjusting Static Friction Check',
            question: 'A $10\\,\\text{kg}$ crate rests on a floor ($\\mu_s = 0.4, g = 10\\,\\text{m/s}^2$). A horizontal force of $25\\,\\text{N}$ is applied. Find the friction force.',
            given: ['$m = 10\\,\\text{kg}$', '$\\mu_s = 0.4$', '$F_{\\text{app}} = 25\\,\\text{N}$'],
            steps: [
              'Max static friction $f_{s,\\max} = \\mu_s N = 0.4(100) = 40\\,\\text{N}$.',
              'Since $F_{\\text{app}} = 25\\,\\text{N} < 40\\,\\text{N}$, the crate stays at rest and $f_s = 25\\,\\text{N}$.',
            ],
            finalAnswer: '$f_s = 25\\,\\text{N}$',
          },
        ],
      },
      {
        id: 'u04-adv',
        level: 'ADVANCED',
        title: 'Angle of Repose & Minimum Pulling Force',
        summary: 'Angle of repose $\\tan\\theta_r = \\mu_s$, minimum pull $F_{\\min} = \\frac{\\mu mg}{\\sqrt{1+\\mu^2}}$ at $\\tan\\alpha = \\mu$, and incline stability.',
        coreIntuition: 'Tilting a ramp increases gravity’s downward pull while shrinking normal grip; the exact angle where slipping starts reveals $\\mu_s$ directly.',
        realWorldExample: 'Dumping sand onto a flat surface always forms a cone with a characteristic slope angle—its angle of repose.',
        notes: [
          '**Angle of Repose:** At impending slip, $mg\\sin\\theta_r = \\mu_s mg\\cos\\theta_r \\implies \\tan\\theta_r = \\mu_s$.',
          '**Minimum Pulling Force:** Pulling at angle $\\alpha$ reduces $N$, giving $F_{\\min} = \\frac{\\mu mg}{\\sqrt{1 + \\mu^2}}$ when $\\tan\\alpha = \\mu$.',
        ],
        keyEquations: ['eq-incline-friction', 'eq-repose-min'],
        workedExamples: [
          {
            id: 'ex-u04-a',
            title: '37° Incline Block Stability',
            question: 'A $5\\,\\text{kg}$ block sits on a $37^\\circ$ incline ($\\sin 37^\\circ = 0.6, \\cos 37^\\circ = 0.8$) with $\\mu_s = 0.8, \\mu_k = 0.5$ ($g = 10\\,\\text{m/s}^2$). Does it slide?',
            given: ['$\\theta = 37^\\circ$', '$\\mu_s = 0.8$', '$m = 5\\,\\text{kg}$'],
            steps: [
              'Driving force down slope: $mg\\sin 37^\\circ = 50(0.6) = 30\\,\\text{N}$.',
              'Max static friction: $f_{s,\\max} = \\mu_s mg\\cos 37^\\circ = 0.8(50)(0.8) = 32\\,\\text{N}$.',
              'Since $30\\,\\text{N} < 32\\,\\text{N}$ (equivalently $\\tan 37^\\circ = 0.75 < \\mu_s = 0.8$), it **remains at rest**.',
            ],
            finalAnswer: 'Does not slide; static friction $= 30\\,\\text{N}$.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-05',
    number: '05',
    title: 'Circular Motion',
    epigraph: 'Curving a path always demands an inward radial acceleration.',
    summary: 'Angular coordinates, centripetal vs tangential acceleration, centrifugal pitfall, and banked roads.',
    topics: [
      {
        id: 'u05-basic',
        level: 'BASIC',
        title: 'Angular Coordinates, ω, α & Tangential Relations',
        summary: 'Arc length $s = r\\theta$, $\\omega = d\\theta/dt$, $\\alpha = d\\omega/dt$, $v = r\\omega$, and $a_t = r\\alpha$.',
        coreIntuition: 'Every point on a spinning ceiling fan sweeps the same angle $\\theta$ per second, but the tip travels faster in meters per second because its radius $r$ is larger.',
        realWorldExample: 'On a merry-go-round, standing near the outer edge feels much windier than standing near the center because $v = r\\omega$.',
        notes: [
          '**Angle & Rates:** $s = r\\theta$ (in radians), $\\omega = \\frac{d\\theta}{dt} = 2\\pi f$, $\\alpha = \\frac{d\\omega}{dt}$.',
          '**Linear–Angular Bridge:** $v = r\\omega$ and tangential acceleration $a_t = r\\alpha$.',
        ],
        keyEquations: ['eq-circular'],
        workedExamples: [
          {
            id: 'ex-u05-b',
            title: 'Wheel Revolutions to Angular Velocity',
            question: 'A wheel makes $3$ revolutions per second. Find its angular velocity $\\omega$ in $\\text{rad/s}$.',
            given: ['$f = 3\\,\\text{rev/s}$'],
            steps: [
              'One revolution equals $2\\pi\\,\\text{rad}$.',
              '$\\omega = 2\\pi f = 2\\pi(3) = 6\\pi\\,\\text{rad/s}$.',
            ],
            finalAnswer: '$6\\pi\\,\\text{rad/s}$',
          },
        ],
      },
      {
        id: 'u05-adv',
        level: 'ADVANCED',
        title: 'Centripetal Acceleration, Banking & Vertical Circles',
        summary: '$a_c = v^2/r = \\omega^2 r$, $a = \\sqrt{a_c^2 + a_t^2}$, centrifugal pitfall, banked turns, and vertical circle $v_{\\min} = \\sqrt{gr}$.',
        coreIntuition: 'Even at constant speed, turning changes velocity’s direction—requiring a real inward force. "Centrifugal force" is only a pseudo-force felt inside the turning car.',
        realWorldExample: 'Highway curves are tilted (banked) inward so the road’s normal force itself helps steer the car around the bend, even on slick rain.',
        notes: [
          '**Total Acceleration:** $a_c = \\frac{v^2}{r} = \\omega^2 r$ (inward), $a_t = r\\alpha$ (along tangent), so $a_{\\text{net}} = \\sqrt{a_c^2 + a_t^2}$.',
          '**Banking of Roads:** Ideal frictionless banking speed: $v = \\sqrt{rg\\tan\\theta}$. With friction $\\mu$: $v_{\\max} = \\sqrt{rg\\frac{\\mu + \\tan\\theta}{1 - \\mu\\tan\\theta}}$.',
          '**Vertical Circle:** Minimum top speed for taut string: $v_{\\min} = \\sqrt{gr}$; minimum bottom speed: $\\sqrt{5gr}$.',
        ],
        keyEquations: ['eq-circular', 'eq-banking'],
        workedExamples: [
          {
            id: 'ex-u05-a',
            title: 'Ideal Banked Turn Speed',
            question: 'A circular track of radius $40\\,\\text{m}$ is banked at $45^\\circ$ ($g = 10\\,\\text{m/s}^2$). Find the ideal speed requiring zero friction.',
            given: ['$r = 40\\,\\text{m}$', '$\\theta = 45^\\circ$', '$g = 10\\,\\text{m/s}^2$'],
            steps: [
              'Use $v = \\sqrt{rg\\tan\\theta}$.',
              '$v = \\sqrt{40 \\times 10 \\times \\tan 45^\\circ} = \\sqrt{400(1)} = 20\\,\\text{m/s}$.',
            ],
            finalAnswer: '$v = 20\\,\\text{m/s}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-06',
    number: '06',
    title: 'Work and Energy',
    epigraph: 'Energy is the universal currency of motion—forces merely transfer it between accounts.',
    summary: 'Constant & variable work, kinetic/potential/spring energy, conservative forces, and the Work–Energy Theorem.',
    topics: [
      {
        id: 'u06-basic',
        level: 'BASIC',
        title: 'Work, Kinetic Energy, Gravitational & Spring PE',
        summary: '$W = \\mathbf{F}\\cdot\\mathbf{d}$, $W = \\int \\mathbf{F}\\cdot d\\mathbf{r}$, $K = \\frac{1}{2}mv^2$, $U_g = mgh$, and $U_s = \\frac{1}{2}kx^2$.',
        coreIntuition: 'A force only does work when it pushes along the direction of motion; carrying a heavy bag horizontally on flat ground does zero gravitational work.',
        realWorldExample: 'Compressing a pogo-stick spring stores elastic potential energy $\\frac{1}{2}kx^2$, which converts directly into upward kinetic energy on rebound.',
        notes: [
          '**Work Done:** $W = \\mathbf{F}\\cdot\\mathbf{d} = Fd\\cos\\theta$. For variable forces, $W = \\int \\mathbf{F}\\cdot d\\mathbf{r}$.',
          '**Energy Forms:** Kinetic $K = \\frac{1}{2}mv^2$, Gravitational $U_g = mgh$, and Hooke’s Law ($F = -kx$) Spring PE $U_s = \\frac{1}{2}kx^2$.',
        ],
        keyEquations: ['eq-work-collision'],
        workedExamples: [
          {
            id: 'ex-u06-b',
            title: 'Spring Compression Energy',
            question: 'How much work is required to compress a spring of stiffness $k = 400\\,\\text{N/m}$ by $0.1\\,\\text{m}$ from equilibrium?',
            given: ['$k = 400\\,\\text{N/m}$', '$x = 0.1\\,\\text{m}$'],
            steps: [
              '$W = \\Delta U_s = \\frac{1}{2}kx^2$.',
              '$W = \\frac{1}{2}(400)(0.1)^2 = 200(0.01) = 2\\,\\text{J}$.',
            ],
            finalAnswer: '$2\\,\\text{J}$',
          },
        ],
      },
      {
        id: 'u06-adv',
        level: 'ADVANCED',
        title: 'Conservative Forces, Work–Energy Theorem & Conservation',
        summary: '$F = -dU/dx$, universal $W_{\\text{all}} = \\Delta K$, and $K_i + U_i + W_{\\text{nc}} = K_f + U_f$.',
        coreIntuition: 'Conservative forces (gravity, springs) act like refundable deposits—energy depends only on start and end positions; non-conservative forces (friction) burn energy as heat.',
        realWorldExample: 'A roller coaster reaches the same speed at the bottom of a drop regardless of whether the track is steep or curvy (neglecting friction).',
        notes: [
          '**Potential Gradient:** $F = -\\frac{dU}{dx}$ (equilibrium occurs where $dU/dx = 0$).',
          '**Universal Work–Energy Theorem:** $W_{\\text{all}} = \\Delta K$ holds even when friction or variable forces are present.',
        ],
        keyEquations: ['eq-work-collision', 'eq-energy-cons'],
        workedExamples: [
          {
            id: 'ex-u06-a',
            title: 'Block Sliding Down Ramp into Spring',
            question: 'A $2\\,\\text{kg}$ block slides from rest down a frictionless ramp of height $h = 5\\,\\text{m}$ and compresses a spring ($k = 200\\,\\text{N/m}$, $g = 10\\,\\text{m/s}^2$). Find max compression $x$.',
            given: ['$m = 2\\,\\text{kg}$', '$h = 5\\,\\text{m}$', '$k = 200\\,\\text{N/m}$'],
            steps: [
              'Conserve mechanical energy: $mgh = \\frac{1}{2}kx^2$.',
              '$2(10)(5) = \\frac{1}{2}(200)x^2 \\implies 100 = 100 x^2 \\implies x^2 = 1$.',
              '$x = 1.0\\,\\text{m}$.',
            ],
            finalAnswer: '$x = 1.0\\,\\text{m}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-07',
    number: '07',
    title: 'CoM and Momentum',
    epigraph: 'An entire system’s external motion collapses onto a single weighted average point.',
    summary: 'Discrete & continuous Centre of Mass, standard shapes, negative-mass cavity method, and momentum conservation.',
    topics: [
      {
        id: 'u07-inter',
        level: 'INTERMEDIATE',
        title: 'Centre of Mass, Standard Shapes & Cavity Method',
        summary: '$\\mathbf{r}_{\\text{cm}} = \\frac{\\Sigma m_i \\mathbf{r}_i}{\\Sigma m_i}$, continuous $\\frac{\\int \\mathbf{r}\\,dm}{\\int dm}$, standard shapes, and cavity subtraction.',
        coreIntuition: 'The Centre of Mass is the exact balance point where all mass moments cancel—even if that point sits in empty air, like the center of a donut.',
        realWorldExample: 'High jumpers arch their backs over the bar using the Fosbury Flop so their Centre of Mass passes *under* the bar while their body clears it.',
        notes: [
          '**Standard COMs:** Uniform rod: $L/2$; Triangular plate: $h/3$ from base; Semicircular ring: $2R/\\pi$; Solid hemisphere: $3R/8$ from flat face.',
          '**Negative-Mass Cavity Method:** Treat a cutout hole of mass $m_2$ as negative mass: $x_{\\text{cm}} = \\frac{m_1 x_1 - m_2 x_2}{m_1 - m_2}$.',
        ],
        keyEquations: ['eq-com'],
        workedExamples: [
          {
            id: 'ex-u07-i',
            title: 'Disc with Circular Cutout',
            question: 'From a uniform disc of radius $R$, a circular hole of radius $R/2$ is cut out with its center at $x = R/2$. Find the new COM.',
            given: ['Full disc mass $M$ at $x_1 = 0$', 'Cutout area $\\propto (R/2)^2 \\implies m_2 = M/4$ at $x_2 = R/2$'],
            steps: [
              'Apply cavity formula: $x_{\\text{cm}} = \\frac{M(0) - (M/4)(R/2)}{M - M/4}$.',
              '$x_{\\text{cm}} = \\frac{-MR/8}{3M/4} = -\\frac{R}{6}$.',
            ],
            finalAnswer: '$x_{\\text{cm}} = -R/6$ (opposite the hole)',
          },
        ],
      },
      {
        id: 'u07-adv',
        level: 'ADVANCED',
        title: 'System Momentum, Explosions & Ballistic Pendulum',
        summary: '$\\mathbf{P}_{\\text{sys}} = M\\mathbf{v}_{\\text{cm}}$, $\\mathbf{F}_{\\text{ext}} = 0 \\implies \\mathbf{P}_i = \\mathbf{P}_f$, and multi-stage momentum–energy problems.',
        coreIntuition: 'Internal explosions or pushes can fling fragments in opposite directions, yet the Centre of Mass glides smoothly on its original path as if nothing happened.',
        realWorldExample: 'When a firework shell explodes mid-air, its sparks scatter everywhere, but the Center of Mass of all sparks keeps following the exact same parabola.',
        notes: [
          '**Momentum Conservation:** When $\\mathbf{F}_{\\text{ext}} = 0$, $\\mathbf{v}_{\\text{cm}}$ remains constant and $\\mathbf{P}_i = \\mathbf{P}_f$.',
          '**Ballistic Pendulum:** Stage 1 (impact): conserve momentum ($mv = (m+M)V$). Stage 2 (swing): conserve mechanical energy ($\\frac{1}{2}(m+M)V^2 = (m+M)gh$).',
        ],
        keyEquations: ['eq-com', 'eq-work-collision'],
        workedExamples: [
          {
            id: 'ex-u07-a',
            title: 'Mid-Flight Shell Explosion',
            question: 'A $6\\,\\text{kg}$ shell moving horizontally at $10\\,\\text{m/s}$ explodes into a $2\\,\\text{kg}$ piece that stops dead and a $4\\,\\text{kg}$ piece. Find the $4\\,\\text{kg}$ piece’s speed.',
            given: ['$M = 6\\,\\text{kg}, u = 10\\,\\text{m/s}$', '$m_1 = 2\\,\\text{kg}, v_1 = 0$', '$m_2 = 4\\,\\text{kg}$'],
            steps: [
              'Conserve horizontal momentum: $6(10) = 2(0) + 4v_2$.',
              '$60 = 4v_2 \\implies v_2 = 15\\,\\text{m/s}$.',
            ],
            finalAnswer: '$v_2 = 15\\,\\text{m/s}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-08',
    number: '08',
    title: 'Collision',
    epigraph: 'Momentum always survives impact; restitution measures how much kinetic energy rebounds.',
    summary: 'Line of impact, coefficient of restitution, 1D head-on velocity formulas, and oblique 2D collisions.',
    topics: [
      {
        id: 'u08-inter',
        level: 'INTERMEDIATE',
        title: 'Line of Impact & Coefficient of Restitution',
        summary: 'Restitution $e = \\frac{v_2 - v_1}{u_1 - u_2}$, elastic ($e=1$), inelastic ($0 < e < 1$), and perfectly inelastic ($e=0$).',
        coreIntuition: 'The coefficient of restitution $e$ measures "bounciness": $e=1$ is a super-bouncy elastic impact, while $e=0$ means the objects stick together like clay.',
        realWorldExample: 'Drop a tennis ball onto concrete ($e \\approx 0.75$): it bounces back to $e^2 \\approx 56\\%$ of its original height.',
        notes: [
          '**Line of Impact:** The common normal at the contact point; impulsive contact forces act strictly along this line.',
          '**Restitution:** $e = \\frac{\\text{relative speed of separation}}{\\text{relative speed of approach}} = \\frac{v_2 - v_1}{u_1 - u_2}$ (along line of impact).',
        ],
        keyEquations: ['eq-work-collision'],
        workedExamples: [
          {
            id: 'ex-u08-i',
            title: 'Perfectly Inelastic Collision',
            question: 'A $2\\,\\text{kg}$ ball at $6\\,\\text{m/s}$ hits a $4\\,\\text{kg}$ ball at rest and they stick together ($e = 0$). Find common velocity $v$.',
            given: ['$m_1 = 2\\,\\text{kg}, u_1 = 6\\,\\text{m/s}$', '$m_2 = 4\\,\\text{kg}, u_2 = 0$'],
            steps: [
              '$m_1 u_1 + m_2 u_2 = (m_1 + m_2)v \\implies 2(6) = (2 + 4)v$.',
              '$12 = 6v \\implies v = 2\\,\\text{m/s}$.',
            ],
            finalAnswer: '$v = 2\\,\\text{m/s}$',
          },
        ],
      },
      {
        id: 'u08-adv',
        level: 'ADVANCED',
        title: '1D Head-On Formulas & Oblique 2D Collisions',
        summary: 'Exact $v_1, v_2$ formulas for general $e$, oblique normal vs common-tangent decomposition, and off-center impacts.',
        coreIntuition: 'In an angled (oblique) billiards shot, velocity parallel to the tangent plane feels zero impulse and stays completely unchanged—only the normal component bounces.',
        realWorldExample: 'When a cue ball strikes an object ball off-center, the object ball shoots along the line of centers while the cue ball’s tangent velocity carries it sideways.',
        notes: [
          '**1D General Collision:** $v_1 = \\frac{(m_1 - e m_2)u_1 + (1+e)m_2 u_2}{m_1 + m_2}$ and $v_2 = \\frac{(m_2 - e m_1)u_2 + (1+e)m_1 u_1}{m_1 + m_2}$.',
          '**Equal-Mass Elastic ($e=1, m_1=m_2$):** Velocities exchange completely; if target is at rest, the incoming ball stops dead.',
        ],
        keyEquations: ['eq-collision-1d'],
        workedExamples: [
          {
            id: 'ex-u08-a',
            title: '1D Collision with Restitution e = 0.5',
            question: 'A $2\\,\\text{kg}$ ball at $6\\,\\text{m/s}$ strikes an identical $2\\,\\text{kg}$ ball at rest with $e = 0.5$. Find their velocities after impact.',
            given: ['$m_1 = m_2 = 2\\,\\text{kg}$', '$u_1 = 6\\,\\text{m/s}, u_2 = 0$', '$e = 0.5$'],
            steps: [
              '$v_1 = \\frac{(1 - e)u_1}{2} = \\frac{(1 - 0.5)(6)}{2} = 1.5\\,\\text{m/s}$.',
              '$v_2 = \\frac{(1 + e)u_1}{2} = \\frac{(1 + 0.5)(6)}{2} = 4.5\\,\\text{m/s}$.',
            ],
            finalAnswer: '$v_1 = 1.5\\,\\text{m/s}$, $v_2 = 4.5\\,\\text{m/s}$',
          },
        ],
      },
    ],
  },
];
