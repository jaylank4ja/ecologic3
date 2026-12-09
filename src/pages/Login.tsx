import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import smartBuildingImg from '../assets/images/smart_building_exterior_1795430289416.jpg';

export default function Login() {
  const { loginWithAccount } = useAuth();
  const { engineers, signInTeamMember, setHsPortalRole } = useCafmEms();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectNotice = (location.state as { message?: string } | null)?.message;
  const fromPath = (location.state as { from?: string } | null)?.from || '/demo-dashboard';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const signedProfile = await loginWithAccount(formData.email, formData.password);

      const matchedMember = engineers.find(
        eng => eng.email?.toLowerCase() === formData.email.trim().toLowerCase()
      );
      if (matchedMember) {
        signInTeamMember(matchedMember.id, { availability: 'On Site' });
      }

      if (signedProfile.role === 'hs-manager') {
        setHsPortalRole('hs-manager');
      } else if (signedProfile.role === 'fm' || signedProfile.role === 'organiser') {
        setHsPortalRole('facilities-manager');
      } else {
        setHsPortalRole('signed-in');
      }

      navigate(fromPath, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Pane - Visual */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#113023] text-white p-20 flex-col justify-end">
        <div className="absolute inset-0 z-0">
          <img
            src={smartBuildingImg}
            alt="EcoLogic Building Operations"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#113023] via-[#113023]/40 to-transparent" />
        </div>

        <div className="relative z-10 space-y-6">
          <div className="h-2 w-24 bg-[#22C55E] rounded-full" />
          <h2 className="text-5xl font-serif leading-tight">
            Welcome back to <br /> EcoLogic
          </h2>
          <p className="text-xl text-[#DBEFE5] max-w-md">
            Restricted access: sign in with your authorised account to access Building Maintenance (CAFM), the Energy Monitor (EMS), and full Health &amp; Safety records.
          </p>
        </div>
      </div>

      {/* Right Pane - Form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-start p-8 bg-brand-light pt-28 lg:pt-32">
        <div className="max-w-md w-full space-y-6 p-8 sm:p-10 glass rounded-3xl">
          <div className="space-y-2">
            <h1 className="text-4xl font-serif text-[#22C55E]">Sign in</h1>
            <p className="text-[#113023]/70 text-sm">
              Sign in with your account to access Maintenance Jobs (CAFM) and the Energy Monitor (EMS).
            </p>
          </div>

          {redirectNotice && (
            <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs flex items-start gap-2">
              <ShieldCheck size={16} className="text-amber-700 shrink-0 mt-0.5" />
              <span>{redirectNotice}</span>
            </div>
          )}

          <div className="space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs uppercase tracking-widest text-slate-500">Work Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type="email"
                    placeholder="you@company.com"
                    className="w-full pl-12 pr-4 py-3.5 bg-brand-light border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <label className="text-xs uppercase tracking-widest text-slate-500">Password</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    required
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-3.5 bg-brand-light border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                disabled={loading}
                className="w-full bg-primary text-white py-3.5 rounded-2xl text-base shadow-xl shadow-primary/20 hover:bg-brand-dark transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="space-y-2 text-center text-sm text-slate-500">
            <p>
              Don&apos;t have an account yet? <Link to="/signup" className="text-primary font-medium hover:underline">Create an account</Link>
            </p>
            <p className="text-xs">
              Need to report an incident without signing in?{' '}
              <Link to="/health-safety" className="text-primary hover:underline">Open Staff H&amp;S Portal</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
