import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Thermometer,
  Gauge,
  Receipt,
  Download,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Wrench,
  Droplets,
  Flame,
  Wind,
  ChevronDown,
  ArrowLeft,
  X,
  Leaf,
  FileText,
  Trash2,
  ArrowRight,
  Lock,
  ShieldCheck
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import Sidebar from '../components/Sidebar';
import { AddCarbonSpecificModal, CarbonReportModal } from '../components/CarbonFootprintModals';
import { computeCarbonAnalysis } from '../lib/carbonCalculations';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { EmissionScope, UtilityType } from '../types';

export type EmsTab = 'overview' | 'environmental' | 'submetering' | 'bills' | 'carbon';

interface EmsDashboardProps {
  initialTab?: EmsTab;
}

export default function EmsDashboard({ initialTab = 'overview' }: EmsDashboardProps) {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    engineers,
    activeMemberId,
    envSensors,
    subMeters,
    utilityBills,
    consumptionSeries,
    carbonSpecifics,
    adjustSensorTarget,
    addWorkOrder,
    addSubMeterReading,
    addSubMeter,
    addUtilityBill,
    updateBillStatus,
    addCarbonSpecific,
    deleteCarbonSpecific
  } = useCafmEms();

  const [activeTab, setActiveTab] = useState<EmsTab>(initialTab);
  const [utilityFilter, setUtilityFilter] = useState<'All' | UtilityType>('All');
  const [scopeFilter, setScopeFilter] = useState<'All' | EmissionScope>('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const activeMember = engineers.find(e => e.id === activeMemberId) || null;
  const roleStr = ((profile?.role as string) || '').toLowerCase();
  const emailStr = (profile?.email || '').toLowerCase();
  const nameStr = (profile?.fullName || profile?.full_name || '').toLowerCase();
  const isFieldMember = Boolean(activeMember && activeMember.department !== 'Management');
  const canViewUtilityBills =
    !isFieldMember &&
    (roleStr === 'fm' ||
      roleStr === 'finance' ||
      roleStr === 'admin' ||
      roleStr === 'organiser' ||
      emailStr.includes('finance') ||
      emailStr.includes('fm') ||
      nameStr.includes('facilities') ||
      nameStr.includes('finance'));

  const [showAddMeterModal, setShowAddMeterModal] = useState(false);
  const [showLogReadingModal, setShowLogReadingModal] = useState<string | null>(null);
  const [showAddBillModal, setShowAddBillModal] = useState(false);
  const [showAddSpecificModal, setShowAddSpecificModal] = useState(false);
  const [showCarbonReportModal, setShowCarbonReportModal] = useState(false);

  const [newReadingVal, setNewReadingVal] = useState({ usage: '', rate: '' });
  const [newMeterForm, setNewMeterForm] = useState({
    meterCode: '',
    name: '',
    siteId: 'meridian-tower',
    parentFeed: 'MTR-EL-01',
    zoneOrTenant: '',
    utility: 'Electricity' as UtilityType,
    unit: 'kWh',
    liveRate: 42.5,
    periodUsage: 18400,
    baselineUsage: 20000,
    costAllocationPct: 12
  });

  const [newBillForm, setNewBillForm] = useState({
    siteId: 'meridian-tower',
    vendor: 'EDF Energy',
    accountNumber: 'EDF-99402-A',
    meterCode: 'MTR-EL-01',
    utility: 'Electricity' as UtilityType,
    periodStart: '2026-11-01',
    periodEnd: '2026-11-30',
    billedUsage: 151000,
    totalAmountGbp: 36240
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleTabSwitch = (tab: EmsTab) => {
    setActiveTab(tab);
    const routeMap: Record<EmsTab, string> = {
      overview: '/ems',
      environmental: '/ems/environmental',
      submetering: '/ems/sub-metering',
      bills: '/ems/utility-bills',
      carbon: '/ems/carbon-footprint'
    };
    navigate(routeMap[tab]);
  };

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const siteSensors = selectedSiteId === 'all' ? envSensors : envSensors.filter(s => s.siteId === selectedSiteId);
  const siteMeters = subMeters.filter(m => {
    if (selectedSiteId !== 'all' && m.siteId !== selectedSiteId) return false;
    if (utilityFilter !== 'All' && m.utility !== utilityFilter) return false;
    return true;
  });
  const siteBills = utilityBills.filter(b => {
    if (selectedSiteId !== 'all' && b.siteId !== selectedSiteId) return false;
    if (utilityFilter !== 'All' && b.utility !== utilityFilter) return false;
    return true;
  });

  const totalSpend = siteBills.reduce((sum, b) => sum + b.totalAmountGbp, 0);
  const reviewBills = siteBills.filter(b => b.auditStatus === 'Needs Review');
  const reviewAmount = reviewBills.reduce((sum, b) => sum + b.totalAmountGbp, 0);
  const latestMonth = consumptionSeries[consumptionSeries.length - 1];
  const avgCo2 = siteSensors.length
    ? Math.round(siteSensors.reduce((sum, s) => sum + s.co2Ppm, 0) / siteSensors.length)
    : 520;
  const totalLiveKw = siteMeters
    .filter(m => m.utility === 'Electricity' && m.parentFeed.startsWith('Grid'))
    .reduce((sum, m) => sum + m.liveRate, 0);

  const carbonAnalysis = computeCarbonAnalysis(sites, subMeters, carbonSpecifics, selectedSiteId);
  const activeSiteLabel =
    selectedSiteId === 'all'
      ? 'All Buildings (3 Sites)'
      : sites.find(s => s.id === selectedSiteId)?.name || 'Selected Building';

  const handleCreateRepairJob = (sensor: typeof envSensors[0]) => {
    const wo = addWorkOrder({
      siteId: sensor.siteId,
      title: `Comfort Check: ${sensor.status} in ${sensor.zone} (${sensor.sensorCode})`,
      description: `Created from Room Comfort monitor. Readings: Temp ${sensor.tempC}°C (target ${sensor.targetTempC}°C), Fresh Air ${sensor.co2Ppm} ppm, Humidity ${sensor.humidityPct}%.`,
      zone: sensor.zone,
      assetTag: 'CTRL-09',
      category: 'Heating & Cooling',
      type: 'Repair',
      priority: sensor.co2Ppm > 1000 ? 'Urgent' : 'High',
      assigneeId: 'eng-3',
      reportedBy: 'Energy Monitor'
    });
    notify(`Created maintenance job ${wo.id} and assigned it to ${wo.assigneeName}.`);
  };

  const handleLogReadingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showLogReadingModal) return;
    const usage = Number(newReadingVal.usage);
    const rate = Number(newReadingVal.rate);
    if (isNaN(usage) || isNaN(rate)) return;
    addSubMeterReading(showLogReadingModal, usage, rate);
    notify('Meter reading saved and usage totals updated.');
    setShowLogReadingModal(null);
    setNewReadingVal({ usage: '', rate: '' });
  };

  const handleCreateMeter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMeterForm.meterCode || !newMeterForm.name) return;
    addSubMeter({
      ...newMeterForm,
      powerFactor: newMeterForm.utility === 'Electricity' ? 0.96 : undefined,
      loadPct: Math.round((newMeterForm.periodUsage / Math.max(1, newMeterForm.baselineUsage)) * 75),
      status: 'Normal'
    });
    notify(`Meter ${newMeterForm.meterCode} added to your Energy Monitor.`);
    setShowAddMeterModal(false);
  };

  const handleCreateBill = (e: React.FormEvent) => {
    e.preventDefault();
    const created = addUtilityBill(newBillForm);
    notify(
      created.auditStatus === 'Needs Review'
        ? `Bill ${created.billNumber} saved — Needs Review (${created.variancePct}% difference vs. ${created.meterCode}). Placed On Hold.`
        : `Bill ${created.billNumber} matches your meter reading (${created.variancePct}% difference).`
    );
    setShowAddBillModal(false);
  };

  const handleExportBillsCsv = () => {
    const headers = ['Bill Number', 'Supplier', 'Meter', 'Utility', 'Period Start', 'Period End', 'Billed Usage', 'Metered Usage', 'Difference %', 'Amount GBP', 'Check Status', 'Payment Status'];
    const rows = siteBills.map(b => [
      b.billNumber, b.vendor, b.meterCode, b.utility, b.periodStart, b.periodEnd,
      b.billedUsage, b.meteredUsage, b.variancePct, b.totalAmountGbp, b.auditStatus, b.paymentStatus
    ]);
    const csvContent = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ecologic_utility_bills.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Exported utility bills summary to CSV.');
  };

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        {/* Top Bar */}
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/demo-dashboard"
              className="px-3 py-1.5 rounded-xl bg-brand-card border border-white/10 text-xs text-accent/80 hover:text-gold flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft size={13} />
              <span>Building Hub</span>
            </Link>
            <h2 className="text-lg font-serif text-accent truncate">
              Energy &amp; Utility Monitor
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="relative">
              <select
                value={selectedSiteId}
                onChange={(e) => setSelectedSiteId(e.target.value)}
                aria-label="Select building"
                className="appearance-none bg-brand-card border border-white/10 text-accent text-xs py-2 px-4 pr-9 rounded-xl focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-brand-sidebar">All Buildings</option>
                {sites.map(s => (
                  <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
                ))}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gold" />
            </div>

            {canViewUtilityBills && (
              <button
                onClick={() => setShowAddBillModal(true)}
                className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap shadow-lg"
              >
                <Plus size={14} />
                <span>Add Utility Bill</span>
              </button>
            )}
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

          {/* Header + Navigation Tabs */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400">
                  Energy, Comfort &amp; Utility Bills
                </p>
                <h1 className="text-3xl md:text-4xl font-serif text-accent">
                  Energy &amp; Utility <span className="text-accent/65">Overview</span>
                </h1>
              </div>

              {/* Utility Type Filter */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-brand-dark/60 rounded-xl border border-white/10">
                {(['All', 'Electricity', 'Natural Gas', 'Chilled Water', 'Water'] as const).map(u => (
                  <button
                    key={u}
                    onClick={() => setUtilityFilter(u)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg text-[11px] transition-all whitespace-nowrap",
                      utilityFilter === u ? "bg-gold text-brand-dark" : "text-accent/65 hover:text-accent"
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Module Tabs */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
              {[
                { id: 'overview', label: 'Usage & Spend', icon: Zap, restricted: false },
                { id: 'environmental', label: 'Room Comfort & Air Quality', icon: Thermometer, restricted: false },
                { id: 'submetering', label: 'Meters & Cost Breakdown', icon: Gauge, restricted: false },
                {
                  id: 'bills',
                  label: canViewUtilityBills
                    ? `Utility Bills & Checks (${reviewBills.length} to Check)`
                    : 'Utility Bills (FM & Finance)',
                  icon: Receipt,
                  restricted: !canViewUtilityBills
                },
                { id: 'carbon', label: 'Carbon Footprint Analysis', icon: Leaf, restricted: false },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => handleTabSwitch(t.id as EmsTab)}
                    className={cn(
                      "px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all whitespace-nowrap",
                      active
                        ? "bg-[#22C55E] text-white shadow-lg"
                        : "bg-brand-card/70 text-accent/70 hover:text-accent border border-white/5"
                    )}
                  >
                    <Icon size={14} />
                    <span>{t.label}</span>
                    {t.restricted && <Lock size={12} className="text-amber-300 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-brand-card p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-accent/50 mb-2">Total Utility Bills</p>
              {canViewUtilityBills ? (
                <>
                  <p className="text-3xl font-serif text-accent tabular-nums">£{totalSpend.toLocaleString()}</p>
                  <p className="text-[11px] text-rose-300 mt-2 tabular-nums">
                    {reviewBills.length} bills need review (£{reviewAmount.toLocaleString()} on hold)
                  </p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-serif text-amber-300 flex items-center gap-2">
                    <Lock size={18} />
                    <span>Restricted</span>
                  </p>
                  <p className="text-[11px] text-accent/55 mt-2">
                    Visible only to Facilities Manager (FM) &amp; Finance
                  </p>
                </>
              )}
            </div>
            <div className="bg-brand-card p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-accent/50 mb-2">Monthly Electricity</p>
              <p className="text-3xl font-serif text-accent tabular-nums">
                {(latestMonth.electricityKwh / 1000).toFixed(1)} MWh
              </p>
              <p className="text-[11px] text-emerald-300 mt-2 tabular-nums">
                6.5% lower than target · {totalLiveKw.toFixed(1)} kW live
              </p>
            </div>
            <div className="bg-brand-card p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-accent/50 mb-2">Total Carbon Footprint</p>
              <p className="text-3xl font-serif text-accent tabular-nums">
                {carbonAnalysis.totalTonnes.toFixed(2)} tCO₂e
              </p>
              <p className="text-[11px] text-emerald-300 mt-2 tabular-nums">
                Scope 1: {carbonAnalysis.scope1Tonnes.toFixed(1)} · Scope 2: {carbonAnalysis.scope2Tonnes.toFixed(1)} · Scope 3: {carbonAnalysis.scope3Tonnes.toFixed(1)}
              </p>
            </div>
            <div className="bg-brand-card p-6 rounded-2xl border border-white/5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-accent/50 mb-2">Average Air Quality</p>
              <p className="text-3xl font-serif text-accent tabular-nums">{avgCo2} ppm</p>
              <p className="text-[11px] text-amber-300 mt-2 tabular-nums">
                {siteSensors.filter(s => s.status !== 'Comfortable').length} rooms need ventilation check
              </p>
            </div>
          </div>

          {/* TAB 1: USAGE & SPEND */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Consumption vs Target Chart */}
                <div className="lg:col-span-2 bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 flex flex-col h-[380px] shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-6">
                    <div>
                      <h3 className="text-lg font-serif text-accent">
                        Monthly Electricity Use vs. Target
                      </h3>
                      <p className="text-xs text-accent/50">Actual electricity used (kWh) compared with expected target</p>
                    </div>
                    <span className="text-xs font-mono text-emerald-300 tabular-nums">-19,600 kWh under target</span>
                  </div>
                  <div className="flex-grow">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={consumptionSeries}>
                        <defs>
                          <linearGradient id="elecGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#E2F0D980', fontSize: 11 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#E2F0D960', fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#132522', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }}
                          itemStyle={{ color: '#E2F0D9' }}
                        />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Area type="monotone" dataKey="electricityKwh" name="Actual Electricity (kWh)" stroke="#22C55E" strokeWidth={2.5} fill="url(#elecGrad)" />
                        <Area type="monotone" dataKey="baselineKwh" name="Expected Target (kWh)" stroke="#C8A45D" strokeWidth={2} strokeDasharray="5 5" fill="transparent" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Peak Power Use */}
                <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 flex flex-col h-[380px] shadow-xl justify-between">
                  <div>
                    <h3 className="text-lg font-serif text-accent">Peak Power Draw &amp; Spend</h3>
                    <p className="text-xs text-accent/50">Highest power demand recorded each month</p>
                  </div>
                  <div className="flex-grow my-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={consumptionSeries}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff08" />
                        <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fill: '#E2F0D980', fontSize: 10 }} />
                        <YAxis hide />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#132522', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', fontSize: '11px' }}
                        />
                        <Bar dataKey="peakDemandKw" name="Peak kW" fill="#C8A45D" radius={[4, 4, 0, 0]} barSize={18} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-1.5 text-xs border-t border-white/5 pt-3 tabular-nums">
                    <div className="flex justify-between">
                      <span className="text-accent/55">Nov Peak Demand</span>
                      <span className="font-mono text-gold">{latestMonth.peakDemandKw} kW</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-accent/55">Nov Utility Cost</span>
                      <span className="font-mono text-accent">£{latestMonth.costGbp.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Previews of Room Comfort & Bills */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Room Comfort Snapshot */}
                <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-serif text-accent">Room Comfort Checks</h3>
                    <button onClick={() => handleTabSwitch('environmental')} className="text-xs text-gold hover:underline">
                      View All {siteSensors.length} Rooms →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {siteSensors.slice(0, 4).map(sensor => (
                      <div key={sensor.id} className="p-4 bg-brand-sidebar/40 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-gold">{sensor.sensorCode}</span>
                            <span className="text-xs text-accent">{sensor.zone}</span>
                          </div>
                          <p className="text-[11px] text-accent/55 mt-1 tabular-nums">
                            Temp {sensor.tempC}°C · Humidity {sensor.humidityPct}% · Fresh Air {sensor.co2Ppm} ppm
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={cn(
                            "text-[10px] px-2.5 py-1 rounded-lg",
                            sensor.status === 'Comfortable' ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                          )}>
                            {sensor.status}
                          </span>
                          {sensor.status !== 'Comfortable' && (
                            <button
                              onClick={() => handleCreateRepairJob(sensor)}
                              className="px-2.5 py-1 bg-gold hover:bg-white text-brand-dark rounded-lg text-[10px] uppercase tracking-wider flex items-center gap-1"
                            >
                              <Wrench size={10} />
                              <span>Log Job</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Utility Bills Snapshot (Restricted to FM & Finance) */}
                <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-serif text-accent flex items-center gap-2">
                      <span>Recent Utility Bills</span>
                      {!canViewUtilityBills && <Lock size={14} className="text-amber-300" />}
                    </h3>
                    {canViewUtilityBills && (
                      <button onClick={() => handleTabSwitch('bills')} className="text-xs text-gold hover:underline">
                        Open All Bills →
                      </button>
                    )}
                  </div>
                  {canViewUtilityBills ? (
                    <div className="space-y-3">
                      {siteBills.slice(0, 4).map(bill => (
                        <div key={bill.id} className="p-4 bg-brand-sidebar/40 rounded-xl border border-white/5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] text-accent">{bill.billNumber}</span>
                              <span className="text-xs text-accent/70 truncate">{bill.vendor}</span>
                            </div>
                            <p className="text-[11px] text-accent/50 mt-1 tabular-nums">
                              {bill.meterCode} · Billed {bill.billedUsage.toLocaleString()} vs Meter {bill.meteredUsage.toLocaleString()} {bill.unit}
                            </p>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <p className="text-xs font-mono text-white">£{bill.totalAmountGbp.toLocaleString()}</p>
                            <p className={cn(
                              "text-[10px] mt-0.5",
                              bill.auditStatus === 'Needs Review' ? "text-rose-400" :
                              bill.auditStatus === 'Matched' ? "text-emerald-400" : "text-amber-300"
                            )}>
                              {bill.variancePct > 0 ? `+${bill.variancePct}%` : `${bill.variancePct}%`} · {bill.auditStatus}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 rounded-2xl bg-brand-sidebar/40 border border-white/5 text-center space-y-3">
                      <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center mx-auto">
                        <Lock size={18} />
                      </div>
                      <p className="text-sm font-medium text-accent">
                        Utility Bills Restricted to FM &amp; Finance
                      </p>
                      <p className="text-xs text-accent/55 max-w-sm mx-auto leading-relaxed">
                        Supplier invoices, spend totals, and bill audits can only be viewed when signed in as a Facilities Manager (FM) or Finance account.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Section: Live Scope 1, 2 & 3 Carbon Footprint Summary & Create Analysis CTA */}
              <div className="bg-gradient-to-br from-brand-card to-brand-sidebar border border-[#22C55E]/25 rounded-[2rem] p-6 md:p-8 space-y-6 shadow-xl">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-5">
                  <div className="space-y-1.5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
                      <Leaf size={13} /> Automated Carbon Footprint Summary · {activeSiteLabel}
                    </p>
                    <h3 className="text-2xl font-serif text-accent">
                      Live Scope 1, Scope 2 &amp; Scope 3 Emissions
                    </h3>
                    <p className="text-xs text-accent/60 max-w-2xl">
                      Calculated automatically from your building gas, electricity, cooling, and water meters — plus any company van, travel, or waste specifics you add.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      onClick={() => setShowAddSpecificModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-brand-dark/60 hover:bg-brand-dark border border-white/15 text-accent text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      <span>Add Specifics</span>
                    </button>
                    <button
                      onClick={() => setShowCarbonReportModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                    >
                      <FileText size={14} />
                      <span>Create Report</span>
                    </button>
                    <button
                      onClick={() => {
                        handleTabSwitch('carbon');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2"
                    >
                      <Leaf size={14} />
                      <span>Create Carbon Footprint Analysis</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>

                {/* Live Scope 1, 2 & 3 Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                        <th className="py-3 pr-4">Emission Scope</th>
                        <th className="py-3 px-4 text-right">Automated (Meters)</th>
                        <th className="py-3 px-4 text-right">Added Specifics</th>
                        <th className="py-3 px-4 text-right">Total tCO₂e</th>
                        <th className="py-3 pl-4 text-right">Share of Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {carbonAnalysis.scopeSummaries.map((row) => (
                        <tr key={row.scope} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-4">
                            <p className="text-accent">{row.label}</p>
                            <p className="text-[11px] text-accent/50">{row.plainDescription}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-accent/80 whitespace-nowrap">
                            {row.automatedTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-accent/80 whitespace-nowrap">
                            {row.specificsTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-white whitespace-nowrap">
                            {row.totalTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 pl-4 text-right font-mono text-gold whitespace-nowrap">
                            {row.sharePct}%
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-emerald-500/10 border-t border-emerald-500/30">
                        <td className="py-4 pr-4">
                          <p className="text-sm text-white">Total Building Carbon Footprint (Scope 1 + 2 + 3)</p>
                          <p className="text-[11px] text-emerald-300/80">Updates live as meters or specifics change</p>
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-emerald-200 whitespace-nowrap">
                          {carbonAnalysis.scopeSummaries.reduce((a, r) => a + r.automatedTonnes, 0).toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-emerald-200 whitespace-nowrap">
                          {carbonAnalysis.scopeSummaries.reduce((a, r) => a + r.specificsTonnes, 0).toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-base text-white whitespace-nowrap">
                          {carbonAnalysis.totalTonnes.toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 pl-4 text-right font-mono text-emerald-300 whitespace-nowrap">
                          100%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ROOM COMFORT & AIR QUALITY */}
          {activeTab === 'environmental' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-serif text-accent">Room Comfort &amp; Air Quality</h2>
                  <p className="text-xs text-accent/55">Adjust room temperature targets or log a maintenance job in one click if a room gets warm or stuffy.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {siteSensors.map((sensor) => (
                  <div
                    key={sensor.id}
                    className={cn(
                      "bg-brand-card rounded-[1.75rem] p-6 border space-y-5 transition-all",
                      sensor.status === 'Comfortable' ? "border-white/5" : "border-amber-500/40"
                    )}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-gold uppercase">{sensor.sensorCode}</span>
                        <h4 className="text-base text-accent mt-0.5">{sensor.zone}</h4>
                        <p className="text-[11px] text-accent/45">{sites.find(s => s.id === sensor.siteId)?.name}</p>
                      </div>
                      <span className={cn(
                        "text-[10px] px-2.5 py-1 rounded-lg shrink-0",
                        sensor.status === 'Comfortable' ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/20 text-amber-300"
                      )}>
                        {sensor.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 tabular-nums">
                      <div className="bg-brand-sidebar/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-accent/45 uppercase">Temperature</p>
                        <p className="text-xl font-mono text-white mt-0.5">{sensor.tempC}°C</p>
                        <p className="text-[10px] text-accent/50">Target: {sensor.targetTempC}°C</p>
                      </div>
                      <div className="bg-brand-sidebar/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-accent/45 uppercase">Fresh Air (CO₂)</p>
                        <p className={cn(
                          "text-xl font-mono mt-0.5",
                          sensor.co2Ppm > 1000 ? "text-rose-400" : "text-emerald-300"
                        )}>
                          {sensor.co2Ppm} ppm
                        </p>
                        <p className="text-[10px] text-accent/50">Comfort limit: 1,000 ppm</p>
                      </div>
                      <div className="bg-brand-sidebar/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-accent/45 uppercase">Humidity</p>
                        <p className="text-lg font-mono text-accent mt-0.5">{sensor.humidityPct}%</p>
                      </div>
                      <div className="bg-brand-sidebar/50 p-3 rounded-xl border border-white/5">
                        <p className="text-[10px] text-accent/45 uppercase">Room Occupancy</p>
                        <p className="text-lg font-mono text-accent mt-0.5">{sensor.occupancyPct}% full</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-accent/55">Target Temp:</span>
                        <button
                          onClick={() => adjustSensorTarget(sensor.id, -0.5)}
                          className="px-2 py-1 rounded bg-brand-sidebar hover:bg-white/10 text-xs text-accent"
                        >
                          -0.5°
                        </button>
                        <button
                          onClick={() => adjustSensorTarget(sensor.id, 0.5)}
                          className="px-2 py-1 rounded bg-brand-sidebar hover:bg-white/10 text-xs text-accent"
                        >
                          +0.5°
                        </button>
                      </div>
                      <button
                        onClick={() => handleCreateRepairJob(sensor)}
                        className="px-3 py-1.5 rounded-lg bg-gold hover:bg-white text-brand-dark text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all"
                      >
                        <Wrench size={11} />
                        <span>Log Repair Job</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: METERS & COST BREAKDOWN */}
          {activeTab === 'submetering' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-5">
                  <div>
                    <h2 className="text-xl font-serif text-accent">Meters &amp; Area Cost Breakdown</h2>
                    <p className="text-xs text-accent/55">View live power usage by floor or tenant area, check meter status, and record manual readings.</p>
                  </div>
                  <button
                    onClick={() => setShowAddMeterModal(true)}
                    className="px-4 py-2.5 bg-gold hover:bg-white text-brand-dark rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5 shrink-0"
                  >
                    <Plus size={14} />
                    <span>Add Sub-Meter</span>
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                        <th className="py-3 pr-4">Meter Code</th>
                        <th className="py-3 px-4">Area / Supply</th>
                        <th className="py-3 px-4">Utility</th>
                        <th className="py-3 px-4 text-right">Current Use</th>
                        <th className="py-3 px-4 text-right">Month Total</th>
                        <th className="py-3 px-4 text-right">Share of Bill</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 pl-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 tabular-nums">
                      {siteMeters.map((m) => (
                        <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-4 font-mono text-gold whitespace-nowrap">{m.meterCode}</td>
                          <td className="py-3.5 px-4">
                            <p className="text-accent">{m.name}</p>
                            <p className="text-[11px] text-accent/45">Feed: {m.parentFeed} · {m.zoneOrTenant}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 text-accent/85">
                              {m.utility === 'Electricity' && <Zap size={12} className="text-gold" />}
                              {m.utility === 'Natural Gas' && <Flame size={12} className="text-amber-400" />}
                              {m.utility === 'Water' && <Droplets size={12} className="text-sky-400" />}
                              {m.utility === 'Chilled Water' && <Wind size={12} className="text-emerald-300" />}
                              {m.utility}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-white whitespace-nowrap">
                            {m.liveRate} {m.utility === 'Electricity' ? 'kW' : `${m.unit}/h`}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-accent/85 whitespace-nowrap">
                            {m.periodUsage.toLocaleString()} {m.unit}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <span className="font-mono text-accent">{m.loadPct}% load</span>
                            <span className="text-accent/45 ml-1.5">({m.costAllocationPct}% share)</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px]",
                              m.status === 'Normal' ? "bg-emerald-500/15 text-emerald-300" :
                              m.status === 'High Usage' ? "bg-amber-500/15 text-amber-300" :
                              "bg-rose-500/15 text-rose-300"
                            )}>
                              {m.status}
                            </span>
                          </td>
                          <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                            <button
                              onClick={() => {
                                setShowLogReadingModal(m.id);
                                setNewReadingVal({ usage: String(m.periodUsage), rate: String(m.liveRate) });
                              }}
                              className="px-3 py-1.5 rounded-lg bg-brand-sidebar hover:bg-gold hover:text-brand-dark text-[10px] text-accent transition-all"
                            >
                              Add Reading
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: UTILITY BILLS & CHECKS (Restricted to FM & Finance) */}
          {activeTab === 'bills' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {!canViewUtilityBills ? (
                <div className="bg-brand-card border border-white/10 rounded-[2rem] p-10 md:p-12 text-center space-y-4 shadow-xl">
                  <div className="h-14 w-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center mx-auto">
                    <Lock size={28} />
                  </div>
                  <h2 className="text-2xl font-serif text-accent">
                    Utility Bills Restricted to Facilities Manager &amp; Finance
                  </h2>
                  <p className="text-sm text-accent/65 max-w-xl mx-auto leading-relaxed">
                    Supplier utility bills, billing accounts, unit rates, and invoice approvals contain sensitive financial records and are restricted strictly to authorised{' '}
                    <strong className="text-accent">Facilities Manager (FM)</strong> and{' '}
                    <strong className="text-accent">Finance</strong> accounts.
                  </p>
                </div>
              ) : (
                <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 space-y-6 shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-5">
                  <div>
                    <h2 className="text-xl font-serif text-accent">Utility Bills &amp; Checks</h2>
                    <p className="text-xs text-accent/55">
                      Supplier bills are checked automatically against your meter readings. Anything more than 5% out is flagged for review.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={handleExportBillsCsv}
                      className="px-4 py-2.5 bg-brand-sidebar hover:bg-white/10 border border-white/10 text-accent rounded-xl text-xs flex items-center gap-1.5"
                    >
                      <Download size={14} />
                      <span>Export CSV</span>
                    </button>
                    <button
                      onClick={() => setShowAddBillModal(true)}
                      className="px-4 py-2.5 bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] rounded-xl text-xs uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      <span>Add Utility Bill</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                        <th className="py-3 pr-4">Bill ID / Supplier</th>
                        <th className="py-3 px-4">Meter</th>
                        <th className="py-3 px-4">Billing Dates</th>
                        <th className="py-3 px-4 text-right">Billed vs. Meter</th>
                        <th className="py-3 px-4 text-right">Difference</th>
                        <th className="py-3 px-4 text-right">Total (£)</th>
                        <th className="py-3 px-4">Check Result</th>
                        <th className="py-3 pl-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 tabular-nums">
                      {siteBills.map((b) => (
                        <tr key={b.id} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-4">
                            <p className="font-mono text-gold">{b.billNumber}</p>
                            <p className="text-[11px] text-accent/65">{b.vendor} · {b.accountNumber}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-mono text-accent">{b.meterCode}</p>
                            <p className="text-[10px] text-accent/45">{b.utility}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px] text-accent/70">
                            {b.periodStart} → {b.periodEnd}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono">
                            <p className="text-white">{b.billedUsage.toLocaleString()} {b.unit}</p>
                            <p className="text-[10px] text-accent/45">Meter: {b.meteredUsage.toLocaleString()} {b.unit}</p>
                          </td>
                          <td className={cn(
                            "py-3.5 px-4 text-right font-mono whitespace-nowrap",
                            Math.abs(b.variancePct) > 5 ? "text-rose-400" : "text-emerald-300"
                          )}>
                            {b.variancePct > 0 ? `+${b.variancePct}%` : `${b.variancePct}%`}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-white whitespace-nowrap">
                            £{b.totalAmountGbp.toLocaleString()}
                            <p className="text-[10px] text-accent/45">£{b.unitRateGbp.toFixed(2)}/{b.unit}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px] inline-flex items-center gap-1",
                              b.auditStatus === 'Matched' ? "bg-emerald-500/15 text-emerald-300" :
                              b.auditStatus === 'Needs Review' ? "bg-rose-500/20 text-rose-300" :
                              "bg-amber-500/15 text-amber-300"
                            )}>
                              {b.auditStatus === 'Needs Review' && <AlertTriangle size={10} />}
                              {b.auditStatus}
                            </span>
                            <p className="text-[10px] text-accent/45 mt-0.5">{b.paymentStatus}</p>
                          </td>
                          <td className="py-3.5 pl-4 text-right whitespace-nowrap space-x-2">
                            {b.auditStatus !== 'Matched' ? (
                              <button
                                onClick={() => {
                                  updateBillStatus(b.id, 'Matched', 'Ready to Pay');
                                  notify(`Bill ${b.billNumber} marked Ready to Pay.`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-brand-dark text-[10px] transition-all"
                              >
                                Approve
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  updateBillStatus(b.id, 'Needs Review', 'On Hold');
                                  notify(`Bill ${b.billNumber} placed On Hold for supplier query.`);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500 text-rose-300 hover:text-white text-[10px] transition-all"
                              >
                                Hold Bill
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: CARBON FOOTPRINT ANALYSIS & REPORT */}
          {activeTab === 'carbon' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Top Action Header */}
              <div className="bg-gradient-to-br from-brand-card to-brand-sidebar border border-[#22C55E]/25 rounded-[2rem] p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
                <div className="space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
                    <Leaf size={13} /> Automated Carbon Footprint Analysis · {activeSiteLabel}
                  </p>
                  <h2 className="text-2xl md:text-3xl font-serif text-accent">
                    Scope 1, Scope 2 &amp; Scope 3 Emissions Breakdown
                  </h2>
                  <p className="text-xs md:text-sm text-accent/65 max-w-2xl">
                    Your gas, electricity, cooling, and water meters are calculated automatically into tCO₂e. Add optional specifics (like company vans, waste, or staff travel) and generate a ready-to-share report in one click.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    onClick={() => setShowAddSpecificModal(true)}
                    className="px-4 py-3 rounded-xl bg-brand-dark/60 hover:bg-brand-dark border border-white/15 text-accent text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all"
                  >
                    <Plus size={14} />
                    <span>Add Specifics</span>
                  </button>
                  <button
                    onClick={() => setShowCarbonReportModal(true)}
                    className="px-5 py-3 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all"
                  >
                    <FileText size={14} />
                    <span>Create Report</span>
                  </button>
                </div>
              </div>

              {/* 4 Scope Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 tabular-nums">
                {carbonAnalysis.scopeSummaries.map((s) => (
                  <div key={s.scope} className="bg-brand-card border border-white/5 rounded-2xl p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase tracking-widest text-accent/55">{s.scope}</span>
                      <span className="text-xs font-mono text-gold">{s.sharePct}%</span>
                    </div>
                    <p className="text-3xl font-serif text-white">{s.totalTonnes.toFixed(2)} tCO₂e</p>
                    <p className="text-[11px] text-accent/55 leading-relaxed">{s.plainDescription}</p>
                    <div className="pt-2 border-t border-white/5 flex justify-between text-[10px] text-accent/60">
                      <span>Auto: {s.automatedTonnes.toFixed(2)}t</span>
                      <span>Added: {s.specificsTonnes.toFixed(2)}t</span>
                    </div>
                  </div>
                ))}

                <div className="bg-emerald-500/15 border border-emerald-500/35 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-widest text-emerald-300">Grand Total</span>
                    <Leaf size={15} className="text-emerald-300" />
                  </div>
                  <p className="text-3xl font-serif text-white">{carbonAnalysis.totalTonnes.toFixed(2)} tCO₂e</p>
                  <p className="text-[11px] text-emerald-100/75 leading-relaxed">
                    Combined Scope 1, Scope 2 &amp; Scope 3 footprint for {activeSiteLabel}.
                  </p>
                  <button
                    onClick={() => setShowCarbonReportModal(true)}
                    className="pt-2 text-[11px] text-emerald-300 hover:text-white underline inline-flex items-center gap-1"
                  >
                    <span>Generate Report Summary →</span>
                  </button>
                </div>
              </div>

              {/* Live Summary Table (Scope 1, 2, 3 Totals) */}
              <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 space-y-5 shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-white/5 pb-4">
                  <div>
                    <h3 className="text-lg font-serif text-accent">Live Scope Totals Table</h3>
                    <p className="text-xs text-accent/55">Live breakdown across all three emission scopes</p>
                  </div>
                  {carbonAnalysis.totalTonnes > 0 && (
                    <div className="w-full sm:w-64 h-3 rounded-full overflow-hidden bg-brand-sidebar flex">
                      <div
                        style={{ width: `${carbonAnalysis.scopeSummaries[0].sharePct}%` }}
                        className="bg-amber-400 h-full"
                        title={`Scope 1: ${carbonAnalysis.scopeSummaries[0].sharePct}%`}
                      />
                      <div
                        style={{ width: `${carbonAnalysis.scopeSummaries[1].sharePct}%` }}
                        className="bg-[#22C55E] h-full"
                        title={`Scope 2: ${carbonAnalysis.scopeSummaries[1].sharePct}%`}
                      />
                      <div
                        style={{ width: `${carbonAnalysis.scopeSummaries[2].sharePct}%` }}
                        className="bg-sky-400 h-full"
                        title={`Scope 3: ${carbonAnalysis.scopeSummaries[2].sharePct}%`}
                      />
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                        <th className="py-3 pr-4">Scope</th>
                        <th className="py-3 px-4 text-right">Automated From Meters</th>
                        <th className="py-3 px-4 text-right">User-Added Specifics</th>
                        <th className="py-3 px-4 text-right">Total Emissions (tCO₂e)</th>
                        <th className="py-3 pl-4 text-right">Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {carbonAnalysis.scopeSummaries.map((row) => (
                        <tr key={row.scope} className="hover:bg-white/[0.03] transition-colors">
                          <td className="py-3.5 pr-4">
                            <p className="text-accent">{row.label}</p>
                            <p className="text-[11px] text-accent/50">{row.plainDescription}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-accent/85">
                            {row.automatedTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-accent/85">
                            {row.specificsTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono text-white">
                            {row.totalTonnes.toFixed(2)} tCO₂e
                          </td>
                          <td className="py-3.5 pl-4 text-right font-mono text-gold">
                            {row.sharePct}%
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-emerald-500/10 border-t border-emerald-500/30">
                        <td className="py-4 pr-4 text-sm text-white">
                          Total Carbon Footprint (Scope 1 + Scope 2 + Scope 3)
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-emerald-200">
                          {carbonAnalysis.scopeSummaries.reduce((a, r) => a + r.automatedTonnes, 0).toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-emerald-200">
                          {carbonAnalysis.scopeSummaries.reduce((a, r) => a + r.specificsTonnes, 0).toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 px-4 text-right font-mono text-base text-white">
                          {carbonAnalysis.totalTonnes.toFixed(2)} tCO₂e
                        </td>
                        <td className="py-4 pl-4 text-right font-mono text-emerald-300">
                          100%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Detailed Line Items Table (Automated + User Specifics) */}
              <div className="bg-brand-card border border-white/5 rounded-[2rem] p-6 md:p-8 space-y-5 shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-4">
                  <div>
                    <h3 className="text-lg font-serif text-accent">Detailed Emissions Sources &amp; Specifics</h3>
                    <p className="text-xs text-accent/55">
                      Every automated meter reading and custom activity included in your carbon total.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['All', 'Scope 1', 'Scope 2', 'Scope 3'] as const).map(sc => (
                      <button
                        key={sc}
                        onClick={() => setScopeFilter(sc)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs transition-all",
                          scopeFilter === sc
                            ? "bg-gold text-brand-dark"
                            : "bg-brand-sidebar/60 text-accent/70 hover:text-accent border border-white/5"
                        )}
                      >
                        {sc}
                      </button>
                    ))}
                    <button
                      onClick={() => setShowAddSpecificModal(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs flex items-center gap-1"
                    >
                      <Plus size={13} />
                      <span>Add Specifics</span>
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs tabular-nums">
                    <thead>
                      <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                        <th className="py-3 pr-4">Scope</th>
                        <th className="py-3 px-4">Activity &amp; Building</th>
                        <th className="py-3 px-4">Source</th>
                        <th className="py-3 px-4 text-right">Usage / Amount</th>
                        <th className="py-3 px-4 text-right">tCO₂e</th>
                        <th className="py-3 pl-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {carbonAnalysis.items
                        .filter(i => scopeFilter === 'All' || i.scope === scopeFilter)
                        .map((item) => (
                          <tr key={item.id} className="hover:bg-white/[0.03] transition-colors">
                            <td className="py-3.5 pr-4 whitespace-nowrap">
                              <span className={cn(
                                "px-2.5 py-1 rounded-lg text-[10px]",
                                item.scope === 'Scope 1' ? "bg-amber-500/15 text-amber-300" :
                                item.scope === 'Scope 2' ? "bg-emerald-500/15 text-emerald-300" :
                                "bg-sky-500/15 text-sky-300"
                              )}>
                                {item.scope}
                              </span>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-accent">{item.name}</p>
                              <p className="text-[11px] text-accent/45">{item.siteName} · {item.category}</p>
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={cn(
                                "px-2 py-0.5 rounded text-[10px]",
                                item.sourceType === 'Automated'
                                  ? "bg-emerald-500/10 text-emerald-300"
                                  : "bg-gold/15 text-gold"
                              )}>
                                {item.sourceType}
                              </span>
                              <p className="text-[10px] text-accent/45 mt-0.5">{item.sourceDetail}</p>
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-accent/85 whitespace-nowrap">
                              {item.quantity.toLocaleString()} {item.unit}
                            </td>
                            <td className="py-3.5 px-4 text-right font-mono text-white whitespace-nowrap">
                              {item.tonnesCo2e.toFixed(2)} tCO₂e
                            </td>
                            <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                              {item.sourceType === 'User Specific' ? (
                                <button
                                  onClick={() => {
                                    deleteCarbonSpecific(item.id);
                                    notify(`Removed "${item.name}" from Carbon Footprint Analysis.`);
                                  }}
                                  className="p-1.5 rounded-lg bg-brand-sidebar hover:bg-rose-500/20 text-accent/55 hover:text-rose-300 transition-all"
                                  title="Remove specific item"
                                >
                                  <Trash2 size={14} />
                                </button>
                              ) : (
                                <span className="text-[10px] text-accent/40">Auto-synced</span>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Log Reading Modal */}
      {showLogReadingModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <button onClick={() => setShowLogReadingModal(null)} className="absolute top-4 right-4 p-1.5 bg-white/5 rounded-full text-accent/60 hover:text-white">
              <X size={16} />
            </button>
            <h3 className="text-xl font-serif text-accent">Add Meter Reading</h3>
            <form onSubmit={handleLogReadingSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Period Total Usage</label>
                <input
                  type="number"
                  required
                  value={newReadingVal.usage}
                  onChange={(e) => setNewReadingVal({ ...newReadingVal, usage: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-4 py-2.5 text-xs text-accent font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase tracking-wider text-accent/55">Current Rate</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newReadingVal.rate}
                  onChange={(e) => setNewReadingVal({ ...newReadingVal, rate: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-4 py-2.5 text-xs text-accent font-mono"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowLogReadingModal(null)} className="px-4 py-2 text-xs text-accent/60">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-gold text-brand-dark rounded-xl text-xs uppercase tracking-wider">Save Reading</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Sub-Meter Modal */}
      {showAddMeterModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button onClick={() => setShowAddMeterModal(false)} className="absolute top-4 right-4 p-1.5 bg-white/5 rounded-full text-accent/60 hover:text-white">
              <X size={16} />
            </button>
            <h3 className="text-xl font-serif text-accent">Add Sub-Meter</h3>
            <form onSubmit={handleCreateMeter} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Meter Code (e.g. MTR-EL-09)"
                  value={newMeterForm.meterCode}
                  onChange={(e) => setNewMeterForm({ ...newMeterForm, meterCode: e.target.value })}
                  className="bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                />
                <select
                  value={newMeterForm.utility}
                  onChange={(e) => {
                    const util = e.target.value as UtilityType;
                    const unit = util === 'Electricity' ? 'kWh' : util === 'Chilled Water' ? 'kWht' : 'm³';
                    setNewMeterForm({ ...newMeterForm, utility: util, unit });
                  }}
                  className="bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                >
                  <option value="Electricity">Electricity (kWh)</option>
                  <option value="Natural Gas">Natural Gas (m³)</option>
                  <option value="Chilled Water">Chilled Water (kWht)</option>
                  <option value="Water">Water (m³)</option>
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Meter Name (e.g. Floor 6 Kitchen & Café)"
                value={newMeterForm.name}
                onChange={(e) => setNewMeterForm({ ...newMeterForm, name: e.target.value })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Area or Tenant"
                  value={newMeterForm.zoneOrTenant}
                  onChange={(e) => setNewMeterForm({ ...newMeterForm, zoneOrTenant: e.target.value })}
                  className="bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
                <select
                  value={newMeterForm.siteId}
                  onChange={(e) => setNewMeterForm({ ...newMeterForm, siteId: e.target.value })}
                  className="bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                >
                  {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddMeterModal(false)} className="px-4 py-2 text-xs text-accent/60">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-gold text-brand-dark rounded-xl text-xs uppercase tracking-wider">Save Meter</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Utility Bill Modal */}
      {showAddBillModal && canViewUtilityBills && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
            <button onClick={() => setShowAddBillModal(false)} className="absolute top-4 right-4 p-1.5 bg-white/5 rounded-full text-accent/60 hover:text-white">
              <X size={16} />
            </button>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-emerald-400">Automatic Bill Check</p>
              <h3 className="text-xl font-serif text-accent mt-1">Add Utility Bill</h3>
            </div>
            <form onSubmit={handleCreateBill} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Supplier</label>
                  <input
                    type="text"
                    required
                    value={newBillForm.vendor}
                    onChange={(e) => setNewBillForm({ ...newBillForm, vendor: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Linked Meter</label>
                  <select
                    value={newBillForm.meterCode}
                    onChange={(e) => {
                      const m = subMeters.find(sm => sm.meterCode === e.target.value);
                      setNewBillForm({
                        ...newBillForm,
                        meterCode: e.target.value,
                        utility: m ? m.utility : newBillForm.utility,
                        siteId: m ? m.siteId : newBillForm.siteId
                      });
                    }}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  >
                    {subMeters.map(m => (
                      <option key={m.id} value={m.meterCode}>{m.meterCode} ({m.utility})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Billed Usage</label>
                  <input
                    type="number"
                    required
                    value={newBillForm.billedUsage}
                    onChange={(e) => setNewBillForm({ ...newBillForm, billedUsage: Number(e.target.value) })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Total Bill (£)</label>
                  <input
                    type="number"
                    required
                    value={newBillForm.totalAmountGbp}
                    onChange={(e) => setNewBillForm({ ...newBillForm, totalAmountGbp: Number(e.target.value) })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Period Start</label>
                  <input
                    type="date"
                    value={newBillForm.periodStart}
                    onChange={(e) => setNewBillForm({ ...newBillForm, periodStart: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase text-accent/50">Period End</label>
                  <input
                    type="date"
                    value={newBillForm.periodEnd}
                    onChange={(e) => setNewBillForm({ ...newBillForm, periodEnd: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono"
                  />
                </div>
              </div>
              <p className="text-[11px] text-accent/55">
                EcoLogic automatically compares your bill with your meter reading and highlights differences over 5%.
              </p>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowAddBillModal(false)} className="px-4 py-2 text-xs text-accent/60">Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-[#22C55E] text-white rounded-xl text-xs uppercase tracking-wider">Check &amp; Save Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Carbon Specifics Modal */}
      <AddCarbonSpecificModal
        isOpen={showAddSpecificModal}
        onClose={() => setShowAddSpecificModal(false)}
        sites={sites}
        selectedSiteId={selectedSiteId}
        onAddSpecific={(input) => {
          const added = addCarbonSpecific(input);
          notify(`Added "${added.name}" to ${added.scope}. Live Carbon Footprint table updated.`);
        }}
      />

      {/* Carbon Footprint Report Preview & Download Modal */}
      <CarbonReportModal
        isOpen={showCarbonReportModal}
        onClose={() => setShowCarbonReportModal(false)}
        analysis={carbonAnalysis}
        siteLabel={activeSiteLabel}
        onNotify={notify}
      />
    </div>
  );
}
