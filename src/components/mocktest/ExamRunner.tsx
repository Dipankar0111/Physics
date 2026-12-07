import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Loader2,
  NotebookPen,
  Send,
  XCircle,
} from 'lucide-react';
import type { ExamQuestion, MockPaper, QuestionEvaluation, TestAttempt } from '../../types';
import { evaluateSubjectiveWithGroq, getStoredGroqKey } from '../../lib/groq';
import { MathText } from '../MathText';

interface ExamRunnerProps {
  paper: MockPaper;
  onExit: () => void;
  onCompleteAttempt: (attempt: TestAttempt) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const ExamRunner: React.FC<ExamRunnerProps> = ({
  paper,
  onExit,
  onCompleteAttempt,
  notify,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [visited, setVisited] = useState<Record<string, boolean>>(() => ({
    [paper.questions[0]?.id || '']: true,
  }));
  const [secondsLeft, setSecondsLeft] = useState(paper.durationMinutes * 60);
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchpadText, setScratchpadText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedAttempt, setCompletedAttempt] = useState<TestAttempt | null>(null);

  useEffect(() => {
    if (completedAttempt || isSubmitting) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [completedAttempt, isSubmitting]);

  const currentQ = paper.questions[currentIndex];

  const goToQuestion = (idx: number) => {
    setCurrentIndex(idx);
    const q = paper.questions[idx];
    if (q) setVisited((prev) => ({ ...prev, [q.id]: true }));
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const gradeNumerical = (q: ExamQuestion, userAns: string): QuestionEvaluation => {
    const parsedUser = parseFloat(userAns.replace(/[^\d.-]/g, ''));
    const parsedCorrect = parseFloat(String(q.correctAnswer).replace(/[^\d.-]/g, ''));
    const tol = q.tolerance ?? Math.max(0.05, Math.abs(parsedCorrect) * 0.03);
    const isCorrect =
      !Number.isNaN(parsedUser) &&
      !Number.isNaN(parsedCorrect) &&
      Math.abs(parsedUser - parsedCorrect) <= tol;

    return {
      questionId: q.id,
      userAnswer: userAns,
      isCorrect,
      marksAwarded: isCorrect ? q.marks : 0,
      maxMarks: q.marks,
      feedback: isCorrect
        ? 'Exact numerical match within tolerance.'
        : `Expected ${q.correctAnswer}. Review the derivation steps below.`,
    };
  };

  const gradeMcq = (q: ExamQuestion, userAns: string): QuestionEvaluation => {
    const normUser = userAns.trim().toLowerCase();
    const normCorrect = q.correctAnswer.trim().toLowerCase();
    const isCorrect = Boolean(normUser) && (normUser === normCorrect || normCorrect.includes(normUser) && normUser.length > 1);
    return {
      questionId: q.id,
      userAnswer: userAns,
      isCorrect,
      marksAwarded: isCorrect ? q.marks : 0,
      maxMarks: q.marks,
      feedback: isCorrect ? 'Correct option selected.' : `Correct answer: ${q.correctAnswer}`,
    };
  };

  const handleSubmitExam = async () => {
    if (isSubmitting || completedAttempt) return;
    setIsSubmitting(true);

    try {
      const hasGroqKey = Boolean(getStoredGroqKey());
      const evaluations: QuestionEvaluation[] = [];

      for (const q of paper.questions) {
        const userAns = answers[q.id] || '';
        if (q.type === 'mcq') {
          evaluations.push(gradeMcq(q, userAns));
        } else if (q.type === 'numerical') {
          evaluations.push(gradeNumerical(q, userAns));
        } else {
          if (hasGroqKey && userAns.trim()) {
            try {
              const ev = await evaluateSubjectiveWithGroq(q, userAns);
              evaluations.push(ev);
            } catch {
              evaluations.push({
                questionId: q.id,
                userAnswer: userAns,
                isCorrect: false,
                marksAwarded: Math.round(q.marks * 0.5),
                maxMarks: q.marks,
                feedback: 'AI grading unavailable; provisional 50% credit assigned. Compare with model solution.',
              });
            }
          } else {
            evaluations.push({
              questionId: q.id,
              userAnswer: userAns,
              isCorrect: false,
              marksAwarded: userAns.trim() ? Math.round(q.marks * 0.5) : 0,
              maxMarks: q.marks,
              feedback: userAns.trim()
                ? 'Add a Groq API key for step-by-step partial-mark AI grading. Compare your derivation below.'
                : 'No answer submitted.',
            });
          }
        }
      }

      const score = evaluations.reduce((sum, e) => sum + e.marksAwarded, 0);
      const maxScore = paper.totalMarks || evaluations.reduce((sum, e) => sum + e.maxMarks, 0);
      const topicAccuracy: Record<string, { earned: number; total: number }> = {};

      paper.questions.forEach((q, idx) => {
        const ev = evaluations[idx];
        const prev = topicAccuracy[q.topic] || { earned: 0, total: 0 };
        topicAccuracy[q.topic] = {
          earned: prev.earned + (ev?.marksAwarded || 0),
          total: prev.total + q.marks,
        };
      });

      const weakTopics = Object.entries(topicAccuracy)
        .filter(([, stats]) => stats.total > 0 && stats.earned / stats.total < 0.6)
        .map(([topic]) => topic);

      const attempt: TestAttempt = {
        id: `attempt-${Date.now()}`,
        paperId: paper.id,
        paperTitle: paper.title,
        sourceType: paper.sourceType,
        score,
        maxScore,
        timeTakenSeconds: Math.max(1, paper.durationMinutes * 60 - secondsLeft),
        topicAccuracy,
        weakTopics,
        evaluations,
        createdAt: new Date().toISOString(),
      };

      setCompletedAttempt(attempt);
      onCompleteAttempt(attempt);
      notify('success', 'Test Submitted', `Scored ${score}/${maxScore} marks.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (completedAttempt) {
    const pct = Math.round((completedAttempt.score / Math.max(1, completedAttempt.maxScore)) * 100);
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 shadow-xs">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Test Results & Solutions
            </span>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {paper.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Time taken: {Math.floor(completedAttempt.timeTakenSeconds / 60)}m{' '}
              {completedAttempt.timeTakenSeconds % 60}s
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-3xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                {completedAttempt.score}/{completedAttempt.maxScore}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">{pct}% Accuracy</div>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90"
            >
              Back to Hub
            </button>
          </div>
        </div>

        {/* Question-by-question breakdown */}
        <div className="space-y-4">
          {paper.questions.map((q, idx) => {
            const ev = completedAttempt.evaluations[idx];
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Q{q.number} • {q.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{q.topic}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold">
                    {ev?.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500" />
                    )}
                    <span className="font-mono">
                      {ev?.marksAwarded ?? 0}/{q.marks}
                    </span>
                  </div>
                </div>

                <MathText text={q.prompt} className="text-sm" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-1">
                      Your Answer
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">
                      {ev?.userAnswer || '— Not answered —'}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/50">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">
                      Evaluation Feedback
                    </span>
                    <span className="text-slate-800 dark:text-slate-200">{ev?.feedback}</span>
                  </div>
                </div>

                {q.solutionSteps.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Model Solution
                    </div>
                    {q.solutionSteps.map((step, sIdx) => (
                      <div key={sIdx} className="flex gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <span className="font-mono text-indigo-500">{sIdx + 1}.</span>
                        <MathText text={step} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
      {/* Top Exam Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <button
            type="button"
            onClick={onExit}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 inline-flex items-center gap-1 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Exit Exam
          </button>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{paper.title}</h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setScratchpadOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              scratchpadOpen
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5" />
            Scratchpad
          </button>
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-sm font-semibold border ${
              secondsLeft < 180
                ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-indigo-500" />
            {formatTime(secondsLeft)}
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmitExam}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isSubmitting ? 'Grading...' : 'Submit Test'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Question Area */}
        <div className="lg:col-span-8 space-y-4">
          {currentQ && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                    Question {currentQ.number} of {paper.questions.length}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {currentQ.topic} • {currentQ.difficulty}
                  </span>
                </div>
                <span className="text-xs font-semibold font-mono text-slate-600 dark:text-slate-400">
                  {currentQ.marks} Marks
                </span>
              </div>

              <div className="text-base">
                <MathText text={currentQ.prompt} />
              </div>

              {/* Answer Input */}
              {currentQ.type === 'mcq' && currentQ.options && (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt, idx) => {
                    const selected = answers[currentQ.id] === opt;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: opt }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center gap-3 ${
                          selected
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-100 font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono border ${
                            selected
                              ? 'bg-indigo-600 border-indigo-600 text-white'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          {String.fromCharCode(65 + idx)}
                        </span>
                        <MathText text={opt} />
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'numerical' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    Enter Numerical Value (SI units)
                  </label>
                  <input
                    type="text"
                    value={answers[currentQ.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                    }
                    placeholder="e.g. 9.81"
                    className="w-full sm:w-64 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {currentQ.type === 'subjective' && (
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    Step-by-Step Derivation / Explanation (Graded by Groq AI)
                  </label>
                  <textarea
                    rows={6}
                    value={answers[currentQ.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                    }
                    placeholder="Write your physical principles, equations, and derivation steps..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              )}

              {/* Footer Nav */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setMarkedReview((prev) => ({
                      ...prev,
                      [currentQ.id]: !prev[currentQ.id],
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    markedReview[currentQ.id]
                      ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {markedReview[currentQ.id] ? 'Marked for Review' : 'Mark for Review'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => goToQuestion(currentIndex - 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    disabled={currentIndex === paper.questions.length - 1}
                    onClick={() => goToQuestion(currentIndex + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 disabled:opacity-40"
                  >
                    Next <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {scratchpadOpen && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Formula & Rough Work Scratchpad
              </div>
              <textarea
                rows={4}
                value={scratchpadText}
                onChange={(e) => setScratchpadText(e.target.value)}
                placeholder="Jot down intermediate values, unit conversions, or formulas..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </div>

        {/* Question Palette */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Question Palette
            </h3>
            <div className="grid grid-cols-5 gap-2">
              {paper.questions.map((q, idx) => {
                const isAns = Boolean(answers[q.id]?.trim());
                const isRev = Boolean(markedReview[q.id]);
                const isVis = Boolean(visited[q.id]);
                const isCurr = idx === currentIndex;

                let style =
                  'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-transparent';
                if (isRev) {
                  style =
                    'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-400';
                } else if (isAns) {
                  style =
                    'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400';
                } else if (isVis) {
                  style =
                    'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-600';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`h-9 rounded-lg text-xs font-mono font-semibold border transition-all ${style} ${
                      isCurr ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-[#111520]' : ''
                    }`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-900 border border-emerald-400" />
                Answered
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-200 dark:bg-amber-900 border border-amber-400" />
                Marked Review
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700" />
                Visited
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-100 dark:bg-slate-800" />
                Unvisited
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
