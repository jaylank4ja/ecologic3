import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Twitter, Linkedin, Globe, X, ShieldCheck, Lock, Scale, FileText, Cookie } from 'lucide-react';
import { cn } from '../lib/utils';

interface FooterProps {
  isDashboard?: boolean;
}

export default function Footer({ isDashboard }: FooterProps) {
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isCookieOpen, setIsCookieOpen] = useState(false);

  return (
    <footer className={cn(
      "bg-[#F3FAF6] text-[#113023] border-t border-[#B3D9C4]/40 pt-16 pb-8 transition-all duration-300",
      isDashboard ? "lg:pl-72" : ""
    )}>
      <div className={cn(
        "mx-auto px-4 sm:px-6 lg:px-8",
        isDashboard ? "max-w-6xl" : "max-w-7xl"
      )}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1 space-y-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-[#113023] text-white p-1.5 rounded-lg">
                <Building2 size={20} />
              </div>
              <span className="text-xl font-serif font-bold text-[#113023]">
                EcoLogic
              </span>
            </Link>
            <p className="text-[#113023]/75 text-sm leading-relaxed">
              Easy-to-use building maintenance and energy monitoring for logging jobs, assigning team members, checking room comfort, tracking meters, and reviewing utility bills.
            </p>
            <div className="flex space-x-4">
              <Link to="/demo-dashboard" aria-label="Platform Demo" className="text-[#113023]/60 hover:text-[#22C55E] transition-colors"><Globe size={20} /></Link>
              <Link to="/contact" aria-label="Twitter" className="text-[#113023]/60 hover:text-[#22C55E] transition-colors"><Twitter size={20} /></Link>
              <Link to="/contact" aria-label="LinkedIn" className="text-[#113023]/60 hover:text-[#22C55E] transition-colors"><Linkedin size={20} /></Link>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-lg text-[#113023] mb-6">Platform</h4>
            <ul className="space-y-4 text-sm text-[#113023]/75">
              <li><Link to="/demo-dashboard" className="hover:text-[#22C55E] transition-colors">CAFM Portal</Link></li>
              <li><Link to="/ems" className="hover:text-[#22C55E] transition-colors">Energy Dashboard</Link></li>
              <li><Link to="/health-safety" className="hover:text-[#22C55E] transition-colors">H&amp;S Open Access</Link></li>
              <li><Link to="/features" className="hover:text-[#22C55E] transition-colors">Features</Link></li>
              <li><Link to="/pricing" className="hover:text-[#22C55E] transition-colors">Pricing</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-lg text-[#113023] mb-6">Tools</h4>
            <ul className="space-y-4 text-sm text-[#113023]/75">
              <li><Link to="/work-orders" className="hover:text-[#22C55E] transition-colors">Maintenance Jobs</Link></li>
              <li><Link to="/assets" className="hover:text-[#22C55E] transition-colors">Equipment List</Link></li>
              <li><Link to="/ems/sub-metering" className="hover:text-[#22C55E] transition-colors">Meters &amp; Usage</Link></li>
              <li><Link to="/ems/utility-bills" className="hover:text-[#22C55E] transition-colors">Utility Bills</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-lg text-[#113023] mb-6">Legal &amp; Support</h4>
            <ul className="space-y-4 text-sm text-[#113023]/75">
              <li>
                <a href="mailto:hello@ecologic.io" className="hover:text-[#22C55E] transition-colors">
                  Email: hello@ecologic.io
                </a>
              </li>
              <li>
                <button
                  onClick={() => setIsPrivacyOpen(true)}
                  className="hover:text-[#22C55E] transition-colors cursor-pointer text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsTermsOpen(true)}
                  className="hover:text-[#22C55E] transition-colors cursor-pointer text-left"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  onClick={() => setIsCookieOpen(true)}
                  className="hover:text-[#22C55E] transition-colors cursor-pointer text-left"
                >
                  Cookie Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#113023]/10 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-[#113023]/60 text-xs">
          <p>© 2026 EcoLogic. All rights reserved.</p>
          <div className="flex space-x-6">
            <span>
              Simple Building Maintenance &amp; Energy Management · Queries:{' '}
              <a href="mailto:hello@ecologic.io" className="hover:text-[#22C55E] underline underline-offset-4">
                hello@ecologic.io
              </a>
            </span>
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {isPrivacyOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#0d2118]/80 backdrop-blur-md"
            onClick={() => setIsPrivacyOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-[#B3D9C4]/30 rounded-[2rem] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[85vh]">
            <div className="px-8 py-6 border-b border-[#B3D9C4]/20 bg-[#F3FAF6] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="bg-[#113023] text-white p-1.5 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-[#113023] leading-none">Privacy Policy</h3>
                  <span className="text-[10px] text-[#113023]/50 uppercase tracking-widest mt-1 block">Last updated: November 2026</span>
                </div>
              </div>
              <button
                onClick={() => setIsPrivacyOpen(false)}
                className="p-2 bg-white border border-[#B3D9C4]/30 rounded-xl text-[#113023]/50 hover:text-[#113023] hover:border-[#113023]/20 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto text-sm text-[#113023]/80 space-y-6 leading-relaxed scrollbar-thin">
              <div className="p-4 bg-[#F3FAF6] rounded-2xl border border-[#B3D9C4]/20 flex items-start gap-3">
                <Lock size={18} className="text-[#22C55E] shrink-0 mt-0.5" />
                <p className="text-xs text-[#113023]/70">
                  Protecting your building and account data is our priority. EcoLogic keeps your maintenance records, meter readings, and utility bills encrypted and private.
                </p>
              </div>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">1. Information We Store</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  We store only the operational details your team enters into EcoLogic:
                </p>
                <ul className="list-disc pl-6 text-xs text-[#113023]/70 space-y-1">
                  <li><strong>Team &amp; Contractor Details:</strong> Names, trade areas, phone numbers, and job completion records.</li>
                  <li><strong>Building &amp; Meter Readings:</strong> Electricity, gas, and water usage alongside room temperature, humidity, and air quality readings.</li>
                  <li><strong>Utility Bill Records:</strong> Supplier names, account numbers, usage amounts, and bill check notes.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">2. Room Comfort &amp; Occupancy Privacy</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  Room monitoring only tracks general building conditions such as temperature, air quality, and overall room busyness. We never track individual staff or visitors.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">3. Payment Security</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  Subscription payments are handled securely through Stripe. Your building bills and energy data remain private to your workspace.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">4. Your Data &amp; Exports</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  You stay in full control of your work history, meter logs, and utility bill records, with easy CSV exports and deletion on request.
                </p>
              </section>

              <p className="text-[11px] text-[#113023]/55 text-center pt-4 border-t border-[#B3D9C4]/15">
                Questions about privacy? Email privacy@ecologic.io or hello@ecologic.io
              </p>
            </div>

            <div className="px-8 py-5 border-t border-[#B3D9C4]/20 bg-[#F3FAF6] flex justify-end">
              <button
                onClick={() => setIsPrivacyOpen(false)}
                className="px-6 py-2.5 bg-[#113023] text-white hover:bg-[#22C55E] rounded-xl text-xs font-medium uppercase tracking-widest transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Terms of Service Modal */}
      {isTermsOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#0d2118]/80 backdrop-blur-md"
            onClick={() => setIsTermsOpen(false)}
          />
          <div className="relative w-full max-w-2xl bg-white border border-[#B3D9C4]/30 rounded-[2rem] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[85vh]">
            <div className="px-8 py-6 border-b border-[#B3D9C4]/20 bg-[#F3FAF6] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="bg-[#113023] text-white p-1.5 rounded-lg">
                  <Scale size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-[#113023] leading-none">Terms of Service</h3>
                  <span className="text-[10px] text-[#113023]/50 uppercase tracking-widest mt-1 block">Last updated: November 2026</span>
                </div>
              </div>
              <button
                onClick={() => setIsTermsOpen(false)}
                className="p-2 bg-white border border-[#B3D9C4]/30 rounded-xl text-[#113023]/50 hover:text-[#113023] hover:border-[#113023]/20 transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-8 overflow-y-auto text-sm text-[#113023]/80 space-y-6 leading-relaxed scrollbar-thin">
              <div className="p-4 bg-[#F3FAF6] rounded-2xl border border-[#B3D9C4]/20 flex items-start gap-3">
                <FileText size={18} className="text-[#22C55E] shrink-0 mt-0.5" />
                <p className="text-xs text-[#113023]/70">
                  By using EcoLogic, you agree to these terms covering our building maintenance and energy management workspace.
                </p>
              </div>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">1. Platform Services</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  EcoLogic provides tools for logging maintenance jobs, assigning team members or contractors, keeping an equipment list, tracking room comfort, monitoring sub-meters, and checking utility bills.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">2. Team &amp; Site Safety Responsibility</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  External contractors remain responsible for their own work and site safety checks. Building managers should confirm all local safety rules and permissions before work begins on site.
                </p>
              </section>

              <section className="space-y-2">
                <h4 className="font-medium text-base text-[#113023]">3. Utility Bill Checks</h4>
                <p className="text-xs leading-relaxed text-[#113023]/70">
                  Our bill comparison tool highlights differences between supplier bills and meter totals to help your team spot errors before paying. Final approval and supplier communication remain with your account team.
                </p>
              </section>

              <p className="text-[11px] text-[#113023]/55 text-center pt-4 border-t border-[#B3D9C4]/15">
                Questions? Email legal@ecologic.io or hello@ecologic.io
              </p>
            </div>

            <div className="px-8 py-5 border-t border-[#B3D9C4]/20 bg-[#F3FAF6] flex justify-end">
              <button
                onClick={() => setIsTermsOpen(false)}
                className="px-6 py-2.5 bg-[#113023] text-white hover:bg-[#22C55E] rounded-xl text-xs font-medium uppercase tracking-widest transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Policy Modal */}
      {isCookieOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#0d2118]/80 backdrop-blur-md"
            onClick={() => setIsCookieOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white border border-[#B3D9C4]/30 rounded-[2rem] shadow-2xl overflow-hidden z-10 flex flex-col">
            <div className="px-8 py-6 border-b border-[#B3D9C4]/20 bg-[#F3FAF6] flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="bg-[#113023] text-white p-1.5 rounded-lg">
                  <Cookie size={20} />
                </div>
                <div>
                  <h3 className="text-xl font-medium text-[#113023] leading-none">Cookie Policy</h3>
                  <span className="text-[10px] text-[#113023]/50 uppercase tracking-widest mt-1 block">Essential Session Storage</span>
                </div>
              </div>
              <button
                onClick={() => setIsCookieOpen(false)}
                className="p-2 bg-white border border-[#B3D9C4]/30 rounded-xl text-[#113023]/50 hover:text-[#113023] transition-all cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-8 text-xs text-[#113023]/75 space-y-4 leading-relaxed">
              <p>
                EcoLogic uses essential browser storage to remember your selected building, demo maintenance jobs, meter readings, and login status.
              </p>
              <p>
                We do not use third-party advertising trackers. For any questions, email hello@ecologic.io.
              </p>
            </div>
            <div className="px-8 py-5 border-t border-[#B3D9C4]/20 bg-[#F3FAF6] flex justify-end">
              <button
                onClick={() => setIsCookieOpen(false)}
                className="px-6 py-2.5 bg-[#113023] text-white hover:bg-[#22C55E] rounded-xl text-xs font-medium uppercase tracking-widest transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
