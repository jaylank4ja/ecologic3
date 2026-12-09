import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import PremiumLockScreen from '../components/PremiumLockScreen';
import { useAuth } from '../context/AuthContext';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Star, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight,
  BrainCircuit,
  MessageSquareQuote,
  CheckCircle2,
  FileSpreadsheet,
  Plus,
  X,
  RefreshCcw,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Award
} from 'lucide-react';
import { cn } from '../lib/utils';
import { generateFeedbackSummary } from '../services/geminiService';
import Markdown from 'react-markdown';
import { 
  initGoogleAuth, 
  loginWithGoogle, 
  logoutGoogle, 
  createGoogleSheetReport 
} from '../services/googleAuth';

interface FeedbackItem {
  id: string;
  guestName: string;
  retreatName: string;
  rating: number;
  comment: string;
  date: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export default function Insights() {
  const { isChef, isPro, isEnterprise, isAdmin, profile } = useAuth() as any;
  const isLocked = !isChef && !isPro && !isEnterprise && !isAdmin;

  // Active Insights Tab
  const [activeTab, setActiveTab] = useState<'overview' | 'nps' | 'conversions' | 'payments' | 'recommendations'>('overview');

  // AI Summary & Reports
  const [summary, setSummary] = useState<string | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [showExportSuccess, setShowExportSuccess] = useState(false);
  const [exportedSheetUrl, setExportedSheetUrl] = useState<string | null>(null);

  // Feedbacks / Reviews list
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([
    {
      id: "f-1",
      guestName: "Sophia Loren",
      retreatName: "Amalfi Coast Sanctuary",
      rating: 5,
      comment: "The plant-based dining and the sunrise yoga sessions were life-changing. Everything was perfectly organized!",
      date: "2026-05-18",
      sentiment: "positive"
    },
    {
      id: "f-2",
      guestName: "Aurelius Thompson",
      retreatName: "Kyoto Zen Detox Sanctuary",
      rating: 5,
      comment: "Finding silence in Kurama ryokan was therapeutic. The traditional Shojin Ryori meals matched the deep spiritual mindfulness perfectly.",
      date: "2026-05-15",
      sentiment: "positive"
    },
    {
      id: "f-3",
      guestName: "Emily Sterling",
      retreatName: "Amalfi Coast Sanctuary",
      rating: 4,
      comment: "Gorgeous setting and highly qualified experts. The active roster made scheduling simple, though I would love longer afternoon tea breaks.",
      date: "2026-05-12",
      sentiment: "neutral"
    }
  ]);

  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGenerateReport = async () => {
    setReportLoading(true);
    const result = await generateFeedbackSummary(feedbacks);
    setSummary(result);
    setReportLoading(false);
  };

  const handleExportToGoogleSheets = async () => {
    if (!googleToken) {
      alert("Please link your Google Account first to export analysis parameters.");
      return;
    }
    setExportLoading(true);
    try {
      const rows = [
        ["RETREATBOOST INSIGHTS SUMMARY REPORT", "", "", "", ""],
        ["Generated on:", new Date().toLocaleString(), "", "", ""],
        ["Average Guest Rating:", `${averageRating.toFixed(2)} / 5.0`, "", "", ""],
        ["", "", "", "", ""],
        ["Guest Name", "Retreat Name", "Rating", "Date", "Review Comment"]
      ];

      feedbacks.forEach(f => {
        rows.push([f.guestName, f.retreatName, String(f.rating), f.date, f.comment]);
      });

      if (summary) {
        rows.push(["", "", "", "", ""]);
        rows.push(["AI GENERATED RECOMMENDATIONS AND RECOMMENDATION REPORT", "", "", "", ""]);
        const summaryLines = summary.split("\n");
        summaryLines.forEach(line => {
          if (line.trim()) rows.push([line, "", "", "", ""]);
        });
      }

      const result = await createGoogleSheetReport(
        `RetreatBoost Insights & Feedback Report - ${new Date().toLocaleDateString()}`,
        googleToken,
        rows
      );

      setExportedSheetUrl(result.url);
      setShowExportSuccess(true);
      setTimeout(() => setShowExportSuccess(false), 5000);
    } catch (err: any) {
      console.error(err);
      alert(`Google Sheets export failed: ${err.message}`);
    } finally {
      setExportLoading(false);
    }
  };

  // Stats calculate
  const averageRating = feedbacks.length > 0 
    ? feedbacks.reduce((acc, curr) => acc + curr.rating, 0) / feedbacks.length 
    : 0;

  const npsScore = 86; // Net Promoter Score simulation
  const guestSatisfaction = 94.2; // % guest satisfaction score
  const attendanceMetric = "96.4%"; // attendance / occupancy tracking
  const conversionRate = "4.2%"; // guest tickets funnel conversion tracking

  const stats = [
    { label: 'Retreat Analytics (Revenue)', value: '£18,400', change: '+22.4%', icon: <DollarSign size={20} />, trend: 'up' },
    { label: 'Guest Satisfaction', value: `${guestSatisfaction}%`, change: '+3.5%', icon: <Star size={20} fill="currentColor" />, trend: 'up' },
    { label: 'NPS Score', value: `+${npsScore}`, change: 'High Loyalty', icon: <Award size={20} />, trend: 'up' },
    { label: 'Bookings Conversion Rate', value: conversionRate, change: '+1.2%', icon: <TrendingUp size={20} />, trend: 'up' },
  ];

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <PremiumLockScreen 
            featureName="Insights & Feedback" 
            featureDesc="Visual NPS reporting dashboards, detailed attendance metrics, payment analytics tracking, and AI-generated satisfaction summaries are locked. Upgrade to Pro Elite to unlock Insights."
            icon={<BarChart3 size={36} />}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 text-left">
        <div className="max-w-6xl mx-auto space-y-12">
          
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-serif font-bold italic text-accent">Performance <span className="text-accent/60">Insights</span></h1>
              <p className="text-accent/40 text-sm italic">Detailed breakdown of retreat analytics, guest feedback, reviews, sentiment analysis, and NPS scores.</p>
            </div>
            
            <div className="flex items-center space-x-3">
               {googleUser ? (
                 <div className="flex items-center space-x-2 bg-brand-sidebar border border-white/5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase">
                    <span className="text-accent/60 text-emerald-400 font-mono">Linked G-Workspace</span>
                 </div>
               ) : (
                 <p className="text-[10px] text-accent/30 font-bold tracking-widest uppercase">Sheets Integration Enabled</p>
               )}
            </div>
          </header>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
             {stats.map((item, i) => (
               <div key={i} className="bg-brand-card p-6 rounded-[2rem] border border-white/5 space-y-4 shadow-sm hover:border-gold/20 transition-all">
                  <div className="flex justify-between items-start">
                     <div className="p-2.5 bg-gold/10 text-gold rounded-xl border border-gold/20">
                        {item.icon}
                     </div>
                     <span className="text-[10px] font-mono text-secondary font-black">{item.change}</span>
                  </div>
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">{item.label}</p>
                     <p className="text-3xl font-serif font-bold italic text-accent mt-1">{item.value}</p>
                  </div>
               </div>
             ))}
          </div>

          {/* Insights Sub-Navigation */}
          <div className="flex flex-wrap gap-2 border-b border-white/5 pb-4">
             {[
               { id: 'overview', label: 'Retreat Analytics & Reviews', icon: <MessageSquareQuote size={13} /> },
               { id: 'nps', label: 'Satisfaction & NPS Scores', icon: <Star size={13} /> },
               { id: 'conversions', label: 'Attendance & Conversions', icon: <Users size={13} /> },
               { id: 'payments', label: 'Payment Analytics & Revenue', icon: <DollarSign size={13} /> },
               { id: 'recommendations', label: 'AI Generated Recommendations', icon: <BrainCircuit size={13} /> }
             ].map(nav => (
               <button
                 key={nav.id}
                 onClick={() => setActiveTab(nav.id as any)}
                 className={cn(
                   "flex items-center space-x-2 px-5 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer",
                   activeTab === nav.id 
                     ? "bg-gold text-brand-dark shadow-xl" 
                     : "bg-brand-sidebar border border-white/5 text-accent/60 hover:text-accent hover:border-gold/30"
                 )}
               >
                 {nav.icon}
                 <span>{nav.label}</span>
               </button>
             ))}
          </div>

          {/* Grid Layout depending on tab */}
          <div className="space-y-8">
             
             {activeTab === 'overview' && (
                <div className="grid lg:grid-cols-5 gap-8">
                   <div className="lg:col-span-3 space-y-6">
                      <div className="flex items-center justify-between">
                         <h3 className="text-lg font-serif font-bold italic text-accent">Recent Guest Feedback & Sentiment</h3>
                         <span className="text-[10px] font-black uppercase text-accent/30 font-bold">Updated Live</span>
                      </div>
                      <div className="space-y-4">
                         {feedbacks.map(f => (
                           <div key={f.id} className="bg-brand-sidebar/40 border border-white/5 p-6 rounded-[2rem] hover:bg-white/5 transition-all">
                              <div className="flex justify-between items-start mb-2">
                                 <div>
                                    <p className="text-sm font-bold text-accent">{f.guestName}</p>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">{f.retreatName}</p>
                                 </div>
                                 <div className="flex items-center space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star key={i} size={11} fill={i < f.rating ? "currentColor" : "none"} className={i < f.rating ? "text-gold" : "text-white/5"} />
                                    ))}
                                 </div>
                              </div>
                              <p className="text-xs text-accent/60 italic leading-relaxed">"{f.comment}"</p>
                              <div className="mt-4 flex justify-between items-center text-[9px] font-black uppercase tracking-widest">
                                 <span className="text-accent/35">{f.date}</span>
                                 <span className={cn(
                                   "px-2.5 py-0.5 rounded-full font-black",
                                   f.sentiment === 'positive' ? "bg-secondary/15 text-secondary" : "bg-amber-400/10 text-amber-500"
                                 )}>
                                    {f.sentiment} mapping
                                 </span>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>

                   {/* Cost distribution bento item */}
                   <div className="lg:col-span-2 space-y-6">
                      <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
                         <h3 className="text-lg font-serif font-bold italic text-accent">Resource Allocation</h3>
                         <p className="text-xs text-accent/40 leading-relaxed font-semibold italic">A breakdown of how your retreat budgets and revenues are currently allocated across direct service operations.</p>
                         <div className="space-y-4">
                            {[
                              { label: 'Private Chef Culinary Sourcing', val: 35, color: 'bg-gold' },
                              { label: 'Luxury Sanctuary Venue Hire', val: 40, color: 'bg-secondary' },
                              { label: 'Growth Leads & Ads Procurement', val: 15, color: 'bg-accent/20' },
                              { label: 'Insurance, Admin & Platform Fees', val: 10, color: 'bg-white/10' }
                            ].map((seg, i) => (
                              <div key={i} className="space-y-2 text-xs">
                                 <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                    <span className="text-accent/60">{seg.label}</span>
                                    <span className="text-gold">{seg.val}%</span>
                                 </div>
                                 <div className="h-2 bg-brand-sidebar rounded-full overflow-hidden border border-white/5">
                                    <div className={cn("h-full", seg.color)} style={{ width: `${seg.val}%` }} />
                                 </div>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             )}

             {activeTab === 'nps' && (
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <div className="flex items-center space-x-3 text-gold">
                         <Star size={24} fill="currentColor" />
                         <h3 className="text-lg font-serif font-bold italic text-accent">NPS & Satisfaction Diagnostic</h3>
                      </div>
                      <p className="text-xs text-accent/40 italic">Review active user scoring and referral alignment ratios securely.</p>
                      
                      <div className="grid grid-cols-3 gap-4 text-center">
                         <div className="bg-brand-sidebar p-5 rounded-2xl border border-white/5 space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Promoters</p>
                            <p className="text-2xl font-serif font-bold italic text-secondary">88%</p>
                         </div>
                         <div className="bg-brand-sidebar p-5 rounded-2xl border border-white/5 space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Passives</p>
                            <p className="text-2xl font-serif font-bold italic text-accent/40">10%</p>
                         </div>
                         <div className="bg-brand-sidebar p-5 rounded-2xl border border-white/5 space-y-1">
                            <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Detractors</p>
                            <p className="text-2xl font-serif font-bold italic text-red-500">2%</p>
                         </div>
                      </div>

                      <div className="p-5 bg-brand-sidebar rounded-2xl border border-white/5 space-y-2">
                         <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Satisfaction Index Summary</p>
                         <p className="text-xs text-accent/70 leading-relaxed italic">"94% of respondents noted that nutritional dietary coverage by authorized private culinary directors represents the most highly praised element of their stay."</p>
                      </div>
                   </div>

                   <div className="bg-gradient-to-br from-secondary/5 via-brand-card to-brand-sidebar p-8 rounded-[2.5rem] border border-white/5 flex flex-col justify-between">
                      <div className="space-y-4">
                         <h3 className="text-lg font-serif font-bold italic text-accent">NPS Benchmarks</h3>
                         <p className="text-xs text-accent/40 leading-relaxed font-semibold">Your Net Promoter Score of +86 ranks inside the top 5% of global luxury hospitality hosts and premium retreat organizers.</p>
                         <div className="space-y-3">
                            {[
                              { label: 'Your Score', val: 86, color: 'bg-secondary' },
                              { label: 'Luxury Hospitality Avg.', val: 62, color: 'bg-gold' },
                              { label: 'General Travel Sector Avg.', val: 41, color: 'bg-white/15' }
                            ].map((b, idx) => (
                              <div key={idx} className="space-y-1">
                                 <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-accent/60">
                                    <span>{b.label}</span>
                                    <span>{b.val}</span>
                                 </div>
                                 <div className="h-1 bg-brand-sidebar rounded-full overflow-hidden">
                                    <div className={cn("h-full", b.color)} style={{ width: `${b.val}%` }} />
                                 </div>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             )}

             {activeTab === 'conversions' && (
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <h3 className="text-lg font-serif font-bold italic text-accent">Attendance & Room Occupancy</h3>
                      <p className="text-xs text-accent/40 italic">Review guest check-in diagnostics and attendance ratios for scheduled daily yoga, classes and massage loops.</p>
                      
                      <div className="grid grid-cols-2 gap-4">
                         <div className="bg-brand-sidebar p-5 rounded-2xl border border-white/5">
                            <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Average Check-in</p>
                            <p className="text-2xl font-serif font-bold italic text-accent">{attendanceMetric}</p>
                         </div>
                         <div className="bg-brand-sidebar p-5 rounded-2xl border border-white/5">
                            <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Re-engagement</p>
                            <p className="text-2xl font-serif font-bold italic text-gold">42% loyalty</p>
                         </div>
                      </div>
                   </div>

                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <h3 className="text-lg font-serif font-bold italic text-accent font-serif">Funnel & Payout Conversions</h3>
                      <p className="text-xs text-accent/40 italic">Calculate the percentage conversion from initial landing page impressions down to full ticket downpayments.</p>
                      <div className="space-y-4">
                         {[
                           { name: "Impressions", stat: "17,800", percentage: "100%" },
                           { name: "Leads Captured", stat: "950", percentage: "5.3%" },
                           { name: "Booking Applications", stat: "142", percentage: "15.0%" },
                           { name: "Confirmed Retreaters", stat: "24", percentage: "16.9%" }
                         ].map((item, idx) => (
                           <div key={idx} className="flex justify-between items-center bg-brand-sidebar p-4 rounded-xl border border-white/5 text-xs">
                              <span className="font-bold text-accent/70">{item.name}</span>
                              <div className="flex items-center space-x-4">
                                 <span className="font-mono text-accent">{item.stat}</span>
                                 <span className="bg-gold/10 text-gold px-2.5 py-0.5 rounded text-[10px] font-mono font-bold">{item.percentage}</span>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             )}

             {activeTab === 'payments' && (
                <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-8">
                   <div className="flex justify-between items-center border-b border-white/5 pb-4">
                      <div>
                         <h3 className="text-lg font-serif font-bold italic text-accent">Payment Analytics & Revenue</h3>
                         <p className="text-xs text-accent/40 italic mt-1">Unified tracking of ticket deposits, culinary payouts, and overall profit pipeline.</p>
                      </div>
                      <span className="text-[10px] text-accent/30 font-bold uppercase tracking-widest">Escrow Summary</span>
                   </div>

                   <div className="overflow-x-auto no-scrollbar -mx-4 px-4">
                      <div className="h-64 min-w-[600px] flex items-end justify-between px-4 pb-4">
                         {[40, 60, 45, 80, 95, 75, 85, 100, 90, 110, 105, 120].map((h, i) => (
                           <div
                             key={i}
                             className={cn(
                               "w-6 md:w-8 rounded-t-lg relative group transition-all duration-500",
                               i % 3 === 0 ? "bg-gold/40" : (i % 3 === 1 ? "bg-secondary/40" : "bg-accent/10")
                             )}
                             style={{ height: `${h}%` }}
                           >
                             <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-brand-sidebar px-2 py-1 rounded text-[10px] font-black border border-white/10 z-10">
                               £{h * 20}
                             </div>
                           </div>
                         ))}
                      </div>
                      <div className="flex justify-between min-w-[600px] px-4 text-[10px] font-black uppercase tracking-widest text-accent/20">
                         {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m => <span key={m}>{m}</span>)}
                      </div>
                   </div>
                </div>
             )}

             {activeTab === 'recommendations' && (
                <div className="grid lg:grid-cols-5 gap-8">
                   <div className="lg:col-span-3 bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl flex flex-col justify-between min-h-[500px] relative">
                      
                      {reportLoading ? (
                        <div className="space-y-6 flex flex-col items-center justify-center my-auto">
                           <div className="relative">
                              <div className="h-20 w-20 border-4 border-gold/10 border-t-gold rounded-full animate-spin" />
                              <BrainCircuit size={32} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gold animate-pulse" />
                           </div>
                           <div className="space-y-1 text-center">
                              <p className="text-sm font-bold text-accent">Analyzing Guest Questionnaires</p>
                              <p className="text-[9px] font-black uppercase tracking-widest text-accent/20 animate-pulse">Running Deep Synthesis Intelligence • Gemini API</p>
                           </div>
                        </div>
                      ) : summary ? (
                        <div className="prose prose-invert prose-sm max-w-none prose-p:text-accent/60 prose-headings:text-accent prose-headings:font-serif prose-headings:italic prose-li:text-accent/60 prose-strong:text-gold flex flex-col justify-between h-full">
                           <div>
                              <div className="mb-6 flex items-center justify-between border-b border-white/5 pb-4">
                                 <div className="flex items-center space-x-2">
                                    <CheckCircle2 size={16} className="text-gold" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-accent">Analysis Report Prepared</span>
                                 </div>
                              </div>
                              <div className="markdown-body text-left">
                                 <Markdown>{summary}</Markdown>
                              </div>
                           </div>
                           
                           {googleToken && (
                             <div className="mt-8">
                                <button 
                                  onClick={handleExportToGoogleSheets}
                                  className="w-full py-4 bg-gold text-brand-dark rounded-xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg flex items-center justify-center space-x-2 cursor-pointer"
                                >
                                   <FileSpreadsheet size={14} />
                                   <span>Save to Google Sheets</span>
                                </button>
                             </div>
                           )}
                        </div>
                      ) : (
                        <div className="space-y-6 my-auto text-center flex flex-col items-center justify-center">
                           <div className="h-16 w-16 bg-white/5 rounded-3xl flex items-center justify-center text-accent/10">
                              <BrainCircuit size={32} />
                           </div>
                           <div className="space-y-2 max-w-xs">
                              <p className="text-sm font-bold text-accent opacity-40">No Recommendations Formulated</p>
                              <p className="text-[10px] font-black uppercase tracking-widest text-accent/10 leading-relaxed">Synthesis of the active reviews database and cost mappings is required to generate AI feedback forecasts.</p>
                           </div>
                           <button 
                             onClick={handleGenerateReport}
                             className="bg-gold text-brand-dark px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all outline-none border-none cursor-pointer shadow-lg"
                           >
                              Generate AI Recommendations
                           </button>
                        </div>
                      )}

                   </div>

                   {/* Quick scorecard and system suggestions */}
                   <div className="lg:col-span-2 space-y-6">
                      <div className="bg-brand-card p-6 rounded-[2.5rem] border border-white/5 space-y-4">
                         <h3 className="text-sm font-serif font-bold italic text-gold">Immediate Culinary Recommendations</h3>
                         <div className="p-4 bg-brand-sidebar rounded-2xl border border-white/5 text-xs leading-relaxed text-accent/70 italic space-y-2">
                            <p className="font-bold flex items-center space-x-1 text-secondary">
                               <ShieldCheck size={14} />
                               <span>Menu Opportunity: Vegan Keto Sourcing</span>
                            </p>
                            <p>"Reviews indicate a 44% increase in requests for raw plant-based desserts. Align with your assigned Chefs to inject keto-friendly items into next month's menu blueprints."</p>
                         </div>
                      </div>

                      <div className="p-8 bg-gold/5 border border-gold/10 rounded-[2rem] space-y-3">
                         <div className="flex items-center space-x-2 text-gold">
                            <Sparkles size={18} />
                            <h4 className="font-serif font-bold italic text-sm">Trend Sync Prediction</h4>
                         </div>
                         <p className="text-xs text-accent/50 leading-relaxed italic">
                            According to regional wellness data, custom physical wellness-detox itineraries featuring immersive sound baths and organic catering lists yield 3.2x faster ticket buy-outs.
                         </p>
                      </div>
                   </div>
                </div>
             )}

          </div>

        </div>
      </main>
    </div>
  );
}
