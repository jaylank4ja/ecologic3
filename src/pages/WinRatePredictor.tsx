import React from 'react';
import { Target, Sparkles, MessageSquare, ShieldCheck, Zap, ArrowUpRight, Filter } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const predictorCards = [
  {
    name: 'SARAH JOHNSON',
    type: 'LUXURY WELLNESS • IBIZA • 2M AGO',
    score: 87,
    points: [
      'REPLIED WITHIN 2 HOURS — HIGH INTENT',
      'IBIZA — YOUR HIGHEST-CONVERTING AREA',
      'PLANT-BASED — 89% HISTORICAL WIN RATE',
      'AUGUST AVAILABILITY — PEAK DEMAND MONTH'
    ],
    status: 'high',
    action: 'PRIORITY QUOTE'
  },
  {
    name: 'DAVID CHEN',
    type: 'CORPORATE REHEAL • SWISS ALPS • 45M AGO',
    score: 84,
    points: [
      'ANNUAL SERVICE — RECURRING BUSINESS LIKELY',
      'ALPS — GOOD CONVERSION RATE FOR CHEFS',
      'RESPONSE WAS 45M — SLIGHTLY SLOW',
      'OCTOBER TIMING — PEAK RETREAT SEASON'
    ],
    status: 'high',
    action: 'PRIORITY QUOTE'
  },
  {
    name: 'ROBERT WALSH',
    type: 'BUDGET SURF CAMP • PORTUGAL • 3H AGO',
    score: 52,
    points: [
      'PORTUGAL — LOWER CONVERSION AREA FOR YOU',
      '3 HOURS WITHOUT REPLY — BRIEF COOLING',
      'BUDGET TIER — HIGH SENSITIVITY, LIKELY TO NEGOTIATE',
      'NO RESPONSE TO FOLLOW-UP YET'
    ],
    status: 'medium',
    action: 'SEND FOLLOW-UP'
  }
];

export default function WinRatePredictor() {
  const { profile } = useAuth();
  const isChef = profile?.role === 'chef';

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Header Banner */}
          <div className="bg-gold/10 border border-gold/10 rounded-[2rem] p-10 relative overflow-hidden text-accent shadow-2xl">
            <div className="relative z-10 space-y-4 max-w-2xl">
              <div className="inline-flex items-center space-x-2 bg-white/5 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/5">
                <Sparkles size={12} className="text-secondary" />
                <span>AI Feature • Pro & Business</span>
              </div>
              <h1 className="text-5xl font-serif font-bold italic tracking-tight">Win Rate <span className="text-accent/60">Predictor</span></h1>
              <p className="text-accent/40 text-sm font-bold leading-relaxed uppercase tracking-widest italic">
                AI scores {isChef ? 'every proposal and brief' : 'every incoming chef application'} 1–100 on likelihood to convert — so you know which to prioritise.
              </p>
            </div>
            <Target size={240} className="absolute -right-12 -bottom-12 text-gold/5 rotate-12" />
          </div>

          {/* Predictor Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {predictorCards.map((card, idx) => (
              <div 
                key={card.name}
                className="bg-brand-card rounded-[2rem] shadow-sm border border-white/5 overflow-hidden flex flex-col group hover:border-gold/30 transition-all"
              >
                <div className="p-8 flex-grow space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-xs font-black text-accent uppercase tracking-widest italic">{card.name}</h3>
                      <p className="text-[9px] font-black text-accent/20 uppercase tracking-[0.2em]">{card.type}</p>
                    </div>
                    <span className={`text-4xl font-serif italic ${card.status === 'high' ? 'text-secondary' : 'text-gold'}`}>
                      {card.score}
                    </span>
                  </div>

                  <div className="w-full bg-brand-sidebar h-1.5 rounded-full overflow-hidden border border-white/5">
                    <div 
                      style={{ width: `${card.score}%` }}
                      className={`h-full ${card.status === 'high' ? 'bg-secondary' : 'bg-gold'}`}
                    />
                  </div>

                  <div className="space-y-3">
                    {card.points.map((point, pIdx) => (
                      <div key={pIdx} className="flex items-start space-x-2">
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${pIdx === card.points.length - 1 ? 'bg-gold' : 'bg-secondary'}`} />
                        <p className="text-[9px] font-black text-accent/40 uppercase tracking-widest leading-relaxed italic">
                          {point}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-brand-sidebar/40 border-t border-white/5">
                  <button className="w-full bg-gold text-brand-dark py-4 rounded-xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center space-x-2 hover:bg-white transition-all active:scale-95 shadow-md">
                    {card.action === 'PRIORITY QUOTE' ? <Zap size={14} className="fill-current" /> : <MessageSquare size={14} />}
                    <span>{card.action}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Stats */}
          <div className="bg-brand-card rounded-[2.5rem] shadow-sm border border-white/5 p-10">
             <div className="flex items-center justify-between border-b border-white/5 pb-8 mb-10">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/40 leading-none">
                  Win Rate Summary — This Month
                </h2>
                <button className="text-gold font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 group">
                  <span>Advanced Analytics</span>
                  <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
             </div>

             <div className="grid md:grid-cols-3 gap-12">
                <div className="text-center space-y-2">
                   <div className="text-5xl font-serif font-bold italic text-secondary tracking-tighter">89%</div>
                   <p className="text-[10px] font-black text-accent/20 uppercase tracking-[0.2em]">Luxury Retreats</p>
                </div>
                <div className="text-center space-y-2 border-x border-white/5 px-12">
                   <div className="text-5xl font-serif font-bold italic text-gold tracking-tighter">76%</div>
                   <p className="text-[10px] font-black text-accent/20 uppercase tracking-[0.2em]">Wellness Briefs</p>
                </div>
                <div className="text-center space-y-2">
                   <div className="text-5xl font-serif font-bold italic text-accent/40 tracking-tighter">51%</div>
                   <p className="text-[10px] font-black text-accent/20 uppercase tracking-[0.2em]">Cold Outreach</p>
                </div>
             </div>
          </div>

          <div className="flex justify-center pt-8">
            <div className="bg-brand-card px-6 py-3 rounded-full border border-white/5 shadow-sm flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <ShieldCheck size={16} className="text-gold" />
                <span className="text-[10px] font-black uppercase tracking-widest text-accent/20">SOC2 Verified</span>
              </div>
              <div className="w-px h-4 bg-white/5" />
              <div className="flex items-center space-x-2">
                <Filter size={16} className="text-gold" />
                <span className="text-[10px] font-black uppercase tracking-widest text-accent/20">Zero-Bias Protocol</span>
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
