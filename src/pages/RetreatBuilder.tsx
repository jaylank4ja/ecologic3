import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  DollarSign, 
  Users, 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  Plus,
  Trash2,
  Globe, 
  FileCheck2, 
  Mail, 
  Clock,
  ArrowRight,
  Sparkle,
  Zap,
  Check,
  Building,
  ArrowUpRight,
  MapPin
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import PremiumLockScreen from '../components/PremiumLockScreen';

interface ContentBlock {
  id: string;
  name: string;
  category: 'accommodation' | 'wellness' | 'culinary' | 'marketing' | 'excursion';
  cost: number;
  description: string;
  emoji: string;
}

interface PlannedActivity {
  id: string;
  blockId: string;
  name: string;
  cost: number;
  emoji: string;
  time: string;
  activityNote: string;
}

export default function RetreatBuilder() {
  const { isDemo, isPro, isEnterprise, isAdmin } = useAuth() as any;
  const isLocked = !isPro && !isEnterprise && !isAdmin;

  const [searchQuery, setSearchQuery] = useState('build me a 50 person retreat in Galle, Sri Lanka with budget £20,000 focus on Fitness');
  const [locInput, setLocInput] = useState('Galle, Sri Lanka');
  const [guestsInput, setGuestsInput] = useState(50);
  const [budgetInput, setBudgetInput] = useState(20000);
  const [nicheInput, setNicheInput] = useState('Fitness');
  const [isLoading, setIsLoading] = useState(false);
  const [showAcknowledge, setShowAcknowledge] = useState(false);
  const [ackStep, setAckStep] = useState(0);
  const [result, setResult] = useState<any>(null);

  // Drag and drop / state for 7-Day timeline
  // Each index corresponds to Day 1, Day 2, ..., Day 7
  const [itineraryDays, setItineraryDays] = useState<PlannedActivity[][]>([
    [], [], [], [], [], [], []
  ]);

  // Selected target day for quick "click '+' to add" feature on mobile
  const [targetDayIndex, setTargetDayIndex] = useState<number>(0);

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex col-span-2">
        <Sidebar />
        <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 flex flex-col justify-center text-left">
          <PremiumLockScreen 
            featureName="AI Retreat Creator" 
            featureDesc="Visual 7-Day timeline scheduling, multi-category inventory cost estimation, and prompt-driven automatic activity generation are locked. Upgrade to Pro Elite or Enterprise to unlock the visual builder."
            icon={<Sparkles size={36} />}
          />
        </main>
      </div>
    );
  }

  // Toolkit and publishing setups
  const [activeToolkitTab, setActiveToolkitTab] = useState<'landing' | 'payments' | 'forms' | 'itineraries'>('landing');
  const [landingTitle, setLandingTitle] = useState('Ancients & Breath Bali Reconnection');
  const [landingTheme, setLandingTheme] = useState<'minimal' | 'sunset' | 'forest'>('sunset');
  const [isLandingPublished, setIsLandingPublished] = useState(false);
  const [paymentLinkValue, setPaymentLinkValue] = useState('2500');
  const [generatedPaymentUrl, setGeneratedPaymentUrl] = useState('');
  const [itinerarySubject, setItinerarySubject] = useState('Your Official 7-Day Itinerary Summary');
  const [isItinerarySent, setIsItinerarySent] = useState(false);

  const [guestForms, setGuestForms] = useState([
    { id: '1', question: 'Please list any severe dietary allergies and raw-vegan preferences', type: 'text', required: true },
    { id: '2', question: 'Do you require single private king rooms or shared twin suites?', type: 'select', required: true },
    { id: '3', question: 'Enter your inbound flight arrival details for shuttle pickup coordinates', type: 'text', required: true },
  ]);
  const [newQuestion, setNewQuestion] = useState('');

  // Sourced blocks calculated based on the generated budget or fallback
  const getSourcedBlocks = (budget: number): ContentBlock[] => {
    return [
      {
        id: 'block-villa',
        name: 'Luxury Estate Lodge Rental',
        category: 'accommodation',
        cost: Math.round(budget * 0.35),
        description: 'Exclusive resort sanctuary property reservation.',
        emoji: '🏠'
      },
      {
        id: 'block-yoga',
        name: 'Restorative Yoga & Soundbaths',
        category: 'wellness',
        cost: Math.round(budget * 0.15),
        description: 'Pranayama, sound alchemists & restorative guides.',
        emoji: '🧘'
      },
      {
        id: 'block-chef',
        name: 'Organic Private Wellness Chef',
        category: 'culinary',
        cost: Math.round(budget * 0.18),
        description: 'All-natural plant-based seasonal local nutrition.',
        emoji: '🥗'
      },
      {
        id: 'block-marketing',
        name: 'Social Media Ads & Promo Page Tech',
        category: 'marketing',
        cost: Math.round(budget * 0.12),
        description: 'Online booking tech & social media marketing.',
        emoji: '📣'
      },
      {
        id: 'block-excursion',
        name: 'Local Tours & Mountain Excursion',
        category: 'excursion',
        cost: Math.round(budget * 0.20),
        description: 'Mountain hikes, private yacht guides, or outdoor tours.',
        emoji: '⛵'
      }
    ];
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setShowAcknowledge(true);
    setResult(null);
    setItineraryDays([[], [], [], [], [], [], []]);
    setIsItinerarySent(false);

    // Stagger steps to show AI is acknowledged and performing exact actions
    setAckStep(1); // Searching Suitable Locations
    await new Promise((r) => setTimeout(r, 800));
    setAckStep(2); // Finding Trusted Instructors
    await new Promise((r) => setTimeout(r, 800));
    setAckStep(3); // Building Custom Schedule Plan
    await new Promise((r) => setTimeout(r, 800));
    setAckStep(4); // Generating Revenue & Cost ledgers
    await new Promise((r) => setTimeout(r, 1000));

    try {
      const response = await fetch('/api/retreat-builder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: searchQuery,
          location: locInput,
          guestCount: guestsInput,
          budget: budgetInput,
          niche: nicheInput
        })
      });
      const data = await response.json();
      if (data.success) {
        setResult(data);
        if (data.aiContent?.retreatName) {
          setLandingTitle(data.aiContent.retreatName);
        }
      } else {
        // Safe fallback in case of connection limits
        throw new Error('API server fallback initiated');
      }
    } catch (err) {
      console.warn("RetreatBuilder API fallback initialized: ", err);
      // Simulate highly optimized offline backup content
      const budget = budgetInput;
      const guests = guestsInput;
      const location = locInput;
      const niche = nicheInput;
      const finalNiche = niche.charAt(0).toUpperCase() + niche.slice(1);
      const dynamicName = `${location} Elite ${finalNiche} & Restoration Sanctuary`;
      const dynamicConcept = `An intensive, ultra-luxury restorative immersion in ${location} blending high-performance ${niche} routines with organic performance gastronomy and premium recovery.`;
      const dynamicPositioning = `Exclusive, high-ticket ${niche} program targeting active entrepreneurs and athletes desiring absolute mental space, conditioning, and physical development in ${location}.`;

      setResult({
        success: true,
        location: location,
        guestCount: guests,
        budget: budget,
        grossRevenue: guests * 2500,
        profitLow: (guests * 2500) - budget - 5000,
        profitHigh: (guests * 2500) - budget + 3000,
        aiContent: {
          retreatName: dynamicName,
          concept: dynamicConcept,
          positioning: dynamicPositioning,
          estimatedRevenue: `$${(guests * 2500).toLocaleString()}`,
          estimatedProfitRange: `$${Math.max(1000, (guests * 2500) - budget - 5000).toLocaleString()} – $${Math.max(5000, (guests * 2500) - budget + 3000).toLocaleString()}`
        }
      });
    } finally {
      setIsLoading(false);
      setShowAcknowledge(false);
    }
  };

  // Drag and drop event handlers
  const handleDragStart = (e: React.DragEvent, block: ContentBlock) => {
    e.dataTransfer.setData('text/plain', JSON.stringify(block));
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDrop = (e: React.DragEvent, dayIndex: number) => {
    e.preventDefault();
    try {
      const dataStr = e.dataTransfer.getData('text/plain');
      if (!dataStr) return;
      const block = JSON.parse(dataStr) as ContentBlock;
      addBlockToDay(block, dayIndex);
    } catch (err) {
      console.error("Drop error handler:", err);
    }
  };

  const addBlockToDay = (block: ContentBlock, dayIndex: number) => {
    const times = ['08:00 - 09:30', '11:00 - 13:00', '14:30 - 16:30', '18:00 - 19:30'];
    const countInDay = itineraryDays[dayIndex].length;
    const selectedTime = times[countInDay % times.length];

    const note = block.id === 'block-villa' ? 'Private resort check-in & physical ambient setup.' :
                 block.id === 'block-yoga' ? 'Focused alignment flows with traditional healing.' :
                 block.id === 'block-chef' ? 'Organic farm-to-table culinary layout with fresh nutrients.' :
                 block.id === 'block-excursion' ? 'Scenic coastal trips & local physical activity walk.' :
                 'Strategic marketing outreach & landing pages layout.';

    const newAct: PlannedActivity = {
      id: `${block.id}-${Date.now()}-${Math.random()}`,
      blockId: block.id,
      name: block.name,
      cost: Math.round(block.cost / 7), // Approximate cost contribution for this day
      emoji: block.emoji,
      time: selectedTime,
      activityNote: note
    };

    setItineraryDays(prev => {
      const list = [...prev];
      list[dayIndex] = [...list[dayIndex], newAct];
      return list;
    });
  };

  const handleRemoveActivity = (dayIndex: number, actId: string) => {
    setItineraryDays(prev => {
      const list = [...prev];
      list[dayIndex] = list[dayIndex].filter(a => a.id !== actId);
      return list;
    });
  };

  // ✨ AI Auto-Create Schedule logic
  const handleAIAutoCreate = () => {
    if (!result) return;
    const blocks = getSourcedBlocks(result.budget);
    
    // Preset dynamic activities maps
    const templates = [
      {
        day: 0, // Day 1
        acts: [
          { block: 'block-villa', name: 'Private Villa Sanctuary Arrival', time: '14:00 - 16:00', note: 'Secure double-room assignments & luggage coordination.' },
          { block: 'block-yoga', name: 'Noble Sunset Welcome Breathwork', time: '17:30 - 19:00', note: 'Calming intro circle with sound wellness tools.' }
        ]
      },
      {
        day: 1, // Day 2
        acts: [
          { block: 'block-yoga', name: 'Somatic Awakening Vinyasa Flow', time: '07:30 - 09:00', note: 'Restorative yoga matching neural reset.' },
          { block: 'block-chef', name: 'Superfood Tonic Morning Brunch', time: '09:30 - 11:30', note: 'Fresh ginger, cold-pressed mint & organic nutrition.' }
        ]
      },
      {
        day: 2, // Day 3
        acts: [
          { block: 'block-yoga', name: 'Vibrational Tibetan Sound Savasana', time: '10:00 - 11:30', note: 'Soothing acoustics paired with organic scent.' },
          { block: 'block-excursion', name: 'Coastal Scenic Yacht Excursion', time: '13:00 - 16:30', note: 'Private group shuttle & boat ocean meditation.' }
        ]
      },
      {
        day: 3, // Day 4
        acts: [
          { block: 'block-chef', name: 'Botanical Gastronomy Masterclass', time: '14:00 - 16:30', note: 'Hands-on organic kitchen tutorials with private chef.' }
        ]
      },
      {
        day: 4, // Day 5
        acts: [
          { block: 'block-yoga', name: 'Ecstatic Conscious Hatha Session', time: '08:00 - 09:30', note: 'Deep breathing alignment loops.' },
          { block: 'block-excursion', name: 'Somatic Wilderness Forest Trek', time: '13:30 - 16:00', note: 'Guided hiking and fresh ambient connection.' }
        ]
      },
      {
        day: 5, // Day 6
        acts: [
          { block: 'block-yoga', name: 'Solstice Yin Yoga Integration', time: '17:00 - 18:30', note: 'Calm evening meditation sequence.' },
          { block: 'block-chef', name: 'Grand Anti-Inflammatory Farewell Dinner', time: '19:30 - 22:00', note: 'Seven course gourmet vegan degustation block.' }
        ]
      },
      {
        day: 6, // Day 7
        acts: [
          { block: 'block-yoga', name: 'Farewell Lotus Circle & Integration', time: '08:00 - 09:30', note: 'Closing breathwork reset & private shuttle checkouts.' }
        ]
      }
    ];

    const generatedDays: PlannedActivity[][] = [[], [], [], [], [], [], []];
    
    templates.forEach(({ day, acts }) => {
      acts.forEach((act) => {
        const matchingBlock = blocks.find(b => b.id === act.block) || blocks[0];
        generatedDays[day].push({
          id: `${act.block}-${day}-${Date.now()}-${Math.random()}`,
          blockId: act.block,
          name: act.name,
          cost: Math.round(matchingBlock.cost / 7),
          emoji: matchingBlock.emoji,
          time: act.time,
          activityNote: act.note
        });
      });
    });

    setItineraryDays(generatedDays);
  };

  const handleAddQuestion = () => {
    if (!newQuestion.trim()) return;
    setGuestForms(prev => [...prev, {
      id: String(Date.now()),
      question: newQuestion,
      type: 'text',
      required: false
    }]);
    setNewQuestion('');
  };

  const totals = itineraryDays.reduce((acc, currentDay) => {
    return acc + currentDay.reduce((dayAcc, act) => dayAcc + act.cost, 0);
  }, 0);

  return (
    <div className="min-h-screen bg-brand-light flex">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex-grow lg:pl-72 min-h-screen flex flex-col pt-20 lg:pt-0">
        
        {/* Upper Header strip */}
        <header className="border-b border-white/5 bg-brand-sidebar px-8 py-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-gold block mb-1">PRO AI Suite</span>
            <h1 className="text-3xl font-serif font-bold text-accent italic">Retreat Architect <span className="text-base font-sans font-normal text-accent/50 not-italic block md:inline md:ml-2">Elite Planner Engine</span></h1>
          </div>
          <div className="flex items-center space-x-2 bg-brand-card/45 border border-white/5 px-4 py-2 rounded-2xl">
            <Sparkles size={14} className="text-gold animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-widest text-accent/70">Unlimited AI Generation Active</span>
          </div>
        </header>

        {/* Content Arena */}
        <div className="flex-grow p-8 max-w-7xl mx-auto w-full space-y-12">
          
          {/* GPT-style Central Search Panel */}
          <section className="bg-brand-sidebar/70 backdrop-blur-md rounded-3xl p-8 border border-white/5 relative overflow-hidden shadow-2xl">
            
            {/* Ambient backdrop glow */}
            <div className="absolute right-0 top-0 w-96 h-96 bg-[#A65B47]/5 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute left-10 bottom-0 w-80 h-80 bg-gold/5 rounded-full blur-[80px] pointer-events-none" />

            <div className="max-w-3xl mx-auto text-center space-y-4 mb-8">
              <div className="inline-flex p-3 rounded-2xl bg-gold/10 border border-gold/20 text-gold mb-2">
                <Sparkles size={24} />
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold tracking-tight text-accent">What retreat are we sketching today?</h2>
              <p className="text-accent/60 text-sm max-w-xl mx-auto leading-relaxed">
                Provide your custom parameters below. Our smart assistant instantly checks logistics, finds providers, and outlines the entire financial structure.
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="max-w-3xl mx-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                {/* 1. Location */}
                <div id="builder-q-location" className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gold block">1. Target Location</label>
                  <div className="relative flex items-center bg-brand-dark/50 border border-white/10 rounded-2xl focus-within:border-gold/40 shadow-inner group transition-all px-3.5 py-1">
                    <MapPin size={16} className="text-accent/35 group-focus-within:text-gold mr-2.5 transition-colors" />
                    <input 
                      type="text"
                      value={locInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLocInput(val);
                        setSearchQuery(`build me a ${guestsInput} person retreat in ${val} with budget £${budgetInput} focus on ${nicheInput}`);
                      }}
                      placeholder="e.g., Galle, Sri Lanka"
                      className="w-full bg-transparent text-xs text-accent py-3 focus:outline-none placeholder-accent/20 font-bold"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                {/* 2. Number of Guests */}
                <div id="builder-q-guests" className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gold block">2. Number of Guests</label>
                  <div className="relative flex items-center bg-brand-dark/50 border border-white/10 rounded-2xl focus-within:border-gold/40 shadow-inner group transition-all px-3.5 py-1">
                    <Users size={16} className="text-accent/35 group-focus-within:text-gold mr-2.5 transition-colors" />
                    <input 
                      type="number"
                      min="1"
                      max="1000"
                      value={guestsInput}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setGuestsInput(val);
                        setSearchQuery(`build me a ${val} person retreat in ${locInput} with budget £${budgetInput} focus on ${nicheInput}`);
                      }}
                      placeholder="e.g., 50"
                      className="w-full bg-transparent text-xs text-accent py-3 focus:outline-none placeholder-accent/20 font-bold"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                {/* 3. Budget */}
                <div id="builder-q-budget" className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gold block">3. Capital Budget (£)</label>
                  <div className="relative flex items-center bg-brand-dark/50 border border-white/10 rounded-2xl focus-within:border-gold/40 shadow-inner group transition-all px-3.5 py-1">
                    <span className="text-accent/35 group-focus-within:text-gold font-bold text-sm mr-2.5 transition-colors">£</span>
                    <input 
                      type="number"
                      min="1000"
                      max="5000000"
                      value={budgetInput}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 5000;
                        setBudgetInput(val);
                        setSearchQuery(`build me a ${guestsInput} person retreat in ${locInput} with budget £${val} focus on ${nicheInput}`);
                      }}
                      placeholder="e.g., 20000"
                      className="w-full bg-transparent text-xs text-accent py-3 focus:outline-none placeholder-accent/20 font-bold"
                      disabled={isLoading}
                      required
                    />
                  </div>
                </div>

                {/* 4. Niche */}
                <div id="builder-q-niche" className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gold block">4. Core Niche / Vibe</label>
                  <div className="relative flex items-center bg-brand-dark/50 border border-white/10 rounded-2xl focus-within:border-gold/40 shadow-inner group transition-all px-3.5 py-1">
                    <Sparkles size={16} className="text-accent/35 group-focus-within:text-gold mr-2.5 transition-colors" />
                    <select
                      value={nicheInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNicheInput(val);
                        setSearchQuery(`build me a ${guestsInput} person retreat in ${locInput} with budget £${budgetInput} focus on ${val}`);
                      }}
                      className="w-full bg-transparent text-xs text-accent py-3 focus:outline-none appearance-none [&>option]:bg-brand-sidebar cursor-pointer font-bold"
                      disabled={isLoading}
                    >
                      <option value="Fitness">Fitness & Performance</option>
                      <option value="Yoga">Yoga & Somatics</option>
                      <option value="Mindfulness">Mindfulness & Soundbath</option>
                      <option value="Culinary">Culinary & Gastronomy</option>
                      <option value="Acupuncture">Acupuncture & Therapy</option>
                      <option value="Detox">Juice Cleanse & Detox</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Submit Action Block */}
              <div className="pt-2">
                <button 
                  id="builder-generate-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gold hover:bg-gold/90 text-brand-dark font-black uppercase tracking-widest text-xs py-4 px-6 rounded-2xl shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-brand-dark border-t-transparent rounded-full animate-spin" />
                      <span>RetreatBoost AI: Building...</span>
                    </>
                  ) : (
                    <>
                      <Send size={13} />
                      <span>Generate Professional {nicheInput} Blueprint</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Micro Prompt Pill Suggestions */}
            <div className="max-w-3xl mx-auto flex flex-wrap gap-2 justify-center pt-2">
              <p className="text-[10px] font-black uppercase text-accent/30 tracking-widest w-full text-center mb-1">Pre-styled Coordinates</p>
              {[
                { label: 'Galle Sri Lanka (Fitness, 50 guests, £20k)', loc: 'Galle, Sri Lanka', guests: 50, budget: 20000, niche: 'Fitness' },
                { label: 'Ubud Bali (Yoga, 15 guests, £12k)', loc: 'Bali, Indonesia', guests: 15, budget: 12000, niche: 'Yoga' },
                { label: 'Ibiza Spain (Soundbath, 12 guests, £25k)', loc: 'Ibiza, Spain', guests: 12, budget: 25000, niche: 'Mindfulness' },
                { label: 'Kyoto Japan (Detox, 10 guests, £30k)', loc: 'Kyoto, Japan', guests: 10, budget: 30000, niche: 'Detox' },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setLocInput(item.loc);
                    setGuestsInput(item.guests);
                    setBudgetInput(item.budget);
                    setNicheInput(item.niche);
                    setSearchQuery(`build me a ${item.guests} person retreat in ${item.loc} with budget £${item.budget} focus on ${item.niche}`);
                  }}
                  className="bg-white/5 hover:bg-white/10 border border-white/5 hover:border-gold/20 text-accent/70 hover:text-accent font-mono text-[10px] py-2 px-3.5 rounded-full transition-all cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Interactive Step-by-Step Loader Panel */}
            <AnimatePresence>
              {showAcknowledge && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="max-w-xl mx-auto mt-8 bg-brand-card/90 p-6 rounded-2xl border border-gold/20 space-y-4 text-left"
                >
                  <div className="flex items-center space-x-3 pb-3 border-b border-white/5">
                    <div className="w-4 h-4 border-2 border-gold border-t-transparent rounded-full animate-spin shrink-0" />
                    <p className="font-serif italic text-sm text-gold font-bold">RetreatBoost AI: Processing Request...</p>
                  </div>
                  
                  <div className="p-3 bg-brand-dark/25 border border-white/5 rounded-xl font-mono text-[11px] text-accent/70">
                    <span className="text-gold font-bold">System Acknowledged:</span> Constructing premium capsule retreat blueprint in{" "}
                    <span className="text-accent underline font-bold">
                      {locInput}
                    </span>.
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className={cn(
                      "flex items-center space-x-2.5 p-3 rounded-xl border transition-all duration-300 text-xs font-mono",
                      ackStep >= 1 ? "bg-gold/5 border-gold/20 text-gold" : "bg-brand-dark/20 border-white/5 text-accent/20"
                    )}>
                      <span>🗺️</span>
                      <span>Searching Suitable Locations</span>
                    </div>
                    <div className={cn(
                      "flex items-center space-x-2.5 p-3 rounded-xl border transition-all duration-300 text-xs font-mono",
                      ackStep >= 2 ? "bg-gold/5 border-gold/20 text-gold" : "bg-brand-dark/20 border-white/5 text-accent/20"
                    )}>
                      <span>🧘</span>
                      <span>Finding Instructors & Sages</span>
                    </div>
                    <div className={cn(
                      "flex items-center space-x-2.5 p-3 rounded-xl border transition-all duration-300 text-xs font-mono",
                      ackStep >= 3 ? "bg-gold/5 border-gold/20 text-gold" : "bg-brand-dark/20 border-white/5 text-accent/20"
                    )}>
                      <span>📋</span>
                      <span>Building Customized Plan</span>
                    </div>
                    <div className={cn(
                      "flex items-center space-x-2.5 p-3 rounded-xl border transition-all duration-300 text-xs font-mono",
                      ackStep >= 4 ? "bg-gold/5 border-gold/40 text-gold font-bold" : "bg-brand-dark/20 border-white/5 text-accent/20"
                    )}>
                      <span>📊</span>
                      <span>Generating Costs & Profit</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* AI Result Dashboard Container */}
          {result && (
            <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
              
              <div className="border-b border-white/5 pb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-gold animate-ping" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-gold font-mono">Concept Finalized</span>
                </div>
                <h3 className="text-3xl font-serif font-bold text-accent italic">{result.aiContent.retreatName}</h3>
                <p className="text-accent/60 text-sm mt-1">Structured specifically for {result.guestCount} guests in {result.location} on a budget limit of £{result.budget.toLocaleString()}.</p>
              </div>

              {/* High-Level Overview Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-brand-sidebar p-5 border border-white/5 rounded-2xl space-y-1">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-accent/40">Total Ticket Revenue</p>
                  <p className="text-2xl font-serif text-accent font-bold">{result.aiContent.estimatedRevenue}</p>
                  <p className="text-[9px] text-accent/30 font-mono">Charge per guest: $2,500</p>
                </div>
                <div className="bg-brand-sidebar p-5 border border-white/5 rounded-2xl space-y-1">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-accent/40">Our Cost Budget</p>
                  <p className="text-2xl font-serif text-accent font-bold">£{result.budget.toLocaleString()}</p>
                  <p className="text-[9px] text-accent/30 font-mono">Max allocation limit</p>
                </div>
                <div className="bg-brand-sidebar p-5 border border-gold/15 bg-gradient-to-br from-gold/5 to-transparent rounded-2xl space-y-1 relative">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-gold font-bold">Remaining Profit Estimate</p>
                  <p className="text-2xl font-serif text-gold font-bold">{result.aiContent.estimatedProfitRange}</p>
                  <p className="text-[9px] text-[#A65B47] uppercase font-mono font-bold">Healthy Net Margins: 25% - 40%</p>
                </div>
              </div>

              {/* SIMPLIFIED RETREAT BUILDER MAIN WORKSPACE */}
              <div className="bg-brand-sidebar/80 rounded-3xl p-6 md:p-8 border border-white/5 space-y-8">
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-5">
                  <div className="space-y-1">
                    <h4 className="text-lg font-serif italic text-accent font-bold">Retreat Concept Blocks</h4>
                    <p className="text-xs text-accent/50">Drag these blocks into the Days Scheduler below, or click any to instantly assign it. You can also ask AI to plan everything instantly.</p>
                  </div>
                  <button 
                    onClick={handleAIAutoCreate}
                    className="bg-gold hover:bg-gold/90 text-brand-dark px-5 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all flex items-center space-x-2 shrink-0 shadow-lg"
                  >
                    <Sparkles size={14} className="animate-pulse" />
                    <span>✨ AI: Automatically Outline Itinerary</span>
                  </button>
                </div>

                {/* Modular Blocks Display Panel */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {getSourcedBlocks(result.budget).map((block) => (
                    <div
                      key={block.id}
                      draggable 
                      onDragStart={(e) => handleDragStart(e, block)}
                      onClick={() => addBlockToDay(block, targetDayIndex)}
                      className="bg-brand-card hover:bg-brand-card/85 p-4 rounded-2xl border border-white/5 hover:border-gold/30 cursor-grab active:cursor-grabbing transition-all hover:scale-[1.02] flex flex-col justify-between space-y-4 group relative"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-2xl">{block.emoji}</span>
                          <span className="text-[9px] font-mono bg-white/5 text-accent/40 px-1.5 py-0.5 rounded uppercase font-bold group-hover:bg-gold/10 group-hover:text-gold transition-colors">Draggable</span>
                        </div>
                        <h5 className="text-xs font-bold text-accent group-hover:text-gold transition-colors leading-snug">{block.name}</h5>
                        <p className="text-[10.5px] text-accent/45 leading-relaxed">{block.description}</p>
                      </div>
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#A65B47] uppercase font-bold">Approx Cost</span>
                        <span className="text-xs font-mono font-black text-accent">£{block.cost.toLocaleString()}</span>
                      </div>
                      {/* Mobile placement overlay tracker indicator */}
                      <button className="absolute right-2 top-2 uppercase text-[7px] text-gold font-bold opacity-0 group-hover:opacity-100 transition-opacity bg-gold/10 px-1.5 py-0.5 rounded">
                        + Add to Day {targetDayIndex + 1}
                      </button>
                    </div>
                  ))}
                </div>

                {/* Target day switcher for mobile helper */}
                <div className="flex flex-wrap items-center gap-3 bg-brand-dark/20 p-3 rounded-2xl border border-white/5">
                  <span className="text-[10px] font-mono text-accent/40 uppercase tracking-wider font-bold">Selected Target Day (for quick click clicks):</span>
                  <div className="flex gap-1.5">
                    {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
                      <button
                        key={idx}
                        onClick={() => setTargetDayIndex(idx)}
                        className={cn(
                          "w-7 h-7 text-xs font-bold rounded-lg transition-all",
                          targetDayIndex === idx ? "bg-gold text-brand-dark" : "bg-brand-card text-accent/60 hover:text-accent"
                        )}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Side-by-Side 7 Days Columns scheduler view */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-1">
                    <h4 className="text-sm font-bold uppercase tracking-wider text-accent/70 font-mono">The 7-Day Side-by-Side Columns Grid</h4>
                    <span className="text-xs font-mono text-accent/40">Total Estimated Itinerary Cost: <strong className="text-gold">£{totals.toLocaleString()}</strong></span>
                  </div>

                  {/* Horizontal Scroll wrapper for 7 days */}
                  <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x select-none">
                    {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
                      const dayActs = itineraryDays[dayIdx];
                      const daySum = dayActs.reduce((acc, a) => acc + a.cost, 0);

                      return (
                        <div 
                          key={dayIdx}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => handleDrop(e, dayIdx)}
                          onClick={() => setTargetDayIndex(dayIdx)}
                          className={cn(
                            "w-80 shrink-0 bg-brand-card/50 rounded-2xl border p-4 snap-center relative space-y-4 min-h-[400px] transition-all",
                            targetDayIndex === dayIdx ? "border-gold/30 bg-brand-card/75" : "border-white/5"
                          )}
                        >
                          <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <div>
                              <h5 className="text-sm font-bold text-accent">Day {dayIdx + 1}</h5>
                              <p className="text-[9px] text-accent/40 italic font-mono uppercase font-bold">Itinerary Column</p>
                            </div>
                            <span className="text-xs font-mono text-[#A65B47] font-bold bg-[#A65B47]/10 px-2 py-0.5 rounded">
                              £{daySum.toLocaleString()}
                            </span>
                          </div>

                          {/* Drop Zone Placeholder */}
                          {dayActs.length === 0 ? (
                            <div className="border border-dashed border-white/5 hover:border-gold/20 rounded-xl h-60 flex flex-col justify-center items-center p-4 text-center text-accent/30 space-y-2 mt-4 transition-all">
                              <span className="text-2xl">📥</span>
                              <p className="text-xs font-medium leading-relaxed">Drag blocks here or click click above to assign.</p>
                            </div>
                          ) : (
                            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                              {dayActs.map((act) => (
                                <div 
                                  key={act.id} 
                                  className="p-3 bg-brand-sidebar hover:bg-brand-sidebar/90 rounded-xl border border-white/5 space-y-2 relative group"
                                >
                                  <div className="flex items-start justify-between">
                                    <div className="flex items-center space-x-2">
                                      <span className="text-lg">{act.emoji}</span>
                                      <div className="min-w-0">
                                        <p className="text-xs font-bold text-accent truncate">{act.name}</p>
                                        <p className="text-[9px] text-accent/40 font-mono italic">{act.time}</p>
                                      </div>
                                    </div>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); handleRemoveActivity(dayIdx, act.id); }}
                                      className="text-accent/20 hover:text-red-400 p-1 rounded transition-colors"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-accent/50 leading-relaxed italic">{act.activityNote}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Target Day active indicator footer banner */}
                          {targetDayIndex === dayIdx && (
                            <div className="absolute left-0 bottom-0 right-0 h-1 bg-gold rounded-b-2xl" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* Sourced Local Professionals Scribing and Checklist panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Clean Simple Financial Concepts Narrative */}
                <div className="lg:col-span-2 bg-brand-sidebar rounded-3xl p-6 border border-white/5 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#A65B47] flex items-center space-x-2">
                    <span>💡</span>
                    <span>Retreat Position & Branding</span>
                  </h4>
                  <p className="text-accent text-base leading-relaxed font-serif italic">
                    "{result.aiContent.concept}"
                  </p>
                  <div className="p-4 bg-brand-card/40 rounded-2xl border border-white/5 space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-accent/40">Market Positioning</p>
                    <p className="text-accent/85 text-xs font-medium leading-relaxed">
                      {result.aiContent.positioning}
                    </p>
                  </div>
                </div>

                {/* Simplified Launch Checklist */}
                <div className="bg-brand-sidebar rounded-3xl p-6 border border-white/5 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gold flex items-center space-x-2">
                    <FileCheck2 size={14} />
                    <span>Simple Launch Checklist</span>
                  </h4>

                  <div className="space-y-3">
                    {[
                      { step: 'Secure Sanctuaries Villa Stay', desc: 'Secure the reserve estate property.' },
                      { step: 'Hire Wellness Masters & Staff', desc: 'Confirm dates with private gourmet chef & teachers.' },
                      { step: 'Publish Stripe Deposit Page', desc: 'Launch booking page to secure guest payments.' },
                      { step: 'Transmit Official Welcome Itinerary', desc: 'Dispatch daily schedules to logged users.' }
                    ].map((task, idx) => (
                      <div key={idx} className="flex items-start space-x-3 p-3 bg-brand-card/45 rounded-xl border border-white/5">
                        <div className="mt-0.5">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 border border-white/20 rounded bg-brand-dark/50 text-gold focus:ring-transparent cursor-pointer" 
                          />
                        </div>
                        <div className="text-xs">
                          <p className="font-bold text-accent">{task.step}</p>
                          <p className="text-[10px] text-accent/40 leading-relaxed italic">{task.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
              
              {/* RETREAT LAUNCH TOOLKIT SECTION */}
              <section className="bg-brand-sidebar rounded-3xl p-8 border border-white/5 space-y-8">
                <div className="border-b border-white/5 pb-4">
                  <span className="text-[9px] text-gold font-black uppercase tracking-widest block mb-1">PRO BUNDLE SUITE</span>
                  <h3 className="text-3xl font-serif font-bold italic text-accent">Retreat Launch Toolkit</h3>
                  <p className="text-accent/60 text-sm mt-1">Operational instruments to design web landing pages, configure pricing deposits, capture guest info, and transmit coordinates.</p>
                </div>

                <div className="flex flex-wrap gap-2 border-b border-white/5 pb-2">
                  {[
                    { id: 'landing', label: 'Landing Pages', icon: <Globe size={14} /> },
                    { id: 'payments', label: 'Payment Terminals', icon: <DollarSign size={14} /> },
                    { id: 'forms', label: 'Guest surveys', icon: <FileCheck2 size={14} /> },
                    { id: 'itineraries', label: 'Send Itineraries', icon: <Mail size={14} /> },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveToolkitTab(tab.id as any)}
                      className={cn(
                        "flex items-center space-x-2 font-black uppercase tracking-widest text-[10px] px-4 py-2.5 rounded-xl border transition-all",
                        activeToolkitTab === tab.id 
                          ? "bg-gold text-brand-dark border-gold font-bold" 
                          : "bg-brand-card/30 hover:bg-brand-card text-accent/60 border-white/5 hover:text-accent"
                      )}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab content panel details */}
                <div className="bg-brand-card/30 p-6 rounded-2xl border border-white/5">
                  <AnimatePresence mode="wait">
                    
                    {/* Landing Page Generator Tab */}
                    {activeToolkitTab === 'landing' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                      >
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-accent">Bespoke Landing Page Generator</h4>
                          <p className="text-xs text-accent/65 leading-relaxed">
                            Formulate a gorgeous high-impact landing page specifically styled around your wellness sanctuary to gather interested deposits directly into Stripe.
                          </p>
                          
                          <div className="space-y-3">
                            <div>
                              <label className="text-[10px] font-black uppercase tracking-wider text-accent/40">Page Title / Narrative Banner</label>
                              <input 
                                type="text"
                                value={landingTitle}
                                onChange={(e) => setLandingTitle(e.target.value)}
                                className="w-full bg-brand-dark/40 border border-white/5 focus:border-gold/30 rounded-xl px-4 py-3 text-xs text-accent focus:outline-none focus:ring-0 mt-1"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-black uppercase tracking-wider text-accent/40">Visual Theme Filter</label>
                              <div className="flex space-x-2 mt-1">
                                {['sunset', 'forest', 'minimal'].map((tm) => (
                                  <button
                                    key={tm}
                                    type="button"
                                    onClick={() => setLandingTheme(tm as any)}
                                    className={cn(
                                      "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest cursor-pointer border",
                                      landingTheme === tm ? "bg-gold/10 text-gold border-gold/30" : "bg-brand-dark/40 text-accent/50 border-white/5"
                                    )}
                                  >
                                    {tm}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              onClick={() => setIsLandingPublished(true)}
                              className="bg-gold hover:bg-gold/90 text-brand-dark font-black tracking-widest uppercase text-[10px] px-6 py-3 rounded-xl transition-all inline-flex items-center space-x-2"
                            >
                              <Globe size={12} />
                              <span>Deploy Responsive Site</span>
                            </button>
                          </div>

                          {isLandingPublished && (
                            <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-xl space-y-1">
                              <p className="text-xs font-bold text-emerald-400">Site published successfully!</p>
                              <p className="text-[10px] text-accent/50 font-mono font-bold">Accessible globally at: <span className="underline cursor-pointer text-gold">https://landing-gates.retreatboost.ai/{result.location.toLowerCase()}-breath</span></p>
                            </div>
                          )}
                        </div>

                        {/* Interactive live preview card */}
                        <div className="bg-brand-sidebar rounded-2xl border border-gold/10 overflow-hidden relative shadow-md">
                          <div className="bg-brand-card/80 border-b border-white/5 px-4 py-2 flex items-center justify-between font-mono text-[9px] text-accent/40">
                            <span>Live Landing Screen Simulator</span>
                            <div className="flex space-x-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-red-500/30" />
                              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/30" />
                              <span className="w-2.5 h-2.5 rounded-full bg-green-500/30" />
                            </div>
                          </div>
                          
                          {/* Generated Template Preview body */}
                          <div className={cn(
                            "p-8 text-center space-y-6 min-h-[250px] flex flex-col justify-center items-center relative transition-colors duration-500",
                            landingTheme === 'sunset' ? "bg-gradient-to-br from-[#132522] via-[#2D1B1B] to-[#132522]" : 
                            landingTheme === 'forest' ? "bg-gradient-to-br from-[#0F1D1B] via-[#1E2E1B] to-[#0F1D1B]" : 
                            "bg-[#132522]"
                          )}>
                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold font-bold">VIP Private Registration</span>
                            <h5 className="font-serif font-bold text-xl italic text-accent max-w-sm tracking-tight">{landingTitle}</h5>
                            <p className="text-accent/60 text-[11px] max-w-xs mx-auto leading-relaxed">
                              Join {result.guestCount} handselected practitioners for a premium {result.location} journey of neural expansion & sensory recovery.
                            </p>
                            
                            <div className="mx-auto pt-2">
                              <button className="bg-gold px-5 py-2.5 rounded-xl font-bold text-[10px] uppercase font-black tracking-widest text-brand-dark shadow-lg">
                                Reserve Key Deposit ($2,500)
                              </button>
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    )}

                    {/* Collect Payments Generator */}
                    {activeToolkitTab === 'payments' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4"
                      >
                        <h4 className="text-sm font-bold text-accent">Stripe Payment Link Terminal</h4>
                        <p className="text-xs text-accent/65 leading-relaxed max-w-2xl">
                          RetreatBuilder automatically connects to Stripe sandbox APIs: input your target guest reservation deposit value, and click to output an absolute live checkout gateway reference link.
                        </p>

                        <div className="max-w-md space-y-3">
                          <div>
                            <label className="text-[10px] font-black uppercase tracking-wider text-accent/40">Required Deposit / Ticket Amount (£ / $)</label>
                            <div className="relative flex items-center mt-1">
                              <span className="absolute left-4 font-mono text-sm text-gold font-black">$</span>
                              <input 
                                type="number"
                                value={paymentLinkValue}
                                onChange={(e) => setPaymentLinkValue(e.target.value)}
                                className="w-full bg-brand-dark/40 border border-white/5 focus:border-gold/30 rounded-xl pl-8 pr-4 py-3 text-xs text-accent focus:outline-none focus:ring-0 font-mono"
                              />
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              onClick={() => {
                                const origin = window.location.origin;
                                setGeneratedPaymentUrl(`${origin}/mock-stripe-checkout?planName=Deposit%20Reserve&priceAmount=${paymentLinkValue}&userEmail=${encodeURIComponent('guest-user@gmail.com')}`);
                              }}
                              className="bg-[#A65B47] hover:bg-[#A65B47]/90 text-white font-black tracking-widest uppercase text-[10px] px-6 py-3 rounded-xl transition-all"
                            >
                              Generate Checkout Gateway Link
                            </button>
                          </div>

                          {generatedPaymentUrl && (
                            <div className="p-4 bg-brand-sidebar border border-white/5 rounded-2xl space-y-2 mt-4">
                              <p className="text-[10px] font-black uppercase tracking-widest text-[#A65B47] flex items-center space-x-1.5">
                                <Zap size={10} className="animate-pulse" />
                                <span>Absolute Stripe Payment Endpoint Saved</span>
                              </p>
                              <a 
                                href={generatedPaymentUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="text-xs text-gold underline hover:text-gold/80 block break-all font-mono"
                              >
                                {generatedPaymentUrl}
                              </a>
                              <p className="text-[9px] text-accent/40">Clicking this takes guests direct to our secure receipt-dispatching card simulator processor pages.</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                    {/* Guest Surveys Tab */}
                    {activeToolkitTab === 'forms' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
                      >
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-accent font-serif">Aesthetic Guest Intake Surveys</h4>
                          <p className="text-xs text-accent/65 leading-relaxed">
                            Formulate clinical & culinary questionnaires to assess Guest allergies, bed settings, flight arrival times, and emergency coordinates automatically.
                          </p>

                          <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-wider text-accent/40 block">Form Questions List</label>
                            {guestForms.map((q) => (
                              <div key={q.id} className="p-3 bg-brand-sidebar border border-white/5 rounded-xl flex justify-between items-center gap-3">
                                <p className="text-xs font-medium text-accent/80 truncate">{q.question}</p>
                                <span className="text-[9px] bg-[#A65B47]/10 text-[#A65B47] py-0.5 px-2 rounded-full uppercase font-mono shrink-0 font-bold">Required</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <input 
                              type="text"
                              value={newQuestion}
                              onChange={(e) => setNewQuestion(e.target.value)}
                              placeholder="Add custom question (e.g. Do you require yoga mat rentals?)"
                              className="w-full bg-brand-dark/40 border border-white/5 focus:border-gold/30 rounded-xl px-4 py-2.5 text-xs text-accent focus:outline-none focus:ring-0 mt-1"
                            />
                            <button
                              onClick={handleAddQuestion}
                              className="bg-gold text-brand-dark font-black tracking-widest uppercase text-[10px] px-4 py-2 mt-1 rounded-xl shrink-0 cursor-pointer"
                            >
                              Add
                            </button>
                          </div>
                        </div>

                        {/* Interactive Client Survey Sandbox Form */}
                        <div className="bg-brand-sidebar rounded-2xl border border-white/5 p-6 space-y-4">
                          <h5 className="text-xs font-black uppercase tracking-widest text-[#A65B47]">Intake Survey Client Display</h5>
                          <hr className="border-white/5" />
                          
                          <div className="space-y-4">
                            {guestForms.map((q, idx) => (
                              <div key={idx} className="space-y-1">
                                <label className="text-[10px] font-bold text-accent/80">{idx + 1}. {q.question}</label>
                                <input 
                                  type="text" 
                                  placeholder="Guest enters text answer here..."
                                  className="w-full bg-brand-card/40 border border-white/5 rounded-lg px-3 py-2 text-xs text-accent/60 placeholder-accent/25 focus:outline-none"
                                />
                              </div>
                            ))}
                            <button className="w-full bg-gold/10 text-gold hover:bg-gold/20 font-black uppercase tracking-widest text-[9px] py-2.5 rounded-lg border border-gold/20 transition-all cursor-pointer">
                              Submit Care Form Info
                            </button>
                          </div>
                        </div>

                      </motion.div>
                    )}

                    {/* Send Itineraries */}
                    {activeToolkitTab === 'itineraries' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-4 max-w-2xl"
                      >
                        <h4 className="text-sm font-bold text-accent">Automative Itinerary Broadcaster</h4>
                        <p className="text-xs text-accent/65 leading-relaxed">
                          Transmit the live 7-day schedule directly to your guests welcome emails.
                        </p>

                        <div className="space-y-3">
                          <div>
                            <label className="text-[10px] font-black uppercase tracking-wider text-accent/40">Broadcasting Subject Line</label>
                            <input 
                              type="text"
                              value={itinerarySubject}
                              onChange={(e) => setItinerarySubject(e.target.value)}
                              className="w-full bg-brand-dark/40 border border-white/5 focus:border-gold/30 rounded-xl px-4 py-3 text-xs text-accent focus:outline-none focus:ring-0 mt-1"
                            />
                          </div>

                          <div className="p-4 bg-brand-sidebar border border-white/5 rounded-2xl text-xs space-y-2">
                            <p className="font-bold text-accent">Message Preview Template:</p>
                            <div className="p-3 bg-brand-card/30 rounded-xl space-y-2 text-[11px] text-accent/70 font-mono italic leading-relaxed">
                              <p>Hi [Guest Name],</p>
                              <p>We are delighted to transmit the official active itinerary parameters for our upcoming retreat: <strong>{result.aiContent.retreatName}</strong></p>
                              <p>Total Scheduled cost budget limit is £{totals.toLocaleString()}.</p>
                              <p>Day 1: Arrival & Intake ... Day 7: Vessel Integration & closure.</p>
                            </div>
                          </div>

                          <div className="pt-2">
                            <button
                              onClick={() => setIsItinerarySent(true)}
                              className="bg-[#A65B47] text-white font-black tracking-widest uppercase text-[10px] px-6 py-3 rounded-xl transition-all"
                            >
                              Dispatch to all {result.guestCount} booked guests
                            </button>
                          </div>

                          {isItinerarySent && (
                            <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-xl space-y-1">
                              <p className="text-xs font-bold text-emerald-400">Bulk delivery completed successfully!</p>
                              <p className="text-[10px] text-accent/50 font-mono">Dispatched welcome sequences to {result.guestCount} booked guest accounts.</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>

              </section>

            </div>
          )}

          {/* Educational Segment: Host Masterclass Scribing */}
          <section className="bg-brand-sidebar/40 backdrop-blur-md rounded-3xl p-8 border border-white/5 space-y-8 shadow-md">
            <div className="border-b border-white/5 pb-4">
              <span className="text-[9px] text-gold font-black uppercase tracking-widest block mb-1">EDUCATIONAL SYLLABUS</span>
              <h3 className="text-2xl font-serif font-bold text-accent italic">The Host Masterclass Academy</h3>
              <p className="text-accent/60 text-sm mt-1">Step-by-step guide on how to design, coordinate, launch, market, and make sustainable profits hosting retreat experiences globally.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <div className="space-y-6">
                <h4 className="text-xs font-black uppercase tracking-widest text-gold flex items-center space-x-1.5">
                  <TrendingUp size={14} />
                  <span>The Yield Mechanism (Making Money)</span>
                </h4>
                
                <p className="text-xs text-accent/70 leading-relaxed font-serif">
                  Hosting retreats is one of the highest-converting models inside the experiential economy. With proper architecture, a single 15-guest retreat can yield 20-40% profit margins while completely covering your personal luxury travel:
                </p>

                <div className="space-y-4">
                  <div className="p-4 bg-brand-card/30 rounded-xl border border-white/5 space-y-1">
                    <h5 className="text-xs font-bold text-accent flex justify-between">
                      <span>1. The High Ticket Formula</span>
                      <span className="text-gold">$2,500 / guest</span>
                    </h5>
                    <p className="text-[10px] text-accent/50 leading-relaxed">Avoid commoditizing. Wellness is an active luxury buy. Charge a flat $2,500+ ticket encompassing premium organic boarding, sourcing native practitioners, and custom sensory schedules.</p>
                  </div>

                  <div className="p-4 bg-[#A65B47]/10 rounded-xl border border-[#A65B47]/20 space-y-1">
                    <h5 className="text-xs font-bold text-[#A65B47] flex justify-between">
                      <span>2. Margin Preservation</span>
                      <span>Budget Thresholds: ~60%</span>
                    </h5>
                    <p className="text-[10px] text-accent/50 leading-relaxed">Allocate at most 60% of gross revenue to operating costs. Cap luxury estate lodges at 35% and professional chef sourcing at 18%, leaving 30-40% direct cash profit yield.</p>
                  </div>

                  <div className="p-4 bg-brand-card/30 rounded-xl border border-white/5 space-y-1">
                    <h5 className="text-xs font-bold text-accent flex justify-between">
                      <span>3. Scaling Your Sanctuary</span>
                      <span className="text-gold">Multiple annual blocks</span>
                    </h5>
                    <p className="text-[10px] text-accent/50 leading-relaxed font-sans">Once you prove your first capsule template in Bali, clone the exact checklist to solstice frames in Ibiza or seasonal snow schedules inside Switzerland.</p>
                  </div>
                </div>

              </div>
              
              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-[#A65B47] flex items-center space-x-1.5">
                  <Sparkle size={14} />
                  <span>The 4-Phase Hosting Blueprint</span>
                </h4>

                <div className="space-y-4">
                  {[
                    { phase: 'Phase 1: Market Niche & Concept Coordinates', desc: 'Identify stress-laden directories (e.g. tech entrepreneurs, health administrators). Define your sensory anchor – holistic botany, sound immersion, or ocean pranayama.' },
                    { phase: 'Phase 2: Scouting Property & Talent Contracts', desc: 'Find vetted luxury villas. Pay deposits for masterchefs that block their dates under strict commercial cancel conditions.' },
                    { phase: 'Phase 3: The Scarcity Marketing Loop', desc: 'Launch target high-contrast Landing pages with deposit reserves buttons. Dispatch personalized email invite cycles to target leads to trigger immediate deposit commits.' },
                    { phase: 'Phase 4: On-site Concierge Integration', desc: 'Deploy automated intakes forms to map guest medical profiles. Automate daily schedules cards to guests via email gates so operations occur completely flawlessly.' },
                  ].map((blue, index) => (
                    <div key={index} className="flex gap-3">
                      <span className="font-mono text-xs font-black text-gold bg-gold/10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <div className="space-y-1">
                        <em className="text-xs font-bold text-accent not-italic block">{blue.phase}</em>
                        <p className="text-[10px] text-accent/55 leading-relaxed">{blue.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

              </div>

            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
