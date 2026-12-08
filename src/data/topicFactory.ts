import type {
  ComparisonTable,
  DifficultyLevel,
  SimKind,
  SimSliderSpec,
  SubTopicSimConfig,
  TopicEntry,
  WorkedExample,
} from './physicsTypes';

export interface CompactTopicInput {
  code: string;
  level: DifficultyLevel;
  title: string;
  summary: string;
  intuition: string;
  example: string;
  notes: string[];
  table?: ComparisonTable;
  eqs: { label: string; latex: string; units: string }[];
  solved: {
    title: string;
    question: string;
    given: string[];
    formula: string;
    steps: string[];
    finalAnswer: string;
  };
  sim: {
    kind: SimKind;
    title: string;
    defaults: [number, number, number, number];
    sliders: [string, string, number, number, number, 'p1' | 'p2' | 'p3' | 'p4'][];
  };
}

export function makeTopic(input: CompactTopicInput): TopicEntry {
  const id = `t-${input.code.replace('.', '-')}`;
  const workedExample: WorkedExample = {
    id: `ex-${input.code.replace('.', '-')}`,
    title: input.solved.title,
    question: input.solved.question,
    given: input.solved.given,
    formula: input.solved.formula,
    steps: input.solved.steps,
    finalAnswer: input.solved.finalAnswer,
  };

  const sliders: SimSliderSpec[] = input.sim.sliders.map(
    ([label, unit, min, max, step, key]) => ({
      key,
      label,
      unit,
      min,
      max,
      step,
    })
  );

  const simConfig: SubTopicSimConfig = {
    kind: input.sim.kind,
    title: input.sim.title,
    defaults: {
      p1: input.sim.defaults[0],
      p2: input.sim.defaults[1],
      p3: input.sim.defaults[2],
      p4: input.sim.defaults[3],
    },
    sliders,
  };

  return {
    id,
    code: input.code,
    level: input.level,
    title: input.title,
    summary: input.summary,
    coreIntuition: input.intuition,
    realWorldExample: input.example,
    notes: input.notes,
    table: input.table,
    boxedEquations: input.eqs,
    keyEquations: [],
    workedExamples: [workedExample],
    simConfig,
  };
}
