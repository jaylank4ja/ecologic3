import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Shield, Lock, CreditCard, ArrowLeft, Loader2 } from 'lucide-react';

export default function MockStripeCheckout() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const planName = searchParams.get('planName') || 'Annual';
  const priceAmount = searchParams.get('priceAmount') || '5940';
  const userEmail = searchParams.get('userEmail') || '';
  const userId = searchParams.get('userId') || '';
  const sessionId = searchParams.get('sessionId') || `mock_sid_${Date.now()}`;

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [username, setUsername] = useState('');
  const [emailInput, setEmailInput] = useState(userEmail);

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    const formatted = input.match(/.{1,4}/g)?.join(' ') || '';
    if (formatted.length <= 19) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, '');
    if (input.length > 4) {
      input = input.substring(0, 4);
    }
    let formatted = input;
    if (input.length > 2) {
      formatted = `${input.slice(0, 2)}/${input.slice(2)}`;
    }
    setExpiry(formatted);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, '');
    setCvc(input);
  };

  const validateLuhn = (num: string): boolean => {
    const cleaned = num.replace(/\D/g, '');
    if (cleaned.length < 13 || cleaned.length > 19) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned.charAt(i), 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const validateExpiry = (exp: string): boolean => {
    if (!/^\d{2}\/\d{2}$/.test(exp)) return false;
    const [monthStr, yearStr] = exp.split('/');
    const month = parseInt(monthStr, 10);
    const year = parseInt(yearStr, 10);

    if (month < 1 || month > 12) return false;

    const fullYear = 2000 + year;
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    if (fullYear < currentYear) return false;
    if (fullYear === currentYear && month < currentMonth) return false;

    return true;
  };

  const validateCvc = (cvcVal: string): boolean => {
    const cleaned = cvcVal.replace(/\D/g, '');
    return cleaned.length === 3 || cleaned.length === 4;
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      setError('Email address is required to send confirmation.');
      return;
    }
    if (!cardNumber || !expiry || !cvc) {
      setError('Please complete all card information fields.');
      return;
    }

    const cleanCard = cardNumber.replace(/\D/g, '');
    if (cleanCard.length < 15 || cleanCard.length > 16) {
      setError('Card number must be 15 or 16 digits.');
      return;
    }

    if (!validateLuhn(cardNumber)) {
      setError('Invalid card number. Please check the digits and try again.');
      return;
    }

    if (!validateExpiry(expiry)) {
      setError('Expiry date must match MM/YY with a valid future date.');
      return;
    }

    if (!validateCvc(cvc)) {
      setError('Security code (CVC) must be 3 or 4 digits.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      const storedStripeKey = localStorage.getItem('STRIPE_SECRET_KEY');
      const storedStripePublishableKey = localStorage.getItem('VITE_STRIPE_PUBLISHABLE_KEY');
      const storedSupabaseUrl = localStorage.getItem('VITE_SUPABASE_URL');
      const storedSupabaseAnonKey = localStorage.getItem('VITE_SUPABASE_ANON_KEY');
      const storedSupabaseServiceRoleKey = localStorage.getItem('SUPABASE_SERVICE_ROLE_KEY');

      if (storedStripeKey) headers['x-stripe-secret-key'] = storedStripeKey;
      if (storedStripePublishableKey) headers['x-stripe-publishable-key'] = storedStripePublishableKey;
      if (storedSupabaseUrl) headers['x-supabase-url'] = storedSupabaseUrl;
      if (storedSupabaseAnonKey) headers['x-supabase-anon-key'] = storedSupabaseAnonKey;
      if (storedSupabaseServiceRoleKey) headers['x-supabase-service-role-key'] = storedSupabaseServiceRoleKey;

      const response = await fetch('/api/complete-stripe-purchase', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          planName,
          priceAmount,
          userEmail: emailInput.trim(),
          userId,
          cardNumber,
          expiry,
          cvc,
          cardholderName: username || 'EcoLogic Customer',
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Stripe card validation failed');
      }

      setTimeout(() => {
        if (userId) {
          navigate(`/pricing?success=true&plan=${encodeURIComponent(planName.toLowerCase())}&session_id=${sessionId}`);
        } else {
          navigate(`/signup?success=true&plan=${encodeURIComponent(planName.toLowerCase())}&email=${encodeURIComponent(emailInput.trim())}`);
        }
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Payment processing error. Please try again.');
      setLoading(false);
    }
  };

  const numericAmount = Number(priceAmount) || 5940;
  const isMonthlyPlan = planName.toLowerCase().startsWith('monthly');
  const monthlyEquivalent = isMonthlyPlan ? numericAmount : Math.round((numericAmount / 12) * 100) / 100;

  return (
    <div className="min-h-screen bg-[#fcfdfe] text-[#30313d] font-sans antialiased flex flex-col md:flex-row">
      {/* Left side: Order details */}
      <div className="md:w-1/2 bg-[#f8fafc] border-b md:border-b-0 md:border-r border-[#e2e8f0] p-8 md:p-16 flex flex-col justify-between">
        <div className="space-y-12">
          <button
            type="button"
            onClick={() => navigate('/pricing')}
            className="group flex items-center space-x-2 text-[11px] uppercase tracking-widest text-[#64748b] hover:text-[#1e293b] transition-all cursor-pointer"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to pricing</span>
          </button>

          <div className="space-y-3">
            <p className="text-xs uppercase tracking-widest text-[#1B4432]">Your Selection</p>
            <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#113023]">
              EcoLogic {planName}
            </h1>
          </div>

          <div className="space-y-4 pt-6">
            <div className="flex justify-between items-center text-sm py-3 border-b border-dashed border-slate-200">
              <span className="text-[#64748b] uppercase tracking-wider text-[11px]">Monthly Equivalent</span>
              <span className="text-[#1e293b]">£{monthlyEquivalent.toFixed(2)} / month</span>
            </div>
            <div className="flex justify-between items-center text-sm py-3 border-b border-dashed border-slate-200">
              <span className="text-[#64748b] uppercase tracking-wider text-[11px]">Billing Schedule</span>
              <span className="text-[#1e293b]">
                {isMonthlyPlan ? 'Billed monthly, cancel anytime' : '12 months billed annually'}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm py-3 border-b border-dashed border-slate-200">
              <span className="text-[#64748b] uppercase tracking-wider text-[11px]">Setup &amp; Onboarding</span>
              <span className="text-emerald-600 uppercase tracking-widest text-xs">Included Free</span>
            </div>

            <div className="pt-8 space-y-2">
              <p className="text-[11px] uppercase tracking-widest text-[#64748b]">
                {isMonthlyPlan ? 'Total billed monthly today' : 'Total billed annually today'}
              </p>
              <div className="text-4xl lg:text-5xl tracking-tight text-[#113023] tabular-nums">
                £{numericAmount.toLocaleString()}.00
              </div>
              <p className="text-xs text-slate-500">
                {isMonthlyPlan
                  ? `Billed monthly at £${numericAmount.toLocaleString()}/month. Cancel anytime.`
                  : `Equates to £${monthlyEquivalent.toFixed(0)}/month (£${numericAmount.toLocaleString()}/year). Renews annually unless cancelled.`}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 md:mt-0 p-6 bg-[#DBEFE5]/50 rounded-2xl border border-[#B3D9C4] flex items-start space-x-4">
          <div className="p-2 bg-white rounded-xl text-[#1B4432] shrink-0">
            <Shield size={20} />
          </div>
          <p className="text-xs text-[#113023] leading-relaxed">
            Protected by our 30-day money-back guarantee. For billing questions, email us anytime at hello@ecologic.io.
          </p>
        </div>
      </div>

      {/* Right side: Payment form */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-center min-h-[500px]">
        <div className="max-w-md w-full mx-auto space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl tracking-tight text-[#113023]">
              Payment Details
            </h2>
            <div className="flex space-x-1.5 opacity-60">
              <span className="px-2 py-1 border border-slate-200 rounded text-[9px] tracking-widest bg-white">VISA</span>
              <span className="px-2 py-1 border border-slate-200 rounded text-[9px] tracking-widest bg-white">MC</span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-emerald-600 uppercase tracking-widest">
            <Lock size={12} className="text-emerald-500 shrink-0" />
            <span>Secure Encrypted Connection</span>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-xs border border-red-100 flex items-center space-x-2">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePay} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] text-[#64748b] uppercase tracking-wider block ml-1">Email Address</label>
              <input
                required
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email to receive confirmation"
                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1B4432] focus:border-transparent outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-[#64748b] uppercase tracking-wider block ml-1">Card Number</label>
              <div className="relative">
                <input
                  required
                  type="text"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  placeholder="1234 1234 1234 1234"
                  maxLength={19}
                  className="w-full pl-5 pr-12 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1B4432] focus:border-transparent outline-none transition-all placeholder:text-slate-400 font-mono"
                />
                <CreditCard size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#7a8c9e]" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] text-[#64748b] uppercase tracking-wider block ml-1">Expiry Date</label>
                <input
                  required
                  type="text"
                  value={expiry}
                  onChange={handleExpiryChange}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1B4432] focus:border-transparent outline-none transition-all placeholder:text-slate-400 font-mono"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] text-[#64748b] uppercase tracking-wider block ml-1">CVC Code</label>
                <input
                  required
                  type="text"
                  value={cvc}
                  onChange={handleCvcChange}
                  placeholder="CVC"
                  maxLength={4}
                  className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1B4432] focus:border-transparent outline-none transition-all placeholder:text-slate-400 font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] text-[#64748b] uppercase tracking-wider block ml-1">Cardholder Name</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Jordan Taylor"
                className="w-full px-5 py-4 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-[#1B4432] focus:border-transparent outline-none transition-all placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4.5 bg-[#1B4432] hover:bg-[#113023] text-white rounded-2xl text-xs uppercase tracking-widest transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-85 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    <span>Processing payment...</span>
                  </>
                ) : (
                  <span>
                    {isMonthlyPlan
                      ? `Complete Monthly Purchase (£${numericAmount.toLocaleString()}.00)`
                      : `Complete Annual Purchase (£${numericAmount.toLocaleString()}.00)`}
                  </span>
                )}
              </button>

              <div className="flex justify-center items-center space-x-1 text-[10px] text-[#64748b] uppercase tracking-wider">
                <Lock size={12} className="text-[#64748b]" />
                <span>Secure Encrypted Payment</span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
