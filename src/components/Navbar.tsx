import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabase';
import { Menu, X, Building2, User, LogOut, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

const WORKSPACE_ROUTES = [
  '/dashboard',
  '/demo-dashboard',
  '/work-orders',
  '/assets',
  '/ppm',
  '/ems',
  '/ems/environmental',
  '/ems/consumption',
  '/ems/sub-metering',
  '/ems/utility-bills',
  '/messages',
  '/settings',
  '/help',
  '/admin'
];

export default function Navbar() {
  const { user, profile, bypassAuth, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '/features' },
    { name: 'H&S Portal', href: '/health-safety' },
    { name: 'Pricing', href: '/pricing' },
    { name: 'Contact', href: '/contact' },
  ];

  const handleLogout = async () => {
    await logout();
  };

  const isDashboard = WORKSPACE_ROUTES.some(path =>
    location.pathname === path ||
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/projects') ||
    location.pathname.startsWith('/schedule') ||
    location.pathname.startsWith('/my-tasks') ||
    location.pathname.startsWith('/ems') ||
    location.pathname.startsWith('/health-safety')
  );

  if (isDashboard) return null;

  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-200",
      scrolled
        ? "bg-white/95 backdrop-blur-md py-3 border-b border-slate-200 shadow-sm"
        : "bg-[#113023]/95 backdrop-blur-md py-4 border-b border-white/10"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn(
          "flex justify-between items-center gap-8",
          scrolled ? "text-[#113023]" : "text-white"
        )}>
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" className="flex items-center space-x-2.5 group shrink-0 whitespace-nowrap">
            <div className="bg-secondary text-brand-dark p-1.5 rounded-lg group-hover:rotate-6 transition-transform shadow-sm">
              <Building2 size={18} />
            </div>
            <span className={cn(
              "font-medium tracking-tight text-2xl transition-colors duration-200",
              scrolled ? "text-[#113023]" : "text-white"
            )}>
              Eco<span className="text-secondary">Logic</span>
            </span>
          </Link>

          {/* Zone 2: Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                className={cn(
                  "text-sm font-medium tracking-wide transition-colors duration-200 whitespace-nowrap shrink-0 hover:underline underline-offset-4",
                  scrolled
                    ? (location.pathname === link.href ? "text-[#22C55E]" : "text-[#113023]/80 hover:text-[#22C55E]")
                    : (location.pathname === link.href ? "text-[#22C55E]" : "text-white/90 hover:text-white")
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Zone 3: Single Primary Action */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {user || bypassAuth ? (
              <div className="flex items-center space-x-4">
                <Link
                  to="/demo-dashboard"
                  className={cn(
                    "px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-xl active:scale-95 duration-200 shrink-0 whitespace-nowrap",
                    scrolled
                      ? "bg-[#1B4432] text-white hover:bg-[#22C55E]"
                      : "bg-white text-[#113023] hover:bg-[#22C55E] hover:text-white"
                  )}
                >
                  Open Workspace
                </Link>
                <div className="relative group">
                  <button className={cn(
                    "flex items-center space-x-1 transition-colors duration-200",
                    scrolled ? "text-[#113023]/80 hover:text-black" : "text-white/80 hover:text-white"
                  )}>
                    <User size={20} />
                    <ChevronDown size={16} />
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 rounded-xl shadow-2xl border py-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all bg-[#113023] border-white/10 text-white">
                    <div className="px-4 py-2 border-b mb-2 border-white/5">
                      <p className="text-[10px] font-medium uppercase tracking-widest text-white/40">Account</p>
                      <p className="text-sm font-medium truncate text-white">{profile?.fullName || profile?.full_name || 'Signed-In User'}</p>
                    </div>
                    <Link to="/settings" className="block px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/5 hover:text-white">Settings</Link>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm flex items-center space-x-2 font-medium text-red-400 hover:bg-red-500/10"
                    >
                      <LogOut size={16} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 shrink-0">
                <Link
                  to="/login"
                  className={cn(
                    "px-5 py-2.5 rounded-full text-sm font-medium transition-all border whitespace-nowrap shrink-0",
                    scrolled
                      ? (location.pathname === '/login'
                          ? "border-[#22C55E] text-[#22C55E] bg-[#22C55E]/10"
                          : "border-[#113023]/20 text-[#113023] hover:border-[#22C55E] hover:text-[#22C55E]")
                      : (location.pathname === '/login'
                          ? "border-white text-white bg-white/15"
                          : "border-white/25 text-white hover:bg-white/10")
                  )}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className={cn(
                    "px-6 py-2.5 rounded-full text-sm font-medium transition-all shadow-xl active:scale-95 duration-200 whitespace-nowrap shrink-0",
                    scrolled
                      ? "bg-[#193F31] text-white hover:bg-[#22C55E]"
                      : "bg-[#22C55E] text-white hover:bg-white hover:text-[#113023]"
                  )}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Menu"
              className={cn(
                "transition-colors p-2",
                scrolled ? "text-[#113023] hover:text-[#22C55E]" : "text-white hover:text-white/85"
              )}
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className={cn(
        "md:hidden border-t overflow-hidden transition-all duration-300",
        isOpen ? "max-h-screen opacity-100" : "max-h-0 opacity-0",
        scrolled ? "bg-white border-slate-200" : "bg-[#113023] border-white/10"
      )}>
        <div className="px-4 pt-2 pb-6 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.href}
              onClick={() => setIsOpen(false)}
              className={cn(
                "block px-3 py-4 text-base font-bold rounded-xl transition-all",
                location.pathname === link.href
                  ? "text-[#22C55E]"
                  : (scrolled
                      ? "text-[#113023] hover:text-[#22C55E] hover:bg-slate-50"
                      : "text-white/90 hover:text-white hover:bg-white/5")
              )}
            >
              {link.name}
            </Link>
          ))}
          <div className={cn(
            "pt-4 border-t mt-4 space-y-2.5",
            scrolled ? "border-slate-200" : "border-white/10"
          )}>
            <Link
              to="/login"
              onClick={() => setIsOpen(false)}
              className={cn(
                "block w-full text-center py-3.5 rounded-full font-bold border transition-all duration-200",
                scrolled
                  ? "border-[#113023]/20 text-[#113023] hover:border-[#22C55E]"
                  : "border-white/25 text-white hover:bg-white/10"
              )}
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              onClick={() => setIsOpen(false)}
              className="block w-full text-center py-4 rounded-full font-bold bg-[#22C55E] text-white hover:bg-[#1B4432] transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
