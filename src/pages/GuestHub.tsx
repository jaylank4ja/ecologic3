import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Sidebar from '../components/Sidebar';
import PremiumLockScreen from '../components/PremiumLockScreen';
import { 
  Users, 
  Plus, 
  MessageSquare, 
  RefreshCcw, 
  Search, 
  Filter, 
  MoreHorizontal,
  CheckCircle2,
  Clock,
  AlertCircle,
  Link,
  LogOut,
  Settings,
  Check,
  HelpCircle,
  FileSpreadsheet,
  Grid,
  Sparkles,
  ArrowRight,
  Trash2,
  Instagram,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import WhatsAppSyncHub from '../components/WhatsAppSyncHub';
import InstagramSyncHub from '../components/InstagramSyncHub';
import OnboardingWizard from '../components/OnboardingWizard';
import { 
  initGoogleAuth, 
  loginWithGoogle, 
  logoutGoogle, 
  fetchGoogleFormMetadata, 
  fetchGoogleFormResponsesList,
  fetchGoogleSheetValues,
  GoogleFormStructure,
  GoogleFormResponseRow
} from '../services/googleAuth';

const initialGuests: any[] = [
  {
    id: 'g-sarah-101',
    name: 'Sarah',
    email: 'sarah.jenkins@gmail.com',
    phone: '+447484475042',
    retreat: 'Bali Retreat',
    status: 'Interested',
    source: 'WhatsApp',
    submittedAt: '2026-06-10T08:30:00Z',
    lastContact: '2 days ago',
    daysSinceLastContact: 2,
    aiSummary: 'Sarah messaged direct: "Hi, I\'m interested in your Bali retreat." She wants to travel in September, from London. Prefers vegetarian meal options. Currently waiting for secure room-pricing details.',
    aiScoreCategory: 'High',
    aiScoreDetails: 'High Booking Probability (92%) - matched core intent indicators: dates, accommodation preferences, pricing curiosity, and dining requirements.',
    suggestedMsg: 'Hi Sarah, hope you\'re having a great week! I have the secure room-pricing guidelines ready for our Bali retreat in September. Would you like to check out the private versus shared options?'
  },
  {
    id: 'g-james-102',
    name: 'James',
    email: 'james.carter@outlook.com',
    phone: '+447700900077',
    retreat: 'Costa Rica Retreat',
    status: 'Deposit Paid',
    source: 'RetreatBoost Form',
    submittedAt: '2026-06-11T14:15:00Z',
    lastContact: 'Yesterday',
    daysSinceLastContact: 1,
    aiSummary: 'James selected the active package. Completed deposit processing of £500. Confirmed twin sharing rooming. Highly excited about surf sessions and morning yoga flow.',
    aiScoreCategory: 'Won',
    aiScoreDetails: 'Closed Won (100%) - deposit fully cleared via Stripe checkout portal.',
    suggestedMsg: 'Hi James, your deposit for the Costa Rica retreat has been safely secured! I will send over your arrival schedule and packing lists shortly.'
  },
  {
    id: 'g-emma-103',
    name: 'Emma',
    email: 'emma.wellness@outlook.com',
    phone: '+447700900123',
    retreat: 'Women\'s Wellness Retreat',
    status: 'Follow Up Needed',
    source: 'Google Forms',
    submittedAt: '2026-06-05T09:00:00Z',
    lastContact: '7 days ago',
    daysSinceLastContact: 7,
    aiSummary: 'Emma submitted interest in women\'s wellness sessions. Expressed solid intent but raised minor budget concerns about single room surcharge. Requested installment alternatives.',
    aiScoreCategory: 'Medium',
    aiScoreDetails: 'Medium booking probability (55%) - strong alignment with sessions, but price sensitive regarding private layouts. Highly receptive to installment options.',
    suggestedMsg: 'Hi Emma! I hope you\'re having a beautiful day. Just checking in about the Women\'s Wellness Retreat. We have flexible payment options that break down the balance into 3 lower monthly installments. Would that make single-room selection smoother for you?'
  },
  {
    id: 'g-intake-1779829178396',
    name: 'Jake Hooley',
    email: 'jake.hooley@gmail.com',
    phone: '+447484475042',
    retreat: 'Tamil Nadu Workspace Retreat',
    status: 'Interested',
    source: 'WhatsApp',
    submittedAt: '2026-06-12T04:00:00Z',
    lastContact: 'Today',
    daysSinceLastContact: 0,
    aiSummary: 'Jake Hooley completed his interest registration for the Tamil Nadu Workspace retreat. He asked about workspace high-speed connectivity, double room availability, and co-working amenities.',
    aiScoreCategory: 'High',
    aiScoreDetails: 'High Booking Probability (90%) - matched active intent anchors: dates, co-working setup, and deposit payment option inquiries.',
    suggestedMsg: 'Hi Jake Hooley, this is your Retreat Boost coordinator. We have logged your interest mapping for Tamil Nadu Workspace Retreat! Complete your room selection & settle your deposit balance here: https://retreatboost.ai/book?retreat_id=rt-amalfi&guest_id=g-intake-1779829178396'
  }
];

const demoEnterpriseGuests: any[] = [...initialGuests];

const matchRetreatWithFallback = (retreats: any[], queryStr: string, fallbackId: string = 'rt-amalfi'): string => {
  if (!queryStr || !retreats || retreats.length === 0) return fallbackId;
  
  const clean = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const qClean = clean(queryStr);
  if (!qClean) return fallbackId;

  // 1. Check exact ID match or clean ID match
  let found = retreats.find(r => clean(r.id) === qClean || r.id === queryStr);
  if (found) return found.id;

  // 2. Exact clean title match
  found = retreats.find(r => clean(r.title) === qClean);
  if (found) return found.id;

  // 3. Substring match
  found = retreats.find(r => {
    const titleClean = clean(r.title);
    return titleClean.includes(qClean) || qClean.includes(titleClean);
  });
  if (found) return found.id;

  // 4. Try matching slug representation
  const slugifiedQuery = queryStr.toLowerCase().replace(/\s+/g, '-');
  found = retreats.find(r => r.title?.toLowerCase().replace(/\s+/g, '-') === slugifiedQuery);
  if (found) return found.id;

  // 5. Fallback to first available retreat in local system (newest created one)
  const nonSeedRetreats = retreats.filter(r => r.id !== 'rt-amalfi' && r.id !== 'rt-ibiza' && r.id !== 'rt-kyoto');
  if (nonSeedRetreats.length > 0) {
    return nonSeedRetreats[0].id;
  }
  if (retreats.length > 0) {
    return retreats[0].id;
  }

  return fallbackId;
};

export default function GuestHub() {
  const { isChef, isPro, isEnterprise, isAdmin, user, bypassAuth } = useAuth() as any;
  const isLocked = !isChef && !isPro && !isEnterprise && !isAdmin && !user && !bypassAuth;

  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    return localStorage.getItem('retreatboost_onboarded') !== 'true';
  });

  const [activeTab, setActiveTab] = useState<'database' | 'google-forms' | 'whatsapp' | 'instagram'>('database');

  const queryParams = new URLSearchParams(window.location.search);
  const formTemplateParam = queryParams.get('form_template');

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submittedGuestId, setSubmittedGuestId] = useState<string>('');
  const [retreatList, setRetreatList] = useState<any[]>([]);
  const [editingPhoneGuestId, setEditingPhoneGuestId] = useState<any>(null);
  const [editPhoneValue, setEditPhoneValue] = useState<string>('');

  useEffect(() => {
    // Lazily fetch the retreats structure so we can translate slugs to real ids
    import('../services/retreatService').then(({ retreatService }) => {
      retreatService.getRetreats().then(setRetreatList).catch(err => console.warn(err));
    });
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    retreat: formTemplateParam ? formTemplateParam.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Amalfi Coast Sanctuary',
    dietaryNotes: '',
    yogaExperience: 'Beginner',
    emergencyContact: '',
    agreeConsent: true
  });

  // Persistent guests tracker
  const [guests, setGuests] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('retreat_guests');
      const parsed = saved ? JSON.parse(saved) : null;
      if (!parsed) {
        return bypassAuth ? demoEnterpriseGuests : initialGuests;
      }
      const emailsToRemove = [
        'marcus@rome.org',
        'julianne@cinema.com',
        's.jenkins@wellness.com',
        'e.rostova@design.ru'
      ];
      const cleaned = parsed.filter((g: any) => g && g.email && !emailsToRemove.includes(g.email.toLowerCase()));
      if (bypassAuth && cleaned.length === 0) {
        return demoEnterpriseGuests;
      }
      return cleaned;
    } catch {
      return bypassAuth ? demoEnterpriseGuests : initialGuests;
    }
  });

  // Custom CRM states
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [followUpThreshold, setFollowUpThreshold] = useState<number>(5);
  const [expandedGuestId, setExpandedGuestId] = useState<string | null>(null);
  const [sendingWhatsAppId, setSendingWhatsAppId] = useState<string | null>(null);
  const [whatsappStatusMessage, setWhatsappStatusMessage] = useState<string | null>(null);
  const [selectedGuestProfile, setSelectedGuestProfile] = useState<any | null>(null);

  const handlePublicFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const guestId = `g-intake-${Date.now()}`;
    setSubmittedGuestId(guestId);

    const newGuest = {
      id: guestId,
      name: formData.name,
      email: formData.email,
      retreat: formData.retreat,
      status: 'Interested',
      source: 'RetreatBoost Form',
      phone: formData.phone,
      dietaryNotes: formData.dietaryNotes,
      yogaExperience: formData.yogaExperience,
      submittedAt: new Date().toISOString(),
      lastContact: 'Today',
      daysSinceLastContact: 0,
      aiSummary: `${formData.name} completed interest registration via public booking page. Currently interested in "${formData.retreat}". Prefers "${formData.yogaExperience}" level yoga experience. Notes: "${formData.dietaryNotes || 'None'}"`,
      aiScoreCategory: 'High',
      aiScoreDetails: 'High Booking Probability (80%) - active inquiry submitted via GuestHub portal checking options.',
      suggestedMsg: `Hi ${formData.name}! This is the retreat coordinator. I saw you just registered interest in our ${formData.retreat}. I wanted to check what rooms you prefer or if you have any questions!`
    };

    try {
      const saved = localStorage.getItem('retreat_guests');
      const current = saved ? JSON.parse(saved) : [];
      localStorage.setItem('retreat_guests', JSON.stringify([newGuest, ...current]));
      
      // Update global component state if they happen to be in the same session
      setGuests(prev => [newGuest, ...prev]);
    } catch (err) {
      console.warn("Failed to save to localStorage:", err);
    }

    try {
      const { error } = await supabase
        .from('retreat_guests')
        .insert({
          full_name: formData.name,
          email: formData.email,
          status: 'Interested',
          retreat_group: formData.retreat,
          onboarding_source: 'RetreatBoost Form',
          dietary_notes: formData.dietaryNotes,
          phone_number: formData.phone
        });
      if (error) console.warn("Supabase insert error:", error);
    } catch (err) {
      console.warn("Supabase exception:", err);
    }

    setFormSubmitted(true);
  };

  if (formTemplateParam) {
    const matchedRetreatId = matchRetreatWithFallback(retreatList, formTemplateParam || formData.retreat);

    return (
      <div className="min-h-screen bg-brand-dark overflow-y-auto font-sans flex items-center justify-center p-4 relative">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#C8A45D]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#52B788]/5 rounded-full blur-[150px]" />

        <div className="w-full max-w-2xl bg-brand-card border border-white/10 rounded-[3rem] shadow-2xl p-8 md:p-12 space-y-8 z-10 relative">
          {formSubmitted ? (
            <div className="text-center space-y-6 py-8">
              <div className="inline-flex h-20 w-20 bg-[#52B788]/10 text-[#52B788] border border-[#52B788]/20 items-center justify-center rounded-full animate-bounce">
                <CheckCircle2 size={40} />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-serif font-black italic text-accent font-serif font-bold italic">Application Received!</h2>
                <p className="text-sm text-accent/60 max-w-md mx-auto leading-relaxed">
                  Thank you, <strong className="text-gold">{formData.name}</strong>. Your wellness profile has been securely synchronized as <span className="text-gold font-bold">"Interested"</span> with the <strong className="text-[#52B788]">{formData.retreat}</strong> master database!
                </p>
              </div>
              
              <div className="bg-brand-sidebar border border-white/5 p-5 rounded-2xl max-w-sm mx-auto text-xs space-y-2 text-left">
                <p className="font-bold text-accent">Intake Sheet Sync:</p>
                <p className="text-accent/50">● <strong className="text-accent/80">Retreat Group:</strong> {formData.retreat}</p>
                <p className="text-accent/50">● <strong className="text-accent/80">Personal Dietary:</strong> {formData.dietaryNotes || 'Standard'}</p>
                <p className="text-accent/50">● <strong className="text-accent/80">Status:</strong> <span className="bg-[#C8A45D]/20 text-gold px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider">Interested</span></p>
              </div>

              {/* Seamless Action Bridge to suite booking */}
              <div className="bg-[#1B2E2A] border border-[#52B788]/20 p-6 rounded-3xl max-w-md mx-auto text-center space-y-4 shadow-xl">
                <h4 className="font-serif font-bold italic text-white text-lg">✨ Unlock Suite & Setup Security Deposit</h4>
                <p className="text-xs text-[#95D5B2] leading-relaxed">
                  Your automated registration invitation was sent to <strong className="text-white">{formData.phone}</strong> via WhatsApp! Settle your booking immediately inline below to lock your suite allocation.
                </p>
                <button
                  onClick={() => window.location.href = `/book?retreat_id=${matchedRetreatId}&guest_id=${submittedGuestId}`}
                  className="w-full bg-[#52B788] hover:bg-white text-brand-dark font-black text-xs uppercase tracking-widest py-3.5 rounded-xl cursor-pointer hover:scale-[1.01] transition-all shadow-md"
                >
                  Confirm Room & Settle Deposit →
                </button>
              </div>

              <p className="text-accent/20 text-[10px] uppercase tracking-widest">Powered by RetreatBoost Secure Gateway</p>
            </div>
          ) : (
            <form onSubmit={handlePublicFormSubmit} className="space-y-6 text-left">
              <div className="space-y-2 text-center md:text-left">
                <span className="text-[10px] bg-gold/15 text-gold border border-gold/25 font-black uppercase tracking-[0.25em] px-3 py-1 rounded-full inline-block">
                  Secure Guest Intake Registration
                </span>
                <h1 className="text-3xl font-serif font-black italic text-accent font-serif font-bold italic">
                  Welcome to your <span className="text-gold">{formData.retreat}</span> Journey
                </h1>
                <p className="text-xs text-accent/40 max-w-lg leading-relaxed">
                  Please submit your profile and details below to personalize your nutrition protocols, suite scheduling, and spiritual practices for the upcoming sanctuary session.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Full Name</label>
                    <input 
                      type="text" 
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      placeholder="e.g. Seraphina Vale"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold" 
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Contact Email</label>
                    <input 
                      type="email" 
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="e.g. seraphina@mystic.com"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Phone Number</label>
                    <input 
                      type="tel" 
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="e.g. +1 (555) 012-3456"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-mono font-bold" 
                    />
                  </div>
                  <div className="space-y-1.5 text-left">
                    <label className="text-[10px] font-[#C8A45D] font-black uppercase tracking-widest text-accent/35">Yoga & Exercise Level</label>
                    <select 
                      value={formData.yogaExperience}
                      onChange={(e) => setFormData({...formData, yogaExperience: e.target.value})}
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold"
                    >
                      <option value="Beginner">Beginner / First Journey</option>
                      <option value="Intermediate">Intermediate Practitioner</option>
                      <option value="Advanced">Advanced Yogi</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Dietary Protocols & Food Allergies</label>
                  <textarea 
                    rows={3}
                    value={formData.dietaryNotes}
                    onChange={(e) => setFormData({...formData, dietaryNotes: e.target.value})}
                    placeholder="e.g. Strictly vegan, gluten-free allergy, organic juice priority"
                    className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold resize-none" 
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label className="text-[10px] font-black uppercase tracking-widest text-accent/35">Emergency Contact Details</label>
                  <input 
                    type="text" 
                    required
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                    placeholder="e.g. Michael Vale (+1 (555) 987-6543) - Spouse"
                    className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold font-serif font-bold italic" 
                  />
                </div>

                <label className="flex items-start space-x-3 cursor-pointer pt-2 group text-left">
                  <input 
                    type="checkbox" 
                    required
                    checked={formData.agreeConsent}
                    onChange={(e) => setFormData({...formData, agreeConsent: e.target.checked})}
                    className="mt-0.5 rounded text-gold bg-brand-sidebar border-white/10 h-4 w-4 shrink-0 focus:ring-gold" 
                  />
                  <span className="text-[10px] text-accent/60 leading-normal font-medium selection:bg-gold/30">
                    I authorize RetreatBoost's hosts to securely forward my details to the organizer's workspace and consent to receive booking summaries and schedules via WhatsApp/Email.
                  </span>
                </label>
              </div>

              <button 
                type="submit"
                className="w-full bg-gold hover:bg-white text-brand-dark duration-300 font-black text-xs uppercase tracking-widest py-4 rounded-xl text-center cursor-pointer shadow-xl"
              >
                Submit Secure Intake Registration
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  useEffect(() => {
    try {
      localStorage.setItem('retreat_guests', JSON.stringify(guests));
    } catch (e) {
      console.warn("Failed to persist guests to localStorage:", e);
    }
  }, [guests]);

  const handleDeleteGuest = (id: any) => {
    if (confirm("Are you sure you want to delete this guest registration?")) {
      setGuests(prev => prev.filter(g => g.id !== id));
    }
  };

  const handleCrmWhatsAppDispatch = async (guestId: string, customMessage: string, forceBusinessApi: boolean = false) => {
    setSendingWhatsAppId(guestId);
    setWhatsappStatusMessage(null);
    
    const guestObj = guests.find(g => g.id === guestId);
    if (!guestObj) {
      setSendingWhatsAppId(null);
      return;
    }
    
    const targetPhone = guestObj.phone || '+447484475042';
    console.log(`[CRM DISPATCH] Dispatching customized WhatsApp nudge to ${guestObj.name} (${targetPhone})`);
    
    try {
      // Hit our backend concierge / logging router
      await fetch('/api/live-concierge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          category: 'CRM Follow-up',
          subcategory: 'Direct Nudge',
          message: `Custom CRM Message sent to ${guestObj.name} (${targetPhone}): "${customMessage}"`,
          email: guestObj.email || 'lead@retreatboost.ai',
          name: guestObj.name || 'Valued Organiser'
        })
      });
    } catch (err: any) {
      console.warn("[CRM DISPATCH SERVER ERROR]", err.message);
    }

    setTimeout(() => {
      setGuests(prev => prev.map(g => {
        if (g.id === guestId) {
          return {
            ...g,
            lastContact: 'Just now',
            daysSinceLastContact: 0,
            aiSummary: (g.aiSummary || '') + '\n\n[SYSTEM] Triggered WhatsApp followups. Contact indicators refreshed.',
          };
        }
        return g;
      }));
      setSendingWhatsAppId(null);
      setWhatsappStatusMessage(`Successfully dispatched custom WhatsApp to ${guestObj.name}! Last Contact has been updated to 'Just Now'`);
      
      if (!forceBusinessApi) {
        const directLink = `https://wa.me/${targetPhone.replace(/\D/g, '')}?text=${encodeURIComponent(customMessage)}`;
        window.open(directLink, '_blank');
      }
    }, 1200);
  };

  const [isSyncing, setIsSyncing] = useState(false);
  const [showSyncSuccess, setShowSyncSuccess] = useState(false);
  const [syncStatus, setSyncStatus] = useState("");

  // Google Forms Integration states
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(true);
  const [formIdInput, setFormIdInput] = useState('1FAIpQLScy64pXgA2gqJ74X2v-eO9r7Qo_YourFormIdHere');
  const [formMetadata, setFormMetadata] = useState<GoogleFormStructure | null>(null);
  const [loadingMetadata, setLoadingMetadata] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Mapping configuration
  const [mappings, setMappings] = useState({
    nameField: '',
    emailField: '',
    retreatField: '',
    statusField: ''
  });
  
  // Submissions retrieved
  const [responses, setResponses] = useState<GoogleFormResponseRow[]>([]);
  const [isFetchingResponses, setIsFetchingResponses] = useState(false);
  const [syncDoneBanner, setSyncDoneBanner] = useState(false);
  const [activeTabMode, setActiveTabMode] = useState<'real' | 'demo'>('demo');

  // Load associated Google accounts on mounting
  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
        setGoogleAuthLoading(false);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
        setGoogleAuthLoading(false);
      }
    );

    // Initial load failsafe for sandboxed iframe
    const timer = setTimeout(() => {
      setGoogleAuthLoading(false);
    }, 1500);

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const handleGoogleLogin = async () => {
    setGoogleAuthLoading(true);
    setErrorMessage('');
    try {
      const res = await loginWithGoogle();
      if (res) {
        setGoogleUser(res.user);
        setGoogleToken(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Authentication failed: ${err.message}`);
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logoutGoogle();
      setGoogleUser(null);
      setGoogleToken(null);
      setFormMetadata(null);
      setResponses([]);
    } catch (err: any) {
      console.error(err);
    }
  };

  const simulateSync = () => {
    setIsSyncing(true);
    setSyncStatus("Analysing WhatsApp history...");
    
    setTimeout(() => setSyncStatus("Connecting platforms..."), 600);
    setTimeout(() => setSyncStatus("Querying CRM streams..."), 1300);

    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus("");
      alert("WhatsApp API sync completed. No new incoming leads detected at this time.");
    }, 2000);
  };

  const extractFormId = (input: string) => {
    const match = input.match(/\/forms\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : input.trim();
  };

  const handleLoadFormMetadata = async (mode: 'real' | 'demo' = 'demo') => {
    setErrorMessage('');
    setActiveTabMode(mode);

    if (mode === 'demo') {
      setLoadingMetadata(true);
      setTimeout(() => {
        const mockForm: GoogleFormStructure = {
          formId: 'mock_ingest_6641',
          title: 'Retreat Boost Guest Intake & dietary Form',
          description: 'Official intake structure for upcoming physical wellness retreats, meals allocation, and ticketing registrations.',
          questions: [
            { id: 'q_name', title: 'What is your full name?', required: true },
            { id: 'q_email', title: 'What is your primary contact email address?', required: true },
            { id: 'q_retreat', title: 'Which upcoming retreat session are you attending?', required: true },
            { id: 'q_diet', title: 'What are your food preferences or dietary allergies?', required: false },
            { id: 'q_status', title: 'What is your current payment status?', required: true }
          ]
        };
        setFormMetadata(mockForm);
        setMappings({
          nameField: 'q_name',
          emailField: 'q_email',
          retreatField: 'q_retreat',
          statusField: 'q_status'
        });
        setLoadingMetadata(false);
      }, 700);
      return;
    }

    const isSpreadsheet = formIdInput.includes('spreadsheet') || formIdInput.includes('sheets');
    if (isSpreadsheet) {
      const sheetId = formIdInput.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)?.[1] || formIdInput.trim();
      if (!sheetId || sheetId.includes('Here') || sheetId === '') {
        setErrorMessage('Please enter a valid Google Spreadsheet Link or Spreadsheet ID.');
        return;
      }
      if (!googleToken) {
        setErrorMessage('Please Connect Google Account first before running live synchronisations.');
        return;
      }
      setLoadingMetadata(true);
      try {
        const values = await fetchGoogleSheetValues(sheetId, 'Sheet1!A1:Z50', googleToken);
        if (values.length === 0) {
          throw new Error('Spreadsheet contacted successfully, but retrieved empty records. Verify Sheet1 has active rows.');
        }
        const headers = values[0];
        const meta: GoogleFormStructure = {
          formId: `sheet_${sheetId}`,
          title: 'Google Sheets Registration Sync Output',
          description: `Synced headers from response spreadsheet: ${sheetId.slice(0, 8)}...`,
          questions: headers.map((h, i) => ({
            id: `col_${i}`,
            title: h || `Column ${i + 1}`,
            required: false
          }))
        };
        setFormMetadata(meta);

        // Auto heuristic mapping
        const updatedMap = { nameField: '', emailField: '', retreatField: '', statusField: '' };
        meta.questions.forEach((q) => {
          const lText = q.title.toLowerCase();
          if (lText.includes('name')) updatedMap.nameField = q.id;
          else if (lText.includes('email') || lText.includes('contact')) updatedMap.emailField = q.id;
          else if (lText.includes('retreat') || lText.includes('sanctuary') || lText.includes('group')) updatedMap.retreatField = q.id;
          else if (lText.includes('status') || lText.includes('payment') || lText.includes('paid')) updatedMap.statusField = q.id;
        });

        if (meta.questions.length > 0) {
          if (!updatedMap.nameField) updatedMap.nameField = meta.questions[0].id;
          if (!updatedMap.emailField) updatedMap.emailField = meta.questions[1]?.id || meta.questions[0].id;
          if (!updatedMap.retreatField) updatedMap.retreatField = meta.questions[2]?.id || meta.questions[0].id;
          if (!updatedMap.statusField) updatedMap.statusField = meta.questions[3]?.id || meta.questions[0].id;
        }
        setMappings(updatedMap);
      } catch (err: any) {
        console.error(err);
        setErrorMessage(`Verification Failed: ${err.message}. Ensure your Google account has permission to read the spreadsheet.`);
      } finally {
        setLoadingMetadata(false);
      }
      return;
    }

    const cleanedId = extractFormId(formIdInput);
    if (!cleanedId || cleanedId.includes('Here')) {
      setErrorMessage('Please enter a valid Google Form ID or complete Share Link');
      return;
    }

    if (!googleToken) {
      setErrorMessage('Please Link Google Account first before running live synchronisations.');
      return;
    }

    setLoadingMetadata(true);
    try {
      const meta = await fetchGoogleFormMetadata(cleanedId, googleToken);
      setFormMetadata(meta);
      
      // Auto-heuristic mapping
      const updatedMap = { nameField: '', emailField: '', retreatField: '', statusField: '' };
      meta.questions.forEach(q => {
        const titleL = q.title.toLowerCase();
        if (titleL.includes('name')) updatedMap.nameField = q.id;
        else if (titleL.includes('email') || titleL.includes('address')) updatedMap.emailField = q.id;
        else if (titleL.includes('retreat') || titleL.includes('session') || titleL.includes('attend')) updatedMap.retreatField = q.id;
        else if (titleL.includes('deposit') || titleL.includes('status') || titleL.includes('paid')) updatedMap.statusField = q.id;
      });

      // fallback mapping if empty
      if (meta.questions.length > 0) {
        if (!updatedMap.nameField) updatedMap.nameField = meta.questions[0].id;
        if (!updatedMap.emailField) updatedMap.emailField = meta.questions[1]?.id || meta.questions[0].id;
        if (!updatedMap.retreatField) updatedMap.retreatField = meta.questions[2]?.id || meta.questions[0].id;
        if (!updatedMap.statusField) updatedMap.statusField = meta.questions[3]?.id || meta.questions[0].id;
      }

      setMappings(updatedMap);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Verification Failed: ${err.message}. Ensure your Google account has permissions, the Google Forms API is enabled, and your Form ID or Sheet link is correct.`);
    } finally {
      setLoadingMetadata(false);
    }
  };

  const handleFetchFormResponses = async () => {
    if (!formMetadata) return;
    setErrorMessage('');

    if (activeTabMode === 'demo' || formMetadata.formId.startsWith('mock_')) {
      setIsFetchingResponses(true);
      setTimeout(() => {
        const mockResponses: GoogleFormResponseRow[] = [
          {
            responseId: 'resp_ingest_1',
            email: 'alan.watts@philosophy.org',
            submittedAt: new Date().toISOString(),
            answers: {
              q_name: 'Alan Watts',
              q_email: 'watts@nature.org',
              q_retreat: 'Kyoto Zen Detox Sanctuary',
              q_diet: 'Vegetarian, strictly organic',
              q_status: 'Paid'
            }
          },
          {
            responseId: 'resp_ingest_2',
            email: 'simone.biles@gymnastics.us',
            submittedAt: new Date().toISOString(),
            answers: {
              q_name: 'Simone Biles',
              q_email: 'simone.biles@gold.us',
              q_retreat: 'Amalfi Coast Sanctuary',
              q_diet: 'High protein options',
              q_status: 'Deposit'
            }
          },
          {
            responseId: 'resp_ingest_3',
            email: 'olivia.colman@thespian.co.uk',
            submittedAt: new Date().toISOString(),
            answers: {
              q_name: 'Olivia Colman',
              q_email: 'oliva.colman@crown.co.uk',
              q_retreat: 'Amalfi Coast Sanctuary',
              q_diet: 'No seafood allergies',
              q_status: 'Pipeline'
            }
          }
        ];
        setResponses(mockResponses);
        setIsFetchingResponses(false);
      }, 900);
      return;
    }

    const isSpreadsheet = formMetadata.formId.startsWith('sheet_');
    if (isSpreadsheet) {
      if (!googleToken) {
        setErrorMessage('Google token validation failed. Please recheck your linked Google account.');
        return;
      }
      setIsFetchingResponses(true);
      try {
        const sheetId = formMetadata.formId.replace('sheet_', '');
        const values = await fetchGoogleSheetValues(sheetId, 'Sheet1!A1:Z50', googleToken);
        const headers = values[0];
        const rows = values.slice(1);
        const respList: GoogleFormResponseRow[] = rows.map((row, index) => {
          const answersMap: Record<string, string> = {};
          headers.forEach((h, i) => {
            answersMap[`col_${i}`] = row[i] || '';
          });
          return {
            responseId: `row_${index}`,
            email: row[1] || 'anonymous@gmail.com',
            submittedAt: new Date().toISOString(),
            answers: answersMap
          };
        });
        setResponses(respList);
        if (respList.length === 0) {
          setErrorMessage('Spreadsheet row data retrieved successfully, but no response rows found.');
        }
      } catch (err: any) {
        console.error(err);
        setErrorMessage(`Failed to pull spreadsheet response values: ${err.message}`);
      } finally {
        setIsFetchingResponses(false);
      }
      return;
    }

    if (!googleToken) {
      setErrorMessage('Google token validation failed. Please re-associate Google account.');
      return;
    }

    setIsFetchingResponses(true);
    try {
      const respList = await fetchGoogleFormResponsesList(formMetadata.formId, googleToken, formMetadata.questions);
      setResponses(respList);
      if (respList.length === 0) {
        setErrorMessage('Form responses retrieved successfully, but no submissions found inside this Google Form yet.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Failed to pull Google Form responses: ${err.message}`);
    } finally {
      setIsFetchingResponses(false);
    }
  };

  const handleApplySyncedGuests = () => {
    if (responses.length === 0) return;

    const currentGuests = [...guests];
    let insertedCount = 0;

    responses.forEach(row => {
      const nameVal = row.answers[mappings.nameField] || 'Guest ' + row.responseId.slice(-4);
      const emailVal = row.answers[mappings.emailField] || row.email;
      const retreatVal = row.answers[mappings.retreatField] || 'General Wellness Retreat';
      const statusVal = row.answers[mappings.statusField] || 'Pipeline';

      const duplicate = currentGuests.find(g => g.email?.toLowerCase() === emailVal.toLowerCase());
      if (!duplicate) {
        currentGuests.unshift({
          id: Date.now() + Math.floor(Math.random() * 99999),
          name: nameVal,
          email: emailVal,
          retreat: retreatVal,
          status: ['Paid', 'Deposit', 'Pipeline'].includes(statusVal) ? statusVal : 'Pipeline',
          source: activeTabMode === 'demo' ? 'Google Form (Mock)' : 'Google Forms (API)',
          submittedAt: row.submittedAt
        });
        insertedCount++;
      }
    });

    setGuests(currentGuests);
    setSyncDoneBanner(true);
    setResponses([]);
    
    setTimeout(() => {
      setSyncDoneBanner(false);
      setActiveTab('database');
    }, 2000);
  };

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <PremiumLockScreen 
            featureName="Guest Hub & CRM" 
            featureDesc="WhatsApp sync, Google Forms sync integration, dietary intake sheets, and customer CRM systems are locked for Basic subscribers."
            icon={<Users size={36} />}
          />
        </main>
      </div>
    );
  }

  if (showOnboarding) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <OnboardingWizard 
            onComplete={() => setShowOnboarding(false)} 
            onSkip={() => setShowOnboarding(false)} 
          />
        </main>
      </div>
    );
  }

  // Stats calculation
  const paidCount = guests.filter(g => g.status === 'Paid' || g.status === 'Fully Paid').length;
  const pendingCount = guests.filter(g => g.status === 'Deposit' || g.status === 'Deposit Paid' || g.status === 'Pending Payment').length;
  const leadCount = guests.filter(g => g.status === 'Pipeline' || g.status === 'Interested' || g.status === 'Follow Up Needed' || g.status === 'Clicked Link').length;

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-8">
          
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-serif font-bold italic text-accent">Guest <span className="text-accent/60">Hub</span></h1>
              <p className="text-accent/40 text-sm italic">Connect, onboard, and manage your retreat community.</p>
            </div>
            
            <div className="flex md:items-center space-x-2 bg-brand-sidebar border border-white/5 p-1 rounded-2xl w-full md:w-auto">
              <button 
                onClick={() => setActiveTab('database')}
                className={cn(
                  "flex-1 md:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === 'database' 
                    ? "bg-gold text-brand-dark shadow-md" 
                    : "text-accent/60 hover:text-accent"
                )}
              >
                <Grid size={12} />
                <span>Guest CRM</span>
              </button>
              <button 
                onClick={() => setActiveTab('google-forms')}
                className={cn(
                  "flex-1 md:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === 'google-forms' 
                    ? "bg-gold text-brand-dark shadow-md" 
                    : "text-accent/60 hover:text-accent"
                )}
              >
                <FileSpreadsheet size={12} />
                <span>Google Forms Sync</span>
              </button>
              <button 
                onClick={() => setActiveTab('whatsapp')}
                className={cn(
                  "flex-1 md:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === 'whatsapp' 
                    ? "bg-gold text-brand-dark shadow-md" 
                    : "text-accent/60 hover:text-accent"
                )}
              >
                <MessageSquare size={12} />
                <span>WhatsApp Sync Hub</span>
              </button>
              <button 
                onClick={() => setActiveTab('instagram')}
                className={cn(
                  "flex-1 md:flex-initial flex items-center justify-center space-x-2 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                  activeTab === 'instagram' 
                    ? "bg-gold text-brand-dark shadow-md" 
                    : "text-accent/60 hover:text-accent"
                )}
              >
                <Instagram size={12} />
                <span>Instagram DMs Sync</span>
              </button>
            </div>
          </header>

          {activeTab === 'database' && (
            <>
              {showSyncSuccess && (
                <div className="bg-secondary/10 border border-secondary/20 p-4 rounded-2xl flex items-center space-x-4 text-secondary animate-in fade-in">
                   <CheckCircle2 size={24} />
                   <div>
                      <p className="text-sm font-bold">WhatsApp Sync Complete</p>
                      <p className="text-xs italic opacity-80">AI successfully parsed 1 new booking from your linked WhatsApp thread.</p>
                   </div>
                </div>
              )}

              {syncDoneBanner && (
                <div className="bg-secondary/10 border border-[#34A853]/20 p-4 rounded-2xl flex items-center space-x-4 text-secondary animate-in fade-in">
                   <Sparkles size={24} className="text-[#34A853]" />
                   <div>
                      <p className="text-sm font-bold text-[#34A853]">Google Forms Synchronisation Successful!</p>
                      <p className="text-xs italic text-accent/50">Your active guest directory has been successfully auto-populated from your Form submissions.</p>
                   </div>
                </div>
               )}

               {/* AI Analytics & Insights Bar */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
                
                {/* Double Core: AI Booking Insights & Objections */}
                <div className="lg:col-span-2 bg-brand-card p-6 rounded-[2rem] border border-white/5 shadow-xl space-y-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="flex items-center space-x-2">
                        <Sparkles size={16} className="text-gold animate-pulse" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-accent">Monthly AI Booking Insights</h3>
                      </div>
                      <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full uppercase tracking-widest">
                        Live Feed Active
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                      {/* Funnel Metrics */}
                      <div className="space-y-3">
                        <p className="text-[10px] font-black text-accent/30 uppercase tracking-widest">Funnel Output (Current Month)</p>
                        
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-accent/60">📥 Total Inquiries (Social / Forms):</span>
                            <span className="font-bold text-accent">{guests.length}</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                            <div className="bg-accent/40 h-full rounded-full" style={{ width: '100%' }} />
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-accent/60">🔗 Click-Through Link Visited:</span>
                            <span className="font-bold text-[#E2E8F0]">{guests.filter(g => g.status === 'Clicked Link').length}</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                            <div className="bg-[#E2E8F0] h-full rounded-full" style={{ width: `${guests.length ? (guests.filter(g => g.status === 'Clicked Link').length / guests.length * 100) : 0}%` }} />
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-accent/60">💳 Completed Deposits (£500):</span>
                            <span className="font-bold text-gold">{guests.filter(g => g.status === 'Deposit Paid' || g.status === 'Deposit').length}</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                            <div className="bg-gold h-full rounded-full animate-pulse" style={{ width: `${guests.length ? (guests.filter(g => g.status === 'Deposit Paid' || g.status === 'Deposit').length / guests.length * 100) : 0}%` }} />
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className="text-accent/60">🏠 Fully Confirmed Bookings:</span>
                            <span className="font-bold text-secondary">{guests.filter(g => g.status === 'Fully Paid' || g.status === 'Paid').length}</span>
                          </div>
                          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                            <div className="bg-secondary h-full rounded-full" style={{ width: `${guests.length ? (guests.filter(g => g.status === 'Fully Paid' || g.status === 'Paid').length / guests.length * 100) : 0}%` }} />
                          </div>
                        </div>
                      </div>

                      {/* AI Top Objections */}
                      <div className="space-y-3 border-t md:border-t-0 md:border-l border-white/5 pt-3 md:pt-0 md:pl-6">
                        <p className="text-[10px] font-black text-accent/30 uppercase tracking-widest flex items-center gap-1">
                          <span>Top Objections (AI Classified)</span>
                        </p>
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-start gap-2">
                            <span className="text-red-400 shrink-0 select-none">●</span>
                            <div>
                              <p className="font-bold text-accent/90">Price Sensitivity (32%)</p>
                              <p className="text-[10px] text-accent/30">Budget limits; request installments</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-amber-400 shrink-0 select-none">●</span>
                            <div>
                              <p className="font-bold text-accent/90">Flight Connections (22%)</p>
                              <p className="text-[10px] text-accent/30">Anxious about peak summer ticket fares</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-blue-400 shrink-0 select-none">●</span>
                            <div>
                              <p className="font-bold text-accent/90">Room Sharing Concerns (18%)</p>
                              <p className="text-[10px] text-accent/30">Inquired private versus twin availability</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Single Core: Current Active CRM Stats */}
                <div className="bg-brand-card p-6 rounded-[2rem] border border-white/5 shadow-xl flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div className="flex items-center space-x-2">
                      <Grid size={16} className="text-gold" />
                      <h3 className="text-xs font-black uppercase tracking-widest text-accent">Active CRM Pool</h3>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 my-4">
                    <div className="bg-white/[0.02] p-3 rounded-2xl border border-white/5">
                      <p className="text-2xl font-serif font-bold text-accent">{paidCount}</p>
                      <p className="text-[9px] text-accent/40 font-black uppercase tracking-wider">Deposits Sec.</p>
                    </div>
                    <div className="bg-value/[0.02] p-3 rounded-2xl border border-[#C8A45D]/10">
                      <p className="text-2xl font-serif font-bold text-gold">{leadCount}</p>
                      <p className="text-[9px] text-accent/40 font-black uppercase tracking-wider">Awaiting Nudge</p>
                    </div>
                  </div>

                  <div className="border-t border-white/5 pt-3 flex items-center justify-between text-xs">
                    <span className="text-accent/40 uppercase font-black text-[9px] tracking-wider">Projected Intake Revenues</span>
                    <span className="font-serif font-bold text-accent text-lg">
                      £{((pendingCount * 1.8) + (paidCount * 2.5)).toFixed(1)}k
                    </span>
                  </div>
                </div>

              </div>

              {/* Guest List */}
              <div className="bg-brand-card rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden animate-in fade-in duration-300">
                 <div className="p-8 border-b border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="relative flex-grow max-w-md">
                       <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/20" />
                       <input 
                         type="text" 
                         placeholder="Search database..." 
                         className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-12 pr-6 py-4 outline-none focus:ring-1 focus:ring-gold/20 text-accent font-black uppercase tracking-widest text-[10px]" 
                       />
                    </div>
                    
                    <div className="flex items-center space-x-3 w-full md:w-auto">
                       <button 
                         onClick={simulateSync}
                         disabled={isSyncing}
                         className="flex items-center space-x-2 bg-brand-sidebar border border-white/5 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-accent hover:border-gold/30 transition-all disabled:opacity-50"
                       >
                          <RefreshCcw size={12} className={cn(isSyncing && "animate-spin")} />
                          <span>{isSyncing ? syncStatus : "AI WhatsApp Sync"}</span>
                       </button>

                       <button 
                         onClick={() => setActiveTab('google-forms')}
                         className="bg-gold hover:bg-white text-brand-dark px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center space-x-2"
                       >
                          <Plus size={12} />
                          <span>Sync Google Form</span>
                       </button>
                    </div>
                 </div>

                 
                 {/* Customizable Follow-up Alert Slider */}

                 
                 <div className="px-8 py-5 bg-brand-sidebar border-b border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

                 
                    <div className="space-y-1">

                 
                       <div className="flex items-center space-x-2">

                 
                          <span className="relative flex h-2 w-2">

                 
                             <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>

                 
                             <span className="relative inline-flex rounded-full h-2 w-2 bg-gold"></span>

                 
                          </span>

                 
                          <h3 className="text-[10px] font-bold uppercase tracking-widest text-accent/80">AI Direct Nudge Control</h3>

                 
                       </div>

                 
                       <p className="text-[11px] text-accent/40 italic">Highlights dormant leads requiring proactive WhatsApp check-ins.</p>

                 
                    </div>

                 
                    

                 
                    <div className="flex items-center gap-3">

                 
                       <span className="text-[10px] font-black uppercase tracking-wider text-accent/50">Follow-up Threshold:</span>

                 
                       <input 

                 
                         type="range"

                 
                         min="2"

                 
                         max="14"

                 
                         value={followUpThreshold}

                 
                         onChange={(e) => setFollowUpThreshold(Number(e.target.value))}

                 
                         className="accent-gold w-28 h-1 rounded-full bg-white/15 cursor-pointer outline-none"

                 
                       />

                 
                       <span className="font-mono text-xs text-gold bg-gold/10 px-2.5 py-1 rounded-lg border border-gold/15 shrink-0 min-w-[50px] text-center font-bold">

                 
                          {followUpThreshold}d

                 
                       </span>

                 
                    </div>

                 
                 </div>

                 
                 <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead className="bg-brand-sidebar border-b border-white/5">
                           <tr className="text-[10px] font-black uppercase tracking-widest text-accent/20">
                              <th className="px-8 py-4">Guest Name</th>
                              <th className="px-8 py-4">Retreat Session</th>
                              <th className="px-8 py-4">Status</th>
                              <th className="px-8 py-4">Onboarding Source</th>
                              <th className="px-8 py-4"></th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {(() => {
                              const filtered = guests.filter(guest => {
                                const s = searchTerm.trim().toLowerCase();
                                if (!s) return true;
                                return (
                                  (guest.name || '').toLowerCase().includes(s) ||
                                  (guest.email || '').toLowerCase().includes(s) ||
                                  (guest.retreat || '').toLowerCase().includes(s) ||
                                  (guest.status || '').toLowerCase().includes(s)
                                );
                              });

                              if (filtered.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan={6} className="px-8 py-20 text-center">
                                       <Users size={32} className="mx-auto text-gold animate-pulse mb-4" />
                                       <h3 className="text-xl font-serif font-bold italic text-accent">No matching leads found</h3>
                                       <p className="text-accent/30 text-xs max-w-xs mx-auto mt-2">Adjust your filters or type a different query to find guests in the CRM database.</p>
                                    </td>
                                  </tr>
                                );
                              }

                              return filtered.map((guest) => {
                                const retreatId = matchRetreatWithFallback(retreatList, guest.retreat || '');
                                const matchedRetreat = retreatList.find(r => r.id === retreatId);
                                const checkoutURL = window.location.origin + "/book?retreat_id=" + retreatId + "&guest_id=" + guest.id;
                                const waMessage = guest.suggestedMsg || "Hi " + guest.name + ", this is your Retreat Boost coordinator. We have logged your interest mapping for " + (matchedRetreat?.title || guest.retreat) + "! Complete your room selection & settle your deposit balance here: " + checkoutURL;
                                const waLink = "https://wa.me/" + (guest.phone || '').replace(/\D/g, '') + "?text=" + encodeURIComponent(waMessage);

                                const isOverdue = (guest.daysSinceLastContact !== undefined) && (guest.daysSinceLastContact >= followUpThreshold);
                                const isExpanded = expandedGuestId === guest.id;

                                return (
                                  <React.Fragment key={guest.id}>
                                    <tr className={cn(
                                      "hover:bg-white/5 transition-all group cursor-pointer",
                                      isExpanded && "bg-white/[0.02]"
                                    )}>
                                       <td className="px-8 py-6">
                                          <div>
                                             <div className="cursor-pointer group/name max-w-max" onClick={() => setSelectedGuestProfile(guest)}>
                                                <p className="text-sm font-bold text-accent group-hover/name:text-gold transition-colors flex items-center gap-1.5">
                                                   <span>{guest.name}</span>
                                                   <span className="text-[8px] font-black uppercase text-gold opacity-0 group-hover/name:opacity-100 transition-all bg-gold/10 px-1.5 py-0.5 rounded border border-gold/20 leading-none">Profile</span>
                                                </p>
                                                <p className="text-xs text-accent/30 italic">{guest.email}</p>
                                             </div>
                                             
                                             {editingPhoneGuestId === guest.id ? (
                                               <div className="flex items-center gap-1.5 mt-2" onClick={(e) => e.stopPropagation()}>
                                                 <input 
                                                   type="text" 
                                                   value={editPhoneValue} 
                                                   onChange={(e) => setEditPhoneValue(e.target.value)}
                                                   className="bg-brand-sidebar border border-white/10 rounded-xl px-2.5 py-1 text-[11px] text-accent font-mono w-44 outline-none focus:border-gold/30 font-bold"
                                                   placeholder="WhatsApp number e.g. +447911123456"
                                                   autoFocus
                                                 />
                                                 <button 
                                                   onClick={() => {
                                                     setGuests(prev => prev.map(g => g.id === guest.id ? { ...g, phone: editPhoneValue } : g));
                                                     setEditingPhoneGuestId(null);
                                                   }}
                                                   className="bg-emerald-500 hover:bg-emerald-400 text-brand-dark p-1 rounded-lg transition-all"
                                                   title="Save phone number"
                                                 >
                                                   <Check size={11} className="stroke-[3]" />
                                                 </button>
                                               </div>
                                             ) : (
                                               <p className="text-[10px] text-accent/40 font-mono mt-1.5 flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                                 <span>📞 {guest.phone || "No phone added"}</span>
                                                 <button 
                                                   onClick={() => {
                                                     setEditingPhoneGuestId(guest.id);
                                                     setEditPhoneValue(guest.phone || '');
                                                   }} 
                                                   className="text-accent/20 hover:text-gold transition-colors p-0.5"
                                                   title="Edit phone number"
                                                 >
                                                    <Settings size={10} />
                                                 </button>
                                               </p>
                                             )}
                                          </div>
                                       </td>
                                       <td className="px-8 py-6" onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)}>
                                          <span className="text-xs font-serif italic text-accent/60">{guest.retreat}</span>
                                       </td>
                                       <td className="px-8 py-6" onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)}>
                                          <div className={cn(
                                            "inline-flex items-center space-x-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border",
                                            (guest.status === 'Paid' || guest.status === 'Fully Paid' || guest.status === 'Deposit Paid')
                                              ? "bg-secondary/10 text-secondary border-secondary/20" 
                                              : guest.status === 'Deposit' 
                                                ? "bg-gold/10 text-gold border-gold/20" 
                                                : (guest.status === 'Interested' || guest.status === 'Pipeline' || guest.status === 'Follow Up Needed' || guest.status === 'Clicked Link')
                                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                  : "bg-accent/5 text-accent/30 border-white/5"
                                          )}>
                                             {(guest.status === 'Paid' || guest.status === 'Fully Paid' || guest.status === 'Deposit Paid') ? (
                                               <CheckCircle2 size={10} />
                                             ) : guest.status === 'Deposit' ? (
                                               <Clock size={10} />
                                             ) : (guest.status === 'Interested' || guest.status === 'Pipeline' || guest.status === 'Follow Up Needed' || guest.status === 'Clicked Link') ? (
                                               <Sparkles size={10} className="text-emerald-400 animate-pulse" />
                                             ) : (
                                               <AlertCircle size={10} />
                                             )}
                                             <span>{guest.status}</span>
                                          </div>
                                       </td>
                                       <td className="px-8 py-6" onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)}>
                                          <div className="flex flex-col">
                                             <span className="text-xs font-semibold text-accent/80 font-mono">{guest.lastContact || 'Unknown'}</span>
                                             {isOverdue && (
                                               <span className="inline-flex items-center gap-1 text-[8px] font-extrabold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-[4px] mt-1.5 uppercase tracking-wider animate-pulse max-w-max">
                                                 ⚠️ Inactive ({guest.daysSinceLastContact} Days)
                                               </span>
                                             )}
                                          </div>
                                       </td>
                                       <td className="px-8 py-6" onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)}>
                                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/20 italic">{guest.source || 'WhatsApp'}</span>
                                       </td>
                                       <td className="px-8 py-6 text-right">
                                          <div className="flex items-center justify-end space-x-3">
                                             <button
                                               onClick={() => setExpandedGuestId(isExpanded ? null : guest.id)}
                                               className={cn(
                                                 "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer shadow-md text-center",
                                                 isExpanded
                                                   ? "bg-gold text-brand-dark"
                                                   : "bg-white/5 hover:bg-white/10 text-accent border border-white/5"
                                               )}
                                             >
                                                <Sparkles size={11} className={isExpanded ? "text-brand-dark" : "text-gold"} />
                                                <span>AI Toolkit</span>
                                             </button>

                                             <button 
                                               onClick={(e) => {
                                                 e.stopPropagation();
                                                 handleDeleteGuest(guest.id);
                                               }}
                                               className="text-red-500/40 hover:text-red-500 transition-colors p-2 cursor-pointer"
                                               title="Delete Guest"
                                             >
                                                <Trash2 size={16} />
                                             </button>
                                          </div>
                                       </td>
                                    </tr>
                                    
                                    {/* Expandable CRM Detail Drawer */}
                                    {isExpanded && (
                                      <tr className="bg-brand-sidebar/30 border-t border-b border-white/5">
                                        <td colSpan={6} className="px-8 py-6">
                                          <div className="space-y-6 animate-in fade-in duration-200">
                                            
                                            {/* Status Box if message sent successfully */}
                                            {whatsappStatusMessage && expandedGuestId === guest.id && (
                                              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-bold font-mono">
                                                ✓ {whatsappStatusMessage}
                                              </div>
                                            )}

                                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                              
                                              {/* AI LEAD SUMMARY */}
                                              <div className="bg-brand-card/30 p-5 rounded-2xl border border-white/5 space-y-3">
                                                <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                                                  <Sparkles size={11} className="text-gold" />
                                                  <span>AI Lead Summary</span>
                                                </h4>
                                                <p className="text-xs text-accent/80 leading-relaxed font-serif italic">
                                                  "${guest.aiSummary || 'Analyzed intent: Waiting to hear back. Customer interested in room options and dietary accommodations.'}"
                                                </p>
                                              </div>

                                              {/* AI LEAD SCORING */}
                                              <div className="bg-brand-card/30 p-5 rounded-2xl border border-white/5 space-y-3">
                                                <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                                                  <Sparkles size={11} className="text-gold" />
                                                  <span>AI Lead Scoring</span>
                                                </h4>
                                                <div className="space-y-2">
                                                  <div className="flex items-center gap-2">
                                                    <span className={cn(
                                                      "px-3 py-1 font-black text-[9px] uppercase tracking-wider rounded-full border",
                                                      guest.aiScoreCategory === 'Won' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                                                      guest.aiScoreCategory === 'High' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                      guest.aiScoreCategory === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                                      'bg-accent/5 text-accent/30 border-white/5'
                                                    )}>
                                                      ${guest.aiScoreCategory || 'High'} Score
                                                    </span>
                                                  </div>
                                                  <p className="text-xs text-accent/60 leading-relaxed font-mono">
                                                    ${guest.aiScoreDetails || 'High booking alignment. Active follow-up strongly advised to trigger deposit lock.'}
                                                  </p>
                                                </div>
                                              </div>

                                              {/* AI FOLLOW-UP DISPATCHER */}
                                              <div className="bg-brand-card/30 p-5 rounded-2xl border border-white/5 space-y-3">
                                                <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                                                  <Sparkles size={11} className="text-gold" />
                                                  <span>AI Suggested Follow-Up</span>
                                                </h4>
                                                
                                                <div className="space-y-3">
                                                  <textarea 
                                                    rows={3}
                                                    value={guest.suggestedMsg || waMessage}
                                                    onChange={(e) => {
                                                      const val = e.target.value;
                                                      setGuests(prev => prev.map(g => g.id === guest.id ? { ...g, suggestedMsg: val } : g));
                                                    }}
                                                    className="w-full bg-brand-sidebar border border-white/5 rounded-xl p-3 text-xs text-accent outline-none focus:border-gold/30 resize-none font-serif leading-relaxed"
                                                  />

                                                  <div className="flex flex-col gap-2">
                                                    <div className="grid grid-cols-2 gap-2">
                                                      <button 
                                                        onClick={() => handleCrmWhatsAppDispatch(guest.id, guest.suggestedMsg || waMessage, true)}
                                                        disabled={sendingWhatsAppId === guest.id}
                                                        className="bg-[#25D366] hover:bg-[#20ba5a] text-brand-dark py-2.5 px-3 rounded-lg text-center font-black uppercase tracking-widest text-[9px] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1 cursor-pointer"
                                                        title="Fires server API directly matching client WhatsApp requirements"
                                                      >
                                                         <MessageSquare size={10} />
                                                         <span>API Nudge</span>
                                                      </button>

                                                      <button 
                                                        onClick={() => handleCrmWhatsAppDispatch(guest.id, guest.suggestedMsg || waMessage, false)}
                                                        disabled={sendingWhatsAppId === guest.id}
                                                        className="bg-gold hover:bg-white text-brand-dark py-2.5 px-3 rounded-lg text-center font-black uppercase tracking-widest text-[9px] transition-all disabled:opacity-50 inline-flex items-center justify-center gap-1 cursor-pointer"
                                                        title="Launches user WhatsApp device fallback safely"
                                                      >
                                                         <MessageSquare size={10} />
                                                         <span>Web App</span>
                                                      </button>
                                                    </div>
                                                    
                                                    <p className="text-[9px] font-mono text-accent/30 text-center uppercase tracking-wider">
                                                       Resets contact interval timer to 0 Days on hit
                                                    </p>
                                                  </div>
                                                </div>
                                              </div>

                                            </div>
                                          </div>
                                        </td>
                                      </tr>
                                    )}
                                  </React.Fragment>
                                );
                              });
                            })()}</tbody>
                     </table>
                 </div>
                 
                 <div className="p-8 bg-brand-sidebar/50 border-t border-white/5 flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-widest text-accent/20 italic">Showing {guests.length} onboarded customers</p>
                    <div className="flex space-x-2 text-[10px] font-black uppercase">
                       <button className="px-3 py-1 border border-white/5 rounded text-accent/20 hover:text-accent transition-all">Prev</button>
                       <button className="px-3 py-1 bg-gold text-brand-dark rounded">1</button>
                       <button className="px-3 py-1 border border-white/5 rounded text-accent/20 hover:text-accent transition-all">Next</button>
                    </div>
                 </div>
              </div>
            </>
          )}

          {activeTab === 'google-forms' && (
            /* Google Forms Sync UI */
            <div className="space-y-8 animate-in fade-in duration-300">
              
              <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/5">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-serif font-bold italic text-accent">Google Forms API Synchronisation</h2>
                    <p className="text-accent/30 text-xs italic">Link Google Accounts and pull live registration forms seamlessly.</p>
                  </div>
                  
                  {/* Auth Association Station */}
                  <div className="flex items-center">
                    {googleAuthLoading ? (
                      <div className="flex items-center space-x-2 bg-brand-sidebar px-4 py-3 rounded-2xl border border-white/5">
                        <RefreshCcw size={14} className="animate-spin text-gold" />
                        <span className="text-[10px] uppercase tracking-widest font-black text-accent/40">Securing Google session...</span>
                      </div>
                    ) : googleUser ? (
                      <div className="flex items-center gap-4 bg-brand-sidebar/60 border border-secondary/20 p-2 rounded-2xl pr-4">
                        {googleUser.photoURL ? (
                          <img 
                            src={googleUser.photoURL} 
                            referrerPolicy="no-referrer" 
                            alt={googleUser.displayName || 'Google Account'} 
                            className="w-10 h-10 rounded-xl border border-white/10"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-secondary/10 flex items-center justify-center text-secondary font-black text-sm">
                            {googleUser.displayName?.charAt(0) || googleUser.email?.charAt(0)}
                          </div>
                        )}
                        <div className="text-left leading-none">
                          <p className="text-xs font-bold text-accent">{googleUser.displayName || 'Linked Account'}</p>
                          <p className="text-[9px] text-[#34A853] italic font-bold">● Active OAuth Token Connected</p>
                        </div>
                        <button 
                          onClick={handleGoogleLogout}
                          className="p-2 ml-2 hover:bg-white/5 rounded-xl text-accent/30 hover:text-red-400 transition-colors"
                          title="Unlink Account"
                        >
                          <LogOut size={14} />
                        </button>
                      </div>
                    ) : (
                      <button 
                        onClick={handleGoogleLogin}
                        className="flex items-center bg-white text-brand-dark px-5 py-3 rounded-2xl hover:bg-accent hover:text-brand-dark transition-all shadow-md group border border-white/10"
                      >
                        <div className="mr-3 bg-white p-1 rounded-lg">
                          <svg className="w-4 h-4" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.62-.62-1.07-1.37-1.47-2.13z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                          </svg>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest">Connect Google Account</span>
                      </button>
                    )}
                  </div>
                </div>

                {errorMessage && (
                  <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center space-x-3 text-red-400">
                    <AlertCircle size={20} className="flex-shrink-0" />
                    <p className="text-xs italic">{errorMessage}</p>
                  </div>
                )}

                {/* Setup Steps and Form Loader */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                  
                  <div className="space-y-6">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-gold/10 rounded-xl flex items-center justify-center text-gold font-bold font-serif text-sm">
                        1
                      </div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-accent">Attach Survey or Form</h3>
                    </div>

                    <p className="text-accent/40 text-xs italic">
                      Copy your Google Form ID or the complete view URL to connect with your retreat community registrations.
                    </p>

                    <div className="space-y-3">
                      <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Google Form Identifier / Link</label>
                      <input 
                        type="text"
                        value={formIdInput}
                        onChange={(e) => setFormIdInput(e.target.value)}
                        placeholder="Google Form ID or https://docs.google.com/forms/d/..."
                        className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-5 py-4 outline-none focus:ring-1 focus:ring-gold/30 text-accent font-mono text-xs"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => handleLoadFormMetadata('real')}
                        disabled={loadingMetadata || !googleUser}
                        className="w-full bg-gold hover:bg-white text-brand-dark px-6 py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl disabled:opacity-50 flex items-center justify-center space-x-2"
                      >
                        <RefreshCcw size={12} className={cn(loadingMetadata && "animate-spin")} />
                        <span>Fetch Live Form</span>
                      </button>

                      <button
                        onClick={() => handleLoadFormMetadata('demo')}
                        disabled={loadingMetadata}
                        className="hidden"
                      >
                        <Sparkles size={12} />
                        <span>Simulate Sandbox Form</span>
                      </button>
                    </div>

                    <div className="bg-brand-sidebar/50 border border-white/5 rounded-2xl p-4 text-[11px] italic text-accent/30 space-y-1">
                      <p className="font-bold text-accent/40 not-italic uppercase text-[8px] tracking-widest">How to extract Form ID:</p>
                      <p>Open your Google Form in your browser. The ID is the long string of random characters in the URL:</p>
                      <p className="font-mono text-[10px] text-gold select-all">docs.google.com/forms/d/<span className="underline font-bold">1FAIpQLSc...</span>/edit</p>
                    </div>
                  </div>

                  {/* Mapping Settings Panel */}
                  <div className="space-y-6">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 bg-gold/10 rounded-xl flex items-center justify-center text-gold font-bold font-serif text-sm">
                        2
                      </div>
                      <h3 className="text-sm font-black uppercase tracking-widest text-accent">Field Coordinates Mapping</h3>
                    </div>

                    {!formMetadata ? (
                      <div className="border border-dashed border-white/5 bg-brand-sidebar/20 p-12 rounded-3xl text-center flex flex-col items-center justify-center space-y-3 min-h-[300px]">
                        <Settings size={32} className="text-accent/10 animate-spin duration-3000" />
                        <h4 className="text-xs font-black uppercase tracking-widest text-accent/30">Intake Metadata Awaiting Ingestion</h4>
                        <p className="text-[10px] text-accent/25 max-w-xs leading-relaxed italic">
                          Click either button to fetch or simulate a form body, letting you map specific inputs to your active Guest CRM schema.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-brand-sidebar/40 border border-white/5 rounded-[2rem] p-6 space-y-6 animate-in fade-in duration-300">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[8px] font-black uppercase bg-[#34A853]/10 text-[#34A853] px-2 py-0.5 rounded">Form Loaded</span>
                            <span className="text-[8px] font-black uppercase bg-accent/5 text-accent/40 px-2 py-0.5 rounded">{activeTabMode === 'demo' ? 'DEMO-DATA' : 'API-LIVE'}</span>
                          </div>
                          <h4 className="text-md font-serif font-bold text-accent">{formMetadata.title}</h4>
                          <p className="text-[10px] text-accent/30 leading-relaxed italic">{formMetadata.description}</p>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5">
                          <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block">Align CRM Profile Columns:</label>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[8px] font-black uppercase tracking-widest text-accent/20 block">Guest Name</label>
                              <select 
                                value={mappings.nameField} 
                                onChange={(e) => setMappings({ ...mappings, nameField: e.target.value })}
                                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-3 py-3 text-[10px] tracking-widest uppercase font-black text-accent outline-none"
                              >
                                <option value="">Select Field</option>
                                {formMetadata.questions.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
                              </select>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[8px] font-black uppercase tracking-widest text-accent/20 block">Contact Email</label>
                              <select 
                                value={mappings.emailField} 
                                onChange={(e) => setMappings({ ...mappings, emailField: e.target.value })}
                                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-3 py-3 text-[10px] tracking-widest uppercase font-black text-accent outline-none"
                              >
                                <option value="">Select Field</option>
                                {formMetadata.questions.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
                              </select>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[8px] font-black uppercase tracking-widest text-accent/20 block">Target Retreat</label>
                              <select 
                                value={mappings.retreatField} 
                                onChange={(e) => setMappings({ ...mappings, retreatField: e.target.value })}
                                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-3 py-3 text-[10px] tracking-widest uppercase font-black text-accent outline-none"
                              >
                                <option value="">Select Field</option>
                                {formMetadata.questions.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
                              </select>
                            </div>

                            <div className="space-y-2">
                              <label className="text-[8px] font-black uppercase tracking-widest text-accent/20 block">Deposit Status</label>
                              <select 
                                value={mappings.statusField} 
                                onChange={(e) => setMappings({ ...mappings, statusField: e.target.value })}
                                className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-3 py-3 text-[10px] tracking-widest uppercase font-black text-accent outline-none"
                              >
                                <option value="">Select Field</option>
                                {formMetadata.questions.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={handleFetchFormResponses}
                          disabled={isFetchingResponses}
                          className="w-full bg-accent hover:bg-gold text-brand-dark rounded-xl py-4 text-[10px] tracking-widest font-black uppercase flex items-center justify-center space-x-2 shadow-lg transition-all"
                        >
                          <RefreshCcw size={12} className={cn(isFetchingResponses && "animate-spin")} />
                          <span>Pull Submissions List</span>
                        </button>
                      </div>
                    )}

                  </div>

                </div>

              </div>

              {/* Submissions Result Log preview */}
              {responses.length > 0 && (
                <div className="bg-brand-card rounded-[2.5rem] border border-white/5 shadow-2xl overflow-hidden animate-in fade-in-up duration-500 space-y-6 p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
                    <div className="space-y-1">
                      <h3 className="text-xl font-serif font-bold italic text-accent">Pending Form Submissions ({responses.length})</h3>
                      <p className="text-[10px] text-accent/30 italic">Verify parsed questionnaire structures before syncing to the active database.</p>
                    </div>

                    <button
                      onClick={handleApplySyncedGuests}
                      className="bg-[#34A853] hover:bg-[#34A853]/90 text-white font-black text-[10px] uppercase tracking-widest px-6 py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all shadow-md"
                    >
                      <Check size={14} />
                      <span>Process & Map into CRM</span>
                    </button>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-white/5 bg-brand-sidebar/20">
                     <table className="w-full text-left">
                        <thead className="bg-brand-sidebar border-b border-white/5">
                           <tr className="text-[9px] font-black uppercase tracking-widest text-accent/30">
                              <th className="px-6 py-4">Submission Id</th>
                              <th className="px-6 py-4">Mapped Name</th>
                              <th className="px-6 py-4">Mapped Email</th>
                              <th className="px-6 py-4">Mapped Retreat</th>
                              <th className="px-6 py-4">Mapped Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                           {responses.map((row) => {
                             const mappedName = row.answers[mappings.nameField] || 'Unresolved';
                             const mappedEmail = row.answers[mappings.emailField] || row.email;
                             const mappedRetreat = row.answers[mappings.retreatField] || 'Unresolved';
                             const mappedStatus = row.answers[mappings.statusField] || 'Pipeline';

                             return (
                               <tr key={row.responseId} className="hover:bg-white/5 transition-colors">
                                  <td className="px-6 py-5 font-mono text-[10px] text-accent/30">
                                     {row.responseId}
                                  </td>
                                  <td className="px-6 py-5">
                                     <span className="text-xs font-bold text-accent">{mappedName}</span>
                                  </td>
                                  <td className="px-6 py-5 text-xs text-accent/40 italic">
                                     {mappedEmail}
                                  </td>
                                  <td className="px-6 py-5">
                                     <span className="text-xs font-serif italic text-accent/60">{mappedRetreat}</span>
                                  </td>
                                  <td className="px-6 py-5">
                                     <span className={cn(
                                       "inline-flex items-center space-x-2 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                       mappedStatus === 'Paid' ? "bg-secondary/10 text-secondary" : (mappedStatus === 'Deposit' ? "bg-gold/10 text-gold" : "bg-accent/5 text-accent/30")
                                     )}>
                                        {mappedStatus}
                                     </span>
                                  </td>
                               </tr>
                             );
                           })}
                        </tbody>
                     </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {activeTab === 'whatsapp' && (
            <WhatsAppSyncHub 
              guests={guests} 
              setGuests={setGuests} 
              googleToken={googleToken} 
              googleUser={googleUser} 
            />
          )}

          {activeTab === 'instagram' && (
            <InstagramSyncHub 
              guests={guests} 
              setGuests={setGuests} 
            />
          )}

          {/* Selected Guest Profile Modal */}
          <AnimatePresence>
            {selectedGuestProfile && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                {/* Background overlay */}
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setSelectedGuestProfile(null)}
                  className="absolute inset-0 bg-brand-dark/95 backdrop-blur-md"
                />
                
                {/* Modal content cardboard */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  className="relative w-full max-w-2xl bg-brand-card border border-white/10 rounded-[2.5rem] shadow-2xl p-8 overflow-hidden z-10 space-y-6"
                >
                  {/* Glow decoration */}
                  <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-[#C8A45D]/10 rounded-full blur-[120px] pointer-events-none" />
                  <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-[#52B788]/10 rounded-full blur-[120px] pointer-events-none" />

                  {/* Modal Header */}
                  <div className="flex justify-between items-start border-b border-white/5 pb-5">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-[#C8A45D] font-black">CRM Customer Profile</span>
                      <h2 className="text-3xl font-serif font-black italic text-accent">{selectedGuestProfile.name}</h2>
                      <p className="text-xs text-accent/40 italic">{selectedGuestProfile.email}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedGuestProfile(null)}
                      className="p-2.5 bg-brand-sidebar border border-white/5 rounded-xl text-accent/40 hover:text-accent transition-colors cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Status Spotlight Banner */}
                  <div className="bg-brand-sidebar/60 border border-white/5 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-accent/30 uppercase tracking-widest">Active Onboarding Status</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border",
                          (selectedGuestProfile.status === 'Paid' || selectedGuestProfile.status === 'Fully Paid' || selectedGuestProfile.status === 'Deposit Paid')
                            ? "bg-secondary/15 text-secondary border-secondary/35"
                            : selectedGuestProfile.status === 'Deposit'
                              ? "bg-gold/15 text-gold border-gold/35"
                              : "bg-emerald-500/15 text-emerald-400 border-emerald-500/35"
                        )}>
                          {selectedGuestProfile.status}
                        </span>
                        <span className="text-[10px] font-mono text-accent/40">● Source: {selectedGuestProfile.source || 'WhatsApp'}</span>
                      </div>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[9px] font-black text-accent/30 uppercase tracking-widest">Lead Created At</p>
                      <p className="text-xs font-mono text-accent mt-1">{selectedGuestProfile.submittedAt ? new Date(selectedGuestProfile.submittedAt).toLocaleString() : 'Just Now'}</p>
                    </div>
                  </div>

                  {/* Body content cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Intinerary Info */}
                    <div className="space-y-4">
                      <div className="bg-brand-sidebar/30 p-5 rounded-2xl border border-white/5 space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <span>Retreat Details & Preferences</span>
                        </h4>
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="text-accent/30 block font-normal text-[10px] uppercase">Matched Retreat:</span>
                            <span className="text-accent font-serif italic text-sm">{selectedGuestProfile.retreat || 'Not Assigned'}</span>
                          </div>
                          {selectedGuestProfile.phone && (
                            <div className="pt-1">
                              <span className="text-accent/30 block font-normal text-[10px] uppercase">Contact WhatsApp:</span>
                              <span className="text-accent font-mono">{selectedGuestProfile.phone}</span>
                            </div>
                          )}
                          {selectedGuestProfile.dietaryNotes && (
                            <div className="pt-1">
                              <span className="text-accent/30 block font-normal text-[10px] uppercase">Dietary Restrictions:</span>
                              <span className="text-accent italic">"{selectedGuestProfile.dietaryNotes}"</span>
                            </div>
                          )}
                          {selectedGuestProfile.roomAllocation && (
                            <div className="pt-1">
                              <span className="text-accent/30 block font-normal text-[10px] uppercase">Selected Chamber Suite:</span>
                              <span className="text-gold font-bold">{selectedGuestProfile.roomAllocation}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Financial Ledger (if available) */}
                      <div className="bg-brand-sidebar/30 p-5 rounded-2xl border border-white/5 space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <span>Stripe Ledger Invoice</span>
                        </h4>
                        <div className="space-y-2 text-xs font-mono">
                          {selectedGuestProfile.stripePaymentId ? (
                            <>
                              <div className="flex justify-between">
                                <span className="text-accent/40">Charge Amount:</span>
                                <span className="text-secondary font-bold">£{selectedGuestProfile.amountPaid || '0'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-accent/40">Remaining Balance:</span>
                                <span className="text-accent">£{selectedGuestProfile.remainingBalance || '0'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-accent/40">Stripe Ref ID:</span>
                                <span className="text-accent/60 text-[10px]">{selectedGuestProfile.stripePaymentId}</span>
                              </div>
                            </>
                          ) : (
                            <div className="text-center py-2 text-accent/30 italic">
                              No active escrow deposits registered via card processing.
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Column: AI Insights info */}
                    <div className="space-y-4">
                      <div className="bg-brand-sidebar/30 p-5 rounded-2xl border border-white/5 space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <Sparkles size={11} className="text-gold" />
                          <span>AI Ingestion Summary</span>
                        </h4>
                        <p className="text-xs text-accent/80 leading-relaxed font-serif italic">
                          "{selectedGuestProfile.aiSummary || 'Intake completed successfully. Profile verified with direct channels.'}"
                        </p>
                      </div>

                      <div className="bg-brand-sidebar/30 p-5 rounded-2xl border border-white/5 space-y-3">
                        <h4 className="text-[10px] font-black uppercase text-gold tracking-widest flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <Sparkles size={11} className="text-gold" />
                          <span>AI Intent Score</span>
                        </h4>
                        <div className="space-y-1">
                          <span className={cn(
                            "px-2 py-0.5 font-black text-[8px] uppercase tracking-wider rounded border",
                            selectedGuestProfile.aiScoreCategory === 'Won' ? 'bg-secondary/10 text-secondary border-secondary/20' :
                            selectedGuestProfile.aiScoreCategory === 'High' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            selectedGuestProfile.aiScoreCategory === 'Medium' ? 'bg-[#C8A45D]/10 text-gold border-[#C8A45D]/20' :
                            'bg-accent/5 text-accent/30 border-white/5'
                          )}>
                            {selectedGuestProfile.aiScoreCategory || 'High'} Intent Category
                          </span>
                          <p className="text-[11px] text-accent/60 leading-relaxed pt-2 font-mono">
                            {selectedGuestProfile.aiScoreDetails || 'Nudge response analysis suggests warm check-in to close downpayment transaction.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer CTA */}
                  <div className="flex justify-end gap-3 border-t border-white/5 pt-5">
                    <button 
                      onClick={() => setSelectedGuestProfile(null)}
                      className="px-6 py-3 bg-brand-sidebar hover:bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-accent/70 transition-all cursor-pointer"
                    >
                      Close Profile
                    </button>
                    
                    <button 
                      onClick={() => {
                        // Direct WhatsApp trigger
                        if (selectedGuestProfile.phone) {
                          const checkoutURL = window.location.origin + "/book?retreat_id=" + matchRetreatWithFallback(retreatList, selectedGuestProfile.retreat || '') + "&guest_id=" + selectedGuestProfile.id;
                          const waMessage = selectedGuestProfile.suggestedMsg || "Hi " + selectedGuestProfile.name + ", this is your Retreat Boost coordinator. We have logged your interest mapping for " + selectedGuestProfile.retreat + "! Complete your room selection & settle your deposit balance here: " + checkoutURL;
                          const waLink = "https://wa.me/" + selectedGuestProfile.phone.replace(/\D/g, '') + "?text=" + encodeURIComponent(waMessage);
                          window.open(waLink, '_blank');
                        } else {
                          alert("No WhatsApp number configured for this guest profile.");
                        }
                      }}
                      className="px-6 py-3 bg-gold hover:bg-white text-brand-dark rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer"
                    >
                      Direct WhatsApp Nudge
                    </button>
                  </div>

                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>
      </main>
    </div>
  );
}
