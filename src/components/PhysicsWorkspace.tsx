import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  FileCheck2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  ChapterEntry,
  DifficultyLevel,
  EndSemPaper,
  EquationEntry,
  PartId,
  PhysicsDataset,
} from '../data/physicsTypes';
import { ALL_END_SEM_PAPERS } from '../data/mockPapersData';
import { EditorialProse, EquationRenderer, KatexFormula } from './EquationRenderer';
import { TopicExampleSimulator } from './simulations/TopicExampleSimulator';
import { EditorialAiTutor } from './EditorialAiTutor';
import { InlineChapterAiTutor } from './InlineChapterAiTutor';

interface PhysicsWorkspaceProps {
  dataset: PhysicsDataset;
  activeSection: 'chapters' | 'equations' | 'practice';
  onSectionChange: (section: 'chapters' | 'equations' | 'practice') => void;
  tutorOpen: boolean;
  onToggleTutor: () => void;
}

const LEVEL_BADGE_STYLES: Record<DifficultyLevel, string> = {
  BASIC: 'border-emerald-700/25 bg-emerald-50 text-emerald-800',
  INTERMEDIATE: 'border-amber-700/25 bg-amber-50 text-amber-800',
  ADVANCED: 'border-[#B8332A]/30 bg-[#B8332A]/10 text-[#B8332A]',
};

const PART_SECTIONS: { part: PartId; title: string }[] = [
  { part: 'PART A', title: 'Mathematics and Classical Mechanics' },
  { part: 'PART B', title: 'Rotational Mechanics and Engineering Mechanisms' },
  { part: 'PART C', title: 'Material Science' },
];

export const PhysicsWorkspace: React.FC<PhysicsWorkspaceProps> = ({
  dataset,
  activeSection,
  onSectionChange,
  tutorOpen,
  onToggleTutor,
}) => {
  // Chapters & Topics state
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    dataset.chapters[0]?.id || ''
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    dataset.chapters[0]?.topics[0]?.id || ''
  );

  // Equations filter & search state
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [eqSearch, setEqSearch] = useState('');

  // End-Sem Practice Engine state
  const [selectedPaperId, setSelectedPaperId] = useState<string>(ALL_END_SEM_PAPERS[0].id);
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [numAnswers, setNumAnswers] = useState<Record<string, string>>({});
  const [secCAnswers, setSecCAnswers] = useState<Record<string, string>>({});
  const [secCAttempted, setSecCAttempted] = useState<Record<string, boolean>>({});
  const [secCSelfMarks, setSecCSelfMarks] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const activePaper: EndSemPaper =
    ALL_END_SEM_PAPERS.find((p) => p.id === selectedPaperId) || ALL_END_SEM_PAPERS[0];

  useEffect(() => {
    if (!timerRunning || isSubmitted) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, isSubmitted]);

  const handleSelectPaper = (paperId: string) => {
    setSelectedPaperId(paperId);
    setMcqAnswers({});
    setNumAnswers({});
    setSecCAnswers({});
    setSecCAttempted({});
    setSecCSelfMarks({});
    setIsSubmitted(false);
    setSecondsLeft(120 * 60);
    setTimerRunning(false);
  };

  const formatTimer = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const currentChapter: ChapterEntry | undefined =
    dataset.chapters.find((c) => c.id === selectedChapterId) || dataset.chapters[0];
  const currentTopic =
    currentChapter?.topics.find((t) => t.id === selectedTopicId) ||
    currentChapter?.topics[0];

  const totalSubtopics = dataset.chapters.reduce((acc, ch) => acc + ch.topics.length, 0);

  // Map current topic's boxedEquations into EquationEntry[] for AI Tutors
  const linkedEquations: EquationEntry[] = (currentTopic?.boxedEquations || []).map(
    (beq, idx) => ({
      id: `${currentTopic?.id}-eq-${idx}`,
      name: beq.label,
      latex: beq.latex,
      domain: 'Mechanics',
      units: beq.units,
      symbolLegend: [],
      intuition: currentTopic?.coreIntuition || '',
    })
  );

  const domains = [
    'All',
    'Mechanics',
    'Rotational Mechanics',
    'Engineering Mechanics',
    'Material Science',
  ];

  const filteredEquations = dataset.equations.filter((e) => {
    const matchDomain = selectedDomain === 'All' || e.domain === selectedDomain;
    const q = eqSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      e.name.toLowerCase().includes(q) ||
      e.intuition.toLowerCase().includes(q) ||
      e.latex.toLowerCase().includes(q);
    return matchDomain && matchSearch;
  });

  // Grading calculations for active paper
  const secAScore = activePaper.sectionA.reduce(
    (sum, q) => sum + (mcqAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const isNumCorrect = (qId: string, correctVal: number, tol: number) => {
    const raw = numAnswers[qId] || '';
    const parsed = parseFloat(raw.replace(/[^\d.-]/g, ''));
    return !Number.isNaN(parsed) && Math.abs(parsed - correctVal) <= tol;
  };

  const secBScore = activePaper.sectionB.reduce(
    (sum, q) => sum + (isNumCorrect(q.id, q.correctValue, q.tolerance) ? 3 : 0),
    0
  );

  const selectedCIds = activePaper.sectionC
    .filter((q) => secCAttempted[q.id])
    .slice(0, 2)
    .map((q) => q.id);

  const secCScore = selectedCIds.reduce(
    (sum, id) => sum + (secCSelfMarks[id] ?? 0),
    0
  );

  const totalScore = secAScore + secBScore + secCScore;

  return (
    <section
      id="workspace"
      className={`${
        activeSection === 'chapters' ? 'max-w-[1440px]' : 'max-w-6xl'
      } mx-auto px-4 sm:px-6 py-10 space-y-8`}
    >
      {/* Editorial Section Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#141414]/15">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onSectionChange('chapters')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] transition-colors ${
              activeSection === 'chapters'
                ? 'bg-[#141414] text-[#F6F2E9]'
                : 'border border-[#141414]/20 bg-[#FBF9F4] text-[#141414] hover:border-[#141414]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Chapters &amp; Notes (16 Units)
          </button>

          <button
            type="button"
            onClick={() => onSectionChange('equations')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] transition-colors ${
              activeSection === 'equations'
                ? 'bg-[#141414] text-[#F6F2E9]'
                : 'border border-[#141414]/20 bg-[#FBF9F4] text-[#141414] hover:border-[#141414]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Equations &amp; Constants
          </button>

          <button
            type="button"
            onClick={() => onSectionChange('practice')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] transition-colors ${
              activeSection === 'practice'
                ? 'bg-[#141414] text-[#F6F2E9]'
                : 'border border-[#141414]/20 bg-[#FBF9F4] text-[#141414] hover:border-[#141414]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            End-Sem Practice (50M)
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono-tech text-[11px] text-[#57524A]">
            3 Parts • 16 Units • {totalSubtopics} Sub-Topics
          </span>
          {activeSection === 'chapters' && !tutorOpen && (
            <button
              type="button"
              onClick={onToggleTutor}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono-tech border border-[#D8D3C8] bg-[#F8F6F0] hover:bg-[#141414] hover:text-[#F6F2E9] transition-colors"
            >
              <Sparkles className="w-3 h-3 text-[#B8332A]" />
              Open AI Tutor
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: 3-PANE INTERACTIVE REVISION TEXTBOOK */}
      {activeSection === 'chapters' && currentChapter && currentTopic && (
        <div className="flex flex-col xl:flex-row gap-6 items-start">
          {/* LEFT SIDEBAR: 3-Part Hierarchical Table of Contents */}
          <aside className="w-full xl:w-80 shrink-0 xl:sticky xl:top-20 xl:max-h-[calc(100vh-110px)] flex flex-col rounded-2xl border border-[#141414]/15 bg-[#FBF9F4] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#141414]/12 bg-[#EDE6D6]/50 flex items-center justify-between">
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#141414] font-semibold">
                Table of Contents
              </span>
              <span className="font-mono-tech text-[10px] text-[#57524A]">
                {totalSubtopics} Topics
              </span>
            </div>

            <div className="overflow-y-auto p-2.5 space-y-4 max-h-[420px] xl:max-h-none">
              {PART_SECTIONS.map((sec) => {
                const partChapters = dataset.chapters.filter((c) => c.part === sec.part);
                return (
                  <div key={sec.part} className="space-y-1.5">
                    <div className="px-2 py-1 border-b border-[#141414]/10">
                      <div className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#B8332A] font-semibold">
                        {sec.part}
                      </div>
                      <div className="font-serif-display text-xs font-semibold text-[#57524A]">
                        {sec.title}
                      </div>
                    </div>

                    {partChapters.map((ch) => {
                      const isActiveCh = ch.id === currentChapter.id;
                      return (
                        <div
                          key={ch.id}
                          className={`rounded-xl border transition-colors ${
                            isActiveCh
                              ? 'border-[#141414]/35 bg-[#F6F2E9]'
                              : 'border-transparent hover:border-[#141414]/12 hover:bg-[#F6F2E9]/60'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedChapterId(ch.id);
                              if (ch.topics[0]) setSelectedTopicId(ch.topics[0].id);
                            }}
                            className="w-full text-left px-3 py-2 flex items-start justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <span className="font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#B8332A] block">
                                Unit {ch.number}
                              </span>
                              <h3 className="font-serif-display text-[15px] font-semibold text-[#141414] leading-snug">
                                {ch.title}
                              </h3>
                            </div>
                            <ChevronRight
                              className={`w-3.5 h-3.5 mt-1 shrink-0 text-[#57524A] transition-transform ${
                                isActiveCh ? 'rotate-90 text-[#141414]' : ''
                              }`}
                            />
                          </button>

                          {isActiveCh && (
                            <div className="px-2 pb-2.5 space-y-1 border-t border-[#141414]/10 pt-2">
                              {ch.topics.map((topic) => {
                                const activeTopic = topic.id === currentTopic.id;
                                return (
                                  <button
                                    key={topic.id}
                                    type="button"
                                    onClick={() => setSelectedTopicId(topic.id)}
                                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] transition-colors flex items-center justify-between gap-2 ${
                                      activeTopic
                                        ? 'bg-[#141414] text-[#F6F2E9] font-medium'
                                        : 'text-[#57524A] hover:bg-[#EDE6D6]/70 hover:text-[#141414]'
                                    }`}
                                  >
                                    <span className="truncate">
                                      <span className="font-mono-tech opacity-75 mr-1.5">
                                        {topic.code}
                                      </span>
                                      {topic.title}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </aside>

          {/* CENTER PANE: Textbook Teaching Layout */}
          <div className="flex-1 min-w-0 space-y-6">
            <div className="rounded-2xl border border-[#141414]/15 bg-[#FBF9F4] p-6 sm:p-8 space-y-7">
              {/* Header + Progression Badge */}
              <div className="space-y-2.5 border-b border-[#141414]/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#B8332A]">
                    {currentChapter.part} • Unit {currentChapter.number} • Topic {currentTopic.code}
                  </div>
                  <span
                    className={`font-mono-tech text-[10px] font-semibold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full border ${
                      LEVEL_BADGE_STYLES[currentTopic.level]
                    }`}
                  >
                    {currentTopic.level}
                  </span>
                </div>

                <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#141414] tracking-tight">
                  {currentTopic.code} {currentTopic.title}
                </h2>
                <p className="text-sm text-[#57524A] leading-relaxed">
                  <EditorialProse text={currentTopic.summary} />
                </p>
              </div>

              {/* Embedded Collapsible In-Chapter Groq AI Tutor (Collapsed by Default) */}
              <InlineChapterAiTutor
                currentChapter={currentChapter}
                currentTopic={currentTopic}
                linkedEquations={linkedEquations}
              />

              {/* 1. Concept & Intuition */}
              <div className="space-y-4">
                <div className="rounded-xl border border-[#141414]/15 bg-[#F6F2E9] p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#B8332A] font-semibold">
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Concept &amp; Intuition</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#141414]">
                    <EditorialProse text={currentTopic.coreIntuition} />
                  </p>
                </div>

                <div className="rounded-xl border border-[#D8D3C8] bg-[#EFECE4]/60 p-4 sm:p-5 space-y-1.5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#57524A] font-semibold">
                    Engineering &amp; Real-World Application
                  </div>
                  <p className="text-sm leading-relaxed text-[#141414]/90">
                    <EditorialProse text={currentTopic.realWorldExample} />
                  </p>
                </div>

                {currentTopic.notes.length > 0 && (
                  <ul className="list-disc pl-5 space-y-2 text-[14.5px] leading-relaxed text-[#141414]/90">
                    {currentTopic.notes.map((n, idx) => (
                      <li key={idx}>
                        <EditorialProse text={n} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* 2. Comparison Table / Reference Chart */}
              {currentTopic.table && (
                <div className="space-y-2.5 pt-2">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#57524A] font-semibold">
                    {currentTopic.table.title}
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-[#141414]/15">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#EDE6D6]/70 border-b border-[#141414]/15 font-mono-tech uppercase text-[10px] text-[#141414]">
                        <tr>
                          {currentTopic.table.headers.map((h, hIdx) => (
                            <th key={hIdx} className="px-4 py-2.5 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#141414]/10 bg-[#F6F2E9]/50">
                        {currentTopic.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-4 py-2.5 text-[#141414]/90">
                                <EditorialProse text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. Highlighted Boxed Governing Equations (KaTeX) */}
              {currentTopic.boxedEquations.length > 0 && (
                <div className="pt-2 space-y-3">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#57524A] font-semibold">
                    Governing Equations
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {currentTopic.boxedEquations.map((eq, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl border-2 border-[#141414]/20 bg-[#F6F2E9] space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#141414]">{eq.label}</span>
                          <span className="font-mono-tech text-[10px] text-[#57524A]">
                            SI: {eq.units}
                          </span>
                        </div>
                        <div className="py-2 px-3 rounded-lg bg-[#FBF9F4] border border-[#141414]/10 overflow-x-auto text-center">
                          <KatexFormula latex={eq.latex} displayMode />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. Solved Numerical Example + Live Interactive Example Simulation */}
              {currentTopic.workedExamples.length > 0 && (
                <div className="pt-4 border-t border-[#141414]/12 space-y-5">
                  <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#B8332A] font-semibold">
                    Solved Numerical Example &amp; Live Interactive Simulation
                  </div>

                  {currentTopic.workedExamples.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-xl border border-[#141414]/15 bg-[#F6F2E9] p-5 space-y-3"
                    >
                      <h4 className="font-serif-display text-xl font-semibold text-[#141414]">
                        {ex.title}
                      </h4>
                      <div className="text-sm text-[#141414]/90 leading-relaxed">
                        <strong className="font-mono-tech text-[11px] uppercase text-[#B8332A] mr-2">
                          Problem:
                        </strong>
                        <EditorialProse text={ex.question} />
                      </div>
                      {ex.given.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="font-mono-tech text-[11px] uppercase text-[#57524A]">
                            Given:
                          </span>
                          {ex.given.map((g, gIdx) => (
                            <span
                              key={gIdx}
                              className="text-xs px-2 py-0.5 rounded bg-[#EDE6D6]/80 text-[#141414]"
                            >
                              <EditorialProse text={g} />
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="text-xs text-[#57524A]">
                        <strong className="font-mono-tech uppercase text-[#141414] mr-1.5">
                          Formula:
                        </strong>
                        <EditorialProse text={ex.formula} />
                      </div>
                      <ol className="space-y-2 pt-2 border-t border-[#141414]/10">
                        {ex.steps.map((step, sIdx) => (
                          <li key={sIdx} className="flex gap-2.5 text-sm text-[#57524A]">
                            <span className="font-mono-tech text-xs text-[#B8332A] mt-0.5">
                              0{sIdx + 1}.
                            </span>
                            <span>
                              <EditorialProse text={step} />
                            </span>
                          </li>
                        ))}
                      </ol>
                      <div className="pt-2.5 border-t border-[#141414]/10">
                        <span className="inline-block px-3 py-1 rounded-lg bg-[#141414] text-[#F6F2E9] text-xs font-medium">
                          Final Answer: <EditorialProse text={ex.finalAnswer} />
                        </span>
                      </div>
                    </div>
                  ))}

                  <TopicExampleSimulator
                    simConfig={currentTopic.simConfig}
                    workedExample={currentTopic.workedExamples[0]}
                  />
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR: Collapsible Groq AI Physics Tutor */}
          <EditorialAiTutor
            isOpen={tutorOpen}
            onToggle={onToggleTutor}
            currentChapter={currentChapter}
            currentTopic={currentTopic}
            linkedEquations={linkedEquations}
          />
        </div>
      )}

      {/* SECTION 2: FINAL REVISION FORMULA SHEET (4 CATEGORIES, 41 FORMULAS) */}
      {activeSection === 'equations' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-3xl font-semibold text-[#141414]">
                Final Revision Formula Sheet
              </h2>
              <p className="text-sm text-[#57524A] mt-1">
                41 essential formulas organized across Mechanics (18), Rotational Mechanics (12), Engineering Mechanics (5), and Material Science (6).
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#57524A] absolute left-3 top-2.5" />
              <input
                type="text"
                value={eqSearch}
                onChange={(e) => setEqSearch(e.target.value)}
                placeholder="Search formulas..."
                className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#141414]/20 bg-[#FBF9F4] text-xs focus:outline-none focus:border-[#141414]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {domains.map((dom) => (
              <button
                key={dom}
                type="button"
                onClick={() => setSelectedDomain(dom)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-mono-tech transition-colors ${
                  selectedDomain === dom
                    ? 'bg-[#141414] text-[#F6F2E9]'
                    : 'border border-[#141414]/20 bg-[#FBF9F4] text-[#57524A] hover:text-[#141414]'
                }`}
              >
                {dom}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredEquations.map((eq) => (
              <EquationRenderer key={eq.id} equation={eq} />
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: END-SEM PRACTICE ENGINE (50 MARKS, 2 HOURS) */}
      {activeSection === 'practice' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-serif-display text-3xl font-semibold text-[#141414]">
                End-Sem Mock Paper &amp; Practice Engine
              </h2>
              <p className="text-sm text-[#57524A] mt-1">
                50 Marks • 2 Hours • Section A (25 MCQs) + Section B (5 Numericals) + Section C (Attempt any 2 of 3).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ALL_END_SEM_PAPERS.map((paper) => {
                const active = paper.id === activePaper.id;
                return (
                  <button
                    key={paper.id}
                    type="button"
                    onClick={() => handleSelectPaper(paper.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-mono-tech transition-colors ${
                      active
                        ? 'bg-[#B8332A] text-[#FBF9F4]'
                        : 'border border-[#141414]/20 bg-[#FBF9F4] text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    {paper.badge}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#141414]/15 bg-[#FBF9F4] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#B8332A]">
                {activePaper.subtitle}
              </div>
              <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                {activePaper.title}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#141414]/20 bg-[#F6F2E9] font-mono-tech text-xs">
                <Clock className="w-3.5 h-3.5 text-[#B8332A]" />
                <span>{formatTimer(secondsLeft)}</span>
                {!isSubmitted && (
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="ml-1 underline text-[#B8332A]"
                  >
                    {timerRunning ? 'Pause' : 'Start'}
                  </button>
                )}
              </div>

              {!isSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(true);
                    setTimerRunning(false);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-mono-tech uppercase tracking-[0.12em] bg-[#141414] text-[#F6F2E9] hover:bg-[#B8332A] transition-colors"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  Submit &amp; Grade (50M)
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="px-4 py-1.5 rounded-full bg-[#141414] text-[#F6F2E9] font-mono-tech text-xs font-semibold">
                    Score: {totalScore} / 50
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectPaper(activePaper.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono-tech border border-[#141414]/25 bg-[#F6F2E9]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* SECTION A: 25 MCQs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#141414]/12 pb-2">
              <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                Section A: Multiple-Choice Questions (25 × 1 = 25 Marks)
              </h3>
              {isSubmitted && (
                <span className="font-mono-tech text-xs font-semibold text-[#B8332A]">
                  Section A: {secAScore} / 25
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePaper.sectionA.map((q) => {
                const chosen = mcqAnswers[q.id];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#141414]/15 bg-[#FBF9F4] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#57524A]">
                      <span className="text-[#B8332A]">
                        Q{q.number} • {q.topicTag}
                      </span>
                      <span>1 Mark</span>
                    </div>

                    <p className="text-sm text-[#141414] leading-relaxed">
                      <EditorialProse text={q.prompt} />
                    </p>

                    <div className="grid grid-cols-1 gap-1.5">
                      {q.options.map((opt, oIdx) => {
                        const selected = chosen === oIdx;
                        const label = String.fromCharCode(97 + oIdx);
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() =>
                              setMcqAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                            }
                            className={`w-full text-left px-3 py-2 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                              selected
                                ? 'border-[#141414] bg-[#141414] text-[#F6F2E9] font-medium'
                                : 'border-[#141414]/15 bg-[#F6F2E9] text-[#141414] hover:border-[#141414]/40'
                            }`}
                          >
                            <span>
                              <span className="font-mono-tech mr-2 opacity-70">{label})</span>
                              <EditorialProse text={opt} />
                            </span>
                            {isSubmitted && oIdx === q.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                            {isSubmitted && selected && oIdx !== q.correctIndex && (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isSubmitted && (
                      <div
                        className={`p-3 rounded-lg border text-xs leading-relaxed ${
                          isCorrect
                            ? 'border-emerald-700/25 bg-emerald-50/70'
                            : 'border-[#B8332A]/25 bg-[#B8332A]/5'
                        }`}
                      >
                        <EditorialProse text={q.explanation} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION B: 5 NUMERICALS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#141414]/12 pb-2">
              <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                Section B: Numerical Answer Type (5 × 3 = 15 Marks)
              </h3>
              {isSubmitted && (
                <span className="font-mono-tech text-xs font-semibold text-[#B8332A]">
                  Section B: {secBScore} / 15
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activePaper.sectionB.map((q) => {
                const ok = isNumCorrect(q.id, q.correctValue, q.tolerance);
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[#141414]/15 bg-[#FBF9F4] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#57524A]">
                      <span className="text-[#B8332A]">
                        B{q.number} • {q.topicTag}
                      </span>
                      <span>3 Marks</span>
                    </div>

                    <p className="text-sm text-[#141414] leading-relaxed">
                      <EditorialProse text={q.prompt} />
                    </p>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        disabled={isSubmitted}
                        value={numAnswers[q.id] || ''}
                        onChange={(e) =>
                          setNumAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder={`Enter value (${q.unit})`}
                        className="w-48 px-3 py-2 rounded-lg border border-[#141414]/20 bg-[#F6F2E9] font-mono-tech text-xs focus:outline-none focus:border-[#141414]"
                      />
                      <span className="font-mono-tech text-xs text-[#57524A]">{q.unit}</span>
                    </div>

                    {isSubmitted && (
                      <div
                        className={`p-3 rounded-lg border text-xs space-y-1.5 ${
                          ok
                            ? 'border-emerald-700/25 bg-emerald-50/70'
                            : 'border-[#B8332A]/25 bg-[#B8332A]/5'
                        }`}
                      >
                        <div className="font-mono-tech font-semibold">
                          {ok ? 'Correct (+3 marks)' : `Answer: ${q.correctValue} ${q.unit}`}
                        </div>
                        {q.solutionSteps.map((s, idx) => (
                          <div key={idx}>
                            <EditorialProse text={s} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION C: 3 CHALLENGING QUESTIONS */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#141414]/12 pb-2">
              <h3 className="font-serif-display text-2xl font-semibold text-[#141414]">
                Section C: Challenging Questions (Attempt any 2 of 3 • 2 × 5 = 10 Marks)
              </h3>
              {isSubmitted && (
                <span className="font-mono-tech text-xs font-semibold text-[#B8332A]">
                  Section C: {secCScore} / 10
                </span>
              )}
            </div>

            <div className="space-y-5">
              {activePaper.sectionC.map((q) => {
                const attempted = Boolean(secCAttempted[q.id]);
                return (
                  <div
                    key={q.id}
                    className={`rounded-xl border p-6 space-y-4 transition-colors ${
                      attempted
                        ? 'border-[#141414]/40 bg-[#FBF9F4]'
                        : 'border-[#141414]/15 bg-[#FBF9F4]/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B8332A]">
                          Q{q.number} • {q.topicTag}
                        </span>
                        <h4 className="font-serif-display text-xl font-semibold text-[#141414]">
                          {q.title}
                        </h4>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSecCAttempted((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className={`px-3 py-1 rounded-full text-[11px] font-mono-tech border transition-colors ${
                          attempted
                            ? 'bg-[#141414] text-[#F6F2E9] border-[#141414]'
                            : 'border-[#141414]/25 bg-[#F6F2E9] text-[#57524A]'
                        }`}
                      >
                        {attempted ? 'Selected to Attempt (5M)' : 'Mark as Attempted'}
                      </button>
                    </div>

                    <p className="text-sm text-[#141414] leading-relaxed">
                      <EditorialProse text={q.prompt} />
                    </p>

                    <ul className="space-y-2 text-sm text-[#141414]/90 pl-1">
                      {q.subparts.map((sp) => (
                        <li key={sp.label} className="flex gap-2">
                          <span className="font-mono-tech text-xs font-semibold text-[#B8332A] mt-0.5">
                            {sp.label}
                          </span>
                          <span className="flex-1">
                            <EditorialProse text={sp.prompt} />{' '}
                            <span className="font-mono-tech text-[11px] text-[#57524A]">
                              [{sp.marks}]
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>

                    <textarea
                      rows={3}
                      disabled={isSubmitted}
                      value={secCAnswers[q.id] || ''}
                      onChange={(e) => {
                        setSecCAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                        if (e.target.value.trim() && !attempted) {
                          setSecCAttempted((prev) => ({ ...prev, [q.id]: true }));
                        }
                      }}
                      placeholder="Write your working / derivations for (a), (b), (c)..."
                      className="w-full p-3 rounded-xl border border-[#141414]/15 bg-[#F6F2E9] font-mono-tech text-xs focus:outline-none focus:border-[#141414]"
                    />

                    {isSubmitted && (
                      <div className="p-4 rounded-xl border border-[#141414]/15 bg-[#F6F2E9] space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B8332A] font-semibold">
                            Step-by-Step Model Solution
                          </span>
                          {attempted && (
                            <label className="inline-flex items-center gap-2 text-xs font-mono-tech">
                              <span>Self-check marks (0–5):</span>
                              <input
                                type="number"
                                min={0}
                                max={5}
                                value={secCSelfMarks[q.id] ?? 0}
                                onChange={(e) =>
                                  setSecCSelfMarks((prev) => ({
                                    ...prev,
                                    [q.id]: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                                  }))
                                }
                                className="w-14 px-2 py-0.5 rounded border border-[#141414]/25 bg-[#FBF9F4] text-center"
                              />
                            </label>
                          )}
                        </div>
                        {q.subparts.map((sp) => (
                          <div key={sp.label} className="text-xs text-[#141414] leading-relaxed">
                            <strong className="font-mono-tech text-[#B8332A] mr-1.5">
                              {sp.label}
                            </strong>
                            <EditorialProse text={sp.solution} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
