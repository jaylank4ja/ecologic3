import React, { useState, useEffect } from 'react';
import { 
  Instagram, MessageSquare, ShieldCheck, ArrowRight, Check, CheckSquare, 
  Layers, Activity, Sparkles, RefreshCcw, Code, 
  Wifi, AlertCircle, Play, Send, CheckCircle2, Sliders, AlertTriangle, Users, Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InstagramSyncHubProps {
  guests: any[];
  setGuests: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function InstagramSyncHub({ guests, setGuests }: InstagramSyncHubProps) {
  // Configured check-state
  const [instagramConnected, setInstagramConnected] = useState<boolean>(() => {
    return localStorage.getItem('instagram_connected') === 'true';
  });

  const [connectedPage, setConnectedPage] = useState<string>(() => {
    return localStorage.getItem('instagram_connected_page') || 'WhiteLotus Retreats';
  });

  const [connectedAccount, setConnectedAccount] = useState<string>(() => {
    return localStorage.getItem('instagram_connected_handle') || '@whitelotus_retreats';
  });

  // Modal for Meta Instagram authorization
  const [showMetaOnboarding, setShowMetaOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingLoading, setOnboardingLoading] = useState(false);

  // Selector inputs inside onboarding
  const [tempPage, setTempPage] = useState('WhiteLotus Wellness');
  const [tempIgAccount, setTempIgAccount] = useState('@whitelotus_wellness');
  const [metaWabaId, setMetaWabaId] = useState('meta_app_9827364104847');

  // Webhook Simulator Inputs
  const [simName, setSimName] = useState('Alicia Thorne');
  const [simHandle, setSimHandle] = useState('alicia_active');
  const [simText, setSimText] = useState('Hey! Thinking of joining your Bali retreat in September. What is included in the standard master room rate? I also need gluten friendly meal updates.');
  const [simRetreat, setSimRetreat] = useState('Bali Retreat');

  // Webhook Event Stream Logs
  const [webhookLogs, setWebhookLogs] = useState<any[]>(() => {
    const saved = localStorage.getItem('instagram_webhook_logs');
    return saved ? JSON.parse(saved) : [
      {
        id: 'ig_evt_101',
        handle: '@sophie_yoga',
        senderName: 'Sophie Laurent',
        timestamp: new Date(Date.now() - 3600000 * 3).toISOString(),
        messageText: 'Hey! I saw your reel for Kyoto Zen. Can I book double occupancy for July standard?',
        status: 'Processed & Synced to database & CRM',
        sentiment: 'High Intent / Enthusiastic',
        aiLabel: 'Retreat: Kyoto Zen'
      },
      {
        id: 'ig_evt_102',
        handle: '@marcus_vibes',
        senderName: 'Marcus Broadus',
        timestamp: new Date(Date.now() - 3600000 * 25).toISOString(),
        messageText: 'Hello from LA, is there a physical therapy session attached to your Costa Rica surf?',
        status: 'Processed & Synced to database & CRM',
        sentiment: 'Curious / Active Athlete',
        aiLabel: 'Retreat: Costa Rica'
      }
    ];
  });

  // Conversation tracking matching Instagram thread list
  const [conversations, setConversations] = useState<any[]>(() => {
    const saved = localStorage.getItem('instagram_conversations');
    return saved ? JSON.parse(saved) : [
      {
        id: 'ig_c_1',
        handle: '@sophie_yoga',
        name: 'Sophie Laurent',
        lastMessage: 'Hey! I saw your reel for Kyoto Zen. Can I book double occupancy for July standard?',
        timestamp: '3 hours ago',
        aiSummary: 'Sophie is asking about Kyoto Zen package double occupy. Responds positively to Reels content. Standard dietary setup.',
        sentiment: 'Enthusiastic (9.1)',
        category: 'Hot Booking Lead',
        suggestedMsg: 'Hi Sophie! So thrilled you loved our Kyoto Reel! Yes, we have double occupancy spots available for July. Settle your deposit here and we will lock your master Zen room: https://retreatboost.ai/book?retreat_id=rt-kyoto'
      },
      {
        id: 'ig_c_2',
        handle: '@marcus_vibes',
        name: 'Marcus Broadus',
        lastMessage: 'Hello from LA, is there a physical therapy session attached to your Costa Rica surf?',
        timestamp: '1 day ago',
        aiSummary: 'Marcus requested details on physical therapy alignment for Costa Rica surf. High fitness profile.',
        sentiment: 'Curious Neutral (7.2)',
        category: 'General Inquiry',
        suggestedMsg: 'Hey Marcus! Absolutely, our surf coaches are licensed in physical therapy and offer corrective body alignment sessions daily. You can lock your twin bed spot here: https://retreatboost.ai/book?retreat_id=rt-costarica'
      }
    ];
  });

  // Persist local logs
  useEffect(() => {
    localStorage.setItem('instagram_webhook_logs', JSON.stringify(webhookLogs));
  }, [webhookLogs]);

  useEffect(() => {
    localStorage.setItem('instagram_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Handle Meta Authorization popup steps
  const handleLaunchMetaOnboarding = () => {
    setOnboardingStep(1);
    setShowMetaOnboarding(true);
  };

  const handleCompleteMetaOnboarding = () => {
    setOnboardingLoading(true);
    setTimeout(() => {
      setInstagramConnected(true);
      localStorage.setItem('instagram_connected', 'true');
      localStorage.setItem('instagram_connected_page', tempPage);
      localStorage.setItem('instagram_connected_handle', tempIgAccount);
      setConnectedPage(tempPage);
      setConnectedAccount(tempIgAccount);
      setOnboardingLoading(false);
      setShowMetaOnboarding(false);
    }, 1200);
  };

  const handleDisconnect = () => {
    if (window.confirm("Disconnect your Professional Instagram Account from your CRM? Webhook listening will pause.")) {
      setInstagramConnected(false);
      localStorage.setItem('instagram_connected', 'false');
    }
  };

  // Simulate Triggering Inbound Instagram Webhook Event and hitting Express server-side endpoint
  const [isSimulatingEvent, setIsSimulatingEvent] = useState(false);
  const [simulationStatus, setSimulationStatus] = useState('');
  const [simulationResult, setSimulationResult] = useState<any>(null);

  const handleSimulateWebhookEvent = async () => {
    if (!instagramConnected) {
      alert("Please connect your Professional Instagram Account first.");
      return;
    }

    setIsSimulatingEvent(true);
    setSimulationStatus('Inbound DM caught at Meta webhook gateway...');
    
    setTimeout(() => {
      setSimulationStatus('Dispatching JSON payload to Express API /api/instagram/extract-lead...');
    }, 600);

    setTimeout(() => {
      setSimulationStatus('Evaluating with Gemini Flash cognitive indicators...');
    }, 1200);

    setTimeout(async () => {
      try {
        const response = await fetch('/api/instagram/extract-lead', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            senderName: simName,
            messageText: simText,
            retreatTitle: simRetreat
          })
        });

        const data = await response.json();
        
        if (data.success) {
          // 1 Add directly to CRM state
          const newGuestId = `g-ig-${Date.now()}`;
          const newGuestObj = {
            id: newGuestId,
            name: simName,
            email: `${simHandle.toLowerCase()}@instagram.com`,
            status: 'Interested',
            retreat: simRetreat,
            source: 'Instagram DM',
            phone: '', // Needs custom Whatsapp
            submittedAt: new Date().toISOString(),
            lastContact: 'Today',
            daysSinceLastContact: 0,
            aiSummary: data.aiSummary,
            aiScoreCategory: data.aiScoreCategory,
            aiScoreDetails: data.aiScoreDetails,
            suggestedMsg: data.suggestedMsg
          };

          setGuests(prev => [newGuestObj, ...prev]);

          // Save to local storage for guests
          try {
            const currentSaved = JSON.parse(localStorage.getItem('retreat_guests') || '[]');
            localStorage.setItem('retreat_guests', JSON.stringify([newGuestObj, ...currentSaved]));
          } catch (e) {
            console.warn(e);
          }

          // 2 Add log entry
          const newLog = {
            id: `ig_evt_${Date.now()}`,
            handle: `@${simHandle}`,
            senderName: simName,
            timestamp: new Date().toISOString(),
            messageText: simText,
            status: 'Processed & Synced to CRM database',
            sentiment: data.aiScoreCategory + ' Intent Indicators',
            aiLabel: `Retreat: ${simRetreat}`
          };
          setWebhookLogs(prev => [newLog, ...prev]);

          // 3 Add conversation thread
          const newConv = {
            id: `ig_c_${Date.now()}`,
            handle: `@${simHandle}`,
            name: simName,
            lastMessage: simText,
            timestamp: 'Just now',
            aiSummary: data.aiSummary,
            sentiment: `${data.aiScoreCategory} (Analyzed)`,
            category: data.aiScoreCategory === 'High' ? 'Hot Booking Lead' : 'Warm Inquiry',
            suggestedMsg: data.suggestedMsg
          };
          setConversations(prev => [newConv, ...prev]);

          setSimulationResult({
            success: true,
            summary: data.aiSummary,
            scoreCategory: data.aiScoreCategory,
            scoreDetails: data.aiScoreDetails,
            suggestedMsg: data.suggestedMsg,
            aiModel: data.aiModel
          });
        } else {
          alert("Simulation route returned unexpected schema.");
        }
      } catch (err: any) {
        console.error("Simulation request error:", err);
        alert("Failed to hit Express server-side endpoint. Verify application status.");
      } finally {
        setIsSimulatingEvent(false);
        setSimulationStatus('');
      }
    }, 2200);
  };

  // Deliver AI Direct message simulation
  const [sendingMsgId, setSendingMsgId] = useState<string | null>(null);
  const handleDeliverDM = (threadId: string, replyText: string) => {
    setSendingMsgId(threadId);
    setTimeout(() => {
      setSendingMsgId(null);
      alert(`Delivered Instagram DM reply successfully!\n\nThread updated. Instagram Direct Messaging token acknowledged.`);
    }, 1000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Header Card */}
      <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center space-x-1.5 bg-pink-500/10 text-pink-400 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-pink-500/20">
              <Instagram size={11} className="text-pink-500" />
              <span>Instagram Messaging API Integration</span>
            </span>
            <h2 className="text-3xl font-serif font-black text-accent italic">Instagram DMs Sync Hub</h2>
            <p className="text-accent/50 text-sm leading-relaxed">
              Retreat organizers lose up to 50% of booking pipeline from scattered Instagram DMs. This dashboard automatically ingests raw customer chats from your Business DMs, runs real-time Gemini intent parsing, scores leads, and appends structured records directly to your Guest CRM.
            </p>
          </div>

          <div className="shrink-0">
            {instagramConnected ? (
              <div className="bg-brand-sidebar/60 border border-white/5 px-6 py-5 rounded-2xl flex flex-col items-start gap-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </div>
                  <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">LIVE WEBHOOKS CONNECTED</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-serif font-bold text-accent italic">{connectedPage}</p>
                  <p className="text-[10px] font-mono text-gold font-bold">{connectedAccount}</p>
                </div>
                <button 
                  onClick={handleDisconnect}
                  className="w-full text-center bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 py-2.5 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer"
                >
                  Disconnect Meta App
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLaunchMetaOnboarding}
                className="bg-gradient-to-r from-pink-500 via-purple-600 to-indigo-600 hover:opacity-90 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center space-x-2 cursor-pointer shadow-lg shadow-pink-500/10"
              >
                <Instagram size={14} className="stroke-[2.5]" />
                <span>Connect Instagram Business</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Sandbox Simulator & Real-time Webhooks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CRM Unified Intake Webhook Simulator */}
        <div className="lg:col-span-1 bg-brand-card rounded-[2rem] border border-white/5 overflow-hidden shadow-xl flex flex-col">
          <div className="p-6 border-b border-white/5 bg-brand-sidebar/30">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-accent font-serif italic">Meta Platform Simulator</h3>
              <span className="text-[8px] font-mono font-bold bg-gold/10 text-gold border border-gold/20 px-2 py-0.5 rounded uppercase">Inbound Webhook</span>
            </div>
            <p className="text-[11px] text-accent/40 italic mt-1">Sends simulated client direct messages to the Meta API receiver.</p>
          </div>

          <div className="p-6 flex-grow space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-accent/40 uppercase tracking-widest">Sender Full Name</label>
              <input 
                type="text" 
                value={simName}
                onChange={(e) => {
                  setSimName(e.target.value);
                  setSimHandle(e.target.value.toLowerCase().replace(/\s+/g, '_'));
                }}
                disabled={!instagramConnected}
                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent font-medium focus:ring-1 focus:ring-gold/20 disabled:opacity-40"
                placeholder="e.g. Charlotte Rose"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-accent/40 uppercase tracking-widest">Instagram Handle</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-mono text-accent/30 font-bold">@</span>
                <input 
                  type="text" 
                  value={simHandle}
                  onChange={(e) => setSimHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  disabled={!instagramConnected}
                  className="w-full bg-brand-sidebar border border-white/5 rounded-xl pl-8 pr-4 py-3 outline-none text-xs text-accent font-mono focus:ring-1 focus:ring-gold/20 disabled:opacity-40"
                  placeholder="e.g. charlotte_yogavibe"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-accent/40 uppercase tracking-widest">Target Retreat Context</label>
              <select
                value={simRetreat}
                onChange={(e) => setSimRetreat(e.target.value)}
                disabled={!instagramConnected}
                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent font-serif italic focus:ring-1 focus:ring-gold/20 disabled:opacity-40 cursor-pointer"
              >
                <option value="Bali Retreat">Bali Yoga Sanctuary</option>
                <option value="Costa Rica Retreat">Costa Rica Surf & Flow</option>
                <option value="Women's Wellness Retreat">Women's Wellness and Reiki</option>
                <option value="Tamil Nadu Workspace Retreat">Tamil Nadu Workspace Retreat</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black text-accent/40 uppercase tracking-widest">Raw Direct Message Text</label>
              <textarea 
                rows={4}
                value={simText}
                onChange={(e) => setSimText(e.target.value)}
                disabled={!instagramConnected}
                className="w-full bg-brand-sidebar border border-white/5 rounded-xl p-4 outline-none text-xs text-accent font-serif italic focus:ring-1 focus:ring-gold/20 disabled:opacity-40 leading-relaxed resize-none"
                placeholder="Charlotte's raw DM text goes here..."
              />
            </div>

            <button 
              onClick={handleSimulateWebhookEvent}
              disabled={isSimulatingEvent || !instagramConnected}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 disabled:opacity-50 text-white font-black uppercase text-[10px] tracking-widest py-4 rounded-xl flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-md"
            >
              {isSimulatingEvent ? (
                <>
                  <RefreshCcw size={12} className="animate-spin" />
                  <span>Firing Webhook...</span>
                </>
              ) : (
                <>
                  <Play size={10} className="fill-white" />
                  <span>Simulate Inbound DM</span>
                </>
              )}
            </button>

            {isSimulatingEvent && (
              <div className="p-3.5 bg-brand-sidebar/50 rounded-xl border border-white/5 animate-pulse flex items-start space-x-2.5">
                <div className="h-1.5 w-1.5 rounded-full bg-gold mt-1.5 shrink-0" />
                <p className="text-[10px] font-mono text-accent/60 uppercase tracking-widest leading-normal">
                  {simulationStatus}
                </p>
              </div>
            )}

            {/* Simulated Result Preview Cards */}
            {simulationResult && !isSimulatingEvent && (
              <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 space-y-3.5">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles size={11} className="text-emerald-400" />
                    <span className="text-[9px] font-black uppercase tracking-wider text-emerald-400 font-mono">Cognitive Extraction Extrospect</span>
                  </div>
                  <span className="text-[7.5px] font-mono text-accent/30 font-bold uppercase shrink-0 py-0.5 px-1 bg-white/5 rounded">
                    {simulationResult.aiModel}
                  </span>
                </div>

                <div className="space-y-2">
                  <div>
                    <h5 className="text-[8px] font-mono text-accent/30 font-bold uppercase uppercase tracking-wider">AI Summary & Intent</h5>
                    <p className="text-xs text-accent/80 font-serif italic mt-0.5">"{simulationResult.summary}"</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="p-2 bg-brand-sidebar rounded border border-white/5">
                      <span className="text-[7.5px] font-mono text-accent/30 font-bold uppercase">SCORE</span>
                      <p className="text-[10px] font-black text-emerald-400 uppercase tracking-wide mt-0.5">
                        {simulationResult.scoreCategory} INTENT
                      </p>
                    </div>
                    <div className="p-2 bg-brand-sidebar rounded border border-white/5">
                      <span className="text-[7.5px] font-mono text-accent/30 font-bold">STATUS</span>
                      <p className="text-[10px] font-black text-gold uppercase mt-0.5 tracking-widest">
                        SYNCED IN CRM
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <h5 className="text-[8px] font-mono text-accent/30 font-bold uppercase tracking-wider uppercase">Auto reply generated:</h5>
                    <p className="text-[11px] text-accent/65 leading-relaxed bg-brand-sidebar/55 p-2 rounded border border-white/5 font-serif italic mt-1 max-h-24 overflow-y-auto">
                      "{simulationResult.suggestedMsg}"
                    </p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Unified Threads Inbox */}
        <div className="lg:col-span-2 flex flex-col space-y-8">
          
          {/* Live Webhook Event Stream Log */}
          <div className="bg-brand-card rounded-[2.5rem] border border-white/5 shadow-2xl p-6 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5 mb-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-accent font-serif italic flex items-center gap-2">
                  <Activity size={15} className="text-pink-500 shrink-0" />
                  <span>Meta Webhook Event Stream Log</span>
                </h3>
                <p className="text-[11px] text-accent/40 italic">Raw diagnostics logged directly from META API payloads in real-time.</p>
              </div>
              <div className="flex items-center space-x-2 bg-brand-sidebar border border-white/5 p-1 rounded-xl shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-2" />
                <span className="text-[9px] font-mono tracking-wider font-extrabold text-emerald-400 uppercase pr-2">Gateway listening</span>
              </div>
            </div>

            <div className="space-y-3.5 max-h-[220px] overflow-y-auto">
              {webhookLogs.length > 0 ? (
                webhookLogs.map((log, index) => (
                  <div key={log.id} className="p-4 bg-brand-sidebar/40 rounded-xl border border-white/5 flex flex-col md:flex-row justify-between gap-4 select-none hover:bg-brand-sidebar/60 transition-colors animate-in slide-in-from-top-2 duration-200">
                    <div className="space-y-1.5 flex-grow">
                      <div className="flex items-center space-x-2.5">
                        <span className="text-xs font-mono font-bold text-pink-400">{log.handle || '@unknown_handle'}</span>
                        <span className="text-[9px] font-black uppercase text-accent/30 tracking-widest leading-none shrink-0">•</span>
                        <span className="text-[9.5px] font-mono text-accent/40">{log.senderName}</span>
                      </div>
                      <p className="text-xs text-accent/70 leading-relaxed font-serif italic max-w-xl">
                        "{log.messageText}"
                      </p>
                    </div>

                    <div className="flex flex-col md:items-end justify-between shrink-0 gap-1.5 text-left md:text-right">
                      <span className="text-[8.5px] font-mono text-accent/30">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center gap-1 bg-white/5 border border-white/5 text-accent/50 text-[8.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                          {log.sentiment || 'Inquiry'}
                        </span>
                        <span className="inline-flex items-center gap-1 bg-pink-500/10 border border-pink-500/20 text-pink-400 text-[8.5px] font-bold uppercase tracking-widest px-2 py-0.5 rounded">
                          {log.aiLabel || 'Retreat Sync'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center bg-brand-sidebar/10 rounded-xl border border-dashed border-white/5">
                  <span className="text-xs text-accent/30">Gateway active. Try firing simulated webhook events.</span>
                </div>
              )}
            </div>
          </div>

          {/* Unified Instagram Conversations / Replies Box */}
          <div className="bg-brand-card rounded-[2.5rem] border border-white/5 shadow-2xl p-8 relative overflow-hidden flex-grow flex flex-col">
            <div className="pb-5 border-b border-white/5 mb-6">
              <h3 className="text-lg font-semibold text-accent font-serif italic flex items-center gap-2">
                <MessageSquare size={18} className="text-indigo-400" />
                <span>Unified Instagram DM Threads Inbox</span>
              </h3>
              <p className="text-xs text-accent/40 italic">Review conversations, monitor AI scores, and dispatch custom reply drafts directly.</p>
            </div>

            <div className="space-y-6 flex-grow">
              {conversations.length > 0 ? (
                conversations.map((conv) => (
                  <div key={conv.id} className="p-5 bg-brand-sidebar/30 rounded-2xl border border-white/5 space-y-4 hover:border-white/10 transition-all duration-300 relative group animate-in fade-in">
                    
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-3 border-b border-white/5">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-accent">{conv.name}</h4>
                          <span className="text-[10px] font-mono text-pink-400 font-bold">{conv.handle}</span>
                        </div>
                        <p className="text-[10px] text-accent/40 font-mono flex items-center gap-1.5">
                          <span>⏱️ Last active: {conv.timestamp}</span>
                          <span>•</span>
                          <span className="text-gold uppercase tracking-widest font-black text-[9px]">Source: Instagram</span>
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 text-[8.5px] font-black uppercase tracking-wider rounded-md bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                          {conv.category}
                        </span>
                        <span className="px-2.5 py-1 text-[8.5px] font-mono uppercase tracking-wider rounded-md bg-secondary/15 text-secondary border border-secondary/20">
                          AI Sentiment Score: {conv.sentiment}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      
                      {/* Left side: Chat History & Cognitive Summary */}
                      <div className="space-y-3">
                        <div className="space-y-1">
                          <span className="text-[8px] font-black uppercase text-accent/30 tracking-widest">Inbound Chat Message</span>
                          <div className="bg-brand-sidebar p-3.5 rounded-xl border border-white/5">
                            <p className="text-xs text-indigo-100 font-serif leading-relaxed italic">
                              "{conv.lastMessage}"
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[8px] font-black uppercase text-accent/30 tracking-widest flex items-center gap-1.5">
                            <Sparkles size={10} className="text-gold" />
                            <span>AI Cognitive Deep Summary</span>
                          </span>
                          <p className="text-xs text-accent/70 leading-relaxed font-serif bg-brand-sidebar/40 p-3 rounded-xl border border-white/5">
                            "{conv.aiSummary}"
                          </p>
                        </div>
                      </div>

                      {/* Right side: Suggested Reply & Actions */}
                      <div className="space-y-3">
                        <span className="text-[8px] font-black uppercase text-accent/30 tracking-widest flex items-center gap-1.5">
                          <Sparkles size={10} className="text-pink-400 animate-pulse" />
                          <span>AI Smart Suggested Reply Draft</span>
                        </span>
                        
                        <div className="space-y-2.5">
                          <textarea 
                            rows={3}
                            value={conv.suggestedMsg || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, suggestedMsg: val } : c));
                            }}
                            className="w-full bg-brand-sidebar border border-white/5 rounded-xl p-3.5 text-xs text-accent outline-none focus:border-pink-500/30 resize-none font-serif leading-relaxed"
                          />

                          <div className="flex gap-2">
                            <button 
                              onClick={() => handleDeliverDM(conv.id, conv.suggestedMsg)}
                              disabled={sendingMsgId === conv.id}
                              className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-95 text-white py-2.5 px-4 rounded-xl text-center font-black uppercase tracking-widest text-[9px] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                            >
                              <Instagram size={11} className="stroke-[2.5]" />
                              <span>{sendingMsgId === conv.id ? "Delivering..." : "Deliver Direct DM"}</span>
                            </button>
                          </div>
                        </div>

                      </div>

                    </div>

                  </div>
                ))
              ) : (
                <div className="py-20 text-center">
                  <Users size={32} className="mx-auto text-pink-500/20 mb-4 animate-pulse" />
                  <h4 className="text-base font-serif italic text-accent">No active Instagram threads found</h4>
                  <p className="text-accent/30 text-xs mt-1 max-w-xs mx-auto">Click "Connect Instagram Business" and run simulated inbound webhooks to trigger active threads!</p>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Meta Embedded Onboarding Wizard Modal */}
      <AnimatePresence>
        {showMetaOnboarding && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="bg-brand-card border border-white/5 rounded-[2.5rem] p-8 w-full max-w-lg shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-48 h-48 bg-pink-500/5 rounded-full blur-[40px] pointer-events-none" />

              {/* Step Tracking Line */}
              <div className="flex items-center space-x-2 mb-6">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex-1 flex items-center">
                    <div className={`h-1 w-full rounded ${
                      onboardingStep >= step ? 'bg-pink-500' : 'bg-white/10'
                    }`} />
                  </div>
                ))}
              </div>

              {onboardingLoading ? (
                <div className="py-12 text-center space-y-4">
                  <RefreshCcw size={36} className="text-pink-500 animate-spin mx-auto" />
                  <h4 className="text-base font-serif italic text-accent">Verifying credentials with Meta...</h4>
                  <p className="text-xs text-accent/40">Registering Webhook subscriptions and generating Access Tokens.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {onboardingStep === 1 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <span className="bg-pink-500/10 text-pink-400 text-[8.5px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                          Step 1 of 3
                        </span>
                        <h3 className="text-2xl font-serif font-black italic text-accent">Authorise via Meta API</h3>
                        <p className="text-xs text-accent/50 leading-relaxed">
                          RetreatBoost connects smoothly using the standard Meta OAuth flow. To fetch Instagram DMs automatically, choose your connected Facebook developer portal credentials.
                        </p>
                      </div>

                      <div className="p-4 bg-brand-sidebar rounded-xl border border-white/5 space-y-3">
                        <div className="flex items-start space-x-2">
                          <ShieldCheck size={14} className="text-gold mt-1 shrink-0" />
                          <p className="text-[11px] text-accent/80 font-serif leading-normal">
                            Professional Acc: Creator or Business accounts required. Personal handles cannot sync automated thread triggers.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <label className="text-[8px] font-black text-accent/40 uppercase tracking-widest block">Meta Dev App Key Reference</label>
                        <input 
                          type="text"
                          value={metaWabaId}
                          onChange={(e) => setMetaWabaId(e.target.value)}
                          className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent font-mono focus:ring-1 focus:ring-gold/20"
                          placeholder="App key reference"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-3">
                        <button 
                          onClick={() => setShowMetaOnboarding(false)}
                          className="px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5 text-accent hover:bg-white/5 transition-all"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => setOnboardingStep(2)}
                          className="bg-pink-500 hover:bg-pink-400 text-white px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center space-x-1"
                        >
                          <span>Connect Meta Account</span>
                          <ArrowRight size={11} />
                        </button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 2 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <span className="bg-pink-500/10 text-pink-400 text-[8.5px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                          Step 2 of 3
                        </span>
                        <h3 className="text-2xl font-serif font-black italic text-accent">Select Facebook Page</h3>
                        <p className="text-xs text-accent/50 leading-relaxed">
                          Your Professional Instagram Account must be actively connected to a Facebook page inside your Meta Business Suite.
                        </p>
                      </div>

                      <div className="space-y-3.5">
                        <div 
                          onClick={() => setTempPage('WhiteLotus Wellness')}
                          className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            tempPage === 'WhiteLotus Wellness' ? 'bg-pink-500/5 border-pink-500/30' : 'bg-brand-sidebar border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-accent">WhiteLotus Wellness</p>
                            <p className="text-[10px] text-accent/40">Connected Inst. Account: @whitelotus_wellness</p>
                          </div>
                          {tempPage === 'WhiteLotus Wellness' && <Check size={12} className="text-pink-500 stroke-[3]" />}
                        </div>

                        <div 
                          onClick={() => setTempPage('Yoga Retreats In Bali')}
                          className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            tempPage === 'Yoga Retreats In Bali' ? 'bg-pink-500/5 border-pink-500/30' : 'bg-brand-sidebar border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className="space-y-0.5">
                            <p className="text-xs font-semibold text-accent">Yoga Retreats In Bali</p>
                            <p className="text-[10px] text-accent/40">Connected Inst. Account: @baliyogaspirits</p>
                          </div>
                          {tempPage === 'Yoga Retreats In Bali' && <Check size={12} className="text-pink-500 stroke-[3]" />}
                        </div>
                      </div>

                      <div className="flex justify-between pt-3">
                        <button 
                          onClick={() => setOnboardingStep(1)}
                          className="px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5 text-accent hover:bg-white/5 transition-all"
                        >
                          Back
                        </button>
                        <button 
                          onClick={() => {
                            if (tempPage === 'WhiteLotus Wellness') setTempIgAccount('@whitelotus_wellness');
                            else setTempIgAccount('@baliyogaspirits');
                            setOnboardingStep(3);
                          }}
                          className="bg-pink-500 hover:bg-pink-400 text-white px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center space-x-1"
                        >
                          <span>Confirm Select Only</span>
                          <ArrowRight size={11} />
                        </button>
                      </div>
                    </div>
                  )}

                  {onboardingStep === 3 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <span className="bg-pink-500/10 text-pink-400 text-[8.5px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full">
                          Step 3 of 3
                        </span>
                        <h3 className="text-2xl font-serif font-black italic text-accent">Review CRM Authorisations</h3>
                        <p className="text-xs text-accent/50 leading-relaxed">
                          Confirm permissions to complete webhook parsing integration.
                        </p>
                      </div>

                      <div className="p-4 bg-brand-sidebar rounded-xl border border-white/5 space-y-3 text-xs">
                        <div className="flex items-center space-x-2">
                          <CheckSquare size={13} className="text-pink-400" />
                          <span className="text-accent/80 font-medium">Read Instagram messages and conversations</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckSquare size={13} className="text-pink-400" />
                          <span className="text-accent/80 font-medium">Generate webhook callbacks in real-time</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <CheckSquare size={13} className="text-pink-400" />
                          <span className="text-accent/80 font-medium">Publish reply drafts back as Instagram DMs</span>
                        </div>
                      </div>

                      <div className="flex justify-between pt-3">
                        <button 
                          onClick={() => setOnboardingStep(2)}
                          className="px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest border border-white/5 text-accent hover:bg-white/5 transition-all"
                        >
                          Back
                        </button>
                        <button 
                          onClick={handleCompleteMetaOnboarding}
                          className="bg-emerald-500 hover:bg-emerald-400 text-brand-dark px-6 py-3 rounded-xl text-[9.5px] font-black uppercase tracking-widest inline-flex items-center space-x-1.5"
                        >
                          <CheckCircle2 size={12} />
                          <span>Complete Authorization</span>
                        </button>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
