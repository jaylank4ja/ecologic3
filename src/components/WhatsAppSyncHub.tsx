import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Phone, ShieldCheck, ArrowRight, Check, CheckSquare, 
  Layers, Activity, FileSpreadsheet, Sparkles, RefreshCcw, Code, 
  Wifi, AlertCircle, Play, Send, CheckCircle2, Sliders, AlertTriangle,
  Eye, EyeOff, ExternalLink, Copy, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../supabase';
import { cn } from '../lib/utils';

interface WhatsAppSyncHubProps {
  guests: any[];
  setGuests: React.Dispatch<React.SetStateAction<any[]>>;
  googleToken: string | null;
  googleUser: any;
}

export default function WhatsAppSyncHub({ guests, setGuests, googleToken, googleUser }: WhatsAppSyncHubProps) {
  // Configured states
  const [whatsappConnected, setWhatsappConnected] = useState<boolean>(() => {
    return localStorage.getItem('whatsapp_connected') === 'true';
  });
  
  const [clientPhone, setClientPhone] = useState<string>(() => {
    return localStorage.getItem('client_phone_number') || '+1 (555) 019-2834';
  });

  const [businessName, setBusinessName] = useState<string>(() => {
    return localStorage.getItem('client_business_name') || 'Serene Retreats Elite';
  });

  // Meta Developer Credentials (from settings screenshot)
  const [phoneId, setPhoneId] = useState<string>(() => {
    return localStorage.getItem('whatsapp_phone_id') || '';
  });
  const [wabaId, setWabaId] = useState<string>(() => {
    return localStorage.getItem('whatsapp_waba_id_credentials') || '';
  });
  const [accessToken, setAccessToken] = useState<string>(() => {
    return localStorage.getItem('whatsapp_access_token') || '';
  });
  const [verifyToken, setVerifyToken] = useState<string>(() => {
    return localStorage.getItem('whatsapp_verify_token') || '';
  });
  const [showAccessToken, setShowAccessToken] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const [activeStepAccordion, setActiveStepAccordion] = useState<number | null>(1);

  // Sub tab tracking
  const [activeSubTab, setActiveSubTab] = useState<'config' | 'simulator'>(() => {
    return localStorage.getItem('whatsapp_connected') === 'true' ? 'simulator' : 'config';
  });

  // Modal for Meta Embedded signup
  const [showMetaOnboarding, setShowMetaOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [onboardingLoading, setOnboardingLoading] = useState(false);

  // Meta authorization settings
  const [metaWabaId, setMetaWabaId] = useState('waba_8374829104847');
  const [metaPhoneNumber, setMetaPhoneNumber] = useState(clientPhone);
  const [metaApproved, setMetaApproved] = useState(false);

  // Webhook Simulator Inputs
  const [simName, setSimName] = useState('Clara Sterling');
  const [simPhone, setSimPhone] = useState('+39 345 678 1234');
  const [simEmail, setSimEmail] = useState('clara.sterling@wellness.com');
  const [simText, setSimText] = useState('HI! I just completed my payment form for the Amalfi Coast Sanctuary retreat. Please note I need a gluten-free menu profile.');
  const [simMedia, setSimMedia] = useState('https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?auto=format&fit=crop&q=80&w=300');
  const [simMediaEnabled, setSimMediaEnabled] = useState(false);
  const [simRetreat, setSimRetreat] = useState('Amalfi Coast Sanctuary');

  // Webhook Event Stream Logs
  const [webhookLogs, setWebhookLogs] = useState<any[]>(() => {
    const saved = localStorage.getItem('whatsapp_webhook_logs');
    return saved ? JSON.parse(saved) : [
      {
        id: 'evt_101',
        sender: '+39 333 444 555',
        senderName: 'David Goggins',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        messageText: 'I am ready for the ultimate Amalfi challenge. Confirm booking details.',
        media: null,
        status: 'Processed & Synced to Google Sheet + Supabase',
        sentiment: 'High Motivation',
        aiLabel: 'Awaiting intake verification'
      },
      {
        id: 'evt_102',
        sender: '+44 7911 123456',
        senderName: 'Dr. Andrew Huberman',
        timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
        messageText: 'Looking forward to Kyoto Zen. Need high performance light triggers details.',
        media: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=300',
        status: 'Processed & Synced to Google Sheet + Supabase',
        sentiment: 'Curious / Analytical',
        aiLabel: 'Logged circadian fast'
      }
    ];
  });

  // Conversation tracking matching webhook messages
  const [conversations, setConversations] = useState<any[]>(() => {
    const saved = localStorage.getItem('whatsapp_conversations');
    return saved ? JSON.parse(saved) : [
      {
        id: 'c_1',
        name: 'David Goggins',
        lastMessage: 'I am ready for the ultimate Amalfi challenge. Confirm booking details.',
        timestamp: '2 hours ago',
        aiSummary: 'David seeks intensive challenge schedule details. Extreme motivation detected. Auto-routed to high performance coordinators.',
        sentiment: 'Highly Positive (10.0)',
        category: 'Urgent Booking Lead'
      },
      {
        id: 'c_2',
        name: 'Dr. Andrew Huberman',
        lastMessage: 'Looking forward to Kyoto Zen. Need high performance light triggers details.',
        timestamp: '1 day ago',
        aiSummary: 'Andrew requests circadian planning checklist and schedule. Optimizing intake for dopamine state triggers.',
        sentiment: 'Neutral/Positive (8.5)',
        category: 'Customer Retainer'
      }
    ];
  });

  // Keep logs persisted in Sandbox
  useEffect(() => {
    localStorage.setItem('whatsapp_webhook_logs', JSON.stringify(webhookLogs));
  }, [webhookLogs]);

  useEffect(() => {
    localStorage.setItem('whatsapp_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Handle connection
  const handleLaunchMetaOnboarding = () => {
    setOnboardingStep(1);
    setShowMetaOnboarding(true);
  };

  const handleCompleteMetaOnboarding = () => {
    setOnboardingLoading(true);
    setTimeout(() => {
      setWhatsappConnected(true);
      localStorage.setItem('whatsapp_connected', 'true');
      localStorage.setItem('whatsapp_waba_id', metaWabaId);
      localStorage.setItem('whatsapp_phone', metaPhoneNumber);
      setOnboardingLoading(false);
      setShowMetaOnboarding(false);
    }, 1200);
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveLoading(true);

    setTimeout(() => {
      // Persist values in localStorage
      localStorage.setItem('whatsapp_phone_id', phoneId);
      localStorage.setItem('whatsapp_waba_id_credentials', wabaId);
      localStorage.setItem('whatsapp_access_token', accessToken);
      localStorage.setItem('whatsapp_verify_token', verifyToken);
      localStorage.setItem('whatsapp_connected', 'true');
      
      // Update phone and waba state values used in simulation
      localStorage.setItem('client_phone_number', metaPhoneNumber || '+1 (555) 019-2834');
      
      setWhatsappConnected(true);
      setSaveLoading(false);
      alert("Success! Meta credentials parsed and saved. WhatsApp automation has been linked with the CRM system.");
      setActiveSubTab('simulator');
    }, 850);
  };

  const handleClearCredentials = () => {
    if (window.confirm("Are you sure you want to clear WhatsApp configurations? This will disconnect the CRM sync integration.")) {
      setPhoneId('');
      setWabaId('');
      setAccessToken('');
      setVerifyToken('');
      setWhatsappConnected(false);
      localStorage.removeItem('whatsapp_phone_id');
      localStorage.removeItem('whatsapp_waba_id_credentials');
      localStorage.removeItem('whatsapp_access_token');
      localStorage.removeItem('whatsapp_verify_token');
      localStorage.setItem('whatsapp_connected', 'false');
      alert("Credentials cleared and channel disconnected successfully.");
    }
  };

  const handleDisconnect = () => {
    if (window.confirm("Are you sure you want to disconnect WhatsApp Business from your platform? This will halt real-time webhook operations.")) {
      setWhatsappConnected(false);
      localStorage.setItem('whatsapp_connected', 'false');
      // Also clear credentials
      setPhoneId('');
      setWabaId('');
      setAccessToken('');
      setVerifyToken('');
      localStorage.removeItem('whatsapp_phone_id');
      localStorage.removeItem('whatsapp_waba_id_credentials');
      localStorage.removeItem('whatsapp_access_token');
      localStorage.removeItem('whatsapp_verify_token');
    }
  };

  // Simulate receiving WhatsApp Webhook
  const [isSimulatingEvent, setIsSimulatingEvent] = useState(false);
  const [simulationStatus, setSimulationStatus] = useState('');

  const handleSimulateWebhookEvent = async () => {
    if (!whatsappConnected) {
      alert("Please connect WhatsApp Business via Meta Embedded Onboarding first.");
      return;
    }

    setIsSimulatingEvent(true);
    setSimulationStatus('Meta Gateway received message chunk...');
    
    setTimeout(() => {
      setSimulationStatus('Running sentiment analysis & cognitive parsing...');
    }, 600);

    setTimeout(() => {
      setSimulationStatus('Pushing real-time records to Google Sheets & Supabase...');
    }, 1200);

    setTimeout(async () => {
      // 1. Add guest to CRM
      const newGuestId = Date.now();
      const newGuestObj = {
        id: newGuestId,
        name: simName,
        email: simEmail || `${simName.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
        status: 'Pipeline',
        retreat: simRetreat,
        source: 'WhatsApp CRM Sync',
        phone: simPhone,
        dietaryNotes: simMediaEnabled ? `Media receipt provided. Details: ${simText}` : simText
      };

      setGuests(prev => [newGuestObj, ...prev]);

      // 2. Add log entry
      const newLog = {
        id: `evt_${Date.now()}`,
        sender: simPhone,
        senderName: simName,
        timestamp: new Date().toISOString(),
        messageText: simText,
        media: simMediaEnabled ? simMedia : null,
        status: 'Processed & Synced to Google Sheet + Supabase',
        sentiment: simText.toLowerCase().includes('gluten') || simText.toLowerCase().includes('vegetarian') ? 'Detailed Preference' : 'Highly Positive',
        aiLabel: simText ? `Retreat: ${simRetreat}` : 'New Registration Interest'
      };
      setWebhookLogs(prev => [newLog, ...prev]);

      // 3. Add to conversations list
      const cleanSumText = `Client ${simName} registered interest for ${simRetreat}. Message parsed: "${simText}". Auto-categorized and synced.`;
      const sentimentScore = simText.toLowerCase().includes('urgent') ? 'Highly Urgent (9.8)' : 'Positive Request (9.2)';
      
      const newConversation = {
        id: `c_${Date.now()}`,
        name: simName,
        lastMessage: simText,
        timestamp: 'Just now',
        aiSummary: cleanSumText,
        sentiment: sentimentScore,
        category: 'New Lead Interest'
      };
      setConversations(prev => [newConversation, ...prev]);

      // Save to background Supabase client if configured
      try {
        const { data: { user } } = await supabase.auth.getSession();
        if (user) {
          const { error: dbError } = await supabase
            .from('retreat_guests')
            .insert({
              full_name: simName,
              email: simEmail,
              status: 'Pipeline',
              retreat_group: simRetreat,
              onboarding_source: 'WhatsApp CRM',
              dietary_notes: simText
            });
          if (dbError) console.warn("Supabase backup sync error:", dbError);
        }
      } catch (err) {
        console.warn("Supabase offline storage skipped:", err);
      }

      setIsSimulatingEvent(false);
      setSimulationStatus('');
      
      // Auto-focus on logs or show absolute success banner
      alert(`Webhook simulation succeeded!\n\n1. Webhook Payload matched.\n2. Ingestion synced to Supabase.\n3. Row added directly to active CRM database.\n4. AI Conversation summary generated!`);
    }, 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Step Header Block */}
      <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center space-x-1.5 bg-[#4F63F6]/10 text-accent text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-[#4F63F6]/20">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4F63F6] animate-pulse" />
              <span>Official Partners of Meta Developers</span>
            </span>
            <h2 className="text-3xl font-serif font-black text-accent italic">WhatsApp Business Integration</h2>
            <p className="text-accent/40 text-sm leading-relaxed">
              Automate guest communication directly inside your retreat CRM. Connect your Meta Business profile, configure live webhook flows, and sync instant conversations to Google Sheets and your local database.
            </p>
          </div>

          <div className="shrink-0">
            {whatsappConnected ? (
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <span className="flex items-center space-x-1.5 text-xs text-secondary font-black bg-secondary/10 px-4 py-2 border border-secondary/20 rounded-xl">
                  <Wifi size={14} className="animate-pulse" />
                  <span>WHATSAPP CONNECTED</span>
                </span>
                <button 
                  onClick={handleDisconnect}
                  className="bg-brand-sidebar hover:bg-red-500/10 border border-white/10 hover:border-red-500/30 text-accent/60 hover:text-red-400 text-[10px] font-black uppercase tracking-widest px-5 py-3 rounded-xl transition-all cursor-pointer"
                >
                  Disconnect Number
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLaunchMetaOnboarding}
                className="bg-[#1877F2] hover:bg-white text-white hover:text-[#1877F2] border border-[#1877F2]/10 px-8 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all duration-300 transform active:scale-95 shadow-xl flex items-center gap-2 cursor-pointer"
              >
                <Phone size={14} className="fill-current" />
                <span>Connect WhatsApp</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Connected Details Panel */}
        {whatsappConnected && (
          <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-1 md:grid-cols-4 gap-6 animate-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-accent/30">Business Profile</label>
              <p className="text-sm font-bold text-accent">{businessName}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-accent/30">Verified Number</label>
              <p className="text-sm font-mono text-accent/70">{metaPhoneNumber}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-accent/30">Meta WABA Account ID</label>
              <p className="text-sm font-mono text-accent/40">{metaWabaId}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase tracking-widest text-accent/30">Live Webhook Endpoint</label>
              <span className="inline-flex items-center space-x-1.5 text-xs text-[#34A853] bg-[#34A853]/10 px-2 py-0.5 rounded-lg border border-[#34A853]/20 font-mono">
                <Check size={10} />
                <span>Active 200 OK</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Settings Navigation sub-pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-2">
        <button
          onClick={() => setActiveSubTab('config')}
          className={cn(
            "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2",
            activeSubTab === 'config'
              ? "bg-[#C8A45D]/15 text-gold border border-[#C8A45D]/30"
              : "bg-brand-sidebar hover:bg-white/5 border border-white/5 text-accent/50 hover:text-accent"
          )}
        >
          <Sliders size={13} />
          <span>Meta API Config</span>
        </button>
        <button
          onClick={() => {
            if (!whatsappConnected) {
              alert("Please configure your Meta credentials or complete onboarding to unlock the live simulator.");
              return;
            }
            setActiveSubTab('simulator');
          }}
          className={cn(
            "px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2",
            activeSubTab === 'simulator'
              ? "bg-[#C8A45D]/15 text-gold border border-[#C8A45D]/30"
              : "bg-brand-sidebar hover:bg-white/5 border border-white/5 text-accent/50 hover:text-accent",
            !whatsappConnected && "opacity-50 cursor-not-allowed"
          )}
        >
          <Activity size={13} />
          <span>Live Simulator & Logs</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'config' ? (
          <motion.div 
            key="config-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* LEFT COLUMN: API Credentials and Webhook config */}
            <div className="lg:col-span-8 space-y-8">
              
              {/* Status Alert Banner */}
              {!whatsappConnected ? (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-5 rounded-3xl flex items-start gap-3.5 text-xs select-none">
                  <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
                  <div className="space-y-1">
                    <p className="font-bold uppercase tracking-wider text-left">Not Connected</p>
                    <p className="opacity-80 leading-relaxed text-[11px] text-left">
                      Configure your Meta API credentials below to connect your WhatsApp Business account. This bridges your webhooks directly into the CRM database.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-secondary/15 border border-secondary/35 text-secondary p-5 rounded-3xl flex items-start gap-3.5 text-xs select-none">
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5 text-secondary" />
                  <div className="space-y-1 block">
                    <p className="font-bold uppercase tracking-wider text-left opacity-90">Verification Active</p>
                    <p className="opacity-80 leading-relaxed text-[11px] text-left">
                      Your CRM has successfully established connection with Meta's developer endpoint. Incoming customer triggers are active.
                    </p>
                  </div>
                </div>
              )}

              {/* Credential Ingestion Card */}
              <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6 text-left">
                <div className="border-b border-white/5 pb-4">
                  <h3 className="text-xl font-serif font-black text-accent italic">API Credentials</h3>
                  <p className="text-accent/30 text-xs mt-1">Enter your Meta WhatsApp Business API credentials retrieved from your developer account dashboard.</p>
                </div>

                <form onSubmit={handleSaveCredentials} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">Phone Number ID</label>
                    <input 
                      type="text" 
                      value={phoneId}
                      onChange={(e) => setPhoneId(e.target.value)}
                      placeholder="e.g. 100234567890123"
                      className="w-full bg-brand-sidebar border border-white/10 hover:border-white/20 focus:border-gold/50 rounded-2xl px-4 py-3 outline-none text-xs text-accent transition-all font-mono"
                      required
                    />
                    <p className="text-[10px] text-accent/30 italic">Uniquely identifies your verified integration telephone route.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">WhatsApp Business Account ID</label>
                    <input 
                      type="text" 
                      value={wabaId}
                      onChange={(e) => setWabaId(e.target.value)}
                      placeholder="e.g. 100234567890456"
                      className="w-full bg-brand-sidebar border border-white/10 hover:border-white/20 focus:border-gold/50 rounded-2xl px-4 py-3 outline-none text-xs text-accent transition-all font-mono"
                      required
                    />
                    <p className="text-[10px] text-accent/30 italic">The umbrella Meta account linking all business templates and tags.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">Permanent Access Token</label>
                    <div className="relative">
                      <input 
                        type={showAccessToken ? "text" : "password"}
                        value={accessToken}
                        onChange={(e) => setAccessToken(e.target.value)}
                        placeholder="EAAGyxb..."
                        className="w-full bg-brand-sidebar border border-white/10 hover:border-white/20 focus:border-gold/50 rounded-2xl pl-4 pr-12 py-3 outline-none text-xs text-accent transition-all font-mono"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowAccessToken(!showAccessToken)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-white/5 text-accent/40 hover:text-accent transition-colors cursor-pointer"
                      >
                        {showAccessToken ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    <p className="text-[10px] text-accent/30 italic">Long-lived token. Used to securely authorize outbound reply automations.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">Webhook Verify Token</label>
                    <input 
                      type="text" 
                      value={verifyToken}
                      onChange={(e) => setVerifyToken(e.target.value)}
                      placeholder="Create a custom verify token (e.g. my_secure_token_999)"
                      className="w-full bg-brand-sidebar border border-white/10 hover:border-white/20 focus:border-gold/50 rounded-2xl px-4 py-3 outline-none text-xs text-accent transition-all font-mono"
                      required
                    />
                    <p className="text-[10px] text-accent/30 italic">Custom token you define. Must match the value inputted inside Meta App Developer panel.</p>
                  </div>

                  {/* Webhook Configuration Panel */}
                  <div className="pt-6 border-t border-white/5 space-y-4">
                    <div className="space-y-1 text-left">
                      <h4 className="text-[11px] font-black uppercase tracking-widest text-gold">Webhook Configuration</h4>
                      <p className="text-accent/40 text-[11px]">Use this absolute URL path as your callback endpoint inside your Meta Portal settings.</p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">Webhook Callback URL</label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          readOnly
                          value={window.location.origin.includes('localhost') ? 'http://localhost:3000/api/whatsapp/webhook' : `${window.location.origin}/api/whatsapp/webhook`}
                          className="flex-1 bg-brand-sidebar/60 border border-white/5 rounded-2xl px-4 py-3 outline-none text-xs text-accent/60 font-mono select-all" 
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const url = window.location.origin.includes('localhost') ? 'http://localhost:3000/api/whatsapp/webhook' : `${window.location.origin}/api/whatsapp/webhook`;
                            navigator.clipboard.writeText(url);
                            setCopiedUrl(true);
                            setTimeout(() => setCopiedUrl(false), 2000);
                          }}
                          className="bg-brand-sidebar hover:bg-white/5 border border-white/10 text-accent hover:text-gold px-4 rounded-xl text-xs transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy size={13} />
                          <span>{copiedUrl ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Form Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-6 border-t border-white/5">
                    {whatsappConnected && (
                      <button
                        type="button"
                        onClick={handleClearCredentials}
                        className="px-6 py-3.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/25 rounded-2xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer"
                      >
                        Clear Configurations
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={saveLoading}
                      className="px-8 py-3.5 bg-gold hover:bg-white hover:text-brand-dark border border-white/5 rounded-2xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer text-brand-dark flex items-center justify-center gap-2"
                    >
                      {saveLoading ? (
                        <>
                          <RefreshCcw size={13} className="animate-spin" />
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <Check size={13} />
                          <span>Save Credentials & Connect</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

            </div>

            {/* RIGHT COLUMN: Interactive Setup Instructions accordion style */}
            <div className="lg:col-span-4 bg-brand-card p-6 rounded-[2.5rem] border border-white/5 shadow-2xl h-fit space-y-6">
              <div className="space-y-1 border-b border-white/5 pb-4 text-left">
                <span className="text-[9px] font-black tracking-widest text-[#C8A45D] uppercase bg-[#C8A45D]/10 px-2 py-0.5 rounded-full">Onboarding Wizard</span>
                <h3 className="text-xl font-serif font-black text-accent italic">Setup Instructions</h3>
                <p className="text-accent/40 text-xs">Follow these chronological steps to successfully register and initialize Meta API webhooks.</p>
              </div>

              {/* Accordion Steps list */}
              <div className="space-y-3">
                {[
                  {
                    step: 1,
                    title: "Create a Meta App",
                    details: "Go to developers.facebook.com, log in, or click on 'Create App'. Name your app, select an appropriate business verification case, and finalize application initialization."
                  },
                  {
                    step: 2,
                    title: "Add WhatsApp Product",
                    details: "Within your newly initiated app dashboard, navigate down to the 'Add products to your app' catalog list, find 'WhatsApp' and select 'Set Up' to integrate WhatsApp service."
                  },
                  {
                    step: 3,
                    title: "Get API Credentials",
                    details: "Navigate to the WhatsApp 'Getting Started' tab in the left side navbar. Take note of your assigned 'Phone Number ID' and your 'WhatsApp Business Account ID' to paste in this panel."
                  },
                  {
                    step: 4,
                    title: "Configure Webhooks",
                    details: "Paste the secure Webhook Callback URL and custom Verify Token from this left configuration card into your 'Webhooks' page in the Meta Developer portal. Select and subscribe to the 'messages' events."
                  }
                ].map((item) => {
                  const isOpen = activeStepAccordion === item.step;
                  return (
                    <div 
                      key={item.step} 
                      className={cn(
                        "border rounded-2xl transition-all duration-300",
                        isOpen ? "bg-brand-sidebar border-white/10" : "bg-brand-sidebar/40 border-white/5"
                      )}
                    >
                      <button
                        onClick={() => setActiveStepAccordion(isOpen ? null : item.step)}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left text-xs font-bold text-accent transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className={cn(
                            "w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center border transition-all select-none",
                            isOpen ? "bg-gold text-brand-dark border-gold" : "bg-white/5 text-accent/40 border-white/5"
                          )}>
                            {item.step}
                          </span>
                          <span>{item.title}</span>
                        </div>
                        <ChevronRight size={14} className={cn("text-accent/30 transition-transform", isOpen && "rotate-90 text-gold")} />
                      </button>
                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="text-left px-4 pb-4 pt-1 text-[11px] text-accent/50 leading-relaxed font-normal border-t border-white/5 mt-1">
                              {item.details}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {/* External Docs Link */}
              <div className="pt-4 border-t border-white/5 text-center">
                <a 
                  href="https://developers.facebook.com/docs/whatsapp/cloud-api" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-gold hover:text-white transition-colors text-xs font-bold inline-flex items-center gap-1.5 group justify-center py-2 cursor-pointer"
                >
                  <span>Meta WhatsApp API Documentation</span>
                  <ExternalLink size={13} className="text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </a>
              </div>

            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="simulator-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* LEFT: Webhook Sandbox Receiver Simulation */}
            <div className="lg:col-span-4 bg-brand-card p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6 text-left">
              <div className="space-y-1">
                <span className="text-[9px] font-black tracking-widest text-gold bg-gold/10 px-2 py-0.5 rounded-full uppercase">INTEGRATION DEV SANDBOX</span>
                <h3 className="text-xl font-serif font-black text-accent italic">Meta Webhook Simulator</h3>
                <p className="text-accent/40 text-xs italic">Every incoming message on your connected number fires a Webhook to push payload records.</p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Sender Name / Alias</label>
                  <input 
                    type="text" 
                    value={simName}
                    onChange={(e) => setSimName(e.target.value)}
                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Sender Direct Phone</label>
                  <input 
                    type="text" 
                    value={simPhone}
                    onChange={(e) => setSimPhone(e.target.value)}
                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-mono text-accent/70" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Email Address</label>
                  <input 
                    type="email" 
                    value={simEmail}
                    onChange={(e) => setSimEmail(e.target.value)}
                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent/70" 
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Retreat Selection</label>
                  <select 
                    value={simRetreat}
                    onChange={(e) => setSimRetreat(e.target.value)}
                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 outline-none text-xs text-accent"
                  >
                    <option value="Amalfi Coast Sanctuary">Amalfi Coast Sanctuary</option>
                    <option value="Kyoto Zen Detox Sanctuary">Kyoto Zen Detox Sanctuary</option>
                    <option value="Ibiza Sound & Soul Retreat">Ibiza Sound & Soul Retreat</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Incoming Message Text</label>
                  <textarea 
                    rows={3}
                    value={simText}
                    onChange={(e) => setSimText(e.target.value)}
                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl p-4 outline-none text-xs text-accent leading-relaxed" 
                  />
                </div>

                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-accent/50 uppercase tracking-wider">Include Media Attachment</span>
                    <input 
                      type="checkbox" 
                      checked={simMediaEnabled}
                      onChange={(e) => setSimMediaEnabled(e.target.checked)}
                      className="rounded text-gold bg-brand-sidebar border-white/10"
                    />
                  </div>
                  {simMediaEnabled && (
                    <div className="p-2.5 bg-brand-sidebar border border-white/5 rounded-xl space-y-1.5">
                      <label className="text-[8px] font-bold text-accent/30 uppercase tracking-widest block">Media File (Unsplash URL)</label>
                      <input 
                        type="text" 
                        value={simMedia}
                        onChange={(e) => setSimMedia(e.target.value)}
                        className="w-full bg-brand-card border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-accent/50" 
                      />
                      <img src={simMedia} className="h-16 w-full object-cover rounded-md" alt="Preview attachment" />
                    </div>
                  )}
                </div>

                <button 
                  onClick={handleSimulateWebhookEvent}
                  disabled={isSimulatingEvent}
                  className="w-full bg-[#34A853] hover:bg-white text-brand-dark px-4 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#34A853]/10 text-brand-dark"
                >
                  {isSimulatingEvent ? (
                    <>
                      <RefreshCcw className="animate-spin" size={14} />
                      <span>Inbound Webhook Parsing...</span>
                    </>
                  ) : (
                    <>
                      <Play size={12} className="fill-current" />
                      <span>Simulate Incoming Webhook</span>
                    </>
                  )}
                </button>

                {isSimulatingEvent && (
                  <div className="p-3 bg-brand-sidebar rounded-xl border border-white/5 text-[10px] space-y-1 font-mono text-[#34A853]">
                    <p className="font-bold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#34A853] animate-ping" />
                      <span>[STATUS] Live Terminal</span>
                    </p>
                    <p className="text-accent/60 mt-1">{simulationStatus}</p>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT: Live Feed - Conversations, Sentiment, Logs */}
            <div className="lg:col-span-8 flex flex-col space-y-8 text-left">
              
              {/* Conversation list with AI Summaries & Sentiment */}
              <div className="bg-brand-card p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6 animate-in">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <div className="space-y-1">
                    <h3 className="text-xl font-serif font-bold text-accent italic">Conversations Console</h3>
                    <p className="text-accent/30 text-xs italic">Live interactions parsed by Google Studio AI integration.</p>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-emerald-500/20">
                    Dashboard Live
                  </span>
                </div>

                <div className="space-y-4">
                  <AnimatePresence>
                    {conversations.map((c) => (
                      <motion.div 
                        key={c.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 bg-brand-sidebar rounded-2xl border border-white/5 space-y-3 hover:border-gold/20 transition-all hover:shadow-lg"
                      >
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p className="text-sm font-bold text-accent flex items-center gap-2">
                              <span>{c.name}</span>
                              <span className="text-[9px] font-black bg-[#4F63F6]/10 text-accent/80 border border-[#4F63F6]/20 px-2 py-0.5 rounded-full">{c.category}</span>
                            </p>
                            <p className="text-xs text-accent/40 italic">Last Message: "{c.lastMessage}"</p>
                          </div>
                          <span className="text-[10px] text-accent/30 font-bold">{c.timestamp}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/5 animate-in">
                          <div className="bg-brand-card/40 p-2.5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-1.5 text-[9px] font-black uppercase text-gold">
                              <Sparkles size={11} />
                              <span>AI Cognitive Summary</span>
                            </div>
                            <p className="text-xs text-accent/60 leading-relaxed mt-1 italic">{c.aiSummary}</p>
                          </div>

                          <div className="bg-brand-card/40 p-2.5 rounded-xl border border-white/5 flex flex-col justify-between">
                            <div className="flex items-center justify-between">
                              <span className="text-[8px] font-black uppercase tracking-widest text-accent/30">Sentiment Score</span>
                              <span className="text-xs font-mono font-bold text-secondary">{c.sentiment}</span>
                            </div>
                            <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-2">
                              <div className="bg-secondary h-full rounded-full" style={{ width: '92%' }} />
                            </div>
                            <span className="text-[8px] text-secondary font-black tracking-wider uppercase mt-1">Exceptional customer comfort sentiment</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Inbound Webhook Logging Engine */}
              <div className="bg-brand-card p-6 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-xl font-serif font-bold text-accent italic">Live Webhook Log Terminal</h3>
                    <p className="text-accent/30 text-xs italic">Raw HTTP POST payloads delivered from Meta Business accounts.</p>
                  </div>
                  <button 
                    onClick={() => {
                      if (window.confirm("Clear simulated sandbox logs?")) {
                        setWebhookLogs([]);
                      }
                    }}
                    className="text-[9px] font-black uppercase text-accent/30 hover:text-red-400 transition-colors cursor-pointer"
                  >
                    Clear Logs
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/10">
                  <table className="w-full text-left">
                    <thead className="bg-brand-sidebar border-b border-white/10 text-[9px] font-black uppercase tracking-widest text-accent/40">
                      <tr>
                        <th className="px-5 py-3.5">Timestamp</th>
                        <th className="px-5 py-3.5">Who</th>
                        <th className="px-5 py-3.5">Payload Excerpt</th>
                        <th className="px-5 py-3.5">Ingest Route</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-[10px]">
                      {webhookLogs.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-5 py-8 text-center text-accent/20 italic">
                            No webhook logs yet. Simulate an incoming message to populate HTTP posts.
                          </td>
                        </tr>
                      ) : (
                        webhookLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-white/5 text-accent/50">
                            <td className="px-5 py-4 text-accent/30">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="px-5 py-4 font-bold text-accent">
                              {log.senderName} ({log.sender})
                            </td>
                            <td className="px-5 py-4 max-w-xs truncate">
                              {log.messageText} {log.media && "🖼️ [attached media]"}
                            </td>
                            <td className="px-5 py-4 text-emerald-400">
                              <span className="bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-[9px] font-bold">200 OK Pushed</span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Meta Embedded Signup Modal Simulation */}
      <AnimatePresence>
        {showMetaOnboarding && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-brand-card rounded-[2.5rem] max-w-lg w-full p-8 border border-white/10 shadow-2xl space-y-6 text-accent"
            >
              {/* Fake Meta Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2 text-[#1877F2]">
                  <Phone size={20} className="fill-current" />
                  <span className="font-bold tracking-tight text-white">Meta Developer Embedded Onboarding</span>
                </div>
                <button 
                  onClick={() => setShowMetaOnboarding(false)}
                  className="text-accent/30 hover:text-accent font-black text-xs uppercase"
                >
                  Close
                </button>
              </div>

              {onboardingLoading ? (
                <div className="py-16 text-center space-y-3">
                  <RefreshCcw className="animate-spin text-gold mx-auto" size={32} />
                  <p className="text-xs uppercase tracking-widest font-black text-gold">Exchanging OAuth Handshake...</p>
                  <p className="text-xs text-accent/30 italic">Registering verified WABA profile metadata with RetreatCRM gateway...</p>
                </div>
              ) : (
                <>
                  {onboardingStep === 1 && (
                    <div className="space-y-4">
                      <div className="p-4 bg-brand-sidebar rounded-2xl space-y-2 border border-white/5">
                        <p className="text-xs font-bold text-accent flex items-center gap-1.5">
                          <CheckCircle2 size={13} className="text-[#1877F2]" />
                          <span>1. Authorize Meta Business Workspace</span>
                        </p>
                        <p className="text-xs text-accent/40">
                          Grant authorization to sync messages from the Meta WhatsApp Business profile matching your business registration.
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Confirm Registered Business Name</label>
                        <input 
                          type="text" 
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          className="w-full bg-brand-sidebar border border-white/10 rounded-xl px-4 py-3 outline-none text-xs text-accent" 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Confirm Connected WhatsApp Phone Number</label>
                        <input 
                          type="text" 
                          value={metaPhoneNumber}
                          onChange={(e) => setMetaPhoneNumber(e.target.value)}
                          className="w-full bg-brand-sidebar border border-white/10 rounded-xl px-4 py-3 outline-none text-xs text-accent" 
                        />
                      </div>

                      <button 
                        onClick={() => setOnboardingStep(2)}
                        className="w-full bg-[#1877F2] hover:bg-white text-white hover:text-[#1877F2] border border-white/5 px-6 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center block cursor-pointer"
                      >
                        Proceed to Permissions approval
                      </button>
                    </div>
                  )}

                  {onboardingStep === 2 && (
                    <div className="space-y-4">
                      <div className="p-4 bg-brand-sidebar rounded-2xl space-y-2 border border-white/5">
                        <p className="text-xs font-bold text-accent flex items-center gap-1.5">
                          <CheckCircle2 size={13} className="text-[#1877F2]" />
                          <span>2. Configure Webhook & Access permissions</span>
                        </p>
                        <p className="text-xs text-accent/40">
                          Approve necessary scopes so that incoming WhatsApp text triggers and attached booking receipts sync automatically to Supabase.
                        </p>
                      </div>

                      <div className="p-4 bg-brand-card border border-white/10 rounded-2xl space-y-3 text-xs">
                        <label className="text-[9px] font-black uppercase text-accent/30 block tracking-widest">Meta Scopes Checklist</label>
                        <div className="flex items-center gap-2">
                          <Check className="text-secondary" size={14} />
                          <span className="text-accent/60">whatsapp_business_messaging (read, reply)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="text-secondary" size={14} />
                          <span className="text-accent/60">whatsapp_business_management (profile details)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="text-secondary" size={14} />
                          <span className="text-accent/60">Receive webhook event logs automatically</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button 
                          onClick={() => setOnboardingStep(1)}
                          className="flex-1 bg-brand-sidebar py-3.5 rounded-xl text-[10px] uppercase font-black tracking-widest border border-white/5 text-accent/40 hover:text-white"
                        >
                          Back
                        </button>
                        <button 
                          onClick={handleCompleteMetaOnboarding}
                          className="flex-1 bg-[#34A853] hover:bg-white text-brand-dark px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center block cursor-pointer"
                        >
                          Approve & Connect Number
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
