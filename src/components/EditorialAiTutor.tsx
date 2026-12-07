import React, { useEffect, useState } from 'react';
import {
  Bot,
  Check,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Send,
  Sparkles,
  Trash2,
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

interface EditorialAiTutorProps {
  isOpen: boolean;
  onToggle: () => void;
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

const STUDY_CHIPS = [
  'Explain simply from basics',
  'Give another real-world example',
  'Derive this equation step-by-step',
  'Quiz me on this unit',
];

export const EditorialAiTutor: React.FC<EditorialAiTutorProps> = ({
  isOpen,
  onToggle,
  currentChapter,
  currentTopic,
  linkedEquations,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(() => getStoredGroqKey());
  const [hasKey, setHasKey] = useState(() => Boolean(getStoredGroqKey()));
  const [showKey, setShowKey] = useState(false);
  const [showSettings, setShowSettings] = useState(() => !getStoredGroqKey());
  const [selectedModel, setSelectedModel] = useState(() => getStoredGroqModel());
  const [models, setModels] = useState<{ id: string; label: string }[]>(GROQ_MODELS);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const key = getStoredGroqKey();
    if (!key) return;
    fetchAvailableGroqModels(key).then((list) => {
      setModels(list);
      if (list.length > 0 && !list.some((m) => m.id === selectedModel)) {
        setSelectedModel(list[0].id);
        setStoredGroqModel(list[0].id);
      }
    });
  }, [hasKey]);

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

    if (!getStoredGroqKey()) {
      setShowSettings(true);
      setErrorMsg('Please enter and save your Groq API key (gsk_...) above first.');
      return;
    }

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMsgs = [...messages, userMsg];
    setMessages(nextMsgs);
    setInput('');
    setIsLoading(true);

    try {
      const eqSummary = linkedEquations
        .map((e) => `${e.name}: ${e.latex}`)
        .join(' | ');

      const systemPrompt = `You are a warm, rigorous Applied Physics professor tutoring a first-year engineering student.
The student is currently reading:
- Unit ${currentChapter.number}: ${currentChapter.title}
- Sub-Topic (${currentTopic.level}): ${currentTopic.title}
- Core Intuition: ${currentTopic.coreIntuition}
- Governing Equations: ${eqSummary || 'Standard mechanics equations'}

Teach from first-principles physical intuition first, then show clean step-by-step math using $...$ for inline KaTeX and $$...$$ for display equations.`;

      const reply = await callGroqChat(
        [
          { role: 'system', content: systemPrompt },
          ...nextMsgs.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        ],
        { model: selectedModel }
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      // Sync selectedModel in case auto-fallback switched it
      setSelectedModel(getStoredGroqModel());
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Groq API.';
      setErrorMsg(msg);
      if (msg.toLowerCase().includes('key')) setShowSettings(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="hidden xl:flex flex-col items-center py-4 px-1.5 border-l border-[#D8D3C8] bg-[#F8F6F0] rounded-r-2xl">
        <button
          type="button"
          onClick={onToggle}
          title="Expand Groq AI Physics Tutor"
          className="p-2 rounded-full border border-[#D8D3C8] bg-[#EFECE4] hover:bg-[#141414] hover:text-[#F6F2E9] text-[#141414] transition-colors"
        >
          <Sparkles className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-full xl:w-[350px] shrink-0 rounded-2xl border border-[#D8D3C8] bg-[#F8F6F0] flex flex-col h-[560px] xl:h-[calc(100vh-110px)] xl:sticky xl:top-20 overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#D8D3C8] bg-[#EFECE4]/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#141414] text-[#F6F2E9] flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-serif-display text-base font-bold text-[#141414] leading-none">
                Groq Physics Tutor
              </h3>
              <span
                title={hasKey ? 'Groq API Key Saved' : 'Key Required'}
                className={`w-2 h-2 rounded-full ${hasKey ? 'bg-emerald-600' : 'bg-[#B8332A]'}`}
              />
            </div>
            <p className="font-mono-tech text-[10px] text-[#57524A] truncate mt-0.5">
              Unit {currentChapter.number} • {currentTopic.level}
            </p>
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
              onClick={() => setMessages([])}
              title="Clear chat"
              className="p-1.5 rounded-lg text-[#57524A] hover:text-[#B8332A] hover:bg-[#D8D3C8]/40"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggle}
            title="Collapse AI Tutor"
            className="p-1.5 rounded-lg text-[#57524A] hover:text-[#141414] hover:bg-[#D8D3C8]/40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* API Key & Model Settings */}
      {showSettings && (
        <div className="p-3.5 border-b border-[#D8D3C8] bg-[#EFECE4]/60 space-y-2.5 text-xs">
          <div>
            <label className="block font-mono-tech text-[10px] uppercase tracking-[0.12em] text-[#57524A] mb-1">
              Groq API Key (localStorage)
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
                className="px-3 py-1.5 rounded-lg bg-[#141414] text-[#F6F2E9] font-mono-tech text-[11px] hover:bg-[#B8332A] transition-colors"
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

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {messages.length === 0 ? (
          <div className="py-6 px-3 text-center space-y-2.5">
            <div className="w-9 h-9 rounded-full border border-[#D8D3C8] bg-[#EFECE4] text-[#B8332A] flex items-center justify-center mx-auto">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="font-serif-display text-lg font-semibold text-[#141414]">
              Studying: {currentTopic.title}
            </p>
            <p className="text-xs text-[#57524A] leading-relaxed">
              {hasKey
                ? 'Click any study prompt below or ask a question—I already know the unit, intuition, and equations on screen.'
                : 'Add your Groq API key (gsk_...) above to unlock instant first-principles explanations and step-by-step derivations.'}
            </p>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`relative max-w-[94%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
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
              <span className="font-mono-tech text-[9px] text-[#57524A] mt-1 px-1">
                {m.timestamp}
              </span>
            </div>
          ))
        )}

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

      {/* Study Chips & Input */}
      <div className="p-3 border-t border-[#D8D3C8] bg-[#EFECE4]/70 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {STUDY_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isLoading}
              onClick={() => sendPrompt(chip)}
              className="text-[10px] font-mono-tech px-2.5 py-1 rounded-full border border-[#D8D3C8] bg-[#FBF9F4] text-[#141414] hover:border-[#141414] hover:bg-[#141414] hover:text-[#F6F2E9] transition-colors disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
          className="flex items-center gap-1.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this unit..."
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
    </aside>
  );
};
