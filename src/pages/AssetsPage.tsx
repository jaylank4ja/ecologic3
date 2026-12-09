import React, { useState } from 'react';
import {
  Search,
  Cpu,
  Wrench,
  CheckCircle2,
  ShieldCheck,
  Calendar,
  MapPin
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { BuildingAsset, TradeCategory } from '../types';

export default function AssetsPage() {
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    assets,
    engineers,
    workOrders,
    addWorkOrder
  } = useCafmEms();

  const [searchQuery, setSearchQuery] = useState('');
  const [tradeFilter, setTradeFilter] = useState<'All' | TradeCategory>('All');
  const [conditionFilter, setConditionFilter] = useState<'All' | BuildingAsset['condition']>('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const filteredAssets = assets.filter((asset) => {
    if (selectedSiteId !== 'all' && asset.siteId !== selectedSiteId) return false;
    if (tradeFilter !== 'All' && asset.category !== tradeFilter) return false;
    if (conditionFilter !== 'All' && asset.condition !== conditionFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        asset.tag.toLowerCase().includes(q) ||
        asset.name.toLowerCase().includes(q) ||
        asset.manufacturer.toLowerCase().includes(q) ||
        asset.zone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleLogAssetJob = (asset: BuildingAsset) => {
    const matchedEngineer = engineers.find(e => e.trade === asset.category) || engineers[0];
    const created = addWorkOrder({
      siteId: asset.siteId,
      title: `Equipment Check & Service: ${asset.tag} (${asset.name})`,
      description: `Created from Equipment List (${asset.condition} · Health ${asset.healthScore}%). Maker: ${asset.manufacturer}. Next scheduled check: ${asset.nextPpmDate}.`,
      zone: asset.zone,
      assetTag: asset.tag,
      category: asset.category,
      type: asset.condition === 'Needs Attention' ? 'Repair' : 'Planned Check',
      priority: asset.condition === 'Needs Attention' ? 'High' : 'Medium',
      assigneeId: matchedEngineer.id,
      reportedBy: 'Equipment Health Check'
    });
    notify(`Logged ${created.id} for ${asset.tag} and assigned to ${created.assigneeName}.`);
  };

  const avgHealth = assets.length
    ? Math.round(assets.reduce((sum, a) => sum + a.healthScore, 0) / assets.length)
    : 90;

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-5 flex-grow min-w-0">
            <h2 className="text-lg font-serif whitespace-nowrap">
              Equipment List
            </h2>
            <div className="relative max-w-md w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/35" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search equipment tag, brand, room..."
                className="w-full bg-brand-card border border-white/10 rounded-full py-2 pl-11 pr-4 text-xs text-accent focus:outline-none focus:ring-1 focus:ring-gold/40 placeholder:text-accent/30"
              />
            </div>
          </div>

          <select
            value={selectedSiteId}
            onChange={(e) => setSelectedSiteId(e.target.value)}
            aria-label="Filter building"
            className="bg-brand-card border border-white/10 text-accent text-xs py-2 px-4 rounded-xl focus:outline-none cursor-pointer shrink-0"
          >
            <option value="all" className="bg-brand-sidebar">All Buildings</option>
            {sites.map(s => (
              <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
            ))}
          </select>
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

          {/* Header Summary */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Building Equipment &amp; Warranties</p>
              <h1 className="text-3xl font-serif text-accent">
                Heating, Power &amp; <span className="text-accent/65">Key Equipment</span>
              </h1>
              <p className="text-xs text-accent/55">
                Keep track of equipment condition, warranty dates, upcoming checks, and log repair requests in one click.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 tabular-nums">
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Tracked Items</p>
                <p className="text-xl font-serif text-accent">{filteredAssets.length}</p>
              </div>
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Avg Health</p>
                <p className="text-xl font-serif text-emerald-300">{avgHealth}%</p>
              </div>
              <div className="bg-brand-card px-4 py-3 rounded-2xl border border-white/5">
                <p className="text-[9px] uppercase tracking-widest text-accent/45">Needs Attention</p>
                <p className="text-xl font-serif text-amber-300">
                  {assets.filter(a => a.condition === 'Needs Attention').length}
                </p>
              </div>
            </div>
          </div>

          {/* Filter Strip */}
          <div className="bg-brand-card border border-white/5 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {(['All', 'Good', 'Fair', 'Needs Attention'] as const).map(cond => (
                <button
                  key={cond}
                  onClick={() => setConditionFilter(cond)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs transition-all",
                    conditionFilter === cond
                      ? "bg-gold text-brand-dark"
                      : "bg-brand-sidebar/60 text-accent/70 hover:text-accent border border-white/5"
                  )}
                >
                  {cond}
                </button>
              ))}
            </div>

            <select
              value={tradeFilter}
              onChange={(e) => setTradeFilter(e.target.value as any)}
              aria-label="Filter by category"
              className="bg-brand-sidebar border border-white/10 rounded-xl px-3 py-1.5 text-xs text-accent focus:outline-none"
            >
              <option value="All">All Equipment Categories</option>
              <option value="Heating & Cooling">Heating &amp; Cooling</option>
              <option value="Electrical">Electrical</option>
              <option value="Plumbing">Plumbing</option>
              <option value="Fire Safety">Fire Safety</option>
              <option value="Building Controls">Building Controls</option>
            </select>
          </div>

          {/* Equipment Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAssets.map((asset) => {
              const linkedJobs = workOrders.filter(w => w.assetTag === asset.tag && w.status !== 'Completed').length;
              const siteName = sites.find(s => s.id === asset.siteId)?.name;

              return (
                <div
                  key={asset.id}
                  className={cn(
                    "bg-brand-card rounded-[1.75rem] p-6 border flex flex-col justify-between gap-5 transition-all shadow-lg",
                    asset.condition === 'Needs Attention' ? "border-amber-500/40" : "border-white/5 hover:border-gold/25"
                  )}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] text-gold">{asset.tag}</span>
                        <h3 className="text-base text-accent mt-0.5 leading-snug">{asset.name}</h3>
                        <p className="text-[11px] text-accent/50 mt-0.5">{asset.manufacturer} · {asset.category}</p>
                      </div>
                      <span className={cn(
                        "text-[10px] px-2.5 py-1 rounded-lg shrink-0",
                        asset.condition === 'Good' ? "bg-emerald-500/15 text-emerald-300" :
                        asset.condition === 'Fair' ? "bg-sky-500/15 text-sky-300" :
                        "bg-amber-500/20 text-amber-300"
                      )}>
                        {asset.condition}
                      </span>
                    </div>

                    <div className="text-[11px] text-accent/65 flex items-center gap-1.5">
                      <MapPin size={12} className="text-gold shrink-0" />
                      <span className="truncate">{siteName} · {asset.zone}</span>
                    </div>

                    {/* Health Score Bar */}
                    <div className="space-y-1.5 tabular-nums">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-accent/50">Equipment Health</span>
                        <span className={cn(
                          "font-mono",
                          asset.healthScore >= 85 ? "text-emerald-300" :
                          asset.healthScore >= 75 ? "text-sky-300" : "text-amber-300"
                        )}>
                          {asset.healthScore}%
                        </span>
                      </div>
                      <div className="h-2 bg-brand-sidebar rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            asset.healthScore >= 85 ? "bg-[#22C55E]" :
                            asset.healthScore >= 75 ? "bg-sky-400" : "bg-amber-400"
                          )}
                          style={{ width: `${asset.healthScore}%` }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-[11px] tabular-nums">
                      <div className="bg-brand-sidebar/45 p-2.5 rounded-xl border border-white/5">
                        <p className="text-[9px] uppercase text-accent/40 flex items-center gap-1">
                          <Calendar size={10} /> Next Check
                        </p>
                        <p className="font-mono text-accent mt-0.5">{asset.nextPpmDate}</p>
                      </div>
                      <div className="bg-brand-sidebar/45 p-2.5 rounded-xl border border-white/5">
                        <p className="text-[9px] uppercase text-accent/40 flex items-center gap-1">
                          <ShieldCheck size={10} /> Warranty
                        </p>
                        <p className="font-mono text-accent mt-0.5">{asset.warrantyUntil}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-accent/55 tabular-nums flex items-center gap-1.5">
                      <Cpu size={12} className="text-secondary" />
                      <span>{linkedJobs} active {linkedJobs === 1 ? 'job' : 'jobs'}</span>
                    </span>
                    <button
                      onClick={() => handleLogAssetJob(asset)}
                      className="px-3.5 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-[10px] uppercase tracking-wider flex items-center gap-1.5 transition-all"
                    >
                      <Wrench size={11} />
                      <span>Log Job</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
}
