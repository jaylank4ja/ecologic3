import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import PremiumLockScreen from '../components/PremiumLockScreen';
import { 
  Megaphone, 
  Mail, 
  Share2, 
  Users, 
  Plus, 
  ExternalLink, 
  CheckCircle2,
  Globe,
  Instagram,
  Twitter,
  Linkedin,
  MessageSquare,
  Filter,
  UserCheck,
  Award,
  BarChart3,
  Sparkles,
  Zap,
  Trash2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

export default function Growth() {
  const { isEnterprise, isAdmin } = useAuth() as any;
  const isLocked = !isEnterprise && !isAdmin;

  // Active workspace state/tab
  const [activeTab, setActiveTab] = useState<'campaigns' | 'email' | 'whatsapp' | 'funnels' | 'referrals' | 'ads'>('campaigns');

  // Leads state
  const [leads, setLeads] = useState<any[]>([
    { id: 1, name: "Marcus Junius", email: "marcus.j@reconnection.io", source: "Tuscany Funnel Landing", status: "Active", date: "2026-05-24" },
    { id: 2, name: "Helena Rostova", email: "helena.r@vitality.com", source: "Bali Prana Form Capture", status: "New", date: "2026-05-25" },
    { id: 3, name: "Julian Vance", email: "vance.j@wellnesslabs.org", source: "WhatsApp Broadcast Lead", status: "Nurturing", date: "2026-05-26" }
  ]);

  // Campaigns state
  const [campaigns, setCampaigns] = useState<any[]>([
    {
      id: 1,
      name: 'Amalfi Coast Earlybird Email Campaign',
      type: 'Email',
      status: 'Running',
      reach: '2,450 leads',
      conversion: '4.8%'
    },
    {
      id: 2,
      name: 'Instagram Luxury Sound Healing teasers',
      type: 'Social',
      status: 'Running',
      reach: '15.4k views',
      conversion: '2.1%'
    },
    {
      id: 3,
      name: 'Kyoto Sanctuary VIP press release',
      type: 'PR',
      status: 'Ready',
      reach: '0 (Scheduled)',
      conversion: '0.0%'
    }
  ]);

  // WhatsApp Broadcast state
  const [wsBroadcasts, setWsBroadcasts] = useState<any[]>([
    { id: 1, name: "Summer Wellness Blast", listCount: "142 contacts", delivered: "100%", read: "94%" },
    { id: 2, name: "Amalfi Placement Confirmation Loop", listCount: "58 vip_leads", delivered: "100%", read: "98%" }
  ]);

  // Referrals state
  const [referrals, setReferrals] = useState<any[]>([
    { id: 1, code: "BALI10VIP", owner: "Sarah Jenkins", referralsCount: 8, commission: "£1,200" },
    { id: 2, code: "ALPSCREW", owner: "Chef Pierre", referralsCount: 5, commission: "£750" }
  ]);

  // Lead inputs
  const [newLeadName, setNewLeadName] = useState('');
  const [newLeadEmail, setNewLeadEmail] = useState('');
  const [newLeadSource, setNewLeadSource] = useState('Tuscany Funnel Landing');

  // Campaign inputs
  const [newCampName, setNewCampName] = useState('');
  const [newCampType, setNewCampType] = useState('Email');
  const [newCampStatus, setNewCampStatus] = useState('Running');
  const [newCampReach, setNewCampReach] = useState('100 leads');

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampName.trim()) return;
    const newCamp = {
      id: Date.now(),
      name: newCampName,
      type: newCampType,
      status: newCampStatus,
      reach: newCampReach,
      conversion: '0.0%'
    };
    setCampaigns(prev => [...prev, newCamp]);
    setNewCampName('');
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeadName.trim() || !newLeadEmail.trim()) return;
    const item = {
      id: Date.now(),
      name: newLeadName,
      email: newLeadEmail,
      source: newLeadSource,
      status: "New",
      date: new Date().toISOString().split('T')[0]
    };
    setLeads(prev => [item, ...prev]);
    setNewLeadName('');
    setNewLeadEmail('');
  };

  const handleDeleteCampaign = (id: number) => {
    if (confirm("Are you sure you want to delete this campaign row?")) {
      setCampaigns(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleDeleteLead = (id: number) => {
    if (confirm("Are you sure you want to delete this lead row?")) {
      setLeads(prev => prev.filter(l => l.id !== id));
    }
  };

  const handleDeleteBroadcast = (id: number) => {
    if (confirm("Are you sure you want to delete this WhatsApp broadcast row?")) {
      setWsBroadcasts(prev => prev.filter(w => w.id !== id));
    }
  };

  const handleDeleteReferral = (id: number) => {
    if (confirm("Are you sure you want to delete this referral rule?")) {
      setReferrals(prev => prev.filter(r => r.id !== id));
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <PremiumLockScreen 
            featureName="Growth Accelerator" 
            featureDesc="Visual multi-channel funnels, automatic WhatsApp CRM broadcasts, custom affiliate referral tracking keys, and unified web ads analytics are locked. Upgrade to Enterprise to unlock premium Marketing tools."
            icon={<Megaphone size={36} />}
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
              <h1 className="text-4xl font-serif font-bold italic text-accent">Growth <span className="text-accent/60">Accelerator</span></h1>
              <p className="text-accent/40 text-sm italic">Harness marketing automation, social syncing, funnels, leads, and robust tracking systems safely.</p>
            </div>
          </header>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-brand-card p-6 rounded-[2rem] border border-white/5 space-y-2">
               <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Total Reach</p>
               <p className="text-3xl font-serif font-bold italic text-gold">17.8k</p>
               <p className="text-[9px] text-secondary font-bold font-mono">+12.4% vs last week</p>
            </div>
            <div className="bg-brand-card p-6 rounded-[2rem] border border-white/5 space-y-2">
               <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Active Campaigns</p>
               <p className="text-3xl font-serif font-bold italic text-accent">{campaigns.length}</p>
               <p className="text-[9px] text-accent/30 italic">Across 3 platforms</p>
            </div>
            <div className="bg-brand-card p-6 rounded-[2rem] border border-white/5 space-y-2">
               <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Active Leads</p>
               <p className="text-3xl font-serif font-bold italic text-accent">{leads.length}</p>
               <p className="text-[9px] text-emerald-400 font-mono font-bold">100% organic captures</p>
            </div>
            <div className="bg-brand-card p-6 rounded-[2rem] border border-white/5 space-y-2">
               <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Referrals Revenue</p>
               <p className="text-3xl font-serif font-bold italic text-accent">£1,950</p>
               <p className="text-[9px] text-accent/30 italic">Generated by affiliates</p>
            </div>
          </div>

          {/* Sub Navigation */}
          <div className="flex flex-wrap gap-2 border-b border-white/5 pb-4">
             {[
               { id: 'campaigns', label: 'Campaigns', icon: <Megaphone size={14} /> },
               { id: 'email', label: 'Email Marketing', icon: <Mail size={14} /> },
               { id: 'whatsapp', label: 'WhatsApp Broadcasts', icon: <MessageSquare size={14} /> },
               { id: 'funnels', label: 'Funnels & Leads', icon: <Filter size={14} /> },
               { id: 'referrals', label: 'Referral Tracking', icon: <Award size={14} /> },
               { id: 'ads', label: 'Ads Analytics & Automations', icon: <Zap size={14} /> }
             ].map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id as any)}
                 className={cn(
                   "flex items-center space-x-2 px-5 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all cursor-pointer",
                   activeTab === tab.id 
                     ? "bg-gold text-brand-dark shadow-xl" 
                     : "bg-brand-sidebar border border-white/5 text-accent/60 hover:text-accent hover:border-gold/30"
                 )}
               >
                 {tab.icon}
                 <span>{tab.label}</span>
               </button>
             ))}
          </div>

          {/* Tabs Workspace */}
          <div className="space-y-8">
             
             {activeTab === 'campaigns' && (
                <div className="grid lg:grid-cols-3 gap-8">
                   <div className="lg:col-span-2 space-y-6">
                      <div className="bg-brand-card rounded-[2.5rem] border border-white/5 overflow-hidden">
                         <div className="p-8 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-lg font-serif font-bold italic text-accent">Unified Campaigns Tracker</h3>
                            <span className="text-[10px] text-accent/30 font-bold uppercase tracking-widest">Active Live Metrics</span>
                         </div>
                         <div className="divide-y divide-white/5">
                            {campaigns.map((c) => (
                              <div key={c.id} className="p-8 flex items-center justify-between hover:bg-white/5 transition-all group">
                                 <div className="flex items-center space-x-6">
                                    <div className="h-12 w-12 rounded-2xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold">
                                       {c.type === 'Email' ? <Mail size={18} /> : <Share2 size={18} />}
                                    </div>
                                    <div>
                                       <h4 className="text-accent text-sm font-bold font-serif italic group-hover:text-gold transition-colors">{c.name}</h4>
                                       <div className="flex items-center space-x-2 mt-1">
                                          <span className="bg-secondary/10 text-secondary px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">{c.status}</span>
                                          <span className="text-[10px] text-accent/30 font-black uppercase tracking-widest italic">{c.type}</span>
                                       </div>
                                    </div>
                                 </div>
                                 <div className="flex items-center space-x-8">
                                    <div className="text-right">
                                       <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Reach</p>
                                       <p className="text-xs font-bold text-accent">{c.reach}</p>
                                    </div>
                                    <div className="text-right">
                                       <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Conv.</p>
                                       <p className="text-xs font-bold text-gold">{c.conversion}</p>
                                    </div>
                                    <button 
                                      onClick={() => handleDeleteCampaign(c.id)}
                                      className="text-red-500/30 hover:text-red-500 p-2 cursor-pointer transition-colors"
                                      title="Delete Campaign"
                                    >
                                       <Trash2 size={14} />
                                    </button>
                                 </div>
                              </div>
                            ))}
                         </div>
                      </div>
                   </div>

                   {/* Add Campaign Side Section */}
                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 h-fit space-y-6">
                      <h3 className="text-lg font-serif font-bold italic text-accent">Initiate Campaign</h3>
                      <form onSubmit={handleAddCampaign} className="space-y-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Campaign Title</label>
                            <input
                              required
                              type="text"
                              value={newCampName}
                              onChange={e => setNewCampName(e.target.value)}
                              placeholder="e.g. Wellness VIP Preview"
                              className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent placeholder:text-accent/10 outline-none focus:ring-1 focus:ring-gold/30"
                            />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                               <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Type</label>
                               <select
                                 value={newCampType}
                                 onChange={e => setNewCampType(e.target.value)}
                                 className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent outline-none font-bold"
                               >
                                  <option value="Email">Email</option>
                                  <option value="Social">Social</option>
                                  <option value="PR">PR Release</option>
                               </select>
                            </div>
                            <div className="space-y-2">
                               <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Est. Target Reach</label>
                               <input
                                 type="text"
                                 value={newCampReach}
                                 onChange={e => setNewCampReach(e.target.value)}
                                 placeholder="e.g. 500 leads"
                                 className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent outline-none"
                               />
                            </div>
                         </div>
                         <button type="submit" className="w-full bg-gold text-brand-dark py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl cursor-pointer">
                            Launch Campaign
                         </button>
                      </form>
                   </div>
                </div>
             )}

             {activeTab === 'email' && (
                <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                   <div className="flex items-center space-x-3 text-gold">
                      <Mail size={24} />
                      <h3 className="text-xl font-serif font-bold italic text-accent">Automated Email Marketing</h3>
                   </div>
                   <p className="text-xs text-accent/40 italic">Generate responsive messaging templates for guest nurturing, bookings sequences, and post-retreat loyalty programs.</p>
                   
                   <div className="grid md:grid-cols-3 gap-6">
                      {[
                        { title: 'The Pre-Registration Invite', desc: 'Auto-sent to interested pipelines. High clickthrough potential.', trigger: 'Immediate upon pipeline capture' },
                        { title: 'Culinary VIP Highlight', desc: 'Build excitement by dispatching the curated menu plan from the approved private chef.', trigger: '14 Days before retreat' },
                        { title: 'Zen Reunion Feedbacks', desc: 'Promote repeat retention by collecting post-session questionnaires through linked forms.', trigger: '2 Days post-completion' }
                      ].map((tmpl, idx) => (
                        <div key={idx} className="bg-brand-sidebar p-6 rounded-2xl border border-white/5 hover:border-gold/30 transition-all flex flex-col justify-between space-y-4">
                           <div className="space-y-2">
                              <h4 className="font-serif font-bold text-accent italic text-base">{tmpl.title}</h4>
                              <p className="text-xs text-accent/40 leading-relaxed font-semibold">{tmpl.desc}</p>
                           </div>
                           <div className="border-t border-white/5 pt-4">
                              <p className="text-[9px] font-black uppercase tracking-widest text-accent/20">Trigger Logic</p>
                              <p className="text-[10px] font-bold text-gold mt-1">{tmpl.trigger}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
             )}

             {activeTab === 'whatsapp' && (
                <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                   <div className="flex items-center space-x-3 text-gold">
                      <MessageSquare size={24} />
                      <h3 className="text-xl font-serif font-bold italic text-accent">WhatsApp Broadcast Engine</h3>
                   </div>
                   <p className="text-xs text-accent/40 italic">Deliver lightning-fast transactional check-ins, medical form requests, or itinerary notifications with exceptionally high open-rates.</p>

                   <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-left border-collapse">
                         <thead>
                            <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-accent/30">
                               <th className="pb-4">Broadcast Campaign</th>
                               <th className="pb-4">Target Aud.</th>
                               <th className="pb-4">Delivered</th>
                               <th className="pb-4">Read Rate</th>
                               <th className="pb-4 text-right">Action</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5 text-xs text-accent">
                            {wsBroadcasts.map(w => (
                              <tr key={w.id} className="group">
                                 <td className="py-4 font-bold text-accent/90">{w.name}</td>
                                 <td className="py-4 font-bold text-gold font-mono">{w.listCount}</td>
                                 <td className="py-4 font-bold">{w.delivered}</td>
                                 <td className="py-4 text-secondary font-bold font-mono">{w.read}</td>
                                 <td className="py-4 text-right">
                                    <button 
                                      onClick={() => handleDeleteBroadcast(w.id)}
                                      className="text-red-500/30 hover:text-red-500 p-2 cursor-pointer transition-colors"
                                      title="Delete Broadcast"
                                    >
                                       <Trash2 size={14} />
                                    </button>
                                 </td>
                              </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>
             )}

             {activeTab === 'funnels' && (
                <div className="grid lg:grid-cols-3 gap-8">
                   <div className="lg:col-span-2 bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <div className="flex justify-between items-center">
                         <h3 className="text-lg font-serif font-bold italic text-accent">Captured Funnel Leads</h3>
                         <span className="text-[10px] font-black uppercase tracking-widest text-accent/20">Organic Lead Registry</span>
                      </div>
                      
                      <div className="overflow-x-auto no-scrollbar">
                         <table className="w-full text-left border-collapse">
                            <thead>
                               <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-accent/30 animate-fade-in">
                                  <th className="pb-4">Lead Name</th>
                                  <th className="pb-4">Email Address</th>
                                  <th className="pb-4">Funnel Source</th>
                                  <th className="pb-4 text-right">Action</th>
                               </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-xs font-semibold text-accent/80">
                               {leads.map(lead => (
                                 <tr key={lead.id} className="group hover:bg-white/5 transition-all">
                                    <td className="py-4 font-bold text-accent">{lead.name}</td>
                                    <td className="py-4 font-bold font-mono text-accent/50">{lead.email}</td>
                                    <td className="py-4"><span className="text-[10px] bg-white/5 border border-white/10 text-accent/40 px-2.5 py-1 rounded-full font-black uppercase tracking-widest">{lead.source}</span></td>
                                    <td className="py-4 text-right">
                                       <button 
                                         onClick={() => handleDeleteLead(lead.id)}
                                         className="text-red-500/30 hover:text-red-500 p-2 cursor-pointer"
                                         title="Delete Lead"
                                       >
                                          <Trash2 size={14} />
                                       </button>
                                    </td>
                                 </tr>
                               ))}
                            </tbody>
                         </table>
                      </div>
                   </div>

                   {/* Add Lead section */}
                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 h-fit space-y-6">
                      <h3 className="text-lg font-serif font-bold italic text-accent">Register Lead Manually</h3>
                      <form onSubmit={handleCreateLead} className="space-y-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Lead Name</label>
                            <input
                              required
                              type="text"
                              value={newLeadName}
                              onChange={e => setNewLeadName(e.target.value)}
                              placeholder="e.g. Jean Dupont"
                              className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent placeholder:text-accent/10 outline-none"
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Email Address</label>
                            <input
                              required
                              type="email"
                              value={newLeadEmail}
                              onChange={e => setNewLeadEmail(e.target.value)}
                              placeholder="e.g. jean@dupont.com"
                              className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent placeholder:text-accent/10 outline-none"
                            />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 block ml-1">Traffic Source</label>
                            <select
                              value={newLeadSource}
                              onChange={e => setNewLeadSource(e.target.value)}
                              className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent outline-none font-bold"
                            >
                               <option value="Tuscany Funnel Landing">Tuscany Funnel Landing</option>
                               <option value="Bali Prana Form Capture">Bali Prana Form Capture</option>
                               <option value="WhatsApp Broadcast Lead">WhatsApp Broadcast Lead</option>
                               <option value="Manual Partner Registry">Manual Partner Registry</option>
                            </select>
                         </div>
                         <button type="submit" className="w-full bg-gold text-brand-dark py-4 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-white transition-all shadow-xl cursor-pointer">
                            Submit Funnel Lead
                         </button>
                      </form>
                   </div>
                </div>
             )}

             {activeTab === 'referrals' && (
                <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                   <div className="flex items-center space-x-3 text-gold">
                      <Award size={24} />
                      <h3 className="text-xl font-serif font-bold italic text-accent">Affiliate & Referral Tracking</h3>
                   </div>
                   <p className="text-xs text-accent/40 italic">Generate dedicated booking discount codes to incentivize influencer marketing, repeat guests, or co-hosting facilitators.</p>

                   <div className="overflow-x-auto no-scrollbar">
                      <table className="w-full text-left border-collapse">
                         <thead>
                            <tr className="border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-accent/30">
                               <th className="pb-4">Referral Key</th>
                               <th className="pb-4">Affiliate Partner</th>
                               <th className="pb-4">Total Bookings Sync</th>
                               <th className="pb-4">Commission Paid</th>
                               <th className="pb-4 text-right">Delete</th>
                            </tr>
                         </thead>
                         <tbody className="divide-y divide-white/5 text-xs font-semibold text-accent/80">
                            {referrals.map(r => (
                              <tr key={r.id}>
                                 <td className="py-4 font-black font-mono text-gold">{r.code}</td>
                                 <td className="py-4 font-bold text-accent">{r.owner}</td>
                                 <td className="py-4 font-bold">{r.referralsCount} bookings</td>
                                 <td className="py-4 text-secondary font-bold font-mono">{r.commission}</td>
                                 <td className="py-4 text-right">
                                    <button 
                                      onClick={() => handleDeleteReferral(r.id)}
                                      className="text-red-500/30 hover:text-red-500 p-2 cursor-pointer transition-colors"
                                      title="Delete Affiliate"
                                    >
                                       <Trash2 size={14} />
                                    </button>
                                 </td>
                              </tr>
                            ))}
                         </tbody>
                      </table>
                   </div>
                </div>
             )}

             {activeTab === 'ads' && (
                <div className="grid md:grid-cols-2 gap-8">
                   <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <div className="flex items-center space-x-3 text-gold">
                         <BarChart3 size={24} />
                         <h3 className="text-lg font-serif font-bold italic text-accent">Google & Meta Ads Analytics</h3>
                      </div>
                      <p className="text-xs text-accent/40 italic">Consolidate tracking pixels and measure return on ad spend (ROAS) across your primary visual platforms.</p>
                      
                      <div className="space-y-4">
                         {[
                           { name: "Luxury Wellness Zermatt Ad Set", spend: "£450", impressions: "12,500", clicks: "450", conv: "3.2%" },
                           { name: "Digital Detox 2026 Retreat Video", spend: "£720", impressions: "34,200", clicks: "1,120", conv: "2.1%" }
                         ].map((ad, i) => (
                           <div key={i} className="p-5 bg-brand-sidebar rounded-2xl border border-white/5 text-xs space-y-3">
                              <p className="font-bold text-accent">{ad.name}</p>
                              <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-black uppercase tracking-widest text-accent/30 font-mono">
                                 <div>
                                    <p>Spend</p>
                                    <p className="text-xs text-accent font-bold mt-1">{ad.spend}</p>
                                 </div>
                                 <div>
                                    <p>Impressions</p>
                                    <p className="text-xs text-accent font-bold mt-1">{ad.impressions}</p>
                                 </div>
                                 <div>
                                    <p>Clicks</p>
                                    <p className="text-xs text-accent font-bold mt-1">{ad.clicks}</p>
                                 </div>
                                 <div>
                                    <p>Conversion</p>
                                    <p className="text-xs text-gold font-bold mt-1">{ad.conv}</p>
                                 </div>
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>

                   <div className="bg-gradient-to-br from-gold/5 via-brand-card to-brand-sidebar p-8 rounded-[2.5rem] border border-gold/10 space-y-6">
                      <div className="flex items-center space-x-3 text-gold">
                         <Zap size={24} />
                         <h3 className="text-lg font-serif font-bold italic text-accent">AI Marketing Automations</h3>
                      </div>
                      <p className="text-xs text-accent/40 italic leading-relaxed">Let RetreatBoost AI automatically manage daily bidding strategies, post schedules, SEO title generation, and follow-up loops based on your active retreats count.</p>

                      <div className="bg-brand-sidebar/60 p-5 rounded-2xl border border-white/5 flex items-center justify-between text-xs text-accent font-bold group">
                         <div className="space-y-1">
                            <p className="font-bold">Dynamic Bidding Optimization</p>
                            <p className="text-[9px] text-accent/30 uppercase tracking-widest">Meta + Google Ads</p>
                         </div>
                         <span className="bg-secondary/10 border border-secondary/20 text-secondary px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-black">Active Agent</span>
                      </div>

                      <div className="bg-brand-sidebar/60 p-5 rounded-2xl border border-white/5 flex items-center justify-between text-xs text-accent font-bold">
                         <div className="space-y-1">
                            <p className="font-bold">Smart Follow-up Broadcasts</p>
                            <p className="text-[9px] text-accent/30 uppercase tracking-widest">WhatsApp + Email</p>
                         </div>
                         <span className="bg-secondary/10 border border-secondary/20 text-secondary px-3 py-1 rounded-full text-[9px] uppercase tracking-widest font-black">Active Agent</span>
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
