export type UserRole = 'organiser' | 'chef' | 'admin' | 'fm' | 'finance' | 'hs-manager';
export type UpgradeStatus = 'basic' | 'pro' | 'enterprise';

export interface UserProfile {
  id: string;
  fullName: string;
  full_name?: string;
  email: string;
  role: UserRole;
  upgradeStatus: UpgradeStatus;
  upgrade_status?: UpgradeStatus;
  avatarUrl?: string;
  avatar_url?: string;
  companyName?: string;
  company_name?: string;
  bio?: string;
  chefDetails?: ChefDetails;
  chef_details?: any;
  createdAt?: string;
}

export interface ChefDetails {
  specialisms: string[];
  dietaryExpertise: string[];
  retreatExperience?: string;
  experience?: string;
  hobbies?: string;
  bio?: string;
  dayRate?: number;
  portfolioUrls?: string[];
  availability?: AvailabilitySlot[];
  pricing?: PricingStructure;
  onboardingStep?: number;
  isVerified: boolean;
}

export interface AvailabilitySlot {
  id: string;
  startDate: string;
  endDate: string;
  status: 'available' | 'booked';
}

export interface PricingStructure {
  dayRate: number;
  perPersonRate?: number;
  minimumDays: number;
}

// Facilities Management Types
export type WorkOrderPriority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type WorkOrderStatus = 'Open' | 'Assigned' | 'In Progress' | 'Waiting for Parts' | 'Completed';
export type TradeCategory = 'Heating & Cooling' | 'Electrical' | 'Plumbing' | 'Fire Safety' | 'Building Controls' | 'General Repairs';
export type JobType = 'Repair' | 'Planned Check' | 'Safety Check';

export interface FacilitySite {
  id: string;
  name: string;
  location: string;
  floorAreaSqFt: number;
  floors: number;
  bmsStatus: 'Online' | 'Attention Needed';
  occupancyPct: number;
}

export type TeamDepartment = 'Maintenance' | 'Estates' | 'Cleaning' | 'Events' | 'Health & Safety' | 'Management';

export interface EngineerContractor {
  id: string;
  name: string;
  department?: TeamDepartment;
  trade: TradeCategory;
  company: string;
  certifications: string[];
  availability: 'On Site' | 'Away';
  siteId?: string;
  checkedInAt?: string;
  isLoggedInToday?: boolean;
  email?: string;
  slaScore: number;
  activeJobs: number;
  dayRate: number;
  phone: string;
}

export interface WorkOrder {
  id: string;
  siteId: string;
  title: string;
  description: string;
  zone: string;
  assetTag: string;
  category: TradeCategory;
  type: JobType;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  assigneeId: string;
  assigneeName: string;
  slaTarget: string;
  slaRemaining: string;
  reportedBy: string;
  reportedAt?: string;
  sentToHeadOfMaintenance?: boolean;
  assignedByHeadAt?: string;
  lastUpdatedAt?: string;
  createdAt: string;
  estimatedCost: number;
  photos?: { id: string; name: string; dataUrl: string }[];
}

export interface BuildingAsset {
  id: string;
  tag: string;
  name: string;
  siteId: string;
  zone: string;
  category: TradeCategory;
  manufacturer: string;
  condition: 'Good' | 'Fair' | 'Needs Attention';
  healthScore: number;
  lastServiceDate: string;
  nextPpmDate: string;
  warrantyUntil: string;
}

export interface PpmScheduleBlock {
  id: string;
  siteId: string;
  time: string;
  activity: string;
  instructor: string;
  assetTag: string;
  type: 'Heating & Cooling' | 'Electrical' | 'Safety Check' | 'Repairs';
  day: string;
}

// Energy Management Types
export type UtilityType = 'Electricity' | 'Natural Gas' | 'Chilled Water' | 'Water';

export interface EnvironmentalSensor {
  id: string;
  siteId: string;
  zone: string;
  sensorCode: string;
  tempC: number;
  targetTempC: number;
  humidityPct: number;
  co2Ppm: number;
  pm25Ug: number;
  occupancyPct: number;
  status: 'Comfortable' | 'Stuffy Air' | 'Warm';
  lastUpdated: string;
}

export interface SubMeter {
  id: string;
  meterCode: string;
  name: string;
  siteId: string;
  parentFeed: string;
  zoneOrTenant: string;
  utility: UtilityType;
  unit: string;
  liveRate: number;
  periodUsage: number;
  baselineUsage: number;
  powerFactor?: number;
  loadPct: number;
  costAllocationPct: number;
  status: 'Normal' | 'High Usage' | 'Check Meter';
  lastReadAt: string;
}

export interface UtilityBill {
  id: string;
  billNumber: string;
  siteId: string;
  vendor: string;
  accountNumber: string;
  meterCode: string;
  utility: UtilityType;
  unit: string;
  periodStart: string;
  periodEnd: string;
  billedUsage: number;
  meteredUsage: number;
  variancePct: number;
  totalAmountGbp: number;
  unitRateGbp: number;
  auditStatus: 'Matched' | 'Needs Review' | 'Pending';
  paymentStatus: 'Paid' | 'Ready to Pay' | 'On Hold';
}

export interface ConsumptionPoint {
  period: string;
  electricityKwh: number;
  baselineKwh: number;
  gasKwhEq: number;
  waterM3: number;
  chilledWaterKwh: number;
  peakDemandKw: number;
  hdd: number;
  cdd: number;
  costGbp: number;
  carbonTonnes: number;
}

export type EmissionScope = 'Scope 1' | 'Scope 2' | 'Scope 3';

export interface CarbonSpecificEntry {
  id: string;
  siteId: string;
  scope: EmissionScope;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  factorKgPerUnit: number;
  notes?: string;
  createdAt: string;
}

// Projects, Events Schedule & Unified Assigned Tasks Types
export type ProjectCategory = 'Maintenance' | 'Cleaning' | 'External Contractors' | 'Events' | 'General';
export type ProjectTaskStatus = 'To Do' | 'In Progress' | 'Done';
export type TrackerSectionStatus = 'Not Started' | 'In Progress' | 'Completed';
export type TrackerWeekState = 'empty' | 'blocked' | 'active' | 'milestone' | 'completed';

export interface ProjectTrackerWeekCell {
  weekIndex: number;
  label: string;
  state: TrackerWeekState;
}

export interface ProjectTrackerWeekHeader {
  weekIndex: number;
  weekLabel: string;
  wcDate: string;
}

export interface ProjectTrackerRow {
  id: string;
  leadInitials: string;
  title: string;
  duration: string;
  contractor: string;
  status: TrackerSectionStatus;
  notes: string[];
  weekCells: ProjectTrackerWeekCell[];
  completedAt?: string;
}

export interface ProjectTrackerSection {
  id: string;
  sectionGroup: string;
  rows: ProjectTrackerRow[];
}

export interface ProjectAuditEntry {
  id: string;
  timestamp: string;
  formattedTimestamp: string;
  actor: string;
  action: string;
  details: string;
  category: 'tracker' | 'task' | 'member' | 'note' | 'project';
}

export interface ProjectQuotePoDocument {
  id: string;
  docType: 'Quote' | 'PO';
  reference: string;
  supplier: string;
  amountGbp?: number;
  fileName?: string;
  fileDataUrl?: string;
  uploadedBy: string;
  uploadedAt: string;
  status: 'Pending Review' | 'Approved' | 'PO Issued';
}

export interface ProjectTask {
  id: string;
  title: string;
  assigneeId: string;
  assigneeName: string;
  teamRole: string;
  dueDate: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  status: ProjectTaskStatus;
  actionType?: 'General' | 'Obtain Quote';
}

export interface FacilityProject {
  id: string;
  name: string;
  category: ProjectCategory;
  siteId: string;
  description: string;
  dueDate: string;
  status: 'Active' | 'Planning' | 'Completed';
  memberIds: string[];
  tasks: ProjectTask[];
  quotesAndPos?: ProjectQuotePoDocument[];
  trackerWeeks?: ProjectTrackerWeekHeader[];
  trackerSections?: ProjectTrackerSection[];
  auditTrail?: ProjectAuditEntry[];
}

export interface EventAssignment {
  id: string;
  memberId: string;
  memberName: string;
  department: 'Maintenance' | 'Events' | 'Cleaning' | 'External Contractors';
  taskNote: string;
  status: ProjectTaskStatus;
  notifiedAt: string;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  category: 'Concert' | 'Conference' | 'Venue Setup' | 'Maintenance Window' | 'Deep Clean';
  siteId: string;
  location: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  notes: string;
  assignments: EventAssignment[];
}

export interface TeamNotification {
  id: string;
  recipientId: string;
  recipientName: string;
  title: string;
  message: string;
  sourceType: 'event' | 'project' | 'job';
  createdAt: string;
  read: boolean;
}

// Health & Safety Compliance Types
export type ComplianceCategory =
  | 'Fire Safety'
  | 'Water Hygiene'
  | 'Electrical Safety'
  | 'Gas Safety'
  | 'Lift & Equipment'
  | 'Asbestos & Building Fabric';

export type ComplianceStatus = 'Compliant' | 'Due Soon' | 'Overdue';

export interface ComplianceCheck {
  id: string;
  siteId: string;
  title: string;
  category: ComplianceCategory;
  frequency: string;
  lastCheckedDate: string;
  nextDueDate: string;
  responsibleName: string;
  certificateRef: string;
  status: ComplianceStatus;
  notes?: string;
}

export interface SafetyPermit {
  id: string;
  siteId: string;
  title: string;
  permitType: 'Hot Works' | 'Working at Height' | 'Electrical Isolation' | 'Confined Space' | 'General RAMS';
  zone: string;
  contractorOrLead: string;
  hazardLevel: 'High' | 'Medium' | 'Low';
  controlsSummary: string;
  validFrom: string;
  validUntil: string;
  status: 'Active' | 'Approved' | 'Closed';
  methodStatement?: string;
  brandedRedRams?: boolean;
}

export type IncidentRecordCategory = 'Accident' | 'Incident' | 'Near Miss';
export type AccidentTypeCategory =
  | 'Slip, Trip or Fall'
  | 'Manual Handling'
  | 'Equipment / Machinery'
  | 'Cut / Impact'
  | 'Hazardous Substance'
  | 'Fire / Electrical'
  | 'Other';

export interface SafetyIncident {
  id: string;
  incidentNumber?: string;
  siteId: string;
  title: string;
  recordCategory?: IncidentRecordCategory;
  incidentType: 'Near Miss' | 'Hazard Spotted' | 'Minor Injury' | 'Fire Exit / Access' | 'Accident';
  accidentType?: AccidentTypeCategory;
  zone: string;
  severity: 'High' | 'Medium' | 'Low';
  reportedBy: string;
  reportedDate: string;
  retainedUntil?: string;
  immediateAction: string;
  personInvolved?: string;
  firstAidGiven?: boolean;
  riddorReportable?: boolean;
  status: 'Open' | 'Investigating' | 'Resolved';
  isDraft?: boolean;
  notifiedManagerAt?: string;
}

export interface RiskAssessmentRecord {
  id: string;
  reference: string;
  title: string;
  assessmentKind: 'Pro Forma' | 'Template' | 'Workstation (DSE)' | 'RAMS';
  siteId: string;
  zone: string;
  assessorName: string;
  peopleAtRisk: string;
  hazardsSummary: string;
  controlsSummary: string;
  initialRisk: 'High' | 'Medium' | 'Low';
  residualRisk: 'High' | 'Medium' | 'Low';
  assessmentDate: string;
  reviewDate: string;
  retainedForever: boolean;
  status: 'Template' | 'Awaiting H&S Manager Sign-Off' | 'Signed Off';
  signedOffBy?: string;
  signedOffAt?: string;
  workstationDetails?: {
    userFullName: string;
    deskLocation: string;
    screenHeightOk: boolean;
    chairSupportOk: boolean;
    lightingGlareOk: boolean;
    breaksPlanned: boolean;
  };
}

export interface CoshhAssessment {
  id: string;
  reference: string;
  substanceName: string;
  manufacturer: string;
  siteId: string;
  hazardLabels: string[];
  ppeRequired: string;
  storageLocation: string;
  firstAidAction: string;
  spillControl: string;
  assessmentDate: string;
  reviewDate: string;
  isTemplate: boolean;
}

export type PeepSupportCategory =
  | 'Blind / Visually Impaired'
  | 'Deaf / Hearing Impaired'
  | 'Wheelchair / Mobility'
  | 'Other Mobility / Medical';

export interface PeepPlan {
  id: string;
  reference: string;
  personName: string;
  supportCategory: PeepSupportCategory;
  siteId: string;
  floorAndArea: string;
  evacuationRoute: string;
  refugePoint: string;
  equipmentRequired: string;
  pointOfContactName: string;
  pointOfContactRole: string;
  pointOfContactPhone: string;
  backupContactName: string;
  backupContactPhone: string;
  reviewDate: string;
}

export interface CdmFileRecord {
  id: string;
  reference: string;
  formType:
    | 'F10 Notification'
    | 'Pre-Construction Information (PCI)'
    | 'Construction Phase Plan (CPP)'
    | 'Health & Safety File'
    | 'Principal Contractor Appointment'
    | 'Site Induction Register';
  projectTitle: string;
  siteId: string;
  uploadedBy: string;
  uploadedDate: string;
  fileName?: string;
  fileDataUrl?: string;
  status: 'Active' | 'Approved' | 'Archived';
  notes: string;
}

export interface SafetyPolicyDocument {
  id: string;
  title: string;
  docCategory: 'Policy' | 'RAM Headed Template' | 'RAMS Template';
  version: string;
  lastUpdatedBy: string;
  lastUpdatedDate: string;
  nextReviewDate: string;
  ramHeaderRef: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

