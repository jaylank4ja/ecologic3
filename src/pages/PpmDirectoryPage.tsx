import React, { useState } from 'react';
import {
  CalendarClock,
  Users,
  CheckCircle2,
  ShieldCheck,
  Phone,
  Wrench,
  X
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import LiveCalendar from '../components/LiveCalendar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { EngineerContractor, WorkOrderPriority, JobType } from '../types';

export default function PpmDirectoryPage() {
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    engineers,
    activeMemberId,
    updateMemberPresence,
    ppmBlocks,
    updatePpmBlocks,
    assets,
    addWorkOrder
  } = useCafmEms();

  const [dispatchEngineer, setDispatchEngineer] = useState<EngineerContractor | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobSiteId, setJobSiteId] = useState('meridian-tower');
  const [jobAssetTag, setJobAssetTag] = useState('AIR-04');
  const [jobPriority, setJobPriority] = useState<WorkOrderPriority>('High');
  const [jobType, setJobType] = useState<JobType>('Planned Check');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleDispatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchEngineer || !jobTitle.trim()) return;
    const created = addWorkOrder({
      siteId: jobSiteId,
      title: jobTitle.trim(),
      description: `Assigned from Team & Contractors Directory to ${dispatchEngineer.name} (${dispatchEngineer.company}).`,
      zone: 'Main Building',
      assetTag: jobAssetTag,
      category: dispatchEngineer.trade,
      type: jobType,
      priority: jobPriority,
      assigneeId: dispatchEngineer.id,
      reportedBy: 'Team Coordinator',
      estimatedCost: dispatchEngineer.dayRate
    });
    notify(`Assigned ${created.id} to ${dispatchEngineer.name} (${dispatchEngineer.trade}).`);
    setDispatchEngineer(null);
    setJobTitle('');
  };

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-3">
            <CalendarClock size={18} className="text-gold" />
            <h2 className="text-lg font-serif">
              Routine Checks &amp; Team Directory
            </h2>
          </div>

          <select
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            aria-label="Filter building"
            className="bg-brand-card border border-white/10 text-accent text-xs py-2 px-4 rounded-xl focus:outline-none cursor-pointer"
          >
            <option value="all" className="bg-brand-sidebar">All Buildings</option>
            {sites.map(s => (
              <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
            ))}
          </select>
        </header>

        <main className="p-4 md:p-8 space-y-8">
          {toastMsg && (
            <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg(null)} className="text-xs text-emerald-300 hover:text-white">Dismiss</button>
            </div>
          )}

          {/* Weekly Routine Checks Calendar */}
          <LiveCalendar
            blocks={ppmBlocks}
            onUpdateBlocks={updatePpmBlocks}
            selectedSiteId={selectedSiteId}
          />

          {/* Team & Approved Contractors Roster */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold flex items-center gap-1.5">
                  <Users size={12} /> Active Roster
                </p>
                <h2 className="text-2xl font-serif text-accent mt-1">
                  Staff &amp; External Contractors
                </h2>
              </div>
              <p className="text-xs text-accent/55">Assign any team member or contractor directly to a building job.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {engineers.map((eng) => {
                const dept = eng.department || 'Maintenance';
                const siteName = sites.find(s => s.id === eng.siteId)?.name || 'Main Portfolio';
                const isActive = eng.availability === 'On Site';

                return (
                <div key={eng.id} className="bg-brand-card border border-white/5 rounded-[1.75rem] p-6 flex flex-col justify-between gap-5 shadow-lg">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-brand-sidebar border border-gold/30 flex items-center justify-center font-serif text-gold text-sm shrink-0 relative">
                          {eng.name.split(' ').map(n => n[0]).join('')}
                          {isActive && (
                            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 border-2 border-brand-card" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-base text-accent">{eng.name}</h3>
                            {activeMemberId === eng.id && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] uppercase tracking-wider">You</span>
                            )}
                          </div>
                          <p className="text-[11px] text-accent/55">
                            <strong className="text-gold font-normal">{dept}</strong> · {eng.trade} · {eng.company}
                          </p>
                          <p className="text-[10px] text-accent/45 mt-0.5">
                            {isActive
                              ? `On Site at ${siteName}${eng.checkedInAt ? ` · Signed in ${eng.checkedInAt}` : ''}`
                              : 'Away · Not logged in'}
                          </p>
                        </div>
                      </div>
                      <select
                        value={eng.availability}
                        onChange={(e) => {
                          updateMemberPresence(eng.id, e.target.value as any);
                          notify(`${eng.name} (${dept}) status updated to ${e.target.value}.`);
                        }}
                        aria-label={`Availability for ${eng.name}`}
                        className={cn(
                          "px-2.5 py-1 rounded-lg text-[10px] shrink-0 border border-white/10 focus:outline-none cursor-pointer",
                          eng.availability === 'On Site' ? "bg-emerald-500/15 text-emerald-300" : "bg-brand-sidebar text-accent/60"
                        )}
                      >
                        <option value="On Site" className="bg-brand-sidebar text-accent">On Site</option>
                        <option value="Away" className="bg-brand-sidebar text-accent">Away</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {eng.certifications.map(cert => (
                        <span key={cert} className="px-2 py-0.5 rounded bg-brand-sidebar/70 border border-white/5 text-[10px] text-accent/75 flex items-center gap-1">
                          <ShieldCheck size={10} className="text-secondary" />
                          {cert}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                      <div className="bg-brand-sidebar/45 p-2.5 rounded-xl">
                        <p className="text-[9px] uppercase text-accent/40">On-Time Rate</p>
                        <p className="font-mono text-emerald-300 text-xs mt-0.5">{eng.slaScore}%</p>
                      </div>
                      <div className="bg-brand-sidebar/45 p-2.5 rounded-xl">
                        <p className="text-[9px] uppercase text-accent/40">Active Jobs</p>
                        <p className="font-mono text-accent text-xs mt-0.5">{eng.activeJobs}</p>
                      </div>
                      <div className="bg-brand-sidebar/45 p-2.5 rounded-xl">
                        <p className="text-[9px] uppercase text-accent/40">Day Rate</p>
                        <p className="font-mono text-gold text-xs mt-0.5">£{eng.dayRate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono text-accent/55 flex items-center gap-1">
                      <Phone size={11} className="text-gold" />
                      {eng.phone}
                    </span>
                    <button
                      onClick={() => {
                        setDispatchEngineer(eng);
                        setJobTitle(`${eng.trade} Planned Check`);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all"
                    >
                      <Wrench size={11} />
                      <span>Assign Job</span>
                    </button>
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        </main>
      </div>

      {/* Assign Job Modal */}
      {dispatchEngineer && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button onClick={() => setDispatchEngineer(null)} className="absolute top-4 right-4 p-1.5 bg-white/5 rounded-full text-accent/60 hover:text-white">
              <X size={16} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gold">Direct Assignment</p>
              <h3 className="text-xl font-serif text-accent mt-1">
                Assign Job to {dispatchEngineer.name}
              </h3>
              <p className="text-xs text-accent/55">{dispatchEngineer.trade} · {dispatchEngineer.company}</p>
            </div>

            <form onSubmit={handleDispatchSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Job Summary</label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={jobSiteId}
                    onChange={(e) => setJobSiteId(e.target.value)}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Equipment Tag</label>
                  <select
                    value={jobAssetTag}
                    onChange={(e) => setJobAssetTag(e.target.value)}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent font-mono"
                  >
                    {assets.map(a => <option key={a.id} value={a.tag}>{a.tag}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Job Type</label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as JobType)}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    <option value="Planned Check">Planned Check</option>
                    <option value="Repair">Repair</option>
                    <option value="Safety Check">Safety Check</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Priority</label>
                  <select
                    value={jobPriority}
                    onChange={(e) => setJobPriority(e.target.value as WorkOrderPriority)}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setDispatchEngineer(null)} className="px-4 py-2 text-xs text-accent/60">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-gold text-brand-dark rounded-xl text-xs uppercase tracking-wider">Confirm Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
