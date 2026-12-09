import { Link } from 'react-router-dom';
import { Wrench, Zap, Gauge, Receipt, CalendarCheck, FolderKanban } from 'lucide-react';

export default function Features() {
  const allFeatures = [
    {
      title: 'Maintenance Job Logging',
      desc: 'Log building repairs and planned checks in seconds, set clear priorities, and assign jobs to internal staff or outside contractors.',
      icon: <Wrench />
    },
    {
      title: 'Projects & Team Tasks',
      desc: 'Create dedicated projects for Maintenance, Cleaning, External Contractors, and Events—add members and track every task clearly.',
      icon: <FolderKanban />
    },
    {
      title: 'Events Schedule & Crew Alerts',
      desc: 'Add key calendar events like concerts or conferences, assign staff to tasks like moving furniture, and send instant notifications.',
      icon: <CalendarCheck />
    },
    {
      title: 'Room Comfort Monitoring',
      desc: 'Check temperature, humidity, and air freshness across every room and raise a maintenance ticket in one click if comfort drops.',
      icon: <Gauge />
    },
    {
      title: 'Sub-Metering & Usage',
      desc: 'Monitor electricity, gas, water, and cooling meters side by side across main plant rooms, kitchens, lounges, and tenant areas.',
      icon: <Zap />
    },
    {
      title: 'Utility Bill Checking',
      desc: 'Compare supplier invoices directly against your meter readings so overcharges or unusual spikes stand out before you pay.',
      icon: <Receipt />
    },
  ];

  return (
    <div className="min-h-screen bg-brand-dark text-[#113023] overflow-hidden">

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 overflow-hidden bg-gradient-to-b from-[#DBEFE5] to-brand-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 relative z-10 text-center">
          <p className="text-[11px] text-[#1B4432]/75 uppercase tracking-[0.2em]">
            Everything Your Building Team Needs
          </p>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-serif text-[#113023] leading-tight" style={{ textWrap: 'balance' }}>
            One simple place for <br />
            <span className="text-[#22C55E] drop-shadow-sm">maintenance, events, and energy.</span>
          </h1>

          <p className="text-sm md:text-base text-[#113023]/95 max-w-2xl mx-auto leading-relaxed">
            <strong>EcoLogic</strong> brings day-to-day repairs, team projects, upcoming event staffing, equipment history, and utility bill checks together without technical clutter.
          </p>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="bg-white py-24 border-y border-slate-200/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
            {allFeatures.map((f) => (
              <div
                key={f.title}
                className="p-10 bg-brand-dark/25 border border-brand-card hover:border-gold/40 transition-all rounded-[2.5rem] space-y-6 hover:shadow-2xl duration-300 group"
              >
                <div className="h-16 w-16 bg-primary/15 rounded-2xl flex items-center justify-center text-primary group-hover:bg-[#1B4432] group-hover:text-white transition-colors">
                  {f.icon}
                </div>
                <h3 className="text-2xl font-serif text-[#113023]">{f.title}</h3>
                <p className="text-[#113023]/85 leading-relaxed text-sm">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spotlight 1: Light Green matching Hero */}
      <section className="py-24 bg-gradient-to-b from-[#DBEFE5] to-brand-dark border-b border-slate-200/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-20">
            <div className="lg:w-1/2 space-y-8">
              <span className="text-[11px] text-[#22C55E] uppercase tracking-wider">
                01 · Jobs, Projects &amp; Event Staffing
              </span>
              <h2 className="text-4xl lg:text-5xl font-serif text-[#113023] leading-tight">
                Keep every team member aligned from one Assigned List.
              </h2>
              <p className="text-base text-[#113023]/90 leading-relaxed">
                Organize work by Maintenance, Cleaning, External Contractors, or upcoming venue events. Assign staff to move furniture or inspect rooms before concerts, send automatic notifications, and view all tasks in one place.
              </p>
              <div className="space-y-4">
                {['Clear Urgent-to-Low job priorities', 'Projects with assigned members & tasks', 'Calendar events with crew notifications'].map(t => (
                  <div key={t} className="flex items-center space-x-3 text-[#113023]">
                    <Zap size={18} className="text-[#22C55E]" />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:w-1/2 p-4 bg-white/60 rounded-[3rem] border border-[#1B4432]/15 shadow-inner w-full">
              <img
                src="/src/assets/images/cafm_work_order_dispatch_1795430289482.jpg"
                className="rounded-[2.5rem] shadow-2xl w-full object-cover aspect-[4/3]"
                alt="Facilities technician inspecting building equipment with tablet"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature Detail Spotlights 2 & 3 + CTA */}
      <section className="bg-white py-24 border-b border-slate-200/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-32">
            {/* Spotlight 2 */}
            <div className="flex flex-col lg:flex-row-reverse items-center gap-20">
              <div className="lg:w-1/2 space-y-8">
                <span className="text-[11px] text-[#22C55E] uppercase tracking-wider">
                  02 · Sub-Metering &amp; Utility Bill Checking
                </span>
                <h2 className="text-4xl lg:text-5xl font-serif text-[#113023] leading-tight">
                  Spot meter spikes and billing errors early.
                </h2>
                <p className="text-base text-[#113023]/90 leading-relaxed">
                  Track electricity, gas, water, and cooling across individual meters. Compare every supplier invoice against your recorded meter totals before approving payment.
                </p>
                <div className="space-y-4">
                  {['Electricity, gas, water & chilled water tracking', 'Automatic bill checks highlighting differences', 'Easy CSV reports for finance teams'].map(t => (
                    <div key={t} className="flex items-center space-x-3 text-[#113023]">
                      <Zap size={18} className="text-[#22C55E]" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:w-1/2 p-4 bg-[#DBEFE5]/40 rounded-[3rem] border border-[#DBEFE5] shadow-inner w-full">
                <img
                  src="/src/assets/images/ems_sub_metering_panel_1795430289087.jpg"
                  className="rounded-[2.5rem] shadow-2xl w-full object-cover aspect-[4/3]"
                  alt="Building electrical sub-metering panel"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Spotlight 3 */}
            <div className="flex flex-col lg:flex-row items-center gap-20">
              <div className="lg:w-1/2 space-y-8">
                <span className="text-[11px] text-[#22C55E] uppercase tracking-wider">
                  03 · Room Comfort &amp; Building Health
                </span>
                <h2 className="text-4xl lg:text-5xl font-serif text-[#113023] leading-tight">
                  Turn room comfort checks directly into quick repairs.
                </h2>
                <p className="text-base text-[#113023]/90 leading-relaxed">
                  Keep tabs on temperature, humidity, and fresh air across offices, lobbies, and plant rooms—and raise a maintenance ticket in one click whenever a space gets warm or stuffy.
                </p>
                <div className="space-y-4">
                  {['Plain-English comfort status badges', 'Instant repair job creation from Energy Monitor', 'Full building equipment & warranty history'].map(t => (
                    <div key={t} className="flex items-center space-x-3 text-[#113023]">
                      <Zap size={18} className="text-[#22C55E]" />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:w-1/2 p-4 bg-[#DBEFE5]/40 rounded-[3rem] border border-[#DBEFE5] shadow-inner w-full">
                <img
                  src="/src/assets/images/smart_building_exterior_1795430289416.jpg"
                  className="rounded-[2.5rem] shadow-2xl w-full object-cover aspect-[4/3]"
                  alt="Modern commercial building exterior"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-32 bg-[#1F4E3E] rounded-[3rem] p-12 lg:p-20 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="relative z-10 space-y-8 max-w-4xl mx-auto">
              <h2 className="text-4xl lg:text-5xl font-serif leading-tight text-[#EDF7F2]">
                Built for restricted team access <br />across every building.
              </h2>
              <p className="text-white/95 text-base max-w-xl mx-auto">
                Sign in with your account to access Maintenance Jobs, Projects &amp; Trackers, Events Schedule, and the Energy Monitor.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  to="/login"
                  className="bg-gold text-brand-dark hover:bg-white px-10 py-4 rounded-full text-xs uppercase tracking-widest transition-all shadow-xl inline-flex items-center justify-center"
                >
                  Sign In — CAFM &amp; EMS
                </Link>
                <Link
                  to="/health-safety"
                  className="bg-white/10 text-white hover:bg-white hover:text-[#113023] border border-white/20 px-10 py-4 rounded-full text-xs uppercase tracking-widest transition-all inline-flex items-center justify-center"
                >
                  Staff H&amp;S Open Access
                </Link>
              </div>
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}
