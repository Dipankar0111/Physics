import type { ChapterEntry } from './physicsTypes';

export const UNITS_9_TO_16: ChapterEntry[] = [
  {
    id: 'unit-09',
    number: '09',
    title: 'Rotational Motion',
    epigraph: 'Rotation mirrors translation when mass becomes moment of inertia.',
    summary: 'Linear-rotational analogy, torque, Moment of Inertia & axis theorems, angular momentum, and pure rolling.',
    topics: [
      {
        id: 'u09-basic',
        level: 'BASIC',
        title: 'Rotational Analogy, Torque & Angular Kinematics',
        summary: '$x \\leftrightarrow \\theta, v \\leftrightarrow \\omega, a \\leftrightarrow \\alpha, F \\leftrightarrow \\tau, m \\leftrightarrow I$, torque $\\boldsymbol{\\tau} = \\mathbf{r}\\times\\mathbf{F}$, and $\\tau_{\\text{net}} = I\\alpha$.',
        coreIntuition: 'Turning a heavy door requires pushing far from the hinges—torque combines how hard you push with how far from the pivot you push.',
        realWorldExample: 'Door handles are always mounted on the edge farthest from the hinges because maximizing lever arm $r$ maximizes torque $\\tau = rF\\sin\\theta$ for the same push.',
        notes: [
          '**Analogy Map:** $x \\leftrightarrow \\theta$, $v \\leftrightarrow \\omega$, $a \\leftrightarrow \\alpha$, $F \\leftrightarrow \\tau$, $m \\leftrightarrow I$, $p \\leftrightarrow L$.',
          '**Rotational Newton’s 2nd Law:** $\\tau_{\\text{net}} = I\\alpha$, with $\\omega = \\omega_0 + \\alpha t$, $\\theta = \\omega_0 t + \\frac{1}{2}\\alpha t^2$, $\\omega^2 = \\omega_0^2 + 2\\alpha\\theta$.',
        ],
        keyEquations: ['eq-torque'],
        workedExamples: [
          {
            id: 'ex-u09-b',
            title: 'Wheel Torque & Angular Acceleration',
            question: 'A tangential force of $12\\,\\text{N}$ acts at the rim of a flywheel ($R = 0.5\\,\\text{m}$, $I = 2\\,\\text{kg}\\cdot\\text{m}^2$). Find angular acceleration $\\alpha$.',
            given: ['$F = 12\\,\\text{N}$', '$R = 0.5\\,\\text{m}$', '$I = 2\\,\\text{kg}\\cdot\\text{m}^2$'],
            steps: [
              'Torque $\\tau = R F = 0.5 \\times 12 = 6\\,\\text{N}\\cdot\\text{m}$.',
              'Angular acceleration $\\alpha = \\frac{\\tau}{I} = \\frac{6}{2} = 3\\,\\text{rad/s}^2$.',
            ],
            finalAnswer: '$\\alpha = 3\\,\\text{rad/s}^2$',
          },
        ],
      },
      {
        id: 'u09-inter',
        level: 'INTERMEDIATE',
        title: 'Moment of Inertia & Axis Theorems',
        summary: '$I = \\int r^2\\,dm$, Parallel Axis Theorem ($I = I_{\\text{cm}} + Md^2$), Perpendicular Axis Theorem ($I_z = I_x + I_y$), and standard bodies table.',
        coreIntuition: 'Moment of inertia depends not just on how heavy an object is, but on how far its mass sits from the spin axis—mass near the rim resists spinning far more.',
        realWorldExample: 'A figure skater spins much faster when pulling her arms inward because bringing mass closer to the spin axis shrinks $I$, forcing $\\omega$ to rise.',
        notes: [
          '**Standard Bodies ($I_{\\text{cm}}$):** Rod (center): $\\frac{1}{12}ML^2$; Rod (end): $\\frac{1}{3}ML^2$; Ring (axis): $MR^2$; Ring (diameter): $\\frac{1}{2}MR^2$; Disc: $\\frac{1}{2}MR^2$; Solid Sphere: $\\frac{2}{5}MR^2$; Hollow Sphere: $\\frac{2}{3}MR^2$.',
          '**Axis Theorems:** Parallel: $I = I_{\\text{cm}} + Md^2$. Perpendicular (planar): $I_z = I_x + I_y$.',
        ],
        keyEquations: ['eq-moi'],
        workedExamples: [
          {
            id: 'ex-u09-i',
            title: 'Disc About Rim Axis',
            question: 'A uniform disc ($M = 4\\,\\text{kg}, R = 0.5\\,\\text{m}$) rotates about an axis through its rim perpendicular to its plane. Find $I$.',
            given: ['$M = 4\\,\\text{kg}$', '$R = 0.5\\,\\text{m}$', '$d = R$'],
            steps: [
              '$I_{\\text{cm}} = \\frac{1}{2}MR^2 = \\frac{1}{2}(4)(0.5)^2 = 0.5\\,\\text{kg}\\cdot\\text{m}^2$.',
              '$I = I_{\\text{cm}} + MR^2 = 0.5 + 4(0.25) = 1.5\\,\\text{kg}\\cdot\\text{m}^2$.',
            ],
            finalAnswer: '$I = 1.5\\,\\text{kg}\\cdot\\text{m}^2$',
          },
        ],
      },
      {
        id: 'u09-adv',
        level: 'ADVANCED',
        title: 'Angular Momentum, Biker Lean & Pure Rolling',
        summary: '$L = I\\omega$, $I_1\\omega_1 = I_2\\omega_2$, biker lean $\\tan\\theta = v^2/(rg)$, and pure rolling $K_{\\text{total}} = \\frac{1}{2}Mv_{\\text{cm}}^2(1 + k^2/R^2)$.',
        coreIntuition: 'Pure rolling marries translation and rotation cleanly so the bottom contact point is momentarily stationary against the ground—no skidding, no friction loss.',
        realWorldExample: 'A cyclist leans inward into a sharp turn at $\\tan\\theta = v^2/(rg)$ so the resultant of normal force and friction passes straight through the bike’s centre of mass.',
        notes: [
          '**Angular Momentum Conservation:** If $\\tau_{\\text{ext}} = 0$, $I_1\\omega_1 = I_2\\omega_2$.',
          '**Pure Rolling:** $v_{\\text{cm}} = R\\omega$ and $K_{\\text{total}} = \\frac{1}{2}Mv_{\\text{cm}}^2\\left(1 + \\frac{k^2}{R^2}\\right)$, where $k = \\sqrt{I/M}$ is radius of gyration.',
        ],
        keyEquations: ['eq-rolling'],
        workedExamples: [
          {
            id: 'ex-u09-a',
            title: 'Rolling Solid Sphere Kinetic Energy',
            question: 'A solid sphere ($M = 5\\,\\text{kg}, k^2/R^2 = 2/5$) rolls without slipping at $v_{\\text{cm}} = 4\\,\\text{m/s}$. Find total kinetic energy.',
            given: ['$M = 5\\,\\text{kg}$', '$v_{\\text{cm}} = 4\\,\\text{m/s}$', '$k^2/R^2 = 0.4$'],
            steps: [
              '$K_{\\text{total}} = \\frac{1}{2}Mv_{\\text{cm}}^2(1 + k^2/R^2)$.',
              '$K_{\\text{total}} = \\frac{1}{2}(5)(4)^2(1 + 0.4) = 40 \\times 1.4 = 56\\,\\text{J}$.',
            ],
            finalAnswer: '$K_{\\text{total}} = 56\\,\\text{J}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-10',
    number: '10',
    title: 'Rigid Bodies and Joints',
    epigraph: 'Every machine begins as a vocabulary of rigid links and constrained joints.',
    summary: 'Mechanisms vs machines, link types, kinematic pairs (R, P, H, C, S, E), and lower vs higher pairs.',
    topics: [
      {
        id: 'u10-basic',
        level: 'BASIC',
        title: 'Links, Mechanisms vs Machines & Kinematic Pairs',
        summary: 'Binary/ternary/quaternary links, Revolute (R), Prismatic (P), Screw (H), Cylindrical (C), Spherical (S), and Planar (E) pairs.',
        coreIntuition: 'A mechanism guides motion; a machine adds useful power transmission. Every joint removes specific freedoms while allowing the exact motion you want.',
        realWorldExample: 'A laptop hinge is a Revolute (R) pair allowing 1 rotation, while a syringe plunger is a Prismatic (P) pair allowing 1 straight-line slide.',
        notes: [
          '**Link Classification:** Binary (2 joints), Ternary (3 joints), Quaternary (4 joints).',
          '**6 Lower Pairs:** Revolute (R, 1 DoF), Prismatic (P, 1 DoF), Screw/Helical (H, 1 DoF), Cylindrical (C, 2 DoF), Spherical (S, 3 DoF), Planar (E, 3 DoF).',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u10-b',
            title: 'Identifying Kinematic Pairs in a Car',
            question: 'Classify the joints in (a) a car door hinge, (b) a hydraulic piston, and (c) a ball-and-socket mirror mount.',
            given: ['Door hinge: pure rotation', 'Piston: pure slide', 'Mirror mount: 3-axis tilt'],
            steps: [
              '(a) Pure rotation about 1 axis $\\implies$ Revolute (R) pair (1 DoF).',
              '(b) Pure translation along 1 axis $\\implies$ Prismatic (P) pair (1 DoF).',
              '(c) 3D rotation about a point $\\implies$ Spherical (S) pair (3 DoF).',
            ],
            finalAnswer: 'R (1 DoF), P (1 DoF), S (3 DoF)',
          },
        ],
      },
      {
        id: 'u10-inter',
        level: 'INTERMEDIATE',
        title: 'Lower vs Higher Pairs & Open vs Closed Loops',
        summary: 'Surface contact vs point/line contact, Hertzian contact stress, and closed-loop mechanisms vs open-loop robotic arms.',
        coreIntuition: 'Lower pairs spread load over a broad surface (low wear), whereas higher pairs concentrate force onto a tiny line or point—demanding hardened steel.',
        realWorldExample: 'Gear teeth and cam-roller followers meet along a thin line (Higher Pair, high Hertzian stress), while an industrial robot arm is an open-loop chain.',
        notes: [
          '**Lower vs Higher Pairs:** Lower pairs = surface contact (R, P, C, S); Higher pairs = point/line contact (cam-follower, meshing gear teeth, wheel on rail) with high Hertzian stress.',
          '**Closed vs Open Loop:** Closed-loop linkages (4-bar) offer high rigidity; open-loop serial chains (robotic manipulators) offer wide workspace.',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u10-i',
            title: 'Classifying Gear Teeth & Pin Joints',
            question: 'Why do meshing spur gear teeth count as a Higher Pair ($J_2$) while the axle bearing counts as a Lower Pair ($J_1$)?',
            given: ['Gear teeth touch along a line', 'Axle shaft touches bearing sleeve over a cylindrical surface'],
            steps: [
              'Line/point contact allows both rolling and sliding (2 DoF) $\\implies$ Higher Pair ($J_2$).',
              'Surface contact between shaft and sleeve allows 1 rotation (1 DoF) $\\implies$ Lower Pair ($J_1$).',
            ],
            finalAnswer: 'Gear mesh = Higher Pair ($J_2$); Bearing = Lower Pair ($J_1$).',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-11',
    number: '11',
    title: 'Degrees of Freedom',
    epigraph: 'Count the links, subtract the joint constraints, and you know exactly how many motors you need.',
    summary: '3D vs Planar DoF, Kutzbach/Grübler equations, multiple links at one pin, and redundant DoF.',
    topics: [
      {
        id: 'u11-inter',
        level: 'INTERMEDIATE',
        title: '3D vs Planar Mobility & Kutzbach Equations',
        summary: '3D (6 DoF) vs Planar (3 DoF), Spatial $M = 6(L-1) - 5J_1 - 4J_2 - 3J_3 - 2J_4 - J_5$, and Planar $M = 3(L-1) - 2J_1 - J_2$.',
        coreIntuition: 'A free flat plate on a table has 3 freedoms ($x, y, \\theta$). Every pin joint glues two points together, removing 2 freedoms.',
        realWorldExample: 'An excavator’s hydraulic linkage moves in a vertical plane with 1 or 2 actuators—Kutzbach’s equation tells engineers how many cylinders are needed to lock its pose.',
        notes: [
          '**Planar Kutzbach:** $M = 3(L - 1) - 2J_1 - J_2$, where $L$ = total links (including ground), $J_1$ = 1-DoF lower pairs, $J_2$ = 2-DoF higher pairs.',
          '**Spatial Grübler:** $M = 6(L - 1) - 5J_1 - 4J_2 - 3J_3 - 2J_4 - J_5$.',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u11-i',
            title: '6-Link Planar Mechanism Mobility',
            question: 'A planar mechanism has $6$ links (including fixed link) connected by $7$ revolute joints and no higher pairs. Find its mobility $M$.',
            given: ['$L = 6$', '$J_1 = 7$', '$J_2 = 0$'],
            steps: [
              'Apply $M = 3(L - 1) - 2J_1 - J_2$.',
              '$M = 3(6 - 1) - 2(7) - 0 = 15 - 14 = 1$.',
            ],
            finalAnswer: '$M = 1$ (Single-DoF mechanism)',
          },
        ],
      },
      {
        id: 'u11-adv',
        level: 'ADVANCED',
        title: 'Ternary Pins, Higher Pairs & Locking Intuition',
        summary: 'Multiple links at one pin ($k$ links $= k - 1$ binary joints), redundant DoF, and the locking intuition method.',
        coreIntuition: 'If 3 links meet at a single bolt, that single pin actually creates 2 independent joint constraints ($k - 1 = 3 - 1 = 2$); missing this is the #1 exam trap!',
        realWorldExample: 'A folding camping chair has 3 bars sharing one central rivet—you must count that rivet as 2 binary joints, not 1.',
        notes: [
          '**Multiple-Link Pin Rule:** If $k$ links meet at one pin joint, it counts as $(k - 1)$ binary $J_1$ joints.',
          '**Locking Intuition:** Mentally freeze $M$ independent input links; if the entire mechanism becomes a rigid truss ($M=0$), your DoF count is exact.',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u11-a',
            title: 'Linkage with Shared Pin & Cam Pair',
            question: 'A planar mechanism has $L = 5$ links, $4$ simple pin joints, $1$ ternary pin (3 links meeting), and $1$ cam-follower higher pair. Find $M$.',
            given: ['$L = 5$', 'Simple pins $= 4$', 'Ternary pin $= 3 - 1 = 2$ binary joints', '$J_2 = 1$'],
            steps: [
              'Total lower pairs $J_1 = 4 + 2 = 6$.',
              '$M = 3(5 - 1) - 2(6) - 1 = 12 - 12 - 1 = -1$ (overconstrained/locked).',
            ],
            finalAnswer: '$M = -1$ (Statically indeterminate structure)',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-12',
    number: '12',
    title: '4 Bar Mechanisms',
    epigraph: 'Four rigid bars and four pins generate nearly every planar motion in engineering.',
    summary: 'RRRR, Slider-Crank, Scotch Yoke, Grashof inversions, offset slider-crank, and Freudenstein’s equation.',
    topics: [
      {
        id: 'u12-basic',
        level: 'BASIC',
        title: '4-Bar Families & Link Roles',
        summary: 'RRRR, RRRP (Slider-Crank), RRPP (Scotch Yoke / Elliptic Trammel), PRRP, and Ground/Crank/Coupler/Rocker roles.',
        coreIntuition: 'In a 4-bar loop, one bar is bolted to the table (Ground), the input bar spins or swings (Crank/Rocker), the middle bar floats (Coupler), and the output bar follows.',
        realWorldExample: 'Windshield wipers on a car use a 4-bar linkage to convert the electric motor’s continuous spinning into a back-and-forth sweep.',
        notes: [
          '**4-Bar Families:** RRRR (four pins), RRRP (Slider-Crank engine piston), RRPP (Scotch Yoke / Elliptic Trammel), PRRP (double slider).',
          '**Link Roles:** $L_1$ = Ground (fixed), $L_2$ = Input/Crank, $L_3$ = Coupler (floating), $L_4$ = Output/Rocker.',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u12-b',
            title: 'Identifying Slider-Crank Roles',
            question: 'In a car engine’s RRRP slider-crank, identify which physical part acts as Ground, Crank, Coupler, and Slider.',
            given: ['Engine block, crankshaft, connecting rod, piston'],
            steps: [
              'Engine block = Ground ($L_1$); Crankshaft = Crank ($L_2$); Connecting rod = Coupler ($L_3$); Piston = Slider (P).',
            ],
            finalAnswer: 'Block ($L_1$), Crankshaft ($L_2$), Rod ($L_3$), Piston (Slider)',
          },
        ],
      },
      {
        id: 'u12-inter',
        level: 'INTERMEDIATE',
        title: 'Grashof’s Criterion & Inversions',
        summary: '$s + l \\le p + q$ (Crank-Rocker, Double-Crank, Double-Rocker) vs Non-Grashof ($s + l > p + q$: Triple-Rocker) and Offset Slider-Crank ($r + e \\le l$).',
        coreIntuition: 'Grashof’s rule is a simple length inequality: if the shortest plus longest bar fit inside the sum of the other two, at least one bar can spin a full $360^\\circ$.',
        realWorldExample: 'Changing which bar of the exact same 4-bar kit you bolt to the table (inversion) flips it from a pumpjack crank-rocker into a drag-link double-crank.',
        simulation: 'four-bar',
        notes: [
          '**Grashof ($s + l \\le p + q$):** Fix $s$ $\\implies$ **Double-Crank**; Fix link adjacent to $s$ $\\implies$ **Crank–Rocker**; Fix link opposite $s$ $\\implies$ **Double-Rocker**.',
          '**Non-Grashof ($s + l > p + q$):** **Triple-Rocker**—no link can make a full rotation.',
          '**Offset Slider-Crank:** Crank rotates $360^\\circ$ iff $r + e \\le l_{\\text{coupler}}$.',
        ],
        keyEquations: ['eq-grashof'],
        workedExamples: [
          {
            id: 'ex-u12-i',
            title: 'Grashof Inversion Check (ABCD)',
            question: 'A 4-bar linkage has $AB = 3\\,\\text{cm}, BC = 7\\,\\text{cm}, CD = 6\\,\\text{cm}, DA = 8\\,\\text{cm}$. Check Grashof and name the mechanism when $AB$, $DA$, or $CD$ is fixed.',
            given: ['$s = 3, l = 8, p = 7, q = 6$'],
            steps: [
              '$s + l = 3 + 8 = 11 \\le p + q = 7 + 6 = 13 \\implies$ Grashof.',
              'Fix $AB$ (shortest) $\\implies$ Double-Crank; Fix $DA$ (adjacent) $\\implies$ Crank–Rocker; Fix $CD$ (opposite) $\\implies$ Double-Rocker.',
            ],
            finalAnswer: 'Grashof; Double-Crank, Crank–Rocker, Double-Rocker',
          },
        ],
      },
      {
        id: 'u12-adv',
        level: 'ADVANCED',
        title: 'Vector Loop Closure & Freudenstein’s Equation',
        summary: '$\\mathbf{r}_2 + \\mathbf{r}_3 - \\mathbf{r}_4 - \\mathbf{r}_1 = 0$ and Freudenstein’s $k_1\\cos\\theta_4 - k_2\\cos\\theta_2 + k_3 = \\cos(\\theta_2 - \\theta_4)$.',
        coreIntuition: 'Because the 4 bars form a closed polygon, walking around all 4 vectors must return to zero—eliminating the coupler angle $\\theta_3$ yields Freudenstein’s exact input–output law.',
        realWorldExample: 'Robotics engineers use Freudenstein’s equation to compute exact link lengths when designing a mechanical finger that must hit three precise angles.',
        notes: [
          '**Vector Loop:** $\\mathbf{r}_2 + \\mathbf{r}_3 - \\mathbf{r}_4 - \\mathbf{r}_1 = 0$.',
          '**Freudenstein’s Equation:** $k_1\\cos\\theta_4 - k_2\\cos\\theta_2 + k_3 = \\cos(\\theta_2 - \\theta_4)$, where $k_1 = r_1/r_2$, $k_2 = r_1/r_4$, $k_3 = \\frac{r_1^2 + r_2^2 - r_3^2 + r_4^2}{2 r_2 r_4}$.',
        ],
        keyEquations: ['eq-freudenstein'],
        workedExamples: [
          {
            id: 'ex-u12-a',
            title: 'Computing Freudenstein Constants',
            question: 'For $r_1 = 8, r_2 = 3, r_3 = 7, r_4 = 6$, compute $k_1$, $k_2$, and $k_3$.',
            given: ['$r_1 = 8, r_2 = 3, r_3 = 7, r_4 = 6$'],
            steps: [
              '$k_1 = r_1/r_2 = 8/3 \\approx 2.67$; $k_2 = r_1/r_4 = 8/6 \\approx 1.33$.',
              '$k_3 = \\frac{64 + 9 - 49 + 36}{2(3)(6)} = \\frac{60}{36} \\approx 1.67$.',
            ],
            finalAnswer: '$k_1 = 2.67$, $k_2 = 1.33$, $k_3 = 1.67$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-13',
    number: '13',
    title: 'Understanding Mechanisms',
    epigraph: 'Drives translate rotary power across shafts or into straight-line strokes.',
    summary: 'Rotation-to-Rotation (R2R) chain/belt drives and Rotation-to-Translation (R2T) cam/slider-crank drives.',
    topics: [
      {
        id: 'u13-inter',
        level: 'INTERMEDIATE',
        title: 'Rotation-to-Rotation (R2R) Drives',
        summary: 'Chain–Sprocket ($\\omega_2/\\omega_1 = N_1/N_2$), Open vs Crossed Belt–Pulley ($\\omega_2/\\omega_1 = D_1/D_2$), and RRRR linkages.',
        coreIntuition: 'A smaller driven pulley or sprocket spins faster than a larger driver because the same length of belt or chain passes over fewer teeth per revolution.',
        realWorldExample: 'Shifting your bicycle chain onto a smaller rear cog makes the rear wheel spin faster for the same pedaling cadence.',
        notes: [
          '**Chain–Sprocket:** Positive (no-slip) drive with $\\frac{\\omega_2}{\\omega_1} = \\frac{N_1}{N_2}$.',
          '**Belt–Pulley:** $\\frac{\\omega_2}{\\omega_1} = \\frac{D_1}{D_2}$. Open belts rotate in the **same** direction; crossed belts rotate in **opposite** directions.',
        ],
        keyEquations: ['eq-drives'],
        workedExamples: [
          {
            id: 'ex-u13-i',
            title: 'Bicycle Chain Speed Ratio',
            question: 'A front chainring with $48$ teeth drives a rear cog with $16$ teeth at $60\\,\\text{RPM}$. Find the rear wheel RPM.',
            given: ['$N_1 = 48$', '$N_2 = 16$', '$\\omega_1 = 60\\,\\text{RPM}$'],
            steps: [
              '$\\omega_2 = \\omega_1 \\frac{N_1}{N_2} = 60 \\times \\frac{48}{16} = 180\\,\\text{RPM}$.',
            ],
            finalAnswer: '$180\\,\\text{RPM}$',
          },
        ],
      },
      {
        id: 'u13-adv',
        level: 'ADVANCED',
        title: 'Rotation-to-Translation (R2T) & Slider-Crank Stroke',
        summary: 'Cams with dwell and reciprocating slider-crank $x(\\theta) = r(1-\\cos\\theta) + l(1 - \\sqrt{1 - (r/l)^2\\sin^2\\theta})$, Stroke $= 2r$.',
        coreIntuition: 'Because the connecting rod tilts at an angle $\\phi$, a piston moves slightly faster near Top Dead Center than near Bottom Dead Center—only for $l \\gg r$ is it pure SHM.',
        realWorldExample: 'In a 4-stroke engine, the piston travels a total stroke of $2r$ from TDC to BDC every half-turn of the crankshaft.',
        notes: [
          '**Slider Displacement:** $x(\\theta) = r(1 - \\cos\\theta) + l\\left(1 - \\sqrt{1 - (r/l)^2\\sin^2\\theta}\\right)$ from TDC.',
          '**Total Stroke:** $S = 2r$ (independent of connecting rod length $l$ for inline slider-crank).',
        ],
        keyEquations: ['eq-slider-crank'],
        workedExamples: [
          {
            id: 'ex-u13-a',
            title: 'Piston Displacement at 90° Crank Angle',
            question: 'An inline slider-crank has crank $r = 0.1\\,\\text{m}$ and rod $l = 0.5\\,\\text{m}$. Find stroke and displacement $x$ at $\\theta = 90^\\circ$.',
            given: ['$r = 0.1\\,\\text{m}$', '$l = 0.5\\,\\text{m}$', '$\\theta = 90^\\circ$'],
            steps: [
              'Stroke $= 2r = 0.2\\,\\text{m}$.',
              '$x(90^\\circ) = 0.1(1 - 0) + 0.5(1 - \\sqrt{1 - (0.2)^2}) = 0.1 + 0.5(1 - \\sqrt{0.96}) \\approx 0.110\\,\\text{m}$.',
            ],
            finalAnswer: 'Stroke $= 0.2\\,\\text{m}$, $x(90^\\circ) \\approx 0.110\\,\\text{m}$',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-14',
    number: '14',
    title: 'Gears & Cams',
    epigraph: 'Teeth lock velocity ratios; cam profiles sculpt acceleration.',
    summary: 'Gear types & trains (simple, compound, reverted, epicyclic) and cam follower motion profiles.',
    topics: [
      {
        id: 'u14-inter',
        level: 'INTERMEDIATE',
        title: 'Gear Types & Gear Trains',
        summary: 'Spur, Helical, Bevel, Worm, Rack & Pinion, plus Simple, Compound ($\\text{TV} = \\frac{\\Pi N_{\\text{drivers}}}{\\Pi N_{\\text{driven}}}$), Reverted, and Epicyclic trains.',
        coreIntuition: 'When you need a huge speed reduction in a compact box, compounding multiple gear pairs on intermediate shafts multiplies their ratios instead of adding them.',
        realWorldExample: 'Car differentials use bevel gears for intersecting axles, while electric screwdrivers use compact planetary (epicyclic) gearboxes.',
        notes: [
          '**Gear Types:** Spur (parallel, straight teeth), Helical (parallel, quiet angled teeth), Bevel (**intersecting shafts**), Worm (non-intersecting $90^\\circ$, high ratio), Rack & Pinion (rotary $\\leftrightarrow$ linear).',
          '**Compound Train Value:** $\\text{Train Value} = \\frac{\\omega_{\\text{out}}}{\\omega_{\\text{in}}} = \\frac{\\Pi N_{\\text{drivers}}}{\\Pi N_{\\text{driven}}}$.',
        ],
        keyEquations: ['eq-drives'],
        workedExamples: [
          {
            id: 'ex-u14-i',
            title: 'Compound Gear Train Output Speed',
            question: 'Driver A ($20$ teeth) meshes with B ($40$ teeth); C ($15$ teeth) on B’s shaft meshes with D ($45$ teeth). If A spins at $1200\\,\\text{RPM}$, find D’s RPM.',
            given: ['$N_A = 20, N_B = 40$', '$N_C = 15, N_D = 45$', '$\\omega_A = 1200\\,\\text{RPM}$'],
            steps: [
              '$\\text{TV} = \\frac{N_A \\times N_C}{N_B \\times N_D} = \\frac{20 \\times 15}{40 \\times 45} = \\frac{1}{2} \\times \\frac{1}{3} = \\frac{1}{6}$.',
              '$\\omega_D = 1200 \\times \\frac{1}{6} = 200\\,\\text{RPM}$.',
            ],
            finalAnswer: '$200\\,\\text{RPM}$',
          },
        ],
      },
      {
        id: 'u14-adv',
        level: 'ADVANCED',
        title: 'Cam Followers & Cycloidal Motion Profiles',
        summary: 'Knife-edge, Roller, and Flat-faced followers; Uniform Velocity vs SHM vs Cycloidal motion (zero acceleration at ends, finite jerk).',
        coreIntuition: 'A cam with sudden velocity jumps creates infinite acceleration spikes ("jerk shocks") that hammer the follower; cycloidal profiles start and end with zero acceleration.',
        realWorldExample: 'High-speed engine intake valves use smooth cycloidal-like cam profiles so the valve never bounces or chatters at $7000\\,\\text{RPM}$.',
        notes: [
          '**Cam Stages:** Rise (lift), **Dwell** (follower stationary at peak), Fall/Return.',
          '**Profile Comparison:** Uniform velocity has infinite acceleration at corners; SHM has finite acceleration but infinite jerk at corners; **Cycloidal motion** gives continuous zero acceleration at both ends and finite jerk.',
        ],
        keyEquations: ['eq-drives'],
        workedExamples: [
          {
            id: 'ex-u14-a',
            title: 'Selecting High-Speed Cam Profile',
            question: 'Why is a cycloidal cam profile preferred over uniform velocity and SHM for high-speed machinery?',
            given: ['High-speed cam–follower operation'],
            steps: [
              'Cycloidal displacement $s(\\theta) = L\\left(\\frac{\\theta}{\\beta} - \\frac{1}{2\\pi}\\sin\\frac{2\\pi\\theta}{\\beta}\\right)$ yields $a = 0$ at $\\theta = 0$ and $\\theta = \\beta$, keeping jerk finite.',
            ],
            finalAnswer: 'Zero end-acceleration and finite jerk prevent vibration and wear.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-15',
    number: '15',
    title: 'Designing a Mechanism',
    epigraph: 'Analysis asks what a linkage does; synthesis invents the linkage for what you need.',
    summary: '4 stages of kinematic synthesis, Path/Motion/Function generation, Chebyshev spacing, and transmission angle.',
    topics: [
      {
        id: 'u15-inter',
        level: 'INTERMEDIATE',
        title: 'Analysis vs Synthesis & The 4 Synthesis Stages',
        summary: 'Type Synthesis, Number Synthesis, Topology Synthesis, and Dimensional Synthesis.',
        coreIntuition: 'Before calculating exact millimeter lengths, a designer first chooses *what kind* of machine (gear vs linkage), *how many* links give $M=1$, and *how* they connect.',
        realWorldExample: 'Designing a prosthetic knee starts with Type (4-bar vs cam), Number (4 links, 4 pins for $M=1$), and finally Dimensional synthesis to match human gait.',
        notes: [
          '**Stage 1 (Type):** Gears vs linkages vs cams. **Stage 2 (Number):** Pick $L, J_1$ for desired DoF.',
          '**Stage 3 (Topology):** Which link is ground/input. **Stage 4 (Dimensional):** Solve exact link lengths.',
        ],
        keyEquations: ['eq-mechanisms'],
        workedExamples: [
          {
            id: 'ex-u15-i',
            title: 'Synthesis Workflow for a Clamping Jaw',
            question: 'Outline the 4 synthesis stages to design a hand-operated toggle clamp.',
            given: ['Goal: 1-DoF manual clamp locking at full stroke'],
            steps: [
              'Type: Planar linkage. Number: $L=4, J_1=4 \\implies M=1$. Topology: Fix base frame, hand lever as crank. Dimensional: Size links so coupler & rocker align ($180^\\circ$) at lock.',
            ],
            finalAnswer: 'Type → Number → Topology → Dimensional toggle alignment',
          },
        ],
      },
      {
        id: 'u15-adv',
        level: 'ADVANCED',
        title: 'Path/Motion/Function Generation & Transmission Angle',
        summary: 'Three synthesis problems, Chebyshev spacing, multi-shaft layouts, and transmission angle $\\mu_{\\min} \\ge 40^\\circ$.',
        coreIntuition: 'If the transmission angle $\\mu$ between coupler and output rocker drops too close to $0^\\circ$ or $180^\\circ$, pushing the link just jams the bearings instead of turning the output.',
        realWorldExample: 'Old mechanical typewriters used Chebyshev precision points to match finger motion to hammer throw without binding.',
        notes: [
          '**3 Classical Problems:** Path Generation (trace a curve), Motion Generation / Rigid-Body Guidance (position + orientation), Function Generation ($\\theta_4 = f(\\theta_2)$).',
          '**Transmission Angle:** Keep $\\mu_{\\min} \\ge 40^\\circ$ (ideal $90^\\circ$) to avoid lock-up and excessive pin friction.',
        ],
        keyEquations: ['eq-freudenstein'],
        workedExamples: [
          {
            id: 'ex-u15-a',
            title: 'Transmission Angle Check',
            question: 'Why must a 4-bar crank-rocker maintain $\\mu_{\\min} \\ge 40^\\circ$?',
            given: ['Coupler force $F_c$ transmitted to rocker at angle $\\mu$'],
            steps: [
              'Effective turning component is $F_c \\sin\\mu$; radial bearing load is $F_c \\cos\\mu$.',
              'If $\\mu < 40^\\circ$, $\\sin\\mu$ becomes small while bearing friction $\\cos\\mu$ dominates, risking jamming.',
            ],
            finalAnswer: 'Ensures smooth torque transmission without bearing lock-up.',
          },
        ],
      },
    ],
  },
  {
    id: 'unit-16',
    number: '16',
    title: 'Properties of Materials',
    epigraph: 'Every solid behaves as an atomic lattice of springs below its yield limit.',
    summary: 'Atomic bonding, Hooke’s law & elastic moduli ($E, G, K, \\nu$), creep/fatigue, and Ashby material selection indices.',
    topics: [
      {
        id: 'u16-basic',
        level: 'BASIC',
        title: 'Bonding, Stress, Strain & Elastic Moduli',
        summary: 'Stress $\\sigma = F/A$, strain $\\varepsilon = \\Delta L/L$, $E = \\sigma/\\varepsilon$, $G$, $K$, and $E = 2G(1+\\nu) = 3K(1-2\\nu)$.',
        coreIntuition: 'Stretch a steel wire and you are stretching metallic bonds; Young’s modulus $E$ measures how stiff those atomic springs are, independent of wire thickness.',
        realWorldExample: 'A thick steel cable and a thin steel guitar string have the exact same Young’s modulus ($200\\,\\text{GPa}$), even though the thick cable has higher axial stiffness $K = EA/L$.',
        notes: [
          '**Moduli:** Young’s $E = \\sigma/\\varepsilon$, Shear $G = \\tau/\\gamma$, Bulk $K = -\\Delta P / (\\Delta V/V)$.',
          '**Poisson Relations:** $E = 2G(1 + \\nu) = 3K(1 - 2\\nu)$, where $\\nu$ is Poisson’s ratio.',
        ],
        keyEquations: ['eq-elasticity'],
        workedExamples: [
          {
            id: 'ex-u16-b',
            title: 'Steel Wire Stress, Strain, Elongation & Stiffness',
            question: 'A steel wire ($L = 2\\,\\text{m}, A = 1\\,\\text{mm}^2 = 10^{-6}\\,\\text{m}^2, E = 200\\,\\text{GPa}, \\sigma_y = 250\\,\\text{MPa}$) carries $F = 100\\,\\text{N}$. Find $\\sigma, \\varepsilon, \\Delta L, K$, and check yielding.',
            given: ['$L = 2\\,\\text{m}$', '$A = 10^{-6}\\,\\text{m}^2$', '$F = 100\\,\\text{N}$', '$E = 200\\,\\text{GPa}$'],
            steps: [
              '$\\sigma = 100 / 10^{-6} = 100\\,\\text{MPa}$.',
              '$\\varepsilon = 100\\,\\text{MPa} / 200\\,\\text{GPa} = 5\\times 10^{-4}$.',
              '$\\Delta L = \\varepsilon L = 1\\,\\text{mm}$; $K = EA/L = 10^5\\,\\text{N/m}$.',
              'Since $\\sigma = 100\\,\\text{MPa} < \\sigma_y = 250\\,\\text{MPa}$, no permanent deformation.',
            ],
            finalAnswer: '$100\\,\\text{MPa}$, $5\\times 10^{-4}$, $1\\,\\text{mm}$, $10^5\\,\\text{N/m}$, Elastic',
          },
        ],
      },
      {
        id: 'u16-inter',
        level: 'INTERMEDIATE',
        title: 'Ductility, Creep & Fatigue Endurance',
        summary: 'Ductility vs malleability, density $\\rho = m/V$, thermal creep ($T > 0.4 T_m$), and cyclic fatigue endurance limit.',
        coreIntuition: 'Even stresses well below yield strength can snap a metal part if repeated millions of times (fatigue) or held hot for years (creep).',
        realWorldExample: 'Bending a paperclip back and forth snaps it via fatigue; jet turbine blades slowly stretch over thousands of hot flight hours via creep.',
        notes: [
          '**Ductility vs Malleability:** Ductility = drawn into wires under tension; Malleability = hammered into sheets under compression.',
          '**Creep & Fatigue:** Creep activates above $\\sim 0.4 T_m$ (absolute melting temperature). Steel exhibits a true fatigue endurance limit.',
        ],
        keyEquations: ['eq-elasticity'],
        workedExamples: [
          {
            id: 'ex-u16-i',
            title: 'Creep Temperature Threshold',
            question: 'If an aluminum alloy melts at $T_m = 933\\,\\text{K}$, above what temperature does creep become significant?',
            given: ['$T_m = 933\\,\\text{K}$', 'Creep onset $\\approx 0.4 T_m$'],
            steps: [
              '$T_{\\text{creep}} \\approx 0.4 \\times 933 \\approx 373\\,\\text{K}$ ($100^\\circ\\text{C}$).',
            ],
            finalAnswer: '$\\approx 373\\,\\text{K}$ ($100^\\circ\\text{C}$)',
          },
        ],
      },
      {
        id: 'u16-adv',
        level: 'ADVANCED',
        title: 'Ashby Material Selection & Performance Indices',
        summary: '3-step Ashby selection (Function, Constraints, Objective) and indices ($E/\\rho$ for tie rod, $\\sqrt{E}/\\rho$ for light stiff beam).',
        coreIntuition: 'Picking the lightest stiff beam isn’t just about lowest density or highest $E$—it’s about maximizing the exact ratio $\\sqrt{E}/\\rho$ derived from bending physics.',
        realWorldExample: 'Aerospace spars use carbon-fiber composites or aluminum alloys over steel because their $\\sqrt{E}/\\rho$ index is dramatically higher.',
        notes: [
          '**3-Step Ashby Method:** Define (1) Function, (2) Constraints (geometry, min stiffness), (3) Objective (minimize mass $m = \\rho A L$).',
          '**Performance Indices:** Light stiff tie rod: maximize $M_1 = E/\\rho$. Light stiff beam in bending: maximize $M_2 = \\sqrt{E}/\\rho$.',
        ],
        keyEquations: ['eq-ashby'],
        workedExamples: [
          {
            id: 'ex-u16-a',
            title: 'Comparing Steel vs Aluminum Tie Rod',
            question: 'Compare steel ($E = 200\\,\\text{GPa}, \\rho = 7800\\,\\text{kg/m}^3$) and aluminum ($E = 70\\,\\text{GPa}, \\rho = 2700\\,\\text{kg/m}^3$) for a light, stiff tie rod.',
            given: ['Index $M_1 = E/\\rho$'],
            steps: [
              'Steel: $200 / 7.8 \\approx 25.6\\,\\text{GPa}\\cdot\\text{cm}^3/\\text{g}$.',
              'Aluminum: $70 / 2.7 \\approx 25.9\\,\\text{GPa}\\cdot\\text{cm}^3/\\text{g}$ (nearly identical specific stiffness!).',
            ],
            finalAnswer: 'Nearly tied ($\\approx 25.6$ vs $25.9$); Al wins in bending ($\\sqrt{E}/\\rho$).',
          },
        ],
      },
    ],
  },
];
