import React, { useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FolderArchive,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { LectureChapter, LectureTopic, TopicProgress } from '../../types';
import { parseLectureZip } from '../../lib/zipParser';
import { MathBlock, MathText } from '../MathText';
import { PhysicsSimulation } from '../simulations/PhysicsSimulation';
import { AiTutorSidebar } from '../ai-tutor/AiTutorSidebar';

interface LecturesWorkspaceProps {
  chapters: LectureChapter[];
  onAddChapters: (newChapters: LectureChapter[]) => void;
  selectedTopicId: string;
  onSelectTopic: (topicId: string) => void;
  progress: Record<string, TopicProgress>;
  onToggleComplete: (topic: LectureTopic) => void;
  onToggleBookmark: (topic: LectureTopic) => void;
  onSimulationRun: (topic: LectureTopic) => void;
  onApiKeyChange: (hasKey: boolean) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const LecturesWorkspace: React.FC<LecturesWorkspaceProps> = ({
  chapters,
  onAddChapters,
  selectedTopicId,
  onSelectTopic,
  progress,
  onToggleComplete,
  onToggleBookmark,
  onSimulationRun,
  onApiKeyChange,
  notify,
}) => {
  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    chapters.forEach((c) => (init[c.id] = true));
    return init;
  });
  const [tutorOpen, setTutorOpen] = useState(true);
  const [isParsingZip, setIsParsingZip] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  let currentChapter = chapters[0];
  let currentTopic = chapters[0]?.topics[0];

  for (const ch of chapters) {
    const found = ch.topics.find((t) => t.id === selectedTopicId);
    if (found) {
      currentChapter = ch;
      currentTopic = found;
      break;
    }
  }

  const handleZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsParsingZip(true);
    try {
      const imported = await parseLectureZip(file);
      onAddChapters(imported);
      const nextExpanded = { ...expandedChapters };
      imported.forEach((c) => (nextExpanded[c.id] = true));
      setExpandedChapters(nextExpanded);
      if (imported[0]?.topics[0]) {
        onSelectTopic(imported[0].topics[0].id);
      }
      notify(
        'success',
        'Lecture ZIP Imported',
        `Added ${imported.length} chapter(s) from ${file.name}.`
      );
    } catch (err) {
      notify(
        'error',
        'ZIP Parse Failed',
        err instanceof Error ? err.message : 'Unexpected ZIP structure.'
      );
    } finally {
      setIsParsingZip(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!currentChapter || !currentTopic) {
    return null;
  }

  const topicProg = progress[currentTopic.id];
  const isCompleted = Boolean(topicProg?.completed);
  const isBookmarked = Boolean(topicProg?.bookmarked);

  return (
    <div className="flex flex-col lg:flex-row min-h-[calc(100vh-57px)]">
      {/* LEFT SIDEBAR: Chapter & Topic Navigator */}
      <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1219] flex flex-col lg:h-[calc(100vh-57px)]">
        <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Curriculum
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              {Object.values(progress).filter((p) => p.completed).length} done
            </span>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".zip"
            onChange={handleZipUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={isParsingZip}
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border border-dashed border-indigo-300 dark:border-indigo-700/70 bg-indigo-50/50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/40 transition-colors disabled:opacity-50"
          >
            {isParsingZip ? (
              <FolderArchive className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {isParsingZip ? 'Parsing ZIP...' : 'Upload Lecture ZIP'}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {chapters.map((chapter) => {
            const isExpanded = expandedChapters[chapter.id] ?? true;
            return (
              <div key={chapter.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedChapters((prev) => ({
                      ...prev,
                      [chapter.id]: !isExpanded,
                    }))
                  }
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
                >
                  <span className="truncate">{chapter.title}</span>
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="pl-2 space-y-0.5">
                    {chapter.topics.map((topic) => {
                      const active = topic.id === currentTopic.id;
                      const done = Boolean(progress[topic.id]?.completed);
                      const saved = Boolean(progress[topic.id]?.bookmarked);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => onSelectTopic(topic.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${
                            active
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <span className="truncate flex items-center gap-1.5">
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                done
                                  ? 'text-emerald-500'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                            <span className="truncate">{topic.title}</span>
                          </span>
                          {saved && (
                            <Bookmark className="w-3 h-3 shrink-0 text-amber-500 fill-amber-500" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* CENTER PANE: First-Principles Explanations & Live Motion Simulations */}
      <main className="flex-1 overflow-y-auto lg:h-[calc(100vh-57px)] px-5 sm:px-8 lg:px-10 py-7">
        <div className="max-w-3xl mx-auto">
          {/* Breadcrumb & Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span>{currentChapter.title}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" /> {currentTopic.readTimeMinutes} min read
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(currentTopic)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  isBookmarked
                    ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                {isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
              <button
                type="button"
                onClick={() => onToggleComplete(currentTopic)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  isCompleted
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isCompleted ? 'Completed' : 'Mark Complete'}
              </button>
              {!tutorOpen && (
                <button
                  type="button"
                  onClick={() => setTutorOpen(true)}
                  className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Tutor
                </button>
              )}
            </div>
          </div>

          {/* Title & Summary */}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {currentTopic.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {currentTopic.summary}
          </p>

          {/* Key Equations Grid */}
          {currentTopic.keyEquations.length > 0 && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentTopic.keyEquations.map((eq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] px-4 py-3 shadow-xs"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
                    {eq.label}
                  </div>
                  <MathBlock latex={eq.latex} className="text-sm" />
                </div>
              ))}
            </div>
          )}

          {/* Interactive Live Physics Canvas */}
          <PhysicsSimulation
            type={currentTopic.simulation}
            onRunInteraction={() => onSimulationRun(currentTopic)}
          />

          {/* Conceptual Content */}
          <div className="mt-6">
            <MathText text={currentTopic.contentMarkdown} />
          </div>

          {/* Worked Numerical Examples */}
          {currentTopic.workedExamples.length > 0 && (
            <div className="mt-8 space-y-4">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Worked Numerical Examples
              </h3>
              {currentTopic.workedExamples.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-5 space-y-3 shadow-xs"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Example {idx + 1}: {ex.title}
                  </div>
                  <div className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-lg border border-slate-200/70 dark:border-slate-800">
                    <MathText text={ex.problem} />
                  </div>
                  <div className="space-y-2 pt-1">
                    {ex.steps.map((step, sIdx) => (
                      <div key={sIdx} className="flex gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-1">
                          {sIdx + 1}.
                        </span>
                        <div className="flex-1">
                          <MathText text={step} />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-sm font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                    <span>Answer:</span>
                    <MathText text={ex.finalAnswer} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* RIGHT SIDEBAR: Collapsible Groq AI Physics Tutor */}
      <AiTutorSidebar
        isOpen={tutorOpen}
        onToggle={() => setTutorOpen((v) => !v)}
        currentChapter={currentChapter}
        currentTopic={currentTopic}
        onApiKeyChange={onApiKeyChange}
        notify={notify}
      />
    </div>
  );
};
