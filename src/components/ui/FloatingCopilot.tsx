'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, RefreshCw, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import type { Language } from '@/lib/i18n/translations';
import type { VentureChatContext } from '@/lib/agent/types';

interface FloatingCopilotProps {
  ventureContext?: VentureChatContext;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

function getGreeting(lang: Language): string {
  if (lang === 'hi') {
    return 'नमस्ते! मैं आपका उद्यम सहायक हूँ। अपना सवाल नीचे लिखें।';
  }
  if (lang === 'ta') {
    return 'வணக்கம்! உங்கள் தொழில் அல்லது வங்கி கடன் கேள்வியை கீழே தட்டச்சு செய்யவும்.';
  }
  return 'Hello! Type any question about your business plan, loan rules, licenses, or schemes below.';
}

export function FloatingCopilot({ ventureContext }: FloatingCopilotProps) {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorState, setErrorState] = useState<{ message: string; retryText: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, errorState, isOpen]);

  const sendMessage = async (textToSend?: string, existingHistory?: ChatMessage[]) => {
    const text = (textToSend ?? input).trim();
    if (!text || isLoading) return;

    const baseHistory = existingHistory ?? messages;
    const nextHistory: ChatMessage[] = [...baseHistory, { role: 'user', content: text }];
    setMessages(nextHistory);
    setInput('');
    setErrorState(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory,
          context: ventureContext,
          language,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };

      if (!res.ok || !data.text) {
        setErrorState({
          message:
            data.error ||
            'Unable to answer right now. Please try again in a moment.',
          retryText: text,
        });
        setMessages(baseHistory);
        return;
      }

      setMessages([...nextHistory, { role: 'assistant', content: data.text }]);
    } catch {
      setErrorState({
        message:
          language === 'hi'
            ? 'नेटवर्क समस्या। कृपया पुनः प्रयास करें।'
            : language === 'ta'
            ? 'இணைய இணைப்பு சிக்கல். மீண்டும் முயற்சிக்கவும்.'
            : 'Network error while reaching the assistant. Please try again.',
        retryText: text,
      });
      setMessages(baseHistory);
    } finally {
      setIsLoading(false);
    }
  };

  const displayMessages: ChatMessage[] =
    messages.length > 0 ? messages : [{ role: 'assistant', content: getGreeting(language) }];

  return (
    <div className="print:hidden fixed bottom-4 right-4 z-50 flex flex-col items-end max-w-[calc(100vw-2rem)]">
      {isOpen && (
        <div className="w-[calc(100vw-2rem)] sm:w-96 max-h-[500px] bg-white rounded-2xl border border-amber-300/80 shadow-2xl flex flex-col overflow-hidden mb-3 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="p-4 bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white flex items-center justify-between gap-2">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-amber-500/40 border border-amber-300/30 flex items-center justify-center shrink-0">
                <Sparkles className="h-4 w-4 text-amber-200" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-sm leading-tight truncate">{t.copilotTitle}</h3>
                {ventureContext?.ventureName && (
                  <p className="text-[11px] text-amber-100 truncate">
                    {ventureContext.ventureName}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setErrorState(null);
                  }}
                  className="h-7 px-2 rounded-full bg-black/15 hover:bg-black/25 text-white text-[10px] font-semibold transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-7 w-7 rounded-full bg-black/20 hover:bg-black/30 flex items-center justify-center text-white transition-colors cursor-pointer"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex-1 p-3.5 overflow-y-auto space-y-2.5 text-xs bg-slate-50/50 min-h-[240px] max-h-[320px]"
          >
            {displayMessages.map((msg, idx) => (
              <div
                key={`copilot-msg-${idx}`}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-xl leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === 'user'
                      ? 'bg-amber-600 text-white rounded-br-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-2xs'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 text-xs flex items-center space-x-2">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-600 shrink-0" />
                  <span>{t.copilotThinking}</span>
                </div>
              </div>
            )}

            {errorState && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
                  <span className="break-words">{errorState.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => sendMessage(errorState.retryText, messages)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-red-900 hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t.copilotRetry}
                </button>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.copilotPlaceholder}
              className="flex-1 min-w-0 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
            />
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || !input.trim()}
              className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-lg text-xs font-semibold shrink-0"
              aria-label="Send message"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center space-x-2 px-4 py-3 rounded-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-semibold text-xs shadow-xl hover:shadow-2xl transition-all cursor-pointer ring-4 ring-amber-100 max-w-full"
      >
        <MessageSquare className="h-4 w-4 shrink-0" />
        <span className="font-bold tracking-tight truncate">{t.copilotFloatingBadge}</span>
      </button>
    </div>
  );
}
