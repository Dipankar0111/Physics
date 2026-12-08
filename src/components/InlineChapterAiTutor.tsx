import React, { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ChapterEntry, EquationEntry, TopicEntry } from '../data/physicsTypes';
import {
  callGroqChat,
  fetchAvailableGroqModels,
  GROQ_MODELS,
  getStoredGroqKey,
  getStoredGroqModel,
  setStoredGroqKey,
  setStoredGroqModel,
} from '../lib/groq';
import { EditorialProse } from './EquationRenderer';

interface InlineChapterAiTutorProps {
  currentChapter: ChapterEntry;
  currentTopic: TopicEntry;
  linkedEquations: EquationEntry[];
}

interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const TLDR_CHIPS = [
  'TL;DR summary in 5 bullets',
  'Explain this chapter simply',
  'Walk through the worked example',
  'What are the 3 key formulas?',
];

export const InlineChapterAiTutor: React.FC<InlineChapterAiTutorProps> = ({
  currentChapter,
  currentTopic,
  linkedEquations,
}) => {
  // Collapsed by default so it doesn't clutter the lesson
  const [isExpanded, setIsExpanded] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getStoredGroqKey());
  const [hasKey, setHasKey] = useState(() => Boolean(getStoredGroqKey()));
  const [showKey, setShowKey] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedModel, setSelectedModel] = useState(() => getStoredGroqModel());
  const [models, setModels] = useState<{ id: string; label: string }[]>(GROQ_MODELS);
  const [messagesByTopic, setMessagesByTopic] = useState<Record<string, TutorMessage[]>>({});
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messages = messagesByTopic[currentTopic.id] || [];

  // Sync key & model from localStorage whenever expanded or topic changes
  useEffect(() => {
    const key = getStoredGroqKey();
    setApiKeyInput(key);
    setHasKey(Boolean(key));
    setSelectedModel(getStoredGroqModel());
    setErrorMsg('');

    if (isExpanded && key) {
      fetchAvailableGroqModels(key).then((list) => {
        setModels(list);
        const currentModel = getStoredGroqModel();
        if (list.length > 0 && !list.some((m) => m.id === currentModel)) {
          setSelectedModel(list[0].id);
          setStoredGroqModel(list[0].id);
        }
      });
    }
  }, [isExpanded, currentTopic.id]);

  const handleSaveKey = async () => {
    setStoredGroqKey(apiKeyInput);
    const valid = Boolean(apiKeyInput.trim());
    setHasKey(valid);
    setErrorMsg('');
    if (valid) {
      const list = await fetchAvailableGroqModels(apiKeyInput.trim());
      setModels(list);
      if (list.length > 0 && !list.some((m) => m.id === selectedModel)) {
        setSelectedModel(list[0].id);
        setStoredGroqModel(list[0].id);
      }
      setShowSettings(false);
    }
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    setStoredGroqModel(model);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;
    setErrorMsg('');

    const key = getStoredGroqKey();
    if (!key) {
      setShowSettings(true);
      setErrorMsg('Please enter and save your Groq API key (gsk_...) above first.');
      return;
    }

    const userMsg: TutorMessage = {
      id: `iu-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMsgs = [...messages, userMsg];
    setMessagesByTopic((prev) => ({ ...prev, [currentTopic.id]: nextMsgs }));
    setInput('');
    setIsLoading(true);

    try {
      const eqSummary = linkedEquations
        .map((e) => `${e.name}: ${e.latex} (${e.units})`)
        .join(' | ');

      const ex = currentTopic.workedExamples[0];
      const exSummary = ex
        ? `${ex.title}: ${ex.question} | Steps: ${ex.steps.join(' -> ')} | Answer: ${ex.finalAnswer}`
        : 'None';

      const systemPrompt = `You are a concise, clear Applied Physics tutor helping a student quickly digest a chapter.
Active Chapter Context:
- Unit ${currentChapter.number}: ${currentChapter.title}
- Sub-Topic (${currentTopic.level}): ${currentTopic.title}
- Core Intuition: ${currentTopic.coreIntuition}
- Real-World Example: ${currentTopic.realWorldExample}
- Governing Equations: ${eqSummary || 'Standard mechanics equations'}
- Worked Example: ${exSummary}

Keep answers crisp, scannable, and well-structured using bullet points and KaTeX math ($...$ inline, $$...$$ display).`;

      const reply = await callGroqChat(
        [
          { role: 'system', content: systemPrompt },
          ...nextMsgs.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        ],
        { model: selectedModel }
      );

      setMessagesByTopic((prev) => ({
        ...prev,
        [currentTopic.id]: [
          ...(prev[currentTopic.id] || []),
          {
            id: `ia-${Date.now()}`,
            role: 'assistant',
            content: reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      }));
      setSelectedModel(getStoredGroqModel());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Groq API.';
      setErrorMsg(msg);
      if (msg.toLowerCase().includes('key')) setShowSettings(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Collapsed compact bar
  if (!isExpanded) {
    return (
      <div className="rounded-xl border border-[#D8D3C8] bg-[#F8F6F0] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#141414] text-[#F6F2E9] flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif-display text-base font-semibold text-[#141414]">
                Ask AI Tutor on This Chapter
              </span>
              <span
                title={hasKey ? 'Groq API Key Ready' : 'Key Required'}
                className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-600' : 'bg-[#B8332A]'}`}
              />
            </div>
            <p className="font-mono-tech text-[10px] text-[#57524A]">
              Get a 5-bullet TL;DR, simple breakdown, or worked-example walkthrough
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono-tech bg-[#141414] text-[#F6F2E9] hover:bg-[#B8332A] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Ask AI Tutor
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#D8D3C8] bg-[#F8F6F0] overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-[#D8D3C8] bg-[#EFECE4]/85 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-[#141414] text-[#F6F2E9] flex items-center justify-center">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-serif-display text-base font-bold text-[#141414]">
              Groq Physics Tutor — Unit {currentChapter.number}
            </span>
            <span
              title={hasKey ? 'Groq API Key Ready' : 'Key Required'}
              className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-600' : 'bg-[#B8332A]'}`}
            />
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowSettings((s) => !s)}
            title="Groq API Key & Model Settings"
            className="p-1.5 rounded-lg text-[#57524A] hover:text-[#141414] hover:bg-[#D8D3C8]/40"
          >
            <KeyRound className="w-3.5 h-3.5" />
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() =>
                setMessagesByTopic((prev) => ({ ...prev, [currentTopic.id]: [] }))
              }
              title="Clear chapter chat"
              className="p-1.5 rounded-lg text-[#57524A] hover:text-[#B8332A] hover:bg-[#D8D3C8]/40"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            title="Collapse AI Tutor"
            className="p-1.5 rounded-lg text-[#57524A] hover:text-[#141414] hover:bg-[#D8D3C8]/40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Optional Key & Model Settings */}
      {(showSettings || !hasKey) && (
        <div className="p-3.5 border-b border-[#D8D3C8] bg-[#EFECE4]/60 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57524A] mb-1">
              Groq API Key (shared via localStorage)
            </label>
            <div className="flex gap-1.5">
              <div className="relative flex-1">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  placeholder="gsk_..."
                  className="w-full pl-2.5 pr-8 py-1.5 rounded-lg border border-[#D8D3C8] bg-[#FBF9F4] font-mono-tech text-xs focus:outline-none focus:border-[#141414]"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1.5 text-[#57524A]"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <button
                type="button"
                onClick={handleSaveKey}
                className="px-3 py-1.5 rounded-lg bg-[#141414] text-[#F6F2E9] font-mono-tech text-[11px] hover:bg-[#B8332A]"
              >
                Save
              </button>
            </div>
          </div>

          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57524A] mb-1">
              Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8D3C8] bg-[#FBF9F4] font-mono-tech text-xs focus:outline-none focus:border-[#141414]"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Quick Chips */}
      <div className="px-4 py-2.5 border-b border-[#D8D3C8]/70 bg-[#EFECE4]/40 flex flex-wrap gap-1.5">
        {TLDR_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={isLoading}
            onClick={() => sendPrompt(chip)}
            className="text-[11px] font-mono-tech px-2.5 py-1 rounded-full border border-[#D8D3C8] bg-[#FBF9F4] text-[#141414] hover:border-[#141414] hover:bg-[#141414] hover:text-[#F6F2E9] transition-colors disabled:opacity-50"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      {(messages.length > 0 || isLoading || errorMsg) && (
        <div className="max-h-72 overflow-y-auto p-4 space-y-3">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#141414] text-[#F6F2E9]'
                    : 'bg-[#FBF9F4] border border-[#D8D3C8] text-[#141414]'
                }`}
              >
                {m.role === 'user' ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <div className="space-y-2">
                    <div className="whitespace-pre-wrap">
                      <EditorialProse text={m.content} />
                    </div>
                    <div className="flex justify-end pt-1 border-t border-[#D8D3C8]/60">
                      <button
                        type="button"
                        onClick={() => handleCopy(m.id, m.content)}
                        className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#57524A] hover:text-[#141414]"
                      >
                        {copiedId === m.id ? (
                          <Check className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        {copiedId === m.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="p-3 rounded-xl border border-[#D8D3C8] bg-[#EFECE4]/60 space-y-2 animate-pulse">
              <div className="h-2.5 bg-[#D8D3C8] rounded w-3/4" />
              <div className="h-2.5 bg-[#D8D3C8] rounded w-5/6" />
              <div className="h-2.5 bg-[#D8D3C8] rounded w-1/2" />
            </div>
          )}

          {errorMsg && (
            <div className="p-2.5 rounded-lg border border-[#B8332A]/30 bg-[#B8332A]/10 text-[11px] text-[#B8332A]">
              {errorMsg}
            </div>
          )}
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t border-[#D8D3C8]/80 bg-[#EFECE4]/50 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask a quick question on ${currentTopic.title}...`}
          className="flex-1 px-3 py-2 rounded-lg border border-[#D8D3C8] bg-[#FBF9F4] text-xs focus:outline-none focus:border-[#141414]"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="p-2 rounded-lg bg-[#141414] text-[#F6F2E9] hover:bg-[#B8332A] disabled:opacity-40 transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
