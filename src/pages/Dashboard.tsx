import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Wrench,
  CheckCircle2,
  Clock,
  Users,
  MapPin,
  Zap,
  X,
  ChevronDown,
  RotateCcw,
  Megaphone,
  Send,
  ShieldCheck,
  Camera,
  ImagePlus
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { processJobPhotoFiles, UploadedPhoto } from '../lib/imageUpload';
import {
  TradeCategory,
  WorkOrderPriority,
  JobType
} from '../types';

const StatCard = ({ title, value, change, label, icon: Icon }: any) => (
  <div className="bg-brand-card p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
    <div className="absolute top-4 right-4 text-accent/10 transition-colors group-hover:text-accent/20">
      <Icon size={36} />
    </div>
    <p className="text-[10px] uppercase tracking-[0.18em] text-accent/55 mb-3">{title}</p>
    <div className="flex items-baseline space-x-2">
      <h3 className="text-4xl font-serif text-accent tabular-nums">{value}</h3>
    </div>
    <div className="mt-4 flex items-center space-x-2 text-[11px]">
      <span className="bg-brand-sidebar px-2.5 py-0.5 rounded text-secondary tabular-nums">{change}</span>
      <span className="text-accent/50 truncate">{label}</span>
    </div>
  </div>
);

export default function Dashboard(_props?: { isDemo?: boolean }) {
  const { profile } = useAuth();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    workOrders,
    engineers,
    activeMemberId,
    updateMemberPresence,
    assets,
    ppmBlocks,
    addWorkOrder,
    reportJob,
    resetDemoData
  } = useCafmEms();

  const [searchQuery, setSearchQuery] = useState('');
  const [showLogModal, setShowLogModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [teamDeptFilter, setTeamDeptFilter] = useState<'All' | 'Maintenance' | 'Estates' | 'Cleaning' | 'Events' | 'Health & Safety'>('All');

  const [jobForm, setJobForm] = useState({
    siteId: 'meridian-tower',
    title: '',
    description: '',
    zone: '',
    assetTag: 'AIR-04',
    category: 'Heating & Cooling' as TradeCategory,
    type: 'Repair' as JobType,
    priority: 'High' as WorkOrderPriority,
    assigneeId: 'eng-1',
    photos: [] as UploadedPhoto[]
  });

  const [reportForm, setReportForm] = useState({
    reportedBy: 'Claire Bennett (Reception)',
    siteId: 'meridian-tower',
    title: '',
    description: '',
    zone: '',
    assetTag: 'GENERAL-BUILDING',
    category: 'General Repairs' as TradeCategory,
    priority: 'High' as WorkOrderPriority,
    photos: [] as UploadedPhoto[]
  });

  const siteOrders = selectedSiteId === 'all' ? workOrders : workOrders.filter(w => w.siteId === selectedSiteId);
  const openCount = siteOrders.filter(w => w.status !== 'Completed').length;
  const urgentCount = siteOrders.filter(w => w.priority === 'Urgent' && w.status !== 'Completed').length;
  const completedCount = siteOrders.filter(w => w.status === 'Completed').length;
  const activeTeamCount = engineers.filter(e => e.availability === 'On Site').length;

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim()) return;
    const created = addWorkOrder(jobForm);
    setToastMsg(`Job ${created.id} logged and assigned to ${created.assigneeName}.`);
    setShowLogModal(false);
    setJobForm({
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      title: '',
      description: '',
      zone: '',
      assetTag: 'AIR-04',
      category: 'Heating & Cooling',
      type: 'Repair',
      priority: 'High',
      assigneeId: 'eng-1',
      photos: []
    });
    setTimeout(() => setToastMsg(null), 5000);
  };

  const handleReportPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const uploaded = await processJobPhotoFiles(e.target.files);
    if (uploaded.length > 0) {
      setReportForm(prev => ({ ...prev, photos: [...prev.photos, ...uploaded] }));
    }
    e.target.value = '';
  };

  const handleJobPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const uploaded = await processJobPhotoFiles(e.target.files);
    if (uploaded.length > 0) {
      setJobForm(prev => ({ ...prev, photos: [...prev.photos, ...uploaded] }));
    }
    e.target.value = '';
  };

  const handleReportJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportForm.title.trim()) return;
    const created = reportJob(reportForm);
    setToastMsg(`Issue ${created.id} reported and sent to the Head of Maintenance. View it in Maintenance Jobs.`);
    setShowReportModal(false);
    setReportForm({
      reportedBy: created.reportedBy,
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      title: '',
      description: '',
      zone: '',
      assetTag: 'GENERAL-BUILDING',
      category: 'General Repairs',
      priority: 'High',
      photos: []
    });
    setTimeout(() => setToastMsg(null), 6000);
  };

  const reportedJobs = siteOrders.filter(
    w =>
      w.sentToHeadOfMaintenance ||
      w.reportedBy === 'Reception Desk' ||
      w.reportedBy === 'Front Desk' ||
      w.reportedBy.includes('(')
  );

  const currentSiteObj = sites.find(s => s.id === selectedSiteId);

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        {/* Top Bar */}
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-6 flex-grow min-w-0">
            <div className="flex items-center gap-3 whitespace-nowrap">
              <h2 className="text-lg font-serif flex items-center whitespace-nowrap">
                Overview <span className="text-accent/55 ml-1.5 font-sans text-xs">· {profile?.fullName || 'Facilities Lead'}</span>
              </h2>
              {activeMemberId && (() => {
                const me = engineers.find(e => e.id === activeMemberId);
                if (!me) return null;
                return (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-medium text-emerald-300">
                    <span className={cn(
                      "h-2 w-2 rounded-full",
                      me.availability === 'On Site' ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
                    )} />
                    <span>{me.department || 'Maintenance'} · {me.availability}</span>
                  </span>
                );
              })()}
            </div>
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/35" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team member, department, category..."
                className="w-full bg-brand-card border border-white/10 rounded-full py-2 pl-11 pr-4 text-xs text-accent focus:outline-none focus:ring-1 focus:ring-gold/40 placeholder:text-accent/30"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <Link
              to="/ems"
              className="px-4 py-2 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 text-emerald-300 hover:bg-[#22C55E] hover:text-white text-xs transition-all flex items-center gap-2 whitespace-nowrap"
            >
              <Zap size={14} />
              <span>Energy Monitor</span>
            </Link>
            <Link
              to="/health-safety"
              className="px-4 py-2 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300 hover:bg-sky-400 hover:text-[#113023] text-xs transition-all flex items-center gap-2 whitespace-nowrap"
            >
              <ShieldCheck size={14} />
              <span>Health &amp; Safety</span>
            </Link>
            <button
              onClick={() => setShowReportModal(true)}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white hover:text-brand-dark border border-white/15 text-accent text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap shadow-sm"
            >
              <Megaphone size={14} />
              <span>Report a Job</span>
            </button>
            <button
              onClick={() => setShowLogModal(true)}
              className="px-4 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap shadow-lg"
            >
              <Plus size={14} />
              <span>Log New Job</span>
            </button>
          </div>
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

          {/* Hero Workspace Banner + Site Selector */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 shadow-xl">
            <div className="space-y-2 flex-grow">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold">
                EcoLogic Building Hub
              </p>
              <h1 className="text-3xl md:text-4xl font-serif text-accent">
                Building Jobs, Projects &amp; <span className="text-accent/65">Daily Operations</span>
              </h1>
              <p className="text-accent/55 text-xs md:text-sm max-w-2xl">
                Report building issues straight to the Head of Maintenance, track your logged jobs live, coordinate team projects and event schedules, and jump to your separate Energy Monitor anytime.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <button
                  onClick={() => setShowReportModal(true)}
                  className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-md"
                >
                  <Megaphone size={13} />
                  <span>Report a Job</span>
                </button>
                <Link
                  to="/work-orders"
                  className="px-4 py-2 rounded-xl bg-brand-card border border-white/10 hover:border-gold/40 text-accent text-xs transition-all flex items-center gap-1.5"
                >
                  <span>Track My Logged Issues ({reportedJobs.length})</span>
                </Link>
              </div>
            </div>

            <div className="w-full md:w-auto flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end gap-3">
              <div className="w-full md:w-72">
                <label className="text-[10px] uppercase tracking-widest text-accent/45 block mb-1.5">Active Building</label>
                <div className="relative">
                  <select
                    value={selectedSiteId}
                    onChange={(e) => setSelectedSiteId(e.target.value)}
                    className="appearance-none w-full bg-brand-card border border-white/10 focus:border-gold/40 text-accent text-xs py-3 px-4 pr-10 rounded-xl focus:outline-none cursor-pointer"
                  >
                    <option value="all" className="bg-brand-sidebar">All Buildings (3 Sites)</option>
                    {sites.map(site => (
                      <option key={site.id} value={site.id} className="bg-brand-sidebar">
                        {site.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gold" />
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-accent/55">
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-gold" />
                  {currentSiteObj ? currentSiteObj.location : 'London & Kent Portfolio'}
                </span>
                <button
                  onClick={() => { resetDemoData(); setToastMsg('Demo workspace data restored to default baseline.'); }}
                  className="text-accent/45 hover:text-gold flex items-center gap-1 text-[10px] uppercase tracking-wider"
                  title="Reset demo data"
                >
                  <RotateCcw size={11} />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>

          {/* 4-Column KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Open Jobs"
              value={openCount.toString()}
              change={`${urgentCount} Urgent`}
              label="active job queue"
              icon={Wrench}
            />
            <StatCard
              title="On-Time Completion"
              value="99.4%"
              change="+1.2% this month"
              label="within target times"
              icon={Clock}
            />
            <StatCard
              title="Completed Jobs (30d)"
              value={(completedCount + 34).toString()}
              change={`${ppmBlocks.length} checks this wk`}
              label="repairs & routine checks"
              icon={CheckCircle2}
            />
            <StatCard
              title="Team On Duty"
              value={activeTeamCount.toString()}
              change={`${activeTeamCount} On Site · ${engineers.filter(e => e.availability === 'Away').length} Away`}
              label="Maintenance · Estates · Cleaning · Events"
              icon={Users}
            />
          </div>

          {/* Who Is Active On Site Today — Live Team Attendance */}
          <div id="team-on-site-today" className="bg-brand-card border border-white/10 rounded-[2rem] p-6 md:p-7 space-y-5 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Daily Presence
                  </span>
                  <span className="text-[11px] text-accent/55 tabular-nums">
                    {engineers.filter(e => e.availability === 'On Site').length} On Site · {engineers.filter(e => e.availability === 'Away').length} Away
                  </span>
                </div>
                <h3 className="text-xl font-serif text-accent">
                  Who&apos;s Active On Site Today
                </h3>
                <p className="text-xs text-accent/55">
                  Team members show On Site when logged in, and Away when not logged in.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Maintenance', 'Estates', 'Cleaning', 'Events', 'Health & Safety'] as const).map((dept) => {
                  const deptActiveCount =
                    dept === 'All'
                      ? engineers.filter(e => e.availability === 'On Site').length
                      : engineers.filter(e => (e.department || 'Maintenance') === dept && e.availability === 'On Site').length;
                  return (
                    <button
                      key={dept}
                      type="button"
                      onClick={() => setTeamDeptFilter(dept)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap",
                        teamDeptFilter === dept
                          ? "bg-gold text-brand-dark font-medium"
                          : "bg-brand-sidebar/60 text-accent/70 hover:text-accent border border-white/5"
                      )}
                    >
                      {dept} ({deptActiveCount})
                    </button>
                  );
                })}
              </div>
            </div>

            {activeMemberId && (() => {
              const me = engineers.find(e => e.id === activeMemberId);
              if (!me) return null;
              const mySite = sites.find(s => s.id === me.siteId)?.name || 'Meridian Tower (HQ)';
              return (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    <div className="text-xs">
                      <p className="text-emerald-200 font-medium">
                        Signed in as {me.name} · Active: {me.department || 'Maintenance'} ({me.availability})
                      </p>
                      <p className="text-[11px] text-emerald-200/70">
                        Checked in at {mySite}{me.checkedInAt ? ` · Signed in ${me.checkedInAt}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={me.siteId || 'meridian-tower'}
                      onChange={(e) => updateMemberPresence(me.id, me.availability, e.target.value)}
                      aria-label="My active building"
                      className="bg-brand-sidebar border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] text-accent focus:outline-none"
                    >
                      {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                    <select
                      value={me.availability}
                      onChange={(e) => updateMemberPresence(me.id, e.target.value as any)}
                      aria-label="My active status"
                      className="bg-brand-sidebar border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] text-accent focus:outline-none"
                    >
                      <option value="On Site">On Site</option>
                      <option value="Away">Away</option>
                    </select>
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {engineers
                .filter(eng => selectedSiteId === 'all' || !eng.siteId || eng.siteId === selectedSiteId || eng.availability === 'Away')
                .filter(eng => teamDeptFilter === 'All' || (eng.department || 'Maintenance') === teamDeptFilter)
                .filter(eng => {
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    eng.name.toLowerCase().includes(q) ||
                    (eng.department || 'Maintenance').toLowerCase().includes(q) ||
                    eng.trade.toLowerCase().includes(q)
                  );
                })
                .map((eng) => {
                  const dept = eng.department || 'Maintenance';
                  const engSite = sites.find(s => s.id === eng.siteId)?.name || 'Unassigned Site';
                  const isMe = activeMemberId === eng.id;
                  const isOnSite = eng.availability === 'On Site';

                  return (
                    <div
                      key={eng.id}
                      className={cn(
                        "p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3",
                        isMe
                          ? "bg-emerald-500/10 border-emerald-400/40"
                          : isOnSite
                          ? "bg-brand-sidebar/60 border-emerald-500/20"
                          : "bg-brand-sidebar/35 border-white/5"
                      )}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={cn(
                                  "h-2 w-2 rounded-full shrink-0",
                                  isOnSite ? "bg-emerald-400 animate-pulse" : "bg-slate-500"
                                )}
                              />
                              <p className="text-sm text-accent font-medium truncate">{eng.name}</p>
                            </div>
                            <p className="text-[11px] text-accent/55 truncate pl-3.5">{eng.trade}</p>
                          </div>

                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-md text-[10px] font-medium shrink-0",
                              dept === 'Maintenance'
                                ? "bg-gold/15 text-gold"
                                : dept === 'Estates'
                                ? "bg-teal-500/15 text-teal-300"
                                : dept === 'Cleaning'
                                ? "bg-sky-500/15 text-sky-300"
                                : dept === 'Events'
                                ? "bg-purple-500/15 text-purple-300"
                                : "bg-emerald-500/15 text-emerald-300"
                            )}
                          >
                            {dept}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full border text-[10px]",
                              isOnSite
                                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                                : "bg-white/5 border-white/10 text-accent/55"
                            )}
                          >
                            {isOnSite ? 'On Site' : 'Away'}
                          </span>
                          {eng.checkedInAt && isOnSite && (
                            <span className="text-[10px] font-mono text-accent/50">
                              In {eng.checkedInAt}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-accent/60 truncate">
                          <MapPin size={10} className="inline mr-1 text-gold" />
                          {isOnSite ? engSite : 'Not logged in'}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                        {isMe ? (
                          <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-medium">
                            Signed in (You)
                          </span>
                        ) : (
                          <span className="text-[10px] text-accent/45">
                            {isOnSite ? 'Live on portal' : 'Away'}
                          </span>
                        )}
                        <Link
                          to={`/my-tasks?member=${eng.id}`}
                          className="text-[10px] text-accent/65 hover:text-emerald-300 transition-colors"
                        >
                          Assigned List →
                        </Link>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </main>
      </div>

      {/* Log & Assign Job Modal */}
      {showLogModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowLogModal(false)}
              className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
            >
              <X size={16} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-gold">New Maintenance Request</p>
              <h3 className="text-2xl font-serif text-accent mt-1">Log &amp; Assign New Job</h3>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={jobForm.siteId}
                    onChange={(e) => setJobForm({ ...jobForm, siteId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Equipment Tag</label>
                  <select
                    value={jobForm.assetTag}
                    onChange={(e) => setJobForm({ ...jobForm, assetTag: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono focus:outline-none focus:border-gold/40"
                  >
                    {assets.map(a => <option key={a.id} value={a.tag}>{a.tag} — {a.name}</option>)}
                    <option value="GENERAL-BUILDING">GENERAL-BUILDING</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Job Summary</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reception heater blowing cold air"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Category</label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value as TradeCategory })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="Heating & Cooling">Heating &amp; Cooling</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Fire Safety">Fire Safety</option>
                    <option value="Building Controls">Building Controls</option>
                    <option value="General Repairs">General Repairs</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Job Type</label>
                  <select
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value as JobType })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="Repair">Repair</option>
                    <option value="Planned Check">Planned Check</option>
                    <option value="Safety Check">Safety Check</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Priority</label>
                  <select
                    value={jobForm.priority}
                    onChange={(e) => setJobForm({ ...jobForm, priority: e.target.value as WorkOrderPriority })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="Urgent">Urgent (4h)</option>
                    <option value="High">High (8h)</option>
                    <option value="Medium">Medium (48h)</option>
                    <option value="Low">Low (5d)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Room / Floor</label>
                  <input
                    type="text"
                    placeholder="e.g. Level 12 · East Wing"
                    value={jobForm.zone}
                    onChange={(e) => setJobForm({ ...jobForm, zone: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Assign Team Member</label>
                  <select
                    value={jobForm.assigneeId}
                    onChange={(e) => setJobForm({ ...jobForm, assigneeId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="">Leave Unassigned</option>
                    {engineers.map(eng => (
                      <option key={eng.id} value={eng.id}>
                        {eng.name} ({eng.trade} · {eng.availability})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Notes</label>
                <textarea
                  rows={3}
                  placeholder="Describe the issue, access instructions, or anything helpful..."
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-accent/55 block">Attach Pictures (Optional)</label>
                <label className="flex items-center justify-center gap-2.5 w-full py-3 px-4 rounded-xl border border-dashed border-white/15 hover:border-gold/50 bg-brand-card/70 hover:bg-brand-card text-xs text-accent/80 cursor-pointer transition-all">
                  <ImagePlus size={16} className="text-gold shrink-0" />
                  <span>Upload or take a photo of the issue</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleJobPhotoUpload}
                    className="hidden"
                  />
                </label>
                {jobForm.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {jobForm.photos.map((photo) => (
                      <div key={photo.id} className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/15 group">
                        <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setJobForm(prev => ({ ...prev, photos: prev.photos.filter(p => p.id !== photo.id) }))}
                          aria-label={`Remove ${photo.name}`}
                          className="absolute top-1 right-1 p-0.5 rounded-full bg-brand-dark/85 text-white hover:bg-rose-500 transition-colors"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 text-accent/70 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider shadow-lg"
                >
                  Save &amp; Assign Job
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report a Job Modal (Sent to Head of Maintenance) */}
      {showReportModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowReportModal(false)}
              className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
            >
              <X size={16} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-widest text-emerald-300">
                Report a Building Issue
              </p>
              <h3 className="text-2xl font-serif text-accent mt-1">
                Send a Job Report to Head of Maintenance
              </h3>
              <p className="text-xs text-accent/60 mt-1.5">
                Once submitted, your report goes straight to the Head of Maintenance to assign to a team member. You can check the live status of your logged issue anytime on the dashboard.
              </p>
            </div>

            <form onSubmit={handleReportJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Your Name / Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Claire Bennett (Reception)"
                    value={reportForm.reportedBy}
                    onChange={(e) => setReportForm({ ...reportForm, reportedBy: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={reportForm.siteId}
                    onChange={(e) => setReportForm({ ...reportForm, siteId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">What needs fixing?</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Leaking tap in 2nd floor kitchen"
                  value={reportForm.title}
                  onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Room / Area</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Level 02 · Kitchen"
                    value={reportForm.zone}
                    onChange={(e) => setReportForm({ ...reportForm, zone: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Category</label>
                  <select
                    value={reportForm.category}
                    onChange={(e) => setReportForm({ ...reportForm, category: e.target.value as TradeCategory })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="General Repairs">General Repairs</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Heating & Cooling">Heating &amp; Cooling</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Fire Safety">Fire Safety</option>
                    <option value="Building Controls">Building Controls</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Urgency</label>
                  <select
                    value={reportForm.priority}
                    onChange={(e) => setReportForm({ ...reportForm, priority: e.target.value as WorkOrderPriority })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent focus:outline-none"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Issue Details</label>
                <textarea
                  rows={3}
                  placeholder="Add helpful details so the Head of Maintenance knows who to send and what tools they need..."
                  value={reportForm.description}
                  onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-accent/55 block">Add a Picture (Optional)</label>
                <label className="flex items-center justify-center gap-2.5 w-full py-3.5 px-4 rounded-xl border border-dashed border-white/15 hover:border-emerald-400/50 bg-brand-card/70 hover:bg-brand-card text-xs text-accent/80 cursor-pointer transition-all">
                  <Camera size={16} className="text-emerald-300 shrink-0" />
                  <span>Click to add photo(s) from your device or camera</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleReportPhotoUpload}
                    className="hidden"
                  />
                </label>
                {reportForm.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {reportForm.photos.map((photo) => (
                      <div key={photo.id} className="relative w-20 h-20 rounded-xl overflow-hidden border border-white/15 bg-brand-card">
                        <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setReportForm(prev => ({ ...prev, photos: prev.photos.filter(p => p.id !== photo.id) }))}
                          aria-label={`Remove ${photo.name}`}
                          className="absolute top-1 right-1 p-1 rounded-full bg-brand-dark/85 text-white hover:bg-rose-500 transition-colors"
                        >
                          <X size={11} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5 text-xs text-emerald-200">
                <Send size={14} className="text-emerald-300 shrink-0" />
                <span>Sent automatically to the Head of Maintenance inbox and tracked under your name.</span>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/5 text-accent/70 hover:text-white text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5"
                >
                  <Send size={13} />
                  <span>Submit Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
