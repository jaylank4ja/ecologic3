import { 
  Search, 
  ChefHat, 
  Star, 
  MapPin, 
  Users, 
  Filter, 
  ArrowUpRight, 
  Calendar, 
  CheckCircle2, 
  X, 
  Heart, 
  Share2, 
  MessageSquare,
  Clock,
  ArrowLeft,
  Loader2,
  Sparkles
} from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { cn } from '../lib/utils';
import { Link, useSearchParams } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { supabase } from '../supabase';

const yogaPartners: any[] = [];

const wellnessPartners: any[] = [];

const logisticsPartners: any[] = [];

export default function ChefMarketplace() {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChef, setSelectedChef] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState<'chef' | 'yoga' | 'wellness' | 'logistics'>('chef');
  const [dateRange, setDateRange] = useState({ 
    start: searchParams.get('start') || '', 
    end: searchParams.get('end') || '' 
  });
  const [showFilters, setShowFilters] = useState(!!(searchParams.get('start') || searchParams.get('end')));
  
  const [chefs, setChefs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const start = searchParams.get('start');
    const end = searchParams.get('end');
    if (start || end) {
      setDateRange({ start: start || '', end: end || '' });
      setShowFilters(true);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchChefs = async () => {
      setIsLoading(true);
      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('role', 'chef');
        
        if (!error && data) {
          const mappedChefs = data.map((d: any) => {
            const details = d.chef_details || {};
            const pricing = details.pricing || {};
            return {
              id: d.id,
              name: d.full_name || d.fullName || 'Certified Chef',
              specialty: (details.specialisms && details.specialisms.length > 0) 
                ? details.specialisms.join(' & ') 
                : 'Holistic & Wellness Culinary',
              rating: d.rating || 5.0,
              reviews: d.reviews || 0,
              location: d.location || 'Global/Remote',
              img: d.avatar_url || d.avatarUrl || 'https://images.unsplash.com/photo-1541614101331-1a5a3a194e92?auto=format&fit=crop&q=80&w=400',
              bio: d.bio || 'Qualified professional wellness private chef.',
              rate: pricing.dayRate ? `£${pricing.dayRate}` : '£250',
              responseTime: '2h',
              students: '0+',
              availability: details.availability || []
            };
          });
          setChefs(mappedChefs);
        } else {
          setChefs([]);
        }
      } catch (err) {
        console.error("Error loaded real chefs:", err);
        setChefs([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChefs();
  }, []);

  const filteredChefs = useMemo(() => {
    const listToFilter = activeCategory === 'chef' 
      ? chefs 
      : activeCategory === 'yoga' 
        ? yogaPartners 
        : activeCategory === 'wellness' 
          ? wellnessPartners 
          : logisticsPartners;

    return listToFilter.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           c.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.location.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (!matchesSearch) return false;

      // Availability check
      if (dateRange.start && dateRange.end) {
        if (!c.availability || c.availability.length === 0) return true; // Default true for partner mocks
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        
        return c.availability.some((slot: any) => {
          const slotStart = new Date(slot.startDate || slot.start);
          const slotEnd = new Date(slot.endDate || slot.end);
          return start >= slotStart && end <= slotEnd;
        });
      }

      return true;
    });
  }, [chefs, searchTerm, dateRange, activeCategory]);

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <main className="lg:ml-72 flex-grow p-4 md:p-8 lg:p-12 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
          
          <header className="space-y-6">
            <div className="space-y-1">
              <h1 className="text-4xl font-serif font-bold italic text-accent">Retreat Staff & <span className="text-accent/60">Professionals Directory</span></h1>
              <p className="text-accent/30 text-sm">Discover and book qualified chefs, yoga instructors, somatic bodyworkers, and local guides for your retreat sanctuary.</p>
            </div>

            {/* Custom Category Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-white/5 pb-4">
              {[
                { id: 'chef', label: 'Culinary & Chefs', count: chefs.length || '0' },
                { id: 'yoga', label: 'Yoga & Mindfulness', count: yogaPartners.length || '0' },
                { id: 'wellness', label: 'Therapists & Sages', count: wellnessPartners.length || '0' },
                { id: 'logistics', label: 'Logistics & Activity Guides', count: logisticsPartners.length || '0' },
              ].map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id as any)}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center space-x-2 border",
                    activeCategory === category.id 
                      ? "bg-gold text-brand-dark border-gold" 
                      : "bg-brand-sidebar text-accent/60 border-white/5 hover:border-gold/30 hover:text-accent"
                  )}
                >
                  <span>{category.label}</span>
                  <span className={cn(
                    "text-[8px] font-black px-1.5 py-0.5 rounded",
                    activeCategory === category.id ? "bg-brand-dark/15 text-brand-dark" : "bg-white/5 text-accent/30"
                  )}>{category.count}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-col md:flex-row gap-4">
               <div className="relative flex-grow">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/30" size={20} />
                 <input 
                  type="text" 
                  placeholder="Search by specialty, location or name..." 
                  className="w-full pl-12 pr-4 py-4 bg-brand-card border border-white/5 rounded-2xl outline-none focus:ring-1 focus:ring-gold/20 transition-all text-accent placeholder:text-accent/20"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                 />
               </div>
               <button 
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  "flex items-center space-x-2 px-6 py-4 rounded-2xl transition-all font-bold",
                  showFilters ? "bg-gold text-brand-dark" : "bg-brand-card text-accent/60 border border-white/5 hover:border-gold/30"
                )}
               >
                 <Filter size={20} />
                 <span>Availability Matching</span>
               </button>
            </div>

            {showFilters && (
              <div 
               className="p-8 bg-brand-card rounded-[2.5rem] border border-gold/20 space-y-6 animate-in fade-in"
              >
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-accent/30">Proposed Start Date</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-3 bg-brand-sidebar border border-white/5 rounded-xl text-accent-content text-accent"
                        value={dateRange.start}
                        onChange={e => setDateRange({...dateRange, start: e.target.value})}
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-accent/30">Proposed End Date</label>
                      <input 
                        type="date" 
                        className="w-full px-4 py-3 bg-brand-sidebar border border-white/5 rounded-xl text-accent-content text-accent"
                        value={dateRange.end}
                        onChange={e => setDateRange({...dateRange, end: e.target.value})}
                      />
                   </div>
                   <div className="flex items-end">
                      <button 
                        onClick={() => setDateRange({ start: '', end: '' })}
                        className="w-full py-3 text-accent/20 hover:text-gold font-bold transition-all uppercase text-[10px] tracking-widest"
                      >
                        Reset Filter
                      </button>
                   </div>
                </div>
                {dateRange.start && dateRange.end && (
                  <div className="flex items-center space-x-2 text-gold bg-gold/10 px-4 py-2 rounded-lg w-fit">
                    <CheckCircle2 size={16} />
                    <span className="text-xs font-bold">Showing only chefs available for your selected dates.</span>
                  </div>
                )}
              </div>
            )}
          </header>

          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-4 opacity-50">
              <Loader2 size={48} className="animate-spin text-gold" />
              <p className="text-xs font-black uppercase tracking-widest text-accent/40">Querying platform talent pool...</p>
            </div>
          ) : filteredChefs.length === 0 ? (
            /* BRAND EMPTY STATE FOR CHEF MARKETPLACE - ZERO MOCK DATA LIVE COMPLIANT */
            <div className="bg-brand-card rounded-[2.5rem] border border-white/5 p-12 lg:p-20 text-center space-y-8 max-w-4xl mx-auto relative overflow-hidden group">
               <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-gold/5 rounded-full blur-3xl group-hover:bg-gold/10 transition-all duration-700" />
               <div className="h-20 w-20 bg-gold/10 rounded-full flex items-center justify-center text-gold mx-auto ring-1 ring-gold/20">
                 <ChefHat size={36} className="animate-bounce" />
               </div>
               
               <div className="space-y-4">
                 <h2 className="text-3xl font-serif font-bold italic text-accent">No Certified Chefs Visible</h2>
                 <p className="text-accent/35 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
                   As we are currently launch-live, our pool of certified private chefs is currently offline. You can easily invite your own chefs, or request custom sourcing from our recruitment desk below.
                 </p>
               </div>

               <div>
                 <Link to="/contact" className="inline-block px-10 py-4 bg-gold text-brand-dark rounded-full font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white transition-all shadow-xl shadow-gold/10">
                   Request Custom Sourcing
                 </Link>
               </div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredChefs.map((chef) => (
                <div 
                  key={chef.id}
                  className="group relative bg-brand-card rounded-[2.5rem] overflow-hidden border border-white/5 hover:border-gold/30 transition-all flex flex-col shadow-2xl"
                >
                   <div className="relative h-48 overflow-hidden">
                      <img 
                        src={chef.img} 
                        alt={chef.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                        onError={(e: any) => e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(chef.name) + '&background=132522&color=E2F0D9'}
                      />
                      <div className="absolute inset-0 bg-brand-dark/40 group-hover:bg-transparent transition-colors" />
                      <div className="absolute top-4 right-4 h-10 w-10 bg-brand-dark/40 backdrop-blur-md text-white border border-white/30 rounded-full flex items-center justify-center -rotate-12 group-hover:rotate-0 transition-transform">
                         <ArrowUpRight size={20} />
                      </div>
                   </div>

                   <div className="p-8 space-y-4 flex-grow flex flex-col">
                      <div className="flex justify-between items-start">
                         <div>
                            <h3 className="text-2xl font-serif font-bold italic text-accent">{chef.name}</h3>
                            <p className="text-gold font-black text-[10px] uppercase tracking-widest mt-1">{chef.specialty}</p>
                         </div>
                         <div className="flex items-center space-x-1 text-gold">
                            <Star size={14} fill="currentColor" />
                            <span className="text-sm font-bold">{chef.rating}</span>
                         </div>
                      </div>

                      <div className="space-y-2 text-xs text-accent/40 font-bold uppercase tracking-widest">
                         <div className="flex items-center space-x-2">
                            <MapPin size={14} className="text-gold" />
                            <span>{chef.location}</span>
                         </div>
                         <div className="flex items-center space-x-2">
                            <Users size={14} className="text-gold" />
                            <span>{chef.reviews} Retreats completed</span>
                         </div>
                      </div>

                      <div className="pt-6 mt-auto">
                         <button 
                           onClick={() => setSelectedChef(chef)}
                           className="w-full py-4 bg-brand-sidebar text-accent/60 border border-white/5 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-gold hover:text-brand-dark transition-all"
                         >
                            View Portfolio & Bio
                         </button>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          )}

          {chefs.length > 0 && (
            <div className="bg-gold/5 border border-gold/10 rounded-[2.5rem] p-10 lg:p-16 text-center text-accent space-y-6">
               <h2 className="text-3xl font-serif font-bold italic">Can't find what you're looking for?</h2>
               <p className="text-accent/40 max-w-xl mx-auto italic">Our curation team can source specific talent for custom dietary needs, exotic locations, or celebrity-led retreats.</p>
               <Link to="/contact" className="inline-block px-10 py-4 bg-gold text-brand-dark rounded-full font-black text-[10px] uppercase tracking-[0.2em] hover:bg-white transition-all shadow-xl">
                  Request Custom Sourcing
               </Link>
            </div>
          )}
        </div>
      </main>

      {selectedChef && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-xl"
          onClick={() => setSelectedChef(null)}
        >
          <div 
            className="bg-brand-light w-full max-w-6xl h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl relative"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedChef(null)}
              className="absolute top-8 left-8 p-3 hover:bg-brand-card/10 rounded-full transition-all md:hidden text-brand-dark"
            >
              <ArrowLeft size={24} />
            </button>

            <button 
              onClick={() => setSelectedChef(null)}
              className="absolute top-8 right-8 p-3 hover:bg-brand-card/10 rounded-full transition-all hidden md:flex text-brand-dark"
            >
              <X size={24} />
            </button>

            <div className="grid lg:grid-cols-5 h-full">
              <div className="lg:col-span-3 p-12 md:p-20 space-y-12">
                <div className="space-y-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gold">{selectedChef.specialty}</span>
                  <h2 className="text-5xl font-serif font-bold italic text-brand-dark">{selectedChef.name}</h2>
                  <div className="flex flex-wrap gap-4 text-xs font-black uppercase tracking-widest text-slate-450 text-slate-500">
                    <span className="flex items-center gap-1"><MapPin size={14} className="text-primary" /> {selectedChef.location}</span>
                    <span className="flex items-center gap-1"><Star size={14} className="text-gold" /> {selectedChef.rating} ({selectedChef.reviews} Reviews)</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                    {activeCategory === 'chef' ? 'Culinary Philosophy & Biography' : 'Professional Philosophy & Biography'}
                  </h4>
                  <p className="text-slate-600 text-sm md:text-base leading-relaxed font-medium">{selectedChef.bio}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Day Rate</p>
                    <p className="text-2xl font-serif font-bold italic text-brand-dark">{selectedChef.rate}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Response Time</p>
                    <p className="text-2xl font-serif font-bold italic text-brand-dark">{selectedChef.responseTime}</p>
                  </div>
                  <div className="space-y-1 col-span-2 md:col-span-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Experience</p>
                    <p className="text-2xl font-serif font-bold italic text-brand-dark">{selectedChef.students}</p>
                  </div>
                </div>

                <div className="pt-6">
                  <Link 
                    to={`/messages?with=${selectedChef.id}`}
                    className="inline-flex items-center space-x-2 px-10 py-5 bg-primary text-white rounded-full font-black text-xs uppercase tracking-widest hover:bg-brand-dark transition-all shadow-xl shadow-primary/25"
                  >
                    <MessageSquare size={16} />
                    <span>Initiate Chat Session</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-2 relative h-96 lg:h-full min-h-[400px]">
                <img src={selectedChef.img} alt={selectedChef.name} className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-transparent lg:bg-gradient-to-r lg:from-brand-light lg:via-transparent lg:to-transparent" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
