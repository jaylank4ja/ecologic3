import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { 
  ShieldAlert, 
  AlertCircle, 
  Clock, 
  UserCheck, 
  Phone, 
  MessageSquare, 
  MapPin, 
  CheckCircle2, 
  Send,
  Sparkles,
  Zap,
  HelpCircle,
  TrendingUp,
  Radio,
  Share2,
  Calendar,
  DollarSign
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

// Standard emergency standby talent
const standbyTalent = [
  {
    id: 'standby-1',
    name: 'Chef Antony Amore',
    role: 'Culinary Master / Wellness Chef',
    eta: '1 hour 45 mins',
    location: 'Amalfi Coast & Positano',
    rate: '£300 / day',
    phone: '+39 333 456 7890',
    verified: true,
    score: 99,
    img: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&q=80&w=200',
    skills: ['Plant-based', 'Ayurvedic Sourcing', 'Vegan', 'Gluten Free']
  },
  {
    id: 'standby-2',
    name: 'Yogi Clara Sterling',
    role: 'Vinyasa Flow & Breathwork Instructor',
    eta: '50 mins',
    location: 'Ibiza / Santa Eulàlia',
    rate: '£220 / day',
    phone: '+34 612 345 678',
    verified: true,
    score: 98,
    img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=200',
    skills: ['Vinyasa', 'Pranayama', 'Sound Meditation', 'Yin Yoga']
  },
  {
    id: 'standby-3',
    name: 'DJ Celestial (Aidan Frost)',
    role: 'Ambient Soundscaper & DJ',
    eta: '2 hours 15 mins',
    location: 'Tulum Beach Corridor',
    rate: '£250 / session',
    phone: '+52 984 123 4567',
    verified: true,
    score: 96,
    img: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&q=80&w=200',
    skills: ['Ambient Audio', 'Downtempo Sets', 'Traditional Gong Gongs', 'Live Synthesizer']
  },
  {
    id: 'standby-4',
    name: 'Dr. Evelyn Rousseau',
    role: 'Somatic Healing & Ayurveda Medic',
    eta: '1 hour 10 mins',
    location: 'Nice & French Riviera',
    rate: '£380 / day',
    phone: '+33 655 987 654',
    verified: true,
    score: 100,
    img: 'https://images.unsplash.com/photo-1594824813573-246434e33963?auto=format&fit=crop&q=80&w=200',
    skills: ['Nervous System Reset', 'Traditional Acupuncture', 'Herbal Triage']
  }
];

export default function EmergencyReplacement() {
  const { user, bypassAuth } = useAuth() as any;

  // Form states for custom SOS request
  const [talentsNeeded, setTalentsNeeded] = useState<string>('chef');
  const [hoursNotice, setHoursNotice] = useState<string>('0-4');
  const [locationNeeded, setLocationNeeded] = useState<string>('');
  const [customBrief, setCustomBrief] = useState<string>('');
  
  // Interaction states
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastStep, setBroadcastStep] = useState(0);
  const [broadcastComplete, setBroadcastComplete] = useState(false);
  const [broadcastedRequests, setBroadcastedRequests] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('emergency_requests');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [contactRevealed, setContactRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem('emergency_requests', JSON.stringify(broadcastedRequests));
    } catch (e) {
      console.warn("Failed to save emergency requests", e);
    }
  }, [broadcastedRequests]);

  const handleSOSBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationNeeded.trim()) {
      alert("Please specify your current retreat location coordinates or venue name first.");
      return;
    }

    setIsBroadcasting(true);
    setBroadcastStep(1);

    // Dynamic countdown simulations
    setTimeout(() => {
      setBroadcastStep(2);
    }, 1000);

    setTimeout(() => {
      setBroadcastStep(3);
    }, 2200);

    setTimeout(() => {
      setIsBroadcasting(false);
      setBroadcastComplete(true);
      const newSOS = {
        id: Date.now(),
        type: talentsNeeded === 'chef' ? 'Culinary Chef' : talentsNeeded === 'yoga' ? 'Mindfulness/Yoga Teacher' : talentsNeeded === 'dj' ? 'Ambient DJ/Musician' : 'Somatic Medic',
        location: locationNeeded,
        notice: hoursNotice === '0-4' ? 'Critical (Under 4 hr)' : hoursNotice === '4-12' ? 'Urgent (4 to 12 hr)' : 'Moderate (12 to 24 hr)',
        brief: customBrief || 'General standby coverage required immediately.',
        status: 'Triggered - Standby Notified',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setBroadcastedRequests(prev => [newSOS, ...prev]);
    }, 3500);
  };

  const handleRevealContact = (id: string) => {
    setContactRevealed(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleDeleteRequest = (id: number) => {
    setBroadcastedRequests(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
          
          {/* Header */}
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center space-x-2 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full text-red-400">
                <ShieldAlert size={14} className="animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-wider">0-24 Hour Rapid Dispatch</span>
              </div>
              <h1 className="text-4xl font-serif font-bold italic text-accent">
                Emergency <span className="text-accent/60">Replacement Cover</span>
              </h1>
              <p className="text-accent/40 text-sm italic">
                Sickness, flight delays, or sudden absences? Instantly match and activate pre-screened wellness specialists & talent on short notice.
              </p>
            </div>
          </header>

          {/* Broadcast overlay and setup widget */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Action form */}
            <div className="lg:col-span-5 bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden flex flex-col justify-between">
              
              <div className="space-y-6">
                <div className="flex items-center space-x-3 pb-4 border-b border-white/5">
                  <div className="h-10 w-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                    <Radio size={20} className="animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-lg font-serif font-bold italic text-accent">Trigger Red SOS Broadcast</h2>
                    <p className="text-[10px] text-accent/30">Broadcast live replacement needs to nearby verified specialists.</p>
                  </div>
                </div>

                {!isBroadcasting ? (
                  <form onSubmit={handleSOSBroadcast} className="space-y-5">
                    
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Absence Role Needed</label>
                      <select 
                        value={talentsNeeded} 
                        onChange={(e) => setTalentsNeeded(e.target.value)}
                        className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-4 py-3.5 text-xs text-accent font-black uppercase tracking-wider outline-none focus:ring-1 focus:ring-red-500/20"
                      >
                        <option value="chef">Culinary Wellness Chef</option>
                        <option value="yoga">Yoga & Mindfulness Facilitator</option>
                        <option value="dj">Ambient Sound DJ / Sound Healer</option>
                        <option value="medic">Somatic Ayurvedic Medic</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Deadline & Notice Period</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: '0-4', label: '< 4 Hrs', desc: 'SOS' },
                          { id: '4-12', label: '4-12 Hrs', desc: 'Urgent' },
                          { id: '12-24', label: '12-24 Hrs', desc: 'Medium' }
                        ].map(notice => (
                          <button
                            type="button"
                            key={notice.id}
                            onClick={() => setHoursNotice(notice.id)}
                            className={cn(
                              "py-3 border rounded-xl text-center transition-all flex flex-col items-center justify-center",
                              hoursNotice === notice.id 
                                ? "bg-red-500/10 text-red-400 border-red-500/30 font-black" 
                                : "bg-brand-sidebar border-white/5 text-accent/50 hover:border-white/10"
                            )}
                          >
                            <span className="text-[10px] font-black uppercase">{notice.label}</span>
                            <span className="text-[8px] opacity-50 font-bold">{notice.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Retreat Villa / Location</label>
                      <div className="relative">
                        <MapPin size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/35" />
                        <input 
                          type="text" 
                          required
                          value={locationNeeded}
                          onChange={(e) => setLocationNeeded(e.target.value)}
                          placeholder="e.g. Villa d'Este, Amalfi Coast"
                          className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-12 pr-4 py-3.5 text-xs text-accent outline-none focus:ring-1 focus:ring-red-500/20" 
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-accent/30 block">Critical Brief Details</label>
                      <textarea 
                        value={customBrief}
                        onChange={(e) => setCustomBrief(e.target.value)}
                        rows={3}
                        placeholder="e.g. Need gluten-free vegan cover for group dinner tonight. 12 guests. High-end plating." 
                        className="w-full bg-brand-sidebar border border-white/5 rounded-2xl p-4 text-xs text-accent outline-none focus:ring-1 focus:ring-red-500/20"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-red-900/10 flex items-center justify-center space-x-2"
                    >
                      <Zap size={14} className="animate-bounce" />
                      <span>Broadcast Critical Alert</span>
                    </button>

                  </form>
                ) : (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 animate-pulse">
                    <Radio size={48} className="text-red-500 animate-spin" />
                    <div className="space-y-2">
                      <p className="text-sm font-black uppercase tracking-widest text-accent">
                        {broadcastStep === 1 ? "Connecting Core Dispatchers..." : broadcastStep === 2 ? "Matching Standby Geolocation..." : "Transmitting Encrypted Cellular SOS..."}
                      </p>
                      <p className="text-xs text-accent/40 italic">
                        Contacting background operators, pinging standby lists...
                      </p>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-red-500 transition-all duration-1000" 
                        style={{ width: broadcastStep === 1 ? '30%' : broadcastStep === 2 ? '70%' : '100%' }}
                      />
                    </div>
                  </div>
                )}

                {broadcastComplete && (
                  <div className="bg-secondary/10 border border-[#34A853]/20 p-4 rounded-2xl flex flex-col space-y-3 animate-in fade-in text-center">
                    <div className="h-10 w-10 bg-[#34A853]/10 text-[#34A853] flex items-center justify-center rounded-full mx-auto">
                      <CheckCircle2 size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-[#34A853]">Alert In Flight</p>
                      <p className="text-[10px] text-accent/50 italic leading-relaxed mt-1">SOS sent successfully. Pre-screened candidates will message you or accept via this console in 10-15 minutes.</p>
                    </div>
                    <button 
                      onClick={() => setBroadcastComplete(false)}
                      className="text-[9px] font-black uppercase tracking-widest text-accent/30 hover:text-accent btn"
                    >
                      Broadcast Another Needs Request
                    </button>
                  </div>
                )}

              </div>

            </div>

            {/* Standby List */}
            <div className="lg:col-span-7 bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6 flex flex-col justify-between">
              
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-white/5 gap-2">
                  <div>
                    <h2 className="text-lg font-serif font-bold italic text-accent">Verified Active Standby Specialist</h2>
                    <p className="text-[10px] text-accent/30">DJs, Medics, Chefs, & Yoga Teachers waiting for dispatch in major retreat areas.</p>
                  </div>
                  <div className="flex items-center space-x-1.5 bg-secondary/10 text-secondary border border-secondary/20 px-3 py-1.5 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                    <span className="text-[9px] font-black uppercase tracking-wider">4 Active Live</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {standbyTalent.map((specialist) => (
                    <div 
                      key={specialist.id}
                      className="bg-brand-sidebar border border-white/5 p-6 rounded-3xl hover:border-gold/30 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <img 
                            src={specialist.img} 
                            alt={specialist.name} 
                            className="w-14 h-14 rounded-2xl object-cover border border-white/10"
                            referrerPolicy="no-referrer"
                          />
                          <div className="text-right">
                            <span className="inline-block text-[8px] font-black bg-white/5 text-gold px-2 py-0.5 rounded uppercase tracking-wider">
                              Standby Candidate
                            </span>
                            <div className="flex items-center space-x-1 text-gold text-[10px] font-bold mt-1 justify-end">
                              <Sparkles size={10} fill="currentColor" />
                              <span>{specialist.score}% Match score</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-accent font-serif italic">{specialist.name}</h3>
                          <p className="text-[10px] text-gold font-bold uppercase mt-0.5">{specialist.role}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {specialist.skills.map((skill, idx) => (
                              <span key={idx} className="text-[8px] font-semibold text-accent/35 bg-white/5 px-2 py-0.5 rounded-full italic">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="border-t border-white/5 pt-3 space-y-1.5 text-[10px]">
                          <div className="flex items-center justify-between">
                            <span className="text-accent/30">Target Rate:</span>
                            <span className="font-bold text-accent">{specialist.rate}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-accent/30">Active Range:</span>
                            <span className="text-accent/50 max-w-[120px] truncate">{specialist.location}</span>
                          </div>
                          <div className="flex items-center justify-between text-red-400 font-bold bg-red-500/5 px-2 py-1 rounded-lg">
                            <div className="flex items-center space-x-1">
                              <Clock size={10} />
                              <span>Notice needed / ETA:</span>
                            </div>
                            <span>{specialist.eta}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 mt-auto">
                        {contactRevealed[specialist.id] ? (
                          <div className="bg-brand-card p-3 rounded-2xl border border-gold/30 flex items-center justify-between animate-in slide-in-from-bottom duration-300">
                            <div>
                              <p className="text-[8px] font-black uppercase text-accent/30 tracking-widest leading-none">Phone Coordinate</p>
                              <a href={`tel:${specialist.phone}`} className="text-sm font-black text-gold font-mono block mt-1 hover:underline">{specialist.phone}</a>
                            </div>
                            <button 
                              onClick={() => handleRevealContact(specialist.id)}
                              className="text-[9px] font-black uppercase text-accent/40 hover:text-accent"
                            >
                              Hide
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRevealContact(specialist.id)}
                            className="w-full bg-brand-card hover:bg-white hover:text-brand-dark border border-white/10 text-accent/80 font-black text-[10px] py-3.5 rounded-2xl uppercase tracking-widest transition-all flex items-center justify-center space-x-2"
                          >
                            <Phone size={12} />
                            <span>Request Booking Phone</span>
                          </button>
                        )}
                      </div>

                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>

          {/* Broadcast logs */}
          {broadcastedRequests.length > 0 && (
            <div className="bg-brand-card rounded-[2.5rem] border border-white/5 p-8 shadow-2xl overflow-hidden animate-in fade-in duration-300 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <div>
                  <h2 className="text-xl font-serif font-bold italic text-accent">Active Emergency SOS Channels ({broadcastedRequests.length})</h2>
                  <p className="text-accent/30 text-xs italic">Live broadcast statuses and coordinator support feedback.</p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/5">
                <table className="w-full text-left">
                  <thead className="bg-brand-sidebar border-b border-white/5">
                    <tr className="text-[9px] font-black uppercase tracking-widest text-accent/30">
                      <th className="px-6 py-4">Triggered Time</th>
                      <th className="px-6 py-4">Specialist Role</th>
                      <th className="px-6 py-4">Target Venue Location</th>
                      <th className="px-6 py-4">Severity Tier</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 bg-brand-sidebar/10">
                    {broadcastedRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-5 font-mono text-[10px] text-accent/40 italic">{req.time}</td>
                        <td className="px-6 py-5">
                          <span className="text-xs font-bold text-accent">{req.type}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="text-xs text-accent/50 italic font-serif">{req.location}</span>
                        </td>
                        <td className="px-6 py-5">
                          <span className="inline-block text-[8px] font-black uppercase bg-red-500/10 text-red-400 px-2 py-1 rounded">
                            {req.notice}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center space-x-2 text-secondary">
                            <span className="h-1.5 w-1.5 rounded-full bg-secondary animate-pulse" />
                            <span className="text-[9px] font-black uppercase tracking-wider">{req.status}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <button 
                            onClick={() => handleDeleteRequest(req.id)}
                            className="text-[10px] font-black uppercase tracking-widest text-[#A65B47] hover:text-red-400 transition-colors"
                          >
                            Revoke
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
