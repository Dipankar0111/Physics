import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Loader2,
  Play,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { MockPaper, PatternAnalysis, TestAttempt } from '../../types';
import {
  analyzePaperPatternWithGroq,
  generateThreePracticePapersWithGroq,
  getStoredGroqKey,
} from '../../lib/groq';
import { MathBlock } from '../MathText';
import { ExamRunner } from './ExamRunner';

interface ExtraPracticeModuleProps {
  collegePapers: MockPaper[];
  generatedPapers: MockPaper[];
  onSetGeneratedPapers: (papers: MockPaper[]) => void;
  attempts: TestAttempt[];
  onCompleteAttempt: (attempt: TestAttempt) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

function buildLocalAnalysis(paper: MockPaper): PatternAnalysis {
  const topicMap: Record<string, number> = {};
  let easy = 0;
  let medium = 0;
  let hard = 0;

  for (const q of paper.questions) {
    topicMap[q.topic] = (topicMap[q.topic] || 0) + q.marks;
    if (q.difficulty === 'Easy') easy++;
    else if (q.difficulty === 'Hard') hard++;
    else medium++;
  }

  const totalQ = Math.max(1, paper.questions.length);
  const totalM = Math.max(1, paper.totalMarks);

  return {
    paperTitle: paper.title,
    totalQuestions: paper.questions.length,
    totalMarks: paper.totalMarks,
    topicWeightage: Object.entries(topicMap).map(([topic, marks]) => ({
      topic,
      marks,
      percentage: Math.round((marks / totalM) * 100),
    })),
    difficultyDistribution: {
      easy: Math.round((easy / totalQ) * 100),
      medium: Math.round((medium / totalQ) * 100),
      hard: Math.round((hard / totalQ) * 100),
    },
    questionPatterns: Array.from(
      new Set(paper.questions.map((q) => `${q.type.toUpperCase()} (${q.topic})`))
    ),
    recurringFormulas: [
      { name: 'Projectile Range', latex: 'R = \\frac{v_0^2\\sin(2\\theta)}{g}' },
      { name: 'SHM Angular Frequency', latex: '\\omega_0 = \\sqrt{\\frac{k}{m}}' },
      { name: 'Gauss’s Flux Law', latex: '\\Phi_E = \\frac{Q_{\\text{enc}}}{\\varepsilon_0}' },
    ],
    summary:
      'Pattern extracted from your college paper structure. Click "Analyze with Groq AI" for deep formula & conceptual insights, or generate 3 matched practice papers below.',
  };
}

export const ExtraPracticeModule: React.FC<ExtraPracticeModuleProps> = ({
  collegePapers,
  generatedPapers,
  onSetGeneratedPapers,
  attempts,
  onCompleteAttempt,
  notify,
}) => {
  const [selectedPaperId, setSelectedPaperId] = useState(collegePapers[0]?.id || '');
  const [analysis, setAnalysis] = useState<PatternAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activePaper, setActivePaper] = useState<MockPaper | null>(null);

  const selectedPaper =
    collegePapers.find((p) => p.id === selectedPaperId) || collegePapers[0];

  useEffect(() => {
    if (selectedPaper) {
      setAnalysis(buildLocalAnalysis(selectedPaper));
    }
  }, [selectedPaper?.id]);

  const handleDeepAnalyze = async () => {
    if (!selectedPaper) return;
    setIsAnalyzing(true);
    try {
      const res = await analyzePaperPatternWithGroq(selectedPaper);
      setAnalysis(res);
      notify('success', 'Pattern Analysis Complete', 'Updated with Groq AI insights.');
    } catch (err) {
      notify(
        'error',
        'Analysis Error',
        err instanceof Error ? err.message : 'Could not analyze paper.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleGenerateThreePapers = async () => {
    if (!selectedPaper || !analysis) return;
    if (!getStoredGroqKey()) {
      notify(
        'warning',
        'Groq API Key Required',
        'Add your Groq API key in the Lectures AI Tutor sidebar to generate 3 custom mock papers.'
      );
      return;
    }

    setIsGenerating(true);
    try {
      let currentAnalysis = analysis;
      try {
        currentAnalysis = await analyzePaperPatternWithGroq(selectedPaper);
        setAnalysis(currentAnalysis);
      } catch {
        // Proceed with local analysis if deep analysis fails
      }

      const papers = await generateThreePracticePapersWithGroq(selectedPaper, currentAnalysis);
      onSetGeneratedPapers(papers);
      notify(
        'success',
        '3 Practice Papers Generated',
        'Matched to your college exam syllabus weightage and difficulty.'
      );
    } catch (err) {
      notify(
        'error',
        'Generation Failed',
        err instanceof Error ? err.message : 'Could not generate practice papers.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  if (activePaper) {
    return (
      <ExamRunner
        paper={activePaper}
        onExit={() => setActivePaper(null)}
        onCompleteAttempt={onCompleteAttempt}
        notify={notify}
      />
    );
  }

  const aiAttempts = attempts.filter((a) => a.sourceType === 'ai_practice');

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            AI-Analyzed Extra Practice
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Analyze your college paper’s weightage &amp; recurring formulas, then generate 3 distinct exam-level mock papers.
          </p>
        </div>

        {collegePapers.length > 0 && (
          <div className="flex items-center gap-2">
            <select
              value={selectedPaper?.id || ''}
              onChange={(e) => setSelectedPaperId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {collegePapers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Exam Pattern Breakdown Card */}
      {analysis && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Exam Pattern Breakdown
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {analysis.totalQuestions} Questions • {analysis.totalMarks} Total Marks
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleDeepAnalyze}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isAnalyzing ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                )}
                Deep Analyze with Groq
              </button>

              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerateThreePapers}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors"
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {isGenerating ? 'Generating 3 Papers...' : 'Generate 3 Practice Mock Papers'}
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-lg border border-slate-200/70 dark:border-slate-800">
            {analysis.summary}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Topic Weightage */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Topic Weightage
              </h3>
              <div className="space-y-2.5">
                {analysis.topicWeightage.map((tw) => (
                  <div key={tw.topic} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-300">{tw.topic}</span>
                      <span className="font-mono text-indigo-600 dark:text-indigo-400">
                        {tw.percentage}% ({tw.marks}m)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${Math.min(100, tw.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Difficulty & Patterns */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Difficulty &amp; Patterns
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40">
                  <div className="text-sm font-bold font-mono text-emerald-700 dark:text-emerald-400">
                    {analysis.difficultyDistribution.easy}%
                  </div>
                  <div className="text-[11px] text-slate-500">Easy</div>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40">
                  <div className="text-sm font-bold font-mono text-amber-700 dark:text-amber-400">
                    {analysis.difficultyDistribution.medium}%
                  </div>
                  <div className="text-[11px] text-slate-500">Medium</div>
                </div>
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-800/40">
                  <div className="text-sm font-bold font-mono text-rose-700 dark:text-rose-400">
                    {analysis.difficultyDistribution.hard}%
                  </div>
                  <div className="text-[11px] text-slate-500">Hard</div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {analysis.questionPatterns.map((pat, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    {pat}
                  </span>
                ))}
              </div>
            </div>

            {/* Recurring Formulas */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recurring Formulas
              </h3>
              <div className="space-y-2">
                {analysis.recurringFormulas.slice(0, 3).map((f, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40"
                  >
                    <div className="text-[11px] font-medium text-slate-500">{f.name}</div>
                    <MathBlock latex={f.latex} className="text-xs" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Loading Skeletons during 3-paper generation */}
      {isGenerating && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-5 space-y-3 animate-pulse"
            >
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
              <div className="h-20 bg-slate-100 dark:bg-slate-900 rounded" />
              <div className="h-9 bg-slate-200 dark:bg-slate-800 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* 3 Generated Practice Papers */}
      {!isGenerating && generatedPapers.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Generated Practice Mock Papers (3)
            </h2>
            {aiAttempts.length > 0 && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-4 h-4" />
                {aiAttempts.length} attempt(s) recorded
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {generatedPapers.map((paper, idx) => {
              const lastAttempt = attempts.find((a) => a.paperId === paper.id);
              return (
                <div
                  key={paper.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-5 flex flex-col justify-between space-y-4 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                        Set {idx + 1}
                      </span>
                      {lastAttempt && (
                        <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {lastAttempt.score}/{lastAttempt.maxScore}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {paper.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {paper.questions.length} Questions • {paper.totalMarks} Marks •{' '}
                      {paper.durationMinutes} min
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePaper(paper)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {lastAttempt ? 'Retake Practice Paper' : 'Attempt Mock Paper'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
