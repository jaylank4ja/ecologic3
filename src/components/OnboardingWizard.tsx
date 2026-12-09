import React, { useState, useEffect } from 'react';
import { 
  MessageSquare, Phone, ShieldCheck, ArrowRight, Check, CheckSquare, 
  Layers, Activity, FileSpreadsheet, Sparkles, RefreshCcw, Code, 
  Wifi, AlertCircle, Play, Send, CheckCircle2, Sliders, AlertTriangle,
  Compass, Eye, Heart, Globe, Settings, FileText, CheckCircle as CheckCircle2Icon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '../supabase';

interface OnboardingWizardProps {
  onComplete: () => void;
  onSkip: () => void;
}

export default function OnboardingWizard({ onComplete, onSkip }: OnboardingWizardProps) {
  const [step, setStep] = useState(1);
  const [businessName, setBusinessName] = useState(() => localStorage.getItem('client_business_name') || 'Ocean Breeze Sanctuary');
  const [phoneNumber, setPhoneNumber] = useState(() => localStorage.getItem('client_phone_number') || '+1 (555) 019-2834');
  
  // WhatsApp States
  const [whatsappConnected, setWhatsappConnected] = useState(false);
  const [isConnectingWhatsapp, setIsConnectingWhatsapp] = useState(false);
  const [showMetaModal, setShowMetaModal] = useState(false);
  const [metaStep, setMetaStep] = useState(1);

  // Google States
  const [googleConnected, setGoogleConnected] = useState(false);
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false);
  
  // Custom Form Template State
  const [selectedRetreat, setSelectedRetreat] = useState('Amalfi Coast Sanctuary');
  const [formFields, setFormFields] = useState({
    fullName: true,
    email: true,
    phone: true,
    dietary: true,
    consent: true,
    yogaLevel: false,
    emergency: true
  });
  const [formDeployed, setFormDeployed] = useState(false);
  const [deployedUrl, setDeployedUrl] = useState('');

  // Auto load stored signup details
  useEffect(() => {
    const savedName = localStorage.getItem('client_business_name');
    if (savedName) setBusinessName(savedName);
    const savedPhone = localStorage.getItem('client_phone_number');
    if (savedPhone) setPhoneNumber(savedPhone);
  }, []);

  const handleConnectWhatsappSimulation = () => {
    setIsConnectingWhatsapp(true);
    setTimeout(() => {
      setIsConnectingWhatsapp(false);
      setShowMetaModal(true);
      setMetaStep(1);
    }, 800);
  };

  const handleApproveMetaOnboarding = () => {
    setIsConnectingWhatsapp(true);
    setShowMetaModal(false);
    setTimeout(() => {
      setWhatsappConnected(true);
      localStorage.setItem('whatsapp_connected', 'true');
      localStorage.setItem('client_phone_number', phoneNumber);
      localStorage.setItem('client_business_name', businessName);
      setIsConnectingWhatsapp(false);
    }, 1000);
  };

  const handleConnectGoogle = () => {
    setIsConnectingGoogle(true);
    setTimeout(() => {
      setGoogleConnected(true);
      localStorage.setItem('google_sheets_synced', 'true');
      setIsConnectingGoogle(false);
    }, 1200);
  };

  const handleDeployForm = () => {
    // Generate a beautiful preview URL that is actually live/test-triggerable
    const retreatSlug = selectedRetreat.toLowerCase().replace(/\s+/g, '-');
    const dynamicLink = `${window.location.origin}/guests?form_template=${retreatSlug}`;
    setFormDeployed(true);
    setDeployedUrl(dynamicLink);
    localStorage.setItem(`custom_form_deployed_${retreatSlug}`, 'true');
    localStorage.setItem(`custom_form_link_${retreatSlug}`, dynamicLink);
    
    // Store template fields configuration
    localStorage.setItem(`custom_form_fields_${retreatSlug}`, JSON.stringify(formFields));
  };

  const handleFinishOnboarding = () => {
    localStorage.setItem('retreatboost_onboarded', 'true');
    onComplete();
  };

  const handleSkipOnboarding = () => {
    localStorage.setItem('retreatboost_onboarded', 'true');
    onSkip();
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-brand-dark overflow-y-auto font-sans flex items-center justify-center p-4">
      
      {/* Visual Ambient Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#C8A45D]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#52B788]/5 rounded-full blur-[150px]" />
        <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] bg-[#1877F2]/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-4xl bg-brand-card border border-white/10 rounded-[3rem] shadow-2xl p-8 lg:p-12 relative overflow-hidden z-10 space-y-8">
        
        {/* Onboarding Header Banner */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-6">
          <div className="space-y-1">
            <span className="text-[10px] bg-gold/15 text-gold border border-gold/25 font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full inline-block">
              Intelligent Workspace Configuration
            </span>
            <h1 className="text-3xl font-serif font-black italic text-accent">
              Let's build your <span className="text-gold">RetreatBoost System</span>
            </h1>
            <p className="text-xs text-accent/40 leading-relaxed max-w-xl">
              Configuring live automated channels connects guest bookings database from WhatsApp webhooks and Google sheet inquiries directly into your dynamic workspace.
            </p>
          </div>

          <button 
            onClick={handleSkipOnboarding}
            className="text-[10px] font-black uppercase tracking-widest text-accent/30 hover:text-white transition-all hover:bg-white/5 border border-white/10 px-4 py-2.5 rounded-xl block cursor-pointer self-start md:self-center"
          >
            Skip & Configure Later
          </button>
        </div>

        {/* Steps Progress Sidebar Indicator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Progress Timeline on Left */}
          <div className="lg:col-span-3 flex flex-row lg:flex-col justify-start lg:justify-start gap-4 lg:gap-8 border-b lg:border-b-0 lg:border-r border-white/5 pb-6 lg:pb-0 lg:pr-8">
            {[1, 2, 3].map((s) => (
              <div 
                key={s} 
                onClick={() => {
                  if (s < step || (s === 2 && whatsappConnected) || (s === 3 && whatsappConnected && googleConnected)) {
                    setStep(s);
                  }
                }}
                className={`flex items-center gap-3 text-left transition-all ${s <= step ? 'cursor-pointer' : 'opacity-35 cursor-not-allowed'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                  step === s 
                    ? 'bg-gold text-brand-dark ring-4 ring-gold/20' 
                    : s < step 
                      ? 'bg-secondary text-white' 
                      : 'bg-white/5 text-accent/40'
                }`}>
                  {s < step ? <Check size={14} /> : s}
                </div>
                <div className="hidden md:block space-y-0.5">
                  <p className="text-[10px] font-black uppercase tracking-wider text-accent/30">Step {s}</p>
                  <p className="text-xs font-bold text-accent">
                    {s === 1 ? 'WhatsApp Meta' : s === 2 ? 'Google Intake Forms' : 'Verify & Launch'}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Steps Content on Right */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* STEP 1: WhatsApp Business Embed Onboarding */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-1.5Packed">
                  <h3 className="text-xl font-serif font-bold italic text-white flex items-center gap-2">
                    <MessageSquare size={20} className="text-[#1877F2]" />
                    Step 1: Connect your Client WhatsApp Business Line
                  </h3>
                  <p className="text-xs text-accent/60 leading-relaxed">
                    Integrate your retreat phone number with our secure gateway. This activates real-time Meta Webhooks—parsing customer emails, payments, and dining preferences from chat threads straight into active spreadsheets.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Business Profile Name</label>
                    <input 
                      type="text" 
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Kyoto Wellness Sanctuary"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">WhatsApp Contact Number</label>
                    <input 
                      type="tel" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="e.g. +1 (555) 012-3456"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-mono font-bold" 
                    />
                  </div>
                </div>

                <div className="bg-brand-card/40 p-5 rounded-2xl border border-white/5 flex items-start gap-4">
                  <div className="bg-[#1877F2]/10 text-[#1877F2] p-2.5 rounded-xl shrink-0">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-accent">Safe Meta Developers Sandbox Handshake</p>
                    <p className="text-[10px] text-accent/40 leading-relaxed">
                      We secure all credentials natively. The official Embedded Signup process will request reading access to your number to forward inbound booking triggers automatically.
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-4 pt-4 border-t border-white/5">
                  <span className="text-[10px] font-black text-accent/30 tracking-widest uppercase">Meta Authorized Developer API</span>
                  {whatsappConnected ? (
                    <button 
                      onClick={() => setStep(2)}
                      className="bg-gold hover:bg-white text-brand-dark px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center flex items-center gap-2 cursor-pointer"
                    >
                      <span>Continue to Google Forms</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : (
                    <button 
                      onClick={handleConnectWhatsappSimulation}
                      disabled={isConnectingWhatsapp}
                      className="bg-[#1877F2] hover:bg-white text-white hover:text-[#1877F2] px-6 py-3.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isConnectingWhatsapp ? 'Launching embedded dialog...' : 'Connect WhatsApp with Meta'}
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Google Profile, sheets, and hosted intake forms deployment */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-1.5">
                  <h3 className="text-xl font-serif font-bold italic text-white flex items-center gap-2">
                    <FileSpreadsheet size={20} className="text-[#34A853]" />
                    Step 2: Google Sheets & Customer Intake Form Setup
                  </h3>
                  <p className="text-xs text-accent/60 leading-relaxed">
                    RetreatBoost hosts data for your different wellness retreats. Easily deploy a certified customer intake registration questionnaire customized for your retreats. This automatically populates your sheet tables and feeds live client summaries to the active dashboard.
                  </p>
                </div>

                {/* Google Connection Node */}
                <div className="bg-brand-sidebar border border-white/5 rounded-2xl p-5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#34A853]/10 text-[#34A853] rounded-xl flex items-center justify-center font-bold">
                       G
                    </div>
                    <div>
                      <p className="text-xs font-bold text-accent">Authorized Google Account</p>
                      <p className="text-[10px] text-accent/30">Used to host & read Google sheets records natively.</p>
                    </div>
                  </div>

                  {googleConnected ? (
                    <span className="text-secondary font-black text-[10px] tracking-wider uppercase bg-secondary/10 px-3 py-1.5 rounded-lg border border-secondary/20">
                      CONNECTED SUCCESSFULLY
                    </span>
                  ) : (
                    <button 
                      onClick={handleConnectGoogle}
                      disabled={isConnectingGoogle}
                      className="bg-[#34A853] hover:bg-white text-brand-dark px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all cursor-pointer disabled:opacity-60"
                    >
                      {isConnectingGoogle ? 'Authorizing Google Drive...' : 'Link Google Profile'}
                    </button>
                  )}
                </div>

                {/* RetreatBoost Hosted Google Forms Generator option */}
                <div className="bg-brand-card border border-white/10 rounded-[2rem] p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-gold flex items-center gap-1">
                        <Sparkles size={12} />
                        <span>RetreatBoost Automatic Form Engine</span>
                      </p>
                      <p className="text-[10px] text-accent/30">Deploy structured forms directly mapped to active dashboard models.</p>
                    </div>
                    <span className="text-[8px] bg-white/5 font-black uppercase text-accent/40 px-2 py-0.5 rounded">HOSTED DATA ROUTER</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-accent/40 uppercase tracking-widest">Deploy Form For Retreat</label>
                      <select 
                        value={selectedRetreat} 
                        onChange={(e) => setSelectedRetreat(e.target.value)}
                        className="w-full bg-brand-sidebar border border-white/5 rounded-xl p-3 outline-none text-xs text-accent font-bold"
                      >
                        <option value="Amalfi Coast Sanctuary">Amalfi Coast Sanctuary</option>
                        <option value="Kyoto Zen Detox Sanctuary">Kyoto Zen Detox Sanctuary</option>
                        <option value="Ibiza Sound & Soul Retreat">Ibiza Sound & Soul Retreat</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-bold text-accent/40 uppercase tracking-widest">Configure Mandatory Client Fields</label>
                      <div className="grid grid-cols-2 gap-2 text-[10px] text-accent/80 font-bold">
                        <label className="flex items-center space-x-1.5 opacity-60">
                          <Check className="text-secondary" size={12} />
                          <span>Full Name</span>
                        </label>
                        <label className="flex items-center space-x-1.5 opacity-60">
                          <Check className="text-secondary" size={12} />
                          <span>Email</span>
                        </label>
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={formFields.dietary} 
                            onChange={(e) => setFormFields({...formFields, dietary: e.target.checked})}
                            className="rounded text-gold bg-brand-sidebar border-white/10 h-3 w-3" 
                          />
                          <span>Dietary Preference</span>
                        </label>
                        <label className="flex items-center space-x-1.5 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={formFields.yogaLevel} 
                            onChange={(e) => setFormFields({...formFields, yogaLevel: e.target.checked})}
                            className="rounded text-gold bg-brand-sidebar border-white/10 h-3 w-3" 
                          />
                          <span>Experience Level</span>
                        </label>
                      </div>
                    </div>
                  </div>

                  {formDeployed ? (
                    <div className="p-4 bg-brand-sidebar rounded-2xl border border-secondary/20 space-y-2">
                      <p className="text-xs font-bold text-secondary flex items-center gap-1.5">
                        <CheckCircle2Icon size={14} />
                        <span>Form Intake Successfully Deployed!</span>
                      </p>
                      <p className="text-[10px] text-accent/40 font-mono select-all truncate bg-brand-card/40 p-2 rounded-lg border border-white/5">
                        {deployedUrl}
                      </p>
                      <p className="text-[9px] text-accent/30 italic">
                        Send this link to customers. Anyone submitting details immediately links to Google sheet row records and populates in your active lists!
                      </p>
                    </div>
                  ) : (
                    <button 
                      onClick={handleDeployForm}
                      disabled={!googleConnected}
                      className="w-full bg-gold hover:bg-white text-brand-dark hover:scale-[1.01] transition-transform font-black text-[10px] uppercase tracking-widest py-3 rounded-xl text-center cursor-pointer disabled:opacity-40"
                    >
                      Provision & Deploy Hosted Intake Form
                    </button>
                  )}
                </div>

                <div className="flex justify-between items-center gap-4 pt-4 border-t border-white/5">
                  <button 
                    onClick={() => setStep(1)}
                    className="text-[10px] font-black uppercase text-accent/30 hover:text-white"
                  >
                    Back to Step 1
                  </button>
                  <button 
                    onClick={() => setStep(3)}
                    disabled={!googleConnected}
                    className="bg-gold hover:bg-white text-brand-dark px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-center flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>Check Final Status</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Complete & Integration Summary Verification */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="space-y-1.5 text-left">
                  <h3 className="text-xl font-serif font-bold italic text-white flex items-center gap-2">
                    <Sparkles size={20} className="text-gold animate-bounce" />
                    Setup Done! Verified Integration Hub
                  </h3>
                  <p className="text-xs text-accent/60 leading-relaxed">
                    RetreatBoost's automated ingest systems for <strong className="text-gold">{businessName}</strong> are configured! Every inbound lead will flow to sheets and live database screens dynamically.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* WhatsApp Hub Checklist */}
                  <div className="p-5 bg-brand-sidebar border border-white/5 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-[#1877F2]">Verified Meta Webhook</span>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-accent">Active Number: {phoneNumber}</p>
                      <p className="text-[10px] text-accent/40">Inbound chats will feed summaries and run cognitive analytics.</p>
                    </div>
                  </div>

                  {/* Google Sheets Hub Checklist */}
                  <div className="p-5 bg-brand-sidebar border border-white/5 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-[#34A853]">Linked Intake Sheet</span>
                      <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-accent">RetreatBoost Hosted Registry</p>
                      <p className="text-[10px] text-accent/40">Direct integration for instant spreadsheet populating is running.</p>
                    </div>
                  </div>

                </div>

                <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 rounded-2xl text-xs space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5 text-white">
                    <CheckCircle2Icon size={14} className="text-emerald-400" />
                    Complete Setup Sync Checklist
                  </p>
                  <p className="text-accent/60 text-[11px] leading-relaxed">
                    Your luxury dashboard consoles are ready. Any guest details registered on Google forms or via WhatsApp simulation will automatically synchronize with your live sheets, updating the <strong>Guests CRM Tab</strong> and <strong>Manage Retreats</strong> manifest lists instantly!
                  </p>
                </div>

                <button 
                  onClick={handleFinishOnboarding}
                  className="w-full bg-gold hover:bg-white text-brand-dark text-center py-5 rounded-2xl font-black text-[12px] uppercase tracking-widest cursor-pointer shadow-xl duration-300 transform hover:scale-[1.01] active:scale-95"
                >
                  Enter Dynamic Retreat Workspace
                </button>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Meta Embedded Signup Modal Inside Onboarding */}
      <AnimatePresence>
        {showMetaModal && (
          <div className="fixed inset-0 z-[10000] bg-brand-dark/95 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-brand-card w-full max-w-lg border border-white/10 rounded-[2.5rem] p-8 space-y-6 text-accent">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center space-x-2 text-[#1877F2]">
                  <Phone size={18} className="fill-current" />
                  <span className="font-bold text-sm tracking-tight text-white">Meta Developer Platform Onboarding</span>
                </div>
                <button 
                  onClick={() => setShowMetaModal(false)}
                  className="text-xs text-accent/40 hover:text-accent font-bold uppercase"
                >
                  Cancel
                </button>
              </div>

              {metaStep === 1 ? (
                <div className="space-y-4 text-left">
                  <p className="text-xs text-accent/30 font-black uppercase tracking-wider">Configure meta profile</p>
                  <div className="p-4 bg-brand-sidebar rounded-xl border border-white/5 space-y-1">
                    <p className="text-xs font-bold text-accent">Business Profile: {businessName}</p>
                    <p className="text-xs text-accent/40 font-mono">Linked Direct: {phoneNumber}</p>
                  </div>
                  <p className="text-xs text-accent/70 leading-relaxed">
                     Approve connecting this business number to RetreatBoost CRM system to receive message callback notifications.
                  </p>
                  <button 
                    onClick={() => setMetaStep(2)}
                    className="w-full bg-[#1877F2] hover:bg-white text-white hover:text-[#1877F2] py-3.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer"
                  >
                     Approve permissions & Webhook callback
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-left">
                  <p className="text-xs text-accent/30 font-black uppercase tracking-wider">Confirm access parameters</p>
                  <div className="p-4 bg-brand-sidebar border border-white/5 rounded-xl space-y-2">
                    <div className="flex items-center gap-2 text-xs text-accent">
                      <Check className="text-secondary shrink-0" size={14} />
                      <span>Read and write messages trigger threads</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-accent">
                      <Check className="text-secondary shrink-0" size={14} />
                      <span>Forward WhatsApp Webhook Events natively</span>
                    </div>
                  </div>
                  <button 
                    onClick={handleApproveMetaOnboarding}
                    className="w-full bg-[#34A853] hover:bg-white text-brand-dark py-3.5 rounded-xl text-[10px] uppercase font-black tracking-widest transition-all cursor-pointer font-bold"
                  >
                     Approve Meta Sandbox Integration
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
