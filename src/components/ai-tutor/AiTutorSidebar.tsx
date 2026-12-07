import React, { useState } from 'react';
import {
  Bot,
  ChevronRight,
  KeyRound,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ChatMessage, LectureChapter, LectureTopic } from '../../types';
import {
  callGroqChat,
  GROQ_MODELS,
  getStoredGroqKey,
  getStoredGroqModel,
  setStoredGroqKey,
  setStoredGroqModel,
} from '../../lib/groq';
import { MathText } from '../MathText';

interface AiTutorSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentChapter: LectureChapter;
  currentTopic: LectureTopic;
  onApiKeyChange: (hasKey: boolean) => void;
  notify: (type: 'success' | 'error' | 'info' | 'warning', title: string, message?: string) => void;
}

const QUICK_CHIPS = [
  'Explain from first principles',
  'Derive this formula',
  'Give me a practice numerical',
  'Check my step',
];

export const AiTutorSidebar: React.FC<AiTutorSidebarProps> = ({
  isOpen,
  onToggle,
  currentChapter,
  currentTopic,
  onApiKeyChange,
  notify,
}) => {
  const [apiKeyInput, setApiKeyInput] = useState(() => getStoredGroqKey());
  const [selectedModel, setSelectedModel] = useState(() => getStoredGroqModel());
  const [showKeyConfig, setShowKeyConfig] = useState(() => !getStoredGroqKey());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSaveKey = () => {
    setStoredGroqKey(apiKeyInput);
    onApiKeyChange(Boolean(apiKeyInput.trim()));
    setShowKeyConfig(false);
    notify(
      apiKeyInput.trim() ? 'success' : 'info',
      apiKeyInput.trim() ? 'Groq API Key Saved' : 'Groq API Key Cleared',
      apiKeyInput.trim()
        ? 'Your key is stored locally in your browser.'
        : 'Add a key anytime to use AI features.'
    );
  };

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    setStoredGroqModel(modelId);
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const systemPrompt = `You are a brilliant, concise Engineering Physics tutor.
The student is currently studying:
- Chapter: ${currentChapter.title}
- Topic: ${currentTopic.title}
- Summary: ${currentTopic.summary}
- Key Equations: ${currentTopic.keyEquations.map((e) => `${e.label}: ${e.latex}`).join('; ')}

Always reason from first principles, use clear LaTeX ($...$ for inline and $$...$$ for display equations), and keep explanations structured and exam-focused.`;

      const reply = await callGroqChat(
        [
          { role: 'system', content: systemPrompt },
          ...nextMessages.slice(-8).map((m) => ({
            role: m.role,
            content: m.content,
          })),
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
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reach Groq API.';
      notify('error', 'AI Tutor Error', msg);
      if (msg.toLowerCase().includes('key')) {
        setShowKeyConfig(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="hidden lg:flex flex-col items-center py-4 px-1.5 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1219]">
        <button
          type="button"
          onClick={onToggle}
          title="Open Groq AI Physics Tutor"
          className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors"
        >
          <Sparkles className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-full lg:w-[360px] xl:w-[390px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1219] flex flex-col h-[520px] lg:h-[calc(100vh-57px)]">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Groq AI Physics Tutor
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
              Context: {currentTopic.title}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowKeyConfig((v) => !v)}
            title="Configure Groq API Key & Model"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              title="Clear chat"
              className="p-1.5 rounded-md text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onToggle}
            title="Collapse Tutor"
            className="hidden lg:inline-flex p-1.5 rounded-md text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* API Key & Model Config Drawer */}
      {showKeyConfig && (
        <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Groq API Key (saved in localStorage)
            </label>
            <div className="flex gap-1.5">
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="gsk_..."
                className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="button"
                onClick={handleSaveKey}
                className="px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
              >
                Save
              </button>
            </div>
          </div>
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {GROQ_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8 px-3 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Ask anything about {currentTopic.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Use the quick chips below to derive equations, test your intuition, or check your numerical steps.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-sm ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60'
                }`}
              >
                {msg.role === 'user' ? (
                  <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                ) : (
                  <MathText text={msg.content} className="text-sm" />
                )}
              </div>
              <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
            </div>
          ))
        )}

        {isLoading && (
          <div className="space-y-2 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse">
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6" />
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
          </div>
        )}
      </div>

      {/* Quick Action Chips & Input */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isLoading}
              onClick={() => sendPrompt(chip)}
              className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors disabled:opacity-50"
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
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a physics question..."
            className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
};
