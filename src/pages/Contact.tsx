import { useState } from 'react';
import { Mail, MapPin, Send, Building2 } from 'lucide-react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="pt-32 pb-24 bg-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div className="space-y-12">
            <div className="space-y-4">
              <h1 className="text-5xl font-serif text-[#113023]">Questions? Reach our team by email.</h1>
              <p className="text-xl text-slate-600 max-w-lg">
                Whether you want a walkthrough of Maintenance, Projects, Event Scheduling, or the Energy Monitor, email us anytime at hello@ecologic.io or send a note here.
              </p>
            </div>

            <div className="space-y-8">
              <a href="mailto:hello@ecologic.io" className="flex items-center space-x-6 group">
                <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-slate-200/70 group-hover:bg-[#1B4432] group-hover:text-white transition-colors">
                  <Mail />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">Email Support &amp; Queries</p>
                  <p className="text-xl text-[#113023] group-hover:text-[#1B4432]">hello@ecologic.io</p>
                </div>
              </a>

              <div className="flex items-center space-x-6">
                <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-slate-200/70">
                  <Building2 />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">Guided Onboarding</p>
                  <p className="text-xl text-[#113023]">Buildings, Projects &amp; Utility Setup</p>
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-slate-200/70">
                  <MapPin />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-slate-400">Office</p>
                  <p className="text-xl text-[#113023]">Bishopsgate, London EC2N</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass p-10 lg:p-16 rounded-[3rem] shadow-2xl border border-slate-200/70">
            {submitted ? (
              <div className="text-center space-y-6 py-10">
                <div className="h-20 w-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                  <Send size={32} />
                </div>
                <h3 className="text-3xl font-serif text-[#113023]">Message Received</h3>
                <p className="text-slate-600">Thank you for contacting EcoLogic. Our team will reply by email from hello@ecologic.io within 1 business day.</p>
                <button onClick={() => setSubmitted(false)} className="text-primary hover:underline underline-offset-4">Send another message</button>
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-8">
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs uppercase text-slate-500">Full Name</label>
                      <input required type="text" placeholder="Alex Mercer" className="w-full px-6 py-4 bg-white/80 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs uppercase text-slate-500">Work Email</label>
                      <input required type="email" placeholder="alex@company.co.uk" className="w-full px-6 py-4 bg-white/80 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase text-slate-500">How Can We Help?</label>
                    <select className="w-full px-6 py-4 bg-white/80 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none">
                      <option>Facilities Maintenance &amp; Projects Demo</option>
                      <option>Events Schedule &amp; Staff Notifications</option>
                      <option>Energy Monitor, Meters &amp; Utility Bills</option>
                      <option>Annual Plan (£495/mo billed annually)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs uppercase text-slate-500">Message</label>
                    <textarea required placeholder="Tell us about your buildings, team size, or any questions..." className="w-full px-6 py-4 bg-white/80 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-primary outline-none h-32" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-primary text-white py-5 rounded-2xl text-lg shadow-xl hover:bg-[#113023] transition-all flex items-center justify-center space-x-3">
                  <span>Send Email Inquiry</span>
                  <Send size={20} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
