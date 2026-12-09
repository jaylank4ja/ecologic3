import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Plus,
  Wrench,
  ArrowLeft,
  ChevronDown,
  X,
  Search,
  FileText,
  PenLine,
  Lock,
  Unlock,
  Bell,
  Calendar,
  Download,
  Edit3,
  Eye,
  Monitor,
  FlaskConical,
  Accessibility,
  FolderLock,
  Phone,
  ShieldAlert,
  BarChart3,
  Upload,
  Check
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import {
  AccidentTypeCategory,
  CdmFileRecord,
  IncidentRecordCategory,
  PeepSupportCategory,
  RiskAssessmentRecord,
  SafetyIncident,
  SafetyPermit,
  SafetyPolicyDocument
} from '../types';

export type HealthSafetyTab =
  | 'forms'
  | 'documents'
  | 'incidents'
  | 'risk-assessments'
  | 'coshh'
  | 'peeps'
  | 'permits'
  | 'cdm';

interface HealthSafetyPageProps {
  initialTab?: HealthSafetyTab;
  initialRaFilter?: 'All' | 'Pro Forma' | 'Template' | 'Workstation (DSE)' | 'RAMS';
}

const ACCIDENT_CATEGORIES: IncidentRecordCategory[] = [
  'Accident',
  'Incident',
  'Near Miss'
];

const ACCIDENT_TYPES: AccidentTypeCategory[] = [
  'Slip, Trip or Fall',
  'Manual Handling',
  'Equipment / Machinery',
  'Cut / Impact',
  'Hazardous Substance',
  'Fire / Electrical',
  'Other'
];

const CHART_COLORS = ['#DC2626', '#2563EB', '#D97706'];

export default function HealthSafetyPage({
  initialTab = 'forms',
  initialRaFilter = 'All'
}: HealthSafetyPageProps) {
  const { user, bypassAuth, profile } = useAuth();
  const navigate = useNavigate();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    hsPortalRole: portalRole,
    setHsPortalRole: setPortalRole,
    notifications,
    markNotificationRead,
    safetyPermits,
    safetyIncidents,
    riskAssessments,
    coshhAssessments,
    peepPlans,
    cdmFiles,
    safetyPolicies,
    addSafetyPermit,
    updateSafetyPermitStatus,
    addSafetyIncident,
    submitDraftIncident,
    updateSafetyIncidentStatus,
    addRiskAssessment,
    updateRiskAssessmentDates,
    signOffRiskAssessment,
    addCoshhAssessment,
    updateCoshhDates,
    addPeepPlan,
    addCdmFile,
    updateCdmFileStatus,
    updateSafetyPolicy,
    addWorkOrder
  } = useCafmEms();

  const [activeTab, setActiveTab] = useState<HealthSafetyTab>(initialTab);
  const [formsSubTab, setFormsSubTab] = useState<'New' | 'Drafts' | 'Submitted'>('New');
  const [formSearch, setFormSearch] = useState('');
  const [showManagerNotifications, setShowManagerNotifications] = useState(false);

  const [incidentCatFilter, setIncidentCatFilter] = useState<'All' | IncidentRecordCategory>('All');
  const [raSubFilter, setRaSubFilter] = useState<'All' | 'Pro Forma' | 'Template' | 'Workstation (DSE)' | 'RAMS'>(
    initialRaFilter
  );
  const [peepFilter, setPeepFilter] = useState<'All' | PeepSupportCategory>('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Inline editable dates state
  const [raDatesDraft, setRaDatesDraft] = useState<Record<string, { assessmentDate: string; reviewDate: string }>>({});
  const [coshhDatesDraft, setCoshhDatesDraft] = useState<Record<string, { assessmentDate: string; reviewDate: string }>>({});

  // Modals
  const [showAddPermitModal, setShowAddPermitModal] = useState(false);
  const [showAddIncidentModal, setShowAddIncidentModal] = useState(false);
  const [showAddRaModal, setShowAddRaModal] = useState(false);
  const [showAddDseModal, setShowAddDseModal] = useState(false);
  const [showAddCoshhModal, setShowAddCoshhModal] = useState(false);
  const [showAddPeepModal, setShowAddPeepModal] = useState(false);
  const [showAddCdmModal, setShowAddCdmModal] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<SafetyPolicyDocument | null>(null);
  const [viewingPolicy, setViewingPolicy] = useState<SafetyPolicyDocument | null>(null);

  // Form states
  const [incidentForm, setIncidentForm] = useState({
    siteId: 'meridian-tower',
    title: '',
    recordCategory: 'Accident' as IncidentRecordCategory,
    incidentType: 'Accident' as SafetyIncident['incidentType'],
    accidentType: 'Slip, Trip or Fall' as AccidentTypeCategory,
    zone: '',
    severity: 'Medium' as SafetyIncident['severity'],
    reportedBy: '',
    personInvolved: '',
    firstAidGiven: false,
    riddorReportable: false,
    immediateAction: ''
  });

  const [raForm, setRaForm] = useState({
    title: '',
    assessmentKind: 'Pro Forma' as RiskAssessmentRecord['assessmentKind'],
    siteId: 'meridian-tower',
    zone: '',
    assessorName: '',
    peopleAtRisk: 'Staff, Contractors & Visitors',
    hazardsSummary: '',
    controlsSummary: '',
    initialRisk: 'Medium' as 'High' | 'Medium' | 'Low',
    residualRisk: 'Low' as 'High' | 'Medium' | 'Low',
    assessmentDate: new Date().toISOString().slice(0, 10),
    reviewDate: '2027-12-09'
  });

  const [dseForm, setDseForm] = useState({
    userFullName: '',
    siteId: 'meridian-tower',
    deskLocation: '',
    screenHeightOk: true,
    chairSupportOk: true,
    lightingGlareOk: true,
    breaksPlanned: true,
    hazardsSummary: '',
    controlsSummary: '',
    assessmentDate: new Date().toISOString().slice(0, 10),
    reviewDate: '2027-12-09'
  });

  const [coshhForm, setCoshhForm] = useState({
    substanceName: '',
    manufacturer: '',
    siteId: 'meridian-tower',
    hazardLabelsText: 'Irritant, Corrosive',
    ppeRequired: '',
    storageLocation: '',
    firstAidAction: '',
    spillControl: '',
    assessmentDate: new Date().toISOString().slice(0, 10),
    reviewDate: '2027-12-09',
    isTemplate: true
  });

  const [peepForm, setPeepForm] = useState({
    personName: '',
    supportCategory: 'Wheelchair / Mobility' as PeepSupportCategory,
    siteId: 'meridian-tower',
    floorAndArea: '',
    evacuationRoute: '',
    refugePoint: '',
    equipmentRequired: '',
    pointOfContactName: '',
    pointOfContactRole: 'Floor Fire Warden (Point of Contact)',
    pointOfContactPhone: '',
    backupContactName: '',
    backupContactPhone: '',
    reviewDate: '2027-12-09'
  });

  const [cdmForm, setCdmForm] = useState({
    formType: 'F10 Notification' as CdmFileRecord['formType'],
    projectTitle: '',
    siteId: 'meridian-tower',
    fileName: '',
    fileDataUrl: '',
    notes: ''
  });

  const [permitForm, setPermitForm] = useState({
    siteId: 'meridian-tower',
    title: '',
    permitType: 'General RAMS' as SafetyPermit['permitType'],
    zone: '',
    contractorOrLead: 'Marcus Vance',
    hazardLevel: 'High' as SafetyPermit['hazardLevel'],
    controlsSummary: '',
    methodStatement: '',
    validUntil: '2026-12-15'
  });

  const [policyEditForm, setPolicyEditForm] = useState({
    title: '',
    version: '',
    ramHeaderRef: '',
    nextReviewDate: '',
    summary: '',
    sections: [] as { heading: string; body: string }[]
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialRaFilter) {
      setRaSubFilter(initialRaFilter);
    }
  }, [initialRaFilter]);

  useEffect(() => {
    if ((user || bypassAuth) && portalRole === 'staff') {
      const mappedRole =
        profile?.role === 'hs-manager'
          ? 'hs-manager'
          : profile?.role === 'fm' || profile?.role === 'organiser' || profile?.role === 'admin'
            ? 'facilities-manager'
            : 'signed-in';
      setPortalRole(mappedRole);
    }
  }, [user, bypassAuth, profile, portalRole, setPortalRole]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5500);
  };

  const isStaffOpenAccess = portalRole === 'staff';
  const isHsManager = portalRole === 'hs-manager';
  const isManagerOrBackup = portalRole === 'hs-manager' || portalRole === 'facilities-manager';

  useEffect(() => {
    if (isStaffOpenAccess && raSubFilter === 'RAMS') {
      setRaSubFilter('Workstation (DSE)');
    }
  }, [isStaffOpenAccess, raSubFilter]);

  const managerNotifications = useMemo(
    () => notifications.filter(n => n.recipientId === 'hs-manager'),
    [notifications]
  );
  const unreadManagerCount = managerNotifications.filter(n => !n.read).length;

  const handleTabSwitch = (tab: HealthSafetyTab) => {
    setActiveTab(tab);
    const routeMap: Record<HealthSafetyTab, string> = {
      forms: '/health-safety',
      documents: '/health-safety/documents',
      incidents: '/health-safety/incidents',
      'risk-assessments': '/health-safety/risk-assessments',
      coshh: '/health-safety/coshh',
      peeps: '/health-safety/peeps',
      permits: '/health-safety/permits',
      cdm: '/health-safety/cdm'
    };
    navigate(routeMap[tab]);
  };

  // Filtered site datasets
  const sitePermits = safetyPermits.filter(p => selectedSiteId === 'all' || p.siteId === selectedSiteId);

  const allSiteIncidents = safetyIncidents.filter(i => selectedSiteId === 'all' || i.siteId === selectedSiteId);
  const draftIncidents = allSiteIncidents.filter(i => i.isDraft);
  const submittedIncidents = allSiteIncidents.filter(i => !i.isDraft);
  const filteredIncidents = submittedIncidents.filter(i =>
    incidentCatFilter === 'All' ? true : (i.recordCategory || 'Incident') === incidentCatFilter
  );

  const siteRiskAssessments = riskAssessments.filter(ra => {
    if (selectedSiteId !== 'all' && ra.siteId !== selectedSiteId) return false;
    if (isStaffOpenAccess && ra.assessmentKind === 'RAMS') return false;
    if (raSubFilter !== 'All' && ra.assessmentKind !== raSubFilter) return false;
    return true;
  });
  const pendingManagerSignOffs = riskAssessments.filter(ra => ra.status === 'Awaiting H&S Manager Sign-Off');

  const siteCoshh = coshhAssessments.filter(c => selectedSiteId === 'all' || c.siteId === selectedSiteId);
  const sitePeeps = peepPlans.filter(p => {
    if (selectedSiteId !== 'all' && p.siteId !== selectedSiteId) return false;
    if (peepFilter !== 'All' && p.supportCategory !== peepFilter) return false;
    return true;
  });
  const siteCdmFiles = cdmFiles.filter(f => selectedSiteId === 'all' || f.siteId === selectedSiteId);

  // Charts data
  const categorySplitData = useMemo(() => {
    return ACCIDENT_CATEGORIES.map((cat, idx) => ({
      name: cat,
      value: submittedIncidents.filter(i => (i.recordCategory || 'Incident') === cat).length,
      color: CHART_COLORS[idx % CHART_COLORS.length]
    }));
  }, [submittedIncidents]);

  const accidentTypeSplitData = useMemo(() => {
    return ACCIDENT_TYPES.map(t => ({
      type: t,
      Accidents: submittedIncidents.filter(
        i => (i.accidentType || 'Other') === t && (i.recordCategory || 'Incident') === 'Accident'
      ).length,
      IncidentsAndNearMiss: submittedIncidents.filter(
        i => (i.accidentType || 'Other') === t && (i.recordCategory || 'Incident') !== 'Accident'
      ).length
    })).filter(row => row.Accidents > 0 || row.IncidentsAndNearMiss > 0);
  }, [submittedIncidents]);

  // Quick Form Handlers
  const openSafetyIncidentModal = () => {
    setIncidentForm({
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      title: '',
      recordCategory: 'Accident',
      incidentType: 'Accident',
      accidentType: 'Slip, Trip or Fall',
      zone: '',
      severity: 'Medium',
      reportedBy: '',
      personInvolved: '',
      firstAidGiven: false,
      riddorReportable: false,
      immediateAction: ''
    });
    setShowAddIncidentModal(true);
  };

  const handleSubmitIncident = (e: React.FormEvent, asDraft = false) => {
    e.preventDefault();
    if (!incidentForm.title.trim()) return;
    const created = addSafetyIncident({
      ...incidentForm,
      isDraft: asDraft
    });
    if (asDraft) {
      notify(`Saved draft ${created.incidentNumber}. Complete and submit when ready.`);
    } else {
      notify(
        `${created.incidentNumber} logged & H&S Manager notified. Stored on system for 3 years until ${created.retainedUntil}.`
      );
    }
    setShowAddIncidentModal(false);
  };

  const handleCreateRa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!raForm.title.trim()) return;
    const created = addRiskAssessment(raForm);
    if (created.status === 'Template') {
      notify(`Risk Assessment template ${created.reference} added and stored online permanently.`);
    } else {
      notify(`Pro Forma ${created.reference} saved forever and notification sent to H&S Manager for final sign-off.`);
    }
    setShowAddRaModal(false);
    setRaForm({
      title: '',
      assessmentKind: 'Pro Forma',
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      zone: '',
      assessorName: '',
      peopleAtRisk: 'Staff, Contractors & Visitors',
      hazardsSummary: '',
      controlsSummary: '',
      initialRisk: 'Medium',
      residualRisk: 'Low',
      assessmentDate: new Date().toISOString().slice(0, 10),
      reviewDate: '2027-12-09'
    });
  };

  const handleCreateDse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dseForm.userFullName.trim()) return;
    const created = addRiskAssessment({
      title: `Workstation Risk Assessment (DSE) — ${dseForm.userFullName}`,
      assessmentKind: 'Workstation (DSE)',
      siteId: dseForm.siteId,
      zone: dseForm.deskLocation || 'Main Office Desk',
      assessorName: dseForm.userFullName,
      peopleAtRisk: 'Display screen equipment user',
      hazardsSummary: dseForm.hazardsSummary || 'Posture, screen height, and lighting review.',
      controlsSummary:
        dseForm.controlsSummary ||
        `Screen OK: ${dseForm.screenHeightOk ? 'Yes' : 'Adjust'} · Chair OK: ${dseForm.chairSupportOk ? 'Yes' : 'Adjust'} · Glare OK: ${dseForm.lightingGlareOk ? 'Yes' : 'Adjust'}`,
      initialRisk: !dseForm.screenHeightOk || !dseForm.chairSupportOk ? 'Medium' : 'Low',
      residualRisk: 'Low',
      assessmentDate: dseForm.assessmentDate,
      reviewDate: dseForm.reviewDate,
      workstationDetails: {
        userFullName: dseForm.userFullName,
        deskLocation: dseForm.deskLocation,
        screenHeightOk: dseForm.screenHeightOk,
        chairSupportOk: dseForm.chairSupportOk,
        lightingGlareOk: dseForm.lightingGlareOk,
        breaksPlanned: dseForm.breaksPlanned
      }
    });
    notify(`Workstation DSE ${created.reference} saved forever under Risk Assessments & sent to H&S Manager for sign-off.`);
    setShowAddDseModal(false);
  };

  const handleCreateCoshh = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coshhForm.substanceName.trim()) return;
    const created = addCoshhAssessment({
      substanceName: coshhForm.substanceName,
      manufacturer: coshhForm.manufacturer,
      siteId: coshhForm.siteId,
      hazardLabels: coshhForm.hazardLabelsText
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
      ppeRequired: coshhForm.ppeRequired,
      storageLocation: coshhForm.storageLocation,
      firstAidAction: coshhForm.firstAidAction,
      spillControl: coshhForm.spillControl,
      assessmentDate: coshhForm.assessmentDate,
      reviewDate: coshhForm.reviewDate,
      isTemplate: coshhForm.isTemplate
    });
    notify(`COSHH assessment ${created.reference} saved.`);
    setShowAddCoshhModal(false);
  };

  const handleCreatePeep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peepForm.personName.trim() || !peepForm.pointOfContactName.trim()) return;
    const created = addPeepPlan(peepForm);
    notify(`PEEP ${created.reference} created with Point of Contact ${created.pointOfContactName}.`);
    setShowAddPeepModal(false);
  };

  const handleCdmFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCdmForm(prev => ({
        ...prev,
        fileName: file.name,
        fileDataUrl: typeof reader.result === 'string' ? reader.result : ''
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCdm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cdmForm.projectTitle.trim()) return;
    const created = addCdmFile({
      ...cdmForm,
      uploadedBy: 'H&S Manager'
    });
    notify(`CDM file ${created.reference} added to the H&S Manager CDM Files Bank.`);
    setShowAddCdmModal(false);
    setCdmForm({
      formType: 'F10 Notification',
      projectTitle: '',
      siteId: 'meridian-tower',
      fileName: '',
      fileDataUrl: '',
      notes: ''
    });
  };

  const handleCreatePermit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permitForm.title.trim()) return;
    const created = addSafetyPermit({
      ...permitForm,
      brandedRedRams: true
    });
    notify(`RAMS / Permit created (${created.title}) and H&S Manager notified.`);
    setShowAddPermitModal(false);
  };

  const handleLogSafetyJob = (
    title: string,
    siteId: string,
    zone: string,
    category: 'Fire Safety' | 'Electrical' | 'Plumbing' | 'General Repairs'
  ) => {
    const wo = addWorkOrder({
      siteId,
      title: `Safety Follow-Up: ${title}`,
      description: 'Created directly from the EcoLogic Health & Safety Portal.',
      zone: zone || 'Main Building',
      assetTag: 'GENERAL-BUILDING',
      category,
      type: 'Safety Check',
      priority: 'High',
      assigneeId: 'eng-4',
      reportedBy: 'Health & Safety Portal'
    });
    notify(`Maintenance job ${wo.id} created and assigned to ${wo.assigneeName}.`);
  };

  const handleOpenPolicyEditor = (pol: SafetyPolicyDocument) => {
    setEditingPolicy(pol);
    setPolicyEditForm({
      title: pol.title,
      version: pol.version,
      ramHeaderRef: pol.ramHeaderRef,
      nextReviewDate: pol.nextReviewDate,
      summary: pol.summary,
      sections: pol.sections.map(s => ({ ...s }))
    });
  };

  const handleSavePolicyEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPolicy) return;
    updateSafetyPolicy(editingPolicy.id, {
      ...policyEditForm,
      lastUpdatedBy: 'H&S Manager'
    });
    notify(`Updated "${policyEditForm.title}" (${policyEditForm.version}) in Documents.`);
    setEditingPolicy(null);
  };

  // PDF Exports
  const exportAccidentReportPdf = (singleIncident?: SafetyIncident) => {
    const doc = new jsPDF();
    doc.setFillColor(220, 38, 38); // Red header bar
    doc.rect(0, 0, 210, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text('EcoLogic Health & Safety — Official Accident & Incident Report', 14, 15);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    doc.text(
      `Generated: ${new Date().toLocaleDateString('en-GB')} · Access: H&S Manager / Facilities Manager · 3-Year System Retention`,
      14,
      32
    );

    const rows = (singleIncident ? [singleIncident] : filteredIncidents).map(i => [
      i.incidentNumber || i.id,
      i.recordCategory || i.incidentType,
      i.accidentType || 'Other',
      i.title,
      sites.find(s => s.id === i.siteId)?.name || i.siteId,
      i.reportedDate,
      i.retainedUntil || '3 Years',
      i.status
    ]);

    autoTable(doc, {
      startY: 38,
      head: [['Ref No.', 'Category', 'Accident Type', 'Description', 'Building', 'Logged', 'Kept Until', 'Status']],
      body: rows,
      styles: { fontSize: 8, cellPadding: 2.5 },
      headStyles: { fillColor: [27, 35, 88] }
    });

    const fname = singleIncident
      ? `${singleIncident.incidentNumber || 'Incident'}_Report.pdf`
      : 'EcoLogic_Accident_Incident_Summary_Report.pdf';
    doc.save(fname);
    notify(`Downloaded ${fname}`);
  };

  const exportPolicyRamPdf = (pol: SafetyPolicyDocument) => {
    const doc = new jsPDF();
    // Red RAM Headed Banner
    doc.setFillColor(220, 38, 38);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`RAM HEADED DOCUMENT · REF: ${pol.ramHeaderRef} · ${pol.version}`, 14, 10);
    doc.setFontSize(14);
    doc.text(pol.title, 14, 20);

    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.text(
      `Last Updated By: ${pol.lastUpdatedBy} on ${pol.lastUpdatedDate} | Next Review: ${pol.nextReviewDate}`,
      14,
      36
    );
    doc.setFontSize(10);
    const summaryLines = doc.splitTextToSize(pol.summary, 182);
    doc.text(summaryLines, 14, 44);

    let y = 44 + summaryLines.length * 5 + 6;
    pol.sections.forEach(sec => {
      doc.setFontSize(11);
      doc.setTextColor(185, 28, 28);
      doc.text(sec.heading, 14, y);
      y += 6;
      doc.setFontSize(9.5);
      doc.setTextColor(30, 41, 59);
      const bodyLines = doc.splitTextToSize(sec.body, 182);
      doc.text(bodyLines, 14, y);
      y += bodyLines.length * 5 + 6;
    });

    doc.save(`${pol.ramHeaderRef}_${pol.version}.pdf`);
    notify(`Downloaded Red-Branded RAM Headed PDF (${pol.ramHeaderRef}).`);
  };

  // Portal Form Cards (Staff Open Access only sees Incident Reporting, DSE Workstation Assessment, and Policies)
  const formCards = isStaffOpenAccess
    ? [
        {
          id: 'hs-incident',
          title: 'Report a health and safety incident — EcoLogic',
          subtitle: 'Create a form for Accident, Incident, or Near Miss · Auto INC number · Notifies H&S Manager · Kept 3 years',
          badge: 'Accident · Incident · Near Miss',
          isRedRams: false,
          onClick: openSafetyIncidentModal,
          illustration: (
            <svg viewBox="0 0 120 96" className="w-24 h-20 text-slate-900" fill="currentColor" aria-hidden="true">
              <circle cx="56" cy="20" r="9" />
              <path d="M46 33 L64 33 L76 47 L69 53 L60 44 L54 58 L71 74 L63 80 L45 64 L35 76 L27 70 L42 52 L44 37 L29 44 L25 36 Z" />
              <ellipse cx="64" cy="86" rx="34" ry="5" />
            </svg>
          )
        },
        {
          id: 'workstation-dse',
          title: 'DSE Workstation Risk Assessment',
          subtitle: 'Desk ergonomics, screen height, chair support & editable review dates',
          badge: 'Workstation (DSE)',
          isRedRams: false,
          onClick: () => setShowAddDseModal(true),
          illustration: <Monitor size={64} strokeWidth={1.6} className="text-[#1B2358]" />
        },
        {
          id: 'policies-docs',
          title: 'Health & Safety Policies',
          subtitle: 'Read and download company Health & Safety policies and emergency procedures',
          badge: 'Company Policies',
          isRedRams: false,
          onClick: () => handleTabSwitch('documents'),
          illustration: <FileText size={64} strokeWidth={1.6} className="text-[#1B2358]" />
        }
      ]
    : [
        {
          id: 'hs-incident',
          title: 'Report a health and safety incident — EcoLogic',
          subtitle: 'Create a form for Accident, Incident, or Near Miss · Auto INC number · Notifies H&S Manager · Kept 3 years',
          badge: 'Accident · Incident · Near Miss',
          isRedRams: false,
          onClick: openSafetyIncidentModal,
          illustration: (
            <svg viewBox="0 0 120 96" className="w-24 h-20 text-slate-900" fill="currentColor" aria-hidden="true">
              <circle cx="56" cy="20" r="9" />
              <path d="M46 33 L64 33 L76 47 L69 53 L60 44 L54 58 L71 74 L63 80 L45 64 L35 76 L27 70 L42 52 L44 37 L29 44 L25 36 Z" />
              <ellipse cx="64" cy="86" rx="34" ry="5" />
            </svg>
          )
        },
        {
          id: 'ra-proforma',
          title: 'Risk Assessment Pro Forma',
          subtitle: 'Stays online forever · Notifies H&S Manager for final sign-off · Includes DSE below',
          badge: 'Permanent Archive',
          isRedRams: false,
          onClick: () => setShowAddRaModal(true),
          illustration: <ClipboardList size={64} strokeWidth={1.6} className="text-[#1B2358]" />
        },
        {
          id: 'workstation-dse',
          title: 'Workstation Risk Assessment (DSE)',
          subtitle: 'Located under Risk Assessment · Desk ergonomics, screen height & editable review dates',
          badge: 'Under Risk Assessment',
          isRedRams: false,
          onClick: () => setShowAddDseModal(true),
          illustration: <Monitor size={64} strokeWidth={1.6} className="text-[#1B2358]" />
        },
        {
          id: 'rams-red',
          title: 'RAMS — Risk Assessment & Method Statement',
          subtitle: 'High-Risk Site RAMS & Work Permits · Notifies H&S Manager',
          badge: 'RAMS',
          isRedRams: false,
          onClick: () => setShowAddPermitModal(true),
          illustration: <ShieldAlert size={64} strokeWidth={1.6} className="text-[#1B2358]" />
        },
        {
          id: 'coshh-form',
          title: 'COSHH Assessments & Substance Templates',
          subtitle: 'Chemical hazard controls, PPE, storage & spill guidance · Editable assessment dates',
          badge: 'Templates Ready',
          isRedRams: false,
          onClick: () => handleTabSwitch('coshh'),
          illustration: <FlaskConical size={64} strokeWidth={1.6} className="text-emerald-700" />
        },
        {
          id: 'peep-form',
          title: 'PEEPs — Personal Emergency Evacuation Plans',
          subtitle: 'Blind, Deaf & Wheelchair evacuation plans & contacts · Viewable by H&S Manager & Facilities Manager',
          badge: 'H&S & FM View Only',
          isRedRams: false,
          onClick: () => handleTabSwitch('peeps'),
          illustration: <Accessibility size={64} strokeWidth={1.6} className="text-sky-700" />
        },
        {
          id: 'cdm-bank',
          title: 'CDM Files Bank — H&S Manager',
          subtitle: 'F10, PCI, CPP, Health & Safety File & Site Induction forms bank',
          badge: 'H&S Manager Only',
          isRedRams: false,
          onClick: () => handleTabSwitch('cdm'),
          illustration: <FolderLock size={64} strokeWidth={1.6} className="text-slate-700" />
        }
      ];

  const filteredFormCards = formCards.filter(card => {
    if (!formSearch.trim()) return true;
    const q = formSearch.toLowerCase();
    return card.title.toLowerCase().includes(q) || card.subtitle.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 min-w-0 bg-[#F4F6FA] text-slate-900">
        {/* Top Portal Header matching Open Access design */}
        <header className="bg-white border-b border-slate-200 px-4 md:px-7 py-3.5 flex flex-wrap items-center justify-between gap-4 sticky top-16 lg:top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            {!isStaffOpenAccess && (
              <Link
                to="/demo-dashboard"
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Building Hub</span>
              </Link>
            )}
            <h1 className="text-lg md:text-xl font-semibold text-slate-900 tracking-tight truncate">
              {isStaffOpenAccess
                ? 'EcoLogic H&S Portal — Open Access'
                : 'EcoLogic H&S Portal — Signed-In Workspace'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Building selector */}
            <div className="relative">
              <select
                value={selectedSiteId}
                onChange={e => setSelectedSiteId(e.target.value)}
                aria-label="Filter by building"
                className="appearance-none bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium py-1.5 pl-3 pr-8 rounded-lg focus:outline-none focus:border-[#1B2358] cursor-pointer"
              >
                <option value="all">All Buildings</option>
                {sites.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>

            {/* Portal Role Switcher (Staff Open Access vs Signed-In vs H&S Manager vs Facilities Manager) */}
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 px-1.5 hidden sm:inline">
                View As:
              </span>
              <button
                type="button"
                onClick={() => setPortalRole('staff')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-all',
                  portalRole === 'staff'
                    ? 'bg-white text-[#1B2358] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Staff (Open Access)
              </button>
              <button
                type="button"
                onClick={() => setPortalRole('signed-in')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-all',
                  portalRole === 'signed-in'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Signed-In
              </button>
              <button
                type="button"
                onClick={() => setPortalRole('hs-manager')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1',
                  portalRole === 'hs-manager'
                    ? 'bg-[#DC2626] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                <ShieldCheck size={12} />
                <span>H&amp;S Manager</span>
              </button>
              <button
                type="button"
                onClick={() => setPortalRole('facilities-manager')}
                className={cn(
                  'px-2.5 py-1 rounded-md text-xs font-medium transition-all',
                  portalRole === 'facilities-manager'
                    ? 'bg-[#1B2358] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Facilities Manager
              </button>
            </div>

            {isStaffOpenAccess && (
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
            )}

            {/* H&S Manager Notification Bell (Restricted to H&S Manager & Facilities Manager) */}
            {isManagerOrBackup && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowManagerNotifications(prev => !prev)}
                  className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                  title="H&S Manager Notifications"
                >
                  <Bell size={16} />
                  {unreadManagerCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadManagerCount}
                    </span>
                  )}
                </button>

                {showManagerNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-2xl z-50 overflow-hidden">
                    <div className="bg-[#1B2358] text-white px-4 py-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold">H&amp;S Manager Alerts</p>
                        <p className="text-[11px] text-white/75">
                          Auto-notified on Incidents, Pro Formas &amp; RAMS
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowManagerNotifications(false)}
                        className="text-white/70 hover:text-white"
                      >
                        <X size={15} />
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {managerNotifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500">No H&amp;S notifications yet.</p>
                      ) : (
                        managerNotifications.map(n => (
                          <div
                            key={n.id}
                            onClick={() => markNotificationRead(n.id)}
                            className={cn(
                              'p-3.5 text-xs cursor-pointer transition-colors',
                              n.read ? 'bg-white text-slate-600' : 'bg-red-50/70 text-slate-900'
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-[#B91C1C]">{n.title}</span>
                              <span className="text-[10px] text-slate-400">{n.createdAt}</span>
                            </div>
                            <p className="mt-1 text-slate-700 leading-relaxed">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Inner Portal Body: Left Navy Rail (Forms / Documents + H&S Modules) + Clean Workspace */}
        <div className="flex-grow flex flex-col md:flex-row min-w-0">
          {/* Left Navy Portal Rail matching attached screenshot */}
          <aside className="w-full md:w-52 lg:w-56 bg-[#1B2358] text-white shrink-0 flex flex-col">
            <div className="p-4 border-b border-white/10 hidden md:flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-[#DC2626] flex items-center justify-center font-bold text-xs shadow">
                H&amp;S
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">EcoLogic Safety</p>
                <p className="text-[10px] text-white/60 truncate">Open Access Portal</p>
              </div>
            </div>

            {/* Top 2 Main Portal Buttons matching screenshot (Forms & Documents) */}
            <div className="p-2.5 grid grid-cols-2 md:grid-cols-1 gap-1.5 border-b border-white/10">
              <button
                type="button"
                onClick={() => handleTabSwitch('forms')}
                className={cn(
                  'flex md:flex-col items-center justify-center gap-1.5 py-3 px-3 rounded-xl text-xs font-medium transition-all',
                  activeTab === 'forms'
                    ? 'bg-white/15 text-white shadow-inner'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <PenLine size={18} />
                <span>Forms</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabSwitch('documents')}
                className={cn(
                  'flex md:flex-col items-center justify-center gap-1.5 py-3 px-3 rounded-xl text-xs font-medium transition-all',
                  activeTab === 'documents'
                    ? 'bg-white/15 text-white shadow-inner'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <FileText size={18} />
                <span>Documents</span>
              </button>
            </div>

            {/* Direct H&S Sections */}
            <div className="p-2.5 flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
              <p className="hidden md:block px-2.5 pt-2 pb-1 text-[10px] uppercase tracking-wider text-white/45 font-semibold">
                {isStaffOpenAccess ? 'Open Access Modules' : 'Safety Modules'}
              </p>

              {!isStaffOpenAccess && (
                <button
                  type="button"
                  onClick={() => handleTabSwitch('incidents')}
                  className={cn(
                    'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                    activeTab === 'incidents'
                      ? 'bg-white/15 text-white font-semibold'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <BarChart3 size={14} />
                    <span>Accident &amp; Incidents</span>
                  </span>
                  {!isManagerOrBackup ? (
                    <Lock size={12} className="text-amber-300 shrink-0" />
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-white/15 text-[10px] tabular-nums">
                      {submittedIncidents.length}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => handleTabSwitch('risk-assessments')}
                className={cn(
                  'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                  activeTab === 'risk-assessments'
                    ? 'bg-white/15 text-white font-semibold'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                )}
              >
                <span className="flex items-center gap-2">
                  <ClipboardList size={14} />
                  <span>{isStaffOpenAccess ? 'DSE Workstation Assessments' : 'Risk Assessments & DSE'}</span>
                </span>
                {!isStaffOpenAccess && pendingManagerSignOffs.length > 0 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 font-bold text-[10px]">
                    {pendingManagerSignOffs.length}
                  </span>
                )}
              </button>

              {!isStaffOpenAccess && (
                <>
                  <button
                    type="button"
                    onClick={() => handleTabSwitch('permits')}
                    className={cn(
                      'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                      activeTab === 'permits'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <ShieldAlert size={14} />
                      <span>RAMS</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-black/20 text-[10px] tabular-nums">
                      {sitePermits.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabSwitch('coshh')}
                    className={cn(
                      'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                      activeTab === 'coshh'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <FlaskConical size={14} />
                      <span>COSHH Assessments</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabSwitch('peeps')}
                    className={cn(
                      'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                      activeTab === 'peeps'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <Accessibility size={14} />
                      <span>PEEPs &amp; Contacts</span>
                    </span>
                    {!isManagerOrBackup && <Lock size={12} className="text-amber-300 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTabSwitch('cdm')}
                    className={cn(
                      'px-3 py-2 rounded-lg text-xs flex items-center justify-between gap-2 whitespace-nowrap transition-all',
                      activeTab === 'cdm'
                        ? 'bg-white/15 text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <FolderLock size={14} />
                      <span>CDM Files Bank</span>
                    </span>
                    {!isHsManager && <Lock size={12} className="text-amber-300 shrink-0" />}
                  </button>
                </>
              )}
            </div>
          </aside>

          {/* Main Content Workspace */}
          <main className="flex-grow min-w-0 p-4 md:p-8 space-y-6">
            {toastMsg && (
              <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl flex items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-2.5 text-xs font-medium">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{toastMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setToastMsg(null)}
                  className="text-xs font-semibold text-emerald-700 hover:text-emerald-950"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: FORMS (Matches Attached Screenshot Open Access Portal)    */}
            {/* ============================================================== */}
            {activeTab === 'forms' && (
              <div className="space-y-6">
                {/* Centered Sub-Tabs: New | Drafts | Submitted */}
                <div className="flex justify-center border-b border-slate-200">
                  <div className="flex items-center gap-6">
                    {(['New', 'Drafts', 'Submitted'] as const).map(sub => {
                      const countLabel =
                        sub === 'Drafts' && draftIncidents.length > 0
                          ? ` (${draftIncidents.length})`
                          : sub === 'Submitted'
                          ? ` (${submittedIncidents.length})`
                          : '';
                      const isActive = formsSubTab === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => setFormsSubTab(sub)}
                          className={cn(
                            'pb-3 px-2 text-sm font-medium border-b-2 transition-colors',
                            isActive
                              ? 'border-[#1B2358] text-slate-900'
                              : 'border-transparent text-slate-500 hover:text-slate-800'
                          )}
                        >
                          {sub}
                          {countLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formsSubTab === 'New' && (
                  <div className="space-y-6 max-w-6xl mx-auto">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h2 className="text-2xl font-bold text-slate-900">Forms</h2>
                    </div>

                    {/* Search Bar matching screenshot */}
                    <div className="relative">
                      <Search
                        size={17}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={formSearch}
                        onChange={e => setFormSearch(e.target.value)}
                        placeholder="Search forms..."
                        className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#1B2358] shadow-xs"
                      />
                    </div>

                    {/* Icon-led Portal Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {filteredFormCards.map(card => (
                        <div
                          key={card.id}
                          onClick={card.onClick}
                          role="button"
                          tabIndex={0}
                          onKeyDown={e => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              card.onClick();
                            }
                          }}
                          className={cn(
                            'group rounded-xl border overflow-hidden transition-all cursor-pointer flex flex-col justify-between shadow-sm hover:shadow-md',
                            card.isRedRams
                              ? 'bg-white border-red-600 ring-1 ring-red-500/30'
                              : 'bg-white border-slate-200 hover:border-[#1B2358]'
                          )}
                        >
                          <div
                            className={cn(
                              'h-36 flex items-center justify-center relative px-4',
                              card.isRedRams ? 'bg-[#DC2626]' : 'bg-slate-100'
                            )}
                          >
                            {card.illustration}
                            <span
                              className={cn(
                                'absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider',
                                card.isRedRams
                                  ? 'bg-white text-[#DC2626]'
                                  : 'bg-white/90 text-slate-700 border border-slate-200'
                              )}
                            >
                              {card.badge}
                            </span>
                          </div>

                          <div className="p-4 flex items-center justify-between gap-3 bg-white">
                            <div className="min-w-0">
                              <h3
                                className={cn(
                                  'text-sm font-semibold leading-snug',
                                  card.isRedRams ? 'text-[#B91C1C]' : 'text-slate-900'
                                )}
                              >
                                {card.title}
                              </h3>
                              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                                {card.subtitle}
                              </p>
                            </div>
                            <span
                              className={cn(
                                'h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors',
                                card.isRedRams
                                  ? 'border-red-200 bg-red-50 text-[#DC2626] group-hover:bg-[#DC2626] group-hover:text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-600 group-hover:bg-[#1B2358] group-hover:text-white'
                              )}
                            >
                              <ChevronDown size={16} />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {formsSubTab === 'Drafts' && (
                  <div className="max-w-4xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">Saved Draft Reports</h3>
                        <p className="text-xs text-slate-500">
                          Drafts stay local until you submit them to assign an official INC number and notify the H&amp;S Manager.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={openSafetyIncidentModal}
                        className="px-3.5 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-medium"
                      >
                        + New Report
                      </button>
                    </div>
                    {draftIncidents.length === 0 ? (
                      <p className="text-sm text-slate-500 py-8 text-center">
                        No saved drafts right now. When filling out an incident form, click &ldquo;Save as Draft&rdquo; to resume later.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {draftIncidents.map(d => (
                          <div
                            key={d.id}
                            className="p-4 rounded-xl border border-amber-200 bg-amber-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <span className="text-[11px] font-mono font-semibold text-amber-800">
                                {d.incidentNumber} · Draft ({d.recordCategory})
                              </span>
                              <p className="text-sm font-semibold text-slate-900 mt-0.5">{d.title}</p>
                              <p className="text-xs text-slate-600">
                                {sites.find(s => s.id === d.siteId)?.name} · {d.zone}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                submitDraftIncident(d.id);
                                notify(`${d.incidentNumber} submitted and H&S Manager notified.`);
                              }}
                              className="px-4 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-medium shrink-0"
                            >
                              Submit &amp; Notify H&amp;S Manager
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {formsSubTab === 'Submitted' && (
                  <div className="max-w-5xl mx-auto bg-white rounded-xl border border-slate-200 p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          Submitted Portal Forms &amp; Routing
                        </h3>
                        <p className="text-xs text-slate-500">
                          Confidential accident/incident logs are viewable only by H&amp;S Manager and Facilities Manager.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleTabSwitch('risk-assessments')}
                          className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {isStaffOpenAccess ? 'DSE Workstation Assessments' : 'Open Risk Assessments'}
                        </button>
                        {!isStaffOpenAccess && (
                          <button
                            type="button"
                            onClick={() => handleTabSwitch('incidents')}
                            className="px-3 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-medium"
                          >
                            Open Accident Register
                          </button>
                        )}
                      </div>
                    </div>

                    {!isManagerOrBackup ? (
                      <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                        <Lock size={28} className="mx-auto text-[#1B2358]" />
                        <h4 className="text-sm font-semibold text-slate-900">
                          Accident &amp; Incident Register Restricted to H&amp;S Manager / Facilities Manager
                        </h4>
                        <p className="text-xs text-slate-600 max-w-lg mx-auto">
                          Any reports you submit are immediately numbered (INC-YYYY-XXXX), sent to the H&amp;S Manager, and kept securely for 3 years.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {submittedIncidents.slice(0, 6).map(inc => (
                          <div
                            key={inc.id}
                            className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-[#1B2358]">{inc.incidentNumber}</span>
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                                  {inc.recordCategory}
                                </span>
                                <span className="text-slate-500">
                                  Kept 3 yrs until {inc.retainedUntil}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-slate-900 mt-1">{inc.title}</p>
                            </div>
                            <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-medium shrink-0">
                              H&amp;S Manager Notified
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: DOCUMENTS (Policies Live Here + Red RAM Headed Templates) */}
            {/* ============================================================== */}
            {activeTab === 'documents' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                      Health &amp; Safety Document Library
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                      {isStaffOpenAccess
                        ? 'Health & Safety Policies'
                        : 'Documents, Policies & RAM Headed Templates'}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      {isStaffOpenAccess
                        ? 'Official company Health & Safety policies and emergency procedures.'
                        : 'Company H&S Policies live here. RAMS & RAM-headed templates can be updated directly by the H&S Manager.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {isHsManager ? (
                      <span className="px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-[#B91C1C] text-xs font-semibold flex items-center gap-1.5">
                        <Unlock size={13} />
                        <span>H&amp;S Manager Edit Mode Active</span>
                      </span>
                    ) : isStaffOpenAccess ? (
                      <span className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold">
                        View Only
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPortalRole('hs-manager')}
                        className="px-3.5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Edit3 size={13} />
                        <span>Switch to H&amp;S Manager to Edit Policies</span>
                      </button>
                    )}
                    {!isStaffOpenAccess && (
                      <button
                        type="button"
                        onClick={() => handleTabSwitch('cdm')}
                        className="px-3.5 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1.5"
                      >
                        <FolderLock size={13} />
                        <span>CDM Files Bank (H&amp;S Mgr)</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Policies */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {safetyPolicies
                    .filter(pol => !isStaffOpenAccess || pol.docCategory !== 'RAMS Template')
                    .map(pol => (
                    <div
                      key={pol.id}
                      className="bg-white rounded-xl border border-red-200 overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      {/* Header Banner */}
                      <div>
                        <div className="bg-[#DC2626] text-white px-5 py-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-red-100">
                              <span>{isStaffOpenAccess ? pol.docCategory : `RAM HEADED · ${pol.ramHeaderRef}`}</span>
                              {!isStaffOpenAccess && (
                                <>
                                  <span>·</span>
                                  <span>{pol.docCategory}</span>
                                </>
                              )}
                            </div>
                            <h3 className="text-base font-bold text-white mt-0.5 leading-snug">
                              {pol.title}
                            </h3>
                          </div>
                          <span className="px-2.5 py-1 rounded bg-white text-[#DC2626] font-mono text-xs font-bold shrink-0">
                            {pol.version}
                          </span>
                        </div>

                        <div className="p-5 space-y-3">
                          <p className="text-xs text-slate-700 leading-relaxed">{pol.summary}</p>
                          <div className="space-y-2">
                            {pol.sections.slice(0, 2).map((sec, idx) => (
                              <div key={idx} className="p-3 rounded-lg bg-red-50/50 border border-red-100">
                                <p className="text-xs font-semibold text-[#B91C1C]">{sec.heading}</p>
                                <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{sec.body}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-[11px] text-slate-500">
                          <p>
                            Updated by <span className="font-medium text-slate-800">{pol.lastUpdatedBy}</span>
                          </p>
                          <p className="font-mono text-[10px]">
                            Updated: {pol.lastUpdatedDate} · Review: {pol.nextReviewDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingPolicy(pol)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1"
                          >
                            <Eye size={13} />
                            <span>Read</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => exportPolicyRamPdf(pol)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-medium flex items-center gap-1"
                          >
                            <Download size={13} />
                            <span>PDF</span>
                          </button>
                          {isHsManager && (
                            <button
                              type="button"
                              onClick={() => handleOpenPolicyEditor(pol)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-medium flex items-center gap-1"
                            >
                              <Edit3 size={13} />
                              <span>Edit</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* RESTRICTED ROUTE GUARD FOR STAFF OPEN ACCESS                   */}
            {/* ============================================================== */}
            {isStaffOpenAccess &&
              (activeTab === 'incidents' ||
                activeTab === 'permits' ||
                activeTab === 'coshh' ||
                activeTab === 'peeps' ||
                activeTab === 'cdm') && (
                <div className="max-w-2xl mx-auto bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                  <div className="h-14 w-14 rounded-2xl bg-slate-100 border border-slate-200 text-[#1B2358] flex items-center justify-center mx-auto">
                    <Lock size={28} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Sign-In Access Required
                  </h2>
                  <p className="text-sm text-slate-600 max-w-md mx-auto">
                    This section is only available to signed-in account holders. Staff Open Access includes reporting Health &amp; Safety incidents, viewing Company Policies, and DSE Workstation Risk Assessments.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                      to="/login"
                      className="px-5 py-2.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      Sign In with Your Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleTabSwitch('forms')}
                      className="px-5 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                    >
                      Back to Report H&amp;S Incident
                    </button>
                  </div>
                </div>
              )}

            {/* ============================================================== */}
            {/* TAB: ACCIDENT & INCIDENT REPORTING (H&S Mgr & Facilities Mgr)  */}
            {/* ============================================================== */}
            {!isStaffOpenAccess && activeTab === 'incidents' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                        H&amp;S Manager &amp; Facilities Manager Only
                      </span>
                      <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-800 text-[10px] font-semibold">
                        Kept on System for 3 Years
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mt-1.5">
                      Online Accident, Incident &amp; Near-Miss Register
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Sequential INC numbering, automatic H&amp;S Manager alerts, 3-year retention tracking, split diagrams &amp; PDF Accident Reports.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={openSafetyIncidentModal}
                      className="px-4 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Plus size={14} />
                      <span>Log Accident / Incident</span>
                    </button>
                    {isManagerOrBackup && (
                      <button
                        type="button"
                        onClick={() => exportAccidentReportPdf()}
                        className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Download size={14} />
                        <span>Create Accident Report (PDF)</span>
                      </button>
                    )}
                  </div>
                </div>

                {!isManagerOrBackup ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                    <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                      <Lock size={28} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Confidential Register — Restricted to H&amp;S Manager &amp; Facilities Manager
                    </h3>
                    <p className="text-sm text-slate-600 max-w-xl mx-auto">
                      While everyone can load into EcoLogic H&amp;S and submit incidents or near-misses, viewing the full accident register, analytics charts, and personal injury records is restricted to the <strong>H&amp;S Manager</strong> and <strong>Facilities Manager</strong>.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setPortalRole('hs-manager')}
                        className="px-4 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold"
                      >
                        Unlock as H&amp;S Manager
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortalRole('facilities-manager')}
                        className="px-4 py-2.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold"
                      >
                        Unlock as Facilities Manager
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Diagrams & Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-900">
                          Split: Accident vs Incident vs Near Miss
                        </h3>
                        <p className="text-xs text-slate-500 mb-3">
                          Breakdown of all logged numbered records ({submittedIncidents.length} total)
                        </p>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={categorySplitData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={52}
                                outerRadius={86}
                                paddingAngle={3}
                              >
                                {categorySplitData.map((entry, idx) => (
                                  <Cell key={idx} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                              <Legend />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-900">
                          Split Between Types of Accidents &amp; Incidents
                        </h3>
                        <p className="text-xs text-slate-500 mb-3">
                          Slips/trips, manual handling, equipment, cuts &amp; fire/electrical
                        </p>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={accidentTypeSplitData} margin={{ top: 8, right: 16, left: -12, bottom: 20 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                              <XAxis
                                dataKey="type"
                                tick={{ fontSize: 10, fill: '#475569' }}
                                interval={0}
                                angle={-15}
                                textAnchor="end"
                              />
                              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                              <Tooltip />
                              <Legend />
                              <Bar dataKey="Accidents" fill="#DC2626" radius={[4, 4, 0, 0]} />
                              <Bar dataKey="IncidentsAndNearMiss" name="Incident / Near Miss" fill="#1B2358" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Filter Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-2">
                        {(['All', ...ACCIDENT_CATEGORIES] as const).map(cat => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setIncidentCatFilter(cat)}
                            className={cn(
                              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                              incidentCatFilter === cat
                                ? 'bg-[#1B2358] text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                            )}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <span className="text-xs text-slate-500">
                        Showing {filteredIncidents.length} numbered record(s)
                      </span>
                    </div>

                    {/* Incident List */}
                    <div className="space-y-4">
                      {filteredIncidents.map(inc => (
                        <div
                          key={inc.id}
                          className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded bg-[#1B2358] text-white font-mono text-xs font-bold">
                                {inc.incidentNumber || inc.id}
                              </span>
                              <span
                                className={cn(
                                  'px-2.5 py-0.5 rounded text-xs font-semibold',
                                  inc.recordCategory === 'Accident'
                                    ? 'bg-red-100 text-[#B91C1C]'
                                    : inc.recordCategory === 'Near Miss'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                                )}
                              >
                                {inc.recordCategory || inc.incidentType}
                              </span>
                              {inc.accidentType && (
                                <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs">
                                  Type: {inc.accidentType}
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-medium">
                                Kept 3 Years Until {inc.retainedUntil || '2029-12-09'}
                              </span>
                            </div>

                            <h3 className="text-base font-semibold text-slate-900">{inc.title}</h3>
                            <p className="text-xs text-slate-500">
                              {sites.find(s => s.id === inc.siteId)?.name} · {inc.zone} · Reported by{' '}
                              <span className="font-medium text-slate-700">{inc.reportedBy}</span> on {inc.reportedDate}
                              {inc.notifiedManagerAt ? ` · H&S Manager notified (${inc.notifiedManagerAt})` : ''}
                            </p>
                            <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                              Immediate action: {inc.immediateAction}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => exportAccidentReportPdf(inc)}
                              className="px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-[#DC2626] hover:text-white text-[#B91C1C] text-xs font-medium flex items-center gap-1.5 transition-colors"
                            >
                              <Download size={13} />
                              <span>PDF Report</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLogSafetyJob(inc.title, inc.siteId, inc.zone, 'General Repairs')}
                              className="px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium flex items-center gap-1.5"
                            >
                              <Wrench size={13} />
                              <span>Repair Job</span>
                            </button>
                            <select
                              value={inc.status}
                              onChange={e => {
                                updateSafetyIncidentStatus(inc.id, e.target.value as SafetyIncident['status']);
                                notify(`${inc.incidentNumber} marked ${e.target.value}.`);
                              }}
                              aria-label={`Status for ${inc.title}`}
                              className="rounded-lg px-3 py-2 text-xs font-medium border border-slate-300 bg-white text-slate-800 cursor-pointer"
                            >
                              <option value="Open">Open</option>
                              <option value="Investigating">Investigating</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: RISK ASSESSMENTS & WORKSTATION (DSE) (Permanent Online)   */}
            {/* ============================================================== */}
            {activeTab === 'risk-assessments' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                          Stored Online Forever
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                          Everyone Can View &amp; Change Template Dates
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 mt-1.5">
                        {isStaffOpenAccess
                          ? 'DSE Workstation Risk Assessments'
                          : 'Risk Assessments, Pro Formas & Workstation (DSE)'}
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {isStaffOpenAccess
                          ? 'Complete your DSE Workstation Risk Assessment and update your assessment or review dates.'
                          : 'All Risk Assessments stay online permanently. Submitting a Pro Forma notifies the H&S Manager for final sign-off. Workstation Risk Assessments (DSE) live right here under Risk Assessment.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddDseModal(true)}
                        className="px-3.5 py-2 rounded-lg border border-[#1B2358] text-[#1B2358] hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Monitor size={14} />
                        <span>New Workstation (DSE)</span>
                      </button>
                      {!isStaffOpenAccess && (
                        <button
                          type="button"
                          onClick={() => setShowAddRaModal(true)}
                          className="px-4 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Plus size={14} />
                          <span>New Pro Forma / Template</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sub-Navigation under Risk Assessment */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    {(isStaffOpenAccess
                      ? (['All', 'Workstation (DSE)', 'Template', 'Pro Forma'] as const)
                      : (['All', 'Pro Forma', 'Template', 'Workstation (DSE)', 'RAMS'] as const)
                    ).map(sub => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setRaSubFilter(sub)}
                        className={cn(
                          'px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors',
                          raSubFilter === sub
                            ? 'bg-[#1B2358] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        )}
                      >
                        {sub === 'All'
                          ? isStaffOpenAccess
                            ? 'All Workstation & General Assessments'
                            : 'All Risk Assessments'
                          : sub === 'Workstation (DSE)'
                          ? 'Workstation Risk Assessments (DSE)'
                          : sub === 'Template'
                          ? 'Templates (Editable Dates)'
                          : sub}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {siteRiskAssessments.map(ra => {
                    const draftDates = raDatesDraft[ra.id] || {
                      assessmentDate: ra.assessmentDate,
                      reviewDate: ra.reviewDate
                    };
                    return (
                      <div
                        key={ra.id}
                        className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs flex flex-col justify-between"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded font-mono text-xs font-bold bg-[#1B2358] text-white">
                                {ra.reference}
                              </span>
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                                {ra.assessmentKind}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                              Retained Forever
                            </span>
                          </div>

                          <h3 className="text-base font-bold text-slate-900">{ra.title}</h3>
                          <p className="text-xs text-slate-500">
                            {sites.find(s => s.id === ra.siteId)?.name} · {ra.zone} · Assessor:{' '}
                            <span className="font-medium text-slate-700">{ra.assessorName}</span>
                          </p>

                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700 space-y-1">
                            <p>
                              <strong>Hazards:</strong> {ra.hazardsSummary}
                            </p>
                            <p>
                              <strong>Controls:</strong> {ra.controlsSummary}
                            </p>
                          </div>

                          {/* Editable Dates for Everyone */}
                          <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 space-y-2">
                            <p className="text-[11px] font-semibold text-[#1B2358] flex items-center gap-1.5">
                              <Calendar size={12} />
                              <span>Editable Assessment &amp; Review Dates (Available to Everyone)</span>
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              <label className="text-[10px] text-slate-600">
                                Assessment Date
                                <input
                                  type="date"
                                  value={draftDates.assessmentDate}
                                  onChange={e =>
                                    setRaDatesDraft(prev => ({
                                      ...prev,
                                      [ra.id]: { ...draftDates, assessmentDate: e.target.value }
                                    }))
                                  }
                                  className="mt-0.5 w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-slate-800"
                                />
                              </label>
                              <label className="text-[10px] text-slate-600">
                                Next Review Date
                                <input
                                  type="date"
                                  value={draftDates.reviewDate}
                                  onChange={e =>
                                    setRaDatesDraft(prev => ({
                                      ...prev,
                                      [ra.id]: { ...draftDates, reviewDate: e.target.value }
                                    }))
                                  }
                                  className="mt-0.5 w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono text-slate-800"
                                />
                              </label>
                            </div>
                            {(draftDates.assessmentDate !== ra.assessmentDate ||
                              draftDates.reviewDate !== ra.reviewDate) && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateRiskAssessmentDates(
                                    ra.id,
                                    draftDates.assessmentDate,
                                    draftDates.reviewDate
                                  );
                                  notify(`Updated dates on ${ra.reference}.`);
                                }}
                                className="px-3 py-1 rounded bg-[#1B2358] text-white text-[11px] font-semibold"
                              >
                                Save Updated Dates
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span
                            className={cn(
                              'px-2.5 py-1 rounded-md font-semibold text-[11px]',
                              ra.status === 'Signed Off'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ra.status === 'Awaiting H&S Manager Sign-Off'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            )}
                          >
                            {ra.status === 'Signed Off'
                              ? `Signed Off by ${ra.signedOffBy || 'H&S Manager'}`
                              : ra.status}
                          </span>

                          {ra.status === 'Awaiting H&S Manager Sign-Off' && (
                            isHsManager ? (
                              <button
                                type="button"
                                onClick={() => {
                                  signOffRiskAssessment(ra.id, 'H&S Manager');
                                  notify(`${ra.reference} signed off by H&S Manager.`);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1"
                              >
                                <Check size={13} />
                                <span>Final Sign-Off (H&amp;S Manager)</span>
                              </button>
                            ) : isStaffOpenAccess ? (
                              <span className="text-[11px] text-amber-700 font-medium">
                                Pending H&amp;S Manager Sign-Off
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPortalRole('hs-manager')}
                                className="text-[11px] text-[#DC2626] font-medium hover:underline"
                              >
                                H&amp;S Manager notified · Switch to H&amp;S Manager to Sign Off
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: COSHH ASSESSMENTS & TEMPLATES                             */}
            {/* ============================================================== */}
            {!isStaffOpenAccess && activeTab === 'coshh' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">COSHH Assessments &amp; Templates</h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Control of Substances Hazardous to Health templates — PPE, storage, first aid, spill procedures &amp; editable dates.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddCoshhModal(true)}
                    className="px-4 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    <Plus size={14} />
                    <span>Add COSHH Assessment / Template</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {siteCoshh.map(c => {
                    const draft = coshhDatesDraft[c.id] || {
                      assessmentDate: c.assessmentDate,
                      reviewDate: c.reviewDate
                    };
                    return (
                      <div key={c.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3 shadow-xs flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono text-xs font-bold">
                              {c.reference}
                            </span>
                            {c.isTemplate && (
                              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                                Template
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-slate-900">{c.substanceName}</h3>
                          <p className="text-xs text-slate-500">
                            {c.manufacturer} · {sites.find(s => s.id === c.siteId)?.name}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {c.hazardLabels.map(lbl => (
                              <span
                                key={lbl}
                                className="px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#B91C1C] text-[10px] font-semibold"
                              >
                                {lbl}
                              </span>
                            ))}
                          </div>
                          <div className="text-xs text-slate-700 space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <p><strong>PPE:</strong> {c.ppeRequired}</p>
                            <p><strong>Storage:</strong> {c.storageLocation}</p>
                            <p><strong>First Aid:</strong> {c.firstAidAction}</p>
                            <p><strong>Spill:</strong> {c.spillControl}</p>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <label className="text-[10px] text-slate-600">
                              Assessment Date
                              <input
                                type="date"
                                value={draft.assessmentDate}
                                onChange={e =>
                                  setCoshhDatesDraft(prev => ({
                                    ...prev,
                                    [c.id]: { ...draft, assessmentDate: e.target.value }
                                  }))
                                }
                                className="mt-0.5 w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                              />
                            </label>
                            <label className="text-[10px] text-slate-600">
                              Review Date
                              <input
                                type="date"
                                value={draft.reviewDate}
                                onChange={e =>
                                  setCoshhDatesDraft(prev => ({
                                    ...prev,
                                    [c.id]: { ...draft, reviewDate: e.target.value }
                                  }))
                                }
                                className="mt-0.5 w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-mono"
                              />
                            </label>
                          </div>
                          {(draft.assessmentDate !== c.assessmentDate || draft.reviewDate !== c.reviewDate) && (
                            <button
                              type="button"
                              onClick={() => {
                                updateCoshhDates(c.id, draft.assessmentDate, draft.reviewDate);
                                notify(`Updated COSHH dates for ${c.reference}.`);
                              }}
                              className="w-full py-1.5 rounded bg-[#1B2358] text-white text-xs font-semibold"
                            >
                              Save COSHH Dates
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: PEEPs (H&S Manager & Facilities Manager View Only)        */}
            {/* ============================================================== */}
            {!isStaffOpenAccess && activeTab === 'peeps' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                        H&amp;S Manager &amp; Facilities Manager View Only
                      </span>
                      <h2 className="text-2xl font-bold text-slate-900 mt-1.5">
                        PEEPs — Personal Emergency Evacuation Plans
                      </h2>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Tailored evacuation support for Blind / Visually Impaired, Deaf / Hearing Impaired, and Wheelchair / Mobility needs with named Point of Contact phone numbers.
                      </p>
                    </div>
                    {isManagerOrBackup && (
                      <button
                        type="button"
                        onClick={() => setShowAddPeepModal(true)}
                        className="px-4 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                      >
                        <Plus size={14} />
                        <span>Add PEEP &amp; Point of Contact</span>
                      </button>
                    )}
                  </div>

                  {isManagerOrBackup && (
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                      {(
                        [
                          'All',
                          'Blind / Visually Impaired',
                          'Deaf / Hearing Impaired',
                          'Wheelchair / Mobility',
                          'Other Mobility / Medical'
                        ] as const
                      ).map(cat => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPeepFilter(cat)}
                          className={cn(
                            'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                            peepFilter === cat
                              ? 'bg-[#1B2358] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {!isManagerOrBackup ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                    <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
                      <Lock size={28} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      PEEPs Restricted to H&amp;S Manager &amp; Facilities Manager
                    </h3>
                    <p className="text-sm text-slate-600 max-w-xl mx-auto">
                      Personal Emergency Evacuation Plans contain confidential medical and evacuation support details and are restricted to view by the <strong>H&amp;S Manager</strong> and <strong>Facilities Manager</strong>.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setPortalRole('hs-manager')}
                        className="px-4 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold"
                      >
                        Unlock as H&amp;S Manager
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortalRole('facilities-manager')}
                        className="px-4 py-2.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold"
                      >
                        Unlock as Facilities Manager
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {sitePeeps.map(p => (
                      <div key={p.id} className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5 shadow-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded bg-[#1B2358] text-white font-mono text-xs font-bold">
                            {p.reference}
                          </span>
                          <span className="px-2.5 py-0.5 rounded bg-sky-100 text-sky-900 text-[11px] font-semibold">
                            {p.supportCategory}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-base font-bold text-slate-900">{p.personName}</h3>
                          <p className="text-xs text-slate-500">
                            {sites.find(s => s.id === p.siteId)?.name} · {p.floorAndArea}
                          </p>
                        </div>

                        {/* Highlighted Point of Contact Box */}
                        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                          <p className="text-[10px] uppercase tracking-wider font-bold text-amber-900 flex items-center gap-1.5">
                            <Phone size={12} />
                            <span>Designated Point of Contact</span>
                          </p>
                          <p className="text-sm font-bold text-slate-900">{p.pointOfContactName}</p>
                          <p className="text-[11px] text-slate-700">{p.pointOfContactRole}</p>
                          <p className="text-xs font-mono font-semibold text-[#1B2358]">
                            {p.pointOfContactPhone}
                          </p>
                          <p className="text-[11px] text-slate-600 pt-1 border-t border-amber-200/70">
                            Backup Contact: <strong>{p.backupContactName}</strong> ({p.backupContactPhone})
                          </p>
                        </div>

                        <div className="text-xs text-slate-700 space-y-1.5">
                          <p><strong>Refuge Point:</strong> {p.refugePoint}</p>
                          <p><strong>Route:</strong> {p.evacuationRoute}</p>
                          <p><strong>Equipment:</strong> {p.equipmentRequired}</p>
                        </div>

                        <p className="text-[11px] text-slate-400 font-mono pt-2 border-t border-slate-100">
                          Review Date: {p.reviewDate}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: RAMS & PERMITS                                            */}
            {/* ============================================================== */}
            {!isStaffOpenAccess && activeTab === 'permits' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#1B2358]">
                      RAMS &amp; SITE PERMITS
                    </p>
                    <h2 className="text-2xl font-bold text-slate-900 mt-0.5">
                      Risk Assessments &amp; Method Statements (RAMS)
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      RAMS controls, method statements, and active contractor site permits.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddPermitModal(true)}
                    className="px-4 py-2.5 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0 shadow-xs"
                  >
                    <Plus size={14} />
                    <span>Issue RAMS / Permit</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {sitePermits.map(p => (
                    <div
                      key={p.id}
                      className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
                    >
                      <div>
                        <div className="bg-[#1B2358] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider">
                            RAMS · {p.permitType}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-white text-[#1B2358] text-[10px] font-bold">
                            {p.hazardLevel} Risk
                          </span>
                        </div>
                        <div className="p-4 space-y-2.5">
                          <h3 className="text-base font-bold text-slate-900">{p.title}</h3>
                          <p className="text-xs text-slate-500">
                            {sites.find(s => s.id === p.siteId)?.name} · {p.zone}
                          </p>
                          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 space-y-1">
                            <p><strong>Safety Controls:</strong> {p.controlsSummary}</p>
                            {p.methodStatement && (
                              <p className="pt-1 border-t border-slate-200">
                                <strong>Method Statement:</strong> {p.methodStatement}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                        <div className="text-[11px] text-slate-600">
                          <p>Lead: <strong>{p.contractorOrLead}</strong></p>
                          <p className="font-mono text-[10px]">Valid until {p.validUntil}</p>
                        </div>
                        <select
                          value={p.status}
                          onChange={e => {
                            updateSafetyPermitStatus(p.id, e.target.value as SafetyPermit['status']);
                            notify(`RAMS / Permit updated to ${e.target.value}.`);
                          }}
                          aria-label={`Permit status for ${p.title}`}
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold border border-slate-300 bg-white text-slate-800 cursor-pointer"
                        >
                          <option value="Active">Active</option>
                          <option value="Approved">Approved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* TAB: CDM FILES BANK (Strictly H&S Manager)                     */}
            {/* ============================================================== */}
            {!isStaffOpenAccess && activeTab === 'cdm' && (
              <div className="max-w-6xl mx-auto space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div>
                    <span className="px-2.5 py-0.5 rounded bg-red-100 text-[#B91C1C] text-[10px] font-bold uppercase tracking-wider">
                      H&amp;S Manager Only
                    </span>
                    <h2 className="text-2xl font-bold text-slate-900 mt-1.5">
                      CDM Files &amp; Forms Bank (H&amp;S Manager)
                    </h2>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Central bank of F10 Notifications, Pre-Construction Information, Construction Phase Plans, Health &amp; Safety Files, and Site Induction Registers.
                    </p>
                  </div>
                  {isHsManager && (
                    <button
                      type="button"
                      onClick={() => setShowAddCdmModal(true)}
                      className="px-4 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                    >
                      <Upload size={14} />
                      <span>Upload CDM Form</span>
                    </button>
                  )}
                </div>

                {!isHsManager ? (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4 shadow-xs">
                    <div className="h-14 w-14 rounded-2xl bg-red-50 border border-red-200 text-[#DC2626] flex items-center justify-center mx-auto">
                      <FolderLock size={28} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">
                      CDM Files Bank Restricted to H&amp;S Manager
                    </h3>
                    <p className="text-sm text-slate-600 max-w-lg mx-auto">
                      CDM construction files (F10, PCI, CPP, Health &amp; Safety Files) are managed exclusively by the H&amp;S Manager.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPortalRole('hs-manager')}
                      className="px-5 py-2.5 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold"
                    >
                      Switch View to H&amp;S Manager
                    </button>
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                            <th className="py-3 px-4">Reference</th>
                            <th className="py-3 px-4">CDM Form Type</th>
                            <th className="py-3 px-4">Project &amp; Building</th>
                            <th className="py-3 px-4">File</th>
                            <th className="py-3 px-4">Uploaded</th>
                            <th className="py-3 px-4">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {siteCdmFiles.map(f => (
                            <tr key={f.id} className="hover:bg-slate-50">
                              <td className="py-3.5 px-4 font-mono font-bold text-[#1B2358] whitespace-nowrap">
                                {f.reference}
                              </td>
                              <td className="py-3.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                                {f.formType}
                              </td>
                              <td className="py-3.5 px-4 max-w-sm">
                                <p className="font-medium text-slate-900">{f.projectTitle}</p>
                                <p className="text-[11px] text-slate-500">
                                  {sites.find(s => s.id === f.siteId)?.name} · {f.notes}
                                </p>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {f.fileDataUrl ? (
                                  <a
                                    href={f.fileDataUrl}
                                    download={f.fileName || 'cdm_form.pdf'}
                                    className="text-[#1B2358] hover:underline font-medium inline-flex items-center gap-1"
                                  >
                                    <Download size={12} />
                                    <span>{f.fileName}</span>
                                  </a>
                                ) : (
                                  <span className="font-mono text-slate-600">{f.fileName}</span>
                                )}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                                {f.uploadedDate}
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <select
                                  value={f.status}
                                  onChange={e => {
                                    updateCdmFileStatus(f.id, e.target.value as CdmFileRecord['status']);
                                    notify(`Updated ${f.reference} to ${e.target.value}.`);
                                  }}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 cursor-pointer"
                                >
                                  <option value="Active">Active</option>
                                  <option value="Approved">Approved</option>
                                  <option value="Archived">Archived</option>
                                </select>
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

          </main>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODAL: REPORT H&S OR SECURITY INCIDENT (Auto INC #, Notifies H&S Mgr)*/}
      {/* ==================================================================== */}
      {showAddIncidentModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddIncidentModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X size={16} />
            </button>
            <div>
              <span className="px-2.5 py-0.5 rounded bg-[#1B2358] text-white text-[10px] font-bold uppercase tracking-wider">
                Auto INC Number · H&amp;S Manager Notified · Kept 3 Years
              </span>
              <h3 className="text-xl font-bold mt-2">
                Report a Health &amp; Safety Incident
              </h3>
            </div>
            <form onSubmit={e => handleSubmitIncident(e, false)} className="space-y-3.5">
              {/* Prominent Form Type Selector: Accident, Incident, Near Miss */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-1.5">
                  Select Form Type
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {ACCIDENT_CATEGORIES.map(cat => {
                    const selected = incidentForm.recordCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setIncidentForm({
                            ...incidentForm,
                            recordCategory: cat,
                            incidentType:
                              cat === 'Near Miss'
                                ? 'Near Miss'
                                : cat === 'Accident'
                                ? 'Accident'
                                : 'Hazard Spotted'
                          })
                        }
                        className={cn(
                          'py-2 px-3 rounded-lg border text-xs font-semibold transition-all',
                          selected
                            ? cat === 'Accident'
                              ? 'bg-[#DC2626] text-white border-[#DC2626] shadow-xs'
                              : cat === 'Near Miss'
                              ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-xs'
                              : 'bg-[#1B2358] text-white border-[#1B2358] shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-medium text-slate-700">
                  Category
                  <select
                    value={incidentForm.recordCategory}
                    onChange={e => {
                      const cat = e.target.value as IncidentRecordCategory;
                      setIncidentForm({
                        ...incidentForm,
                        recordCategory: cat,
                        incidentType:
                          cat === 'Near Miss'
                            ? 'Near Miss'
                            : cat === 'Accident'
                            ? 'Accident'
                            : 'Hazard Spotted'
                      });
                    }}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  >
                    {ACCIDENT_CATEGORIES.map(c => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-700">
                  Type of Accident / Cause
                  <select
                    value={incidentForm.accidentType}
                    onChange={e =>
                      setIncidentForm({ ...incidentForm, accidentType: e.target.value as AccidentTypeCategory })
                    }
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  >
                    {ACCIDENT_TYPES.map(t => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-xs font-medium text-slate-700">
                What happened? (Simple summary)
                <input
                  type="text"
                  required
                  placeholder="e.g. Slip on wet tiles near Ground Floor Cafe"
                  value={incidentForm.title}
                  onChange={e => setIncidentForm({ ...incidentForm, title: e.target.value })}
                  className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-medium text-slate-700">
                  Building
                  <select
                    value={incidentForm.siteId}
                    onChange={e => setIncidentForm({ ...incidentForm, siteId: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  >
                    {sites.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-xs font-medium text-slate-700">
                  Severity
                  <select
                    value={incidentForm.severity}
                    onChange={e =>
                      setIncidentForm({ ...incidentForm, severity: e.target.value as SafetyIncident['severity'] })
                    }
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Location / Room"
                  value={incidentForm.zone}
                  onChange={e => setIncidentForm({ ...incidentForm, zone: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Your Name"
                  value={incidentForm.reportedBy}
                  onChange={e => setIncidentForm({ ...incidentForm, reportedBy: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <input
                type="text"
                placeholder="Person involved (if any)"
                value={incidentForm.personInvolved}
                onChange={e => setIncidentForm({ ...incidentForm, personInvolved: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />

              <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incidentForm.firstAidGiven}
                    onChange={e => setIncidentForm({ ...incidentForm, firstAidGiven: e.target.checked })}
                  />
                  <span>First aid given</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={incidentForm.riddorReportable}
                    onChange={e => setIncidentForm({ ...incidentForm, riddorReportable: e.target.checked })}
                  />
                  <span>RIDDOR reportable review</span>
                </label>
              </div>

              <textarea
                rows={3}
                placeholder="Immediate safety action taken..."
                value={incidentForm.immediateAction}
                onChange={e => setIncidentForm({ ...incidentForm, immediateAction: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={e => handleSubmitIncident(e as any, true)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Save as Draft
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  Submit &amp; Notify H&amp;S Manager
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: RISK ASSESSMENT PRO FORMA / TEMPLATE                          */}
      {/* ==================================================================== */}
      {showAddRaModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddRaModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X size={16} />
            </button>
            <div>
              <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase">
                Stays Online Forever · H&amp;S Manager Sign-Off
              </span>
              <h3 className="text-xl font-bold mt-1.5">Risk Assessment Pro Forma / Template</h3>
            </div>
            <form onSubmit={handleCreateRa} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={raForm.assessmentKind}
                  onChange={e =>
                    setRaForm({ ...raForm, assessmentKind: e.target.value as RiskAssessmentRecord['assessmentKind'] })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Pro Forma">Pro Forma (Notifies H&amp;S Mgr)</option>
                  <option value="Template">Public Template</option>
                  {!isStaffOpenAccess && <option value="RAMS">RAMS</option>}
                </select>
                <select
                  value={raForm.siteId}
                  onChange={e => setRaForm({ ...raForm, siteId: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Risk Assessment Title"
                value={raForm.title}
                onChange={e => setRaForm({ ...raForm, title: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Zone / Area"
                  value={raForm.zone}
                  onChange={e => setRaForm({ ...raForm, zone: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Assessor Name"
                  value={raForm.assessorName}
                  onChange={e => setRaForm({ ...raForm, assessorName: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Hazards identified..."
                value={raForm.hazardsSummary}
                onChange={e => setRaForm({ ...raForm, hazardsSummary: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                required
                placeholder="Control measures..."
                value={raForm.controlsSummary}
                onChange={e => setRaForm({ ...raForm, controlsSummary: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[11px] text-slate-600">
                  Assessment Date
                  <input
                    type="date"
                    value={raForm.assessmentDate}
                    onChange={e => setRaForm({ ...raForm, assessmentDate: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
                <label className="text-[11px] text-slate-600">
                  Review Date
                  <input
                    type="date"
                    value={raForm.reviewDate}
                    onChange={e => setRaForm({ ...raForm, reviewDate: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddRaModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-semibold">
                  Save Forever &amp; Notify H&amp;S Manager
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: WORKSTATION RISK ASSESSMENT (DSE)                             */}
      {/* ==================================================================== */}
      {showAddDseModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddDseModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X size={16} />
            </button>
            <div>
              <span className="px-2.5 py-0.5 rounded bg-blue-100 text-[#1B2358] text-[10px] font-bold uppercase">
                Under Risk Assessment · Stored Forever
              </span>
              <h3 className="text-xl font-bold mt-1.5">Workstation Risk Assessment (DSE)</h3>
            </div>
            <form onSubmit={handleCreateDse} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Staff Member Name"
                  value={dseForm.userFullName}
                  onChange={e => setDseForm({ ...dseForm, userFullName: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <select
                  value={dseForm.siteId}
                  onChange={e => setDseForm({ ...dseForm, siteId: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                placeholder="Desk Location / Floor"
                value={dseForm.deskLocation}
                onChange={e => setDseForm({ ...dseForm, deskLocation: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dseForm.screenHeightOk}
                    onChange={e => setDseForm({ ...dseForm, screenHeightOk: e.target.checked })}
                  />
                  <span>Top of screen aligned with eye level (arm&rsquo;s length)</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dseForm.chairSupportOk}
                    onChange={e => setDseForm({ ...dseForm, chairSupportOk: e.target.checked })}
                  />
                  <span>Chair lumbar support &amp; feet flat on floor / footrest</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dseForm.lightingGlareOk}
                    onChange={e => setDseForm({ ...dseForm, lightingGlareOk: e.target.checked })}
                  />
                  <span>No window glare or reflection on display</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={dseForm.breaksPlanned}
                    onChange={e => setDseForm({ ...dseForm, breaksPlanned: e.target.checked })}
                  />
                  <span>Regular short screen breaks every 45–60 minutes</span>
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[11px] text-slate-600">
                  Assessment Date
                  <input
                    type="date"
                    value={dseForm.assessmentDate}
                    onChange={e => setDseForm({ ...dseForm, assessmentDate: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
                <label className="text-[11px] text-slate-600">
                  Review Date
                  <input
                    type="date"
                    value={dseForm.reviewDate}
                    onChange={e => setDseForm({ ...dseForm, reviewDate: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddDseModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-semibold">
                  Submit DSE Assessment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD COSHH ASSESSMENT / TEMPLATE                               */}
      {/* ==================================================================== */}
      {showAddCoshhModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddCoshhModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X size={16} />
            </button>
            <h3 className="text-xl font-bold">Add COSHH Assessment / Template</h3>
            <form onSubmit={handleCreateCoshh} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Substance / Chemical Name"
                value={coshhForm.substanceName}
                onChange={e => setCoshhForm({ ...coshhForm, substanceName: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Manufacturer"
                  value={coshhForm.manufacturer}
                  onChange={e => setCoshhForm({ ...coshhForm, manufacturer: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Hazard Labels (comma separated)"
                  value={coshhForm.hazardLabelsText}
                  onChange={e => setCoshhForm({ ...coshhForm, hazardLabelsText: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="PPE Required"
                value={coshhForm.ppeRequired}
                onChange={e => setCoshhForm({ ...coshhForm, ppeRequired: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Storage Location"
                value={coshhForm.storageLocation}
                onChange={e => setCoshhForm({ ...coshhForm, storageLocation: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="First Aid Action"
                value={coshhForm.firstAidAction}
                onChange={e => setCoshhForm({ ...coshhForm, firstAidAction: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Spill Control"
                value={coshhForm.spillControl}
                onChange={e => setCoshhForm({ ...coshhForm, spillControl: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddCoshhModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-semibold">
                  Save COSHH
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD PEEP                                                      */}
      {/* ==================================================================== */}
      {showAddPeepModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative max-h-[92vh] overflow-y-auto text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddPeepModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X size={16} />
            </button>
            <h3 className="text-xl font-bold">Create Personal Emergency Evacuation Plan (PEEP)</h3>
            <form onSubmit={handleCreatePeep} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Person Name"
                  value={peepForm.personName}
                  onChange={e => setPeepForm({ ...peepForm, personName: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <select
                  value={peepForm.supportCategory}
                  onChange={e =>
                    setPeepForm({ ...peepForm, supportCategory: e.target.value as PeepSupportCategory })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="Blind / Visually Impaired">Blind / Visually Impaired</option>
                  <option value="Deaf / Hearing Impaired">Deaf / Hearing Impaired</option>
                  <option value="Wheelchair / Mobility">Wheelchair / Mobility</option>
                  <option value="Other Mobility / Medical">Other Mobility / Medical</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={peepForm.siteId}
                  onChange={e => setPeepForm({ ...peepForm, siteId: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Floor & Area"
                  value={peepForm.floorAndArea}
                  onChange={e => setPeepForm({ ...peepForm, floorAndArea: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Point of Contact Name (Primary)"
                value={peepForm.pointOfContactName}
                onChange={e => setPeepForm({ ...peepForm, pointOfContactName: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Point of Contact Role"
                  value={peepForm.pointOfContactRole}
                  onChange={e => setPeepForm({ ...peepForm, pointOfContactRole: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Point of Contact Phone"
                  value={peepForm.pointOfContactPhone}
                  onChange={e => setPeepForm({ ...peepForm, pointOfContactPhone: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Backup Contact Name"
                  value={peepForm.backupContactName}
                  onChange={e => setPeepForm({ ...peepForm, backupContactName: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Backup Contact Phone"
                  value={peepForm.backupContactPhone}
                  onChange={e => setPeepForm({ ...peepForm, backupContactPhone: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                placeholder="Refuge Point"
                value={peepForm.refugePoint}
                onChange={e => setPeepForm({ ...peepForm, refugePoint: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder="Evacuation route & required equipment (e.g. Evac+Chair, vibrating pager)..."
                value={peepForm.evacuationRoute}
                onChange={e => setPeepForm({ ...peepForm, evacuationRoute: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddPeepModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#1B2358] text-white text-xs font-semibold">
                  Save PEEP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: UPLOAD CDM FORM (H&S Manager Only)                            */}
      {/* ==================================================================== */}
      {showAddCdmModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-slate-900">
            <button
              type="button"
              onClick={() => setShowAddCdmModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 text-slate-500"
            >
              <X size={16} />
            </button>
            <h3 className="text-xl font-bold">Upload CDM Form to H&amp;S Manager Bank</h3>
            <form onSubmit={handleCreateCdm} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={cdmForm.formType}
                  onChange={e => setCdmForm({ ...cdmForm, formType: e.target.value as CdmFileRecord['formType'] })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="F10 Notification">F10 Notification</option>
                  <option value="Pre-Construction Information (PCI)">Pre-Construction Information (PCI)</option>
                  <option value="Construction Phase Plan (CPP)">Construction Phase Plan (CPP)</option>
                  <option value="Health & Safety File">Health &amp; Safety File</option>
                  <option value="Principal Contractor Appointment">Principal Contractor Appointment</option>
                  <option value="Site Induction Register">Site Induction Register</option>
                </select>
                <select
                  value={cdmForm.siteId}
                  onChange={e => setCdmForm({ ...cdmForm, siteId: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  {sites.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Project Title"
                value={cdmForm.projectTitle}
                onChange={e => setCdmForm({ ...cdmForm, projectTitle: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <label className="block border border-dashed border-slate-300 rounded-lg p-3 text-xs text-slate-600 cursor-pointer hover:bg-slate-50">
                <span className="font-semibold text-[#1B2358]">Attach CDM PDF / Document (optional): </span>
                <span>{cdmForm.fileName || 'Choose file...'}</span>
                <input type="file" onChange={handleCdmFileAttach} className="hidden" />
              </label>
              <textarea
                rows={2}
                placeholder="Notes..."
                value={cdmForm.notes}
                onChange={e => setCdmForm({ ...cdmForm, notes: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddCdmModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold">
                  Save to CDM Bank
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ISSUE RAMS / PERMIT                                           */}
      {/* ==================================================================== */}
      {showAddPermitModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative text-slate-900 border border-slate-200">
            <div className="bg-[#1B2358] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
                  RAMS · SITE PERMIT
                </p>
                <h3 className="text-lg font-bold">Issue RAMS / Work Permit</h3>
              </div>
              <button type="button" onClick={() => setShowAddPermitModal(false)} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreatePermit} className="p-6 space-y-3.5">
              <input
                type="text"
                required
                placeholder="Work Title (e.g. Roof air unit valve swap RAMS)"
                value={permitForm.title}
                onChange={e => setPermitForm({ ...permitForm, title: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={permitForm.permitType}
                  onChange={e =>
                    setPermitForm({ ...permitForm, permitType: e.target.value as SafetyPermit['permitType'] })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="General RAMS">General RAMS</option>
                  <option value="Working at Height">Working at Height</option>
                  <option value="Hot Works">Hot Works</option>
                  <option value="Electrical Isolation">Electrical Isolation</option>
                  <option value="Confined Space">Confined Space</option>
                </select>
                <select
                  value={permitForm.hazardLevel}
                  onChange={e =>
                    setPermitForm({ ...permitForm, hazardLevel: e.target.value as SafetyPermit['hazardLevel'] })
                  }
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                >
                  <option value="High">High Risk</option>
                  <option value="Medium">Medium Risk</option>
                  <option value="Low">Low Risk</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Area / Zone"
                  value={permitForm.zone}
                  onChange={e => setPermitForm({ ...permitForm, zone: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={permitForm.validUntil}
                  onChange={e => setPermitForm({ ...permitForm, validUntil: e.target.value })}
                  className="border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Safety controls in place..."
                value={permitForm.controlsSummary}
                onChange={e => setPermitForm({ ...permitForm, controlsSummary: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder="Step-by-step Method Statement..."
                value={permitForm.methodStatement}
                onChange={e => setPermitForm({ ...permitForm, methodStatement: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAddPermitModal(false)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#1B2358] hover:bg-slate-800 text-white text-xs font-bold">
                  Issue RAMS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: VIEW / READ POLICY (RED RAM HEADED)                           */}
      {/* ==================================================================== */}
      {viewingPolicy && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative text-slate-900 max-h-[90vh] flex flex-col">
            <div className="bg-[#DC2626] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-100">
                  RAM HEADED POLICY · {viewingPolicy.ramHeaderRef} · {viewingPolicy.version}
                </p>
                <h3 className="text-lg font-bold">{viewingPolicy.title}</h3>
              </div>
              <button type="button" onClick={() => setViewingPolicy(null)} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto">
              <p className="text-xs text-slate-500">
                Updated by <strong>{viewingPolicy.lastUpdatedBy}</strong> on {viewingPolicy.lastUpdatedDate} · Review due {viewingPolicy.nextReviewDate}
              </p>
              <p className="text-sm text-slate-800">{viewingPolicy.summary}</p>
              <div className="space-y-3">
                {viewingPolicy.sections.map((s, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-red-50/50 border border-red-100">
                    <h4 className="text-sm font-bold text-[#B91C1C]">{s.heading}</h4>
                    <p className="text-xs text-slate-700 mt-1 leading-relaxed">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => exportPolicyRamPdf(viewingPolicy)}
                className="px-4 py-2 rounded-lg bg-[#DC2626] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download size={13} />
                <span>Download RAM Headed PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setViewingPolicy(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: EDIT POLICY / RAM HEADED TEMPLATE (H&S Manager Only)          */}
      {/* ==================================================================== */}
      {editingPolicy && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative text-slate-900 max-h-[92vh] flex flex-col">
            <div className="bg-[#DC2626] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-100">
                  H&amp;S MANAGER EDITOR · RED RAM HEADED TEMPLATE
                </p>
                <h3 className="text-lg font-bold">Edit Policy / RAM Template</h3>
              </div>
              <button type="button" onClick={() => setEditingPolicy(null)} className="text-white/80 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSavePolicyEdits} className="p-6 space-y-4 overflow-y-auto">
              <input
                type="text"
                required
                value={policyEditForm.title}
                onChange={e => setPolicyEditForm({ ...policyEditForm, title: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold"
              />
              <div className="grid grid-cols-3 gap-3">
                <label className="text-[11px] text-slate-600">
                  Version
                  <input
                    type="text"
                    value={policyEditForm.version}
                    onChange={e => setPolicyEditForm({ ...policyEditForm, version: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
                <label className="text-[11px] text-slate-600">
                  RAM Header Ref
                  <input
                    type="text"
                    value={policyEditForm.ramHeaderRef}
                    onChange={e => setPolicyEditForm({ ...policyEditForm, ramHeaderRef: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
                <label className="text-[11px] text-slate-600">
                  Next Review Date
                  <input
                    type="date"
                    value={policyEditForm.nextReviewDate}
                    onChange={e => setPolicyEditForm({ ...policyEditForm, nextReviewDate: e.target.value })}
                    className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </label>
              </div>
              <label className="block text-[11px] text-slate-600">
                Policy Summary
                <textarea
                  rows={2}
                  value={policyEditForm.summary}
                  onChange={e => setPolicyEditForm({ ...policyEditForm, summary: e.target.value })}
                  className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
                />
              </label>
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#B91C1C]">Policy Sections</p>
                {policyEditForm.sections.map((sec, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-red-50/40 border border-red-200 space-y-2">
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={e => {
                        const next = [...policyEditForm.sections];
                        next[idx] = { ...next[idx], heading: e.target.value };
                        setPolicyEditForm({ ...policyEditForm, sections: next });
                      }}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs font-semibold bg-white"
                    />
                    <textarea
                      rows={2}
                      value={sec.body}
                      onChange={e => {
                        const next = [...policyEditForm.sections];
                        next[idx] = { ...next[idx], body: e.target.value };
                        setPolicyEditForm({ ...policyEditForm, sections: next });
                      }}
                      className="w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs bg-white"
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingPolicy(null)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold">
                  Save Policy Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
