import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { UserRole } from '../types';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Check, Briefcase, Phone, ShieldCheck } from 'lucide-react';
import emsPanelImg from '../assets/images/ems_sub_metering_panel_1795430289087.jpg';

export default function Signup() {
  const [searchParams] = useSearchParams();
  const planParam = searchParams.get('plan') || 'annual';
  const successParam = searchParams.get('success') === 'true';
  const emailParam = searchParams.get('email') || '';

  const { registerAccount } = useAuth();
  const { setHsPortalRole } = useCafmEms();

  const [formData, setFormData] = useState({
    fullName: '',
    email: emailParam,
    password: '',
    companyName: '',
    phoneNumber: '',
    role: 'fm' as UserRole
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (emailParam) {
      setFormData(prev => ({ ...prev, email: emailParam }));
    }
  }, [emailParam]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const upgradeStatus =
        planParam.toLowerCase() === 'annual' ? 'enterprise' : (planParam.toLowerCase() as 'basic' | 'pro' | 'enterprise');

      const created = await registerAccount({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        companyName: formData.companyName,
        phoneNumber: formData.phoneNumber,
        role: formData.role,
        upgradeStatus
      });

      if (created.role === 'hs-manager') {
        setHsPortalRole('hs-manager');
      } else if (created.role === 'fm' || created.role === 'organiser') {
        setHsPortalRole('facilities-manager');
      } else {
        setHsPortalRole('signed-in');
      }

      navigate('/demo-dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-start p-8 bg-brand-light pt-32 lg:pt-36">
        <div className="max-w-md w-full space-y-6">
          {successParam && (
            <div className="p-4 bg-[#52B788]/10 border border-[#52B788]/30 rounded-2xl text-[#1B4432] text-sm flex items-center space-x-2">
              <Check className="text-[#52B788] shrink-0" size={18} />
              <span>Annual subscription confirmed! Finish creating your account below to sign in.</span>
            </div>
          )}

          <div className="space-y-3">
            <h1 className="text-4xl font-serif text-brand-dark">
              Create your EcoLogic account
            </h1>
            <p className="text-slate-500 text-sm">
              Set up your authorised account to access CAFM Building Maintenance, the Energy Monitor (EMS), and Health &amp; Safety records.
            </p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {error && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="text"
                  placeholder="Enter your name"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Account Access Role</label>
              <div className="relative">
                <ShieldCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none text-sm"
                >
                  <option value="fm">Facilities Manager (CAFM + EMS + Utility Bills + PEEPs)</option>
                  <option value="finance">Finance (CAFM + EMS + Utility Bills)</option>
                  <option value="hs-manager">Health &amp; Safety Manager (Full H&amp;S + CAFM + EMS)</option>
                  <option value="chef">Team Member / Engineer (CAFM + EMS Usage)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Organisation / Site Name</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="text"
                  placeholder="e.g. Meridian Estates Group"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Contact Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="tel"
                  placeholder="e.g. +44 20 7946 0182"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type="email"
                  placeholder="you@company.com"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-widest text-slate-500">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  required
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="w-full pl-12 pr-12 py-3 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full py-3.5 rounded-2xl text-base bg-primary hover:bg-brand-dark text-white shadow-xl transition-all flex items-center justify-center space-x-2"
            >
              <span>Create Account</span>
              <ArrowRight size={18} />
            </button>
          </form>

          <p className="text-slate-500 text-sm text-center">
            Already have an account? <Link to="/login" className="text-primary font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>

      {/* Right Pane - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#113023] text-white p-20 flex-col justify-end">
        <div className="absolute inset-0 z-0">
          <img src={emsPanelImg} alt="Building Energy Metering Panel" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#113023] via-[#113023]/90 to-[#113023]/70" />
        </div>

        <div className="relative z-10 space-y-6 bg-[#113023]/85 backdrop-blur-md p-8 rounded-[2rem] border border-white/10 shadow-2xl">
          <div className="h-2 w-24 bg-[#22C55E] rounded-full" />
          <h2 className="text-4xl font-serif leading-tight text-white">
            Building maintenance, event schedules, and energy control in one place.
          </h2>
          <p className="text-lg text-[#95D5B2] leading-relaxed">
            Keep maintenance tickets, project tasks, upcoming concert setups, and utility bills simple and organized for your whole team.
          </p>
        </div>
      </div>
    </div>
  );
}
