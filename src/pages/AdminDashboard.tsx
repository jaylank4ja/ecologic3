import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { 
  ShieldAlert, 
  Users, 
  Calendar, 
  Trash2, 
  Power, 
  TrendingUp, 
  ChefHat, 
  DollarSign, 
  PieChart, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  Search,
  ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';

const MOCK_REVENUE_DATA = [
  { month: 'Jan', revenue: 4200, costs: 1200 },
  { month: 'Feb', revenue: 3800, costs: 1100 },
  { month: 'Mar', revenue: 5100, costs: 1500 },
  { month: 'Apr', revenue: 4800, costs: 1400 },
  { month: 'May', revenue: 6200, costs: 1800 },
  { month: 'Jun', revenue: 7500, costs: 2100 },
];

const MOCK_MARKETING_COSTS = [
  { name: 'Google Ads', cost: 1250, roi: '+240%' },
  { name: 'Meta Ads', cost: 850, roi: '+180%' },
  { month: 'TikTok', cost: 400, roi: '+95%' },
];

export default function AdminDashboard() {
  const { bypassAuth } = useAuth();
  const [retreats, setRetreats] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [chefs, setChefs] = useState<any[]>([]);
  const [stats, setStats] = useState({ 
    totalRetreats: 0, 
    activeOrganisers: 0, 
    proUsers: 0,
    totalChefs: 0,
    monthlyRevenue: 7500,
    marketingSpend: 2500
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bypassAuth) {
      setUsers([
        { id: 'demo-1', fullName: 'Demo Organiser', email: 'demo@retreatboost.ai', upgradeStatus: 'pro', role: 'organiser' },
        { id: 'demo-2', fullName: 'Emily Sterling', email: 'emily@wellness.com', upgradeStatus: 'basic', role: 'organiser' }
      ]);
      setChefs([
        { id: 'chef-1', fullName: 'Marco Rossi', email: 'marco@chef.it', isVerified: true, specialisms: ['Italian', 'Vegan'] },
        { id: 'chef-2', fullName: 'Elise Gilbert', email: 'elise@cuisine.fr', isVerified: false, specialisms: ['French'] }
      ]);
      setRetreats([
        { id: 'demo-1', title: 'Alpine Yoga Summit', createdBy: 'demo-1', status: 'active' },
        { id: 'demo-2', title: 'Mediterranean Zen', createdBy: 'demo-2', status: 'active' }
      ]);
      setStats({ 
        totalRetreats: 2, 
        activeOrganisers: 2, 
        proUsers: 1, 
        totalChefs: 2,
        monthlyRevenue: 7500,
        marketingSpend: 2500
      });
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const { data: userData, error: userError } = await supabase.from('users').select('*');
        const { data: retreatData, error: retreatError } = await supabase.from('retreats').select('*');

        if (userError) throw userError;
        if (retreatError) throw retreatError;

        if (userData) {
          const mappedUsers = userData.map((u: any) => ({
            ...u,
            fullName: u.fullName || u.full_name || 'User',
            upgradeStatus: u.upgradeStatus || u.upgrade_status || 'basic'
          }));
          
          setUsers(mappedUsers.filter((u: any) => u.role === 'organiser' || !u.role));
          setChefs(mappedUsers.filter((u: any) => u.role === 'chef'));
          
          setStats(prev => ({
            ...prev,
            activeOrganisers: mappedUsers.filter((u: any) => u.role === 'organiser' || !u.role).length,
            totalChefs: mappedUsers.filter((u: any) => u.role === 'chef').length,
            proUsers: mappedUsers.filter((u: any) => u.upgradeStatus === 'pro').length
          }));
        }

        if (retreatData) {
          const mappedRetreats = retreatData.map((r: any) => ({
            ...r,
            createdBy: r.createdBy || r.user_id || r.created_by
          }));
          setRetreats(mappedRetreats);
          setStats(prev => ({ ...prev, totalRetreats: retreatData.length }));
        }
      } catch (err) {
        console.error("Error fetching admin data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    const userChannel = supabase
      .channel('admin:users')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => fetchData())
      .subscribe();

    const retreatChannel = supabase
      .channel('admin:retreats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'retreats' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(userChannel);
      supabase.removeChannel(retreatChannel);
    };
  }, [bypassAuth]);

  const toggleRetreatStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    await supabase.from('retreats').update({ status: newStatus }).eq('id', id);
  };

  const deleteRetreat = async (id: string) => {
    if (window.confirm("Admin: Permanently delete this retreat briefing?")) {
      await supabase.from('retreats').delete().eq('id', id);
    }
  };

  const removeUser = async (id: string, name: string) => {
    if (window.confirm(`Admin: Permanently delete the profile for ${name}? This action cannot be undone.`)) {
      await supabase.from('users').delete().eq('id', id);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-light pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-12">
        
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-200 pb-10">
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-slate-600">
               <ShieldAlert size={20} />
               <span className="text-xs font-bold uppercase tracking-widest font-mono">RetreatBoost Admin Panel</span>
            </div>
            <h1 className="text-5xl font-serif font-bold text-brand-dark">Executive Dashboard</h1>
            <p className="text-slate-500 max-w-xl">Centralised control for financial performance, user governance, and market integrity.</p>
          </div>
          <div className="flex space-x-4">
            <button className="bg-brand-dark text-white px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 hover:bg-slate-800 transition-all shadow-xl shadow-brand-dark/10">
              <ExternalLink size={18} />
              <span>Full Financial Report</span>
            </button>
          </div>
        </header>

        {/* Financial Performance */}
        <section className="space-y-8">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-secondary/20 rounded-xl text-secondary">
               <DollarSign size={24} />
             </div>
             <h2 className="text-3xl font-serif font-bold text-brand-dark">Financial Performance</h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 glass rounded-[2.5rem] p-10 space-y-8">
               <div className="flex justify-between items-end">
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Platform Revenue (Signups)</p>
                    <p className="text-4xl font-bold text-brand-dark">£{stats.monthlyRevenue.toLocaleString()}</p>
                    <div className="flex items-center text-green-600 text-sm font-bold">
                       <ArrowUpRight size={16} className="mr-1" />
                       <span>+18.4% from last month</span>
                    </div>
                  </div>
                  <div className="h-12 w-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MOCK_REVENUE_DATA}>
                        <Area type="monotone" dataKey="revenue" stroke="#A65B47" fill="#A65B47" fillOpacity={0.1} strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
               </div>
               
               <div className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={MOCK_REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#A65B47" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#A65B47" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#64748B' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#132522', border: 'none', borderRadius: '12px', color: '#fff' }}
                        itemStyle={{ color: '#E2F0D9' }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="#A65B47" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>

            <div className="space-y-6">
              {/* Marketing Costs Card */}
              <div className="bg-brand-dark text-white rounded-[2.5rem] p-10 space-y-6 shadow-2xl shadow-brand-dark/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] italic">Marketing (Google Ads & More)</p>
                  <p className="text-4xl font-bold italic">£{stats.marketingSpend.toLocaleString()}</p>
                </div>
                
                <div className="space-y-4 pt-4">
                  {MOCK_MARKETING_COSTS.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                      <div className="flex items-center space-x-3">
                         <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary">
                            {idx === 0 ? <TrendingUp size={14} /> : <PieChart size={14} />}
                         </div>
                         <span className="text-sm font-bold">{item.name}</span>
                      </div>
                      <div className="text-right">
                         <p className="text-xs font-bold">£{item.cost}</p>
                         <p className="text-[10px] text-green-400 font-black">{item.roi} ROI</p>
                      </div>
                    </div>
                  ))}
                  <button className="w-full py-3 rounded-xl border border-white/10 text-xs font-bold uppercase tracking-widest hover:bg-white/5 transition-all">
                    Manage Ad Sets
                  </button>
                </div>
              </div>

              {/* Profit Meta Card */}
              <div className="glass rounded-[2.5rem] p-10 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Net Margin</p>
                  <p className="text-3xl font-bold text-brand-dark">+£{(stats.monthlyRevenue - stats.marketingSpend).toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center text-secondary">
                  <TrendingUp size={24} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* User & Professional Management */}
        <div className="grid lg:grid-cols-2 gap-12">
          
          {/* Chef Profiles Management */}
          <section className="space-y-6">
            <div className="flex justify-between items-center px-2">
               <div className="flex items-center space-x-3">
                 <ChefHat size={20} className="text-primary" />
                 <h3 className="text-2xl font-serif font-bold text-brand-dark">Chef Registry</h3>
               </div>
               <span className="text-[10px] font-black px-2 py-1 bg-primary/10 text-primary rounded-full uppercase tracking-widest">{chefs.length} Professionals</span>
            </div>

            <div className="glass rounded-[2rem] overflow-hidden border border-slate-200">
               <div className="max-h-[500px] overflow-y-auto no-scrollbar">
                  <table className="w-full text-left">
                    <thead className="bg-brand-dark text-white text-[10px] uppercase tracking-widest sticky top-0 z-10">
                      <tr>
                        <th className="px-6 py-5">Artist / Chef</th>
                        <th className="px-6 py-5">Status</th>
                        <th className="px-6 py-5 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 italic bg-white/50">
                      {chefs.map(chef => (
                        <tr key={chef.id} className="hover:bg-brand-light transition-all">
                          <td className="px-6 py-4">
                             <div className="flex items-center space-x-3">
                               <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                                  <img 
                                    src={chef.avatarUrl || `https://ui-avatars.com/api/?name=${chef.fullName}&background=random`} 
                                    className="w-full h-full object-cover grayscale" 
                                    alt={chef.fullName}
                                    referrerPolicy="no-referrer"
                                  />
                               </div>
                               <div className="flex flex-col min-w-0">
                                 <span className="font-bold text-brand-dark truncate">{chef.fullName}</span>
                                 <span className="text-[10px] text-slate-400 truncate">{chef.email}</span>
                                 <div className="flex gap-1 mt-1">
                                    {(chef.specialisms || []).slice(0, 2).map((s: string) => (
                                      <span key={s} className="text-[8px] bg-slate-100 text-slate-500 px-1 rounded">{s}</span>
                                    ))}
                                 </div>
                               </div>
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <span className={cn(
                               "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                               chef.isVerified ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
                             )}>
                               {chef.isVerified ? 'Verified' : 'Pending'}
                             </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                             <div className="flex justify-end space-x-2">
                               <button 
                                 onClick={() => removeUser(chef.id, chef.fullName)}
                                 className="p-2 hover:bg-red-50 rounded-xl text-slate-300 hover:text-red-500 transition-all"
                                 title="Delete Chef Profile"
                               >
                                 <Trash2 size={16} />
                               </button>
                             </div>
                          </td>
                        </tr>
                      ))}
                      {chefs.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-6 py-20 text-center text-slate-400 font-serif italic">No chef profiles registered.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
               </div>
            </div>
          </section>

          {/* Retreat Monitoring */}
          <section className="space-y-6">
            <div className="flex justify-between items-center px-2">
               <div className="flex items-center space-x-3 text-secondary">
                 <Calendar size={20} />
                 <h3 className="text-2xl font-serif font-bold text-brand-dark">Active Retreats</h3>
               </div>
               <span className="text-[10px] font-black px-2 py-1 bg-secondary/10 text-secondary rounded-full uppercase tracking-widest">{retreats.length} Listings</span>
            </div>

            <div className="glass rounded-[2rem] overflow-hidden border border-slate-200">
               <div className="max-h-[500px] overflow-y-auto no-scrollbar">
                  <table className="w-full text-left font-serif">
                    <thead className="bg-brand-dark text-white text-[10px] uppercase tracking-widest sticky top-0 z-10 transition-all">
                      <tr>
                        <th className="px-6 py-5">Retreat Concept</th>
                        <th className="px-6 py-5">Author</th>
                        <th className="px-6 py-5 text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 italic bg-white/50">
                      {retreats.map(r => (
                        <tr key={r.id} className="hover:bg-brand-light transition-all">
                          <td className="px-6 py-4">
                             <div className="flex flex-col">
                               <span className="font-bold text-brand-dark text-lg">{r.title}</span>
                               <div className="flex items-center space-x-2">
                                  <span className={cn(
                                    "w-1.5 h-1.5 rounded-full",
                                    r.status === 'active' ? "bg-green-500" : "bg-slate-400"
                                  )} />
                                  <span className="text-[10px] uppercase font-black tracking-widest text-slate-400">{r.status}</span>
                               </div>
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <span className="text-xs text-brand-dark font-medium underline decoration-gold/40 underline-offset-4">
                               {users.find(u => u.id === r.createdBy)?.fullName || 'Member'}
                             </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                             <div className="flex justify-end space-x-2">
                               <button 
                                 onClick={() => toggleRetreatStatus(r.id, r.status)} 
                                 className={cn(
                                   "p-2 rounded-xl transition-all shadow-sm",
                                   r.status === 'active' ? "bg-slate-100 text-slate-400 hover:text-red-500" : "bg-secondary/10 text-secondary"
                                 )}
                                 title={r.status === 'active' ? "Deactivate" : "Activate"}
                               >
                                 <Power size={16} />
                               </button>
                               <button 
                                 onClick={() => deleteRetreat(r.id)} 
                                 className="p-2 bg-red-50 rounded-xl text-red-300 hover:text-red-600 transition-all shadow-sm"
                                 title="Delete Permanently"
                               >
                                 <Trash2 size={16} />
                               </button>
                             </div>
                          </td>
                        </tr>
                      ))}
                      {retreats.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-6 py-20 text-center text-slate-400 font-serif italic">No retreats currently advertised.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
               </div>
            </div>
          </section>
        </div>

        {/* System Users Tracking */}
        <section className="space-y-6">
          <div className="flex items-center space-x-3 px-2">
             <div className="p-2 bg-gold/10 rounded-xl text-gold">
               <Users size={20} />
             </div>
             <h3 className="text-2xl font-serif font-bold text-brand-dark">Organisers & Subscribers</h3>
          </div>
          <div className="glass rounded-[2rem] overflow-hidden border border-slate-200">
             <table className="w-full text-left">
               <thead className="bg-[#132522] text-white text-[10px] uppercase tracking-[0.2em]">
                 <tr>
                   <th className="px-8 py-5">Organiser</th>
                   <th className="px-8 py-5">Account Tier</th>
                   <th className="px-8 py-5">Registration</th>
                   <th className="px-8 py-5 text-right">Moderation</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {users.map(u => (
                   <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                     <td className="px-8 py-5">
                        <div className="flex flex-col">
                          <span className="font-bold text-brand-dark">{u.fullName}</span>
                          <span className="text-xs text-slate-400 italic">{u.email}</span>
                        </div>
                     </td>
                     <td className="px-8 py-5">
                        <span className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          u.upgradeStatus === 'pro' ? "bg-gold/20 text-gold" : 
                          u.upgradeStatus === 'enterprise' ? "bg-secondary/20 text-secondary" :
                          "bg-slate-100 text-slate-500"
                        )}>
                          {u.upgradeStatus}
                        </span>
                     </td>
                     <td className="px-8 py-5 text-xs text-slate-400 italic">
                        {new Date().toLocaleDateString()}
                     </td>
                     <td className="px-8 py-5 text-right">
                        <button 
                          onClick={() => removeUser(u.id, u.fullName)}
                          className="p-2 hover:bg-red-50 rounded-xl text-slate-200 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </section>

      </div>
    </div>
  );
}

