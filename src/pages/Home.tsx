import { Link } from 'react-router-dom';
import {
  Wrench,
  Zap,
  ClipboardList,
  ArrowRight,
  Receipt
} from 'lucide-react';

export default function Home() {
  const stats = [
    { label: 'Jobs Resolved On Time', value: '99.4%' },
    { label: 'Meter Reading Intervals', value: '15-Min' },
    { label: 'Avg Energy Bill Savings Found', value: '28%' },
  ];

  return (
    <div className="min-h-screen bg-brand-dark text-accent overflow-hidden">

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 lg:pt-36 lg:pb-24 overflow-hidden bg-gradient-to-b from-[#DBEFE5] to-brand-dark">
        <div className="absolute top-0 left-1/4 h-96 w-96 bg-gold/5 rounded-full blur-3xl opacity-50 pointer-events-none" />
        <div className="absolute bottom-12 right-1/4 h-96 w-96 bg-secondary/5 rounded-full blur-3xl opacity-50 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">

          <div className="text-center max-w-3xl mx-auto space-y-6">
            <p className="text-[11px] text-[#1B4432]/75 uppercase tracking-[0.2em]">
              Simple Building Maintenance &amp; Energy Management
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-serif text-[#113023] leading-tight" style={{ textWrap: 'balance' }}>
              Smart Facilities. <br />
              <span className="text-[#22C55E] drop-shadow-sm underline decoration-[#22C55E]/20 underline-offset-[8px]">Clear Energy Control.</span>
            </h1>

            <p className="text-sm md:text-base text-[#113023]/85 max-w-2xl mx-auto leading-relaxed">
              <strong>EcoLogic</strong> brings maintenance jobs, in-built project management with individual task lists, event schedules with team notifications, and utility bill checks into one easy workspace.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 bg-[#22C55E] hover:bg-[#113023] text-white text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center space-x-2 shadow-xl hover:scale-105 active:scale-95 duration-200 whitespace-nowrap"
              >
                <span>Sign In — CAFM &amp; Energy Monitor</span>
                <ArrowRight size={15} />
              </Link>
              <Link
                to="/health-safety"
                className="w-full sm:w-auto px-8 py-4 bg-white/80 hover:bg-white text-[#113023] border border-[#113023]/15 text-xs uppercase tracking-widest rounded-full transition-all flex items-center justify-center space-x-2 whitespace-nowrap"
              >
                <span>Report H&amp;S Incident</span>
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Stats & Operational Callout Section */}
      <section className="bg-white py-16 text-[#113023] border-y border-slate-200/50 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="max-w-4xl mx-auto mb-16 text-center px-2">
            <div className="relative inline-block w-full bg-[#DBEFE5]/50 backdrop-blur-sm border-2 border-[#1B4432]/15 px-6 py-10 sm:px-12 rounded-[2.5rem] shadow-2xl shadow-[#113023]/5 overflow-hidden">
              <h3 className="text-xl sm:text-2xl md:text-4xl lg:text-5xl font-serif text-[#113023] leading-tight relative z-10">
                Spreadsheets and scattered messages slow your team down.
              </h3>
              <div className="mt-6 text-lg sm:text-xl md:text-3xl lg:text-4xl font-serif text-[#113023] leading-tight relative z-10 text-center">
                Everything from repair jobs to event prep and utility bills now lives in <span className="text-[#22C55E] underline decoration-[#22C55E]/20 underline-offset-[6px]">one clean hub</span>.
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
            {stats.map((stat) => (
              <div key={stat.label} className="space-y-2">
                <p className="text-4xl md:text-5xl font-serif text-primary tabular-nums">{stat.value}</p>
                <p className="text-[#113023]/80 text-xs uppercase tracking-[0.1em] select-none">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Platform Capabilities */}
      <section className="py-24 bg-brand-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 className="text-3xl lg:text-4xl font-serif text-accent">
              Built for Everyday Building Teams.
            </h2>
            <p className="text-accent/85 text-sm md:text-base leading-relaxed">
              Manage maintenance tickets, team projects, upcoming event setups, equipment records, and utility bills without technical complexity.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: '01. Jobs, Projects & Events',
                icon: <Wrench size={22} />,
                desc: 'Log maintenance jobs, organize Maintenance, Cleaning, or External Contractor projects, schedule key events like concerts, and notify assigned staff automatically.'
              },
              {
                title: '02. In-Built Project Management — Individual Task List',
                icon: <ClipboardList size={22} />,
                desc: 'Track multi-stage projects, manage quotes and purchase orders, and give every team member their own individual task list so assigned actions stay clear.'
              },
              {
                title: '03. Utility Bill Checks',
                icon: <Receipt size={22} />,
                desc: 'Compare supplier utility bills directly against your meter readings, catch overcharges before paying, and track spending across buildings.'
              },
            ].map((item) => (
              <div
                key={item.title}
                className="p-8 sm:p-10 rounded-[2.5rem] bg-brand-sidebar border border-[#1B4432]/10 hover:border-gold/40 transition-all space-y-6 group shadow-xl"
              >
                <div className="h-12 w-12 bg-gold/15 rounded-2xl flex items-center justify-center text-gold group-hover:scale-110 transition-transform">
                  {item.icon}
                </div>
                <h3 className="text-2xl sm:text-3xl font-serif text-accent leading-tight">{item.title}</h3>
                <p className="text-accent/90 text-sm sm:text-base leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) Section */}
      <section className="py-24 bg-white border-y border-slate-200/50 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 relative z-10">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[10px] text-gold uppercase tracking-[0.25em]">PLATFORM QUESTIONS</span>
            <h2 className="text-3xl lg:text-4xl font-serif text-[#113023]">
              Frequently Asked Questions
            </h2>
            <p className="text-[#113023]/65 text-xs md:text-sm leading-relaxed">
              Clear answers about how EcoLogic helps teams run facilities and energy management smoothly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            {[
              {
                q: 'How do job logging and Projects work?',
                a: 'Log building repairs or create dedicated projects for Maintenance, Cleaning, External Contractors, or Events, add team members, and assign individual tasks clearly.'
              },
              {
                q: 'How does the Events Schedule calendar help operations?',
                a: 'Add upcoming events like concerts or conferences, assign staff to duties such as moving furniture or sound checks, notify them immediately, and track everything on their unified Assigned List.'
              },
              {
                q: 'What is included in the separate Energy Monitor?',
                a: 'Clicking Get Started unlocks the full Energy Monitor dashboard with room comfort sensors, electricity/gas/water sub-meters, usage trends, and utility bill checking.'
              },
              {
                q: 'Can room comfort or meter alerts create maintenance jobs?',
                a: 'Yes. If a room feels warm or stuffy, or a meter shows unusual usage, you can log and assign a repair job to a technician in one click.'
              },
              {
                q: 'How simple is utility bill checking?',
                a: 'Each supplier bill is compared directly against your building meter totals so unexpected spikes or billing errors are flagged clearly before payout.'
              },
              {
                q: 'How do I reach the team with questions?',
                a: 'For any queries, email us directly at hello@ecologic.io and our team will be glad to help.'
              }
            ].map((faq, idx) => (
              <div
                key={idx}
                className="p-8 rounded-[2.2rem] bg-[#DBEFE5]/30 border border-[#DBEFE5]/80 hover:border-gold/30 transition-all space-y-4"
              >
                <div className="flex items-start space-x-3.5">
                  <div className="bg-gold/10 text-gold rounded-full w-7 h-7 flex items-center justify-center border border-gold/15 shrink-0 mt-0.5 text-xs font-serif">
                    Q
                  </div>
                  <h4 className="text-base font-serif text-[#113023] leading-snug">
                    {faq.q}
                  </h4>
                </div>
                <p className="text-[#113023]/85 text-sm leading-relaxed pl-10">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-[#DBEFE5] via-[#F3FAF6] to-[#E2F0D9] rounded-[3rem] p-12 lg:p-20 text-center text-[#113023] border border-[#B3D9C4] relative overflow-hidden group shadow-2xl transition-all duration-500">
            <div className="relative z-10 space-y-6 max-w-3xl mx-auto">
              <div className="inline-flex p-3 bg-white/75 border border-gold/30 rounded-2xl shadow-md text-gold">
                <Zap size={20} />
              </div>
              <h2 className="text-3xl lg:text-5xl font-serif leading-tight text-[#113023]">
                Ready to run your buildings, events, <br />and energy in one clear place?
              </h2>
              <p className="text-[#1B4432]/85 text-sm md:text-base max-w-xl mx-auto leading-relaxed">
                Sign in with your restricted team account to manage maintenance jobs, projects, event schedules, assigned task lists, and the Energy Monitor.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <Link
                  to="/login"
                  className="bg-[#113023] text-white hover:bg-[#22C55E] px-10 py-4 rounded-full text-xs uppercase tracking-widest transition-all duration-300 shadow-xl inline-block"
                >
                  Sign In to Workspace
                </Link>
                <Link
                  to="/health-safety"
                  className="bg-white text-[#113023] border border-[#113023]/15 hover:bg-[#DBEFE5] px-8 py-4 rounded-full text-xs uppercase tracking-widest transition-all duration-300 inline-block"
                >
                  H&amp;S Open Access
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
