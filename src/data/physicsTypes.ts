export type DifficultyLevel = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';

export type PartId = 'PART A' | 'PART B' | 'PART C';

export type SimKind =
  | 'scale-zoom'
  | 'error-cube'
  | 'vector-2d'
  | 'calculus-plot'
  | 'walk-1d'
  | 'accel-track'
  | 'relative-lanes'
  | 'projectile'
  | 'fbd-block'
  | 'incline-friction'
  | 'circular-orbit'
  | 'work-angle'
  | 'spring-hooke'
  | 'com-beam'
  | 'collision-1d'
  | 'torque-wrench'
  | 'moi-shapes'
  | 'biker-lean'
  | 'pure-rolling'
  | 'joint-explorer'
  | 'dof-builder'
  | 'four-bar'
  | 'belt-pulley'
  | 'slider-crank'
  | 'gear-train'
  | 'cam-profile'
  | 'synthesis-tracer'
  | 'tensile-bar'
  | 'density-calc';

export interface SimSliderSpec {
  key: 'p1' | 'p2' | 'p3' | 'p4';
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface SubTopicSimConfig {
  kind: SimKind;
  title: string;
  defaults: { p1: number; p2: number; p3: number; p4: number };
  sliders: SimSliderSpec[];
}

export interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

export interface SymbolLegendItem {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface EquationEntry {
  id: string;
  name: string;
  latex: string;
  domain: 'Mechanics' | 'Rotational Mechanics' | 'Engineering Mechanics' | 'Material Science';
  units: string;
  symbolLegend: SymbolLegendItem[];
  intuition: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  question: string;
  given: string[];
  formula: string;
  steps: string[];
  finalAnswer: string;
}

export interface TopicEntry {
  id: string;
  code: string; // e.g. '1.1', '2.7'
  level: DifficultyLevel;
  title: string;
  summary: string;
  coreIntuition: string;
  realWorldExample: string;
  notes: string[];
  table?: ComparisonTable;
  boxedEquations: { label: string; latex: string; units: string }[];
  keyEquations: string[]; // Optional EquationEntry.id links
  workedExamples: WorkedExample[];
  simConfig: SubTopicSimConfig;
}

export interface ChapterEntry {
  id: string;
  part: PartId;
  partTitle: string;
  number: string; // '01' .. '16'
  title: string;
  epigraph: string;
  summary: string;
  topics: TopicEntry[];
}

export interface FloatingHeroEquation {
  id: string;
  latex: string;
  label: string;
  domain: string;
  depth: number;
}

export interface McqQuestion {
  id: string;
  number: number;
  topicTag: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface NumericalQuestion {
  id: string;
  number: number;
  topicTag: string;
  prompt: string;
  correctValue: number;
  tolerance: number;
  unit: string;
  solutionSteps: string[];
}

export interface ChallengingSubpart {
  label: string;
  marks: number;
  prompt: string;
  solution: string;
}

export interface ChallengingQuestion {
  id: string;
  number: number;
  topicTag: string;
  title: string;
  prompt: string;
  subparts: ChallengingSubpart[];
}

export interface EndSemPaper {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  durationMinutes: number;
  totalMarks: number;
  sectionA: McqQuestion[];
  sectionB: NumericalQuestion[];
  sectionC: ChallengingQuestion[];
}

export interface PhysicsDataset {
  chapters: ChapterEntry[];
  equations: EquationEntry[];
}
