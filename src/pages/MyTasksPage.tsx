import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ClipboardCheck,
  Bell,
  FolderKanban,
  CalendarDays,
  Wrench,
  CheckCircle2,
  FileSpreadsheet,
  UserCheck,
  ArrowRight
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { ProjectTaskStatus, WorkOrderStatus } from '../types';

export default function MyTasksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    engineers,
    projects,
    scheduleEvents,
    workOrders,
    notifications,
    updateProjectTaskStatus,
    updateEventAssignmentStatus,
    updateWorkOrderStatus,
    markNotificationRead,
    markAllNotificationsRead
  } = useCafmEms();

  const initialMember = searchParams.get('member') || 'all';
  const [selectedMemberId, setSelectedMemberId] = useState<string>(initialMember);
  const [sourceFilter, setSourceFilter] = useState<'all' | 'quote' | 'event' | 'project' | 'job'>('all');

  useEffect(() => {
    const paramMember = searchParams.get('member');
    if (paramMember && paramMember !== selectedMemberId) {
      setSelectedMemberId(paramMember);
    }
  }, [searchParams]);

  const handleSelectMember = (id: string) => {
    setSelectedMemberId(id);
    if (id === 'all') {
      searchParams.delete('member');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ member: id }, { replace: true });
    }
  };

  // Unified items list across Quote Actions, Events, Projects, and Maintenance Jobs
  const eventItems = scheduleEvents.flatMap(evt =>
    evt.assignments.map(a => ({
      id: `evt-${evt.id}-${a.id}`,
      type: 'event' as const,
      title: `${evt.title}: ${a.taskNote}`,
      context: `Event (${evt.category}) · ${evt.location}`,
      memberId: a.memberId,
      memberName: a.memberName,
      teamTag: a.department,
      due: `${evt.date} · ${evt.startTime}`,
      status: a.status,
      isDone: a.status === 'Done',
      projectLink: undefined as string | undefined,
      onUpdateStatus: (next: string) => updateEventAssignmentStatus(evt.id, a.id, next as ProjectTaskStatus)
    }))
  );

  const projectItems = projects.flatMap(proj =>
    proj.tasks.map(t => {
      const isQuote = t.actionType === 'Obtain Quote' || t.teamRole === 'Obtain Quote';
      return {
        id: `proj-${proj.id}-${t.id}`,
        type: (isQuote ? 'quote' : 'project') as 'quote' | 'project',
        title: t.title,
        context: `Project: ${proj.name}`,
        memberId: t.assigneeId,
        memberName: t.assigneeName,
        teamTag: isQuote ? 'Obtain Quote' : t.teamRole,
        due: t.dueDate,
        status: t.status,
        isDone: t.status === 'Done',
        projectLink: '/projects' as string | undefined,
        onUpdateStatus: (next: string) => updateProjectTaskStatus(proj.id, t.id, next as ProjectTaskStatus)
      };
    })
  );

  const jobItems = workOrders.map(wo => ({
    id: `wo-${wo.id}`,
    type: 'job' as const,
    title: wo.title,
    context: `Maintenance Job (${wo.id}) · ${wo.zone}`,
    memberId: wo.assigneeId,
    memberName: wo.assigneeName,
    teamTag: wo.category,
    due: wo.slaRemaining,
    status: wo.status,
    isDone: wo.status === 'Completed',
    projectLink: undefined as string | undefined,
    onUpdateStatus: (next: string) => updateWorkOrderStatus(wo.id, next as WorkOrderStatus)
  }));

  const combinedItems = [...projectItems, ...eventItems, ...jobItems];

  const memberPeople = [
    { id: 'head-of-maintenance', name: 'Head of Maintenance', role: 'Maintenance Lead' },
    ...engineers.map(e => ({ id: e.id, name: e.name, role: e.trade }))
  ];

  const openCountForMember = (memberId: string) =>
    combinedItems.filter(item => item.memberId === memberId && !item.isDone).length;

  const activePerson =
    selectedMemberId === 'all' ? null : memberPeople.find(m => m.id === selectedMemberId) || null;

  const memberScopedItems =
    selectedMemberId === 'all'
      ? combinedItems
      : combinedItems.filter(item => item.memberId === selectedMemberId);

  const allItems = memberScopedItems.filter(item => {
    if (sourceFilter !== 'all' && item.type !== sourceFilter) return false;
    return true;
  });

  const visibleNotifications = notifications.filter(n =>
    selectedMemberId === 'all' ? true : n.recipientId === selectedMemberId
  );

  const unreadCount = visibleNotifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-3">
            <ClipboardCheck size={18} className="text-gold" />
            <h2 className="text-lg font-medium text-accent">
              {activePerson ? `${activePerson.name} — Assigned Actions List` : 'Individual & Team Assigned Actions List'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedMemberId}
              onChange={(e) => handleSelectMember(e.target.value)}
              aria-label="Filter by person"
              className="bg-brand-card border border-white/10 text-accent text-xs font-medium py-2 px-4 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-brand-sidebar">All Team Members</option>
              <option value="head-of-maintenance" className="bg-brand-sidebar">Head of Maintenance</option>
              {engineers.map(eng => (
                <option key={eng.id} value={eng.id} className="bg-brand-sidebar">
                  {eng.name} ({eng.company})
                </option>
              ))}
            </select>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-6">
          {/* Header Banner */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                Individual Assigned Actions
              </p>
              <h1 className="text-3xl font-medium text-accent">
                {activePerson ? (
                  <>
                    {activePerson.name}&apos;s <span className="text-accent/70">Action List</span>
                  </>
                ) : (
                  <>
                    Assigned Actions, <span className="text-accent/70">Quotes, Events &amp; Jobs</span>
                  </>
                )}
              </h1>
              <p className="text-xs md:text-sm text-accent/60 max-w-2xl">
                Every team member has an individual action list below containing their quote requests, project tasks, event duties, and maintenance jobs.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link to="/projects" className="px-4 py-2 rounded-xl bg-brand-card border border-white/10 text-xs font-bold text-accent hover:border-gold">
                + Manage Projects &amp; Quotes
              </Link>
              <Link to="/schedule" className="px-4 py-2 rounded-xl bg-gold text-brand-dark text-xs font-bold hover:bg-white transition-all">
                + Open Events Calendar
              </Link>
            </div>
          </div>

          {/* Individual Action List Switcher — Everyone Has Their Own List */}
          <div className="bg-brand-card border border-white/5 rounded-[2rem] p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-2">
                <UserCheck size={15} /> Select Individual Team Member Action List
              </span>
              <span className="text-[11px] text-accent/55">
                Showing {activePerson ? activePerson.name : 'all team members'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleSelectMember('all')}
                className={cn(
                  'px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-2',
                  selectedMemberId === 'all'
                    ? 'bg-gold text-brand-dark border-gold'
                    : 'bg-brand-sidebar/60 text-accent/75 border-white/10 hover:text-white'
                )}
              >
                <span>All Team ({combinedItems.filter(i => !i.isDone).length} open)</span>
              </button>

              {memberPeople.map(person => {
                const openCount = openCountForMember(person.id);
                const isSelected = selectedMemberId === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => handleSelectMember(person.id)}
                    className={cn(
                      'px-3.5 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-2',
                      isSelected
                        ? 'bg-[#22C55E] text-white border-[#22C55E] font-bold shadow-md'
                        : 'bg-brand-sidebar/60 text-accent/80 border-white/10 hover:border-gold/40 hover:text-white'
                    )}
                  >
                    <span>{person.name}</span>
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums',
                        isSelected
                          ? 'bg-white text-[#113023]'
                          : openCount > 0
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-white/10 text-accent/50'
                      )}
                    >
                      {openCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notifications Panel */}
          <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
              <div className="flex items-center gap-2.5">
                <Bell size={16} className="text-gold" />
                <h3 className="text-base font-medium text-accent">
                  Team Notifications {unreadCount > 0 && <span className="text-xs text-emerald-300 ml-1">({unreadCount} new)</span>}
                </h3>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllNotificationsRead}
                  className="text-xs font-bold text-gold hover:underline text-left sm:text-right cursor-pointer"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {visibleNotifications.slice(0, 6).map(n => (
                <div
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  className={cn(
                    'p-3.5 rounded-xl border transition-all cursor-pointer space-y-1',
                    n.read
                      ? 'bg-brand-sidebar/25 border-white/5 opacity-70'
                      : 'bg-emerald-500/10 border-emerald-500/30'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gold">
                      To: {n.recipientName}
                    </span>
                    <span className="text-[10px] text-accent/45">{n.createdAt}</span>
                  </div>
                  <p className="text-xs font-bold text-accent">{n.title}</p>
                  <p className="text-[11px] text-accent/70 leading-relaxed">{n.message}</p>
                </div>
              ))}
              {visibleNotifications.length === 0 && (
                <p className="text-xs text-accent/50 col-span-full">No notifications for this team member yet.</p>
              )}
            </div>
          </div>

          {/* Filter Strip */}
          <div className="bg-brand-card border border-white/5 rounded-2xl p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: `All Assigned (${memberScopedItems.length})` },
                { id: 'quote', label: `Obtain Quote (${memberScopedItems.filter(i => i.type === 'quote').length})` },
                { id: 'event', label: 'Event Duties' },
                { id: 'project', label: 'Project Tasks' },
                { id: 'job', label: 'Maintenance Jobs' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSourceFilter(tab.id as any)}
                  className={cn(
                    'px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer',
                    sourceFilter === tab.id
                      ? 'bg-gold text-brand-dark font-bold'
                      : 'bg-brand-sidebar/60 text-accent/70 hover:text-accent border border-white/5'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Individual / Unified Assigned Actions List */}
          <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-3 shadow-xl">
            {allItems.map(item => (
              <div
                key={item.id}
                className={cn(
                  'p-4 bg-brand-sidebar/40 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all',
                  item.type === 'quote'
                    ? 'border-amber-400/35 hover:border-amber-300'
                    : 'border-white/5 hover:border-gold/25'
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={cn(
                      'p-2.5 rounded-xl shrink-0 mt-0.5',
                      item.type === 'quote'
                        ? 'bg-amber-500/20 text-amber-300'
                        : item.type === 'event'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : item.type === 'project'
                        ? 'bg-sky-500/15 text-sky-300'
                        : 'bg-gold/15 text-gold'
                    )}
                  >
                    {item.type === 'quote' ? (
                      <FileSpreadsheet size={16} />
                    ) : item.type === 'event' ? (
                      <CalendarDays size={16} />
                    ) : item.type === 'project' ? (
                      <FolderKanban size={16} />
                    ) : (
                      <Wrench size={16} />
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded text-[10px] font-bold',
                          item.type === 'quote'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-brand-card text-gold'
                        )}
                      >
                        {item.teamTag}
                      </span>
                      <span className="text-[11px] text-accent/55">{item.context}</span>
                    </div>
                    <p className={cn('text-sm font-medium text-accent', item.isDone && 'line-through text-accent/45')}>
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-accent/60">
                      <span>
                        Assigned to: <strong className="text-accent">{item.memberName}</strong> · Due: {item.due}
                      </span>
                      {item.type === 'quote' && item.projectLink && (
                        <Link
                          to={item.projectLink}
                          className="text-emerald-300 hover:text-white font-bold inline-flex items-center gap-1"
                        >
                          <span>Upload Quote / PO in Projects</span>
                          <ArrowRight size={11} />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {item.type === 'job' ? (
                    <select
                      value={item.status}
                      onChange={(e) => item.onUpdateStatus(e.target.value)}
                      className={cn(
                        'rounded-lg px-3 py-1.5 text-xs font-bold border focus:outline-none cursor-pointer',
                        item.status === 'Completed'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-brand-dark/60 border-white/10 text-accent'
                      )}
                    >
                      <option value="Open" className="bg-brand-sidebar text-accent">Open</option>
                      <option value="Assigned" className="bg-brand-sidebar text-accent">Assigned</option>
                      <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                      <option value="Completed" className="bg-brand-sidebar text-accent">Completed</option>
                    </select>
                  ) : (
                    <select
                      value={item.status}
                      onChange={(e) => item.onUpdateStatus(e.target.value)}
                      className={cn(
                        'rounded-lg px-3 py-1.5 text-xs font-bold border focus:outline-none cursor-pointer',
                        item.status === 'Done'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : item.status === 'In Progress'
                          ? 'bg-gold/15 border-gold/30 text-gold'
                          : 'bg-brand-dark/60 border-white/10 text-accent'
                      )}
                    >
                      <option value="To Do" className="bg-brand-sidebar text-accent">To Do</option>
                      <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                      <option value="Done" className="bg-brand-sidebar text-accent">Done</option>
                    </select>
                  )}
                </div>
              </div>
            ))}

            {allItems.length === 0 && (
              <div className="py-10 text-center space-y-2">
                <CheckCircle2 size={28} className="mx-auto text-emerald-400" />
                <p className="text-sm text-accent/60">
                  {activePerson
                    ? `${activePerson.name} has no assigned actions matching this filter.`
                    : 'No assigned actions or tasks match your filter.'}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
