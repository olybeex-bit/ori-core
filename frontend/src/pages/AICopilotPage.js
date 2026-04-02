import React, { useState, useRef, useEffect } from 'react';
import api from '../lib/api';
import { Bot, Send, Sparkles, Loader2, Plus, Clock, Trash2, ArrowRight } from 'lucide-react';

const COPILOT_BG = "https://images.unsplash.com/photo-1743167150074-4fe3fd1cd2b6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2MzR8MHwxfHNlYXJjaHwzfHxhYnN0cmFjdCUyMGRhcmslMjBibHVlJTIwZ2VvbWV0cmljfGVufDB8fHx8MTc3NTEyMzExMHww&ixlib=rb-4.1.0&q=85";

const quickPrompts = [
  "Summarize this week's project progress",
  "What are the top risks across all projects?",
  "Generate a productivity report for my team",
  "Suggest workflow automations I should set up",
  "What tasks should I prioritize today?",
  "Summarize unread messages and mentions",
];

export default function AICopilotPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    
    const userMsg = { role: 'user', content: text.trim(), timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: text.trim(),
        session_id: sessionId,
      });
      
      if (!sessionId) setSessionId(data.session_id);
      
      const aiMsg = { role: 'assistant', content: data.response, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = { role: 'assistant', content: 'I apologize, but I encountered an issue processing your request. Please try again.', timestamp: new Date().toISOString(), isError: true };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const startNewSession = () => {
    setMessages([]);
    setSessionId(null);
    setInput('');
  };

  const renderMarkdown = (text) => {
    // Simple markdown rendering
    let html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/^### (.*$)/gm, '<h3 class="text-base font-heading font-medium text-white mt-3 mb-1.5">$1</h3>')
      .replace(/^## (.*$)/gm, '<h2 class="text-lg font-heading font-medium text-white mt-4 mb-2">$1</h2>')
      .replace(/^# (.*$)/gm, '<h1 class="text-xl font-heading font-medium text-white mt-4 mb-2">$1</h1>')
      .replace(/^- (.*$)/gm, '<li class="ml-4 list-disc text-slate-300 text-sm leading-relaxed">$1</li>')
      .replace(/^(\d+)\. (.*$)/gm, '<li class="ml-4 list-decimal text-slate-300 text-sm leading-relaxed">$2</li>')
      .replace(/\n\n/g, '</p><p class="text-sm text-slate-300 leading-relaxed mb-2">')
      .replace(/\n/g, '<br/>');
    
    return `<p class="text-sm text-slate-300 leading-relaxed mb-2">${html}</p>`;
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col" data-testid="ai-copilot-page">
      {/* Header */}
      <div className="relative overflow-hidden rounded-xl mb-4 border border-white/[0.06]">
        <img src={COPILOT_BG} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-ori-bg via-ori-bg/90 to-ori-bg/70" />
        <div className="relative z-10 p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-ori-cyan/10 border border-ori-cyan/20 flex items-center justify-center animate-pulse-glow">
              <Bot className="w-6 h-6 text-ori-cyan" />
            </div>
            <div>
              <h1 className="font-heading text-xl sm:text-2xl tracking-tight font-medium text-white">AI Copilot</h1>
              <p className="text-sm text-slate-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                Powered by GPT-5.2 &middot; Ready to assist
              </p>
            </div>
          </div>
          <button
            onClick={startNewSession}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-sm text-slate-300 hover:text-white hover:bg-white/10 transition-all"
            data-testid="new-session-btn"
          >
            <Plus className="w-3.5 h-3.5" /> New chat
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4" data-testid="chat-messages">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-ori-cyan/5 border border-ori-cyan/10 flex items-center justify-center mb-6">
              <Sparkles className="w-8 h-8 text-ori-cyan/50" />
            </div>
            <h2 className="font-heading text-lg font-medium text-white mb-2">What can I help with?</h2>
            <p className="text-sm text-slate-500 mb-8 max-w-md">
              I can summarize projects, analyze team performance, surface risks, generate reports, and recommend next steps.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(prompt)}
                  className="text-left px-3 py-2.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-sm text-slate-400 hover:text-white hover:bg-white/[0.06] hover:border-white/[0.1] transition-all group"
                  data-testid={`quick-prompt-${i}`}
                >
                  <span className="line-clamp-2">{prompt}</span>
                  <ArrowRight className="w-3 h-3 text-ori-cyan opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
              <div className={`max-w-[85%] sm:max-w-[75%] ${
                msg.role === 'user' 
                  ? 'bg-ori-cyan/10 border border-ori-cyan/20 rounded-xl rounded-br-sm' 
                  : msg.isError 
                    ? 'bg-red-500/5 border border-red-500/10 rounded-xl rounded-bl-sm'
                    : 'bg-white/[0.03] border border-white/[0.06] rounded-xl rounded-bl-sm'
              } px-4 py-3`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 mb-2">
                    <Bot className="w-3.5 h-3.5 text-ori-cyan" />
                    <span className="text-[11px] text-slate-500 font-medium">ORI Copilot</span>
                  </div>
                )}
                {msg.role === 'user' ? (
                  <p className="text-sm text-white">{msg.content}</p>
                ) : (
                  <div className="ai-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }} />
                )}
              </div>
            </div>
          ))
        )}
        
        {loading && (
          <div className="flex justify-start animate-fade-in">
            <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center gap-2">
                <Bot className="w-3.5 h-3.5 text-ori-cyan" />
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-ori-cyan/60 animate-bounce" style={{animationDelay: '0s'}} />
                  <span className="w-1.5 h-1.5 rounded-full bg-ori-cyan/60 animate-bounce" style={{animationDelay: '0.15s'}} />
                  <span className="w-1.5 h-1.5 rounded-full bg-ori-cyan/60 animate-bounce" style={{animationDelay: '0.3s'}} />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-white/[0.06] pt-4">
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
              placeholder="Ask ORI anything about your workspace..."
              rows={1}
              className="w-full bg-ori-card border border-white/[0.08] rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder:text-slate-600 focus:border-ori-cyan/30 focus:ring-0 outline-none resize-none transition-all"
              style={{ minHeight: '48px', maxHeight: '120px' }}
              data-testid="chat-input"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-xl bg-ori-cyan text-black flex items-center justify-center hover:bg-ori-cyan-hover transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(0,229,255,0.3)] shrink-0"
            data-testid="chat-send-btn"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <p className="text-[11px] text-slate-600 text-center mt-2">ORI AI may produce inaccurate information. Always verify important decisions.</p>
      </div>
    </div>
  );
}
