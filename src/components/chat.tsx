import React, { useState, useEffect, useRef } from 'react';
import { UserSetup, SymptomLogEntry, ChatMessage } from '../types';
import { Send, RefreshCw, AlertCircle, Sparkles, Check, Flame } from 'lucide-react';

interface ChatProps {
  setup: UserSetup;
  entries: SymptomLogEntry[];
}

export default function Chat({ setup, entries }: ChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Load chat history or gentle welcoming message from local storage
  useEffect(() => {
    const cached = localStorage.getItem('baymini_chat_history');
    if (cached) {
      try {
        setMessages(JSON.parse(cached));
      } catch (e) {
        setWelcomeMessage();
      }
    } else {
      setWelcomeMessage();
    }
  }, []);

  const setWelcomeMessage = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: `Hello, I am **Baymini**, your personal chronic health companion.

How are you managing physically and mentally today, ${setup.name}? I have reviewed your setup questions and baselines. I am here to list comfort suggestions, model somatic breathing, or help you analyze your symptom entries.`,
        timestamp: new Date().toISOString()
      }
    ]);
  };

  // Cache chat messages
  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('baymini_chat_history', JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    setServiceError('');
    const userText = inputText.trim();
    setInputText('');

    const userMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      role: 'user',
      content: userText,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const apiMessages = updatedMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          userLogs: entries,
          userName: setup.name
        })
      });

      if (!res.ok) {
        throw new Error('Could not retrieve a response from Baymini companion.');
      }

      const data = await res.json();
      
      const responseMessage: ChatMessage = {
        id: Math.random().toString(36).substr(2, 9),
        role: 'assistant',
        content: data.text || "I apologize, my comfort processes are encountering local connection trouble.",
        timestamp: new Date().toISOString()
      };

      setMessages((prev) => [...prev, responseMessage]);
    } catch (err: any) {
      setServiceError(err.message || 'Error communicating with Baymini companion.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    if (confirm("Clear local conversation history? Your recorded symptom check-ins will remain safe.")) {
      localStorage.removeItem('baymini_chat_history');
      setWelcomeMessage();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      
      {/* Small Header Section */}
      <div className="flex justify-between items-center text-charcoal-deep">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-muted font-mono">Sensory Companion</h2>
          <p className="text-2xs text-slate-muted">Ask for trends analysis, pacing ideas, or log comments helper.</p>
        </div>
        <button
          id="chat_clear_history_btn"
          onClick={handleClearChat}
          className="text-2xs font-bold text-slate-muted hover:text-charcoal-deep px-3 py-1 bg-white border border-cotton-rose/30 rounded-xl"
        >
          Reset Session
        </button>
      </div>

      {/* Limited-Height Chat Console */}
      <div className="h-[460px] flex flex-col bg-white border border-cotton-rose/25 rounded-3xl overflow-hidden animate-fadeIn shadow-xs">
        
        {/* Banner */}
        <div className="bg-white/40 p-3.5 px-5 flex items-center justify-between border-b border-cotton-rose/15 select-none">
          <div className="flex items-center space-x-3">
            <span className="w-2 h-2 rounded-full bg-[#E5B5BC] animate-pulse shrink-0" />
            <span className="text-xs font-bold text-charcoal-deep font-sans">Talk with Baymini</span>
          </div>
          <span className="text-[10px] text-slate-muted font-mono">Offline-Safe Privacy Shield</span>
        </div>

        {/* Warning banner */}
        <div className="bg-[#FAF4F5] px-4 py-2 border-b border-cotton-rose/10 flex items-center space-x-2 text-[10px] text-slate-muted">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>I can formulate suggestions, but I am not an emergency clinical doctor. Do not replace medical guides.</span>
        </div>

        {/* Messages feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-white/10">
          {messages.map((m) => {
            const isAssistant = m.role === 'assistant';
            return (
              <div
                key={m.id}
                className={`flex ${isAssistant ? 'justify-start' : 'justify-end'} animate-fadeIn`}
              >
                <div className={`max-w-[85%] sm:max-w-[80%] p-3.5 rounded-2xl ${
                  isAssistant
                    ? 'bg-[#FAF4F5] text-charcoal-deep rounded-tl-none border border-cotton-rose/10'
                    : 'bg-cotton-rose text-charcoal-deep border border-cotton-rose rounded-tr-none font-medium'
                }`}>
                  <div className="flex items-center justify-between text-[9px] font-mono mb-1 text-slate-muted">
                    <span>{isAssistant ? 'Baymini Companion' : 'You'}</span>
                    <span>
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="text-xs leading-relaxed whitespace-pre-wrap select-text">
                    {/* Render simple double-star bold elements safely */}
                    {m.content.split('\n').map((line, lIdx) => {
                      const boldRegex = /\*\*(.*?)\*\*/g;
                      const parts = [];
                      let lastIndex = 0;
                      let match;
                      
                      while ((match = boldRegex.exec(line)) !== null) {
                        if (match.index > lastIndex) {
                          parts.push(line.substring(lastIndex, match.index));
                        }
                        parts.push(<strong key={match.index} className="font-bold">{match[1]}</strong>);
                        lastIndex = boldRegex.lastIndex;
                      }
                      if (lastIndex < line.length) {
                        parts.push(line.substring(lastIndex));
                      }
                      
                      return (
                        <p key={lIdx} className="mb-1 last:mb-0">
                          {parts.length > 0 ? parts : line}
                        </p>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-cotton-rose/10 p-3 rounded-2xl rounded-tl-none flex items-center space-x-2 text-slate-muted">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span className="text-[11px] font-mono">Baymini is listening...</span>
              </div>
            </div>
          )}

          {serviceError && (
            <div className="p-3 bg-white border border-rose-300 text-rose-800 text-xs rounded-xl flex items-center space-x-1.5">
              <AlertCircle className="w-4 h-4" />
              <p>{serviceError}</p>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick prompt links */}
        <div className="px-4 py-2 border-t border-cotton-rose/15 bg-white/50 flex flex-wrap gap-2 items-center">
          <span className="text-[10px] text-slate-muted font-mono">Suggestion Prompts:</span>
          <button
            onClick={() => setInputText("What pattern can we analyze in my symptom trends?")}
            className="text-[10px] bg-white border border-cotton-rose/30 text-charcoal-deep px-2.5 py-1 rounded-xl transition-all font-semibold"
          >
            Review Trends
          </button>
          <button
            onClick={() => setInputText("Guide me through a calming vagus nerve breathing practice")}
            className="text-[10px] bg-white border border-cotton-rose/30 text-charcoal-deep px-2.5 py-1 rounded-xl transition-all font-semibold"
          >
            Somatic Pacing Guide
          </button>
        </div>

        {/* Input bar */}
        <form onSubmit={handleSendMessage} className="p-3.5 bg-white border-t border-cotton-rose/15 flex space-x-2.5 items-center">
          <input
            id="chat_input_text_field"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your sensory check or ask details..."
            className="flex-1 px-4 py-2.5 bg-white border border-cotton-rose/30 rounded-2xl focus:outline-none focus:border-cotton-rose text-xs text-charcoal-deep"
            disabled={loading}
          />
          <button
            id="chat_send_message_action"
            type="submit"
            className="px-4 py-2.5 bg-charcoal-deep text-white rounded-2xl text-xs font-bold disabled:opacity-40"
            disabled={!inputText.trim() || loading}
          >
            Send
          </button>
        </form>

      </div>
    </div>
  );
}
