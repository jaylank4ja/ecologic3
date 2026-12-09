import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  Wrench,
  Zap,
  ExternalLink,
  ChevronRight,
  Mail,
  Gauge,
  CalendarClock
} from 'lucide-react';

const faqCategories = [
  {
    title: 'Maintenance & Projects',
    icon: <Wrench size={18} />,
    questions: [
      'How do I log and assign a maintenance job?',
      'Setting up Projects for Maintenance, Cleaning, or External Contractors.',
      'Viewing equipment health and warranty dates.'
    ]
  },
  {
    title: 'Events Schedule & Assigned List',
    icon: <CalendarClock size={18} />,
    questions: [
      'Adding upcoming calendar events like concerts or conferences.',
      'Assigning staff to furniture setup & event duties with instant alerts.',
      'Using the Unified Assigned List to view all your tasks in one place.'
    ]
  },
  {
    title: 'Energy Monitor & Utility Bills',
    icon: <Gauge size={18} />,
    questions: [
      'Checking room comfort and raising a repair ticket in one click.',
      'Adding meters and recording manual monthly readings.',
      'How supplier utility bills are checked against meter totals.'
    ]
  }
];

export default function Help() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCategories = faqCategories.map(cat => ({
    ...cat,
    questions: cat.questions.filter(q =>
      !searchQuery.trim() || q.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(cat => cat.questions.length > 0);

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      <main className="lg:ml-72 flex-grow p-4 md:p-8 pt-24 lg:pt-12">
        <div className="max-w-4xl mx-auto space-y-12">
          <header className="text-center space-y-4">
            <h1 className="text-4xl md:text-5xl font-serif text-accent">
              EcoLogic <span className="text-accent/60">Help &amp; Guides</span>
            </h1>
            <p className="text-accent/55 text-sm max-w-lg mx-auto">
              Simple guides for maintenance jobs, projects, event schedules, and the Energy Monitor. For any queries, email us at hello@ecologic.io.
            </p>

            <div className="relative max-w-xl mx-auto mt-8">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/35" size={20} />
              <input
                type="text"
                placeholder="Search jobs, projects, events, or utility bill guides..."
                className="w-full bg-brand-card border border-white/10 rounded-full py-4 pl-14 pr-6 text-sm text-accent focus:outline-none focus:ring-1 focus:ring-gold/30 transition-all shadow-2xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </header>

          <div className="grid md:grid-cols-3 gap-6">
            <Link to="/projects" className="bg-brand-card p-8 rounded-[2rem] border border-white/5 shadow-xl space-y-4 group hover:border-gold/30 transition-all">
              <div className="h-12 w-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary">
                <Wrench size={22} />
              </div>
              <h3 className="text-lg font-serif text-accent">Projects &amp; Tasks</h3>
              <p className="text-xs text-accent/50 leading-relaxed">Manage Maintenance, Cleaning, and Contractor teams cleanly.</p>
              <div className="pt-2 flex items-center text-[10px] uppercase tracking-widest text-secondary group-hover:translate-x-1 transition-transform">
                <span>Open Projects</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            <Link to="/schedule" className="bg-brand-card p-8 rounded-[2rem] border border-white/5 shadow-xl space-y-4 group hover:border-gold/30 transition-all">
              <div className="h-12 w-12 bg-gold/10 rounded-2xl flex items-center justify-center text-gold">
                <CalendarClock size={22} />
              </div>
              <h3 className="text-lg font-serif text-accent">Events Schedule</h3>
              <p className="text-xs text-accent/50 leading-relaxed">Add concerts and key dates, assign crew, and send notifications.</p>
              <div className="pt-2 flex items-center text-[10px] uppercase tracking-widest text-gold group-hover:translate-x-1 transition-transform">
                <span>Open Schedule</span>
                <ChevronRight size={14} />
              </div>
            </Link>

            <Link to="/ems" className="bg-secondary p-8 rounded-[2rem] text-brand-dark space-y-4 shadow-xl group hover:bg-white transition-all">
              <div className="h-12 w-12 bg-brand-dark/10 rounded-2xl flex items-center justify-center">
                <Zap size={22} />
              </div>
              <h3 className="text-lg font-serif">Energy Monitor</h3>
              <p className="text-xs opacity-75 leading-relaxed">Inspect room comfort, meters, and utility bill checks.</p>
              <div className="pt-2 flex items-center text-[10px] uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                <span>Open Energy Monitor</span>
                <ChevronRight size={14} />
              </div>
            </Link>
          </div>

          <div className="space-y-8">
            <h2 className="text-2xl font-serif text-accent px-2">
              Quick Guides
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {filteredCategories.map((cat, idx) => (
                <div key={idx} className="space-y-6">
                  <div className="flex items-center space-x-3 text-gold/80">
                    {cat.icon}
                    <span className="text-[10px] uppercase tracking-widest">{cat.title}</span>
                  </div>
                  <div className="space-y-4">
                    {cat.questions.map((q, qIdx) => (
                      <div key={qIdx} className="group">
                        <p className="text-xs text-accent/70 leading-relaxed pb-4 border-b border-white/5 flex justify-between items-center gap-2">
                          <span>{q}</span>
                          <ExternalLink size={12} className="opacity-40 text-gold shrink-0" />
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-brand-card p-10 rounded-[2.5rem] border border-white/5 shadow-2xl flex flex-col items-center text-center space-y-5">
            <div className="h-14 w-14 bg-brand-sidebar rounded-full flex items-center justify-center text-gold">
              <Mail size={26} />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-serif text-accent">Have a question? Email us anytime.</h3>
              <p className="text-xs text-accent/60">Send any queries directly to hello@ecologic.io and our team will reply promptly.</p>
            </div>
            <a
              href="mailto:hello@ecologic.io"
              className="bg-gold text-brand-dark px-10 py-3.5 rounded-xl text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-xl inline-flex items-center gap-2"
            >
              <Mail size={14} />
              <span>Email hello@ecologic.io</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
