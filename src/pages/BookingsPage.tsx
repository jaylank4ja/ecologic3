import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import PremiumLockScreen from '../components/PremiumLockScreen';
import { CalendarCheck, MapPin, ChefHat, CreditCard, ArrowRight, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';

const exampleBookingsRaw: any[] = [];

export default function BookingsPage() {
  const { isChef, isPro, isEnterprise, isAdmin, user, bypassAuth } = useAuth() as any;
  const isLocked = !isChef && !isPro && !isEnterprise && !isAdmin && !user && !bypassAuth;
  
  const [bookings, setBookings] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('retreat_host_bookings');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showConfirmMessage, setShowConfirmMessage] = useState(false);

  React.useEffect(() => {
    try {
      localStorage.setItem('retreat_host_bookings', JSON.stringify(bookings));
    } catch (e) {
      console.warn("Failed to persist bookings:", e);
    }
  }, [bookings]);

  const confirmBooking = (id: any) => {
    setBookings(prev => prev.map(b => 
      b.id === id ? { ...b, status: 'Confirmed' } : b
    ));
    setShowConfirmMessage(true);
    setTimeout(() => setShowConfirmMessage(false), 5000);
  };

  const deleteBooking = (id: any) => {
    if (confirm("Are you sure you want to delete this booking row?")) {
      setBookings(prev => prev.filter(b => b.id !== id));
    }
  };

  const totalRevenue = bookings.reduce((sum, b) => {
    const amt = parseInt(b.amount?.replace(/[^0-9]/g, '') || '0');
    return sum + amt;
  }, 0);

  if (isLocked) {
    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />
        <div className="flex-grow lg:ml-72 p-8 pt-24 md:pt-28 flex flex-col justify-center">
          <PremiumLockScreen 
            featureName="Placement Registry" 
            featureDesc="Escrow processing, deposit management, dispute handling, and chef culinary coverage schedules are locked for Basic members."
            icon={<CalendarCheck size={36} />}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <div className="flex-grow lg:ml-72 p-8 pt-24 md:pt-28">
        <header className="mb-12 flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-serif font-bold italic">
              Your <span className="text-accent/60">Bookings</span>
            </h1>
            <p className="text-accent/30 text-sm mt-2">Track your financial milestones and upcoming chef placements.</p>
          </div>
          {showConfirmMessage && (
            <div 
              className="bg-secondary text-brand-dark px-6 py-3 rounded-2xl font-bold flex items-center space-x-2 shadow-xl animate-in fade-in slide-in-from-right-4 duration-300"
            >
              <CheckCircle2 size={18} />
              <span>Booking Confirmed & Email Sent!</span>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 gap-6">
          {bookings.length > 0 ? (
            bookings.map((booking) => (
              <div key={booking.id} className="bg-brand-card p-6 rounded-2xl border border-white/5 hover:border-gold/30 transition-all group relative overflow-hidden text-left">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 -rotate-45 translate-x-16 -translate-y-16" />
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-6 relative z-10">
                  <div className="flex items-center space-x-6">
                    <div className="h-16 w-16 rounded-2xl border border-white/10 overflow-hidden ring-2 ring-gold/20 flex-shrink-0">
                      <img 
                        src={booking.chefAvatar} 
                        className="w-full h-full object-cover" 
                        alt={booking.chef} 
                        referrerPolicy="no-referrer" 
                        onError={(e: any) => e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(booking.chef)}&background=132522&color=E2F0D9`}
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                         <h3 className="text-xl font-bold text-accent">{booking.retreat}</h3>
                         <span className={cn(
                           "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded flex items-center space-x-1",
                           booking.status === 'Confirmed' ? "bg-secondary/10 text-secondary" : "bg-gold/10 text-gold"
                         )}>
                           {booking.status === 'Confirmed' ? <CheckCircle2 size={10} /> : <AlertCircle size={10} />}
                           <span>{booking.status}</span>
                         </span>
                      </div>
                      <p className="text-sm text-gold font-medium italic flex items-center">
                        <ChefHat size={14} className="mr-2" />
                        {booking.chef}
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-accent/40 mt-2">
                         <span className="flex items-center space-x-1">
                           <MapPin size={12} />
                           <span>{booking.location}</span>
                         </span>
                         <span className="flex items-center space-x-1">
                           <CalendarCheck size={12} />
                           <span>{booking.dates}</span>
                         </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                     <div className="text-right">
                        <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Total Contract</p>
                        <div className="flex items-center justify-end space-x-2 text-accent whitespace-nowrap">
                          <CreditCard size={16} className="text-gold" />
                          <span className="text-2xl font-serif font-bold italic">{booking.amount}</span>
                        </div>
                     </div>
                     {isChef && booking.status === 'Awaiting Chef Confirmation' ? (
                       <button 
                         onClick={() => confirmBooking(booking.id)}
                         className="bg-gold text-brand-dark px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-xl active:scale-95 cursor-pointer"
                       >
                         Confirm
                       </button>
                     ) : (
                       <button 
                         onClick={() => {}}
                         className="bg-brand-sidebar p-4 rounded-2xl border border-white/5 text-accent/60 group-hover:bg-gold group-hover:text-brand-dark transition-all shadow-xl cursor-pointer"
                       >
                          <ArrowRight size={20} />
                       </button>
                     )}
                     <button 
                       onClick={() => deleteBooking(booking.id)}
                       className="bg-brand-sidebar p-4 rounded-2xl border border-white/5 text-red-500/40 hover:text-red-500 hover:border-red-500/10 transition-all shadow-xl cursor-pointer"
                       title="Delete Booking"
                     >
                        <Trash2 size={20} />
                     </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-12 text-center bg-brand-sidebar rounded-[3rem] border border-white/5 space-y-4">
               <CalendarCheck size={32} className="mx-auto text-gold animate-pulse text-accent/20" />
               <h3 className="text-xl font-serif font-bold italic">No active bookings</h3>
               <p className="text-accent/30 text-sm max-w-xs mx-auto">Once your bids on culinary talents are completed, placing payments and payouts will render here in real-time.</p>
            </div>
          )}
        </div>

        <div className="mt-12 bg-gold/5 border border-gold/10 p-8 rounded-3xl">
           <div className="flex justify-between items-center text-accent">
              <div className="space-y-1 text-left">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent/40 italic">Financial Summary</p>
                <h4 className="text-2xl font-serif font-bold italic">Pipeline Revenue</h4>
              </div>
              <div className="text-right">
                <p className="text-4xl font-serif font-bold italic text-gold">£{totalRevenue.toLocaleString()}</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-secondary mt-1">Ready for payout pending retreat start • RetreatBoost Revenue Pool</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}
