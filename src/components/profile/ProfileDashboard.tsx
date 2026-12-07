import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpenCheck,
  Flame,
  History,
  Save,
  Target,
  X,
} from 'lucide-react';
import type { LectureChapter, TestAttempt, TopicProgress, UserProfile } from '../../types';

interface ProfileDashboardProps {
  profile: UserProfile;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  chapters: LectureChapter[];
  progress: Record<string, TopicProgress>;
  attempts: TestAttempt[];
  onJumpToLecture: (topicId: string) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const ProfileDashboard: React.FC<ProfileDashboardProps> = ({
  profile,
  onSaveProfile,
  chapters,
  progress,
  attempts,
  onJumpToLecture,
  notify,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [saving, setSaving] = useState(false);
  const [reviewAttempt, setReviewAttempt] = useState<TestAttempt | null>(null);

  const totalTopics = chapters.reduce((acc, c) => acc + c.topics.length, 0);
  const completedTopics = Object.values(progress).filter((p) => p.completed).length;

  const avgScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((s, a) => s + (a.score / Math.max(1, a.maxScore)) * 100, 0) /
            attempts.length
        )
      : 0;

  // Aggregate topic accuracy across all attempts
  const topicStats: Record<string, { earned: number; total: number }> = {};
  for (const att of attempts) {
    for (const [topic, st] of Object.entries(att.topicAccuracy || {})) {
      const prev = topicStats[topic] || { earned: 0, total: 0 };
      topicStats[topic] = {
        earned: prev.earned + st.earned,
        total: prev.total + st.total,
      };
    }
  }

  const topicBreakdown = Object.entries(topicStats)
    .map(([topic, st]) => ({
      topic,
      pct: st.total > 0 ? Math.round((st.earned / st.total) * 100) : 0,
      earned: st.earned,
      total: st.total,
    }))
    .sort((a, b) => a.pct - b.pct);

  const findTopicIdForLabel = (label: string): string | null => {
    const lower = label.toLowerCase();
    for (const ch of chapters) {
      for (const t of ch.topics) {
        if (
          t.title.toLowerCase().includes(lower) ||
          ch.title.toLowerCase().includes(lower) ||
          (lower.includes('kinematics') && t.id.includes('projectile')) ||
          (lower.includes('oscillat') && t.id.includes('shm')) ||
          (lower.includes('wave') && t.id.includes('wave')) ||
          (lower.includes('electro') && t.id.includes('efield'))
        ) {
          return t.id;
        }
      }
    }
    return chapters[0]?.topics[0]?.id || null;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile(form);
      notify('success', 'Profile Updated', 'Your academic details have been saved.');
    } catch (err) {
      notify(
        'error',
        'Save Failed',
        err instanceof Error ? err.message : 'Could not update profile.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Scholar Profile &amp; Study Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Track your lecture mastery, weak-topic accuracy, and past mock test performance.
        </p>
      </div>

      {/* Progress Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Topics Completed</span>
            <BookOpenCheck className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
            {completedTopics}/{totalTopics}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Mock Tests Taken</span>
            <Target className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
            {attempts.length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Average Score</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
            {avgScore}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Study Streak</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100">
            {profile.studyStreak} days
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Editable Profile Card */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-4 shadow-xs"
        >
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Academic Details
          </h2>

          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                College / University
              </label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Semester / Branch
              </label>
              <input
                type="text"
                value={form.semesterBranch}
                onChange={(e) => setForm({ ...form, semesterBranch: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">Target Exam</label>
              <input
                type="text"
                value={form.targetExam}
                onChange={(e) => setForm({ ...form, targetExam: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Weak-Topic Breakdown */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Weak-Topic Breakdown
            </h2>
          </div>

          {topicBreakdown.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Complete a Mock Test or Extra Practice paper to unlock topic-by-topic accuracy analytics.
            </div>
          ) : (
            <div className="space-y-3">
              {topicBreakdown.map((item) => {
                const targetId = findTopicIdForLabel(item.topic);
                const isWeak = item.pct < 65;
                return (
                  <div
                    key={item.topic}
                    className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {item.topic}
                        </span>
                        {isWeak && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300">
                            Needs Review
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-300">
                          {item.pct}% ({item.earned}/{item.total})
                        </span>
                        {targetId && (
                          <button
                            type="button"
                            onClick={() => onJumpToLecture(targetId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                          >
                            Revise <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isWeak ? 'bg-rose-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Test History Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-4 shadow-xs">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Test History
          </h2>
        </div>

        {attempts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
            No test attempts recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Paper</th>
                  <th className="py-2.5 px-4 font-medium">Type</th>
                  <th className="py-2.5 px-4 font-medium">Score</th>
                  <th className="py-2.5 px-4 font-medium">Duration</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {attempts.map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                      {att.paperTitle}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {att.sourceType === 'ai_practice' ? 'AI Practice' : 'College Mock'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {att.score}/{att.maxScore}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-500">
                      {Math.floor(att.timeTakenSeconds / 60)}m {att.timeTakenSeconds % 60}s
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => setReviewAttempt(att)}
                        className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        Review Solutions
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Solutions Modal */}
      {reviewAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {reviewAttempt.paperTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  Score: {reviewAttempt.score}/{reviewAttempt.maxScore}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewAttempt(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {reviewAttempt.evaluations.map((ev, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 space-y-1.5 text-xs"
                >
                  <div className="flex justify-between font-semibold">
                    <span>Question {idx + 1}</span>
                    <span className="font-mono text-indigo-600 dark:text-indigo-400">
                      {ev.marksAwarded}/{ev.maxMarks} marks
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>Your Answer:</strong> {ev.userAnswer || '—'}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>Feedback:</strong> {ev.feedback}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
