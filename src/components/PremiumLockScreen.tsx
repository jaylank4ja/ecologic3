import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowRight, Zap, PlayCircle } from 'lucide-react';

interface PremiumLockScreenProps {
  featureName: string;
  featureDesc: string;
  icon?: React.ReactNode;
}

export default function PremiumLockScreen({ featureName, featureDesc, icon: Icon }: PremiumLockScreenProps) {
  return (
    <div className="flex-grow flex items-center justify-center p-6 min-h-[calc(100vh-200px)] animate-in fade-in duration-500">
      <div className="max-w-xl w-full bg-brand-card/90 border border-gold/20 rounded-[3rem] p-8 md:p-12 text-center space-y-8 relative overflow-hidden shadow-[0_0_50px_rgba(200,164,93,0.08)]">
        {/* Decorative ambient background glows */}
        <div className="absolute -right-24 -bottom-24 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute -left-24 -top-24 w-72 h-72 bg-secondary/10 rounded-full blur-3xl" />

        <div className="relative z-10 space-y-6">
          <div className="h-20 w-20 bg-gold/15 rounded-full flex items-center justify-center text-gold mx-auto ring-4 ring-gold/10 relative">
            {Icon || <Zap size={36} />}
            <span className="absolute -top-1 -right-1 bg-secondary text-brand-dark font-mono text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shadow border-2 border-brand-dark">
              Pro Elite
            </span>
          </div>

          <div className="space-y-3">
             <h2 className="text-3xl font-serif font-bold italic text-accent tracking-tight leading-tight">
                Unlock <span className="text-gold">{featureName}</span>
             </h2>
             <p className="text-accent/60 text-sm font-medium leading-relaxed max-w-md mx-auto">
                {featureDesc}
             </p>
          </div>

          <div className="py-2 px-4 bg-brand-sidebar/60 border border-white/5 rounded-2xl max-w-sm mx-auto flex items-center justify-center gap-2">
             <ShieldCheck size={14} className="text-secondary" />
             <span className="text-[10px] font-black uppercase tracking-widest text-accent/40 font-sans">
                Highlighted in your workspace contract
             </span>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
             <Link 
               to="/pricing" 
               className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-4 bg-gold text-brand-dark rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 duration-200 transition-all shadow-xl shadow-gold/15 hover:bg-white"
             >
                <span>Upgrade to Pro Elite</span>
                <ArrowRight size={14} />
             </Link>
             <Link 
               to="/dashboard"
               className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-brand-sidebar hover:bg-white/5 border border-white/10 text-accent/60 hover:text-accent rounded-full font-black text-xs uppercase tracking-widest duration-200"
             >
                Back to Dashboard
             </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
