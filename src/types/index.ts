export type AppModule = 'lectures' | 'mock-test' | 'extra-practice' | 'profile';

export type SimulationType = 'projectile' | 'pendulum' | 'wave' | 'shm' | 'electric-field' | 'none';

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  finalAnswer: string;
}

export interface LectureTopic {
  id: string;
  chapterId: string;
  title: string;
  summary: string;
  readTimeMinutes: number;
  simulation: SimulationType;
  keyEquations: { label: string; latex: string }[];
  contentMarkdown: string;
  workedExamples: WorkedExample[];
  source?: 'builtin' | 'zip';
}

export interface LectureChapter {
  id: string;
  title: string;
  description: string;
  topics: LectureTopic[];
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  college: string;
  semesterBranch: string;
  studyStreak: number;
  targetExam: string;
  targetScore: number;
}

export interface TopicProgress {
  topicId: string;
  chapterId: string;
  completed: boolean;
  bookmarked: boolean;
  simulationRuns: number;
}

export type QuestionType = 'mcq' | 'numerical' | 'subjective';

export interface ExamQuestion {
  id: string;
  number: number;
  type: QuestionType;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
  prompt: string;
  options?: string[];
  correctAnswer: string; // Option index/text for MCQ, numeric string for numerical, key points for subjective
  tolerance?: number; // For numerical questions
  solutionSteps: string[];
}

export interface MockPaper {
  id: string;
  title: string;
  sourceType: 'college_mock' | 'ai_practice';
  durationMinutes: number;
  totalMarks: number;
  createdAt: string;
  questions: ExamQuestion[];
  rawText?: string;
}

export interface QuestionEvaluation {
  questionId: string;
  userAnswer: string;
  isCorrect: boolean;
  marksAwarded: number;
  maxMarks: number;
  feedback: string;
}

export interface TestAttempt {
  id: string;
  paperId: string;
  paperTitle: string;
  sourceType: 'college_mock' | 'ai_practice';
  score: number;
  maxScore: number;
  timeTakenSeconds: number;
  topicAccuracy: Record<string, { earned: number; total: number }>;
  weakTopics: string[];
  evaluations: QuestionEvaluation[];
  createdAt: string;
}

export interface PatternAnalysis {
  paperTitle: string;
  totalQuestions: number;
  totalMarks: number;
  topicWeightage: { topic: string; percentage: number; marks: number }[];
  difficultyDistribution: { easy: number; medium: number; hard: number };
  questionPatterns: string[];
  recurringFormulas: { name: string; latex: string }[];
  summary: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
