import React, { useState, useEffect, useRef } from 'react';
import { Wrench, Check, Send, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Message {
  id: string | number;
  role: 'fm' | 'engineer' | 'user';
  text: string;
}

const INTRO_MESSAGES: Message[] = [
  { id: 'intro-1', role: 'fm', text: "Marcus, Level 12 East Wing is running warm. Assigning job WO-4821 to you now." },
  { id: 'intro-2', role: 'engineer', text: "Got it on mobile. Checking the air unit and cooling meter from the plant room." },
  { id: 'intro-3', role: 'fm', text: "Thanks — let us know if that brings the room temperature down from 24.4°C." },
  { id: 'intro-4', role: 'engineer', text: "Air vent adjusted and airflow is back to normal. Room is already cooling down." },
];

export default function ChatPreview() {
  const [messagesList, setMessagesList] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isInteractive, setIsInteractive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messagesList, isTyping]);

  useEffect(() => {
    if (isInteractive) return;

    const abortController = { aborted: false };

    const playIntro = async () => {
      setMessagesList([]);
      setIsTyping(false);

      const delays = [800, 2500, 4800, 6800];

      for (let i = 0; i < INTRO_MESSAGES.length; i++) {
        if (abortController.aborted || isInteractive) return;

        const prevTime = i === 0 ? 0 : delays[i - 1];
        const nextTime = delays[i];

        await new Promise((resolve) => {
          setTimeout(() => {
            if (!abortController.aborted && !isInteractive) setIsTyping(true);
            resolve(null);
          }, Math.max(0, nextTime - prevTime - 1000));
        });

        if (abortController.aborted || isInteractive) return;

        await new Promise((resolve) => {
          setTimeout(() => {
            if (!abortController.aborted && !isInteractive) {
              setIsTyping(false);
              setMessagesList(prev => [...prev, INTRO_MESSAGES[i]]);
            }
            resolve(null);
          }, 1000);
        });
      }

      await new Promise((resolve) => {
        setTimeout(() => {
          if (!abortController.aborted && !isInteractive) {
            playIntro();
          }
          resolve(null);
        }, 10000);
      });
    };

    playIntro();

    return () => {
      abortController.aborted = true;
    };
  }, [isInteractive]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    setIsInteractive(true);
    const userMsgText = inputValue;
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userMsgText
    };

    setMessagesList(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      const reply: Message = {
        id: `eng-reply-${Date.now()}`,
        role: 'engineer',
        text: getEngineerResponse(userMsgText)
      };
      setMessagesList(prev => [...prev, reply]);
    }, 1200);
  };

  const getEngineerResponse = (text: string): string => {
    const lower = text.toLowerCase();
    if (lower.includes('meter') || lower.includes('kwh') || lower.includes('energy') || lower.includes('bill')) {
      return "The cooling sub-meter is using 138.6 kW right now. Once the air unit settles, usage should drop to match our monthly target.";
    }
    if (lower.includes('co2') || lower.includes('temp') || lower.includes('air') || lower.includes('cool')) {
      return "Fresh air vent is open again. Level 12 air quality is improving and temperature is steady at 21.4°C.";
    }
    if (lower.includes('status') || lower.includes('eta') || lower.includes('time') || lower.includes('job')) {
      return "Job WO-4821 is nearly finished with plenty of time left. Uploading a quick completion photo now.";
    }
    return "Added to job WO-4821 notes. I'll update the equipment status and mark the job complete once everything looks steady.";
  };

  const triggerReset = () => {
    setIsInteractive(false);
    setInputValue('');
  };

  return (
    <div className="dashboard-theme w-full max-w-md bg-brand-sidebar rounded-[2.5rem] shadow-2xl border border-white/10 overflow-hidden flex flex-col h-[480px]">
      {/* Header */}
      <div className="bg-brand-dark p-6 text-white border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-full bg-gold/10 flex items-center justify-center border border-gold/20">
              <Wrench size={18} className="text-gold" />
            </div>
          </div>
          <div>
            <p className="font-medium text-sm text-accent">Marcus Vance · Heating &amp; Cooling</p>
            <p className="text-[9px] font-bold text-secondary uppercase tracking-wider">Job Notes · WO-4821</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isInteractive && (
            <button
              onClick={triggerReset}
              className="p-1 px-2 border border-white/10 hover:border-gold/30 rounded-lg text-[9px] font-bold uppercase text-accent/60 hover:text-gold flex items-center gap-1 transition-all"
              title="Reset preview"
            >
              <RotateCcw size={9} />
              <span>Replay</span>
            </button>
          )}
          <span className="text-[9px] font-bold uppercase tracking-wider text-gold">On Site</span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={containerRef}
        style={{ scrollBehavior: 'smooth' }}
        className="flex-grow p-6 overflow-y-auto space-y-4 bg-brand-dark/20 flex flex-col"
      >
        <AnimatePresence initial={false}>
          {messagesList.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "flex flex-col max-w-[85%] transition-all",
                msg.role === 'engineer' || msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
              )}
            >
              <div className={cn(
                "p-4 rounded-2xl text-xs leading-relaxed shadow-lg font-medium",
                msg.role === 'engineer'
                  ? "bg-gold text-brand-dark rounded-tr-none"
                  : msg.role === 'user'
                  ? "bg-secondary text-brand-dark rounded-tr-none font-bold"
                  : "bg-brand-card text-accent border border-white/5 rounded-tl-none"
              )}>
                {msg.text}
              </div>
              <div className="flex items-center mt-1.5 space-x-1.5">
                <span className="text-[9px] font-bold text-accent/40 uppercase tracking-wider">
                  {msg.role === 'engineer' ? 'Marcus Vance' : msg.role === 'user' ? 'You' : 'Site Team'}
                </span>
                {(msg.role === 'engineer' || msg.role === 'user') && <Check size={10} className="text-secondary" />}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center space-x-1.5 p-3.5 bg-brand-card rounded-2xl w-16 border border-white/5 mr-auto"
          >
            <div className="h-1.5 w-1.5 bg-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="h-1.5 w-1.5 bg-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="h-1.5 w-1.5 bg-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </motion.div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-brand-dark/40 border-t border-white/5 flex items-center space-x-3">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={isInteractive ? "Send a quick job note..." : "Type a note to test team updates..."}
          className="flex-grow bg-brand-card border border-white/5 focus:border-gold/30 focus:outline-none rounded-full px-4 py-2.5 text-xs text-accent placeholder:text-accent/35 font-medium transition-all"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="h-10 w-10 bg-gold rounded-full flex items-center justify-center text-brand-dark hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-lg shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
