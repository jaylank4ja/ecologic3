import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import PremiumLockScreen from '../components/PremiumLockScreen';
import { SquareStack, MapPin, Users, Calendar, ArrowRight, ChefHat, Phone, CheckCircle, Search, Filter, Target } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

const marketBriefs: any[] = [
  {
    id: 'b-1',
    title: 'Amalfi Coast Mindfulness Retreat',
    location: 'Amalfi, Italy • Villa Treville',
    dates: '18 - 24 July 2026',
    description: 'Seeking a premium plant-based culinary specialist to curate bespoke breakfast and sensory dinners for 12 VIP guests. Organic, locally sourced Mediterranean ingredients are a must.',
    budget: '£3,500'
  },
  {
    id: 'b-2',
    title: 'Kyoto Zen Detox Sanctuary',
    location: 'Kyoto, Japan • Ryokan Kurama',
    dates: '14 - 20 September 2026',
    description: 'Looking for a certified instructor / culinary artist who can conduct both authentic Shojin Ryori classes and zen tea ceremonies for our meditation practitioners.',
    budget: '£4,200'
  }
];
const chefAppliedData: any[] = [];
const organiserApplications: any[] = [
  {
    id: 'app-1',
    chefName: 'Chef Sofia Moretti',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=150',
    specialty: 'Organic Mediterranean • Raw Gourmet',
    matchScore: 98,
    retreat: 'Amalfi Coast Sanctuary'
  },
  {
    id: 'app-2',
    chefName: 'Chef Kenji Sato',
    avatar: 'https://ui-avatars.com/api/?name=Kenji+Sato&background=113023&color=c8a45d',
    specialty: 'Shojin Ryori • Macrobiotic Zen',
    matchScore: 94,
    retreat: 'Kyoto Zen Detox Sanctuary'
  }
];

export default function BriefsPage() {
  const { isPro, isEnterprise, isAdmin, isChef, user, bypassAuth } = useAuth() as any;
  const isLocked = !isChef && !isPro && !isEnterprise && !isAdmin && !user && !bypassAuth;
  const [activeTab, setActiveTab] = useState(isChef ? 'market' : 'received');

  const isDemo = bypassAuth || !user;
  const [receivedApps, setReceivedApps] = useState<any[]>(() => {
    return isDemo ? [
      {
        id: 'app-1',
        chefName: 'Chef Sofia Moretti',
        avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=150',
        specialty: 'Organic Mediterranean • Raw Gourmet',
        matchScore: 98,
        retreat: 'Amalfi Coast Sanctuary'
      },
      {
        id: 'app-2',
        chefName: 'Chef Kenji Sato',
        avatar: 'https://ui-avatars.com/api/?name=Kenji+Sato&background=113023&color=c8a45d',
        specialty: 'Shojin Ryori • Macrobiotic Zen',
        matchScore: 94,
        retreat: 'Kyoto Zen Detox Sanctuary'
      }
    ] : [];
  });

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <div className="flex-grow lg:ml-72 p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <PremiumLockScreen 
            featureName="Retreat App Tracker" 
            featureDesc="Culinary applicant screenings, match coefficients, interview calendars, and matched chef tenders are locked for Basic members."
            icon={<SquareStack size={36} />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <div className="flex-grow lg:ml-72 p-8 pt-24 md:pt-28">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-serif font-bold italic">
              {isChef ? 'Chef' : 'Retreat'} <span className="text-accent/60">Applications</span>
            </h1>
            <p className="text-accent/30 text-sm mt-2">
              {isChef 
                ? 'Discover missions, track your proposals, and manage bookings.' 
                : 'Review chef applications, book interviews, and confirm your team.'}
            </p>
          </div>

          <div className="flex bg-brand-sidebar p-1 rounded-xl border border-white/5">
            {isChef ? (
              <>
                <button 
                  onClick={() => setActiveTab('market')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'market' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  Make Application
                </button>
                <button 
                  onClick={() => setActiveTab('applied')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'applied' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  Applied
                </button>
                <button 
                  onClick={() => setActiveTab('confirmed')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'confirmed' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  Confirm Bookings
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => setActiveTab('received')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'received' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  New Apps
                </button>
                <button 
                  onClick={() => setActiveTab('calls')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'calls' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  Book Calls
                </button>
                <button 
                  onClick={() => setActiveTab('matched')}
                  className={cn("px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", activeTab === 'matched' ? "bg-gold text-brand-dark shadow-lg" : "text-accent/40 hover:text-accent")}
                >
                  Matched
                </button>
              </>
            )}
          </div>
        </header>

        <div className="min-h-[400px]">
          {activeTab === 'market' && isChef && (
             <div className="grid grid-cols-1 gap-6">
                {marketBriefs.length > 0 ? (
                  marketBriefs.map((brief) => (
                    <div key={brief.id} className="bg-brand-card p-6 rounded-2xl border border-white/5 hover:border-gold/30 transition-all group">
                      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3">
                            <div className="bg-gold/10 p-2 rounded-lg text-gold border border-gold/20">
                              <ChefHat size={18} />
                            </div>
                            <div>
                              <h3 className="text-xl font-bold text-accent">{brief.title}</h3>
                              <div className="flex items-center space-x-4 text-[10px] font-bold uppercase tracking-widest text-accent/30 mt-1">
                                 <div className="flex items-center space-x-1">
                                    <MapPin size={10} />
                                    <span>{brief.location}</span>
                                 </div>
                                 <div className="flex items-center space-x-1">
                                    <Calendar size={10} />
                                    <span>{brief.dates}</span>
                                 </div>
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-accent/60 max-w-2xl italic leading-relaxed">{brief.description}</p>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-right">
                            <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Estimated Budget</p>
                            <p className="text-lg font-bold text-accent">{brief.budget}</p>
                          </div>
                          <button className="bg-gold text-brand-dark px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-xl active:scale-95">
                            Apply Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-4">
                     <SquareStack size={32} className="mx-auto text-gold animate-pulse mb-2" />
                     <h3 className="text-xl font-serif font-bold italic text-accent">No active briefs on marketplace</h3>
                     <p className="text-accent/30 text-xs max-w-xs mx-auto">When retreat organizers publish new private culinary briefs, they will show up here to apply.</p>
                  </div>
                )}
             </div>
          )}

          {activeTab === 'received' && !isChef && (
            <div className="grid grid-cols-1 gap-4">
              {receivedApps.length > 0 ? (
                receivedApps.map((app) => (
                  <div key={app.id} className="bg-brand-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-gold/30 transition-all">
                    <div className="flex items-center space-x-4">
                       <div className="relative">
                          <img 
                            src={app.avatar} 
                            alt={app.chefName} 
                            className="w-16 h-16 rounded-2xl object-cover border border-white/10"
                            referrerPolicy="no-referrer"
                            onError={(e: any) => e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(app.chefName) + '&background=132522&color=E2F0D9'}
                          />
                          <div className="absolute -top-2 -right-2 bg-secondary text-brand-dark text-[8px] font-black px-1.5 py-0.5 rounded-full border border-brand-dark">
                             {app.matchScore}%
                          </div>
                       </div>
                       <div>
                          <h3 className="text-lg font-bold text-accent">{app.chefName}</h3>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/30">{app.specialty}</p>
                          <p className="text-xs text-gold mt-1 font-serif italic">Applied for: {app.retreat}</p>
                       </div>
                    </div>

                    <div className="flex items-center space-x-3">
                       <button className="flex items-center space-x-2 px-5 py-3 bg-brand-sidebar border border-gold/20 text-gold rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-gold hover:text-brand-dark transition-all">
                          <Phone size={14} />
                          <span>Book Call</span>
                       </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-4">
                   <SquareStack size={32} className="mx-auto text-gold animate-pulse" />
                   <h3 className="text-xl font-serif font-bold italic text-accent">No applications received yet</h3>
                   <p className="text-accent/30 text-xs max-w-xs mx-auto">Once chefs begin bidding on your retreats, they will display here as dynamic live updates.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'calls' && (
            <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-4">
               <div className="h-16 w-16 bg-gold/10 rounded-full flex items-center justify-center text-gold mx-auto border border-gold/20">
                  <Phone size={32} />
               </div>
               <h3 className="text-xl font-serif font-bold italic text-accent">Schedule Interviews</h3>
               <p className="text-accent/30 text-sm max-w-xs mx-auto">No scheduled calls found. Once you book a private call with a chef candidate, it will render here in real-time.</p>
            </div>
          )}
          
          {activeTab === 'applied' && isChef && (
            <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-4">
               <div className="h-16 w-16 bg-gold/10 rounded-full flex items-center justify-center text-gold mx-auto border border-gold/20">
                  <Target size={32} />
               </div>
               <h3 className="text-xl font-serif font-bold italic text-accent">Applications Tracker</h3>
               <p className="text-accent/30 text-sm max-w-xs mx-auto">You have not submitted any active applications to upcoming retreats yet.</p>
            </div>
          )}

          {(activeTab === 'confirmed' || activeTab === 'matched') && (
            <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-6">
               <div className="h-16 w-16 bg-secondary/10 rounded-full flex items-center justify-center text-secondary mx-auto border border-secondary/20">
                  <CheckCircle size={32} />
               </div>
               <div className="space-y-2">
                  <h3 className="text-xl font-serif font-bold italic text-accent">Confirmed Matches</h3>
                  <p className="text-accent/30 text-sm max-w-md mx-auto">
                     No fully matched pairings logged for your portfolio contract yet. Match records will register here when bookings are mutually signed.
                  </p>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
