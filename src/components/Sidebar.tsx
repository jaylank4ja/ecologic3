import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Wrench,
  Cpu,
  CalendarClock,
  FolderKanban,
  CalendarDays,
  ClipboardCheck,
  Zap,
  Thermometer,
  Gauge,
  Receipt,
  Mail,
  Settings,
  HelpCircle,
  Menu,
  X,
  LogOut,
  Leaf,
  ShieldCheck,
  ClipboardList,
  AlertTriangle,
  FlaskConical,
  FileText,
  FolderLock,
  Accessibility,
  Lock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';

interface NavItemProps {
  to: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
  badgeTone?: 'amber' | 'red';
  restricted?: boolean;
  isActive: boolean;
}

const NavItem = ({ to, label, icon, badge, badgeTone = 'amber', restricted, isActive }: NavItemProps) => (
  <Link
    to={to}
    className={cn(
      "flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-all group whitespace-nowrap",
      isActive
        ? "bg-brand-card text-accent shadow-lg border border-white/10"
        : "text-accent/70 hover:text-accent hover:bg-white/5"
    )}
  >
    <div className={cn(
      "p-1.5 rounded-md transition-colors shrink-0",
      isActive ? "text-gold" : "text-accent/45 group-hover:text-accent"
    )}>
      {icon}
    </div>
    <span className="flex-grow font-medium text-sm truncate">{label}</span>
    {restricted && (
      <Lock size={13} className="text-amber-300/80 shrink-0" />
    )}
    {badge !== undefined && badge > 0 && (
      <span className={cn(
        "text-white text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[22px] text-center tabular-nums shrink-0",
        badgeTone === 'red' ? "bg-rose-600" : "bg-[#C8A45D] text-[#113023]"
      )}>
        {badge}
      </span>
    )}
  </Link>
);

const NavSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="mt-6">
    <p className="px-4 text-[10px] font-medium uppercase tracking-[0.2em] text-accent/40 mb-2">
      {title}
    </p>
    <div className="space-y-1">
      {children}
    </div>
  </div>
);

export default function Sidebar() {
  const { profile, logout } = useAuth() as any;
  const {
    workOrders,
    notifications,
    engineers,
    sites,
    activeMemberId,
    updateMemberPresence,
    signOutTeamMember,
    hsPortalRole,
    setHsPortalRole
  } = useCafmEms();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const openJobsCount = workOrders.filter(w => w.status !== 'Completed').length;
  const unreadNotifsCount = notifications.filter(n => !n.read).length;
  const isEmsRoute = location.pathname.startsWith('/ems');
  const isSafetyRoute = location.pathname.startsWith('/health-safety');
  const isCafmRoute = !isEmsRoute && !isSafetyRoute;
  const isStaffOpenAccess = isSafetyRoute && hsPortalRole === 'staff';

  const activeMember = engineers.find(e => e.id === activeMemberId) || null;
  const activeSiteName = activeMember?.siteId
    ? sites.find(s => s.id === activeMember.siteId)?.name
    : undefined;

  const toggleSidebar = () => setIsOpen(!isOpen);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 pb-3">
        <Link to="/" className="flex items-center space-x-3 group" onClick={() => setIsOpen(false)}>
          <div className="bg-primary text-white p-1.5 rounded-lg group-hover:rotate-6 transition-transform shadow-sm flex-shrink-0">
            <Building2 size={18} />
          </div>
          <div>
            <h1 className="text-xl font-medium tracking-tight text-accent">
              Eco<span className="text-secondary">Logic</span>
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-accent/45">
              CAFM · EMS · Health &amp; Safety
            </p>
          </div>
        </Link>

        {isStaffOpenAccess ? (
          <div className="mt-5 px-3 py-2 bg-brand-dark/60 rounded-xl border border-white/10 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
              H&amp;S Open Access
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
        ) : (
          <div className="mt-5 p-1 bg-brand-dark/60 rounded-xl border border-white/10 grid grid-cols-3 gap-1">
            <Link
              to="/demo-dashboard"
              onClick={() => setIsOpen(false)}
              className={cn(
                "py-2 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all whitespace-nowrap",
                isCafmRoute
                  ? "bg-gold text-[#113023] shadow-sm"
                  : "text-accent/70 hover:text-accent hover:bg-white/5"
              )}
            >
              CAFM
            </Link>
            <Link
              to="/ems"
              onClick={() => setIsOpen(false)}
              className={cn(
                "py-2 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all whitespace-nowrap",
                isEmsRoute
                  ? "bg-[#22C55E] text-white shadow-sm"
                  : "text-accent/70 hover:text-accent hover:bg-white/5"
              )}
            >
              EMS
            </Link>
            <Link
              to="/health-safety"
              onClick={() => setIsOpen(false)}
              className={cn(
                "py-2 px-1.5 rounded-lg text-[10px] font-bold text-center transition-all whitespace-nowrap",
                isSafetyRoute
                  ? "bg-sky-400 text-[#113023] shadow-sm"
                  : "text-accent/70 hover:text-accent hover:bg-white/5"
              )}
            >
              H&amp;S
            </Link>
          </div>
        )}
      </div>

      <nav className="flex-grow px-4 pb-8 overflow-y-auto no-scrollbar">
        {!isStaffOpenAccess && (
        <>
        <NavSection title="Building Maintenance">
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/demo-dashboard"
              label="Overview"
              icon={<LayoutDashboard size={17} />}
              isActive={location.pathname === '/demo-dashboard' || location.pathname === '/dashboard'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/work-orders"
              label="Maintenance Jobs"
              icon={<Wrench size={17} />}
              badge={openJobsCount}
              isActive={location.pathname === '/work-orders'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/projects"
              label="Projects & Tasks"
              icon={<FolderKanban size={17} />}
              isActive={location.pathname.startsWith('/projects')}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/schedule"
              label="Events Schedule"
              icon={<CalendarDays size={17} />}
              isActive={location.pathname === '/schedule'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/my-tasks"
              label="Assigned List"
              icon={<ClipboardCheck size={17} />}
              badge={unreadNotifsCount}
              isActive={location.pathname === '/my-tasks'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/assets"
              label="Equipment List"
              icon={<Cpu size={17} />}
              isActive={location.pathname === '/assets'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ppm"
              label="Routine Checks & Team"
              icon={<CalendarClock size={17} />}
              isActive={location.pathname === '/ppm'}
            />
          </div>
        </NavSection>

        <NavSection title="Energy & Bills">
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ems"
              label="Energy Overview"
              icon={<Zap size={17} />}
              isActive={location.pathname === '/ems'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ems/environmental"
              label="Room Comfort & Air"
              icon={<Thermometer size={17} />}
              isActive={location.pathname === '/ems/environmental'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ems/sub-metering"
              label="Meters & Usage"
              icon={<Gauge size={17} />}
              isActive={location.pathname === '/ems/sub-metering'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ems/utility-bills"
              label="Utility Bills (FM & Finance)"
              icon={<Receipt size={17} />}
              restricted
              isActive={location.pathname === '/ems/utility-bills'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/ems/carbon-footprint"
              label="Carbon Footprint"
              icon={<Leaf size={17} />}
              isActive={location.pathname === '/ems/carbon-footprint'}
            />
          </div>
        </NavSection>

        </>
        )}

        <NavSection title="Health & Safety">
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/health-safety"
              label={isStaffOpenAccess ? "Report H&S Incident" : "H&S Open Access Portal"}
              icon={<ShieldCheck size={17} />}
              isActive={location.pathname === '/health-safety'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/health-safety/documents"
              label="Policies & Documents"
              icon={<FileText size={17} />}
              isActive={location.pathname === '/health-safety/documents'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/health-safety/risk-assessments"
              label={isStaffOpenAccess ? "DSE Workstation Assessments" : "Risk Assessments & DSE"}
              icon={<ClipboardList size={17} />}
              isActive={location.pathname === '/health-safety/risk-assessments'}
            />
          </div>
          {!isStaffOpenAccess && (
            <>
              <div onClick={() => setIsOpen(false)}>
                <NavItem
                  to="/health-safety/permits"
                  label="RAMS"
                  icon={<AlertTriangle size={17} />}
                  isActive={location.pathname === '/health-safety/permits'}
                />
              </div>
              <div onClick={() => setIsOpen(false)}>
                <NavItem
                  to="/health-safety/incidents"
                  label="Accident & Incidents"
                  icon={<AlertTriangle size={17} />}
                  isActive={location.pathname === '/health-safety/incidents'}
                />
              </div>
              <div onClick={() => setIsOpen(false)}>
                <NavItem
                  to="/health-safety/coshh"
                  label="COSHH Assessments"
                  icon={<FlaskConical size={17} />}
                  isActive={location.pathname === '/health-safety/coshh'}
                />
              </div>
              <div onClick={() => setIsOpen(false)}>
                <NavItem
                  to="/health-safety/peeps"
                  label="PEEPs (H&S & FM)"
                  icon={<Accessibility size={17} />}
                  isActive={location.pathname === '/health-safety/peeps'}
                />
              </div>
              <div onClick={() => setIsOpen(false)}>
                <NavItem
                  to="/health-safety/cdm"
                  label="CDM Bank (H&S Mgr)"
                  icon={<FolderLock size={17} />}
                  isActive={location.pathname === '/health-safety/cdm'}
                />
              </div>
            </>
          )}
        </NavSection>

        {!isStaffOpenAccess && (

        <NavSection title="Team & Account">
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/messages"
              label="Team Updates"
              icon={<Mail size={17} />}
              isActive={location.pathname === '/messages'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/settings"
              label="Settings"
              icon={<Settings size={17} />}
              isActive={location.pathname === '/settings'}
            />
          </div>
          <div onClick={() => setIsOpen(false)}>
            <NavItem
              to="/help"
              label="Help & Email"
              icon={<HelpCircle size={17} />}
              isActive={location.pathname === '/help'}
            />
          </div>
        </NavSection>
        )}
      </nav>

      {/* Bottom Profile Card + Live Active Status */}
      <div className="p-4 bg-white/5 border-t border-white/5 mt-auto space-y-2.5">
        {isStaffOpenAccess ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="min-w-0">
              <p className="text-xs font-medium text-accent truncate">Staff Open Access</p>
              <p className="text-[10px] text-accent/55 truncate">Sign in for full workspace</p>
            </div>
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-[11px] font-semibold whitespace-nowrap transition-all shrink-0"
            >
              Sign In
            </Link>
          </div>
        ) : (
        <>
        {activeMember && (
          <div className="px-2.5 py-2 rounded-xl bg-brand-dark/60 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-300">
                <span className={cn(
                  "h-2 w-2 rounded-full",
                  activeMember.availability === 'On Site' ? "bg-emerald-400 animate-pulse" : "bg-slate-400"
                )} />
                {activeMember.department || 'Maintenance'} · {activeMember.availability}
              </span>
              {activeMember.checkedInAt && (
                <span className="text-[9px] text-accent/45 font-mono">{activeMember.checkedInAt}</span>
              )}
            </div>
            <select
              value={activeMember.availability}
              onChange={(e) => updateMemberPresence(activeMember.id, e.target.value as any)}
              aria-label="Update your active status"
              className="w-full bg-brand-card border border-white/10 rounded-lg px-2 py-1 text-[10px] text-accent focus:outline-none cursor-pointer"
            >
              <option value="On Site">On Site</option>
              <option value="Away">Away</option>
            </select>
            {activeSiteName && (
              <p className="text-[9px] text-accent/50 truncate">Checked in at {activeSiteName}</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between px-3 py-1.5">
          <div className="flex items-center space-x-3 min-w-0 flex-grow">
            <div className="w-10 h-10 rounded-xl border border-gold/40 flex-shrink-0 bg-brand-card flex items-center justify-center text-gold font-medium text-sm relative">
              {((activeMember?.name || profile?.fullName) || 'FM').split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
              {activeMember && activeMember.availability === 'On Site' && (
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-400 border-2 border-brand-sidebar" />
              )}
            </div>
            <div className="min-w-0 flex-grow text-left">
              <p className="text-sm font-medium truncate text-accent">
                {activeMember?.name || profile?.fullName || profile?.full_name || 'Estate Director'}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-accent/45 font-bold truncate">
                {activeMember ? `${activeMember.department || 'Maintenance'} · ${activeMember.availability}` : (profile?.companyName || 'Meridian Portfolio Demo')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setHsPortalRole('staff');
              signOutTeamMember();
              logout().catch((err: any) => console.error("Sign out failed:", err));
            }}
            className="p-2 text-accent/45 hover:text-red-400 hover:bg-white/5 rounded-xl transition-all cursor-pointer flex-shrink-0 ml-2"
            title="Exit Demo / Sign Out"
          >
            <LogOut size={17} />
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Toggle */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-brand-sidebar border-b border-white/10 flex items-center justify-between px-4 z-50">
        <Link to="/" className="flex items-center space-x-2.5">
          <div className="bg-primary text-white p-1.5 rounded-lg shadow-sm">
            <Building2 size={17} />
          </div>
          <h1 className="text-lg font-serif font-bold tracking-tight text-accent">
            Eco<span className="text-secondary">Logic</span>
          </h1>
        </Link>
        <div className="flex items-center gap-1.5">
          {isStaffOpenAccess ? (
            <Link
              to="/login"
              className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-[#22C55E] text-white"
            >
              Sign In
            </Link>
          ) : (
            <>
              <Link
                to="/demo-dashboard"
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-[10px] font-bold",
                  isCafmRoute ? "bg-gold text-[#113023]" : "bg-white/10 text-accent"
                )}
              >
                CAFM
              </Link>
              <Link
                to="/ems"
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-[10px] font-bold",
                  isEmsRoute ? "bg-[#22C55E] text-white" : "bg-white/10 text-accent"
                )}
              >
                EMS
              </Link>
              <Link
                to="/health-safety"
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-[10px] font-bold",
                  isSafetyRoute ? "bg-sky-400 text-[#113023]" : "bg-white/10 text-accent"
                )}
              >
                H&amp;S
              </Link>
            </>
          )}
          <button
            onClick={toggleSidebar}
            aria-label="Open navigation"
            className="p-2 text-accent/75 hover:text-accent bg-white/5 rounded-xl border border-white/10 transition-all"
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Slide-over */}
      <div className={cn(
        "lg:hidden fixed inset-0 z-[51] transition-opacity duration-300",
        isOpen ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div
          onClick={() => setIsOpen(false)}
          className="absolute inset-0 bg-brand-dark/80 backdrop-blur-sm"
        />
        <aside
          className={cn(
            "absolute left-0 top-0 bottom-0 w-72 bg-brand-sidebar border-r border-white/10 pt-2 transition-transform duration-300 ease-in-out",
            isOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <SidebarContent />
        </aside>
      </div>

      {/* Desktop Sidebar */}
      <aside className="w-72 bg-brand-sidebar text-accent hidden lg:flex flex-col fixed h-full border-r border-white/5 overflow-y-auto no-scrollbar z-40">
        <SidebarContent />
      </aside>
    </>
  );
}
