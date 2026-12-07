export type DifficultyLevel = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';

export type ChapterSimulationType = 'none' | 'projectile-incline' | 'four-bar';

export interface SymbolLegendItem {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface EquationEntry {
  id: string;
  name: string;
  latex: string;
  domain: string;
  units: string;
  symbolLegend: SymbolLegendItem[];
  intuition: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  question: string;
  given: string[];
  steps: string[];
  finalAnswer: string;
}

export interface TopicEntry {
  id: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  coreIntuition: string;
  realWorldExample: string;
  simulation?: ChapterSimulationType;
  notes: string[];
  keyEquations: string[]; // EquationEntry.id
  workedExamples: WorkedExample[];
}

export interface ChapterEntry {
  id: string;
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
