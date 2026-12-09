import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Plus,
  Bell,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  X,
  UserPlus,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { ProjectTaskStatus, ScheduleEvent } from '../types';

type DeptType = 'Maintenance' | 'Events' | 'Cleaning' | 'External Contractors';

export default function SchedulePage() {
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    engineers,
    scheduleEvents,
    addScheduleEvent,
    assignMemberToEvent,
    updateEventAssignmentStatus
  } = useCafmEms();

  const [viewMonth, setViewMonth] = useState<'2026-11' | '2026-12'>('2026-11');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [assignEventId, setAssignEventId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [eventForm, setEventForm] = useState({
    title: '',
    category: 'Concert' as ScheduleEvent['category'],
    siteId: 'meridian-tower',
    location: 'Main Atrium & Courtyard Hall',
    date: '2026-11-28',
    startTime: '18:00',
    endTime: '22:00',
    notes: '',
    assignments: [
      { memberId: 'eng-1', department: 'Maintenance' as DeptType, taskNote: 'Move heavy furniture & check lighting' },
      { memberId: 'eng-8', department: 'Events' as DeptType, taskNote: 'Arrange chairs and guide guest entry' }
    ]
  });

  const [extraAssign, setExtraAssign] = useState({
    memberId: 'eng-1',
    department: 'Maintenance' as DeptType,
    taskNote: 'Move furniture and reset hall layout'
  });

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const monthDays = viewMonth === '2026-11' ? 30 : 31;
  // Nov 1 2026 is Sunday (offset 6 in Mon-Sun grid), Dec 1 2026 is Tuesday (offset 1)
  const startOffset = viewMonth === '2026-11' ? 6 : 1;

  const visibleEvents = scheduleEvents.filter(ev => {
    if (selectedSiteId !== 'all' && ev.siteId !== selectedSiteId) return false;
    if (selectedDate && ev.date !== selectedDate) return false;
    return true;
  });

  const handleOpenAddForDate = (dateStr?: string) => {
    setEventForm(prev => ({
      ...prev,
      date: dateStr || '2026-11-28',
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId
    }));
    setShowAddModal(true);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title.trim()) return;
    const created = addScheduleEvent(eventForm);
    notify(`Added "${created.title}" on ${created.date} and notified ${created.assignments.length} assigned team members.`);
    setShowAddModal(false);
    setEventForm(prev => ({ ...prev, title: '', notes: '' }));
  };

  const handleAddRowToForm = () => {
    setEventForm(prev => ({
      ...prev,
      assignments: [
        ...prev.assignments,
        { memberId: 'eng-7', department: 'Cleaning', taskNote: 'Pre-event room tidy and washroom check' }
      ]
    }));
  };

  const handleAssignToExisting = (e: React.FormEvent, eventId: string) => {
    e.preventDefault();
    if (!extraAssign.taskNote.trim()) return;
    assignMemberToEvent(eventId, extraAssign);
    const m = engineers.find(en => en.id === extraAssign.memberId);
    notify(`${m ? m.name : 'Team member'} assigned (${extraAssign.department}) and notified.`);
    setAssignEventId(null);
  };

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-3">
            <CalendarDays size={18} className="text-gold" />
            <h2 className="text-lg font-medium text-accent">
              Events &amp; Key Dates Schedule
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              aria-label="Select building"
              className="bg-brand-card border border-white/10 text-accent text-xs font-medium py-2 px-4 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-brand-sidebar">All Buildings</option>
              {sites.map(s => (
                <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
              ))}
            </select>

            <button
              onClick={() => handleOpenAddForDate()}
              className="px-4 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg"
            >
              <Plus size={14} />
              <span>Add Key Event</span>
            </button>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-8">
          {toastMsg && (
            <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs font-medium">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg(null)} className="text-xs font-bold text-emerald-300 hover:text-white">Dismiss</button>
            </div>
          )}

          {/* Header Summary */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Venue &amp; Building Events</p>
              <h1 className="text-3xl font-medium text-accent">
                Calendar &amp; <span className="text-accent/70">Upcoming Events</span>
              </h1>
              <p className="text-xs md:text-sm text-accent/60 max-w-2xl">
                Add key dates like concerts, conferences, or deep cleans. Assign Maintenance, Events, or Cleaning staff to move furniture and prep rooms—they get notified automatically and see tasks in their Assigned List.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/my-tasks"
                className="px-4 py-2.5 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 text-emerald-300 hover:bg-[#22C55E] hover:text-white text-xs font-bold transition-all"
              >
                Open Team Assigned List →
              </Link>
              <button
                onClick={() => handleOpenAddForDate()}
                className="lg:hidden px-4 py-2.5 rounded-xl bg-gold text-brand-dark text-xs font-bold flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>Add Event</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            {/* Left: Interactive Calendar */}
            <div className="xl:col-span-5 bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-5 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-accent">
                  {viewMonth === '2026-11' ? 'November 2026' : 'December 2026'}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setViewMonth('2026-11')}
                    className={cn("p-1.5 rounded-lg border border-white/10", viewMonth === '2026-11' ? "bg-gold text-brand-dark" : "text-accent/70 hover:bg-white/5")}
                    title="November 2026"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    onClick={() => setViewMonth('2026-12')}
                    className={cn("p-1.5 rounded-lg border border-white/10", viewMonth === '2026-12' ? "bg-gold text-brand-dark" : "text-accent/70 hover:bg-white/5")}
                    title="December 2026"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-accent/45">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => (
                  <div key={d} className="py-1">{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: startOffset }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-16 rounded-xl bg-brand-dark/20" />
                ))}
                {Array.from({ length: monthDays }).map((_, idx) => {
                  const dayNum = idx + 1;
                  const dateStr = `${viewMonth}-${String(dayNum).padStart(2, '0')}`;
                  const dayEvents = scheduleEvents.filter(
                    ev => ev.date === dateStr && (selectedSiteId === 'all' || ev.siteId === selectedSiteId)
                  );
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(isSelected ? null : dateStr)}
                      className={cn(
                        "h-16 rounded-xl p-1.5 text-left border flex flex-col justify-between transition-all",
                        isSelected
                          ? "bg-gold/20 border-gold text-white"
                          : dayEvents.length > 0
                          ? "bg-emerald-500/10 border-emerald-500/35 hover:border-gold/50"
                          : "bg-brand-sidebar/35 border-white/5 hover:border-white/20"
                      )}
                    >
                      <span className="text-[11px] font-bold tabular-nums text-accent">{dayNum}</span>
                      {dayEvents.length > 0 && (
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-[#22C55E] text-white truncate w-full">
                          {dayEvents[0].title}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                <span className="text-accent/55">
                  {selectedDate ? `Filtered to ${selectedDate}` : 'Click a date to filter or add an event'}
                </span>
                <div className="flex items-center gap-3">
                  {selectedDate && (
                    <button onClick={() => setSelectedDate(null)} className="text-gold hover:underline text-xs font-bold">
                      Show All
                    </button>
                  )}
                  <button
                    onClick={() => handleOpenAddForDate(selectedDate || undefined)}
                    className="text-emerald-300 hover:underline text-xs font-bold"
                  >
                    + Add on {selectedDate || 'Calendar'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Upcoming Events List */}
            <div className="xl:col-span-7 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-medium text-accent">
                  Upcoming Events &amp; Assigned Crews ({visibleEvents.length})
                </h3>
              </div>

              {visibleEvents.map(evt => {
                const siteName = sites.find(s => s.id === evt.siteId)?.name || 'Main Building';
                return (
                  <div key={evt.id} className="bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-4 shadow-xl">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-gold/15 text-gold">
                            {evt.category}
                          </span>
                          <span className="text-xs font-bold text-emerald-300 tabular-nums">{evt.date}</span>
                          <span className="text-xs text-accent/55 flex items-center gap-1 tabular-nums">
                            <Clock size={12} /> {evt.startTime} – {evt.endTime}
                          </span>
                        </div>
                        <h4 className="text-xl font-medium text-accent">{evt.title}</h4>
                        <p className="text-xs text-accent/60 flex items-center gap-1">
                          <MapPin size={12} className="text-gold" /> {siteName} · {evt.location}
                        </p>
                      </div>

                      <button
                        onClick={() => setAssignEventId(assignEventId === evt.id ? null : evt.id)}
                        className="px-3.5 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-[11px] font-bold flex items-center gap-1.5 shrink-0 transition-all"
                      >
                        <UserPlus size={13} />
                        <span>Assign Person</span>
                      </button>
                    </div>

                    {evt.notes && (
                      <p className="text-xs text-accent/75 bg-brand-sidebar/40 p-3.5 rounded-xl border border-white/5">
                        {evt.notes}
                      </p>
                    )}

                    {/* Inline Assign Form */}
                    {assignEventId === evt.id && (
                      <form onSubmit={(e) => handleAssignToExisting(e, evt.id)} className="p-4 bg-brand-sidebar rounded-2xl border border-gold/30 space-y-3">
                        <p className="text-xs font-bold text-gold">Assign Team Member &amp; Send Notification</p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <select
                            value={extraAssign.memberId}
                            onChange={(e) => setExtraAssign({ ...extraAssign, memberId: e.target.value })}
                            className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent"
                          >
                            {engineers.map(eng => (
                              <option key={eng.id} value={eng.id}>{eng.name}</option>
                            ))}
                          </select>
                          <select
                            value={extraAssign.department}
                            onChange={(e) => setExtraAssign({ ...extraAssign, department: e.target.value as DeptType })}
                            className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent"
                          >
                            <option value="Maintenance">Maintenance</option>
                            <option value="Events">Events</option>
                            <option value="Cleaning">Cleaning</option>
                            <option value="External Contractors">External Contractors</option>
                          </select>
                          <button
                            type="submit"
                            className="bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] rounded-xl px-4 py-2 text-xs font-bold transition-all"
                          >
                            Assign &amp; Notify
                          </button>
                        </div>
                        <input
                          type="text"
                          required
                          placeholder="What should they do? (e.g. Move lobby furniture & set up stage)"
                          value={extraAssign.taskNote}
                          onChange={(e) => setExtraAssign({ ...extraAssign, taskNote: e.target.value })}
                          className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2 text-xs text-accent"
                        />
                      </form>
                    )}

                    {/* Assigned People List */}
                    <div className="space-y-2 pt-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent/50 flex items-center gap-1.5">
                        <Users size={12} className="text-secondary" /> Assigned Crew ({evt.assignments.length})
                      </p>
                      <div className="space-y-2">
                        {evt.assignments.map(a => (
                          <div
                            key={a.id}
                            className="p-3 bg-brand-sidebar/40 border border-white/5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-accent">{a.memberName}</span>
                                <span className="px-2 py-0.5 rounded bg-brand-card text-[10px] font-bold text-gold">
                                  {a.department}
                                </span>
                                <span className="text-[10px] text-emerald-300 flex items-center gap-1">
                                  <Bell size={10} /> Notified ({a.notifiedAt})
                                </span>
                              </div>
                              <p className="text-xs text-accent/70">{a.taskNote}</p>
                            </div>

                            <select
                              value={a.status}
                              onChange={(e) => updateEventAssignmentStatus(evt.id, a.id, e.target.value as ProjectTaskStatus)}
                              aria-label={`Status for ${a.memberName}`}
                              className={cn(
                                "rounded-lg px-2.5 py-1.5 text-[11px] font-bold border focus:outline-none cursor-pointer shrink-0",
                                a.status === 'Done' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" :
                                a.status === 'In Progress' ? "bg-gold/15 border-gold/30 text-gold" :
                                "bg-brand-dark/60 border-white/10 text-accent/80"
                              )}
                            >
                              <option value="To Do" className="bg-brand-sidebar text-accent">To Do</option>
                              <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                              <option value="Done" className="bg-brand-sidebar text-accent">Done</option>
                            </select>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

              {visibleEvents.length === 0 && (
                <div className="bg-brand-card border border-white/5 rounded-[2rem] p-10 text-center space-y-3">
                  <p className="text-sm text-accent/60">No events scheduled for this date.</p>
                  <button
                    onClick={() => handleOpenAddForDate(selectedDate || undefined)}
                    className="px-5 py-2.5 rounded-xl bg-gold text-brand-dark text-xs font-bold"
                  >
                    + Add Event on {selectedDate || 'Calendar'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Add Key Event Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-2xl w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
            >
              <X size={16} />
            </button>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Events Calendar</p>
              <h3 className="text-2xl font-medium text-accent mt-1">Add Key Event &amp; Assign Team</h3>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Event Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Evening Concert or Client Showcase"
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Event Type</label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value as ScheduleEvent['category'] })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  >
                    <option value="Concert">Concert</option>
                    <option value="Conference">Conference</option>
                    <option value="Venue Setup">Venue Setup</option>
                    <option value="Deep Clean">Deep Clean</option>
                    <option value="Maintenance Window">Maintenance Window</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Date</label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Start Time</label>
                  <input
                    type="time"
                    value={eventForm.startTime}
                    onChange={(e) => setEventForm({ ...eventForm, startTime: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">End Time</label>
                  <input
                    type="time"
                    value={eventForm.endTime}
                    onChange={(e) => setEventForm({ ...eventForm, endTime: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={eventForm.siteId}
                    onChange={(e) => setEventForm({ ...eventForm, siteId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Room / Area</label>
                  <input
                    type="text"
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Event Notes</label>
                <textarea
                  rows={2}
                  placeholder="Instructions for furniture moving, room prep, or access..."
                  value={eventForm.notes}
                  onChange={(e) => setEventForm({ ...eventForm, notes: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="space-y-2.5 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gold">
                    Assign People &amp; Notify Automatically
                  </label>
                  <button
                    type="button"
                    onClick={handleAddRowToForm}
                    className="text-xs font-bold text-emerald-300 hover:underline"
                  >
                    + Add Another Person
                  </button>
                </div>

                {eventForm.assignments.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <select
                      value={row.memberId}
                      onChange={(e) => {
                        const updated = [...eventForm.assignments];
                        updated[idx].memberId = e.target.value;
                        setEventForm({ ...eventForm, assignments: updated });
                      }}
                      className="sm:col-span-4 bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                    >
                      {engineers.map(eng => (
                        <option key={eng.id} value={eng.id}>{eng.name}</option>
                      ))}
                    </select>
                    <select
                      value={row.department}
                      onChange={(e) => {
                        const updated = [...eventForm.assignments];
                        updated[idx].department = e.target.value as DeptType;
                        setEventForm({ ...eventForm, assignments: updated });
                      }}
                      className="sm:col-span-3 bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                    >
                      <option value="Maintenance">Maintenance</option>
                      <option value="Events">Events</option>
                      <option value="Cleaning">Cleaning</option>
                      <option value="External Contractors">External Contractors</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Task (e.g. Move furniture)"
                      value={row.taskNote}
                      onChange={(e) => {
                        const updated = [...eventForm.assignments];
                        updated[idx].taskNote = e.target.value;
                        setEventForm({ ...eventForm, assignments: updated });
                      }}
                      className="sm:col-span-5 bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent"
                    />
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs text-accent/65">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs font-bold uppercase tracking-wider shadow-lg">
                  Save Event &amp; Notify Crew
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
