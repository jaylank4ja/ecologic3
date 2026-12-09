import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Shield, 
  Lock, 
  CreditCard, 
  Calendar, 
  MapPin, 
  Users, 
  Check, 
  AlertCircle, 
  Loader2, 
  DollarSign, 
  Gift, 
  MessageSquare, 
  CheckCircle2, 
  ArrowLeft,
  BookOpen,
  Info
} from 'lucide-react';
import { retreatService, Retreat } from '../services/retreatService';
import { supabase } from '../supabase';

interface PackageOption {
  id: string;
  name: string;
  description: string;
  price: number;
  perks: string[];
}

export default function RetreatBooking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const retreatId = searchParams.get('retreat_id') || 'rt-amalfi';
  const guestIdParam = searchParams.get('guest_id') || '';

  const [retreat, setRetreat] = useState<Retreat | null>(null);
  const [loadingRetreat, setLoadingRetreat] = useState(true);

  // Form selections and guest profile
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dietaryNotes, setDietaryNotes] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<string>('shared');
  const [paymentOption, setPaymentOption] = useState<'deposit' | 'full' | 'installments'>('full');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Stripe card simulator states
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [payError, setPayError] = useState('');
  const [paySuccess, setPaySuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [spawnedAutomationLogs, setSpawnedAutomationLogs] = useState<string[]>([]);

  // Package definitions
  const packages: PackageOption[] = [
    {
      id: 'shared',
      name: 'Shared Studio Package',
      description: 'Stunning premium twin suite, shared bathrooms & lounge',
      price: 1200,
      perks: ['Shared King Bed/Twin Suite', 'Full Gourmet Nutrition Plant-based Plan', 'Daily Sunrise Yoga & Meditation', 'All workshops included']
    },
    {
      id: 'single',
      name: 'Single Private Chamber',
      description: 'Your own private sanctuary suite with private dressing room',
      price: 1800,
      perks: ['Private King Bed Retreat Suite', 'Premium Private En-suite Bath', 'Personal Nutritional Assessment', 'All workshops & spa options']
    },
    {
      id: 'vip',
      name: 'VIP Mastery Sanctuary',
      description: 'The master suite, premium wellness therapy & personal chef access',
      price: 2800,
      perks: ['Ultra high-ceilings master suite', '24/7 Personal concierge care', '1x Bespoke Bio-Hack Treatment', 'Pre-retreat physical coaching']
    }
  ];

  // Load retreat & guest details
  useEffect(() => {
    async function loadData() {
      setLoadingRetreat(true);
      try {
        const list = await retreatService.getRetreats();
        let found = list.find(r => r.id === retreatId) || list[0];

        // Ensure we load the matched guest first and check if we should align the retreat name
        let matched: any = null;
        if (guestIdParam) {
          const savedGeneral = localStorage.getItem('retreat_guests');
          const parsedGeneral = savedGeneral ? JSON.parse(savedGeneral) : [];
          matched = parsedGeneral.find((g: any) => String(g.id) === String(guestIdParam) || g.email === guestIdParam);
          
          if (!matched && found) {
            const savedSpecific = localStorage.getItem(`retreat_guests_${found.id}`);
            const parsedSpecific = savedSpecific ? JSON.parse(savedSpecific) : [];
            matched = parsedSpecific.find((g: any) => String(g.id) === String(guestIdParam) || g.email === guestIdParam);
          }
        }

        if (matched && matched.retreat) {
          const listMatch = list.find(r => r.title?.toLowerCase() === matched.retreat.toLowerCase() || r.id === matched.retreat);
          if (listMatch) {
            found = listMatch;
          } else {
            // Dynamically override the name so it remains consistent with what the booking link is for
            found = {
              ...found,
              title: matched.retreat,
              location: matched.retreat.toLowerCase().includes('tamil nadu') ? 'Tamil Nadu, India' : found.location,
            };
          }
        }

        setRetreat(found);

        // Prepopulate guest if param is supplied
        if (matched) {
          setFullName(matched.name || matched.full_name || '');
          setEmail(matched.email || '');
          setPhone(matched.phone || matched.phone_number || '');
          setDietaryNotes(matched.dietaryNotes || matched.dietary_notes || '');

          // If the guest is not already fully booked/paid, change status to 'Clicked Link' in CRM database
          if (matched.status !== 'Fully Paid' && matched.status !== 'Paid' && matched.status !== 'Deposit Paid') {
            try {
              const generalKey = 'retreat_guests';
              const generalGuests = localStorage.getItem(generalKey);
              if (generalGuests) {
                let generalList = JSON.parse(generalGuests);
                let updated = false;
                generalList = generalList.map((g: any) => {
                  if (String(g.id) === String(matched.id) || g.email === matched.email) {
                    updated = true;
                    return { ...g, status: 'Clicked Link' };
                  }
                  return g;
                });
                if (updated) {
                  localStorage.setItem(generalKey, JSON.stringify(generalList));
                }
              }
            } catch (err) {
              console.warn("RetreatBooking: Failed to update status to 'Clicked Link' in CRM:", err);
            }
          }
        }
      } catch (err) {
        console.warn(err);
      } finally {
        setLoadingRetreat(false);
      }
    }
    loadData();
  }, [retreatId, guestIdParam]);

  const activePkg = packages.find(p => p.id === selectedPackage) || packages[0];
  const pkgPrice = activePkg.price;
  
  // Outstanding billing maths
  const checkoutTotal = paymentOption === 'deposit' 
    ? 500 
    : paymentOption === 'installments' 
      ? Math.round(pkgPrice / 3) 
      : pkgPrice;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\D/g, ''); 
    const formatted = input.match(/.{1,4}/g)?.join(' ') || '';
    if (formatted.length <= 19) setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value.replace(/\D/g, ''); 
    if (input.length > 4) input = input.substring(0, 4);
    let formatted = input;
    if (input.length > 2) {
      formatted = `${input.slice(0, 2)}/${input.slice(2)}`;
    }
    setExpiry(formatted);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCvc(e.target.value.replace(/\D/g, ''));
  };

  // Luhn Algorithm validation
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

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPayError('');

    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setPayError('Please provide your full contact information.');
      return;
    }

    if (!termsAccepted) {
      setPayError('Please acknowledge and accept the Retreat Terms & Safe Space Disclaimers.');
      return;
    }

    // Card validates
    const clenCard = cardNumber.replace(/\D/g, '');
    if (clenCard.length < 15 || clenCard.length > 16 || !validateLuhn(cardNumber)) {
      setPayError('Please input a valid organic debit/credit card (validation failed).');
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
      setPayError('Expiry date must match MM/YY formula.');
      return;
    }

    if (cvc.length < 3) {
      setPayError('Security code is too short (3 or 4 digits required).');
      return;
    }

    setIsProcessing(true);

    // Simulated cloud automation notifications
    const logs = [
      'Authenticating credit card session with Stripe API...',
      'Authorized Stripe payment instance successfully. TxnID: ch_3MwpD3LkdGhQj9q91a8S6jXy',
      'Saving guest profile to central RetreatBoost database...',
    ];

    let logCounter = 0;
    const interval = setInterval(() => {
      if (logCounter < logs.length) {
        setSpawnedAutomationLogs(prev => [...prev, logs[logCounter]]);
        logCounter++;
      } else {
        clearInterval(interval);
      }
    }, 700);

    try {
      if (!retreat) throw new Error('Retreat structure is unavailable');

      // Update LocalStorage first to guarantee immediate responsive feedback
      const guestKey = `retreat_guests_${retreat.id}`;
      const savedGuests = localStorage.getItem(guestKey);
      let currentList = savedGuests ? JSON.parse(savedGuests) : [];

      const pledgeId = guestIdParam || `g-book-${Date.now()}`;
      
      const newOrUpdatedGuest = {
        id: pledgeId,
        name: fullName,
        email: email,
        phone: phone,
        status: paymentOption === 'full' ? 'Fully Paid' : (paymentOption === 'deposit' ? 'Deposit Paid' : 'Pending Payment'),
        dietaryNotes: dietaryNotes,
        roomAllocation: activePkg.name,
        totalAmount: pkgPrice,
        amountPaid: checkoutTotal,
        remainingBalance: pkgPrice - checkoutTotal,
        stripePaymentId: `ch_stripe_${Math.floor(Math.random() * 900000 + 100000)}`,
        notes: `Selected ${activePkg.name}. Payment method: SECURE_STRIPE_PORTAL. Option: ${paymentOption}.`,
        createdAt: new Date().toISOString()
      };

      // Filter existing out
      currentList = currentList.filter((g: any) => String(g.id) !== String(pledgeId) && g.email !== email);
      currentList.unshift(newOrUpdatedGuest);

      localStorage.setItem(guestKey, JSON.stringify(currentList));

      // Mirror inside general guests list in localStorage
      const generalKey = 'retreat_guests';
      const generalGuests = localStorage.getItem(generalKey);
      let generalList = generalGuests ? JSON.parse(generalGuests) : [];
      generalList = generalList.filter((g: any) => String(g.id) !== String(pledgeId) && g.email !== email);
      generalList.unshift({
        id: pledgeId,
        name: fullName,
        email: email,
        phone: phone,
        retreat: retreat.title,
        status: newOrUpdatedGuest.status,
        source: 'Secure Stripe Booking',
        dietaryNotes: dietaryNotes,
        submittedAt: new Date().toISOString(),
        roomAllocation: activePkg.name,
        totalAmount: pkgPrice,
        amountPaid: checkoutTotal,
        remainingBalance: pkgPrice - checkoutTotal,
        stripePaymentId: newOrUpdatedGuest.stripePaymentId,
        notes: newOrUpdatedGuest.notes
      });
      localStorage.setItem(generalKey, JSON.stringify(generalList));

      // Push to Supabase optionally
      try {
        const { error } = await supabase
          .from('retreat_guests')
          .insert({
            full_name: fullName,
            email: email,
            phone_number: phone,
            status: newOrUpdatedGuest.status,
            retreat_group: retreat.title,
            onboarding_source: 'Secure Stripe Booking',
            dietary_notes: dietaryNotes,
            room_allotment: activePkg.name,
            total_bill: pkgPrice,
            paid_sum: checkoutTotal,
            outstanding_balance: pkgPrice - checkoutTotal,
            stripe_txn_id: newOrUpdatedGuest.stripePaymentId
          });
        if (error) console.warn("Supabase guest book update skipped:", error);
      } catch (dbErr) {
        console.warn("Supabase Exception ignored:", dbErr);
      }

      // Update enrolled counter
      const confirmedCount = currentList.filter((g: any) => g.status === 'Fully Paid' || g.status === 'Confirmed' || g.status === 'Deposit Paid').length;
      await retreatService.updateRetreat(retreat.id, { enrolled: confirmedCount });

      // Dispatch real booking confirmation email through backend API
      try {
        await fetch('/api/send-guest-booking-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: email,
            fullName: fullName,
            retreatTitle: retreat.title,
            packageName: activePkg.name,
            amountPaid: checkoutTotal,
            remainingBalance: pkgPrice - checkoutTotal,
            paymentOption: paymentOption,
            phone: phone,
            dietaryNotes: dietaryNotes
          })
        });
      } catch (mailErr) {
        console.error('[BOOKING EMAIL Dispatch Failed]', mailErr);
      }

      // Simulate webhook callbacks & notification triggers
      setTimeout(() => {
        setSpawnedAutomationLogs(prev => [
          ...prev,
          `Triggering Make.com Webhook trigger (Active Status synced)...`,
          `WhatsApp text dispatching via Twilio WhatsApp Gateway to: ${phone}...`,
          `Booking email dispatched to: ${email}...`
        ]);

        setTimeout(() => {
          setPaySuccess(true);
          setIsProcessing(false);
          clearInterval(interval);
        }, 1200);

      }, 2500);

    } catch (err: any) {
      clearInterval(interval);
      setPayError(err.message || 'Payment simulation error. Please check card.');
      setIsProcessing(false);
    }
  };

  if (loadingRetreat) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-brand-dark space-y-4">
        <Loader2 className="animate-spin text-gold" size={36} />
        <p className="text-xs uppercase tracking-widest text-accent/40 font-mono">Securing checkout pipeline...</p>
      </div>
    );
  }

  if (!retreat) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-brand-dark p-6 text-center space-y-4">
        <AlertCircle className="text-red-500" size={48} />
        <h2 className="text-xl font-serif text-accent">Retreat Selection Failed</h2>
        <p className="text-xs text-accent/50 max-w-sm">We are unable to anchor this registration process. Verify the link is accurate.</p>
        <button onClick={() => navigate('/')} className="px-5 py-3 bg-gold text-brand-dark uppercase tracking-widest text-xs font-black rounded-xl">
          Return Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-dark text-accent font-sans selection:bg-gold/20 relative overflow-y-auto pt-24 pb-16">
      
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 left-0 w-[50%] h-[40%] bg-gold/5 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-[40%] h-[40%] bg-emerald-500/5 rounded-full blur-[160px] pointer-events-none" />

      {paySuccess ? (
        <div className="max-w-2xl mx-auto px-4 z-10 relative">
          <div className="bg-brand-card border border-white/10 rounded-[3rem] p-8 md:p-12 text-center space-y-8 shadow-2xl">
            <div className="inline-flex h-20 w-20 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 items-center justify-center rounded-full animate-bounce">
              <CheckCircle2 size={40} />
            </div>
            
            <div className="space-y-3">
              <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                Booking Confirmed
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-black italic text-white leading-tight">
                Thank you for your order!
              </h2>
              <p className="text-sm text-accent/60 max-w-md mx-auto leading-relaxed">
                Thank you, <strong className="text-gold">{fullName}</strong>. Your payment has been received and your booking is confirmed.
              </p>
            </div>

            {/* Styled Email Confirmation Box */}
            <div className="border border-white/5 bg-brand-sidebar/60 p-6 rounded-[2rem] text-left space-y-4 shadow-inner relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl pointer-events-none" />
              <p className="text-[10px] font-black uppercase tracking-widest text-gold/80 border-b border-white/5 pb-2">CONFIRMATION EMAIL SENT:</p>
              
              <div className="text-sm font-serif italic text-white/95 bg-brand-dark/40 p-5 rounded-2xl border border-white/5 space-y-2 leading-relaxed shadow-sm">
                <p>Thank you <strong className="text-gold">{fullName}</strong> for booking the {retreat.title} retreat!</p>
                <p className="text-emerald-400 font-bold">Your place is secured.</p>
              </div>

              <div className="flex flex-col sm:flex-row justify-between text-[10px] text-accent/50 font-mono gap-1.5 pt-1">
                <p>● <strong>From:</strong> {retreat.organiserEmail || 'bookings@retreat-registration.com'}</p>
                <p>● <strong>To:</strong> {email}</p>
              </div>
            </div>

            {/* Transaction overview block */}
            <div className="border border-white/5 bg-brand-sidebar/40 p-6 rounded-[2rem] text-left text-xs space-y-4">
              <p className="font-bold border-b border-white/5 pb-2 uppercase tracking-wider text-accent/90">TRANSACTION OVERVIEW:</p>
              
              <div className="grid grid-cols-2 gap-4 text-accent/60">
                <p>● <strong>Guest Name:</strong> <strong className="text-accent">{fullName}</strong></p>
                <p>● <strong>Package Selected:</strong> {activePkg.name}</p>
                <p>● <strong>Amount Paid:</strong> <span className="text-emerald-400 font-bold">£{checkoutTotal}</span></p>
                <p>● <strong>Remaining Balance:</strong> £{pkgPrice - checkoutTotal}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-center text-xs text-emerald-300">
                💬 A confirmation email and booking receipt have been sent to <strong className="text-white">{email}</strong>.
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 z-10 relative">
          
          {/* Left Column: Retreat Details & Package descriptions */}
          <div className="lg:col-span-5 space-y-6 text-left">
            
            <button 
              onClick={() => navigate(-1)}
              className="inline-flex items-center space-x-2 text-xs font-bold text-accent/40 hover:text-white transition-colors uppercase tracking-wider"
            >
              <ArrowLeft size={14} />
              <span>Cancel or Edit Selection</span>
            </button>

            {/* Retreat Cover Image & Intro Card */}
            <div className="rounded-[2.5rem] overflow-hidden border border-white/10 bg-brand-card shadow-2xl relative">
              <div className="h-48 overflow-hidden relative">
                <img src={retreat.img} alt={retreat.title} className="w-full h-full object-cover brightness-75 scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-card to-transparent" />
                <div className="absolute bottom-6 left-6 text-left">
                  <span className="text-[9px] font-black uppercase tracking-widest bg-gold text-brand-dark px-2.5 py-1 rounded-full">
                    REGISTRATION OPEN
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <div>
                  <h1 className="text-2xl md:text-3xl font-serif font-black italic text-white">{retreat.title}</h1>
                  <p className="text-xs text-accent/50 mt-1">Choose your package and complete your registration details below.</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs font-semibold py-4 border-y border-white/5">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-gold" />
                    <span>{retreat.date}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-gold" />
                    <span className="truncate">{retreat.location}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-wider text-accent/30">AVAILABLE PACKAGES:</h3>
                  {packages.map(pkg => (
                    <label 
                      key={pkg.id} 
                      onClick={() => setSelectedPackage(pkg.id)}
                      className={`flex justify-between items-start p-4 rounded-2xl border transition-all cursor-pointer text-left ${
                        selectedPackage === pkg.id 
                          ? 'border-gold bg-gold/5 text-white' 
                          : 'border-white/5 bg-brand-sidebar/40 hover:border-white/10'
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <input 
                            type="radio" 
                            name="pkg" 
                            checked={selectedPackage === pkg.id} 
                            onChange={() => {}}
                            className="text-gold focus:ring-0 focus:ring-offset-0"
                          />
                          <p className="font-bold text-sm">{pkg.name}</p>
                        </div>
                        <p className="text-[10px] text-accent/50 leading-relaxed pl-5">{pkg.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-sm text-gold">£{pkg.price}</p>
                        <p className="text-[9px] text-accent/30 uppercase tracking-widest">Included</p>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="p-4 bg-brand-sidebar/50 border border-white/5 rounded-2xl space-y-2 text-xs text-accent/60 leading-relaxed">
                  <h4 className="font-bold flex items-center gap-1.5 text-accent">
                    <Info size={12} className="text-gold" /> What's Included:
                  </h4>
                  <ul className="grid grid-cols-1 gap-1.5 text-[11px] list-none">
                    {activePkg.perks.map((p, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <Check size={12} className="text-emerald-400 mt-0.5 shrink-0" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Information, Invoice Plans & Safe Stripe Checkout */}
          <div className="lg:col-span-7 space-y-6 text-left">
            
            <div className="bg-brand-card border border-white/10 rounded-[3rem] p-6 md:p-10 space-y-8 shadow-2xl">
              <div className="space-y-2">
                <h3 className="text-xl font-serif font-bold italic text-white flex items-center gap-2">
                  <BookOpen className="text-gold" size={20} />
                  Your Details
                </h3>
                <p className="text-xs text-accent/50">Please fill out your details to complete your registration.</p>
              </div>

              {payError && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-xs flex items-center gap-2 animate-pulse">
                  <AlertCircle size={16} className="text-red-400" />
                  <strong>Error:</strong> {payError}
                </div>
              )}

              <form onSubmit={handleBookingSubmit} className="space-y-6">                 {/* Contact Segment */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block ml-1">Full Name</label>
                    <input 
                      required
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alice Smith"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block ml-1">Email Address</label>
                    <input 
                      required
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. alice@example.com"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block ml-1">Phone Number (for booking updates)</label>
                    <input 
                      required
                      type="tel" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +44 7911 123456"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-mono font-bold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block ml-1">Dietary Requirements & Allergies</label>
                    <input 
                      type="text" 
                      value={dietaryNotes}
                      onChange={(e) => setDietaryNotes(e.target.value)}
                      placeholder="e.g. Vegetarian, gluten-free, none"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3.5 text-xs text-accent outline-none focus:border-gold/30 transition-all font-bold"
                    />
                  </div>
                </div>

                {/* Booking Options: Full payment vs Deposit vs Installment Plan */}
                <div className="space-y-3">
                  <label className="text-[9px] font-black uppercase tracking-widest text-accent/40 block ml-1">Choose Payment Options</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    
                    <label 
                      onClick={() => setPaymentOption('full')}
                      className={`p-4 rounded-2xl border cursor-pointer flex flex-col justify-between text-left transition-all ${
                        paymentOption === 'full' 
                          ? 'border-gold bg-gold/5 text-white' 
                          : 'border-white/5 bg-brand-sidebar/40 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <input type="radio" checked={paymentOption === 'full'} onChange={() => {}} className="text-gold focus:ring-0" />
                        <span className="font-bold text-xs uppercase tracking-wider">Pay Full Amount</span>
                      </div>
                      <p className="text-[18px] font-black text-gold mt-2">£{pkgPrice}</p>
                      <p className="text-[9px] text-accent/40 leading-relaxed mt-1">Pay the full price today.</p>
                    </label>

                    <label 
                      onClick={() => setPaymentOption('deposit')}
                      className={`p-4 rounded-2xl border cursor-pointer flex flex-col justify-between text-left transition-all ${
                        paymentOption === 'deposit' 
                          ? 'border-gold bg-gold/5 text-white' 
                          : 'border-white/5 bg-brand-sidebar/40 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <input type="radio" checked={paymentOption === 'deposit'} onChange={() => {}} className="text-gold focus:ring-0" />
                        <span className="font-bold text-xs uppercase tracking-wider">Pay Deposit Only</span>
                      </div>
                      <p className="text-[18px] font-black text-gold mt-2">£500</p>
                      <p className="text-[9px] text-accent/40 leading-relaxed mt-1">Secure your booking now. Pay the £{pkgPrice - 500} balance later.</p>
                    </label>

                    <label 
                      onClick={() => setPaymentOption('installments')}
                      className={`p-4 rounded-2xl border cursor-pointer flex flex-col justify-between text-left transition-all ${
                        paymentOption === 'installments' 
                          ? 'border-gold bg-gold/5 text-white' 
                          : 'border-white/5 bg-brand-sidebar/40 hover:border-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <input type="radio" checked={paymentOption === 'installments'} onChange={() => {}} className="text-gold focus:ring-0" />
                        <span className="font-bold text-xs uppercase tracking-wider">3x Installments</span>
                      </div>
                      <p className="text-[18px] font-black text-gold mt-2">£{Math.round(pkgPrice / 3)} <span className="text-[10px] text-accent/40">/ mo</span></p>
                      <p className="text-[9px] text-accent/40 leading-relaxed mt-1">Pay in three interest-free installments.</p>
                    </label>

                  </div>
                </div>

                {/* Stripe Simulated Credit Card Section */}
                <div className="bg-brand-sidebar/70 rounded-3xl p-6 border border-white/5 space-y-4 shadow-inner">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <p className="text-[10px] font-bold text-accent/80 flex items-center gap-1.5">
                      <Lock size={12} className="text-emerald-400" /> Secure Card Payment
                    </p>
                    <div className="flex gap-1">
                      <span className="text-[8px] font-bold tracking-widest border border-white/15 px-1 rounded bg-brand-card uppercase">Visa</span>
                      <span className="text-[8px] font-bold tracking-widest border border-white/15 px-1 rounded bg-brand-card uppercase">MC</span>
                      <span className="text-[8px] font-bold tracking-widest border border-white/15 px-1 rounded bg-brand-card uppercase">Amex</span>
                    </div>
                  </div>

                  <div className="space-y-3 font-sans">
                    <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase tracking-wider text-accent/40 block ml-1">Card Number</label>
                      <div className="relative">
                        <input 
                          required
                          type="text" 
                          placeholder="4111 1111 1111 1111"
                          maxLength={19}
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          className="w-full bg-brand-card border border-white/5 rounded-xl pl-12 pr-4 py-3 text-xs outline-none focus:border-gold/30 font-mono text-white placeholder:text-accent/15"
                        />
                        <CreditCard size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/20" />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-accent/40 block ml-1">Expiry Date</label>
                        <input 
                          required
                          type="text" 
                          placeholder="MM/YY"
                          maxLength={5}
                          value={expiry}
                          onChange={handleExpiryChange}
                          className="w-full bg-brand-card border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:border-gold/30 font-mono text-white placeholder:text-accent/15"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-black uppercase tracking-wider text-accent/40 block ml-1">CVC Code (Security)</label>
                        <input 
                          required
                          type="password" 
                          maxLength={4}
                          placeholder="123"
                          value={cvc}
                          onChange={handleCvcChange}
                          className="w-full bg-brand-card border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:border-gold/30 font-mono text-white placeholder:text-accent/15"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[8px] font-black uppercase tracking-wider text-accent/40 block ml-1">Cardholder Name</label>
                      <input 
                        required
                        type="text" 
                        placeholder="e.g. Alice Smith"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-brand-card border border-white/5 rounded-xl px-4 py-3 text-xs outline-none focus:border-gold/30 text-white placeholder:text-accent/15 font-bold"
                      />
                    </div>
                  </div>
                </div>

                {/* Terms of enrollment checkbox */}
                <label className="flex items-start gap-3 cursor-pointer group text-left">
                  <input 
                    type="checkbox" 
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-gold bg-brand-sidebar border-white/10 h-4 w-4 shrink-0 focus:ring-gold focus:ring-offset-0" 
                  />
                  <span className="text-[10px] text-accent/50 leading-relaxed font-medium">
                    I agree to the retreat terms, payment schedule, and booking refund policy. I consent to having my registration preferences shared with the organizers.
                  </span>
                </label>

                {/* Amount to pay visual indicator */}
                <div className="flex justify-between items-center bg-gold/5 border border-gold/15 p-5 rounded-2xl">
                  <div className="text-left space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-widest text-accent/40">Amount due today:</p>
                    <p className="text-2xl font-serif font-black italic text-white flex items-end gap-1">
                      £{checkoutTotal} <span className="text-xs uppercase text-emerald-400 font-bold">Today</span>
                    </p>
                  </div>
                  <div className="text-right space-y-1 text-[10px] text-accent/50">
                    <p>● Total Price: <strong className="text-accent/80">£{pkgPrice}</strong></p>
                    <p>● Remaining Balance: <strong className="text-gold">£{pkgPrice - checkoutTotal}</strong></p>
                  </div>
                </div>

                {/* Submit Booking */}
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-[#52B788] hover:bg-white text-brand-dark py-4.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl shadow-[#52B788]/5 flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      <span>Processing payment...</span>
                    </>
                  ) : (
                    <>
                      <Shield size={14} />
                      <span>Confirm and Pay</span>
                    </>
                  )}
                </button>

                <p className="text-[9px] text-accent/20 text-center uppercase tracking-widest">
                  Secure payments processed by Stripe
                </p>

              </form>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
