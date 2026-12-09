import React, { useState } from 'react';
import {
  Clock,
  Plus,
  Trash2,
  User,
  Wrench,
  Move,
  X,
  CalendarDays
} from 'lucide-react';
import { cn } from '../lib/utils';
import { PpmScheduleBlock } from '../types';

interface LiveCalendarProps {
  blocks: PpmScheduleBlock[];
  onUpdateBlocks: (updated: PpmScheduleBlock[]) => void;
  selectedSiteId: string;
}

const TOOLBOX_TASKS = [
  { activity: 'Air unit filter & fan belt check', type: 'Heating & Cooling' as const, time: '08:00 - 10:00', instructor: 'Marcus Vance', assetTag: 'AIR-04' },
  { activity: 'Main power panel heat scan', type: 'Electrical' as const, time: '10:30 - 12:30', instructor: 'Elena Rostova', assetTag: 'PWR-MAIN' },
  { activity: 'Weekly fire alarm button test', type: 'Safety Check' as const, time: '07:30 - 08:30', instructor: 'Hannah Lindqvist', assetTag: 'FIRE-01' },
  { activity: 'Fresh air & thermostat check', type: 'Heating & Cooling' as const, time: '13:00 - 15:00', instructor: 'David Okafor', assetTag: 'CTRL-09' },
  { activity: 'Water pump seal & valve check', type: 'Repairs' as const, time: '14:00 - 16:00', instructor: 'Liam Gallagher', assetTag: 'PUMP-02' },
  { activity: 'Server backup battery check', type: 'Electrical' as const, time: '09:00 - 11:00', instructor: 'Elena Rostova', assetTag: 'BACKUP-B' },
];

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function LiveCalendar({ blocks, onUpdateBlocks, selectedSiteId }: LiveCalendarProps) {
  const [draggedItem, setDraggedItem] = useState<{ originType: 'toolbox' | 'calendar'; eventId?: string; toolboxIndex?: number } | null>(null);
  const [editingEvent, setEditingEvent] = useState<PpmScheduleBlock | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customTime, setCustomTime] = useState('09:00 - 11:00');
  const [customAssignee, setCustomAssignee] = useState('Marcus Vance');
  const [customType, setCustomType] = useState<PpmScheduleBlock['type']>('Heating & Cooling');
  const [dragOverDay, setDragOverDay] = useState<string | null>(null);

  const visibleBlocks = selectedSiteId === 'all'
    ? blocks
    : blocks.filter(b => b.siteId === selectedSiteId);

  const handleDragStartToolbox = (e: React.DragEvent, index: number) => {
    setDraggedItem({ originType: 'toolbox', toolboxIndex: index });
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleDragStartCalendar = (e: React.DragEvent, eventId: string) => {
    setDraggedItem({ originType: 'calendar', eventId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, dayName: string) => {
    e.preventDefault();
    if (dragOverDay !== dayName) setDragOverDay(dayName);
  };

  const handleDrop = (e: React.DragEvent, dayName: string) => {
    e.preventDefault();
    setDragOverDay(null);
    if (!draggedItem) return;

    if (draggedItem.originType === 'toolbox' && draggedItem.toolboxIndex !== undefined) {
      const tpl = TOOLBOX_TASKS[draggedItem.toolboxIndex];
      const newBlock: PpmScheduleBlock = {
        id: `ppm-${Date.now()}`,
        siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
        activity: tpl.activity,
        time: tpl.time,
        instructor: tpl.instructor,
        assetTag: tpl.assetTag,
        type: tpl.type,
        day: dayName
      };
      onUpdateBlocks([...blocks, newBlock]);
    } else if (draggedItem.originType === 'calendar' && draggedItem.eventId) {
      onUpdateBlocks(
        blocks.map(b => (b.id === draggedItem.eventId ? { ...b, day: dayName } : b))
      );
    }
    setDraggedItem(null);
  };

  const handleTapAddDirect = (dayName: string) => {
    const tpl = TOOLBOX_TASKS[0];
    onUpdateBlocks([
      ...blocks,
      {
        id: `ppm-${Date.now()}`,
        siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
        activity: tpl.activity,
        time: tpl.time,
        instructor: tpl.instructor,
        assetTag: tpl.assetTag,
        type: tpl.type,
        day: dayName
      }
    ]);
  };

  const handleDeleteEvent = (eventId: string) => {
    onUpdateBlocks(blocks.filter(b => b.id !== eventId));
    if (editingEvent?.id === eventId) setEditingEvent(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    onUpdateBlocks(blocks.map(b => (b.id === editingEvent.id ? editingEvent : b)));
    setEditingEvent(null);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    const newBlock: PpmScheduleBlock = {
      id: `ppm-${Date.now()}`,
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      activity: customTitle.trim(),
      time: customTime,
      instructor: customAssignee || 'Marcus Vance',
      assetTag: 'SITE-CHECK',
      type: customType,
      day: 'Mon'
    };
    onUpdateBlocks([...blocks, newBlock]);
    setCustomTitle('');
  };

  return (
    <div className="bg-brand-card border border-white/5 rounded-[2.5rem] p-6 md:p-8 space-y-6 shadow-2xl relative overflow-hidden">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4 pb-4 border-b border-white/5">
        <div className="space-y-1">
          <h3 className="text-lg font-medium text-accent flex items-center gap-2">
            <CalendarDays size={20} className="text-gold" />
            <span>Weekly Routine Checks &amp; Team Schedule</span>
          </h3>
          <p className="text-[11px] text-accent/55">
            Drag routine maintenance checks onto days or move scheduled jobs between days
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-brand-sidebar/40 px-4 py-2 rounded-xl border border-white/5 text-[10px] font-bold uppercase tracking-wider text-accent/65">
          <span>Heating &amp; Cooling</span>
          <span aria-hidden="true">·</span>
          <span>Electrical</span>
          <span aria-hidden="true">·</span>
          <span>Safety Check</span>
          <span aria-hidden="true">·</span>
          <span>Repairs</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        {/* Left Toolbox */}
        <div className="xl:col-span-1 space-y-5 bg-brand-sidebar/35 p-5 rounded-3xl border border-white/5">
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-[0.15em] text-gold flex items-center gap-1.5">
              <Wrench size={13} className="text-gold" />
              <span>Routine Check Library</span>
            </h4>
            <p className="text-[10px] text-accent/50">Drag tasks onto any weekday column.</p>
          </div>

          <div className="space-y-2.5 max-h-[290px] overflow-y-auto no-scrollbar pr-1">
            {TOOLBOX_TASKS.map((act, idx) => (
              <div
                key={`tb-${idx}`}
                draggable
                onDragStart={(e) => handleDragStartToolbox(e, idx)}
                className="bg-brand-card p-3 rounded-xl border border-white/5 hover:border-gold/30 transition-all cursor-grab active:cursor-grabbing group shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={cn(
                    "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider",
                    act.type === 'Heating & Cooling' ? "bg-emerald-500/15 text-emerald-300" :
                    act.type === 'Electrical' ? "bg-gold/15 text-gold" :
                    act.type === 'Safety Check' ? "bg-sky-500/15 text-sky-300" :
                    "bg-purple-500/15 text-purple-300"
                  )}>
                    {act.type}
                  </span>
                  <Move size={11} className="text-accent/25 group-hover:text-gold transition-colors shrink-0" />
                </div>
                <h5 className="text-[11px] font-medium text-accent mt-2 leading-snug group-hover:text-white transition-colors">
                  {act.activity}
                </h5>
                <div className="flex items-center justify-between mt-2 text-[9px] text-accent/50 tabular-nums">
                  <span className="flex items-center gap-1"><Clock size={9} /> {act.time}</span>
                  <span className="truncate max-w-[90px]">{act.instructor}</span>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCustom} className="pt-4 border-t border-white/5 space-y-3">
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-accent/60">Add Custom Routine Check</h5>
            <input
              type="text"
              placeholder="e.g. Chiller filter clean"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-lg text-xs p-2.5 text-accent focus:outline-none placeholder:text-accent/30"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-lg text-[10px] p-2 text-accent focus:outline-none"
              />
              <select
                value={customType}
                onChange={(e: any) => setCustomType(e.target.value)}
                className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-lg text-[10px] p-2 text-accent focus:outline-none"
              >
                <option value="Heating & Cooling">Heating &amp; Cooling</option>
                <option value="Electrical">Electrical</option>
                <option value="Safety Check">Safety Check</option>
                <option value="Repairs">Repairs</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Assigned Team Member"
              value={customAssignee}
              onChange={(e) => setCustomAssignee(e.target.value)}
              className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-lg text-[10px] p-2 text-accent focus:outline-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-gold/15 border border-gold/25 hover:bg-gold hover:text-brand-dark rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all text-gold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Plus size={11} />
              <span>Add to Schedule</span>
            </button>
          </form>
        </div>

        {/* Right 7-Day Columns */}
        <div className="xl:col-span-3 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
            {WEEK_DAYS.map((dayName) => {
              const dayEvents = visibleBlocks.filter(evt => evt.day === dayName);

              return (
                <div
                  key={dayName}
                  onDragOver={(e) => handleDragOver(e, dayName)}
                  onDragLeave={(e) => { e.preventDefault(); setDragOverDay(null); }}
                  onDrop={(e) => handleDrop(e, dayName)}
                  className={cn(
                    "bg-brand-sidebar/20 rounded-2xl p-3 border min-h-[340px] flex flex-col transition-all duration-200",
                    dragOverDay === dayName
                      ? "border-gold/50 bg-gold/[0.04]"
                      : "border-white/5"
                  )}
                >
                  <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-accent">
                      {dayName}
                    </span>
                    <button
                      onClick={() => handleTapAddDirect(dayName)}
                      className="text-accent/40 hover:text-gold p-1 hover:bg-white/5 rounded-full transition-all"
                      title={`Quick add task to ${dayName}`}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  <div className="flex-grow space-y-2.5">
                    {dayEvents.map((evt) => (
                      <div
                        key={evt.id}
                        draggable
                        onDragStart={(e) => handleDragStartCalendar(e, evt.id)}
                        onClick={() => setEditingEvent(evt)}
                        className="p-2.5 rounded-xl border bg-brand-dark/50 border-white/10 hover:border-gold/40 text-left group transition-all select-none cursor-grab relative"
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className={cn(
                            "text-[9px] font-bold uppercase tracking-wider",
                            evt.type === 'Heating & Cooling' ? "text-emerald-300" :
                            evt.type === 'Electrical' ? "text-gold" :
                            evt.type === 'Safety Check' ? "text-sky-300" :
                            "text-purple-300"
                          )}>
                            {evt.type}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteEvent(evt.id);
                            }}
                            aria-label="Delete schedule block"
                            className="text-accent/30 hover:text-red-400 rounded p-0.5 transition-all md:opacity-0 group-hover:opacity-100 shrink-0"
                          >
                            <Trash2 size={10} />
                          </button>
                        </div>

                        <h5 className="text-[11px] font-medium text-accent mt-1.5 leading-snug line-clamp-2">
                          {evt.activity}
                        </h5>

                        <div className="flex flex-col gap-0.5 mt-2 text-[9px] text-accent/55 tabular-nums">
                          <span className="flex items-center gap-1"><Clock size={8} /> {evt.time}</span>
                          <span className="flex items-center gap-1 truncate"><User size={8} /> {evt.instructor}</span>
                        </div>
                      </div>
                    ))}

                    {dayEvents.length === 0 && (
                      <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center p-3 border border-dashed border-white/10 rounded-xl select-none">
                        <Move size={14} className="text-accent/20 mb-1" />
                        <p className="text-[9px] font-bold text-accent/30 uppercase tracking-wider">Drop Task</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-brand-dark/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setEditingEvent(null)}
              className="absolute top-4 right-4 text-accent/50 hover:text-accent p-1.5 bg-white/5 rounded-full"
            >
              <X size={16} />
            </button>

            <div>
              <h4 className="text-lg font-medium text-gold">Edit Scheduled Check</h4>
              <p className="text-[10px] text-accent/50 uppercase tracking-widest font-bold mt-0.5">Update team member &amp; time slot</p>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-widest text-accent/50">Task Description</label>
                <input
                  type="text"
                  value={editingEvent.activity}
                  onChange={(e) => setEditingEvent({ ...editingEvent, activity: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-xl text-xs p-3 text-accent focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-accent/50">Time Window</label>
                  <input
                    type="text"
                    value={editingEvent.time}
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-xl text-xs p-3 text-accent focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-accent/50">Category</label>
                  <select
                    value={editingEvent.type}
                    onChange={(e: any) => setEditingEvent({ ...editingEvent, type: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-xl text-xs p-3 text-accent focus:outline-none"
                  >
                    <option value="Heating & Cooling">Heating &amp; Cooling</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Safety Check">Safety Check</option>
                    <option value="Repairs">Repairs</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-accent/50">Assigned To</label>
                  <input
                    type="text"
                    value={editingEvent.instructor}
                    onChange={(e) => setEditingEvent({ ...editingEvent, instructor: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-xl text-xs p-3 text-accent focus:outline-none"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-accent/50">Day</label>
                  <select
                    value={editingEvent.day}
                    onChange={(e: any) => setEditingEvent({ ...editingEvent, day: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 focus:border-gold/30 rounded-xl text-xs p-3 text-accent focus:outline-none"
                  >
                    {WEEK_DAYS.map(day => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleDeleteEvent(editingEvent.id)}
                  className="w-1/3 py-3 bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all text-red-300 cursor-pointer"
                >
                  Delete
                </button>
                <button
                  type="submit"
                  className="w-2/3 py-3 bg-gold text-brand-dark hover:bg-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
