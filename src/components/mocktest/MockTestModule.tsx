import React, { useRef, useState } from 'react';
import {
  FileText,
  FileUp,
  Loader2,
  Play,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { MockPaper, TestAttempt } from '../../types';
import { extractTextFromPdfFile } from '../../lib/pdfParser';
import { parseExamPaperWithGroq } from '../../lib/groq';
import { SAMPLE_COLLEGE_PAPER_TEXT } from '../../data/sampleCurriculum';
import { ExamRunner } from './ExamRunner';

interface MockTestModuleProps {
  papers: MockPaper[];
  onSavePaper: (paper: MockPaper) => void;
  onDeletePaper: (paperId: string) => void;
  onCompleteAttempt: (attempt: TestAttempt) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

export const MockTestModule: React.FC<MockTestModuleProps> = ({
  papers,
  onSavePaper,
  onDeletePaper,
  onCompleteAttempt,
  notify,
}) => {
  const [titleHint, setTitleHint] = useState('Engineering Physics Mid-Sem Paper');
  const [rawText, setRawText] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [activePaper, setActivePaper] = useState<MockPaper | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    try {
      if (ext === 'pdf') {
        notify('info', 'Extracting PDF', `Reading ${file.name}...`);
        const extracted = await extractTextFromPdfFile(file);
        setRawText(extracted);
        setTitleHint(file.name.replace(/\.pdf$/i, ''));
        notify('success', 'PDF Extracted', 'Click "Parse Paper with Groq AI" to structure questions.');
      } else if (ext === 'json') {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed.questions)) {
          const paper: MockPaper = {
            id: `paper-${Date.now()}`,
            title: parsed.title || file.name.replace(/\.json$/i, ''),
            sourceType: 'college_mock',
            durationMinutes: parsed.durationMinutes || 60,
            totalMarks:
              parsed.totalMarks ||
              parsed.questions.reduce((s: number, q: { marks?: number }) => s + (Number(q.marks) || 5), 0),
            createdAt: new Date().toISOString(),
            questions: parsed.questions,
          };
          onSavePaper(paper);
          notify('success', 'JSON Paper Loaded', `Added ${paper.questions.length} questions.`);
        } else {
          setRawText(text);
        }
      } else if (ext === 'txt' || ext === 'md') {
        const text = await file.text();
        setRawText(text);
        setTitleHint(file.name.replace(/\.(txt|md)$/i, ''));
      } else {
        notify('error', 'Unsupported File', 'Please upload a .pdf, .txt, .md, or .json file.');
      }
    } catch (err) {
      notify(
        'error',
        'File Read Failed',
        err instanceof Error ? err.message : 'Could not read uploaded file.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleParseWithGroq = async () => {
    if (!rawText.trim()) {
      notify('warning', 'No Paper Text', 'Upload a file or paste exam text first.');
      return;
    }
    setIsParsing(true);
    try {
      const paper = await parseExamPaperWithGroq(rawText, titleHint);
      onSavePaper(paper);
      setRawText('');
      notify(
        'success',
        'Paper Parsed Successfully',
        `Extracted ${paper.questions.length} questions (${paper.totalMarks} marks).`
      );
    } catch (err) {
      notify(
        'error',
        'Groq Parse Error',
        err instanceof Error ? err.message : 'Failed to parse exam paper.'
      );
    } finally {
      setIsParsing(false);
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            College Mock Test Engine
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Upload your college exam paper (.pdf, .txt, .md, .json) or paste raw text. Practice in a timed environment with AI subjective grading.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload & Parser Card */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Upload or Paste College Paper
            </h2>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_COLLEGE_PAPER_TEXT)}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Load Sample Raw Text
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.md,.json"
            onChange={handleFileUpload}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Paper Title
              </label>
              <input
                type="text"
                value={titleHint}
                onChange={(e) => setTitleHint(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-end">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-400 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/50 transition-colors"
              >
                <FileUp className="w-4 h-4 text-indigo-500" />
                Upload PDF / TXT / JSON
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Raw Paper Text
            </label>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste your college physics exam questions here..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="button"
            disabled={isParsing || !rawText.trim()}
            onClick={handleParseWithGroq}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors"
          >
            {isParsing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isParsing ? 'Parsing Questions with Groq AI...' : 'Parse Paper with Groq AI'}
          </button>
        </div>

        {/* Saved Papers List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Available Mock Papers ({papers.length})
              </h2>
            </div>

            <div className="space-y-3">
              {papers.map((paper) => (
                <div
                  key={paper.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <FileText className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {paper.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {paper.questions.length} Questions • {paper.totalMarks} Marks •{' '}
                          {paper.durationMinutes} min
                        </p>
                      </div>
                    </div>
                    {papers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeletePaper(paper.id)}
                        title="Remove paper"
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActivePaper(paper)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:opacity-90 transition-opacity"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Start Timed Mock Test
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
