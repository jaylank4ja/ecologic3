import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import Sidebar from '../components/Sidebar';
import {
  Search,
  Send,
  Phone,
  CheckCheck,
  Paperclip,
  ArrowLeft,
  MessageSquare,
  Plus,
  Trash2,
  Wrench
} from 'lucide-react';
import { cn } from '../lib/utils';

interface ChatMsg {
  id: string;
  senderId: 'me' | 'engineer';
  content: string;
  attachment?: { name: string; type: string; preview: string | null } | null;
  time: string;
}

interface DispatchThread {
  id: string;
  name: string;
  role: string;
  workOrderId: string;
  initials: string;
  time: string;
  unread: number;
  lastMsg: string;
  messages: ChatMsg[];
}

const INITIAL_DISPATCH_THREADS: DispatchThread[] = [
  {
    id: 'eng-1',
    name: 'Marcus Vance',
    role: 'Heating & Cooling · Apex Team',
    workOrderId: 'WO-4821',
    initials: 'MV',
    time: '09:42',
    unread: 1,
    lastMsg: 'Replaced the air vent motor on Level 12 East Wing. Temperature is settling back to 21°C.',
    messages: [
      { id: 'm1', senderId: 'me', content: 'Marcus, the comfort alert flagged Level 12 East Wing feeling warm. Can you take a look at unit AIR-04?', time: '08:20' },
      { id: 'm2', senderId: 'engineer', content: 'On site at Meridian Tower now. Checking the vent damper and fan speed.', time: '08:55' },
      { id: 'm3', senderId: 'engineer', content: 'Replaced the air vent motor on Level 12 East Wing. Temperature is settling back to 21°C.', time: '09:42' }
    ]
  },
  {
    id: 'eng-8',
    name: 'Samira Jones',
    role: 'Events Crew · Stage & Seating',
    workOrderId: 'Concert Prep',
    initials: 'SJ',
    time: '09:30',
    unread: 1,
    lastMsg: 'Confirmed! We will move 180 chairs into concert rows and clear the front stage before 17:00.',
    messages: [
      { id: 'm4', senderId: 'me', content: 'Hi Samira, just checking in on the Acoustic Live Concert Night seating layout for Nov 27.', time: '09:12' },
      { id: 'm5', senderId: 'engineer', content: 'Confirmed! We will move 180 chairs into concert rows and clear the front stage before 17:00.', time: '09:30' }
    ]
  },
  {
    id: 'eng-3',
    name: 'David Okafor',
    role: 'Building Controls · EcoLogic Field',
    workOrderId: 'WO-4822',
    initials: 'DO',
    time: '09:18',
    unread: 0,
    lastMsg: 'Adjusted fresh air airflow on Floor 3 lab rooms so the space stays fresh through afternoon sessions.',
    messages: [
      { id: 'm6', senderId: 'me', content: 'Floor 3 lab rooms felt a bit stuffy this morning at Camden Campus. Logged WO-4822.', time: '09:07' },
      { id: 'm7', senderId: 'engineer', content: 'Adjusted fresh air airflow on Floor 3 lab rooms so the space stays fresh through afternoon sessions.', time: '09:18' }
    ]
  },
  {
    id: 'eng-2',
    name: 'Elena Rostova',
    role: 'Electrical · Gridline Services',
    workOrderId: 'WO-4824',
    initials: 'ER',
    time: 'Yesterday',
    unread: 0,
    lastMsg: 'Ready for the Bay 4 power panel and EV charger check tomorrow morning at 09:00.',
    messages: [
      { id: 'm8', senderId: 'me', content: 'Can we check the Bay 4 power panel and EV supply before the weekend deliveries?', time: 'Yesterday' },
      { id: 'm9', senderId: 'engineer', content: 'Ready for the Bay 4 power panel and EV charger check tomorrow morning at 09:00.', time: 'Yesterday' }
    ]
  }
];

export default function Messages() {
  const { workOrders } = useCafmEms();

  const [threads, setThreads] = useState<DispatchThread[]>(INITIAL_DISPATCH_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>('eng-1');
  const [searchQuery, setSearchQuery] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [showMobileList, setShowMobileList] = useState(false);
  const [selectedAttachment, setSelectedAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeThread?.messages.length, activeThreadId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedAttachment(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setAttachmentPreview(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        setAttachmentPreview(null);
      }
    }
  };

  const clearAttachment = () => {
    setSelectedAttachment(null);
    setAttachmentPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedAttachment) || !activeThread) return;

    const msg: ChatMsg = {
      id: Date.now().toString(),
      senderId: 'me',
      content: newMessage.trim(),
      attachment: selectedAttachment
        ? { name: selectedAttachment.name, type: selectedAttachment.type, preview: attachmentPreview }
        : null,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setThreads(prev =>
      prev.map(t =>
        t.id === activeThread.id
          ? { ...t, lastMsg: msg.content || `Attachment: ${selectedAttachment?.name}`, time: msg.time, unread: 0, messages: [...t.messages, msg] }
          : t
      )
    );
    setNewMessage('');
    clearAttachment();
  };

  const filteredThreads = threads.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.workOrderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const linkedOrder = workOrders.find(w => w.id === activeThread?.workOrderId);

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <main className="lg:ml-72 flex-grow flex h-screen pt-16 lg:pt-0 overflow-hidden">
        {/* Thread List */}
        <div className={cn(
          "w-full lg:w-84 bg-brand-sidebar border-r border-white/5 flex flex-col transition-all",
          !showMobileList ? "hidden lg:flex" : "flex"
        )}>
          <div className="p-6 space-y-4 border-b border-white/5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-serif text-accent">Team Messages</h2>
                <p className="text-[10px] uppercase tracking-widest text-accent/45">Jobs, Events &amp; Contractors</p>
              </div>
              <button
                onClick={() => setShowMobileList(false)}
                className="p-2 bg-gold/10 text-gold rounded-lg hover:bg-gold hover:text-brand-dark transition-all"
                title="View messages"
              >
                <Plus size={18} />
              </button>
            </div>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-accent/35" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search person or job ID..."
                className="w-full pl-9 pr-4 py-2 bg-brand-card border border-white/10 rounded-xl text-xs outline-none focus:ring-1 focus:ring-gold/30 text-accent placeholder:text-accent/25"
              />
            </div>
          </div>

          <div className="flex-grow overflow-y-auto divide-y divide-white/5">
            {filteredThreads.map(thread => (
              <div
                key={thread.id}
                onClick={() => {
                  setActiveThreadId(thread.id);
                  setThreads(prev => prev.map(t => (t.id === thread.id ? { ...t, unread: 0 } : t)));
                  setShowMobileList(false);
                }}
                className={cn(
                  "p-4 flex items-center space-x-3 cursor-pointer transition-colors",
                  activeThread?.id === thread.id
                    ? "bg-accent/10"
                    : "hover:bg-white/5"
                )}
              >
                <div className="h-11 w-11 rounded-xl bg-brand-card border border-gold/30 flex items-center justify-center font-serif text-gold text-sm shrink-0">
                  {thread.initials}
                </div>
                <div className="flex-grow min-w-0">
                  <div className="flex justify-between items-start gap-2">
                    <h4 className="text-accent text-sm truncate">{thread.name}</h4>
                    <span className="text-[10px] text-accent/40 font-mono shrink-0">{thread.time}</span>
                  </div>
                  <p className="text-[10px] font-mono text-gold">{thread.workOrderId}</p>
                  <p className="text-xs text-accent/55 truncate mt-0.5">{thread.lastMsg}</p>
                </div>
                {thread.unread > 0 && (
                  <div className="h-5 w-5 bg-gold text-brand-dark text-[10px] rounded-full flex items-center justify-center shrink-0">
                    {thread.unread}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Chat window */}
        <div className={cn(
          "flex-grow flex flex-col bg-brand-dark/30",
          showMobileList ? "hidden lg:flex" : "flex"
        )}>
          {activeThread ? (
            <>
              <div className="bg-brand-card p-4 md:px-6 border-b border-white/5 flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-3.5 min-w-0">
                  <button onClick={() => setShowMobileList(true)} className="lg:hidden text-accent/60 p-2 bg-white/5 rounded-lg">
                    <ArrowLeft size={18} />
                  </button>
                  <div className="h-10 w-10 rounded-xl bg-brand-sidebar border border-gold/35 flex items-center justify-center font-serif text-gold text-sm shrink-0">
                    {activeThread.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-accent font-serif truncate">{activeThread.name}</h3>
                    <p className="text-[10px] text-secondary uppercase tracking-wider truncate">
                      {activeThread.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  {linkedOrder && (
                    <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-sidebar border border-white/10 text-[11px] font-mono text-gold">
                      <Wrench size={12} />
                      <span>{linkedOrder.id} · {linkedOrder.status}</span>
                    </span>
                  )}
                  <span className="p-2 text-accent/45 rounded-lg bg-white/5">
                    <Phone size={16} />
                  </span>
                </div>
              </div>

              <div ref={scrollRef} className="flex-grow overflow-y-auto p-6 space-y-5">
                {activeThread.messages.map((msg) => {
                  const isMe = msg.senderId === 'me';
                  return (
                    <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                      <div className={cn("max-w-[75%] space-y-1", isMe ? "items-end" : "items-start")}>
                        <div className={cn(
                          "p-4 rounded-2xl text-sm shadow-sm space-y-2",
                          isMe
                            ? "bg-gold text-brand-dark rounded-tr-none"
                            : "bg-brand-sidebar text-accent border border-white/5 rounded-tl-none"
                        )}>
                          {msg.attachment && (
                            <div className="flex items-center space-x-2 bg-black/10 p-2.5 rounded-xl text-xs">
                              <Paperclip size={14} />
                              <span className="truncate max-w-[200px]">{msg.attachment.name}</span>
                            </div>
                          )}
                          {msg.content && <div>{msg.content}</div>}
                        </div>
                        <div className="flex items-center space-x-1.5 px-1">
                          <span className="text-[10px] text-accent/40 font-mono">{msg.time}</span>
                          {isMe && <CheckCheck size={12} className="text-secondary" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 md:p-6 bg-brand-card border-t border-white/5 space-y-3">
                {selectedAttachment && (
                  <div className="bg-brand-sidebar border border-white/10 p-3 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center space-x-2.5 text-xs">
                      <Paperclip size={16} className="text-gold" />
                      <span className="text-accent truncate max-w-[240px]">{selectedAttachment.name}</span>
                    </div>
                    <button onClick={clearAttachment} className="p-1.5 text-accent/45 hover:text-rose-400">
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center space-x-3 bg-brand-sidebar rounded-2xl px-4 py-2 border border-white/10">
                  <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-accent/45 hover:text-gold p-2 transition-colors"
                    title="Attach file or photo"
                  >
                    <Paperclip size={18} />
                  </button>
                  <input
                    type="text"
                    placeholder={`Message ${activeThread.name}...`}
                    className="flex-grow bg-transparent outline-none py-2.5 text-sm text-accent placeholder:text-accent/30"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="bg-gold text-brand-dark p-3 rounded-xl hover:bg-white transition-all shadow-lg active:scale-95"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-grow flex items-center justify-center text-center p-8">
              <div className="space-y-4">
                <MessageSquare size={40} className="mx-auto text-gold" />
                <p className="text-accent/60 text-sm">Select a team conversation to view updates.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
