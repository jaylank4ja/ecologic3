import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { 
  ChefHat, 
  ArrowLeft, 
  Save, 
  Plus, 
  X, 
  Briefcase, 
  Dribbble, 
  Heart, 
  Clock, 
  Camera,
  CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function ChefProfileEditor() {
  const { user, profile, bypassAuth, updateProfile } = useAuth() as any;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    fullName: profile?.fullName || 'Demo Chef',
    bio: profile?.chefDetails?.bio || '',
    specialisms: profile?.chefDetails?.specialisms || ['Plant-based', 'Ayurvedic'],
    dietaryExpertise: profile?.chefDetails?.dietaryExpertise || ['Gluten-Free', 'Vegan'],
    experience: profile?.chefDetails?.experience || '7 years catering luxury wellness retreats in the Balearics and Alps.',
    hobbies: profile?.chefDetails?.hobbies || 'Yoga, Surfing, Herbalism',
    portfolioUrls: profile?.chefDetails?.portfolioUrls || ['https://instagram.com/chef_demo'],
    dayRate: profile?.chefDetails?.dayRate || 250,
    isVerified: true
  });

  const specialismOptions = ['Plant-based', 'Ayurvedic', 'Keto', 'Mediterranean', 'Raw Food', 'Macronutrient Focused', 'Fine Dining', 'Rustic/Home-style'];
  const dietaryOptions = ['Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Vegan', 'Paleo', 'Sugar-Free', 'Low FODMAP'];

  const handleSave = async () => {
    if (!user) return;
    setLoading(true);
    setSuccess(false);
    
    try {
      if (bypassAuth) {
        updateProfile({
          fullName: formData.fullName,
          chefDetails: {
            ...profile?.chefDetails,
            bio: formData.bio,
            specialisms: formData.specialisms,
            dietaryExpertise: formData.dietaryExpertise,
            experience: formData.experience,
            hobbies: formData.hobbies,
            dayRate: formData.dayRate
          }
        });
      } else {
        const { error } = await supabase
          .from('users')
          .update({
            full_name: formData.fullName,
            bio: formData.bio,
            chef_details: {
              specialisms: formData.specialisms,
              dietary_expertise: formData.dietaryExpertise,
              retreat_history: formData.experience,
              hobbies: formData.hobbies,
              pricing: formData.dayRate,
              portfolio_urls: formData.portfolioUrls
            }
          })
          .eq('id', user.id);

        if (error) throw error;

        if (updateProfile) {
          updateProfile({
            fullName: formData.fullName,
            chefDetails: {
              bio: formData.bio,
              specialisms: formData.specialisms,
              dietaryExpertise: formData.dietaryExpertise,
              experience: formData.experience,
              hobbies: formData.hobbies,
              dayRate: formData.dayRate
            }
          });
        }
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving chef profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleItem = (list: string[], item: string, key: 'specialisms' | 'dietaryExpertise') => {
    const newList = list.includes(item) 
      ? list.filter(i => i !== item)
      : [...list, item];
    setFormData({ ...formData, [key]: newList });
  };

  return (
    <div className="min-h-screen bg-brand-light flex">
      <Sidebar />
      <main className="lg:ml-64 flex-grow p-4 md:p-8 pt-24 md:pt-28">
        <div className="max-w-4xl mx-auto space-y-8 md:space-y-12 pb-20">
           <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                 <button onClick={() => navigate(-1)} className="p-2 hover:bg-white rounded-full transition-all">
                    <ArrowLeft size={24} />
                 </button>
                 <div>
                    <h1 className="text-4xl font-serif font-bold text-brand-dark">Chef Profile</h1>
                    <p className="text-slate-500">Edit your professional portfolio and culinary details.</p>
                 </div>
              </div>
              <button 
                onClick={handleSave}
                disabled={loading}
                className="bg-primary text-white px-8 py-3 rounded-2xl font-bold shadow-xl hover:bg-brand-dark transition-all flex items-center space-x-2"
              >
                {loading ? <div className="h-5 w-5 border-2 border-white border-t-transparent animate-spin rounded-full" /> : <Save size={20} />}
                <span>{loading ? 'Saving...' : 'Save Profile'}</span>
              </button>
           </div>

             {success && (
               <div 
                className="p-4 bg-green-50 text-green-700 border border-green-200 rounded-2xl flex items-center space-x-3"
               >
                 <CheckCircle2 size={24} />
                 <span className="font-bold cursor-pointer">Profile updated successfully! All changes are live on the marketplace.</span>
               </div>
             )}

           <div className="grid lg:grid-cols-3 gap-12">
              {/* Left Column - Main Details */}
              <div className="lg:col-span-2 space-y-10">
                 <section className="space-y-6">
                    <h3 className="text-xl font-serif font-bold text-brand-dark flex items-center space-x-2">
                       <ChefHat className="text-primary" size={24} />
                       <span>About You</span>
                    </h3>
                    <div className="space-y-6 glass p-8 rounded-[2rem]">
                       <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Professional Name</label>
                          <input 
                            type="text" 
                            className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all" 
                            value={formData.fullName}
                            onChange={e => setFormData({...formData, fullName: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Bio & Philosophy</label>
                          <textarea 
                            className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none h-40" 
                            value={formData.bio}
                            onChange={e => setFormData({...formData, bio: e.target.value})}
                            placeholder="Tell organisers what makes your food special for retreats..."
                          />
                       </div>
                    </div>
                 </section>

                 <section className="space-y-6">
                    <h3 className="text-xl font-serif font-bold text-brand-dark flex items-center space-x-2">
                       <Briefcase className="text-primary" size={24} />
                       <span>Experience & Hobbies</span>
                    </h3>
                    <div className="space-y-6 glass p-8 rounded-[2rem]">
                       <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Retreat Experience</label>
                          <textarea 
                            className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none h-32" 
                            value={formData.experience}
                            onChange={e => setFormData({...formData, experience: e.target.value})}
                          />
                       </div>
                       <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Hobbies & Interests</label>
                          <div className="relative">
                             <Heart className="absolute left-4 top-4 text-slate-300" size={18} />
                             <input 
                               type="text" 
                               placeholder="e.g. Yoga, Surfing, Foraging..."
                               className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none" 
                               value={formData.hobbies}
                               onChange={e => setFormData({...formData, hobbies: e.target.value})}
                             />
                          </div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Helps match with retreat themes</p>
                       </div>
                    </div>
                 </section>

                 <section className="space-y-6">
                    <div className="flex items-center justify-between">
                       <h3 className="text-xl font-serif font-bold text-brand-dark flex items-center space-x-2">
                          <Dribbble className="text-primary" size={24} />
                          <span>Specialisms</span>
                       </h3>
                    </div>
                    <div className="glass p-8 rounded-[2rem] space-y-8">
                       <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Cuisine Focus</label>
                          <div className="flex flex-wrap gap-2">
                             {specialismOptions.map(opt => (
                               <button
                                 key={opt}
                                 onClick={() => toggleItem(formData.specialisms, opt, 'specialisms')}
                                 className={cn(
                                   "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                                   formData.specialisms.includes(opt) 
                                     ? "bg-primary text-white border-primary shadow-lg" 
                                     : "bg-white text-slate-500 border-slate-200 hover:border-primary"
                                 )}
                               >
                                 {opt}
                               </button>
                             ))}
                          </div>
                       </div>
                       <div className="space-y-4">
                          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Dietary Expertise</label>
                          <div className="flex flex-wrap gap-2">
                             {dietaryOptions.map(opt => (
                               <button
                                 key={opt}
                                 onClick={() => toggleItem(formData.dietaryExpertise, opt, 'dietaryExpertise')}
                                 className={cn(
                                   "px-4 py-2 rounded-xl text-xs font-bold transition-all border",
                                   formData.dietaryExpertise.includes(opt) 
                                     ? "bg-secondary text-brand-dark border-secondary shadow-md" 
                                     : "bg-white text-slate-500 border-slate-200 hover:border-secondary"
                                 )}
                               >
                                 {opt}
                               </button>
                             ))}
                          </div>
                       </div>
                    </div>
                 </section>
              </div>

              {/* Right Column - Visual/Meta */}
              <div className="space-y-8">
                 <div className="glass p-8 rounded-[2.5rem] space-y-6 text-center group">
                    <div className="relative inline-block">
                       <img 
                        src="https://images.unsplash.com/photo-1577219491135-ce39a730fb2c?auto=format&fit=crop&q=80&w=300" 
                        alt="Profile" 
                        className="h-40 w-40 rounded-full object-cover border-4 border-white shadow-xl mx-auto"
                        referrerPolicy="no-referrer"
                       />
                       <button className="absolute bottom-0 right-0 h-10 w-10 bg-primary text-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 bounce transition-all">
                          <Camera size={20} />
                       </button>
                    </div>
                    <div>
                       <h4 className="text-xl font-bold text-brand-dark">{formData.fullName}</h4>
                       <p className="text-slate-400 text-sm italic">"Food is the soul of every journey."</p>
                    </div>
                    <div className="pt-4 border-t border-slate-100 flex justify-center space-x-6">
                       <div className="text-center">
                          <p className="text-2xl font-bold text-primary">15</p>
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Retreats</p>
                       </div>
                       <div className="text-center">
                          <p className="text-2xl font-bold text-gold">4.9</p>
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Rating</p>
                       </div>
                    </div>
                 </div>

                 <div className="glass p-8 rounded-[2.5rem] space-y-6">
                    <h3 className="text-lg font-serif font-bold text-brand-dark flex items-center space-x-2">
                       <Clock className="text-primary" size={20} />
                       <span>Pricing Details</span>
                    </h3>
                    <div className="space-y-4">
                       <div className="p-4 bg-brand-light rounded-2xl flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Base Day Rate</span>
                          <span className="text-xl font-bold text-primary">£{formData.dayRate}</span>
                       </div>
                       <button className="w-full py-3 bg-brand-dark text-white rounded-xl text-xs font-bold hover:bg-primary transition-all">
                          Update Rates
                       </button>
                    </div>
                 </div>

                 <div className="bg-secondary p-8 rounded-[2.5rem] space-y-4 shadow-xl">
                    <h4 className="font-bold text-brand-dark">Pro Tip for Bidding</h4>
                    <p className="text-xs text-brand-dark/70 leading-relaxed font-medium">
                       Organisers are 3x more likely to hire chefs who list their hobbies. They look for community leaders, not just cooks!
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
