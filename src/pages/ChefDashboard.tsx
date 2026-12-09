import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { 
  ChefHat, 
  Briefcase, 
  Calendar, 
  MapPin, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  TrendingUp, 
  DollarSign, 
  Star,
  Search,
  Plus,
  Filter
} from 'lucide-react';
import { cn } from '../lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import WaitlistBanner from '../components/WaitlistBanner';

export default function ChefDashboard() {
  const { user, profile, bypassAuth } = useAuth() as any;
  const navigate = useNavigate();
  const [activeTenders, setActiveTenders] = useState<any[]>([]);
  const [myProposals, setMyProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bypassAuth) {
      // Mirroring the organiser's dashboard data
      setActiveTenders([
        { 
          id: 'tender-1', 
          title: 'Vinyasa & Vegan Bliss', 
          location: 'Tulum, Mexico', 
          dates: 'Oct 12-19, 2026', 
          groupSize: 18, 
          budget: '£3000',
          specialism: 'Plant-based',
          postedAt: '2 days ago'
        },
        { 
          id: 'tender-2', 
          title: 'Executive Focus Week', 
          location: 'Cotswolds, UK', 
          dates: 'Nov 02-06, 2026', 
          groupSize: 12, 
          budget: '£2200',
          specialism: 'Mediterranean',
          postedAt: '5 hours ago'
        },
        { 
          id: 'tender-3', 
          title: 'Surf & Yoga Safari', 
          location: 'Taghazout, Morocco', 
          dates: 'Dec 05-12, 2026', 
          groupSize: 10, 
          budget: '£1800',
          specialism: 'Rustic/Home-style',
          postedAt: '1 day ago'
        }
      ]);

      setMyProposals([
        {
          id: 'p-1',
          retreatTitle: 'Alpine Yoga Summit', 
          location: 'Swiss Alps',
          status: 'pending',
          priceQuote: 1850,
          appliedAt: 'Apr 20, 2026'
        },
        {
          id: 'p-2',
          retreatTitle: 'Tuscany Cooking Week',
          location: 'Tuscany, Italy',
          status: 'accepted',
          priceQuote: 1200,
          appliedAt: 'Mar 15, 2026'
        }
      ]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const { data: tendersData, error: tendersErr } = await supabase
          .from('retreats')
          .select('*')
          .eq('status', 'active');
        
        if (!tendersErr && tendersData) {
          const mappedTenders = tendersData.map((t: any) => ({
            id: t.id,
            title: t.title,
            location: t.location,
            dates: t.date ? new Date(t.date).toLocaleDateString() : 'Unscheduled',
            groupSize: t.capacity || 10,
            budget: t.price || '£1,500',
            specialism: 'Holistic & Wellness',
            postedAt: t.created_at ? new Date(t.created_at).toLocaleDateString() : 'Recent'
          }));
          setActiveTenders(mappedTenders);
        }

        const { data: proposalsData, error: proposalsErr } = await supabase
          .from('proposals')
          .select('*')
          .eq('chef_id', user.id);
        
        if (!proposalsErr && proposalsData) {
          const mapped = proposalsData.map((p: any) => ({
            id: p.id,
            retreatTitle: p.retreat_title || 'Proposed Retreat',
            location: p.location || 'Retreat Location',
            status: p.status || 'pending',
            priceQuote: p.price_quote || p.priceQuote || 0,
            appliedAt: p.created_at ? new Date(p.created_at).toLocaleDateString() : 'Recent'
          }));
          setMyProposals(mapped);
        }
      } catch (err) {
        console.error("Chef dashboard loading error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, bypassAuth]);

  const earnings = myProposals.filter(p => p.status === 'accepted').reduce((sum, p) => sum + (p.priceQuote || 0), 0);
  const pendingBidsCount = myProposals.filter(p => p.status === 'pending').length;

  const stats = [
    { label: 'Total Earnings', value: `£${earnings.toLocaleString()}`, icon: <DollarSign size={20} />, trend: '+0%', color: 'bg-green-500' },
    { label: 'Active Bids', value: pendingBidsCount.toString(), icon: <Briefcase size={20} />, trend: '0 new', color: 'bg-primary' },
    { label: 'Average Rating', value: profile?.rating ? profile.rating.toString() : '5.0', icon: <Star size={20} />, trend: '0 reviews', color: 'bg-secondary' },
  ];

  return (
    <div className="min-h-screen bg-brand-light flex">
      <Sidebar />

      <main className="lg:ml-64 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <h1 className="text-4xl font-serif font-bold text-brand-dark">Chef Dashboard</h1>
              <p className="text-slate-500">Manage your culinary career. Here's your current overview.</p>
            </div>
            
            <button 
              onClick={() => navigate('/marketplace')} 
              className="flex items-center space-x-2 px-6 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl hover:bg-brand-dark transition-all active:scale-95"
            >
              <Search size={20} />
              <span>Browse Active Tenders</span>
            </button>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat) => (
              <div 
                key={stat.label}
                className="glass p-6 rounded-[2rem] flex items-center space-x-6"
              >
                <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center text-white shadow-lg", stat.color)}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                  <p className="text-3xl font-bold text-brand-dark">{stat.value}</p>
                  <p className="text-[10px] font-bold text-primary uppercase tracking-tighter mt-1">{stat.trend}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-12">
            {/* Left Col: Briefs for You */}
            <div className="lg:col-span-2 space-y-8">
               <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-serif font-bold text-brand-dark">Active Tenders</h2>
                  <button className="text-primary font-bold text-sm flex items-center space-x-2 hover:underline">
                    <Filter size={16} />
                    <span>Filter</span>
                  </button>
               </div>

               <div className="space-y-6">
                  {loading ? (
                    [1, 2].map(i => <div key={i} className="h-44 bg-white animate-pulse rounded-3xl" />)
                  ) : activeTenders.length > 0 ? (
                    activeTenders.map(tender => (
                      <div 
                        key={tender.id}
                        className="glass group p-6 rounded-[2rem] hover:shadow-2xl transition-all border border-transparent hover:border-primary/20"
                      >
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                           <div className="space-y-4">
                              <div className="flex items-center space-x-3">
                                 <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-[10px] font-bold uppercase tracking-wider">
                                    {tender.specialism}
                                 </span>
                                 <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{tender.postedAt}</span>
                              </div>
                              <h3 className="text-2xl font-serif font-bold text-brand-dark">{tender.title}</h3>
                              <div className="flex flex-wrap gap-4 text-sm text-slate-500 font-medium">
                                 <div className="flex items-center space-x-1">
                                    <MapPin size={14} className="text-primary" />
                                    <span>{tender.location}</span>
                                 </div>
                                 <div className="flex items-center space-x-1">
                                    <Calendar size={14} className="text-primary" />
                                    <span>{tender.dates}</span>
                                 </div>
                                 <div className="flex items-center space-x-1 text-brand-dark font-bold">
                                    <Clock size={14} className="text-secondary" />
                                    <span>7 days</span>
                                 </div>
                              </div>
                           </div>
                           <div className="flex flex-col justify-between items-end border-l-0 md:border-l border-slate-100 md:pl-8">
                              <div className="text-right">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Est. Budget</p>
                                 <p className="text-2xl font-bold text-primary">{tender.budget}</p>
                              </div>
                              <button className="mt-4 px-6 py-2.5 bg-brand-dark text-white rounded-xl text-xs font-bold hover:bg-primary transition-all flex items-center space-x-2">
                                 <span>Apply Now</span>
                                 <ArrowRight size={14} />
                              </button>
                           </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-400 italic">No new briefs matching your profile at the moment.</p>
                  )}
               </div>
            </div>

            {/* Right Col: My Applications */}
            <div className="space-y-8">
               <h2 className="text-2xl font-serif font-bold text-brand-dark">Submitted Proposals</h2>
               <div className="space-y-4">
                  {myProposals.map(proposal => (
                    <div key={proposal.id} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                       <div className="flex justify-between items-start">
                          <h4 className="font-bold text-brand-dark leading-tight">{proposal.retreatTitle}</h4>
                          <span className={cn(
                            "px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest",
                            proposal.status === 'pending' ? "bg-accent text-primary" : (proposal.status === 'accepted' ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700")
                          )}>
                            {proposal.status}
                          </span>
                       </div>
                       <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                          <span>Quote: £{proposal.priceQuote}</span>
                          <span>{proposal.appliedAt}</span>
                       </div>
                       {proposal.status === 'pending' && (
                         <div className="pt-2">
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                               <div className="bg-primary h-full w-[40%]" />
                            </div>
                            <p className="text-[9px] text-slate-400 font-bold mt-1 uppercase tracking-tighter">Under Review by Organiser</p>
                         </div>
                       )}
                       {proposal.status === 'accepted' && (
                         <Link to="/messages" className="block w-full py-2 bg-secondary text-brand-dark text-center rounded-xl text-[10px] font-bold hover:bg-white transition-all border border-transparent hover:border-secondary">
                           Open Direct Message
                         </Link>
                       )}
                    </div>
                  ))}
                  <button className="w-full py-4 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 text-xs font-bold hover:border-primary hover:text-primary transition-all">
                    View Application History
                  </button>
               </div>

               {/* Profile Card */}
               <div className="bg-brand-dark text-white p-6 rounded-[2rem] space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                     <Star size={80} fill="currentColor" />
                  </div>
                  <div className="relative z-10 space-y-4">
                     <p className="text-[10px] font-bold text-secondary uppercase tracking-widest">Profile Strength</p>
                     <div className="flex items-center justify-between underline-offset-4">
                        <span className="text-2xl font-bold">85%</span>
                        <Link to="/chef/profile" className="text-xs font-bold text-secondary hover:underline">Complete Profile</Link>
                     </div>
                     <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                        <div className="bg-secondary h-full w-[85%]" />
                     </div>
                     <p className="text-xs text-white/60">Add 2 more portfolio images to get the 'Pro' badge.</p>
                  </div>
               </div>
            </div>
          </div>

          <WaitlistBanner />
        </div>
      </main>
    </div>
  );
}
