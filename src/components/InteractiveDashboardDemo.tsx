import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Clock,
  MousePointer,
  Trash2,
  Zap,
  Wrench
} from 'lucide-react';
import { cn } from '../lib/utils';

interface DemoWorkOrder {
  id: string;
  time: string;
  title: string;
  assignee: string;
  trade: 'Heating & Cooling' | 'Electrical' | 'Controls' | 'Fire Safety';
  priority: 'Urgent' | 'High' | 'Medium';
}

const INITIAL_JOBS: DemoWorkOrder[] = [
  { id: 'sim-1', time: '4h goal', title: 'Air unit 04 low airflow on Level 12', assignee: 'Marcus Vance', trade: 'Heating & Cooling', priority: 'Urgent' },
  { id: 'sim-2', time: '8h goal', title: 'Floor 3 lab wing fresh air adjustment', assignee: 'David Okafor', trade: 'Controls', priority: 'High' },
  { id: 'sim-3', time: '24h goal', title: 'Loading bay power panel heat check', assignee: 'Elena Rostova', trade: 'Electrical', priority: 'High' },
];

const EMS_PREVIEW_METERS = [
  { code: 'MTR-EL-01', name: 'Main Building Electricity Supply', reading: '342.4 kW', period: '148,200 kWh', status: 'Normal' },
  { code: 'MTR-EL-02', name: 'Heating & Cooling Plant', reading: '138.6 kW', period: '58,400 kWh', status: 'High Usage' },
  { code: 'MTR-GS-01', name: 'Boiler Room Gas Meter', reading: '14.8 m³/h', period: '6,420 m³', status: 'Bill Difference +18.7%' },
];

export default function InteractiveDashboardDemo() {
  const [activeMode, setActiveMode] = useState<'cafm' | 'ems'>('cafm');
  const [jobs, setJobs] = useState<DemoWorkOrder[]>(INITIAL_JOBS);
  const [cursor, setCursor] = useState({ x: 250, y: 150 });
  const [clickActive, setClickActive] = useState(false);
  const [typingText, setTypingText] = useState('');
  const [isHovered, setIsHovered] = useState<string | null>(null);
  const [autoplay, setAutoplay] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const handleManualAddJob = () => {
    setAutoplay(false);
    if (jobs.some(j => j.id === 'sim-added')) return;
    setJobs(prev => [
      ...prev,
      { id: 'sim-added', time: '4h goal', title: 'Main chiller routine check & meter sync', assignee: 'Marcus Vance', trade: 'Heating & Cooling', priority: 'High' }
    ]);
  };

  const handleManualDeleteJob = (id: string) => {
    setAutoplay(false);
    setJobs(prev => prev.filter(j => j.id !== id));
  };

  useEffect(() => {
    if (!autoplay || activeMode !== 'cafm') return;

    let timer: ReturnType<typeof setTimeout>;
    let step = 0;

    const runStep = () => {
      if (!autoplay) return;

      const getElementCoords = (el: HTMLElement | null) => {
        if (!el || !containerRef.current) return { x: 200, y: 150 };
        const containerRect = containerRef.current.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        return {
          x: elRect.left - containerRect.left + elRect.width / 2,
          y: elRect.top - containerRect.top + elRect.height / 2
        };
      };

      switch (step) {
        case 0:
          setCursor(getElementCoords(addButtonRef.current));
          setIsHovered('add');
          break;
        case 1:
          setTypingText('Assigning Marcus...');
          break;
        case 2:
          setClickActive(true);
          setTimeout(() => {
            setClickActive(false);
            setJobs(prev => {
              if (prev.some(s => s.id === 'sim-added')) return prev;
              return [
                ...prev,
                { id: 'sim-added', time: '4h goal', title: 'Main chiller routine check & meter sync', assignee: 'Marcus Vance', trade: 'Heating & Cooling', priority: 'High' }
              ];
            });
            setTypingText('');
          }, 200);
          setIsHovered(null);
          break;
        case 3:
          setTimeout(() => {
            setJobs(INITIAL_JOBS);
          }, 1000);
          break;
      }

      step = (step + 1) % 4;
      timer = setTimeout(runStep, 2600);
    };

    timer = setTimeout(runStep, 1000);
    return () => clearTimeout(timer);
  }, [autoplay, activeMode]);

  return (
    <div
      ref={containerRef}
      className="dashboard-theme relative w-full rounded-[2rem] overflow-hidden shadow-2xl border border-white/10 bg-brand-dark select-none"
    >
      {/* Simulated Browser Top Bar */}
      <div className="bg-brand-sidebar h-[38px] flex items-center px-4 space-x-2 border-b border-white/5 justify-between">
        <div className="flex items-center space-x-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
          <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        </div>
        <div className="bg-brand-dark/80 px-6 py-1 rounded-full text-[10px] font-mono text-accent/50 flex items-center space-x-2 truncate max-w-[260px]">
          <span>app.ecologic.io/{activeMode === 'cafm' ? 'jobs' : 'ems/sub-meters'}</span>
        </div>
        <div className="flex space-x-1.5 opacity-20">
          <div className="h-1.5 w-1.5 rounded-full bg-accent" />
          <div className="h-1.5 w-1.5 rounded-full bg-accent" />
        </div>
      </div>

      <div className="p-5 md:p-6 space-y-5">
        {/* Workspace Header + Interactive Mode Switcher */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-base font-medium text-accent">
              Meridian Tower (HQ) · Building Hub
            </h3>
            <p className="text-[10px] text-accent/50 uppercase tracking-wider mt-0.5 tabular-nums">
              185,000 sq ft · Live Jobs &amp; Energy Overview
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-brand-sidebar rounded-xl border border-white/10">
            <button
              onClick={() => { setActiveMode('cafm'); setAutoplay(false); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5",
                activeMode === 'cafm' ? "bg-gold text-brand-dark shadow-sm" : "text-accent/60 hover:text-accent"
              )}
            >
              <Wrench size={11} />
              <span>Maintenance Jobs</span>
            </button>
            <button
              onClick={() => { setActiveMode('ems'); setAutoplay(false); }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center gap-1.5",
                activeMode === 'ems' ? "bg-[#22C55E] text-white shadow-sm" : "text-accent/60 hover:text-accent"
              )}
            >
              <Zap size={11} />
              <span>Energy &amp; Meters</span>
            </button>
          </div>
        </div>

        {activeMode === 'cafm' ? (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="space-y-3">
              {jobs.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3.5 bg-brand-sidebar/40 border border-white/5 hover:border-gold/20 rounded-xl transition-all group gap-2"
                >
                  <div className="flex items-center space-x-3.5 min-w-0">
                    <div className="h-8 px-2.5 bg-brand-card border border-white/5 rounded-lg flex items-center justify-center text-[10px] font-bold text-gold shrink-0 tabular-nums">
                      {item.time}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider",
                          item.trade === 'Heating & Cooling' ? "bg-emerald-500/15 text-emerald-300" :
                          item.trade === 'Controls' ? "bg-gold/15 text-gold" :
                          "bg-sky-500/15 text-sky-300"
                        )}>
                          {item.trade}
                        </span>
                        <h4 className="text-xs font-medium text-accent truncate">{item.title}</h4>
                      </div>
                      <p className="text-[10px] text-accent/50 mt-0.5">
                        Assigned: <span className="text-accent/80 font-medium">{item.assignee}</span> · {item.priority}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleManualDeleteJob(item.id)}
                    aria-label="Remove job"
                    className="text-red-400 hover:text-red-500 p-1.5 hover:bg-white/5 rounded-lg md:opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-3.5 bg-brand-sidebar/20 rounded-xl border border-white/5 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="h-7 w-7 rounded-full bg-gold/15 text-gold flex items-center justify-center shrink-0">
                  <Clock size={13} />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-accent">Quick Job Logging &amp; Assignment</p>
                  <p className="text-[10px] text-accent/45">Log a repair and assign it to a team member in one click.</p>
                </div>
              </div>

              <button
                ref={addButtonRef}
                onClick={handleManualAddJob}
                className={cn(
                  "px-4 py-2 bg-gold hover:bg-white text-brand-dark text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center space-x-1.5 transition-all shrink-0 active:scale-95 shadow-lg whitespace-nowrap",
                  isHovered === 'add' && "scale-105"
                )}
              >
                <Plus size={11} />
                <span>{typingText ? typingText : 'Log & Assign Job'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 animate-in fade-in duration-300">
            {EMS_PREVIEW_METERS.map((meter) => (
              <div
                key={meter.code}
                className="flex items-center justify-between p-3.5 bg-brand-sidebar/40 border border-white/5 rounded-xl gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gold font-bold">{meter.code}</span>
                    <span className="text-xs font-medium text-accent truncate">{meter.name}</span>
                  </div>
                  <p className="text-[10px] text-accent/50 mt-0.5 tabular-nums">
                    Period Total: {meter.period}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-medium text-white tabular-nums">{meter.reading}</p>
                  <p className={cn(
                    "text-[9px] font-bold uppercase tracking-wider mt-0.5",
                    meter.status === 'Normal' ? "text-emerald-400" : "text-amber-300"
                  )}>
                    {meter.status}
                  </p>
                </div>
              </div>
            ))}
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between text-[11px]">
              <span className="text-emerald-200 font-medium">Bill Check Flagged: British Gas +18.7% above meter</span>
              <span className="font-bold text-emerald-300 tabular-nums">£6,477 On Hold</span>
            </div>
          </div>
        )}
      </div>

      {/* Autoplay Simulator Footer */}
      <div className="bg-brand-sidebar/40 px-5 py-3 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[10px] font-medium text-accent/55 gap-2">
        <span>Click tabs or buttons to test job logging and energy sub-metering</span>
        <button
          onClick={() => { setAutoplay(p => !p); if (!autoplay) setJobs(INITIAL_JOBS); }}
          className="text-gold font-bold uppercase tracking-wider bg-gold/10 px-3 py-1 rounded border border-gold/15 hover:bg-gold hover:text-brand-dark transition-all whitespace-nowrap"
        >
          {autoplay ? 'Pause Demo Loop' : 'Resume Demo Loop'}
        </button>
      </div>

      {autoplay && activeMode === 'cafm' && (
        <div
          className={cn(
            "absolute pointer-events-none transition-all duration-700 ease-in-out z-50",
            clickActive ? "scale-90" : "scale-100"
          )}
          style={{ top: `${cursor.y}px`, left: `${cursor.x}px` }}
        >
          <div className="relative">
            {clickActive && (
              <span className="absolute -inset-2.5 bg-gold/45 rounded-full animate-ping border border-gold" />
            )}
            <MousePointer className="text-gold fill-gold drop-shadow-lg transform -rotate-12" size={20} />
          </div>
        </div>
      )}
    </div>
  );
}
