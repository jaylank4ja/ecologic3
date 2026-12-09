import React from 'react';
import Sidebar from '../components/Sidebar';
import { 
  Leaf, 
  Flame, 
  Wind, 
  Droplets, 
  Compass, 
  Clock, 
  ArrowUpRight,
  Sparkles,
  MapPin,
  TrendingUp,
  Tag
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function WellnessTrends() {
  const trends = [
    {
      title: "Digital Detox 2.0",
      category: "Environment",
      impact: "Rising",
      description: "Beyond just locking phones away. Resorts are now integrating 'EMF-shielded' rooms and typewriter-only business centers.",
      icon: <Wind className="text-secondary" />,
      color: "border-secondary/20 bg-secondary/5",
      tags: ["Off-Grid", "Mental Clarity"]
    },
    {
      title: "Foraging Retreats",
      category: "Culinary",
      impact: "Hot",
      description: "Chefs are leading guests into forests for morning ingredients. High demand for 'Wild-to-Table' culinary workshops.",
      icon: <Leaf className="text-gold" />,
      color: "border-gold/20 bg-gold/5",
      tags: ["Experiential", "Sustainability"]
    },
    {
      title: "Bio-Hacking Spas",
      category: "Technology",
      impact: "Viral",
      description: "Combining ancient meditation with red-light therapy and hyperbaric chambers. The ultimate bridge of tech and zen.",
      icon: <Flame className="text-accent" />,
      color: "border-white/10 bg-brand-card",
      tags: ["Longevity", "Recovery"]
    }
  ];

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-12 pb-20">
          
          <header className="space-y-6 relative border-b border-white/5 pb-10">
             <div className="inline-flex items-center space-x-2 bg-gold/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-gold mb-4 border border-gold/20">
                <Sparkles size={12} />
                <span>Weekly Curation • May 2026</span>
             </div>
             <div className="max-w-3xl space-y-4">
                <h1 className="text-5xl font-serif font-bold italic text-accent tracking-tight">The Wellness <span className="text-accent/60">Forecaster</span></h1>
                <p className="text-accent/40 text-lg italic leading-relaxed uppercase tracking-wider font-bold">
                  Identify the next big thing before it becomes mainstream. Curated trends specifically for boutique retreat organisers and private chefs.
                </p>
             </div>
             <div className="absolute top-0 right-0 hidden lg:block opacity-10">
                <TrendingUp size={200} />
             </div>
          </header>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Featured Trend */}
            <div className="lg:col-span-2">
               <div 
                 className="relative h-[500px] rounded-[3.5rem] overflow-hidden group border border-white/5 shadow-2xl"
               >
                  <img 
                    src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=2000" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2s]"
                    alt="Meditation Trend"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/20 to-transparent" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                  
                  <div className="absolute bottom-0 left-0 p-12 space-y-6 max-w-2xl">
                     <div className="flex items-center space-x-3 text-gold">
                        <Tag size={18} />
                        <span className="text-[10px] font-black uppercase tracking-widest leading-none">Primary Trend • Hyper-localism</span>
                     </div>
                     <h2 className="text-5xl font-serif font-bold italic text-white tracking-tight">Regenerative Foraging & Deep Earth Immersion</h2>
                     <p className="text-white/60 text-sm italic font-bold uppercase tracking-widest leading-relaxed">
                        Why modern travellers are ditching 5-star spas for primitive earth-clay treatments and forest-sourced sustenance.
                     </p>
                     <button className="bg-white text-brand-dark px-10 py-4 rounded-full font-black text-[10px] uppercase tracking-widest hover:bg-gold transition-all flex items-center space-x-2">
                        <span>Read Full Report</span>
                        <ArrowUpRight size={16} />
                     </button>
                  </div>
               </div>
            </div>

            {/* Trends Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 col-span-2 gap-8">
               {trends.map((trend) => (
                 <div
                   key={trend.title}
                   className={cn(
                     "p-8 rounded-[2.5rem] border flex flex-col space-y-6 shadow-xl hover:-translate-y-1 transition-all",
                     trend.color
                   )}
                 >
                    <div className="flex justify-between items-start">
                       <div className="p-3 bg-brand-dark/40 rounded-2xl">
                          {trend.icon}
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-brand-dark/20 rounded-full text-accent/60 italic">
                          Impact: {trend.impact}
                       </span>
                    </div>
                    <div className="space-y-4 flex-grow">
                       <h3 className="text-2xl font-serif font-bold italic text-accent">{trend.title}</h3>
                       <p className="text-xs text-accent/40 italic leading-relaxed font-bold uppercase tracking-wider">{trend.description}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-4 border-t border-white/5">
                       {trend.tags.map(t => (
                         <span key={t} className="text-[8px] font-black uppercase tracking-widest text-accent/20 px-2 py-1 rounded border border-white/5">{t}</span>
                       ))}
                    </div>
                 </div>
               ))}
            </div>
          </div>

          <div className="bg-brand-card p-12 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-12">
             <div className="relative z-10 space-y-6 max-w-xl text-center lg:text-left">
                <div className="flex items-center space-x-2 text-gold justify-center lg:justify-start">
                   <Clock size={20} />
                   <h4 className="font-serif font-bold italic text-xl">The 10-Minute Brief</h4>
                </div>
                <h3 className="text-3xl font-serif font-bold italic text-accent">Personalised Trend Alerts</h3>
                <p className="text-accent/40 text-sm italic font-bold uppercase tracking-widest">Receive a weekly AI-distilled summary of global retreat trends specific to your region and specialty.</p>
                <div className="flex flex-col sm:flex-row gap-4">
                   <input 
                    type="email" 
                    placeholder="Enter your email..." 
                    className="flex-grow bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-gold/20 text-accent font-black uppercase tracking-widest text-[10px] placeholder:text-accent/20"
                   />
                   <button className="bg-gold text-brand-dark px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-xl">Subscribe</button>
                </div>
             </div>
             <div className="relative bg-brand-sidebar p-8 rounded-[2rem] border border-white/5 shadow-2xl rotate-3 h-fit w-full lg:w-72">
                <Compass size={64} className="text-gold/20 absolute -top-8 -right-8" />
                <h5 className="font-serif font-bold italic text-accent mb-4 border-b border-white/5 pb-4">Latest Insights</h5>
                <div className="space-y-4">
                   {[
                     { l: 'Mushroom Foraging', s: '4.2k searches' },
                     { l: 'Cryo-Meditation', s: 'New in London' },
                     { l: 'Foraging Retreats', s: 'Top Keyword' }
                   ].map((item, i) => (
                     <div key={i} className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                        <span className="text-accent/40 italic">{item.l}</span>
                        <span className="text-gold">{item.s}</span>
                     </div>
                   ))}
                </div>
             </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
