import type { ExamQuestion, MockPaper, PatternAnalysis, QuestionEvaluation } from '../types';

export const GROQ_KEY_STORAGE = 'vectorlab_groq_api_key';
export const GROQ_MODEL_STORAGE = 'vectorlab_groq_model';

export const GROQ_MODELS: { id: string; label: string }[] = [
  { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile' },
  { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
  { id: 'meta-llama/llama-4-scout-17b-16e-instruct', label: 'Llama 4 Scout 17B' },
  { id: 'qwen/qwen3-32b', label: 'Qwen 3 32B' },
];

export async function fetchAvailableGroqModels(
  apiKey?: string
): Promise<{ id: string; label: string }[]> {
  const key = apiKey ?? getStoredGroqKey();
  if (!key) return GROQ_MODELS;

  const res = await fetch('https://api.groq.com/openai/v1/models', {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!res.ok) return GROQ_MODELS;

  const data = (await res.json()) as { data?: Array<{ id: string; active?: boolean }> };
  const list = (data.data || [])
    .filter((m) => {
      const id = m.id.toLowerCase();
      return (
        m.active !== false &&
        !id.includes('whisper') &&
        !id.includes('tts') &&
        !id.includes('guard') &&
        !id.includes('orpheus') &&
        !id.includes('safeguard')
      );
    })
    .map((m) => ({ id: m.id, label: m.id }));

  if (list.length === 0) return GROQ_MODELS;

  const priority = [
    'llama-3.3-70b-versatile',
    'llama-3.1-8b-instant',
    'meta-llama/llama-4-scout-17b-16e-instruct',
    'qwen/qwen3-32b',
    'openai/gpt-oss-120b',
  ];
  list.sort((a, b) => {
    const ia = priority.indexOf(a.id);
    const ib = priority.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.id.localeCompare(b.id);
  });

  return list;
}

export function getStoredGroqKey(): string {
  try {
    return localStorage.getItem(GROQ_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function setStoredGroqKey(key: string): void {
  localStorage.setItem(GROQ_KEY_STORAGE, key.trim());
}

export function getStoredGroqModel(): string {
  try {
    return localStorage.getItem(GROQ_MODEL_STORAGE) || 'llama-3.3-70b-versatile';
  } catch {
    return 'llama-3.3-70b-versatile';
  }
}

export function setStoredGroqModel(model: string): void {
  localStorage.setItem(GROQ_MODEL_STORAGE, model);
}

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function callGroqChat(
  messages: GroqMessage[],
  options?: { apiKey?: string; model?: string; temperature?: number; jsonMode?: boolean }
): Promise<string> {
  const apiKey = options?.apiKey ?? getStoredGroqKey();
  const model = options?.model ?? getStoredGroqModel();

  if (!apiKey) {
    throw new Error('Groq API key is missing. Please add your key in the AI Tutor sidebar.');
  }

  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: options?.temperature ?? 0.4,
    max_tokens: 4096,
  };

  if (options?.jsonMode) {
    body.response_format = { type: 'json_object' };
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody?.error?.message || `Groq API error (${res.status})`;
    if (res.status === 401) {
      throw new Error('Invalid Groq API key. Please check and re-save your key.');
    }

    // Auto-fallback if the selected model is unavailable on this key
    if (
      msg.toLowerCase().includes('does not exist') ||
      msg.toLowerCase().includes('do not have access') ||
      msg.toLowerCase().includes('decommissioned')
    ) {
      const available = await fetchAvailableGroqModels(apiKey);
      const fallback = available.find((m) => m.id !== model);
      if (fallback) {
        setStoredGroqModel(fallback.id);
        const retryRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({ ...body, model: fallback.id }),
        });
        if (retryRes.ok) {
          const retryData = await retryRes.json();
          const retryContent = retryData?.choices?.[0]?.message?.content;
          if (retryContent) return retryContent;
        }
      }
    }

    throw new Error(msg);
  }

  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('Groq returned an empty response.');
  }
  return content;
}

function extractJsonObject<T>(raw: string): T {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');
  return JSON.parse(cleaned) as T;
}

export async function parseExamPaperWithGroq(
  rawText: string,
  titleHint: string
): Promise<MockPaper> {
  const systemPrompt = `You are an expert Engineering Physics exam parser.
Extract every question from the provided exam paper text into valid JSON matching this exact schema:
{
  "title": "string",
  "durationMinutes": number,
  "totalMarks": number,
  "questions": [
    {
      "id": "q1",
      "number": 1,
      "type": "mcq" | "numerical" | "subjective",
      "topic": "string (e.g. Kinematics, SHM, Gauss Law, Optics)",
      "difficulty": "Easy" | "Medium" | "Hard",
      "marks": number,
      "prompt": "string (use LaTeX $...$ for math)",
      "options": ["A", "B", "C", "D"],
      "correctAnswer": "string (exact option text for mcq, numeric value for numerical, or key marking points for subjective)",
      "tolerance": 0.05,
      "solutionSteps": ["step 1", "step 2"]
    }
  ]
}
Rules:
- Only include "options" for type "mcq".
- If answers are not explicitly in the paper, solve the physics problem accurately and provide correctAnswer and solutionSteps.
- Output ONLY valid JSON.`;

  const response = await callGroqChat(
    [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Paper Title: ${titleHint}\n\nRaw Paper Text:\n${rawText.slice(0, 18000)}` },
    ],
    { temperature: 0.2, jsonMode: true }
  );

  const parsed = extractJsonObject<{
    title?: string;
    durationMinutes?: number;
    totalMarks?: number;
    questions: ExamQuestion[];
  }>(response);

  const questions = (parsed.questions || []).map((q, idx) => ({
    ...q,
    id: q.id || `q-${idx + 1}`,
    number: q.number || idx + 1,
    marks: Number(q.marks) || 5,
    solutionSteps: Array.isArray(q.solutionSteps) ? q.solutionSteps : [],
  }));

  const totalMarks =
    parsed.totalMarks || questions.reduce((acc, q) => acc + (Number(q.marks) || 0), 0);

  return {
    id: `paper-${Date.now()}`,
    title: parsed.title || titleHint || 'College Physics Mock Paper',
    sourceType: 'college_mock',
    durationMinutes: parsed.durationMinutes || Math.max(30, questions.length * 5),
    totalMarks,
    createdAt: new Date().toISOString(),
    questions,
    rawText,
  };
}

export async function evaluateSubjectiveWithGroq(
  question: ExamQuestion,
  userAnswer: string
): Promise<QuestionEvaluation> {
  if (!userAnswer.trim()) {
    return {
      questionId: question.id,
      userAnswer: '',
      isCorrect: false,
      marksAwarded: 0,
      maxMarks: question.marks,
      feedback: 'No answer submitted.',
    };
  }

  const systemPrompt = `You are a strict yet fair University Physics professor grading a student's subjective/derivation answer.
Award partial marks fairly based on correct physical principles, formulas, steps, and final result.
Return ONLY valid JSON:
{
  "marksAwarded": number (between 0 and ${question.marks}),
  "isCorrect": boolean (true if >= 70% marks),
  "feedback": "concise 2-3 sentence constructive feedback noting what was right and what was missing"
}`;

  const response = await callGroqChat(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Question (${question.marks} marks): ${question.prompt}
Expected Key Points / Solution: ${question.correctAnswer}
Steps: ${question.solutionSteps.join(' | ')}

Student Answer:
${userAnswer}`,
      },
    ],
    { temperature: 0.2, jsonMode: true }
  );

  const result = extractJsonObject<{
    marksAwarded: number;
    isCorrect: boolean;
    feedback: string;
  }>(response);

  const clamped = Math.max(0, Math.min(question.marks, Number(result.marksAwarded) || 0));
  return {
    questionId: question.id,
    userAnswer,
    isCorrect: Boolean(result.isCorrect),
    marksAwarded: clamped,
    maxMarks: question.marks,
    feedback: result.feedback || 'Evaluated by AI.',
  };
}

export async function analyzePaperPatternWithGroq(paper: MockPaper): Promise<PatternAnalysis> {
  const systemPrompt = `Analyze this Physics exam paper and return ONLY valid JSON matching:
{
  "paperTitle": "string",
  "totalQuestions": number,
  "totalMarks": number,
  "topicWeightage": [{ "topic": "string", "percentage": number, "marks": number }],
  "difficultyDistribution": { "easy": number, "medium": number, "hard": number },
  "questionPatterns": ["string", "string"],
  "recurringFormulas": [{ "name": "string", "latex": "string (pure LaTeX without $ delimiters)" }],
  "summary": "2-sentence strategic summary for exam preparation"
}`;

  const condensed = paper.questions.map((q) => ({
    number: q.number,
    type: q.type,
    topic: q.topic,
    difficulty: q.difficulty,
    marks: q.marks,
    prompt: q.prompt,
  }));

  const response = await callGroqChat(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Paper: ${paper.title}\nTotal Marks: ${paper.totalMarks}\nQuestions:\n${JSON.stringify(condensed)}`,
      },
    ],
    { temperature: 0.25, jsonMode: true }
  );

  return extractJsonObject<PatternAnalysis>(response);
}

export async function generateThreePracticePapersWithGroq(
  referencePaper: MockPaper,
  analysis: PatternAnalysis
): Promise<MockPaper[]> {
  const systemPrompt = `You are an expert Engineering Physics exam setter.
Based on the reference college paper and its pattern analysis, generate 3 COMPLETE, DISTINCT practice mock papers (Paper 1, Paper 2, Paper 3).
Each paper must match the reference paper's topic weightage, question count (at least 5 questions per paper, or matching reference count up to 8), difficulty mix, and style—but with FRESH numerical values, scenarios, and conceptual twists.
Use LaTeX $...$ inside prompts and solutionSteps.
Return ONLY valid JSON:
{
  "papers": [
    {
      "title": "Practice Mock Paper 1 — ...",
      "durationMinutes": ${referencePaper.durationMinutes},
      "totalMarks": number,
      "questions": [
        {
          "id": "p1-q1",
          "number": 1,
          "type": "mcq" | "numerical" | "subjective",
          "topic": "string",
          "difficulty": "Easy" | "Medium" | "Hard",
          "marks": number,
          "prompt": "string",
          "options": ["...", "...", "...", "..."],
          "correctAnswer": "string",
          "tolerance": 0.05,
          "solutionSteps": ["...", "..."]
        }
      ]
    }
  ]
}`;

  const response = await callGroqChat(
    [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: `Reference Title: ${referencePaper.title}
Analysis: ${JSON.stringify(analysis)}
Sample Reference Questions: ${JSON.stringify(
          referencePaper.questions.slice(0, 8).map((q) => ({
            type: q.type,
            topic: q.topic,
            marks: q.marks,
            difficulty: q.difficulty,
            prompt: q.prompt,
          }))
        )}`,
      },
    ],
    { temperature: 0.65, jsonMode: true }
  );

  const parsed = extractJsonObject<{
    papers: Array<{
      title: string;
      durationMinutes?: number;
      totalMarks?: number;
      questions: ExamQuestion[];
    }>;
  }>(response);

  return (parsed.papers || []).slice(0, 3).map((p, idx) => {
    const questions = (p.questions || []).map((q, qIdx) => ({
      ...q,
      id: q.id || `ai-${idx + 1}-q-${qIdx + 1}`,
      number: q.number || qIdx + 1,
      marks: Number(q.marks) || 5,
      solutionSteps: Array.isArray(q.solutionSteps) ? q.solutionSteps : [],
    }));
    const totalMarks =
      p.totalMarks || questions.reduce((acc, q) => acc + (Number(q.marks) || 0), 0);

    return {
      id: `ai-paper-${Date.now()}-${idx + 1}`,
      title: p.title || `AI Practice Mock Paper ${idx + 1}`,
      sourceType: 'ai_practice',
      durationMinutes: p.durationMinutes || referencePaper.durationMinutes || 60,
      totalMarks,
      createdAt: new Date().toISOString(),
      questions,
    };
  });
}
