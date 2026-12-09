import { Check, Shield, HelpCircle, ArrowRight, Loader2, CreditCard, Mail } from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UpgradeStatus } from '../types';
import { supabase } from '../supabase';
import { createCheckoutSession } from '../services/stripeService';
import { useEffect, useState } from 'react';
import { cn } from '../lib/utils';

type ModuleKey = 'cafm' | 'ems' | 'hs';
type BillingCycle = 'annual' | 'monthly';

interface ModuleMeta {
  key: ModuleKey;
  label: string;
  shortTitle: string;
  summary: string;
  highlights: string[];
}

const MODULES: ModuleMeta[] = [
  {
    key: 'cafm',
    label: 'CAFM',
    shortTitle: 'Building & Maintenance (CAFM)',
    summary: 'Maintenance jobs, projects, events calendar, team task lists, and equipment records.',
    highlights: [
      'Report a job & assign to the right person',
      'Projects for maintenance, cleaning & contractors',
      'Events calendar with team notifications'
    ]
  },
  {
    key: 'ems',
    label: 'EMS',
    shortTitle: 'Energy & Bills (EMS)',
    summary: 'Room comfort sensors, meter readings, bill checks, and Scope 1, 2 & 3 carbon footprint reports.',
    highlights: [
      'Live room temperature & air quality tracking',
      'Sub-meter usage & utility bill error checks',
      'Carbon footprint analysis & exportable reports'
    ]
  },
  {
    key: 'hs',
    label: 'Health & Safety',
    shortTitle: 'Health & Safety',
    summary: 'Statutory safety checks, work permits & risk assessments, incident logs, and contractor sign-off.',
    highlights: [
      'Fire, water, gas, lift & electrical safety due dates',
      'Work permits, RAMS & safety sign-off',
      'Accident & near-miss reporting with follow-up jobs'
    ]
  }
];

const PRICING_BY_COUNT: Record<1 | 2 | 3, { annualMonthlyEquiv: number; annualTotal: number; monthlyRate: number }> = {
  1: { annualMonthlyEquiv: 225, annualTotal: 2700, monthlyRate: 265 },
  2: { annualMonthlyEquiv: 375, annualTotal: 4500, monthlyRate: 440 },
  3: { annualMonthlyEquiv: 495, annualTotal: 5940, monthlyRate: 580 }
};

export default function Pricing() {
  const { user, profile, isEnterprise, bypassAuth, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [upgrading, setUpgrading] = useState(false);

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('annual');
  const [selectedModules, setSelectedModules] = useState<Record<ModuleKey, boolean>>({
    cafm: true,
    ems: true,
    hs: true
  });

  useEffect(() => {
    const success = searchParams.get('success');
    const sessionId = searchParams.get('session_id');
    const targetPlan = searchParams.get('plan');

    if (success === 'true' && targetPlan && !user && !bypassAuth) {
      navigate(`/signup?success=true&plan=${targetPlan}&session_id=${sessionId || ''}`);
      return;
    }

    if (success === 'true' && sessionId && (user || bypassAuth) && targetPlan) {
      const finalizeUpgrade = async () => {
        try {
          const newStatus = 'enterprise' as UpgradeStatus;

          if (user) {
            await supabase.auth.updateUser({ data: { upgrade_status: newStatus } }).catch(() => {});
          } else if (bypassAuth) {
            updateProfile({ upgradeStatus: newStatus });
          }
          window.location.href = `/demo-dashboard?upgrade=success&plan=${targetPlan}`;
        } catch (err) {
          console.error('Failed to finalize upgrade:', err);
        }
      };
      finalizeUpgrade();
    }
  }, [searchParams, user, bypassAuth, navigate, updateProfile]);

  const activeList = MODULES.filter((m) => selectedModules[m.key]);
  const activeCount = (activeList.length || 1) as 1 | 2 | 3;
  const activePricing = PRICING_BY_COUNT[activeCount];

  const displayAmount = billingCycle === 'annual' ? activePricing.annualTotal : activePricing.monthlyRate;
  const monthlyEquivalent = billingCycle === 'annual' ? activePricing.annualMonthlyEquiv : activePricing.monthlyRate;

  const toggleModule = (key: ModuleKey) => {
    setSelectedModules((prev) => {
      const currentlySelected = Object.values(prev).filter(Boolean).length;
      if (prev[key] && currentlySelected <= 1) {
        return prev;
      }
      return { ...prev, [key]: !prev[key] };
    });
  };

  const selectedLabelSummary = activeList.map((m) => m.label).join(' + ');
  const licenseHeading =
    activeCount === 3
      ? 'EcoLogic — All 3 Modules'
      : activeCount === 2
      ? 'EcoLogic — Two Modules'
      : 'EcoLogic — Single Module';

  const handleSubscribe = async () => {
    setUpgrading(true);
    try {
      const userEmail = user?.email || profile?.email || '';
      const userId = user?.id || profile?.id || '';
      const cyclePrefix = billingCycle === 'annual' ? 'Annual' : 'Monthly';
      const planName = `${cyclePrefix} · ${selectedLabelSummary}`;
      await createCheckoutSession({ planName, priceAmount: displayAmount, userId, userEmail });
    } catch (err: any) {
      console.error('Checkout error:', err);
      setUpgrading(false);
    }
  };

  const faqs = [
    {
      q: 'Can we start with one or two modules and add more later?',
      a: 'Yes. Pick CAFM, EMS, Health & Safety, or any combination of two or three. You can add or remove modules before your next renewal anytime.'
    },
    {
      q: 'How does the All 3 Modules annual price work?',
      a: 'Selecting all three modules (CAFM, EMS, and Health & Safety) on the Annual Plan equates to £495 per month, billed once a year as a single payment of £5,940.'
    },
    {
      q: 'Can we try all three suites before subscribing?',
      a: 'Yes. Launch the interactive demo to test Building Maintenance (CAFM), Energy & Bills (EMS), and Health & Safety side by side with sample building data.'
    },
    {
      q: 'Who do we contact if we have questions?',
      a: 'For any questions, multi-building enquiries, or charity discounts, email our team directly at hello@ecologic.io.'
    }
  ];

  const isCurrent = (user || bypassAuth) && isEnterprise;

  return (
    <div className="pt-28 pb-24 bg-[#113023] min-h-screen text-[#EDF7F2]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <h1 className="text-4xl sm:text-5xl font-serif text-[#EDF7F2] leading-tight">
            EcoLogic Pricing
          </h1>
          <p className="text-sm text-[#DBEFE5]/80">
            Choose one, two, or all three modules to match what your building team needs.
          </p>
        </div>

        {/* Two concise info lines above the configurator card */}
        <div className="space-y-2 mb-8 text-sm text-[#DBEFE5]/90">
          <p>
            We offer special pricing for{' '}
            <a href="mailto:hello@ecologic.io?subject=Charity%20or%20Education%20Pricing" className="underline decoration-[#52B788] hover:text-white">
              educational &amp; charity buildings
            </a>{' '}
            and{' '}
            <a href="mailto:hello@ecologic.io?subject=Multi-Site%20Portfolio%20Pricing" className="underline decoration-[#52B788] hover:text-white">
              multi-site portfolios
            </a>
            .
          </p>
          <p>
            Want to see everything in action first?{' '}
            <Link to="/demo-dashboard" className="underline decoration-[#52B788] hover:text-white">
              Launch the interactive demo with CAFM, EMS, and Health &amp; Safety unlocked.
            </Link>
          </p>
        </div>

        {/* Crisp White Configurator Card */}
        <div className="bg-white text-[#113023] rounded-2xl shadow-2xl border border-[#B3D9C4] overflow-hidden">
          {/* Card Header: License Title + Live Price */}
          <div className="px-6 sm:px-10 py-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-serif text-[#113023]">
                {licenseHeading}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Includes: {selectedLabelSummary} · Unlimited team members
              </p>
            </div>

            <div className="sm:text-right">
              <div className="text-2xl sm:text-3xl text-[#113023] tabular-nums tracking-tight">
                £{displayAmount.toLocaleString()}.00{' '}
                <span className="text-base text-slate-500">
                  {billingCycle === 'annual' ? '/ year' : '/ month'}
                </span>
              </div>
              {billingCycle === 'annual' ? (
                <p className="text-xs text-[#1B4432] mt-0.5">
                  Equates to £{monthlyEquivalent}/month billed annually
                </p>
              ) : (
                <p className="text-xs text-slate-500 mt-0.5">
                  Switch to Annual Plan to save 15%
                </p>
              )}
            </div>
          </div>

          {/* Billing Cycle Radio Row (Annual Plan vs Monthly Plan) */}
          <div className="px-6 sm:px-10 py-6 border-b border-slate-200 space-y-3">
            <div className="flex flex-wrap items-center gap-8">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="radio"
                  name="billingCycle"
                  value="annual"
                  checked={billingCycle === 'annual'}
                  onChange={() => setBillingCycle('annual')}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors',
                    billingCycle === 'annual' ? 'border-[#D97706]' : 'border-slate-300'
                  )}
                >
                  {billingCycle === 'annual' && <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />}
                </span>
                <span className="text-lg text-[#113023] border-b-2 border-[#F59E0B] pb-0.5">
                  Annual Plan
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="radio"
                  name="billingCycle"
                  value="monthly"
                  checked={billingCycle === 'monthly'}
                  onChange={() => setBillingCycle('monthly')}
                  className="sr-only"
                />
                <span
                  className={cn(
                    'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors',
                    billingCycle === 'monthly' ? 'border-[#E11D48]' : 'border-slate-300'
                  )}
                >
                  {billingCycle === 'monthly' && <span className="w-2.5 h-2.5 rounded-full bg-[#E11D48]" />}
                </span>
                <span className="text-lg text-[#113023] border-b-2 border-[#FB7185] pb-0.5">
                  Monthly Plan
                </span>
              </label>
            </div>

            <p className="text-xs text-slate-600">
              {billingCycle === 'annual'
                ? `Pay annually and save 15%. All 3 modules together come to £495/month (£5,940/year).`
                : 'Flexible month-to-month subscription. Change modules or cancel renewal anytime.'}
            </p>
          </div>

          {/* Module Selection Checkboxes (1, 2, or all 3) */}
          <div className="px-6 sm:px-10 py-6 space-y-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              {MODULES.map((mod) => {
                const isChecked = selectedModules[mod.key];
                const isLastChecked = isChecked && activeCount === 1;
                return (
                  <label
                    key={mod.key}
                    className={cn(
                      'flex items-center gap-3 select-none',
                      isLastChecked ? 'cursor-not-allowed opacity-90' : 'cursor-pointer'
                    )}
                    title={isLastChecked ? 'At least one module must remain selected' : `Toggle ${mod.label}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleModule(mod.key)}
                      className="sr-only"
                    />
                    <span
                      className={cn(
                        'w-5 h-5 rounded flex items-center justify-center border transition-colors',
                        isChecked
                          ? 'bg-[#D97706] border-[#D97706] text-white'
                          : 'bg-white border-slate-300 text-transparent'
                      )}
                    >
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span className="text-lg text-[#113023]">{mod.label}</span>
                  </label>
                );
              })}
            </div>

            {/* Selected Modules Breakdown Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              {MODULES.map((mod) => {
                const isChecked = selectedModules[mod.key];
                return (
                  <button
                    key={mod.key}
                    type="button"
                    onClick={() => toggleModule(mod.key)}
                    className={cn(
                      'text-left p-4 rounded-xl border transition-all cursor-pointer',
                      isChecked
                        ? 'bg-[#EDF7F2] border-[#52B788] text-[#113023]'
                        : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs uppercase tracking-wider font-medium">
                        {mod.shortTitle}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] px-2 py-0.5 rounded-full',
                          isChecked ? 'bg-[#1B4432] text-white' : 'bg-slate-200 text-slate-500'
                        )}
                      >
                        {isChecked ? 'Included' : 'Not selected'}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed opacity-85 mb-2.5">{mod.summary}</p>
                    <ul className="space-y-1">
                      {mod.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-1.5 text-[11px]">
                          <Check size={11} className={cn('mt-0.5 shrink-0', isChecked ? 'text-[#1B4432]' : 'text-slate-300')} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>

            {/* Full-Width Primary Checkout Button */}
            <div className="pt-2 space-y-3">
              {isCurrent ? (
                <Link
                  to="/demo-dashboard"
                  className="w-full py-3.5 px-6 rounded-xl text-sm font-medium bg-[#1B4432] text-white hover:bg-[#113023] flex items-center justify-center gap-2 transition-all shadow-md"
                >
                  <span>Open Active Workspace</span>
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleSubscribe}
                  disabled={upgrading}
                  className="w-full py-3.5 px-6 rounded-xl text-sm font-medium bg-[#1B4432] hover:bg-[#113023] text-white flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-75"
                >
                  {upgrading ? (
                    <>
                      <Loader2 className="animate-spin" size={17} />
                      <span>Preparing Checkout...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard size={17} />
                      <span>
                        Subscribe Now — £{displayAmount.toLocaleString()} {billingCycle === 'annual' ? `/ year (£${monthlyEquivalent}/mo)` : '/ month'}
                      </span>
                    </>
                  )}
                </button>
              )}

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
                <Shield size={12} className="text-[#1B4432]" />
                <span>Secure billing via Stripe · 30-day money-back guarantee · Cancel renewal anytime</span>
              </div>
            </div>
          </div>
        </div>

        {/* FAQs Section */}
        <div className="mt-20 max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-serif text-[#EDF7F2]">Frequently Asked Questions</h2>
            <p className="text-[#DBEFE5]/80 text-sm">Simple answers about selecting modules and EcoLogic billing.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-x-12 gap-y-8">
            {faqs.map((faq) => (
              <div key={faq.q} className="space-y-2.5">
                <div className="flex items-center space-x-3 text-[#52B788]">
                  <HelpCircle size={18} />
                  <h4 className="text-[#EDF7F2] font-serif text-base">{faq.q}</h4>
                </div>
                <p className="text-[#DBEFE5]/75 text-sm leading-relaxed pl-7">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Email & Demo Banner */}
        <div className="mt-16 bg-[#DBEFE5]/5 border border-white/10 p-8 sm:p-10 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h3 className="text-2xl font-serif text-white">Not sure which modules fit your buildings?</h3>
            <p className="text-[#DBEFE5]/80 text-xs">
              Sign in to access your restricted building workspace or email our team at hello@ecologic.io.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              to="/login"
              className="flex items-center justify-center space-x-2 bg-gold text-brand-dark px-7 py-3.5 rounded-full text-xs uppercase tracking-widest hover:bg-white transition-all shadow-xl"
            >
              <span>Sign In to Portal</span>
              <ArrowRight size={15} />
            </Link>
            <a
              href="mailto:hello@ecologic.io"
              className="flex items-center justify-center space-x-2 bg-[#1B4432] text-white px-7 py-3.5 rounded-full text-xs uppercase tracking-widest hover:bg-[#52B788] transition-all"
            >
              <Mail size={15} />
              <span>Email Us</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
