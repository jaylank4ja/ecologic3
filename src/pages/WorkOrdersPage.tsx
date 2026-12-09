import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Wrench,
  CheckCircle2,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
  AlertTriangle,
  Clock,
  Camera,
  ImagePlus
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { processJobPhotoFiles, UploadedPhoto } from '../lib/imageUpload';
import {
  TradeCategory,
  WorkOrderPriority,
  WorkOrderStatus,
  JobType
} from '../types';

export default function WorkOrdersPage() {
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    workOrders,
    engineers,
    assets,
    addWorkOrder,
    updateWorkOrderStatus,
    assignWorkOrder,
    deleteWorkOrder
  } = useCafmEms();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WorkOrderStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | WorkOrderPriority>('All');
  const [tradeFilter, setTradeFilter] = useState<'All' | TradeCategory>('All');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showLogModal, setShowLogModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<UploadedPhoto | null>(null);

  const [jobForm, setJobForm] = useState({
    siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
    title: '',
    description: '',
    zone: '',
    assetTag: 'AIR-04',
    category: 'Heating & Cooling' as TradeCategory,
    type: 'Repair' as JobType,
    priority: 'High' as WorkOrderPriority,
    assigneeId: 'eng-1',
    estimatedCost: 450,
    photos: [] as UploadedPhoto[]
  });

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const filtered = workOrders.filter((wo) => {
    if (selectedSiteId !== 'all' && wo.siteId !== selectedSiteId) return false;
    if (statusFilter !== 'All' && wo.status !== statusFilter) return false;
    if (priorityFilter !== 'All' && wo.priority !== priorityFilter) return false;
    if (tradeFilter !== 'All' && wo.category !== tradeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        wo.id.toLowerCase().includes(q) ||
        wo.title.toLowerCase().includes(q) ||
        wo.assetTag.toLowerCase().includes(q) ||
        wo.assigneeName.toLowerCase().includes(q) ||
        wo.zone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim()) return;
    const created = addWorkOrder(jobForm);
    notify(`Logged job ${created.id} (${created.priority}) · Assigned to ${created.assigneeName}.`);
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
      estimatedCost: 450,
      photos: []
    });
  };

  const handleJobPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const uploaded = await processJobPhotoFiles(e.target.files);
    if (uploaded.length > 0) {
      setJobForm(prev => ({ ...prev, photos: [...prev.photos, ...uploaded] }));
    }
    e.target.value = '';
  };

  const openJobs = workOrders.filter(w => w.status !== 'Completed').length;
  const urgentJobs = workOrders.filter(w => w.priority === 'Urgent' && w.status !== 'Completed').length;
  const totalEstCost = filtered.reduce((acc, w) => acc + w.estimatedCost, 0);

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-5 flex-grow min-w-0">
            <h2 className="text-lg font-serif flex items-center whitespace-nowrap">
              Maintenance Jobs
            </h2>
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/35" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search job ID, category, room, person..."
                className="w-full bg-brand-card border border-white/10 rounded-full py-2 pl-11 pr-4 text-xs text-accent focus:outline-none focus:ring-1 focus:ring-gold/40 placeholder:text-accent/30"
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              aria-label="Filter building"
              className="bg-brand-card border border-white/10 text-accent text-xs py-2 px-3.5 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-brand-sidebar">All Buildings</option>
              {sites.map(s => (
                <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
              ))}
            </select>

            <button
              onClick={() => setShowLogModal(true)}
              className="px-4 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap shadow-lg"
            >
              <Plus size={14} />
              <span>Log New Job</span>
            </button>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-6">
          {toastMsg && (
            <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg(null)} className="text-xs text-emerald-300 hover:text-white">Dismiss</button>
            </div>
          )}

          {/* Header Summary Strip */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Maintenance Job Board</p>
              <h1 className="text-3xl font-serif text-accent">
                Job Logging &amp; <span className="text-accent/65">Team Assignment</span>
              </h1>
              <p className="text-xs text-accent/55">
                Log repairs, planned checks, and safety checks with clear due times, team assignments, and cost estimates.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Open Queue</p>
                <p className="text-xl font-serif text-accent">{openJobs} Open</p>
              </div>
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Urgent</p>
                <p className="text-xl font-serif text-rose-400">{urgentJobs} Jobs</p>
              </div>
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Est. Budget</p>
                <p className="text-xl font-serif text-gold">£{totalEstCost.toLocaleString()}</p>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-brand-card border border-white/5 rounded-2xl p-4 flex flex-col xl:flex-row justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'Open', 'Assigned', 'In Progress', 'Completed'] as const).map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs transition-all",
                    statusFilter === s
                      ? "bg-gold text-brand-dark"
                      : "bg-brand-sidebar/60 text-accent/70 hover:text-accent border border-white/5"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                aria-label="Filter by priority"
                className="bg-brand-sidebar border border-white/10 rounded-xl px-3 py-1.5 text-xs text-accent focus:outline-none"
              >
                <option value="All">All Priorities</option>
                <option value="Urgent">Urgent</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={tradeFilter}
                onChange={(e) => setTradeFilter(e.target.value as any)}
                aria-label="Filter by category"
                className="bg-brand-sidebar border border-white/10 rounded-xl px-3 py-1.5 text-xs text-accent focus:outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Heating & Cooling">Heating &amp; Cooling</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Fire Safety">Fire Safety</option>
                <option value="Building Controls">Building Controls</option>
                <option value="General Repairs">General Repairs</option>
              </select>

              <button
                onClick={() => setShowLogModal(true)}
                className="lg:hidden px-3.5 py-1.5 rounded-xl bg-gold text-brand-dark text-xs uppercase tracking-wider flex items-center gap-1"
              >
                <Plus size={13} />
                <span>Log Job</span>
              </button>
            </div>
          </div>

          {/* Jobs Table with Expandable Detail Drawer */}
          <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 shadow-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                  <th className="py-3 pr-4">Job ID</th>
                  <th className="py-3 px-4">Job &amp; Location</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority &amp; Due</th>
                  <th className="py-3 px-4">Assign To</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-accent/50">
                      No jobs match these filters.{' '}
                      <button
                        onClick={() => {
                          setStatusFilter('All');
                          setPriorityFilter('All');
                          setTradeFilter('All');
                          setSearchQuery('');
                        }}
                        className="text-gold underline ml-1"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filtered.map((wo) => {
                    const isExpanded = expandedId === wo.id;
                    return (
                      <React.Fragment key={wo.id}>
                        <tr className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-4 font-mono text-gold whitespace-nowrap tabular-nums">
                            {wo.id}
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="flex items-center gap-2">
                              <div className="min-w-0 flex-grow">
                                <p className="text-accent truncate">{wo.title}</p>
                                <p className="text-[11px] text-accent/50 truncate mt-0.5">
                                  {sites.find(s => s.id === wo.siteId)?.name} · {wo.zone}
                                </p>
                              </div>
                              {wo.photos && wo.photos.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewPhoto(wo.photos![0])}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 text-[10px] text-accent/80 hover:text-gold shrink-0"
                                  title="View attached photo"
                                >
                                  <Camera size={11} />
                                  <span>{wo.photos.length}</span>
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-brand-sidebar/80 border border-white/10 text-[11px] text-accent">
                              {wo.category}
                            </span>
                            <p className="text-[10px] text-accent/45 mt-1">{wo.type}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap tabular-nums">
                            <span className={cn(
                              "text-[11px] inline-flex items-center gap-1",
                              wo.priority === 'Urgent' ? "text-rose-400" :
                              wo.priority === 'High' ? "text-amber-300" :
                              "text-emerald-300"
                            )}>
                              {wo.priority === 'Urgent' && <AlertTriangle size={11} />}
                              {wo.priority}
                            </span>
                            <p className="text-[10px] font-mono text-accent/50 mt-0.5 flex items-center gap-1">
                              <Clock size={9} /> {wo.slaRemaining}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={wo.assigneeId}
                              onChange={(e) => {
                                assignWorkOrder(wo.id, e.target.value);
                                const eng = engineers.find(en => en.id === e.target.value);
                                notify(`${wo.id} assigned to ${eng ? eng.name : 'Unassigned'}.`);
                              }}
                              aria-label={`Assign person for ${wo.id}`}
                              className="bg-brand-sidebar border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-accent focus:outline-none focus:border-gold/40 cursor-pointer"
                            >
                              <option value="">Unassigned</option>
                              {engineers.map(eng => (
                                <option key={eng.id} value={eng.id}>
                                  {eng.name} ({eng.trade})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={wo.status}
                              onChange={(e) => {
                                updateWorkOrderStatus(wo.id, e.target.value as WorkOrderStatus);
                                notify(`${wo.id} updated to ${e.target.value}.`);
                              }}
                              aria-label={`Status for ${wo.id}`}
                              className={cn(
                                "rounded-lg px-2.5 py-1.5 text-[11px] border focus:outline-none cursor-pointer",
                                wo.status === 'Completed' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" :
                                wo.status === 'In Progress' ? "bg-gold/15 border-gold/30 text-gold" :
                                wo.status === 'Waiting for Parts' ? "bg-amber-500/15 border-amber-500/30 text-amber-300" :
                                wo.status === 'Open' ? "bg-rose-500/15 border-rose-500/30 text-rose-300" :
                                "bg-sky-500/15 border-sky-500/30 text-sky-300"
                              )}
                            >
                              <option value="Open" className="bg-brand-sidebar text-accent">Open</option>
                              <option value="Assigned" className="bg-brand-sidebar text-accent">Assigned</option>
                              <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                              <option value="Waiting for Parts" className="bg-brand-sidebar text-accent">Waiting for Parts</option>
                              <option value="Completed" className="bg-brand-sidebar text-accent">Completed</option>
                            </select>
                          </td>
                          <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setExpandedId(isExpanded ? null : wo.id)}
                                className="p-1.5 rounded-lg bg-brand-sidebar hover:bg-white/10 text-accent/70 hover:text-gold"
                                title="Expand job details"
                              >
                                {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                              </button>
                              <button
                                onClick={() => {
                                  deleteWorkOrder(wo.id);
                                  notify(`Removed job ${wo.id}.`);
                                }}
                                className="p-1.5 rounded-lg bg-brand-sidebar hover:bg-rose-500/20 text-accent/45 hover:text-rose-400"
                                title="Delete job"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-brand-sidebar/40">
                            <td colSpan={7} className="p-5">
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                                <div className="md:col-span-2 space-y-2">
                                  <p className="text-[10px] uppercase tracking-widest text-gold">Job Notes</p>
                                  <p className="text-accent/80 leading-relaxed">{wo.description}</p>
                                  {wo.photos && wo.photos.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-1">
                                      {wo.photos.map((photo) => (
                                        <button
                                          key={photo.id}
                                          type="button"
                                          onClick={() => setPreviewPhoto(photo)}
                                          className="w-16 h-16 rounded-xl overflow-hidden border border-white/15 hover:border-gold transition-all"
                                          title={`View ${photo.name}`}
                                        >
                                          <img src={photo.dataUrl} alt={photo.name} className="w-full h-full object-cover" />
                                        </button>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <div className="space-y-1 tabular-nums">
                                  <p className="text-[10px] uppercase tracking-widest text-accent/45">Target &amp; Source</p>
                                  <p className="text-accent">Target: <span className="font-mono">{wo.slaTarget}</span></p>
                                  <p className="text-accent/65">Logged by: {wo.reportedBy}</p>
                                </div>
                                <div className="space-y-1 tabular-nums">
                                  <p className="text-[10px] uppercase tracking-widest text-accent/45">Cost &amp; Logged Time</p>
                                  <p className="text-gold font-mono">Est. £{wo.estimatedCost.toLocaleString()}</p>
                                  <p className="text-accent/55 font-mono text-[11px]">{new Date(wo.createdAt).toLocaleString()}</p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Log New Job Modal */}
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
              <h3 className="text-2xl font-serif text-accent mt-1">Log &amp; Assign Job</h3>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={jobForm.siteId}
                    onChange={(e) => setJobForm({ ...jobForm, siteId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Equipment Tag</label>
                  <select
                    value={jobForm.assetTag}
                    onChange={(e) => setJobForm({ ...jobForm, assetTag: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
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
                  placeholder="e.g. Chiller cooling water pump seal check"
                  value={jobForm.title}
                  onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Category</label>
                  <select
                    value={jobForm.category}
                    onChange={(e) => setJobForm({ ...jobForm, category: e.target.value as TradeCategory })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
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
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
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
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    <option value="Urgent">Urgent (4h)</option>
                    <option value="High">High (8h)</option>
                    <option value="Medium">Medium (48h)</option>
                    <option value="Low">Low (5d)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Room / Floor</label>
                  <input
                    type="text"
                    placeholder="e.g. Basement B2"
                    value={jobForm.zone}
                    onChange={(e) => setJobForm({ ...jobForm, zone: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Assign Team Member</label>
                  <select
                    value={jobForm.assigneeId}
                    onChange={(e) => setJobForm({ ...jobForm, assigneeId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  >
                    <option value="">Leave Unassigned</option>
                    {engineers.map(eng => (
                      <option key={eng.id} value={eng.id}>{eng.name} ({eng.trade})</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase tracking-wider text-accent/55">Est. Cost (£)</label>
                  <input
                    type="number"
                    value={jobForm.estimatedCost}
                    onChange={(e) => setJobForm({ ...jobForm, estimatedCost: Number(e.target.value) })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Notes</label>
                <textarea
                  rows={3}
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  placeholder="Describe the issue, access details, or anything helpful..."
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-accent/55 block">Add a Picture (Optional)</label>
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
                      <div key={photo.id} className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/15">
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
                <button type="button" onClick={() => setShowLogModal(false)} className="px-5 py-2.5 rounded-xl bg-white/5 text-accent/70 text-xs">
                  Cancel
                </button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                  <Wrench size={13} />
                  <span>Save &amp; Assign Job</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[60] flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-brand-sidebar border border-white/10 rounded-2xl p-3 shadow-2xl space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-xs text-accent/80 truncate">{previewPhoto.name}</span>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-accent"
              >
                <X size={15} />
              </button>
            </div>
            <img
              src={previewPhoto.dataUrl}
              alt={previewPhoto.name}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-black/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}
