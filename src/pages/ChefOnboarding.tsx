import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { 
  User, 
  ChefHat, 
  Briefcase, 
  Calendar, 
  CreditCard, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Plus, 
  X,
  Upload
} from 'lucide-react';
import { cn } from '../lib/utils';

export default function ChefOnboarding() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    fullName: profile?.fullName || '',
    bio: '',
    specialisms: [] as string[],
    dietaryExpertise: [] as string[],
    retreatExperience: '',
    portfolioUrls: [] as string[],
    availability: [{ id: '1', startDate: '', endDate: '', status: 'available' }],
    pricing: { dayRate: 250, minimumDays: 3 }
  });

  const specialismOptions = ['Plant-based', 'Ayurvedic', 'Keto', 'Mediterranean', 'Raw Food', 'Macronutrient Focused', 'Fine Dining', 'Rustic/Home-style'];
  const dietaryOptions = ['Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Vegan', 'Paleo', 'Sugar-Free', 'Low FODMAP'];

  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const toggleItem = (list: string[], item: string, key: 'specialisms' | 'dietaryExpertise') => {
    const newList = list.includes(item) 
      ? list.filter(i => i !== item)
      : [...list, item];
    setFormData({ ...formData, [key]: newList });
  };

  const handleComplete = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: formData.fullName,
          bio: formData.bio,
          role: 'chef',
          chef_details: {
            specialisms: formData.specialisms,
            dietary_expertise: formData.dietaryExpertise,
            retreat_history: formData.retreatExperience,
            portfolio_urls: formData.portfolioUrls,
            availability: formData.availability,
            pricing: formData.pricing,
            onboarding_step: 5,
            is_verified: false
          }
        })
        .eq('id', user.id);

      if (error) throw error;
      navigate('/dashboard');
    } catch (err) {
      console.error("Error saving chef profile:", err);
      alert("Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-brand-dark">Personal Details</h2>
              <p className="text-slate-500 text-sm">Let retreat organisers know who you are and your culinary philosophy.</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Professional Name</label>
                <input 
                  type="text" 
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none" 
                  value={formData.fullName}
                  onChange={e => setFormData({...formData, fullName: e.target.value})}
                  placeholder="e.g. Chef Marco S."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Bio / About You</label>
                <textarea 
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none h-32" 
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  placeholder="Describe your background, training, and why you love retreat work..."
                />
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-brand-dark">Expertise</h2>
              <p className="text-slate-500 text-sm">Select your core cuisine styles and dietary knowledge.</p>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Cuisine Specialisms</label>
                <div className="flex flex-wrap gap-2">
                  {specialismOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => toggleItem(formData.specialisms, opt, 'specialisms')}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-all",
                        formData.specialisms.includes(opt) 
                          ? "bg-primary text-white shadow-lg" 
                          : "bg-white text-slate-600 border border-slate-200 hover:border-primary"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Dietary Expertise</label>
                <div className="flex flex-wrap gap-2">
                  {dietaryOptions.map(opt => (
                    <button
                      key={opt}
                      onClick={() => toggleItem(formData.dietaryExpertise, opt, 'dietaryExpertise')}
                      className={cn(
                        "px-4 py-2 rounded-full text-sm font-medium transition-all",
                        formData.dietaryExpertise.includes(opt) 
                          ? "bg-secondary text-brand-dark shadow-md" 
                          : "bg-white text-slate-600 border border-slate-200 hover:border-secondary"
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-brand-dark">Experience & Portfolio</h2>
              <p className="text-slate-500 text-sm">Organisers value history. Tell us about previous retreats you've catered.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Retreat History</label>
                <textarea 
                  className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none h-40" 
                  value={formData.retreatExperience}
                  onChange={e => setFormData({...formData, retreatExperience: e.target.value})}
                  placeholder="e.g. 5 retreats in Ibiza, specialized in 7-day plant-based detox for 20 guests..."
                />
              </div>
              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Links to Portfolio / Menus</label>
                <div className="p-8 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-4 bg-white/50">
                  <div className="h-12 w-12 bg-accent rounded-full flex items-center justify-center text-primary mx-auto">
                    <Upload size={24} />
                  </div>
                  <p className="text-sm text-slate-500">Add external links to your Instagram, website, or PDF menus.</p>
                  <div className="flex space-x-2 justify-center">
                    <input type="text" placeholder="https://..." className="flex-grow max-w-xs px-4 py-2 border rounded-xl" />
                    <button className="bg-brand-dark text-white px-4 py-2 rounded-xl">Add</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-brand-dark">Availability</h2>
              <p className="text-slate-500 text-sm">We only show you retreats that match your availability dates.</p>
            </div>
            <div className="space-y-4">
               {formData.availability.map((slot, index) => (
                 <div key={slot.id} className="flex items-center space-x-4 p-4 glass rounded-2xl">
                    <div className="flex-grow grid grid-cols-2 gap-4">
                       <input type="date" className="px-4 py-2 border rounded-xl" value={slot.startDate} onChange={e => {
                         const newSlots = [...formData.availability];
                         newSlots[index].startDate = e.target.value;
                         setFormData({...formData, availability: newSlots});
                       }} />
                       <input type="date" className="px-4 py-2 border rounded-xl" value={slot.endDate} onChange={e => {
                         const newSlots = [...formData.availability];
                         newSlots[index].endDate = e.target.value;
                         setFormData({...formData, availability: newSlots});
                       }} />
                    </div>
                    {formData.availability.length > 1 && (
                      <button onClick={() => {
                        setFormData({...formData, availability: formData.availability.filter(s => s.id !== slot.id)});
                      }} className="text-red-500 p-2"><X size={20} /></button>
                    )}
                 </div>
               ))}
               <button 
                onClick={() => setFormData({...formData, availability: [...formData.availability, {id: Date.now().toString(), startDate: '', endDate: '', status: 'available'}]})}
                className="w-full py-4 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold hover:border-primary hover:text-primary transition-all flex items-center justify-center space-x-2"
               >
                 <Plus size={20} />
                 <span>Add Date Range</span>
               </button>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-serif font-bold text-brand-dark">Pricing Structure</h2>
              <p className="text-slate-500 text-sm">Define your standard rates so organisers can budget effectively.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
               <div className="space-y-2 p-6 glass rounded-2xl">
                 <div className="flex items-center space-x-2 text-primary mb-2">
                    <CreditCard size={18} />
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Base Day Rate (GBP)</label>
                 </div>
                 <div className="flex items-center space-x-4">
                    <span className="text-3xl font-bold">£</span>
                    <input 
                      type="number" 
                      className="text-4xl font-bold bg-transparent w-full outline-none text-primary" 
                      value={formData.pricing.dayRate}
                      onChange={e => setFormData({...formData, pricing: {...formData.pricing, dayRate: parseInt(e.target.value)}})}
                    />
                 </div>
                 <p className="text-xs text-slate-400 italic pt-2">Excl. groceries & travel.</p>
               </div>

               <div className="space-y-2 p-6 glass rounded-2xl">
                 <div className="flex items-center space-x-2 text-primary mb-2">
                    <Calendar size={18} />
                    <label className="text-xs font-bold uppercase tracking-widest text-slate-500">Minimum Booking</label>
                 </div>
                 <div className="flex items-center space-x-4">
                    <input 
                      type="number" 
                      className="text-4xl font-bold bg-transparent w-full outline-none text-primary text-center" 
                      value={formData.pricing.minimumDays}
                      onChange={e => setFormData({...formData, pricing: {...formData.pricing, minimumDays: parseInt(e.target.value)}})}
                    />
                    <span className="text-xl font-bold text-slate-400">Days</span>
                 </div>
               </div>
            </div>
            
            <div className="p-8 bg-primary/5 border border-primary/20 rounded-3xl space-y-4">
               <div className="flex items-center space-x-3 text-primary">
                 <CheckCircle2 size={24} />
                 <h4 className="font-bold">Next Steps after completion:</h4>
               </div>
               <ul className="space-y-2 text-sm text-slate-600">
                  <li className="flex items-center space-x-2">• Our team will vet your manual portfolio info.</li>
                  <li className="flex items-center space-x-2">• You will receive a "Verified Badge" once approved.</li>
                  <li className="flex items-center space-x-2">• You can then apply to live retreat tenders immediately.</li>
               </ul>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const steps = [
    { id: 1, icon: <User />, label: 'Personal' },
    { id: 2, icon: <ChefHat />, label: 'Expertise' },
    { id: 3, icon: <Briefcase />, label: 'Experience' },
    { id: 4, icon: <Calendar />, label: 'Availability' },
    { id: 5, icon: <CreditCard />, label: 'Pricing' },
  ];

  return (
    <div className="min-h-screen bg-brand-light pt-20 flex">
      <div className="hidden lg:flex w-1/3 bg-brand-dark p-12 flex-col justify-between text-white">
        <div className="space-y-8">
           <ChefHat size={48} className="text-secondary" />
           <h1 className="text-4xl font-serif font-bold leading-tight">Joining the elite <br /> retreat chef network.</h1>
           <div className="space-y-4">
              {steps.map(s => (
                <div key={s.id} className={cn("flex items-center space-x-4 p-3 rounded-xl transition-all", step === s.id ? "bg-white/10 text-white" : "text-white/40")}>
                   <div className={cn("h-10 w-10 rounded-full flex items-center justify-center border", step >= s.id ? "border-secondary bg-secondary/20 text-secondary" : "border-white/20")}>
                      {step > s.id ? <CheckCircle2 size={20} /> : s.icon}
                   </div>
                   <span className="font-bold text-sm">{s.label}</span>
                </div>
              ))}
           </div>
        </div>
        <div className="glass-dark p-6 rounded-2xl space-y-2">
           <p className="text-xs font-bold text-secondary uppercase tracking-widest">Security Note</p>
           <p className="text-xs text-white/60">Your profile stays private until you apply to a specific retreat tender.</p>
        </div>
      </div>

      <div className="flex-grow flex items-start justify-center p-8 lg:p-20 overflow-y-auto">
         <div className="max-w-2xl w-full space-y-12">
            <div className="lg:hidden flex space-x-2 overflow-x-auto pb-4">
               {steps.map(s => (
                 <div key={s.id} className={cn("flex-shrink-0 h-2 w-12 rounded-full", step >= s.id ? "bg-primary" : "bg-slate-200")} />
               ))}
            </div>

            <div className="min-h-[500px]">
               {renderStep()}
            </div>

            <div className="flex justify-between items-center pt-8 border-t border-slate-200">
               <button 
                onClick={prevStep}
                disabled={step === 1}
                className={cn("flex items-center space-x-2 text-slate-400 hover:text-primary transition-colors font-bold disabled:opacity-0")}
               >
                 <ArrowLeft size={18} />
                 <span>Back</span>
               </button>

               {step < 5 ? (
                 <button 
                  onClick={nextStep}
                  className="bg-primary text-white px-8 py-4 rounded-full font-bold shadow-xl hover:bg-brand-dark transition-all flex items-center space-x-2"
                 >
                   <span>Next Step</span>
                   <ArrowRight size={18} />
                 </button>
               ) : (
                 <button 
                  onClick={handleComplete}
                  disabled={loading}
                  className="bg-secondary text-brand-dark px-10 py-4 rounded-full font-bold shadow-xl hover:bg-white transition-all flex items-center space-x-2"
                 >
                   {loading ? <div className="h-5 w-5 border-2 border-brand-dark border-t-transparent animate-spin rounded-full" /> : (
                     <>
                       <span>Complete Profile</span>
                       <CheckCircle2 size={18} />
                     </>
                   )}
                 </button>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}
