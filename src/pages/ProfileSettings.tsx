import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { Mail, CheckCircle, ShieldCheck, HelpCircle, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function ProfileSettings() {
  const { user, profile, updateProfile } = useAuth();
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || profile?.full_name || 'Facilities Lead',
    email: profile?.email || 'hello@ecologic.io',
    companyName: profile?.companyName || profile?.company_name || 'Meridian Estates Group',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (user) {
        await supabase.auth.updateUser({ data: { full_name: formData.fullName } }).catch(() => {});
        await supabase
          .from('users')
          .update({
            full_name: formData.fullName,
            company_name: formData.companyName,
          })
          .eq('id', user.id);
      }

      if (updateProfile) {
        updateProfile({
          fullName: formData.fullName,
          companyName: formData.companyName,
        });
      }

      setSuccess('Workspace settings updated.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('bypassAuth');
    await supabase.auth.signOut().catch(() => {});
    window.location.href = '/';
  };

  const initials = (formData.fullName || 'FL')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 lg:pt-12">
        <div className="max-w-4xl mx-auto space-y-8">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-serif text-accent">
                Workspace <span className="text-accent/60">&amp; Settings</span>
              </h1>
              <p className="text-accent/50 text-sm">
                Manage your building group name, contact details, and your EcoLogic annual plan.
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-brand-sidebar border border-red-500/20 text-red-400 px-6 py-3 rounded-xl text-[10px] uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all shadow-xl"
            >
              Exit Demo / Sign Out
            </button>
          </header>

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-brand-card p-8 rounded-[2.5rem] border border-white/5 shadow-2xl flex flex-col items-center text-center space-y-6">
                <div className="h-28 w-28 rounded-3xl bg-brand-sidebar border-2 border-gold/30 flex items-center justify-center text-3xl font-serif text-gold shadow-xl">
                  {initials}
                </div>

                <div className="space-y-1">
                  <h3 className="text-xl font-serif text-accent">{formData.fullName}</h3>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-accent/45">{formData.companyName}</p>
                </div>

                <div className="w-full pt-4 border-t border-white/5 space-y-3">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-[10px] uppercase tracking-widest text-accent/40">Plan</span>
                    <div className="px-2.5 py-1 rounded-full text-[9px] uppercase tracking-widest bg-secondary/15 text-secondary border border-secondary/25">
                      Annual (£495/mo)
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-brand-card p-6 rounded-2xl border border-white/5 space-y-4">
                <h4 className="text-[10px] uppercase tracking-widest text-accent/40">Quick Links</h4>
                <div className="space-y-2">
                  <Link to="/help" className="flex items-center space-x-3 p-3 rounded-xl bg-brand-sidebar border border-white/5 text-accent/70 hover:text-gold transition-all">
                    <HelpCircle size={16} />
                    <span className="text-xs">Help &amp; Guides</span>
                  </Link>
                  <Link to="/ems" className="flex items-center space-x-3 p-3 rounded-xl bg-brand-sidebar border border-white/5 text-accent/70 hover:text-emerald-300 transition-all">
                    <Building2 size={16} />
                    <span className="text-xs">Open Energy Monitor</span>
                  </Link>
                  <a href="mailto:hello@ecologic.io" className="flex items-center space-x-3 p-3 rounded-xl bg-brand-sidebar border border-white/5 text-accent/70 hover:text-white transition-all">
                    <Mail size={16} />
                    <span className="text-xs">Email hello@ecologic.io</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="bg-brand-card p-8 md:p-10 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-8">
                <div className="space-y-1">
                  <h3 className="text-2xl font-serif text-accent">Account Details</h3>
                  <p className="text-xs text-accent/45">Shown on assigned jobs, project boards, and utility bill exports.</p>
                </div>

                <form onSubmit={handleUpdate} className="space-y-6">
                  {success && (
                    <div className="p-4 bg-secondary/10 border border-secondary/20 text-secondary rounded-2xl flex items-center space-x-2">
                      <CheckCircle size={18} />
                      <span className="text-xs">{success}</span>
                    </div>
                  )}

                  {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl text-xs">
                      {error}
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-accent/50 block ml-1">Full Name</label>
                      <input
                        type="text"
                        className="w-full bg-brand-sidebar border border-white/10 rounded-2xl px-5 py-4 text-sm text-accent focus:ring-1 focus:ring-gold/30 outline-none transition-all"
                        value={formData.fullName}
                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase tracking-widest text-accent/50 block ml-1">Organisation / Building Group</label>
                      <input
                        type="text"
                        className="w-full bg-brand-sidebar border border-white/10 rounded-2xl px-5 py-4 text-sm text-accent focus:ring-1 focus:ring-gold/30 outline-none transition-all"
                        value={formData.companyName}
                        onChange={e => setFormData({ ...formData, companyName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase tracking-widest text-accent/50 block ml-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-accent/25" size={18} />
                      <input
                        readOnly
                        type="email"
                        className="w-full bg-brand-dark/40 border border-white/5 rounded-2xl pl-14 pr-5 py-4 text-sm text-accent/45 cursor-not-allowed"
                        value={formData.email}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gold text-brand-dark py-4 rounded-2xl text-xs uppercase tracking-widest shadow-xl hover:bg-white transition-all disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Save Settings'}
                  </button>
                </form>
              </div>

              <div className="mt-8 p-8 bg-brand-sidebar rounded-[2.5rem] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="text-xl font-serif text-accent">EcoLogic Complete — Annual Plan</h4>
                  <p className="text-xs text-accent/55">Equates to £495/month billed annually (£5,940/year) · All features &amp; buildings included.</p>
                </div>
                <div className="text-secondary text-[10px] uppercase tracking-[0.25em] flex items-center space-x-2">
                  <ShieldCheck size={16} />
                  <span>All Features Unlocked</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
