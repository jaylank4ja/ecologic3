import React from 'react';
import { Rocket, Zap } from 'lucide-react';

export default function WaitlistBanner() {
  return (
    <div className="bg-[#1D60C4] rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-xl mb-8 group cursor-default">
      <div className="relative z-10 space-y-4">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Waitlist Reward</p>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-bold italic">You're in the top 5% of early users</h2>
          <p className="text-sm font-medium text-white/80 max-w-xl leading-relaxed">
            Your account is eligible for the Beta Founder's badge and <span className="text-white font-bold">50% lifetime discount</span> if you invite 3 fellow retreat organizers or chefs.
          </p>
        </div>
        
        <button 
          onClick={() => {
            navigator.clipboard.writeText('https://retreatboost.ai/invite/demo-user');
            alert('Invite link copied to clipboard!');
          }}
          className="w-full bg-white text-[#1D60C4] py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] flex items-center justify-center space-x-2 hover:bg-slate-50 transition-all active:scale-[0.98] shadow-lg"
        >
          <span>Copy My Invite Link</span>
          <Zap size={14} className="fill-current" />
        </button>
      </div>
      
      <Rocket 
        size={180} 
        className="absolute -right-10 -bottom-10 text-white/10 rotate-[15deg] group-hover:translate-x-4 group-hover:-translate-y-4 transition-transform duration-700" 
      />
    </div>
  );
}
