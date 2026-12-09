import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CafmEmsProvider } from './data/cafmEmsStore';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import Features from './pages/Features';
import Pricing from './pages/Pricing';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import WorkOrdersPage from './pages/WorkOrdersPage';
import AssetsPage from './pages/AssetsPage';
import PpmDirectoryPage from './pages/PpmDirectoryPage';
import ProjectsPage from './pages/ProjectsPage';
import SchedulePage from './pages/SchedulePage';
import MyTasksPage from './pages/MyTasksPage';
import EmsDashboard from './pages/EmsDashboard';
import HealthSafetyPage from './pages/HealthSafetyPage';
import Messages from './pages/Messages';
import ProfileSettings from './pages/ProfileSettings';
import Help from './pages/Help';
import MockStripeCheckout from './pages/MockStripeCheckout';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

const WORKSPACE_PATHS = [
  '/demo-dashboard',
  '/dashboard',
  '/work-orders',
  '/assets',
  '/ppm',
  '/projects',
  '/schedule',
  '/my-tasks',
  '/ems',
  '/ems/environmental',
  '/ems/consumption',
  '/ems/sub-metering',
  '/ems/utility-bills',
  '/ems/carbon-footprint',
  '/health-safety',
  '/health-safety/documents',
  '/health-safety/permits',
  '/health-safety/incidents',
  '/health-safety/risk-assessments',
  '/health-safety/coshh',
  '/health-safety/peeps',
  '/health-safety/cdm',
  '/messages',
  '/settings',
  '/help'
];

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function RequireSignedIn({ children }: { children: React.ReactNode }) {
  const { user, bypassAuth, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen dashboard-theme flex items-center justify-center">
        <div className="h-8 w-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user && !bypassAuth) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: 'Restricted access: please sign in with your account to access CAFM and EMS.'
        }}
      />
    );
  }

  return <>{children}</>;
}

function AppContent() {
  const { user, bypassAuth } = useAuth();
  const location = useLocation();

  const isStripePage = location.pathname === '/mock-stripe-checkout';
  const isDashboard =
    location.pathname.startsWith('/dashboard') ||
    location.pathname.startsWith('/projects') ||
    location.pathname.startsWith('/ems') ||
    location.pathname.startsWith('/health-safety') ||
    WORKSPACE_PATHS.includes(location.pathname);

  const isAuthenticated = Boolean(user || bypassAuth);

  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!isStripePage && <Navbar />}
      <main className="flex-grow">
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/demo-dashboard" />} />
          <Route path="/signup" element={!isAuthenticated ? <Signup /> : <Navigate to="/demo-dashboard" />} />

          {/* Restricted Facilities (CAFM) Workspace Routes — Sign-In Required */}
          <Route path="/demo-dashboard" element={<RequireSignedIn><Dashboard isDemo={true} /></RequireSignedIn>} />
          <Route path="/dashboard" element={<RequireSignedIn><Dashboard isDemo={true} /></RequireSignedIn>} />
          <Route path="/work-orders" element={<RequireSignedIn><WorkOrdersPage /></RequireSignedIn>} />
          <Route path="/assets" element={<RequireSignedIn><AssetsPage /></RequireSignedIn>} />
          <Route path="/ppm" element={<RequireSignedIn><PpmDirectoryPage /></RequireSignedIn>} />
          <Route path="/projects" element={<RequireSignedIn><ProjectsPage /></RequireSignedIn>} />
          <Route path="/projects/:projectId" element={<RequireSignedIn><ProjectsPage /></RequireSignedIn>} />
          <Route path="/schedule" element={<RequireSignedIn><SchedulePage /></RequireSignedIn>} />
          <Route path="/my-tasks" element={<RequireSignedIn><MyTasksPage /></RequireSignedIn>} />

          {/* Restricted Energy Management (EMS) Routes — Sign-In Required */}
          <Route path="/ems" element={<RequireSignedIn><EmsDashboard initialTab="overview" /></RequireSignedIn>} />
          <Route path="/ems/environmental" element={<RequireSignedIn><EmsDashboard initialTab="environmental" /></RequireSignedIn>} />
          <Route path="/ems/consumption" element={<RequireSignedIn><EmsDashboard initialTab="overview" /></RequireSignedIn>} />
          <Route path="/ems/sub-metering" element={<RequireSignedIn><EmsDashboard initialTab="submetering" /></RequireSignedIn>} />
          <Route path="/ems/utility-bills" element={<RequireSignedIn><EmsDashboard initialTab="bills" /></RequireSignedIn>} />
          <Route path="/ems/carbon-footprint" element={<RequireSignedIn><EmsDashboard initialTab="carbon" /></RequireSignedIn>} />

          {/* Health & Safety Compliance Routes (Open Access for Staff incident/policies/DSE; restricted modules require sign-in) */}
          <Route path="/health-safety" element={<HealthSafetyPage initialTab="forms" />} />
          <Route path="/health-safety/documents" element={<HealthSafetyPage initialTab="documents" />} />
          <Route path="/health-safety/permits" element={<HealthSafetyPage initialTab="permits" />} />
          <Route path="/health-safety/incidents" element={<HealthSafetyPage initialTab="incidents" />} />
          <Route path="/health-safety/risk-assessments" element={<HealthSafetyPage initialTab="risk-assessments" />} />
          <Route path="/health-safety/coshh" element={<HealthSafetyPage initialTab="coshh" />} />
          <Route path="/health-safety/peeps" element={<HealthSafetyPage initialTab="peeps" />} />
          <Route path="/health-safety/cdm" element={<HealthSafetyPage initialTab="cdm" />} />
          <Route path="/health-safety/compliance" element={<Navigate to="/health-safety" replace />} />
          <Route path="/health-safety/contractors" element={<Navigate to="/health-safety" replace />} />

          {/* Restricted Comms & System Routes — Sign-In Required */}
          <Route path="/messages" element={<RequireSignedIn><Messages /></RequireSignedIn>} />
          <Route path="/settings" element={<RequireSignedIn><ProfileSettings /></RequireSignedIn>} />
          <Route path="/help" element={<RequireSignedIn><Help /></RequireSignedIn>} />

          <Route path="/mock-stripe-checkout" element={<MockStripeCheckout />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      {!isStripePage && <Footer isDashboard={isDashboard} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CafmEmsProvider>
          <Router>
            <AppContent />
          </Router>
        </CafmEmsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
