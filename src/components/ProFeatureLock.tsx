import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Zap, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';

interface ProFeatureLockProps {
  featureName: string;
  benefits: string[];
}

export default function ProFeatureLock({ featureName, benefits }: ProFeatureLockProps) {
  return (
    <div className="min-h-screen bg-brand-dark/95 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Soft atmospheric gradient backdrops */}
      <div className="absolute top-0 left-1/4 h-96 w-96 bg-gold/5 rounded-full blur-3xl opacity-50 pointer-events-none" />
      <div className="absolute bottom-12 right-1/4 h-96 w-96 bg-secondary/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

      <div className="max-w-xl w-full bg-brand-sidebar border border-white/10 rounded-[2.5rem] p-8 md:p-12 text-center shadow-2xl space-y-8 relative z-10">
        
        {/* Animated Lock Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="h-20 w-20 rounded-full bg-gold/10 flex items-center justify-center border border-gold/20 animate-pulse">
              <Lock size={36} className="text-gold" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-secondary rounded-full border-4 border-brand-sidebar flex items-center justify-center">
              <Zap size={10} className="text-brand-dark fill-brand-dark font-black" />
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="space-y-3">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-gold bg-gold/10 border border-gold/25 px-3 py-1 rounded-full">
            Pro Feature Tier Locked
          </span>
          <h2 className="text-3xl font-serif font-bold italic text-accent pt-2">
            Unlock {featureName}
          </h2>
          <p className="text-xs text-accent/50 leading-relaxed max-w-sm mx-auto">
            This module is exclusive to organisers on the **Pro Elite** plan. Seamlessly elevate your logistics and marketing.
          </p>
        </div>

        {/* Benefits Panel */}
        <div className="bg-brand-card/45 border border-white/5 p-6 rounded-2xl text-left space-y-4 shadow-inner">
          <p className="text-[9px] font-black uppercase tracking-widest text-accent/30 border-b border-white/5 pb-1 select-none">
            WHAT YOU UNLOCK ON PRO
          </p>
          <ul className="space-y-3">
            {benefits.map((benefit, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 text-xs text-accent/70">
                <CheckCircle size={14} className="text-secondary mt-0.5 shrink-0" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          <Link
            to="/pricing"
            className="px-8 py-3.5 bg-gold hover:bg-white text-brand-dark font-black text-[10px] uppercase tracking-widest rounded-xl transition-all flex items-center justify-center space-x-2 shadow-xl hover:scale-105 active:scale-95 duration-200"
          >
            <span>Upgrade Subscription</span>
            <ArrowRight size={12} />
          </Link>
          <Link
            to="/dashboard"
            className="px-8 py-3.5 bg-brand-card hover:bg-white/5 border border-white/5 text-accent/60 hover:text-accent font-black text-[10px] uppercase tracking-widest rounded-xl transition-all flex items-center justify-center"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="flex items-center justify-center space-x-1.5 text-[9px] text-accent/20">
          <ShieldCheck size={11} className="text-secondary" />
          <span>Risk-Free 30-Day Money-Back Guarantee Included</span>
        </div>

      </div>
    </div>
  );
}
