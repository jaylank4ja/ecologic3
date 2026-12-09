import React from 'react';
import Sidebar from '../components/Sidebar';
import { MapPin, Users, Calendar, ArrowRight, Heart, Search } from 'lucide-react';
import { cn } from '../lib/utils';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const exampleRetreats = [
  {
    id: 1,
    name: "Sun & Soul Ibiza",
    organiser: "Ibiza Wellness Collective",
    location: "S'Argamassa, Ibiza",
    guests: "18-22",
    brief: "Looking for a Mediterranean fusion specialist for a 10-day immersive soul retreat.",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=600",
    date: "Aug 2026"
  },
  {
    id: 2,
    name: "Scandinavian Nordic Flow",
    organiser: "BioHacker Retreats",
    location: "Stockholm Archipelago, Sweden",
    guests: "12-15",
    brief: "Strict bio-hacking / keto chef needed for high-performance executive retreat.",
    image: "https://images.unsplash.com/photo-1516214104703-d870798883c5?auto=format&fit=crop&q=80&w=600",
    date: "Sept 2026"
  },
  {
    id: 3,
    name: "Atlas Mountains Escape",
    organiser: "Nomad Adventures",
    location: "Ourika Valley, Morocco",
    guests: "8-10",
    brief: "Rustic mountain cooking with focus on fire-pit methods and local spices.",
    image: "https://images.unsplash.com/photo-1489749798305-4fea3ae63d43?auto=format&fit=crop&q=80&w=600",
    date: "Oct 2026"
  },
  {
    id: 4,
    name: "Tuscan Truffle & Yoga",
    organiser: "Earthy Experience",
    location: "San Gimignano, Italy",
    guests: "25-30",
    brief: "Traditional Italian with modern plant-based options. Huge focus on local harvest.",
    image: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&q=80&w=600",
    date: "Nov 2026"
  }
];

export default function BrowseRetreatsPage() {
  const { bypassAuth } = useAuth() as any;
  const isDemo = bypassAuth || window.location.pathname === '/demo-dashboard';

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <div className="flex-grow lg:ml-72 p-8 pt-24 md:pt-28">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-serif font-bold italic">
              Browse <span className="text-accent/60">Retreats</span>
            </h1>
            <p className="text-accent/30 text-sm mt-2">Discover upcoming retreats looking for specialist chef talent.</p>
          </div>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/30" size={18} />
            <input 
              type="text" 
              placeholder="Search by location, cuisine..." 
              className="w-full bg-brand-card border border-white/5 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-gold/20 transition-all placeholder:text-accent/20"
            />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {isDemo ? (
            exampleRetreats.map((retreat) => (
              <div key={retreat.id} className="bg-brand-card rounded-[2rem] border border-white/5 overflow-hidden group hover:border-gold/30 transition-all shadow-2xl">
                <div className="relative h-64">
                  <img 
                    src={retreat.image} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                    alt={retreat.name}
                    referrerPolicy="no-referrer"
                    onError={(e: any) => e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(retreat.name)}&background=132522&color=E2F0D9`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-brand-dark/20 to-transparent" />
                  <button className="absolute top-6 right-6 p-3 bg-brand-dark/40 backdrop-blur-md rounded-full text-white/50 hover:text-red-400 transition-colors">
                    <Heart size={20} />
                  </button>
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="flex items-center space-x-2 text-gold text-[10px] font-black uppercase tracking-widest mb-1">
                      <MapPin size={12} />
                      <span>{retreat.location}</span>
                    </div>
                    <h3 className="text-2xl font-serif font-bold italic text-white">{retreat.name}</h3>
                  </div>
                </div>
                
                <div className="p-8 space-y-6">
                  <div className="flex justify-between items-center text-accent/60">
                    <div className="flex items-center space-x-2">
                      <Users size={16} className="text-gold" />
                      <span className="text-sm font-bold">{retreat.guests} Guests</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar size={16} className="text-gold" />
                      <span className="text-sm font-bold">{retreat.date}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/20">The Brief</p>
                    <p className="text-sm text-accent/60 italic leading-relaxed">"{retreat.brief}"</p>
                  </div>
                  
                  <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                     <div className="flex items-center space-x-3">
                        <div className="p-2.5 bg-brand-sidebar rounded-xl border border-white/5 text-accent/40 italic text-[10px] font-black">
                          {retreat.organiser.charAt(0)}
                        </div>
                        <p className="text-xs font-bold text-accent/40">{retreat.organiser}</p>
                     </div>
                     <Link to="/briefs" className="flex items-center space-x-2 text-gold font-black text-[10px] uppercase tracking-widest hover:text-accent transition-colors">
                       <span>View Application Brief</span>
                       <ArrowRight size={14} />
                     </Link>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 p-16 text-center bg-brand-card/40 border border-[#eff6ff]/5 rounded-[2.5rem] flex flex-col items-center justify-center space-y-4 shadow-2xl animate-fade-in">
              <div className="p-4 bg-brand-sidebar border border-white/10 rounded-full text-gold">
                <Search size={32} />
              </div>
              <h3 className="text-xl font-serif font-bold italic text-white">No retreats currently live</h3>
              <p className="text-xs text-accent/50 max-w-sm mx-auto leading-relaxed">
                There are no matchmaking tenders currently live from organizers. Create and publish a retreat brief in the <span className="text-gold font-bold">Manage Retreats</span> section to gather bids.
              </p>
              <Link to="/manage-retreats" className="text-[10px] font-black uppercase tracking-widest bg-gold hover:bg-white text-brand-dark px-6 py-3.5 rounded-xl transition-all shadow-lg font-bold">
                Post Your First Brief
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
