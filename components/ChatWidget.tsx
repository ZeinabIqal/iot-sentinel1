import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Bot } from 'lucide-react';
import { IoTLog } from '../types';
import { queryAI } from '../utils/aiLogic';
import { Typewriter } from './Typewriter';

interface ChatWidgetProps {
  data: IoTLog[];
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'ai', text: 'Security Agent online. Awaiting queries.', timestamp: new Date() }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: Message = { sender: 'user', text: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI thinking delay
    setTimeout(() => {
      const response = queryAI(userMsg.text, data);
      const aiMsg: Message = { sender: 'ai', text: response, timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1000);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-cyan-600 hover:bg-cyan-500 text-black p-4 rounded-full shadow-[0_0_20px_theme('colors.cyan.500')] transition-all hover:scale-110 z-40 group"
      >
        <Bot className="w-8 h-8" />
        <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full animate-bounce"></span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[500px] bg-black/90 backdrop-blur-md border border-cyan-700 rounded-lg shadow-2xl z-40 flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
      {/* Header */}
      <div className="bg-cyan-950/50 p-3 border-b border-cyan-800 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-cyan-400" />
          <span className="font-cyber text-sm text-cyan-100">AGENTIC.AI</span>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-cyan-600 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[85%] p-3 rounded text-xs font-mono
              ${msg.sender === 'user' 
                ? 'bg-cyan-900/30 text-cyan-100 border border-cyan-800' 
                : 'bg-slate-900/80 text-gray-300 border border-slate-700'
              }
            `}>
              {msg.sender === 'ai' ? <Typewriter text={msg.text} speed={10} /> : msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-900/80 text-cyan-500 text-xs font-mono p-2 rounded animate-pulse">
              ANALYZING...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-cyan-800 bg-black">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about threats..." 
            className="flex-1 bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
          />
          <button 
            type="submit"
            className="bg-cyan-900/50 border border-cyan-700 text-cyan-400 p-2 rounded hover:bg-cyan-800 hover:text-white transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};