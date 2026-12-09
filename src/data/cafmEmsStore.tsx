import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  FacilitySite,
  EngineerContractor,
  WorkOrder,
  WorkOrderStatus,
  WorkOrderPriority,
  TradeCategory,
  JobType,
  BuildingAsset,
  PpmScheduleBlock,
  EnvironmentalSensor,
  SubMeter,
  UtilityBill,
  ConsumptionPoint,
  UtilityType,
  FacilityProject,
  ProjectCategory,
  ProjectTaskStatus,
  TrackerSectionStatus,
  TrackerWeekState,
  ProjectTrackerWeekHeader,
  ProjectTrackerRow,
  ProjectTrackerSection,
  ProjectAuditEntry,
  ProjectQuotePoDocument,
  ScheduleEvent,
  TeamNotification,
  CarbonSpecificEntry,
  EmissionScope,
  ComplianceCategory,
  ComplianceCheck,
  SafetyPermit,
  SafetyIncident,
  IncidentRecordCategory,
  AccidentTypeCategory,
  RiskAssessmentRecord,
  CoshhAssessment,
  PeepPlan,
  PeepSupportCategory,
  CdmFileRecord,
  SafetyPolicyDocument
} from '../types';

export const FACILITY_SITES: FacilitySite[] = [
  {
    id: 'meridian-tower',
    name: 'Meridian Tower (HQ)',
    location: 'Bishopsgate, London EC2N',
    floorAreaSqFt: 185000,
    floors: 18,
    bmsStatus: 'Online',
    occupancyPct: 84
  },
  {
    id: 'thames-logistics',
    name: 'Thames Logistics Hub',
    location: 'Dartford Cross, Kent DA1',
    floorAreaSqFt: 320000,
    floors: 3,
    bmsStatus: 'Online',
    occupancyPct: 92
  },
  {
    id: 'camden-campus',
    name: 'Camden Life Sciences Campus',
    location: 'St Pancras Way, London NW1',
    floorAreaSqFt: 142000,
    floors: 7,
    bmsStatus: 'Attention Needed',
    occupancyPct: 78
  }
];

export const INITIAL_ENGINEERS: EngineerContractor[] = [
  {
    id: 'eng-1',
    name: 'Marcus Vance',
    department: 'Maintenance',
    trade: 'Heating & Cooling',
    company: 'Apex Heating & Cooling',
    certifications: ['Air Conditioning', 'Heating Systems', 'Ventilation'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '08:15',
    isLoggedInToday: true,
    email: 'marcus.vance@ecologic.io',
    slaScore: 99.4,
    activeJobs: 2,
    dayRate: 420,
    phone: '+44 7700 900412'
  },
  {
    id: 'eng-2',
    name: 'Elena Rostova',
    department: 'Maintenance',
    trade: 'Electrical',
    company: 'Gridline Electrical Services',
    certifications: ['Power Panels', 'Lighting', 'Safety Checks'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '08:40',
    isLoggedInToday: true,
    email: 'elena.rostova@ecologic.io',
    slaScore: 98.8,
    activeJobs: 1,
    dayRate: 460,
    phone: '+44 7700 900188'
  },
  {
    id: 'eng-3',
    name: 'David Okafor',
    department: 'Maintenance',
    trade: 'Building Controls',
    company: 'EcoLogic Field Team',
    certifications: ['Smart Thermostats', 'Airflow Controls', 'Scheduling'],
    availability: 'On Site',
    siteId: 'camden-campus',
    checkedInAt: '08:05',
    isLoggedInToday: true,
    email: 'david.okafor@ecologic.io',
    slaScore: 99.7,
    activeJobs: 2,
    dayRate: 490,
    phone: '+44 7700 900733'
  },
  {
    id: 'eng-4',
    name: 'Hannah Lindqvist',
    department: 'Health & Safety',
    trade: 'Fire Safety',
    company: 'Sentinel Fire Care',
    certifications: ['Smoke Alarms', 'Emergency Lights', 'Safety Checks'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '09:00',
    isLoggedInToday: true,
    email: 'hannah.lindqvist@ecologic.io',
    slaScore: 97.9,
    activeJobs: 1,
    dayRate: 410,
    phone: '+44 7700 900519'
  },
  {
    id: 'eng-5',
    name: 'Liam Gallagher',
    department: 'Maintenance',
    trade: 'Plumbing',
    company: 'Thames Plumbing & Water',
    certifications: ['Boilers', 'Pipework', 'Water Pumps'],
    availability: 'On Site',
    siteId: 'thames-logistics',
    checkedInAt: '08:50',
    isLoggedInToday: true,
    email: 'liam.gallagher@ecologic.io',
    slaScore: 96.5,
    activeJobs: 1,
    dayRate: 380,
    phone: '+44 7700 900642'
  },
  {
    id: 'eng-6',
    name: 'Priya Nair',
    department: 'Maintenance',
    trade: 'General Repairs',
    company: 'Sterling Building Care',
    certifications: ['Doors & Locks', 'Windows', 'General Upkeep'],
    availability: 'Away',
    siteId: 'meridian-tower',
    isLoggedInToday: false,
    email: 'priya.nair@ecologic.io',
    slaScore: 98.1,
    activeJobs: 1,
    dayRate: 340,
    phone: '+44 7700 900891'
  },
  {
    id: 'eng-7',
    name: 'Sofia Patel',
    department: 'Cleaning',
    trade: 'General Repairs',
    company: 'Sparkle Clean & Venue Care',
    certifications: ['Deep Cleaning', 'Venue Prep', 'Waste & Recycling'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '07:45',
    isLoggedInToday: true,
    email: 'sofia.patel@ecologic.io',
    slaScore: 99.1,
    activeJobs: 2,
    dayRate: 280,
    phone: '+44 7700 900314'
  },
  {
    id: 'eng-8',
    name: 'Samira Jones',
    department: 'Events',
    trade: 'General Repairs',
    company: 'Events & Stage Crew',
    certifications: ['Room Layout', 'Furniture Moving', 'Event Support'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '08:30',
    isLoggedInToday: true,
    email: 'samira.jones@ecologic.io',
    slaScore: 99.3,
    activeJobs: 2,
    dayRate: 310,
    phone: '+44 7700 900775'
  },
  {
    id: 'eng-9',
    name: 'Oliver Brooks',
    department: 'Estates',
    trade: 'General Repairs',
    company: 'Meridian Estates Team',
    certifications: ['Grounds & Exterior', 'Site Walkarounds', 'Contractor Escort'],
    availability: 'On Site',
    siteId: 'meridian-tower',
    checkedInAt: '08:20',
    isLoggedInToday: true,
    email: 'oliver.brooks@ecologic.io',
    slaScore: 99.0,
    activeJobs: 1,
    dayRate: 350,
    phone: '+44 7700 900908'
  }
];

export const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: 'WO-4821',
    siteId: 'meridian-tower',
    title: 'Air unit 04 low airflow on Level 12 East',
    description: 'Airflow dropped on Level 12 East Wing and the room is getting warm. Vent motor needs checking.',
    zone: 'Level 12 · East Wing',
    assetTag: 'AIR-04',
    category: 'Heating & Cooling',
    type: 'Repair',
    priority: 'Urgent',
    status: 'In Progress',
    assigneeId: 'eng-1',
    assigneeName: 'Marcus Vance',
    slaTarget: '4 hrs',
    slaRemaining: '1h 42m left',
    reportedBy: 'Room Comfort Alert',
    createdAt: '2026-11-23T08:15:00Z',
    estimatedCost: 680
  },
  {
    id: 'WO-4822',
    siteId: 'camden-campus',
    title: 'Floor 3 lab rooms feeling stuffy — fresh air check',
    description: 'Room sensor flagged higher CO2 levels during morning hours. Fresh air fan needs adjusting.',
    zone: 'Floor 3 · Lab Wing',
    assetTag: 'CTRL-09',
    category: 'Building Controls',
    type: 'Repair',
    priority: 'High',
    status: 'Assigned',
    assigneeId: 'eng-3',
    assigneeName: 'David Okafor',
    slaTarget: '8 hrs',
    slaRemaining: '5h 10m left',
    reportedBy: 'Air Quality Alert',
    createdAt: '2026-11-23T09:05:00Z',
    estimatedCost: 390
  },
  {
    id: 'WO-4823',
    siteId: 'meridian-tower',
    title: 'Quarterly main cooling system routine check',
    description: 'Scheduled preventive check on the main building chiller unit to keep summer & winter cooling smooth.',
    zone: 'Basement B2 · Plant Room',
    assetTag: 'COOL-01',
    category: 'Heating & Cooling',
    type: 'Planned Check',
    priority: 'Medium',
    status: 'Assigned',
    assigneeId: 'eng-1',
    assigneeName: 'Marcus Vance',
    slaTarget: '48 hrs',
    slaRemaining: '29h 00m left',
    reportedBy: 'Routine Schedule',
    createdAt: '2026-11-22T14:00:00Z',
    estimatedCost: 950
  },
  {
    id: 'WO-4824',
    siteId: 'thames-logistics',
    title: 'Loading bay power panel heat check',
    description: 'Annual safety heat scan on the main electrical panel and EV charger supply.',
    zone: 'Bay 4 · Power Room',
    assetTag: 'PWR-MAIN',
    category: 'Electrical',
    type: 'Safety Check',
    priority: 'High',
    status: 'Open',
    assigneeId: '',
    assigneeName: 'Unassigned',
    slaTarget: '24 hrs',
    slaRemaining: '16h 25m left',
    reportedBy: 'Safety Calendar',
    createdAt: '2026-11-23T07:30:00Z',
    estimatedCost: 540
  },
  {
    id: 'WO-4825',
    siteId: 'meridian-tower',
    title: 'Level 04 smoke detector replacement',
    description: 'Dust fault showing on corridor smoke detector near North Atrium. Needs swap and test.',
    zone: 'Level 04 · North Atrium',
    assetTag: 'FIRE-01',
    category: 'Fire Safety',
    type: 'Safety Check',
    priority: 'Urgent',
    status: 'In Progress',
    assigneeId: 'eng-4',
    assigneeName: 'Hannah Lindqvist',
    slaTarget: '4 hrs',
    slaRemaining: '2h 05m left',
    reportedBy: 'Reception Desk',
    createdAt: '2026-11-23T08:45:00Z',
    estimatedCost: 310
  },
  {
    id: 'WO-4826',
    siteId: 'thames-logistics',
    title: 'Cold water pump small leak in west plant room',
    description: 'Minor drip spotted around water pump seal. Shut-off valve is holding safely.',
    zone: 'West Plant Area',
    assetTag: 'PUMP-02',
    category: 'Plumbing',
    type: 'Repair',
    priority: 'Medium',
    status: 'Waiting for Parts',
    assigneeId: 'eng-5',
    assigneeName: 'Liam Gallagher',
    slaTarget: '72 hrs',
    slaRemaining: '41h 15m left',
    reportedBy: 'Site Walkaround',
    createdAt: '2026-11-21T16:20:00Z',
    estimatedCost: 485
  },
  {
    id: 'WO-4827',
    siteId: 'camden-campus',
    title: 'Main reception revolving door draught seal',
    description: 'Cold draught coming through south lobby door. Adjust door tension and replace bottom brush.',
    zone: 'Ground Floor · South Lobby',
    assetTag: 'DOOR-01',
    category: 'General Repairs',
    type: 'Repair',
    priority: 'Low',
    status: 'Completed',
    assigneeId: 'eng-6',
    assigneeName: 'Priya Nair',
    slaTarget: '5 days',
    slaRemaining: 'Done (14h)',
    reportedBy: 'Front Desk',
    createdAt: '2026-11-20T10:15:00Z',
    estimatedCost: 220
  },
  {
    id: 'WO-4828',
    siteId: 'meridian-tower',
    title: 'Server room backup battery monthly check',
    description: 'Routine backup power test for the server floor and energy meter check.',
    zone: 'Level 03 · Server Room',
    assetTag: 'BACKUP-B',
    category: 'Electrical',
    type: 'Planned Check',
    priority: 'High',
    status: 'Completed',
    assigneeId: 'eng-2',
    assigneeName: 'Elena Rostova',
    slaTarget: '24 hrs',
    slaRemaining: 'Done (6h)',
    reportedBy: 'Routine Schedule',
    createdAt: '2026-11-19T11:00:00Z',
    estimatedCost: 620
  },
  {
    id: 'WO-4829',
    siteId: 'meridian-tower',
    title: 'Ground floor cafe dishwasher water leak on tiles',
    description: 'Water is pooling near the staff cafe counter and making the floor slippery. Needs checking before lunchtime.',
    zone: 'Ground Floor · Staff Cafe',
    assetTag: 'GENERAL-BUILDING',
    category: 'Plumbing',
    type: 'Repair',
    priority: 'High',
    status: 'Open',
    assigneeId: '',
    assigneeName: 'With Head of Maintenance',
    slaTarget: '8 hrs',
    slaRemaining: '7h 15m left',
    reportedBy: 'Claire Bennett (Reception)',
    reportedAt: 'Today, 09:40',
    sentToHeadOfMaintenance: true,
    lastUpdatedAt: 'Today, 09:40',
    createdAt: '2026-11-23T09:40:00Z',
    estimatedCost: 240
  },
  {
    id: 'WO-4830',
    siteId: 'meridian-tower',
    title: 'Level 03 Boardroom door handle sticking',
    description: 'Door latch sticks when closing before client meetings. Reported via building dashboard.',
    zone: 'Level 03 · Boardroom B',
    assetTag: 'GENERAL-BUILDING',
    category: 'General Repairs',
    type: 'Repair',
    priority: 'Medium',
    status: 'In Progress',
    assigneeId: 'eng-6',
    assigneeName: 'Priya Nair',
    slaTarget: '48 hrs',
    slaRemaining: '26h 10m left',
    reportedBy: 'Claire Bennett (Reception)',
    reportedAt: 'Yesterday, 15:20',
    sentToHeadOfMaintenance: true,
    assignedByHeadAt: 'Yesterday, 15:45',
    lastUpdatedAt: 'Today, 08:50',
    createdAt: '2026-11-22T15:20:00Z',
    estimatedCost: 145
  }
];

export const INITIAL_ASSETS: BuildingAsset[] = [
  {
    id: 'ast-1',
    tag: 'AIR-04',
    name: 'East Wing Air Handling Unit 04',
    siteId: 'meridian-tower',
    zone: 'Level 12 · East Plant',
    category: 'Heating & Cooling',
    manufacturer: 'Daikin',
    condition: 'Needs Attention',
    healthScore: 71,
    lastServiceDate: '2026-08-14',
    nextPpmDate: '2026-12-01',
    warrantyUntil: '2029-05-01'
  },
  {
    id: 'ast-2',
    tag: 'COOL-01',
    name: 'Main Building Chiller 01',
    siteId: 'meridian-tower',
    zone: 'Basement B2 · Plant Room',
    category: 'Heating & Cooling',
    manufacturer: 'Trane',
    condition: 'Good',
    healthScore: 95,
    lastServiceDate: '2026-10-12',
    nextPpmDate: '2026-11-28',
    warrantyUntil: '2030-03-15'
  },
  {
    id: 'ast-3',
    tag: 'PWR-MAIN',
    name: 'Main Building Power Distribution Panel',
    siteId: 'thames-logistics',
    zone: 'Bay 4 · Power Room',
    category: 'Electrical',
    manufacturer: 'Schneider Electric',
    condition: 'Fair',
    healthScore: 84,
    lastServiceDate: '2026-06-22',
    nextPpmDate: '2026-11-25',
    warrantyUntil: '2028-11-30'
  },
  {
    id: 'ast-4',
    tag: 'CTRL-09',
    name: 'Smart Room Comfort Controller',
    siteId: 'camden-campus',
    zone: 'Floor 3 · Lab Wing',
    category: 'Building Controls',
    manufacturer: 'Trend Controls',
    condition: 'Needs Attention',
    healthScore: 76,
    lastServiceDate: '2026-09-04',
    nextPpmDate: '2026-12-05',
    warrantyUntil: '2028-09-01'
  },
  {
    id: 'ast-5',
    tag: 'FIRE-01',
    name: 'Main Building Fire Alarm Panel',
    siteId: 'meridian-tower',
    zone: 'Ground Floor · Security Desk',
    category: 'Fire Safety',
    manufacturer: 'Kentec',
    condition: 'Good',
    healthScore: 97,
    lastServiceDate: '2026-11-02',
    nextPpmDate: '2027-02-02',
    warrantyUntil: '2031-01-10'
  },
  {
    id: 'ast-6',
    tag: 'BACKUP-B',
    name: 'Server Floor Backup Battery Bank',
    siteId: 'meridian-tower',
    zone: 'Level 03 · Server Room',
    category: 'Electrical',
    manufacturer: 'Eaton',
    condition: 'Good',
    healthScore: 94,
    lastServiceDate: '2026-11-19',
    nextPpmDate: '2026-12-19',
    warrantyUntil: '2029-08-20'
  },
  {
    id: 'ast-7',
    tag: 'PUMP-02',
    name: 'Cold Water Booster Pump Set',
    siteId: 'thames-logistics',
    zone: 'West Plant Area',
    category: 'Plumbing',
    manufacturer: 'Grundfos',
    condition: 'Fair',
    healthScore: 79,
    lastServiceDate: '2026-07-18',
    nextPpmDate: '2026-12-10',
    warrantyUntil: '2028-04-01'
  },
  {
    id: 'ast-8',
    tag: 'EV-BANK-1',
    name: 'Fleet Dual EV Charging Stations (16x)',
    siteId: 'thames-logistics',
    zone: 'North Parking Apron',
    category: 'Electrical',
    manufacturer: 'ABB',
    condition: 'Good',
    healthScore: 92,
    lastServiceDate: '2026-10-28',
    nextPpmDate: '2027-01-28',
    warrantyUntil: '2030-06-01'
  }
];

export const INITIAL_PPM_CALENDAR: PpmScheduleBlock[] = [
  { id: 'ppm-1', siteId: 'meridian-tower', time: '08:00 - 10:00', activity: 'Air unit 04 filter & airflow check', instructor: 'Marcus Vance', assetTag: 'AIR-04', type: 'Heating & Cooling', day: 'Mon' },
  { id: 'ppm-2', siteId: 'meridian-tower', time: '10:30 - 12:30', activity: 'Level 04 smoke detector swap & test', instructor: 'Hannah Lindqvist', assetTag: 'FIRE-01', type: 'Safety Check', day: 'Mon' },
  { id: 'ppm-3', siteId: 'thames-logistics', time: '09:00 - 11:30', activity: 'Main power panel heat check', instructor: 'Elena Rostova', assetTag: 'PWR-MAIN', type: 'Electrical', day: 'Tue' },
  { id: 'ppm-4', siteId: 'camden-campus', time: '13:00 - 15:00', activity: 'Lab wing fresh air & comfort check', instructor: 'David Okafor', assetTag: 'CTRL-09', type: 'Heating & Cooling', day: 'Wed' },
  { id: 'ppm-5', siteId: 'meridian-tower', time: '07:30 - 09:30', activity: 'Main chiller routine service', instructor: 'Marcus Vance', assetTag: 'COOL-01', type: 'Heating & Cooling', day: 'Thu' },
  { id: 'ppm-6', siteId: 'thames-logistics', time: '14:00 - 16:00', activity: 'Cold water pump seal repair', instructor: 'Liam Gallagher', assetTag: 'PUMP-02', type: 'Repairs', day: 'Fri' },
  { id: 'ppm-7', siteId: 'meridian-tower', time: '08:00 - 10:00', activity: 'Server backup power & meter check', instructor: 'Elena Rostova', assetTag: 'BACKUP-B', type: 'Electrical', day: 'Sat' }
];

export const INITIAL_ENV_SENSORS: EnvironmentalSensor[] = [
  { id: 'env-1', siteId: 'meridian-tower', zone: 'Level 12 · East Office Floor', sensorCode: 'RM-MT-12E', tempC: 24.4, targetTempC: 21.5, humidityPct: 48, co2Ppm: 890, pm25Ug: 7.2, occupancyPct: 88, status: 'Warm', lastUpdated: '1 min ago' },
  { id: 'env-2', siteId: 'meridian-tower', zone: 'Level 03 · Server Room', sensorCode: 'RM-MT-03S', tempC: 19.2, targetTempC: 19.5, humidityPct: 44, co2Ppm: 430, pm25Ug: 3.1, occupancyPct: 12, status: 'Comfortable', lastUpdated: '30 sec ago' },
  { id: 'env-3', siteId: 'meridian-tower', zone: 'Level 08 · Meeting Suites', sensorCode: 'RM-MT-08X', tempC: 21.4, targetTempC: 21.5, humidityPct: 46, co2Ppm: 540, pm25Ug: 4.8, occupancyPct: 72, status: 'Comfortable', lastUpdated: '1 min ago' },
  { id: 'env-4', siteId: 'camden-campus', zone: 'Floor 3 · Lab Wing', sensorCode: 'RM-CC-03L', tempC: 22.1, targetTempC: 21.0, humidityPct: 52, co2Ppm: 1140, pm25Ug: 9.4, occupancyPct: 94, status: 'Stuffy Air', lastUpdated: '20 sec ago' },
  { id: 'env-5', siteId: 'camden-campus', zone: 'Floor 1 · Reception & Cafe', sensorCode: 'RM-CC-01A', tempC: 21.0, targetTempC: 21.0, humidityPct: 47, co2Ppm: 620, pm25Ug: 6.0, occupancyPct: 64, status: 'Comfortable', lastUpdated: '2 min ago' },
  { id: 'env-6', siteId: 'thames-logistics', zone: 'Cold Storage Bays 1-2', sensorCode: 'RM-TL-CB1', tempC: 4.1, targetTempC: 4.0, humidityPct: 58, co2Ppm: 410, pm25Ug: 5.5, occupancyPct: 35, status: 'Comfortable', lastUpdated: '45 sec ago' },
  { id: 'env-7', siteId: 'thames-logistics', zone: 'Upper Dispatch Office', sensorCode: 'RM-TL-MZ2', tempC: 21.8, targetTempC: 21.5, humidityPct: 45, co2Ppm: 685, pm25Ug: 8.1, occupancyPct: 81, status: 'Comfortable', lastUpdated: '1 min ago' },
  { id: 'env-8', siteId: 'meridian-tower', zone: 'Basement B2 · Plant Room', sensorCode: 'RM-MT-B2P', tempC: 25.6, targetTempC: 26.0, humidityPct: 41, co2Ppm: 495, pm25Ug: 11.2, occupancyPct: 18, status: 'Comfortable', lastUpdated: '40 sec ago' }
];

export const INITIAL_SUB_METERS: SubMeter[] = [
  { id: 'sm-1', meterCode: 'MTR-EL-01', name: 'Main Building Electricity Supply', siteId: 'meridian-tower', parentFeed: 'Grid Supply (Main Meter)', zoneOrTenant: 'Whole Building', utility: 'Electricity', unit: 'kWh', liveRate: 342.4, periodUsage: 148200, baselineUsage: 154000, powerFactor: 0.97, loadPct: 68, costAllocationPct: 100, status: 'Normal', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-2', meterCode: 'MTR-EL-02', name: 'Heating & Cooling Plant', siteId: 'meridian-tower', parentFeed: 'MTR-EL-01', zoneOrTenant: 'Shared Building Cooling', utility: 'Electricity', unit: 'kWh', liveRate: 138.6, periodUsage: 58400, baselineUsage: 56000, powerFactor: 0.94, loadPct: 79, costAllocationPct: 39, status: 'High Usage', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-3', meterCode: 'MTR-EL-03', name: 'Level 03 Server Room', siteId: 'meridian-tower', parentFeed: 'MTR-EL-01', zoneOrTenant: 'IT & Servers', utility: 'Electricity', unit: 'kWh', liveRate: 94.2, periodUsage: 42100, baselineUsage: 43500, powerFactor: 0.99, loadPct: 61, costAllocationPct: 28, status: 'Normal', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-4', meterCode: 'MTR-EL-04', name: 'Floors 10-18 Tenant Offices', siteId: 'meridian-tower', parentFeed: 'MTR-EL-01', zoneOrTenant: 'Northstar Advisory', utility: 'Electricity', unit: 'kWh', liveRate: 71.8, periodUsage: 31900, baselineUsage: 34200, powerFactor: 0.96, loadPct: 52, costAllocationPct: 22, status: 'Normal', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-5', meterCode: 'MTR-GS-01', name: 'Boiler Room Main Gas Meter', siteId: 'meridian-tower', parentFeed: 'Main Gas Line', zoneOrTenant: 'Building Heating', utility: 'Natural Gas', unit: 'm³', liveRate: 14.8, periodUsage: 6420, baselineUsage: 7100, loadPct: 44, costAllocationPct: 100, status: 'Normal', lastReadAt: 'Hourly Read' },
  { id: 'sm-6', meterCode: 'MTR-WT-01', name: 'Main Water Supply Meter', siteId: 'meridian-tower', parentFeed: 'Mains Water Supply', zoneOrTenant: 'Kitchens & Washrooms', utility: 'Water', unit: 'm³', liveRate: 2.1, periodUsage: 910, baselineUsage: 980, loadPct: 38, costAllocationPct: 100, status: 'Normal', lastReadAt: 'Hourly Read' },
  { id: 'sm-7', meterCode: 'MTR-EL-05', name: 'EV Chargers Sub-Meter', siteId: 'thames-logistics', parentFeed: 'Grid Supply (Main Meter)', zoneOrTenant: 'Fleet Vehicles', utility: 'Electricity', unit: 'kWh', liveRate: 164.0, periodUsage: 62800, baselineUsage: 58000, powerFactor: 0.98, loadPct: 84, costAllocationPct: 46, status: 'High Usage', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-8', meterCode: 'MTR-CW-01', name: 'Lab Cooling Loop Meter', siteId: 'camden-campus', parentFeed: 'District Cooling Supply', zoneOrTenant: 'Labs Floors 2-4', utility: 'Chilled Water', unit: 'kWht', liveRate: 88.5, periodUsage: 34600, baselineUsage: 32000, loadPct: 74, costAllocationPct: 62, status: 'Check Meter', lastReadAt: 'Live · every 15 mins' },
  { id: 'sm-9', meterCode: 'MTR-EL-06', name: 'Cold Storage Refrigeration', siteId: 'thames-logistics', parentFeed: 'Grid Supply (Main Meter)', zoneOrTenant: 'Cold Storage Bays 1-2', utility: 'Electricity', unit: 'kWh', liveRate: 118.2, periodUsage: 74100, baselineUsage: 76500, powerFactor: 0.95, loadPct: 69, costAllocationPct: 54, status: 'Normal', lastReadAt: 'Live · every 15 mins' }
];

export const INITIAL_UTILITY_BILLS: UtilityBill[] = [
  {
    id: 'bill-1',
    billNumber: 'INV-EDF-2026-1091',
    siteId: 'meridian-tower',
    vendor: 'EDF Energy Commercial',
    accountNumber: 'EDF-99402-A',
    meterCode: 'MTR-EL-01',
    utility: 'Electricity',
    unit: 'kWh',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 149100,
    meteredUsage: 148200,
    variancePct: 0.6,
    totalAmountGbp: 35784,
    unitRateGbp: 0.24,
    auditStatus: 'Matched',
    paymentStatus: 'Paid'
  },
  {
    id: 'bill-2',
    billNumber: 'INV-BGB-2026-4412',
    siteId: 'meridian-tower',
    vendor: 'British Gas Business',
    accountNumber: 'BGB-21048-C',
    meterCode: 'MTR-GS-01',
    utility: 'Natural Gas',
    unit: 'm³',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 7620,
    meteredUsage: 6420,
    variancePct: 18.7,
    totalAmountGbp: 6477,
    unitRateGbp: 0.85,
    auditStatus: 'Needs Review',
    paymentStatus: 'On Hold'
  },
  {
    id: 'bill-3',
    billNumber: 'INV-TW-2026-8830',
    siteId: 'meridian-tower',
    vendor: 'Thames Water Business',
    accountNumber: 'TW-67120-W',
    meterCode: 'MTR-WT-01',
    utility: 'Water',
    unit: 'm³',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 924,
    meteredUsage: 910,
    variancePct: 1.5,
    totalAmountGbp: 2587,
    unitRateGbp: 2.80,
    auditStatus: 'Matched',
    paymentStatus: 'Ready to Pay'
  },
  {
    id: 'bill-4',
    billNumber: 'INV-TOT-2026-3318',
    siteId: 'thames-logistics',
    vendor: 'TotalEnergies Business',
    accountNumber: 'TE-55210-EV',
    meterCode: 'MTR-EL-05',
    utility: 'Electricity',
    unit: 'kWh',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 63400,
    meteredUsage: 62800,
    variancePct: 1.0,
    totalAmountGbp: 14582,
    unitRateGbp: 0.23,
    auditStatus: 'Matched',
    paymentStatus: 'Paid'
  },
  {
    id: 'bill-5',
    billNumber: 'INV-CAM-2026-7714',
    siteId: 'camden-campus',
    vendor: 'Citigen Energy',
    accountNumber: 'CD-31094-CW',
    meterCode: 'MTR-CW-01',
    utility: 'Chilled Water',
    unit: 'kWht',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 39200,
    meteredUsage: 34600,
    variancePct: 13.3,
    totalAmountGbp: 7056,
    unitRateGbp: 0.18,
    auditStatus: 'Needs Review',
    paymentStatus: 'On Hold'
  },
  {
    id: 'bill-6',
    billNumber: 'INV-TOT-2026-3395',
    siteId: 'thames-logistics',
    vendor: 'TotalEnergies Business',
    accountNumber: 'TE-55219-CR',
    meterCode: 'MTR-EL-06',
    utility: 'Electricity',
    unit: 'kWh',
    periodStart: '2026-10-01',
    periodEnd: '2026-10-31',
    billedUsage: 74900,
    meteredUsage: 74100,
    variancePct: 1.1,
    totalAmountGbp: 17227,
    unitRateGbp: 0.23,
    auditStatus: 'Pending',
    paymentStatus: 'Ready to Pay'
  }
];

export const INITIAL_CONSUMPTION_SERIES: ConsumptionPoint[] = [
  { period: 'Jun 26', electricityKwh: 268000, baselineKwh: 282000, gasKwhEq: 41200, waterM3: 1180, chilledWaterKwh: 38400, peakDemandKw: 540, hdd: 45, cdd: 110, costGbp: 69400, carbonTonnes: 62.4 },
  { period: 'Jul 26', electricityKwh: 289000, baselineKwh: 295000, gasKwhEq: 32500, waterM3: 1240, chilledWaterKwh: 46200, peakDemandKw: 612, hdd: 18, cdd: 168, costGbp: 73800, carbonTonnes: 64.9 },
  { period: 'Aug 26', electricityKwh: 294500, baselineKwh: 298000, gasKwhEq: 30100, waterM3: 1290, chilledWaterKwh: 48900, peakDemandKw: 628, hdd: 12, cdd: 182, costGbp: 75120, carbonTonnes: 65.8 },
  { period: 'Sep 26', electricityKwh: 274000, baselineKwh: 286000, gasKwhEq: 48400, waterM3: 1150, chilledWaterKwh: 36100, peakDemandKw: 558, hdd: 84, cdd: 85, costGbp: 71900, carbonTonnes: 63.1 },
  { period: 'Oct 26', electricityKwh: 285100, baselineKwh: 294000, gasKwhEq: 71800, waterM3: 1090, chilledWaterKwh: 34600, peakDemandKw: 584, hdd: 176, cdd: 22, costGbp: 78200, carbonTonnes: 68.7 },
  { period: 'Nov 26', electricityKwh: 279400, baselineKwh: 299000, gasKwhEq: 89400, waterM3: 1040, chilledWaterKwh: 29200, peakDemandKw: 572, hdd: 248, cdd: 4, costGbp: 81450, carbonTonnes: 71.2 }
];

const DEFAULT_TRACKER_WEEKS: ProjectTrackerWeekHeader[] = [
  { weekIndex: 1, weekLabel: 'Week 1', wcDate: 'W/C 16 Nov' },
  { weekIndex: 2, weekLabel: 'Week 2', wcDate: 'W/C 23 Nov' },
  { weekIndex: 3, weekLabel: 'Week 3', wcDate: 'W/C 30 Nov' },
  { weekIndex: 4, weekLabel: 'Week 4', wcDate: 'W/C 7 Dec' },
  { weekIndex: 5, weekLabel: 'Week 5', wcDate: 'W/C 14 Dec' },
  { weekIndex: 6, weekLabel: 'Week 6', wcDate: 'W/C 21 Dec' },
  { weekIndex: 7, weekLabel: 'Week 7', wcDate: 'W/C 28 Dec' },
  { weekIndex: 8, weekLabel: 'Week 8', wcDate: 'W/C 4 Jan' }
];

export const INITIAL_PROJECTS: FacilityProject[] = [
  {
    id: 'proj-1',
    name: 'Winter Concert Hall Setup & Grounds Prep',
    category: 'Events',
    siteId: 'meridian-tower',
    description: 'Coordinate seating removal, stage power checks, barrier setup, and post-show clear-up across Main Hall.',
    dueDate: '2026-11-28',
    status: 'Active',
    memberIds: ['eng-1', 'eng-2', 'eng-7', 'eng-8'],
    tasks: [
      { id: 'pt-1', title: 'Move 120 lobby & hall chairs into storage bay', assigneeId: 'eng-8', assigneeName: 'Samira Jones', teamRole: 'Events', dueDate: '2026-11-27', priority: 'High', status: 'In Progress' },
      { id: 'pt-2', title: 'Check stage lighting sockets and emergency exit signs', assigneeId: 'eng-2', assigneeName: 'Elena Rostova', teamRole: 'Maintenance', dueDate: '2026-11-27', priority: 'Urgent', status: 'Done' },
      { id: 'pt-3', title: 'Pre-event washroom restock and glass clean', assigneeId: 'eng-7', assigneeName: 'Sofia Patel', teamRole: 'Cleaning', dueDate: '2026-11-28', priority: 'Medium', status: 'Done' }
    ],
    quotesAndPos: [
      {
        id: 'qp-101',
        docType: 'Quote',
        reference: 'QT-2026-104',
        supplier: 'Gridline Electrical Services',
        amountGbp: 1850,
        fileName: 'gridline_stage_power_quote.pdf',
        uploadedBy: 'Elena Rostova',
        uploadedAt: '20 Nov 2026, 10:15:00',
        status: 'Approved'
      },
      {
        id: 'qp-102',
        docType: 'PO',
        reference: 'PO-88412',
        supplier: 'Gridline Electrical Services',
        amountGbp: 1850,
        fileName: 'PO-88412_stage_power.pdf',
        uploadedBy: 'Facilities Lead',
        uploadedAt: '21 Nov 2026, 09:05:12',
        status: 'PO Issued'
      }
    ],
    trackerWeeks: DEFAULT_TRACKER_WEEKS,
    trackerSections: [
      {
        id: 'ts-101',
        sectionGroup: 'Main Hall & Stage Setup',
        rows: [
          {
            id: 'tr-101a',
            leadInitials: 'SJ',
            title: 'Seating clearance, acoustic stage rigging & safety barriers',
            duration: '16 Nov - 30 Nov inclusive',
            contractor: 'Events & Stage Crew (Samira Jones)',
            status: 'In Progress',
            notes: ['Works in Progress', 'Separate seating plan available on request'],
            weekCells: [
              { weekIndex: 1, label: 'Prep Week', state: 'empty' },
              { weekIndex: 2, label: '', state: 'blocked' },
              { weekIndex: 3, label: '23rd', state: 'active' },
              { weekIndex: 4, label: 'Ongoing', state: 'active' },
              { weekIndex: 5, label: 'Sign-off', state: 'active' },
              { weekIndex: 6, label: '', state: 'empty' },
              { weekIndex: 7, label: '', state: 'empty' },
              { weekIndex: 8, label: '', state: 'empty' }
            ]
          },
          {
            id: 'tr-101b',
            leadInitials: 'MV',
            title: 'Stage ventilation & acoustic baffle check',
            duration: '2 days',
            contractor: 'Apex Heating & Cooling (Marcus Vance)',
            status: 'Completed',
            completedAt: '24 Nov 2026, 14:12:09',
            notes: ['Works complete and airflow balanced'],
            weekCells: [
              { weekIndex: 1, label: 'Check', state: 'completed' },
              { weekIndex: 2, label: 'Done', state: 'completed' },
              { weekIndex: 3, label: '', state: 'completed' },
              { weekIndex: 4, label: '', state: 'completed' },
              { weekIndex: 5, label: '', state: 'completed' },
              { weekIndex: 6, label: '', state: 'completed' },
              { weekIndex: 7, label: '', state: 'completed' },
              { weekIndex: 8, label: '', state: 'completed' }
            ]
          }
        ]
      },
      {
        id: 'ts-102',
        sectionGroup: 'Stage Power & Emergency Lighting',
        rows: [
          {
            id: 'tr-102a',
            leadInitials: 'ER',
            title: 'Temporary stage power distribution & exit sign verification',
            duration: '2 days',
            contractor: 'Gridline Electrical (Elena Rostova)',
            status: 'Completed',
            completedAt: '24 Nov 2026, 16:40:12',
            notes: ['Works complete and test certificate signed off'],
            weekCells: [
              { weekIndex: 1, label: 'Start', state: 'completed' },
              { weekIndex: 2, label: 'Tested', state: 'completed' },
              { weekIndex: 3, label: '', state: 'completed' },
              { weekIndex: 4, label: '', state: 'completed' },
              { weekIndex: 5, label: '', state: 'completed' },
              { weekIndex: 6, label: '', state: 'completed' },
              { weekIndex: 7, label: '', state: 'completed' },
              { weekIndex: 8, label: '', state: 'completed' }
            ]
          }
        ]
      },
      {
        id: 'ts-103',
        sectionGroup: 'Atrium & Washroom Refresh',
        rows: [
          {
            id: 'tr-103a',
            leadInitials: 'SP',
            title: 'Pre-event foyer glass clean & guest washroom restock',
            duration: '1 day',
            contractor: 'Sparkle Clean (Sofia Patel)',
            status: 'Completed',
            completedAt: '25 Nov 2026, 11:18:45',
            notes: ['Works complete and supervisor report received'],
            weekCells: [
              { weekIndex: 1, label: 'Booked', state: 'completed' },
              { weekIndex: 2, label: 'Done', state: 'completed' },
              { weekIndex: 3, label: '', state: 'completed' },
              { weekIndex: 4, label: '', state: 'completed' },
              { weekIndex: 5, label: '', state: 'completed' },
              { weekIndex: 6, label: '', state: 'completed' },
              { weekIndex: 7, label: '', state: 'completed' },
              { weekIndex: 8, label: '', state: 'completed' }
            ]
          }
        ]
      }
    ],
    auditTrail: [
      {
        id: 'aud-104',
        timestamp: '2026-11-25T11:18:45.000Z',
        formattedTimestamp: '25 Nov 2026, 11:18:45',
        actor: 'Sofia Patel',
        action: 'Tracker Row Completed',
        details: '"Atrium & Washroom Refresh" marked Completed (row turned green).',
        category: 'tracker'
      },
      {
        id: 'aud-103',
        timestamp: '2026-11-24T16:40:12.000Z',
        formattedTimestamp: '24 Nov 2026, 16:40:12',
        actor: 'Elena Rostova',
        action: 'Tracker Row Completed',
        details: '"Stage Power & Emergency Lighting" marked Completed and test report logged.',
        category: 'tracker'
      },
      {
        id: 'aud-102',
        timestamp: '2026-11-23T09:15:08.000Z',
        formattedTimestamp: '23 Nov 2026, 09:15:08',
        actor: 'Facilities Lead',
        action: 'Task Assigned',
        details: 'Assigned "Check stage lighting sockets and emergency exit signs" to Elena Rostova.',
        category: 'task'
      },
      {
        id: 'aud-101',
        timestamp: '2026-11-16T08:30:00.000Z',
        formattedTimestamp: '16 Nov 2026, 08:30:00',
        actor: 'Facilities Lead',
        action: 'Project Created',
        details: 'Created Events project "Winter Concert Hall Setup & Grounds Prep" with 4 team members.',
        category: 'project'
      }
    ]
  },
  {
    id: 'proj-2',
    name: 'East Wing Deep Clean & Floor Refresh',
    category: 'Cleaning',
    siteId: 'camden-campus',
    description: 'Full carpet deep clean, kitchen extraction wipe-down, and glass partition polish across Floors 1 to 3.',
    dueDate: '2026-12-03',
    status: 'Active',
    memberIds: ['eng-7', 'eng-6'],
    tasks: [
      { id: 'pt-4', title: 'Deep clean Ground Floor lobby and cafe seating', assigneeId: 'eng-7', assigneeName: 'Sofia Patel', teamRole: 'Cleaning', dueDate: '2026-11-30', priority: 'Medium', status: 'Done' },
      { id: 'pt-5', title: 'Touch up scuffed doorway trim after floor polish', assigneeId: 'eng-6', assigneeName: 'Priya Nair', teamRole: 'Maintenance', dueDate: '2026-12-02', priority: 'Low', status: 'To Do' }
    ],
    trackerWeeks: DEFAULT_TRACKER_WEEKS,
    trackerSections: [
      {
        id: 'ts-201',
        sectionGroup: 'Ground Floor Lobby & Cafe',
        rows: [
          {
            id: 'tr-201a',
            leadInitials: 'SP',
            title: 'Steam clean lobby carpets, wipe cafe seating & polish glass',
            duration: '2 days',
            contractor: 'Sparkle Clean (Sofia Patel)',
            status: 'Completed',
            completedAt: '26 Nov 2026, 17:05:22',
            notes: ['Works complete and supervisor sign-off logged'],
            weekCells: [
              { weekIndex: 1, label: 'Start', state: 'completed' },
              { weekIndex: 2, label: 'Done', state: 'completed' },
              { weekIndex: 3, label: '', state: 'completed' },
              { weekIndex: 4, label: '', state: 'completed' },
              { weekIndex: 5, label: '', state: 'completed' },
              { weekIndex: 6, label: '', state: 'completed' },
              { weekIndex: 7, label: '', state: 'completed' },
              { weekIndex: 8, label: '', state: 'completed' }
            ]
          }
        ]
      },
      {
        id: 'ts-202',
        sectionGroup: 'Basement Corridor Painting & Trim',
        rows: [
          {
            id: 'tr-202a',
            leadInitials: 'PN',
            title: 'Redecoration of corridor skirting & scuffed doorway trim',
            duration: '23 Nov - 11 Dec inclusive',
            contractor: 'Sterling Building Care (Priya Nair)',
            status: 'In Progress',
            notes: ['Works in Progress', 'Low-odour water-based paint agreed'],
            weekCells: [
              { weekIndex: 1, label: '', state: 'empty' },
              { weekIndex: 2, label: 'Prep', state: 'active' },
              { weekIndex: 3, label: 'Ongoing', state: 'active' },
              { weekIndex: 4, label: 'Sign-off', state: 'active' },
              { weekIndex: 5, label: '', state: 'empty' },
              { weekIndex: 6, label: '', state: 'empty' },
              { weekIndex: 7, label: '', state: 'empty' },
              { weekIndex: 8, label: '', state: 'empty' }
            ]
          }
        ]
      }
    ],
    auditTrail: [
      {
        id: 'aud-202',
        timestamp: '2026-11-26T17:05:22.000Z',
        formattedTimestamp: '26 Nov 2026, 17:05:22',
        actor: 'Sofia Patel',
        action: 'Tracker Row Completed',
        details: '"Ground Floor Lobby & Cafe" marked Completed (row turned green).',
        category: 'tracker'
      },
      {
        id: 'aud-201',
        timestamp: '2026-11-20T09:00:00.000Z',
        formattedTimestamp: '20 Nov 2026, 09:00:00',
        actor: 'Facilities Lead',
        action: 'Project Created',
        details: 'Created Cleaning project "East Wing Deep Clean & Floor Refresh".',
        category: 'project'
      }
    ]
  },
  {
    id: 'proj-3',
    name: 'Roof Cooling Unit Valve Upgrade',
    category: 'External Contractors',
    siteId: 'meridian-tower',
    description: 'External specialist contractor visit to replace aging cooling pipe valves and inspect insulation.',
    dueDate: '2026-12-08',
    status: 'Planning',
    memberIds: ['eng-1', 'eng-5', 'eng-3'],
    tasks: [
      { id: 'pt-6', title: 'Escort external cooling contractors to roof plant room', assigneeId: 'eng-1', assigneeName: 'Marcus Vance', teamRole: 'Maintenance', dueDate: '2026-12-05', priority: 'High', status: 'To Do' },
      { id: 'pt-7', title: 'Isolate cold water feed ahead of contractor valve swap', assigneeId: 'eng-5', assigneeName: 'Liam Gallagher', teamRole: 'External Contractors', dueDate: '2026-12-06', priority: 'High', status: 'To Do' },
      { id: 'pt-7q', title: 'Obtain contractor quote for Roof Cooling Unit Valve Upgrade (Apex Cooling)', assigneeId: 'eng-1', assigneeName: 'Marcus Vance', teamRole: 'Obtain Quote', dueDate: '2026-12-04', priority: 'High', status: 'To Do', actionType: 'Obtain Quote' }
    ],
    quotesAndPos: [],
    trackerWeeks: DEFAULT_TRACKER_WEEKS,
    trackerSections: [
      {
        id: 'ts-301',
        sectionGroup: 'Roof Plant Valve Replacement',
        rows: [
          {
            id: 'tr-301a',
            leadInitials: 'MV',
            title: 'Isolate chilled water riser & install new balancing valves',
            duration: '30 Nov - 14 Dec inclusive',
            contractor: 'Principal Contractor Apex Cooling',
            status: 'In Progress',
            notes: ['Works in Progress', 'Separate SOW available on request'],
            weekCells: [
              { weekIndex: 1, label: 'RAMS', state: 'empty' },
              { weekIndex: 2, label: '', state: 'blocked' },
              { weekIndex: 3, label: '30th', state: 'active' },
              { weekIndex: 4, label: 'Ongoing', state: 'active' },
              { weekIndex: 5, label: 'Test', state: 'active' },
              { weekIndex: 6, label: '', state: 'empty' },
              { weekIndex: 7, label: '', state: 'empty' },
              { weekIndex: 8, label: '', state: 'empty' }
            ]
          }
        ]
      }
    ],
    auditTrail: [
      {
        id: 'aud-301',
        timestamp: '2026-11-22T10:14:30.000Z',
        formattedTimestamp: '22 Nov 2026, 10:14:30',
        actor: 'Marcus Vance',
        action: 'Tracker Section Added',
        details: 'Added "Roof Plant Valve Replacement" (Principal Contractor Apex Cooling).',
        category: 'tracker'
      }
    ]
  },
  {
    id: 'proj-4',
    name: 'Loading Bay Lighting & Safety Upgrade',
    category: 'Maintenance',
    siteId: 'thames-logistics',
    description: 'Swap older bay floodlights to low-energy LED units and re-paint safety walkway lines.',
    dueDate: '2026-12-12',
    status: 'Active',
    memberIds: ['eng-2', 'eng-4', 'eng-6'],
    tasks: [
      { id: 'pt-8', title: 'Install new LED bay floodlights in Bays 1-4', assigneeId: 'eng-2', assigneeName: 'Elena Rostova', teamRole: 'Maintenance', dueDate: '2026-12-04', priority: 'Medium', status: 'In Progress' }
    ],
    trackerWeeks: DEFAULT_TRACKER_WEEKS,
    trackerSections: [
      {
        id: 'ts-401',
        sectionGroup: 'Bays 1-4 LED Floodlights',
        rows: [
          {
            id: 'tr-401a',
            leadInitials: 'ER',
            title: 'Replace legacy sodium floodlights with LED motion units',
            duration: '23 Nov - 11 Dec inclusive',
            contractor: 'Gridline Electrical (Elena Rostova)',
            status: 'In Progress',
            notes: ['Works in Progress', 'Night bay closure coordinated with dispatch'],
            weekCells: [
              { weekIndex: 1, label: 'Order', state: 'empty' },
              { weekIndex: 2, label: '23rd', state: 'active' },
              { weekIndex: 3, label: 'Ongoing', state: 'active' },
              { weekIndex: 4, label: 'Sign-off', state: 'active' },
              { weekIndex: 5, label: '', state: 'empty' },
              { weekIndex: 6, label: '', state: 'empty' },
              { weekIndex: 7, label: '', state: 'empty' },
              { weekIndex: 8, label: '', state: 'empty' }
            ]
          }
        ]
      }
    ],
    auditTrail: [
      {
        id: 'aud-401',
        timestamp: '2026-11-23T08:45:19.000Z',
        formattedTimestamp: '23 Nov 2026, 08:45:19',
        actor: 'Elena Rostova',
        action: 'Project Created',
        details: 'Started Maintenance project "Loading Bay Lighting & Safety Upgrade".',
        category: 'project'
      }
    ]
  }
];

export const INITIAL_EVENTS: ScheduleEvent[] = [
  {
    id: 'evt-1',
    title: 'Acoustic Live Concert Night',
    category: 'Concert',
    siteId: 'meridian-tower',
    location: 'Main Atrium & Courtyard Hall',
    date: '2026-11-27',
    startTime: '18:00',
    endTime: '22:30',
    notes: 'Evening live music event for 220 guests. Furniture needs clearing by 15:30 and sound power ready by 16:30.',
    assignments: [
      {
        id: 'ea-1',
        memberId: 'eng-8',
        memberName: 'Samira Jones',
        department: 'Events',
        taskNote: 'Move lounge furniture and set up 200 concert chairs',
        status: 'In Progress',
        notifiedAt: 'Today, 08:30'
      },
      {
        id: 'ea-2',
        memberId: 'eng-1',
        memberName: 'Marcus Vance',
        department: 'Maintenance',
        taskNote: 'Help move heavy stage tables and set atrium temperature to 20°C',
        status: 'To Do',
        notifiedAt: 'Today, 08:30'
      },
      {
        id: 'ea-3',
        memberId: 'eng-2',
        memberName: 'Elena Rostova',
        department: 'Maintenance',
        taskNote: 'Test stage power outlets and dim corridor lights at 18:00',
        status: 'To Do',
        notifiedAt: 'Today, 08:32'
      },
      {
        id: 'ea-4',
        memberId: 'eng-7',
        memberName: 'Sofia Patel',
        department: 'Cleaning',
        taskNote: 'Refresh guest washrooms and clear glasses after the show',
        status: 'To Do',
        notifiedAt: 'Today, 08:35'
      }
    ]
  },
  {
    id: 'evt-2',
    title: 'Annual Tenant Town Hall & Lunch',
    category: 'Conference',
    siteId: 'meridian-tower',
    location: 'Level 08 · Meeting Suites',
    date: '2026-11-25',
    startTime: '11:30',
    endTime: '14:30',
    notes: 'Need theatre-style seating and extra fresh air ventilation for 90 attendees.',
    assignments: [
      {
        id: 'ea-5',
        memberId: 'eng-8',
        memberName: 'Samira Jones',
        department: 'Events',
        taskNote: 'Arrange theatre seating and catering tables',
        status: 'Done',
        notifiedAt: 'Yesterday'
      },
      {
        id: 'ea-6',
        memberId: 'eng-3',
        memberName: 'David Okafor',
        department: 'Maintenance',
        taskNote: 'Boost fresh air flow in Level 08 suites from 11:00 to 15:00',
        status: 'To Do',
        notifiedAt: 'Yesterday'
      }
    ]
  },
  {
    id: 'evt-3',
    title: 'Night-Time Deep Clean & Waxing',
    category: 'Deep Clean',
    siteId: 'camden-campus',
    location: 'Ground Floor · South Lobby',
    date: '2026-11-29',
    startTime: '20:00',
    endTime: '23:30',
    notes: 'Building closed after 19:30. Clear lobby mats and signage beforehand.',
    assignments: [
      {
        id: 'ea-7',
        memberId: 'eng-7',
        memberName: 'Sofia Patel',
        department: 'Cleaning',
        taskNote: 'Lead overnight stone floor clean and buffing',
        status: 'To Do',
        notifiedAt: 'Today, 09:00'
      },
      {
        id: 'ea-8',
        memberId: 'eng-6',
        memberName: 'Priya Nair',
        department: 'Maintenance',
        taskNote: 'Move reception planters and unlock back service doors',
        status: 'To Do',
        notifiedAt: 'Today, 09:00'
      }
    ]
  }
];

export const INITIAL_NOTIFICATIONS: TeamNotification[] = [
  {
    id: 'notif-1',
    recipientId: 'eng-8',
    recipientName: 'Samira Jones',
    title: 'Assigned to Concert Night (Nov 27)',
    message: 'Events task: Move lounge furniture and set up 200 concert chairs at Main Atrium.',
    sourceType: 'event',
    createdAt: 'Today, 08:30',
    read: false
  },
  {
    id: 'notif-2',
    recipientId: 'eng-1',
    recipientName: 'Marcus Vance',
    title: 'Assigned to Concert Night (Nov 27)',
    message: 'Maintenance task: Help move heavy stage tables and set atrium temperature to 20°C.',
    sourceType: 'event',
    createdAt: 'Today, 08:30',
    read: false
  },
  {
    id: 'notif-3',
    recipientId: 'eng-2',
    recipientName: 'Elena Rostova',
    title: 'New Project Task: Winter Concert Setup',
    message: 'Check stage lighting sockets and emergency exit signs before Nov 27.',
    sourceType: 'project',
    createdAt: 'Today, 09:15',
    read: false
  },
  {
    id: 'notif-4',
    recipientId: 'head-of-maintenance',
    recipientName: 'Head of Maintenance',
    title: 'Reported Job WO-4829 Waiting Assignment',
    message: 'Claire Bennett (Reception) reported: Ground floor cafe dishwasher water leak on tiles (High).',
    sourceType: 'job',
    createdAt: 'Today, 09:40',
    read: false
  }
];

export const INITIAL_CARBON_SPECIFICS: CarbonSpecificEntry[] = [
  {
    id: 'cs-1',
    siteId: 'thames-logistics',
    scope: 'Scope 1',
    name: 'Site Maintenance & Delivery Vans (Diesel)',
    category: 'Company Vehicles',
    quantity: 850,
    unit: 'litres',
    factorKgPerUnit: 2.51,
    notes: 'Monthly fleet fuel log',
    createdAt: '2026-11-20'
  },
  {
    id: 'cs-2',
    siteId: 'meridian-tower',
    scope: 'Scope 3',
    name: 'General Waste & Recycling Collection',
    category: 'Waste & Recycling',
    quantity: 4.5,
    unit: 'tonnes',
    factorKgPerUnit: 21.3,
    notes: 'Monthly building waste contractor summary',
    createdAt: '2026-11-18'
  },
  {
    id: 'cs-3',
    siteId: 'meridian-tower',
    scope: 'Scope 3',
    name: 'Team Commuting & Site Visits',
    category: 'Staff Commuting & Travel',
    quantity: 2400,
    unit: 'miles',
    factorKgPerUnit: 0.21,
    notes: 'Estimated monthly staff travel',
    createdAt: '2026-11-19'
  }
];

export const INITIAL_COMPLIANCE_CHECKS: ComplianceCheck[] = [
  {
    id: 'hs-chk-1',
    siteId: 'meridian-tower',
    title: 'Annual Fire Risk Assessment & Escape Route Audit',
    category: 'Fire Safety',
    frequency: 'Annual',
    lastCheckedDate: '2026-01-15',
    nextDueDate: '2027-01-15',
    responsibleName: 'Hannah Lindqvist',
    certificateRef: 'FRA-MT-2026-01',
    status: 'Compliant',
    notes: 'All fire doors, signage, and assembly points verified clear.'
  },
  {
    id: 'hs-chk-2',
    siteId: 'meridian-tower',
    title: 'Monthly Water Temperature & Legionella Flushing Check',
    category: 'Water Hygiene',
    frequency: 'Monthly',
    lastCheckedDate: '2026-10-28',
    nextDueDate: '2026-11-28',
    responsibleName: 'Liam Gallagher',
    certificateRef: 'WTR-MT-2026-10',
    status: 'Due Soon',
    notes: 'Sent reminder to check Level 04 and Basement calorifiers.'
  },
  {
    id: 'hs-chk-3',
    siteId: 'camden-campus',
    title: 'Fixed Electrical Installation Safety Check (5-Year)',
    category: 'Electrical Safety',
    frequency: '5 Years',
    lastCheckedDate: '2021-11-10',
    nextDueDate: '2026-11-10',
    responsibleName: 'Elena Rostova',
    certificateRef: 'ELC-CC-2021-09',
    status: 'Overdue',
    notes: 'Needs updated distribution board inspection across Floors 1-3.'
  },
  {
    id: 'hs-chk-4',
    siteId: 'thames-logistics',
    title: 'Commercial Boiler & Gas Safety Certificate',
    category: 'Gas Safety',
    frequency: 'Annual',
    lastCheckedDate: '2026-09-12',
    nextDueDate: '2027-09-12',
    responsibleName: 'Marcus Vance',
    certificateRef: 'GAS-TL-2026-04',
    status: 'Compliant',
    notes: 'Burners serviced and combustion readings logged.'
  },
  {
    id: 'hs-chk-5',
    siteId: 'meridian-tower',
    title: '6-Month Passenger & Goods Lift Safety Inspection',
    category: 'Lift & Equipment',
    frequency: '6 Months',
    lastCheckedDate: '2026-06-05',
    nextDueDate: '2026-12-05',
    responsibleName: 'Priya Nair',
    certificateRef: 'LFT-MT-2026-06',
    status: 'Due Soon',
    notes: 'Inspector booked for first week of December.'
  },
  {
    id: 'hs-chk-6',
    siteId: 'camden-campus',
    title: 'Annual Asbestos Management Register Review',
    category: 'Asbestos & Building Fabric',
    frequency: 'Annual',
    lastCheckedDate: '2026-04-20',
    nextDueDate: '2027-04-20',
    responsibleName: 'David Okafor',
    certificateRef: 'ASB-CC-2026-02',
    status: 'Compliant',
    notes: 'No changes to basement plant room encapsulation.'
  }
];

export const INITIAL_SAFETY_PERMITS: SafetyPermit[] = [
  {
    id: 'prm-1',
    siteId: 'meridian-tower',
    title: 'Roof Plant Cooling Valve Replacement — RAMS & Working at Height',
    permitType: 'Working at Height',
    zone: 'Roof Plant Deck',
    contractorOrLead: 'Marcus Vance',
    hazardLevel: 'High',
    controlsSummary: 'Edge protection guardrails checked, harness anchors inspected, wind speed below limit.',
    methodStatement: '1. Isolate plant valves and verify zero pressure. 2. Inspect harness & anchor points before roof entry. 3. Set up exclusion zone below hoist path. 4. Complete pressure test and sign off permit.',
    brandedRedRams: true,
    validFrom: '2026-12-01',
    validUntil: '2026-12-06',
    status: 'Active'
  },
  {
    id: 'prm-2',
    siteId: 'thames-logistics',
    title: 'Bay 4 Main Power Panel Thermal Inspection — RAMS & Isolation',
    permitType: 'Electrical Isolation',
    zone: 'Bay 4 · Power Room',
    contractorOrLead: 'Elena Rostova',
    hazardLevel: 'High',
    controlsSummary: 'Insulated barriers in place, area cordoned off, Lockout-Tagout kit signed.',
    methodStatement: '1. Notify shift supervisor before isolation. 2. Apply LOTO locks and test for dead. 3. Conduct thermal scan with PPE Category 2 arc visor. 4. Remove locks and restore power.',
    brandedRedRams: true,
    validFrom: '2026-12-01',
    validUntil: '2026-12-03',
    status: 'Approved'
  },
  {
    id: 'prm-3',
    siteId: 'meridian-tower',
    title: 'Atrium Concert Stage Rigging & Cable Safety RAMS',
    permitType: 'General RAMS',
    zone: 'Main Atrium & Courtyard Hall',
    contractorOrLead: 'Samira Jones',
    hazardLevel: 'Medium',
    controlsSummary: 'Heavy cable ramps taped down, emergency exits kept 2m clear, load limits verified.',
    methodStatement: '1. Clear atrium seating safely using two-person lifts. 2. Route power cables across heavy-duty yellow/black cable ramps. 3. Keep all fire exits unobstructed at 2m minimum clearance.',
    brandedRedRams: true,
    validFrom: '2026-11-27',
    validUntil: '2026-11-28',
    status: 'Closed'
  }
];

const addThreeYears = (dateStr: string): string => {
  const base = new Date(dateStr);
  if (Number.isNaN(base.getTime())) return '2029-12-09';
  base.setFullYear(base.getFullYear() + 3);
  return base.toISOString().slice(0, 10);
};

export const INITIAL_SAFETY_INCIDENTS: SafetyIncident[] = [
  {
    id: 'inc-1',
    incidentNumber: 'INC-2026-0001',
    siteId: 'meridian-tower',
    title: 'Slip on wet tiles near Ground Floor Staff Cafe dishwasher leak',
    recordCategory: 'Accident',
    incidentType: 'Accident',
    accidentType: 'Slip, Trip or Fall',
    zone: 'Ground Floor · Staff Cafe',
    severity: 'Medium',
    reportedBy: 'Claire Bennett (Reception)',
    reportedDate: '2026-11-23',
    retainedUntil: '2029-11-23',
    personInvolved: 'Staff member (minor bruise, no lost time)',
    firstAidGiven: true,
    riddorReportable: false,
    immediateAction: 'Wet floor cones placed immediately, area mopped, and maintenance job WO-4829 logged.',
    status: 'Investigating',
    isDraft: false,
    notifiedManagerAt: '2026-11-23 09:42'
  },
  {
    id: 'inc-2',
    incidentNumber: 'INC-2026-0002',
    siteId: 'thames-logistics',
    title: 'Pallet briefly left inside Loading Bay 2 fire exit corridor',
    recordCategory: 'Incident',
    incidentType: 'Fire Exit / Access',
    accidentType: 'Fire / Electrical',
    zone: 'Loading Bay 2',
    severity: 'High',
    reportedBy: 'Warehouse Shift Lead',
    reportedDate: '2026-11-21',
    retainedUntil: '2029-11-21',
    personInvolved: 'None',
    firstAidGiven: false,
    riddorReportable: false,
    immediateAction: 'Pallet removed within 5 minutes and delivery driver site briefing updated.',
    status: 'Resolved',
    isDraft: false,
    notifiedManagerAt: '2026-11-21 14:15'
  },
  {
    id: 'inc-3',
    incidentNumber: 'INC-2026-0003',
    siteId: 'camden-campus',
    title: 'Loose stairwell handrail bracket on Floor 2 — caught before fall',
    recordCategory: 'Near Miss',
    incidentType: 'Near Miss',
    accidentType: 'Slip, Trip or Fall',
    zone: 'Floor 2 · North Stairwell',
    severity: 'Medium',
    reportedBy: 'Lab Reception',
    reportedDate: '2026-11-29',
    retainedUntil: '2029-11-29',
    personInvolved: 'Lab visitor (uninjured)',
    firstAidGiven: false,
    riddorReportable: false,
    immediateAction: 'Handrail cordoned with caution tape pending bolt tightening by Estates.',
    status: 'Open',
    isDraft: false,
    notifiedManagerAt: '2026-11-29 10:10'
  },
  {
    id: 'inc-4',
    incidentNumber: 'INC-2026-0004',
    siteId: 'meridian-tower',
    title: 'Minor finger cut while opening plant room filter carton',
    recordCategory: 'Accident',
    incidentType: 'Minor Injury',
    accidentType: 'Cut / Impact',
    zone: 'Basement B2 · Plant Room',
    severity: 'Low',
    reportedBy: 'Marcus Vance',
    reportedDate: '2026-12-02',
    retainedUntil: '2029-12-02',
    personInvolved: 'Marcus Vance',
    firstAidGiven: true,
    riddorReportable: false,
    immediateAction: 'First aid dressing applied; retractable safety knives issued to Maintenance stores.',
    status: 'Resolved',
    isDraft: false,
    notifiedManagerAt: '2026-12-02 11:05'
  },
  {
    id: 'inc-5',
    incidentNumber: 'INC-2026-0005',
    siteId: 'meridian-tower',
    title: 'Strained lower back lifting stage speaker flight case',
    recordCategory: 'Accident',
    incidentType: 'Accident',
    accidentType: 'Manual Handling',
    zone: 'Main Atrium',
    severity: 'Medium',
    reportedBy: 'Samira Jones',
    reportedDate: '2026-12-04',
    retainedUntil: '2029-12-04',
    personInvolved: 'Events crew member',
    firstAidGiven: false,
    riddorReportable: false,
    immediateAction: 'Trolley mandate reinforced and two-person lifting reminder briefed.',
    status: 'Investigating',
    isDraft: false,
    notifiedManagerAt: '2026-12-04 16:20'
  },
  {
    id: 'inc-6',
    incidentNumber: 'INC-2026-0006',
    siteId: 'camden-campus',
    title: 'South Courtyard fire exit door wedged open with delivery crate',
    recordCategory: 'Incident',
    incidentType: 'Fire Exit / Access',
    accidentType: 'Fire / Electrical',
    zone: 'Ground Floor · South Fire Exit',
    severity: 'Medium',
    reportedBy: 'Estates Patrol',
    reportedDate: '2026-12-05',
    retainedUntil: '2029-12-05',
    personInvolved: 'None (hazard cleared)',
    firstAidGiven: false,
    riddorReportable: false,
    immediateAction: 'Crate removed immediately, self-closer latch checked, and loading team briefed.',
    status: 'Resolved',
    isDraft: false,
    notifiedManagerAt: '2026-12-05 08:50'
  }
];

export const INITIAL_RISK_ASSESSMENTS: RiskAssessmentRecord[] = [
  {
    id: 'ra-1',
    reference: 'RA-2026-014',
    title: 'Roof Cooling Plant Maintenance & Valve Replacement',
    assessmentKind: 'Pro Forma',
    siteId: 'meridian-tower',
    zone: 'Roof Plant Deck',
    assessorName: 'Marcus Vance',
    peopleAtRisk: 'Maintenance engineers, external cooling contractors',
    hazardsSummary: 'Working at height near roof edge, pressurised chilled water pipework, manual lifting.',
    controlsSummary: 'Fixed guardrails inspected, dual isolation valves locked, two-person carry for valves over 15kg.',
    initialRisk: 'High',
    residualRisk: 'Low',
    assessmentDate: '2026-12-03',
    reviewDate: '2027-12-03',
    retainedForever: true,
    status: 'Awaiting H&S Manager Sign-Off'
  },
  {
    id: 'ra-2',
    reference: 'RA-2026-009',
    title: 'Main Atrium Public Concert & Event Setup',
    assessmentKind: 'RAMS',
    siteId: 'meridian-tower',
    zone: 'Main Atrium & Courtyard Hall',
    assessorName: 'Samira Jones',
    peopleAtRisk: 'Events crew, guests, cleaning staff',
    hazardsSummary: 'Trip hazards from stage cabling, crowd egress pinch points, manual handling of chairs.',
    controlsSummary: 'Cable protectors installed across walkways, 2m exit corridors marked, sack barrows used.',
    initialRisk: 'Medium',
    residualRisk: 'Low',
    assessmentDate: '2026-11-20',
    reviewDate: '2027-11-20',
    retainedForever: true,
    status: 'Signed Off',
    signedOffBy: 'H&S Manager',
    signedOffAt: '2026-11-21 10:15'
  },
  {
    id: 'ra-3',
    reference: 'RA-TPL-001',
    title: 'General Office & Estates Walkaround Risk Assessment Template',
    assessmentKind: 'Template',
    siteId: 'meridian-tower',
    zone: 'All Office Floors & Corridors',
    assessorName: 'H&S Manager',
    peopleAtRisk: 'All staff, visitors, Estates & Cleaning teams',
    hazardsSummary: 'Trailing cables, wet entrance lobbies, storage room stacking, fire door propping.',
    controlsSummary: 'Anti-slip entrance mats, cable tidies fitted, max shelf height signage, magnetic hold-open checks.',
    initialRisk: 'Medium',
    residualRisk: 'Low',
    assessmentDate: '2026-01-10',
    reviewDate: '2027-01-10',
    retainedForever: true,
    status: 'Template'
  },
  {
    id: 'ra-4',
    reference: 'RA-TPL-002',
    title: 'Manual Handling & Deliveries Risk Assessment Template',
    assessmentKind: 'Template',
    siteId: 'thames-logistics',
    zone: 'Loading Bays & Goods Lift',
    assessorName: 'H&S Manager',
    peopleAtRisk: 'Estates, Events, Maintenance, Delivery Drivers',
    hazardsSummary: 'Heavy lifting strains, pallet truck collision, uneven dock plates.',
    controlsSummary: 'Pump trucks & trolleys mandatory over 20kg, steel-toe footwear, high-vis vests in bays.',
    initialRisk: 'High',
    residualRisk: 'Low',
    assessmentDate: '2026-02-15',
    reviewDate: '2027-02-15',
    retainedForever: true,
    status: 'Template'
  },
  {
    id: 'ra-5',
    reference: 'DSE-2026-021',
    title: 'Workstation Risk Assessment (DSE) — Claire Bennett',
    assessmentKind: 'Workstation (DSE)',
    siteId: 'meridian-tower',
    zone: 'Ground Floor · Reception Desk',
    assessorName: 'Claire Bennett',
    peopleAtRisk: 'Display screen equipment user',
    hazardsSummary: 'Neck/shoulder posture from monitor height, overhead lobby glare.',
    controlsSummary: 'Dual monitor arm adjusted to eye level, ergonomic lumbar chair set, anti-glare blind lowered.',
    initialRisk: 'Low',
    residualRisk: 'Low',
    assessmentDate: '2026-11-18',
    reviewDate: '2027-11-18',
    retainedForever: true,
    status: 'Signed Off',
    signedOffBy: 'H&S Manager',
    signedOffAt: '2026-11-19 09:30',
    workstationDetails: {
      userFullName: 'Claire Bennett',
      deskLocation: 'Ground Floor Reception Desk 01',
      screenHeightOk: true,
      chairSupportOk: true,
      lightingGlareOk: true,
      breaksPlanned: true
    }
  },
  {
    id: 'ra-6',
    reference: 'DSE-2026-022',
    title: 'Workstation Risk Assessment (DSE) — Oliver Brooks',
    assessmentKind: 'Workstation (DSE)',
    siteId: 'meridian-tower',
    zone: 'Level 02 · Estates Office',
    assessorName: 'Oliver Brooks',
    peopleAtRisk: 'Estates team DSE user',
    hazardsSummary: 'Extended laptop screen use without external riser.',
    controlsSummary: 'Laptop stand, external keyboard & wireless mouse issued.',
    initialRisk: 'Medium',
    residualRisk: 'Low',
    assessmentDate: '2026-12-04',
    reviewDate: '2027-12-04',
    retainedForever: true,
    status: 'Awaiting H&S Manager Sign-Off',
    workstationDetails: {
      userFullName: 'Oliver Brooks',
      deskLocation: 'Level 02 Estates Hub',
      screenHeightOk: true,
      chairSupportOk: true,
      lightingGlareOk: true,
      breaksPlanned: true
    }
  }
];

export const INITIAL_COSHH_ASSESSMENTS: CoshhAssessment[] = [
  {
    id: 'coshh-1',
    reference: 'COSHH-TPL-01',
    substanceName: 'Chlorine-Based Washroom Disinfectant & Descaler',
    manufacturer: 'Diversey ProClean',
    siteId: 'meridian-tower',
    hazardLabels: ['Corrosive', 'Irritant'],
    ppeRequired: 'Nitrile gloves, safety spectacles, protective apron when decanting',
    storageLocation: 'Basement B1 Locked COSHH Chemical Cabinet (Bunded)',
    firstAidAction: 'Eye contact: irrigate with clean water for 15 mins. Skin: wash thoroughly with soap and water.',
    spillControl: 'Ventilate area, contain with absorbent granules, never mix with acid-based descalers.',
    assessmentDate: '2026-03-12',
    reviewDate: '2027-03-12',
    isTemplate: true
  },
  {
    id: 'coshh-2',
    reference: 'COSHH-TPL-02',
    substanceName: 'Closed-Loop Cooling Water Biocide & Corrosion Inhibitor',
    manufacturer: 'HydroChem UK',
    siteId: 'camden-campus',
    hazardLabels: ['Toxic', 'Environmental Hazard'],
    ppeRequired: 'Chemical-resistant gauntlets, face visor, coveralls',
    storageLocation: 'Plant Room Bunded Dosing Store (Key Holder Only)',
    firstAidAction: 'Seek immediate medical attention if swallowed or inhaled; show SDS sheet.',
    spillControl: 'Prevent entry to drains; deploy spill kit absorbent socks and seal in hazardous waste drum.',
    assessmentDate: '2026-05-08',
    reviewDate: '2027-05-08',
    isTemplate: true
  },
  {
    id: 'coshh-3',
    reference: 'COSHH-TPL-03',
    substanceName: 'Low-Odour Acrylic Primer & Solvent Brush Cleaner',
    manufacturer: 'Dulux Trade',
    siteId: 'meridian-tower',
    hazardLabels: ['Flammable', 'Harmful Vapours'],
    ppeRequired: 'Nitrile gloves, FFP2 mask in enclosed plant corridors',
    storageLocation: 'Estates Flameproof Metal Cupboard (Ground Yard)',
    firstAidAction: 'Move to fresh air immediately if dizzy; do not induce vomiting if ingested.',
    spillControl: 'Eliminate ignition sources, soak with sand/vermiculite, dispose as controlled paint waste.',
    assessmentDate: '2026-07-19',
    reviewDate: '2027-07-19',
    isTemplate: true
  }
];

export const INITIAL_PEEP_PLANS: PeepPlan[] = [
  {
    id: 'peep-1',
    reference: 'PEEP-MT-001',
    personName: 'Amelia Henderson',
    supportCategory: 'Wheelchair / Mobility',
    siteId: 'meridian-tower',
    floorAndArea: 'Level 06 · North Finance Suite',
    evacuationRoute: 'Proceed to North-West Fire Refuge Landing (Stairwell B); descend via Evac+Chair once cleared.',
    refugePoint: 'Level 06 North-West Fire Refuge (Intercom Point 06-NW)',
    equipmentRequired: 'Evac+Chair stationed on Level 06 Stairwell B landing; two trained buddies',
    pointOfContactName: 'Hannah Lindqvist',
    pointOfContactRole: 'Lead Fire Marshal (Primary Point of Contact)',
    pointOfContactPhone: '+44 7700 900519',
    backupContactName: 'Oliver Brooks (Estates)',
    backupContactPhone: '+44 7700 900908',
    reviewDate: '2027-06-01'
  },
  {
    id: 'peep-2',
    reference: 'PEEP-MT-002',
    personName: 'Daniel Kowalski',
    supportCategory: 'Deaf / Hearing Impaired',
    siteId: 'meridian-tower',
    floorAndArea: 'Level 04 · Design & Studio Pod',
    evacuationRoute: 'Exit via Main East Stairwell following visual beacon strobe alerts & buddy tap alert.',
    refugePoint: 'Ground Floor Assembly Point A (East Courtyard)',
    equipmentRequired: 'Vibrating pager linked to fire panel + visual red strobe beacon in Studio Pod',
    pointOfContactName: 'Marcus Vance',
    pointOfContactRole: 'Floor 4 Fire Warden (Point of Contact)',
    pointOfContactPhone: '+44 7700 900412',
    backupContactName: 'H&S Manager (On-Call)',
    backupContactPhone: '+44 7700 900101',
    reviewDate: '2027-05-15'
  },
  {
    id: 'peep-3',
    reference: 'PEEP-CC-003',
    personName: 'Priya Sharma',
    supportCategory: 'Blind / Visually Impaired',
    siteId: 'camden-campus',
    floorAndArea: 'Floor 2 · Research Admin Wing',
    evacuationRoute: 'Guided verbal & sighted-arm escort down South Tactile Stairwell directly to Courtyard Assembly.',
    refugePoint: 'South Courtyard Assembly Point B',
    equipmentRequired: 'Tactile handrail markers + dedicated sighted-guide escort buddy',
    pointOfContactName: 'David Okafor',
    pointOfContactRole: 'Camden Floor Warden (Point of Contact)',
    pointOfContactPhone: '+44 7700 900733',
    backupContactName: 'Hannah Lindqvist',
    backupContactPhone: '+44 7700 900519',
    reviewDate: '2027-04-20'
  }
];

export const INITIAL_CDM_FILES: CdmFileRecord[] = [
  {
    id: 'cdm-1',
    reference: 'CDM-F10-2026-01',
    formType: 'F10 Notification',
    projectTitle: 'Meridian Tower Chiller & Roof Plant Refurbishment',
    siteId: 'meridian-tower',
    uploadedBy: 'H&S Manager',
    uploadedDate: '2026-10-12',
    fileName: 'F10_HSE_Notification_Meridian_Roof_2026.pdf',
    status: 'Active',
    notes: 'Notifiable project >30 working days with >20 workers. F10 displayed on site welfare noticeboard.'
  },
  {
    id: 'cdm-2',
    reference: 'CDM-PCI-2026-04',
    formType: 'Pre-Construction Information (PCI)',
    projectTitle: 'Camden Lab Wing Electrical Upgrade',
    siteId: 'camden-campus',
    uploadedBy: 'H&S Manager',
    uploadedDate: '2026-11-02',
    fileName: 'PCI_Pack_Camden_Electrical_2026.pdf',
    status: 'Approved',
    notes: 'Includes asbestos register extract, riser drawings, and lab isolation windows.'
  },
  {
    id: 'cdm-3',
    reference: 'CDM-CPP-2026-07',
    formType: 'Construction Phase Plan (CPP)',
    projectTitle: 'Thames Logistics Bay 4 LED & High-Level Works',
    siteId: 'thames-logistics',
    uploadedBy: 'H&S Manager',
    uploadedDate: '2026-11-19',
    fileName: 'CPP_Gridline_Bay4_Signed.pdf',
    status: 'Approved',
    notes: 'Signed off by Principal Contractor and H&S Manager prior to MEWP arrival.'
  },
  {
    id: 'cdm-4',
    reference: 'CDM-HSF-2025-11',
    formType: 'Health & Safety File',
    projectTitle: 'Meridian Tower Atrium Acoustic & Lighting Refit',
    siteId: 'meridian-tower',
    uploadedBy: 'H&S Manager',
    uploadedDate: '2025-12-14',
    fileName: 'HS_File_AsBuilt_Atrium_2025.pdf',
    status: 'Archived',
    notes: 'As-built drawings, structural load certificates, and O&M manuals retained permanently.'
  },
  {
    id: 'cdm-5',
    reference: 'CDM-IND-2026-09',
    formType: 'Site Induction Register',
    projectTitle: 'All Sites Principal Contractor Induction Bank',
    siteId: 'meridian-tower',
    uploadedBy: 'H&S Manager',
    uploadedDate: '2026-11-28',
    fileName: 'CDM_Contractor_Induction_Log_2026.xlsx',
    status: 'Active',
    notes: 'Live register of CSCS cards, RAMS briefings, and emergency contacts.'
  }
];

export const INITIAL_SAFETY_POLICIES: SafetyPolicyDocument[] = [
  {
    id: 'pol-1',
    title: 'EcoLogic Corporate Health & Safety Policy (RAM Headed)',
    docCategory: 'Policy',
    version: 'v4.2',
    lastUpdatedBy: 'H&S Manager',
    lastUpdatedDate: '2026-11-15',
    nextReviewDate: '2027-11-15',
    ramHeaderRef: 'RAM-POL-001',
    summary: 'Overarching workplace health, safety, accident reporting (3-year retention), and permanent risk assessment governance across all EcoLogic sites.',
    sections: [
      {
        heading: '1. Statement of General Policy',
        body: 'EcoLogic commits to providing safe and healthy working conditions across Meridian Tower, Thames Logistics Hub, and Camden Campus. Every staff member, Estates operative, and contractor can report hazards or incidents immediately via the Open Access H&S Portal.'
      },
      {
        heading: '2. Accident & Incident Retention & Escalation',
        body: 'All logged Accidents, Incidents, and Near Misses receive a sequential INC reference number, notify the H&S Manager immediately, and remain stored for a mandatory minimum of 3 years.'
      },
      {
        heading: '3. Permanent Risk Assessments & Final Sign-Off',
        body: 'All Risk Assessments, Pro Formas, Workstation (DSE) reviews, and RAMS remain stored online permanently. New Pro Formas notify the H&S Manager for final sign-off before works commence.'
      }
    ]
  },
  {
    id: 'pol-2',
    title: 'RAM Headed Template — Method Statement & Risk Assessment (RAMS)',
    docCategory: 'RAM Headed Template',
    version: 'v3.0',
    lastUpdatedBy: 'H&S Manager',
    lastUpdatedDate: '2026-11-22',
    nextReviewDate: '2027-11-22',
    ramHeaderRef: 'RAM-RAMS-RED-01',
    summary: 'Master Red-Branded RAMS headed document template for high-risk works, contractor sign-off, emergency rescue, and PPE controls.',
    sections: [
      {
        heading: '1. Scope of Works & Site Location',
        body: 'Specify exact building, floor, plant room, or loading bay. Confirm valid Permit to Work and isolation lock-off references prior to starting.'
      },
      {
        heading: '2. Hazard Identification & Red-Flag Controls',
        body: 'Detail working at height, electrical isolation, hot works, manual handling, and COSHH exposures with pre-control and residual risk scores.'
      },
      {
        heading: '3. Emergency Procedures & PEEP Alignment',
        body: 'Verify fire exit routes remain clear, confirm site first aiders and assembly points, and ensure contractor briefing sign-off is logged with H&S.'
      }
    ]
  },
  {
    id: 'pol-3',
    title: 'Fire Evacuation, PEEPs & Emergency Contact Policy (RAM Headed)',
    docCategory: 'Policy',
    version: 'v2.5',
    lastUpdatedBy: 'H&S Manager',
    lastUpdatedDate: '2026-10-30',
    nextReviewDate: '2027-10-30',
    ramHeaderRef: 'RAM-FIRE-003',
    summary: 'Procedures for fire drills, refuge point intercoms, Evac+Chair operation, and Personal Emergency Evacuation Plans (Blind / Deaf / Wheelchair).',
    sections: [
      {
        heading: '1. Personal Emergency Evacuation Plans (PEEPs)',
        body: 'Dedicated PEEPs are maintained for colleagues requiring visual, hearing, or mobility evacuation support. Each plan assigns a named Point of Contact and Backup Contact.'
      },
      {
        heading: '2. Refuge Points & Assembly Governance',
        body: 'Fire wardens verify all refuge intercoms weekly. Named Points of Contact report directly to the Chief Fire Marshal at the Courtyard Assembly Point.'
      }
    ]
  },
  {
    id: 'pol-4',
    title: 'Standard Contractor RAMS Pack — Working at Height & Electrical (Red Branded)',
    docCategory: 'RAMS Template',
    version: 'v2.1',
    lastUpdatedBy: 'H&S Manager',
    lastUpdatedDate: '2026-12-01',
    nextReviewDate: '2027-12-01',
    ramHeaderRef: 'RAM-CNT-RED-04',
    summary: 'Editable Red-branded RAMS template issued to Maintenance and External Contractors before roof access or switchgear isolation.',
    sections: [
      {
        heading: '1. Pre-Start Isolation & Barrier Checks',
        body: 'All live panels require LOTO locks, warning signage, and dead-testing. Roof plant edge barriers must be inspected before access.'
      },
      {
        heading: '2. H&S Manager Approval & CDM Alignment',
        body: 'Completed RAMS are uploaded and linked to the CDM Construction Phase Plan where applicable, then signed off by the H&S Manager.'
      }
    ]
  }
];

export type HsPortalRole = 'staff' | 'signed-in' | 'hs-manager' | 'facilities-manager';

interface CafmEmsContextType {
  sites: FacilitySite[];
  selectedSiteId: string;
  setSelectedSiteId: (id: string) => void;
  hsPortalRole: HsPortalRole;
  setHsPortalRole: (role: HsPortalRole) => void;
  workOrders: WorkOrder[];
  assets: BuildingAsset[];
  engineers: EngineerContractor[];
  activeMemberId: string | null;
  signInTeamMember: (
    memberId: string,
    options?: { siteId?: string; availability?: EngineerContractor['availability'] }
  ) => EngineerContractor | null;
  updateMemberPresence: (
    memberId: string,
    availability: EngineerContractor['availability'],
    siteId?: string
  ) => void;
  signOutTeamMember: (memberId?: string) => void;
  ppmBlocks: PpmScheduleBlock[];
  envSensors: EnvironmentalSensor[];
  subMeters: SubMeter[];
  utilityBills: UtilityBill[];
  consumptionSeries: ConsumptionPoint[];
  projects: FacilityProject[];
  scheduleEvents: ScheduleEvent[];
  notifications: TeamNotification[];
  carbonSpecifics: CarbonSpecificEntry[];
  complianceChecks: ComplianceCheck[];
  safetyPermits: SafetyPermit[];
  safetyIncidents: SafetyIncident[];
  riskAssessments: RiskAssessmentRecord[];
  coshhAssessments: CoshhAssessment[];
  peepPlans: PeepPlan[];
  cdmFiles: CdmFileRecord[];
  safetyPolicies: SafetyPolicyDocument[];
  addWorkOrder: (input: {
    siteId: string;
    title: string;
    description: string;
    zone: string;
    assetTag: string;
    category: TradeCategory;
    type: JobType;
    priority: WorkOrderPriority;
    assigneeId: string;
    reportedBy?: string;
    estimatedCost?: number;
    photos?: { id: string; name: string; dataUrl: string }[];
  }) => WorkOrder;
  reportJob: (input: {
    siteId: string;
    title: string;
    description: string;
    zone: string;
    assetTag?: string;
    category: TradeCategory;
    priority: WorkOrderPriority;
    reportedBy: string;
    photos?: { id: string; name: string; dataUrl: string }[];
  }) => WorkOrder;
  updateWorkOrderStatus: (id: string, status: WorkOrderStatus) => void;
  assignWorkOrder: (id: string, engineerId: string) => void;
  deleteWorkOrder: (id: string) => void;
  updatePpmBlocks: (blocks: PpmScheduleBlock[]) => void;
  adjustSensorTarget: (id: string, delta: number) => void;
  addSubMeterReading: (meterId: string, newUsage: number, liveRate: number) => void;
  addSubMeter: (meter: Omit<SubMeter, 'id' | 'lastReadAt'>) => void;
  addUtilityBill: (bill: {
    siteId: string;
    vendor: string;
    accountNumber: string;
    meterCode: string;
    utility: UtilityType;
    periodStart: string;
    periodEnd: string;
    billedUsage: number;
    totalAmountGbp: number;
  }) => UtilityBill;
  updateBillStatus: (id: string, auditStatus: UtilityBill['auditStatus'], paymentStatus: UtilityBill['paymentStatus']) => void;
  addProject: (input: { name: string; category: ProjectCategory; siteId: string; description: string; dueDate: string; memberIds: string[] }) => FacilityProject;
  addProjectTask: (projectId: string, input: { title: string; assigneeId: string; teamRole: string; dueDate: string; priority: 'Urgent' | 'High' | 'Medium' | 'Low' }) => void;
  updateProjectTaskStatus: (projectId: string, taskId: string, status: ProjectTaskStatus) => void;
  toggleProjectMember: (projectId: string, memberId: string) => void;
  updateProjectInfo: (projectId: string, updates: { name?: string; description?: string; dueDate?: string }, actor?: string) => void;
  addProjectQuoteOrPo: (projectId: string, input: {
    docType: 'Quote' | 'PO';
    reference: string;
    supplier: string;
    amountGbp?: number;
    fileName?: string;
    fileDataUrl?: string;
    uploadedBy?: string;
    status?: 'Pending Review' | 'Approved' | 'PO Issued';
  }) => void;
  updateProjectQuoteOrPoStatus: (projectId: string, docId: string, status: 'Pending Review' | 'Approved' | 'PO Issued') => void;
  deleteProjectQuoteOrPo: (projectId: string, docId: string) => void;
  assignQuoteAction: (projectId: string, input: {
    assigneeId: string;
    supplierHint?: string;
    dueDate: string;
    note?: string;
    actor?: string;
  }) => void;
  updateProjectTrackerWeekHeader: (projectId: string, weekIndex: number, weekLabel: string, wcDate: string, actor?: string) => void;
  addProjectTrackerSection: (projectId: string, input: {
    leadInitials: string;
    sectionGroup: string;
    title: string;
    duration: string;
    contractor: string;
    status: TrackerSectionStatus;
    notes: string;
    startWeek: number;
    endWeek: number;
    targetSectionId?: string;
    actor?: string;
  }) => void;
  addProjectTrackerRow: (projectId: string, sectionId: string, input?: {
    leadInitials?: string;
    title?: string;
    duration?: string;
    contractor?: string;
    status?: TrackerSectionStatus;
    notes?: string;
    startWeek?: number;
    endWeek?: number;
  }, actor?: string) => void;
  deleteProjectTrackerRow: (projectId: string, sectionId: string, rowId: string, actor?: string) => void;
  deleteProjectTrackerSection: (projectId: string, sectionId: string, actor?: string) => void;
  moveProjectTrackerSection: (projectId: string, fromIndex: number, toIndex: number, actor?: string) => void;
  moveProjectTrackerRow: (
    projectId: string,
    sourceSectionId: string,
    rowId: string,
    targetSectionId: string,
    targetIndex?: number,
    actor?: string
  ) => void;
  updateProjectTrackerGroupName: (projectId: string, sectionId: string, sectionGroup: string, actor?: string) => void;
  updateProjectTrackerRowStatus: (projectId: string, sectionId: string, rowId: string, status: TrackerSectionStatus, actor?: string) => void;
  updateProjectTrackerWeekCell: (projectId: string, sectionId: string, rowId: string, weekIndex: number, label: string, state: TrackerWeekState, actor?: string) => void;
  updateProjectTrackerRowDetails: (projectId: string, sectionId: string, rowId: string, updates: {
    leadInitials?: string;
    title?: string;
    contractor?: string;
    duration?: string;
    notes?: string[];
  }, actor?: string) => void;
  addProjectAuditNote: (projectId: string, note: string, actor?: string) => void;
  addScheduleEvent: (input: {
    title: string;
    category: ScheduleEvent['category'];
    siteId: string;
    location: string;
    date: string;
    startTime: string;
    endTime: string;
    notes: string;
    assignments: { memberId: string; department: 'Maintenance' | 'Events' | 'Cleaning' | 'External Contractors'; taskNote: string }[];
  }) => ScheduleEvent;
  assignMemberToEvent: (eventId: string, input: { memberId: string; department: 'Maintenance' | 'Events' | 'Cleaning' | 'External Contractors'; taskNote: string }) => void;
  updateEventAssignmentStatus: (eventId: string, assignmentId: string, status: ProjectTaskStatus) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addCarbonSpecific: (input: {
    siteId: string;
    scope: EmissionScope;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    factorKgPerUnit: number;
    notes?: string;
  }) => CarbonSpecificEntry;
  deleteCarbonSpecific: (id: string) => void;
  addComplianceCheck: (input: {
    siteId: string;
    title: string;
    category: ComplianceCategory;
    frequency: string;
    nextDueDate: string;
    responsibleName: string;
    certificateRef: string;
    notes?: string;
  }) => ComplianceCheck;
  markComplianceChecked: (id: string) => void;
  addSafetyPermit: (input: {
    siteId: string;
    title: string;
    permitType: SafetyPermit['permitType'];
    zone: string;
    contractorOrLead: string;
    hazardLevel: SafetyPermit['hazardLevel'];
    controlsSummary: string;
    methodStatement?: string;
    brandedRedRams?: boolean;
    validUntil: string;
  }) => SafetyPermit;
  updateSafetyPermitStatus: (id: string, status: SafetyPermit['status']) => void;
  addSafetyIncident: (input: {
    siteId: string;
    title: string;
    recordCategory?: IncidentRecordCategory;
    incidentType: SafetyIncident['incidentType'];
    accidentType?: AccidentTypeCategory;
    zone: string;
    severity: SafetyIncident['severity'];
    reportedBy: string;
    immediateAction: string;
    personInvolved?: string;
    firstAidGiven?: boolean;
    riddorReportable?: boolean;
    isDraft?: boolean;
  }) => SafetyIncident;
  submitDraftIncident: (id: string) => void;
  updateSafetyIncidentStatus: (id: string, status: SafetyIncident['status']) => void;
  addRiskAssessment: (input: {
    title: string;
    assessmentKind: RiskAssessmentRecord['assessmentKind'];
    siteId: string;
    zone: string;
    assessorName: string;
    peopleAtRisk: string;
    hazardsSummary: string;
    controlsSummary: string;
    initialRisk: RiskAssessmentRecord['initialRisk'];
    residualRisk: RiskAssessmentRecord['residualRisk'];
    assessmentDate: string;
    reviewDate: string;
    workstationDetails?: RiskAssessmentRecord['workstationDetails'];
  }) => RiskAssessmentRecord;
  updateRiskAssessmentDates: (id: string, assessmentDate: string, reviewDate: string) => void;
  signOffRiskAssessment: (id: string, signerName?: string) => void;
  addCoshhAssessment: (input: {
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
    isTemplate?: boolean;
  }) => CoshhAssessment;
  updateCoshhDates: (id: string, assessmentDate: string, reviewDate: string) => void;
  addPeepPlan: (input: {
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
  }) => PeepPlan;
  updatePeepPlan: (id: string, updates: Partial<PeepPlan>) => void;
  addCdmFile: (input: {
    formType: CdmFileRecord['formType'];
    projectTitle: string;
    siteId: string;
    uploadedBy?: string;
    fileName?: string;
    fileDataUrl?: string;
    notes: string;
  }) => CdmFileRecord;
  updateCdmFileStatus: (id: string, status: CdmFileRecord['status']) => void;
  updateSafetyPolicy: (
    id: string,
    updates: {
      title?: string;
      version?: string;
      nextReviewDate?: string;
      ramHeaderRef?: string;
      summary?: string;
      sections?: { heading: string; body: string }[];
      lastUpdatedBy?: string;
    }
  ) => void;
  resetDemoData: () => void;
}

const CafmEmsContext = createContext<CafmEmsContextType | undefined>(undefined);

const STORAGE_KEY = 'ecologic_cafm_ems_v7';

export const CafmEmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedSiteId, setSelectedSiteId] = useState<string>('all');

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saved = loadSaved();

  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(saved?.workOrders || INITIAL_WORK_ORDERS);
  const [assets, setAssets] = useState<BuildingAsset[]>(saved?.assets || INITIAL_ASSETS);
  const [engineers, setEngineers] = useState<EngineerContractor[]>(() => {
    const savedList: EngineerContractor[] | undefined = saved?.engineers;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_ENGINEERS;
    const normalizeStatus = (raw: string | undefined, loggedIn?: boolean): 'On Site' | 'Away' => {
      if (raw === 'Away' || raw === 'Off Shift' || loggedIn === false) return 'Away';
      return 'On Site';
    };
    const merged: EngineerContractor[] = savedList.map(savedEng => {
      const seed = INITIAL_ENGINEERS.find(e => e.id === savedEng.id);
      const base = seed ? { ...seed, ...savedEng, department: savedEng.department || seed.department } : savedEng;
      const status = normalizeStatus(base.availability as string, base.isLoggedInToday);
      return {
        ...base,
        availability: status,
        isLoggedInToday: status === 'On Site'
      };
    });
    const existingIds = new Set(merged.map(e => e.id));
    INITIAL_ENGINEERS.forEach(seed => {
      if (!existingIds.has(seed.id)) merged.push(seed);
    });
    return merged;
  });
  const [ppmBlocks, setPpmBlocks] = useState<PpmScheduleBlock[]>(saved?.ppmBlocks || INITIAL_PPM_CALENDAR);
  const [envSensors, setEnvSensors] = useState<EnvironmentalSensor[]>(saved?.envSensors || INITIAL_ENV_SENSORS);
  const [subMeters, setSubMeters] = useState<SubMeter[]>(saved?.subMeters || INITIAL_SUB_METERS);
  const [utilityBills, setUtilityBills] = useState<UtilityBill[]>(saved?.utilityBills || INITIAL_UTILITY_BILLS);
  const [consumptionSeries, setConsumptionSeries] = useState<ConsumptionPoint[]>(saved?.consumptionSeries || INITIAL_CONSUMPTION_SERIES);
  const [projects, setProjects] = useState<FacilityProject[]>(saved?.projects || INITIAL_PROJECTS);
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>(saved?.scheduleEvents || INITIAL_EVENTS);
  const [notifications, setNotifications] = useState<TeamNotification[]>(() => {
    const list: TeamNotification[] | undefined = saved?.notifications;
    if (!list || !Array.isArray(list)) return INITIAL_NOTIFICATIONS;
    return list.map(n =>
      n.recipientId === 'rob-todd'
        ? { ...n, recipientId: 'hs-manager', recipientName: 'H&S Manager' }
        : n
    );
  });
  const [carbonSpecifics, setCarbonSpecifics] = useState<CarbonSpecificEntry[]>(saved?.carbonSpecifics || INITIAL_CARBON_SPECIFICS);
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>(saved?.complianceChecks || INITIAL_COMPLIANCE_CHECKS);
  const [safetyPermits, setSafetyPermits] = useState<SafetyPermit[]>(saved?.safetyPermits || INITIAL_SAFETY_PERMITS);
  const [safetyIncidents, setSafetyIncidents] = useState<SafetyIncident[]>(() => {
    const savedList: SafetyIncident[] | undefined = saved?.safetyIncidents;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_SAFETY_INCIDENTS;
    const hydrated = savedList.map((inc, idx) => {
      const seed = INITIAL_SAFETY_INCIDENTS.find(s => s.id === inc.id);
      const num = inc.incidentNumber || seed?.incidentNumber || `INC-2026-${String(idx + 1).padStart(4, '0')}`;
      const rawCat = inc.recordCategory as string | undefined;
      const cleanCat: SafetyIncident['recordCategory'] =
        rawCat === 'Accident' || rawCat === 'Incident' || rawCat === 'Near Miss'
          ? rawCat
          : seed?.recordCategory || (inc.incidentType === 'Near Miss' ? 'Near Miss' : 'Incident');
      const rawType = inc.incidentType as string;
      const cleanType: SafetyIncident['incidentType'] =
        rawType === 'Security Incident' ? 'Hazard Spotted' : (rawType as SafetyIncident['incidentType']);
      const rawAccType = inc.accidentType as string | undefined;
      const cleanAccType =
        !rawAccType || rawAccType === 'Security / Access'
          ? (seed?.accidentType || 'Other')
          : inc.accidentType;
      return {
        ...seed,
        ...inc,
        incidentNumber: num,
        recordCategory: cleanCat,
        incidentType: cleanType,
        accidentType: cleanAccType,
        retainedUntil: inc.retainedUntil || addThreeYears(inc.reportedDate || '2026-11-23'),
        notifiedManagerAt: inc.notifiedManagerAt || (inc as any).notifiedRobAt || seed?.notifiedManagerAt
      } as SafetyIncident;
    });
    const existingIds = new Set(hydrated.map(i => i.id));
    INITIAL_SAFETY_INCIDENTS.forEach(seed => {
      if (!existingIds.has(seed.id)) hydrated.push(seed);
    });
    return hydrated;
  });
  const [riskAssessments, setRiskAssessments] = useState<RiskAssessmentRecord[]>(() => {
    const savedList: RiskAssessmentRecord[] | undefined = saved?.riskAssessments;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_RISK_ASSESSMENTS;
    return savedList.map(ra => ({
      ...ra,
      assessorName: ra.assessorName.includes('Rob Todd') ? 'H&S Manager' : ra.assessorName,
      signedOffBy: ra.signedOffBy?.includes('Rob Todd') ? 'H&S Manager' : ra.signedOffBy,
      status:
        (ra.status as string) === 'Awaiting Rob Todd Sign-Off'
          ? 'Awaiting H&S Manager Sign-Off'
          : ra.status
    }));
  });
  const [coshhAssessments, setCoshhAssessments] = useState<CoshhAssessment[]>(
    saved?.coshhAssessments && Array.isArray(saved.coshhAssessments) ? saved.coshhAssessments : INITIAL_COSHH_ASSESSMENTS
  );
  const [peepPlans, setPeepPlans] = useState<PeepPlan[]>(() => {
    const savedList: PeepPlan[] | undefined = saved?.peepPlans;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_PEEP_PLANS;
    return savedList.map(p => ({
      ...p,
      backupContactName: p.backupContactName.includes('Rob Todd') ? 'H&S Manager (On-Call)' : p.backupContactName
    }));
  });
  const [cdmFiles, setCdmFiles] = useState<CdmFileRecord[]>(() => {
    const savedList: CdmFileRecord[] | undefined = saved?.cdmFiles;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_CDM_FILES;
    return savedList.map(f => ({
      ...f,
      uploadedBy: f.uploadedBy.includes('Rob Todd') ? 'H&S Manager' : f.uploadedBy,
      notes: f.notes.replace(/Rob Todd/g, 'H&S Manager')
    }));
  });
  const [safetyPolicies, setSafetyPolicies] = useState<SafetyPolicyDocument[]>(() => {
    const savedList: SafetyPolicyDocument[] | undefined = saved?.safetyPolicies;
    if (!savedList || !Array.isArray(savedList)) return INITIAL_SAFETY_POLICIES;
    return savedList.map(pol => ({
      ...pol,
      lastUpdatedBy: pol.lastUpdatedBy.includes('Rob Todd') ? 'H&S Manager' : pol.lastUpdatedBy,
      sections: pol.sections.map(sec => ({
        ...sec,
        body: sec.body.replace(/\s*\(Rob Todd\)/g, '').replace(/Rob Todd/g, 'the H&S Manager')
      }))
    }));
  });
  const [activeMemberId, setActiveMemberId] = useState<string | null>(saved?.activeMemberId || null);
  const [hsPortalRole, setHsPortalRole] = useState<HsPortalRole>('staff');

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          workOrders,
          assets,
          engineers,
          activeMemberId,
          ppmBlocks,
          envSensors,
          subMeters,
          utilityBills,
          consumptionSeries,
          projects,
          scheduleEvents,
          notifications,
          carbonSpecifics,
          complianceChecks,
          safetyPermits,
          safetyIncidents,
          riskAssessments,
          coshhAssessments,
          peepPlans,
          cdmFiles,
          safetyPolicies
        })
      );
    } catch {
      // ignore storage quota issues
    }
  }, [workOrders, assets, engineers, activeMemberId, ppmBlocks, envSensors, subMeters, utilityBills, consumptionSeries, projects, scheduleEvents, notifications, carbonSpecifics, complianceChecks, safetyPermits, safetyIncidents, riskAssessments, coshhAssessments, peepPlans, cdmFiles, safetyPolicies]);

  const signInTeamMember: CafmEmsContextType['signInTeamMember'] = (memberId, options) => {
    const target = engineers.find(e => e.id === memberId);
    if (!target) return null;

    const nextAvailability = options?.availability || 'On Site';
    const nextSiteId = options?.siteId && options.siteId !== 'all'
      ? options.siteId
      : target.siteId || 'meridian-tower';
    const checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const siteName = FACILITY_SITES.find(s => s.id === nextSiteId)?.name || 'Main Building';
    const dept = target.department || 'Maintenance';

    const updatedEngineer: EngineerContractor = {
      ...target,
      availability: nextAvailability,
      siteId: nextSiteId,
      checkedInAt: checkInTime,
      isLoggedInToday: nextAvailability === 'On Site'
    };

    setEngineers(prev => prev.map(e => (e.id === memberId ? updatedEngineer : e)));
    setActiveMemberId(memberId);

    const notif: TeamNotification = {
      id: `notif-checkin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientId: 'head-of-maintenance',
      recipientName: 'Team Operations',
      title: `${target.name} (${dept}) signed in`,
      message: `${target.name} is now ${nextAvailability} at ${siteName} (checked in at ${checkInTime}).`,
      sourceType: 'job',
      createdAt: 'Just now',
      read: false
    };
    setNotifications(prev => [notif, ...prev]);

    return updatedEngineer;
  };

  const updateMemberPresence: CafmEmsContextType['updateMemberPresence'] = (memberId, availability, siteId) => {
    const checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setEngineers(prev =>
      prev.map(e => {
        if (e.id !== memberId) return e;
        const resolvedSiteId = siteId && siteId !== 'all' ? siteId : e.siteId || 'meridian-tower';
        return {
          ...e,
          availability,
          siteId: resolvedSiteId,
          isLoggedInToday: availability === 'On Site',
          checkedInAt: availability === 'Away' ? e.checkedInAt : (e.checkedInAt || checkInTime)
        };
      })
    );
  };

  const signOutTeamMember: CafmEmsContextType['signOutTeamMember'] = (memberId) => {
    const idToClear = memberId || activeMemberId;
    if (idToClear) {
      setEngineers(prev =>
        prev.map(e => (e.id === idToClear ? { ...e, availability: 'Away', isLoggedInToday: false } : e))
      );
    }
    setActiveMemberId(null);
  };

  const addWorkOrder: CafmEmsContextType['addWorkOrder'] = (input) => {
    const engineer = engineers.find(e => e.id === input.assigneeId);
    const slaMap: Record<WorkOrderPriority, { target: string; remaining: string }> = {
      'Urgent': { target: '4 hrs', remaining: '3h 59m left' },
      'High': { target: '8 hrs', remaining: '7h 59m left' },
      'Medium': { target: '48 hrs', remaining: '47h 59m left' },
      'Low': { target: '5 days', remaining: '4d 23h left' }
    };

    const newOrder: WorkOrder = {
      id: `WO-${Math.floor(4830 + Math.random() * 5100)}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      title: input.title,
      description: input.description || 'Logged via EcoLogic Facilities Desk.',
      zone: input.zone || 'Main Building Zone',
      assetTag: input.assetTag || 'GENERAL-FACILITY',
      category: input.category,
      type: input.type,
      priority: input.priority,
      status: engineer ? 'Assigned' : 'Open',
      assigneeId: engineer ? engineer.id : '',
      assigneeName: engineer ? engineer.name : 'Unassigned',
      slaTarget: slaMap[input.priority].target,
      slaRemaining: slaMap[input.priority].remaining,
      reportedBy: input.reportedBy || 'Facilities Manager',
      createdAt: new Date().toISOString(),
      estimatedCost: input.estimatedCost || 350,
      photos: input.photos && input.photos.length > 0 ? input.photos : undefined
    };

    setWorkOrders(prev => [newOrder, ...prev]);

    if (engineer) {
      setEngineers(prev =>
        prev.map(e => (e.id === engineer.id ? { ...e, activeJobs: e.activeJobs + 1 } : e))
      );
    }

    return newOrder;
  };

  const reportJob: CafmEmsContextType['reportJob'] = (input) => {
    const slaMap: Record<WorkOrderPriority, { target: string; remaining: string }> = {
      'Urgent': { target: '4 hrs', remaining: '3h 59m left' },
      'High': { target: '8 hrs', remaining: '7h 59m left' },
      'Medium': { target: '48 hrs', remaining: '47h 59m left' },
      'Low': { target: '5 days', remaining: '4d 23h left' }
    };

    const reporterName = input.reportedBy.trim() || 'Building Staff';
    const newOrder: WorkOrder = {
      id: `WO-${Math.floor(4831 + Math.random() * 5100)}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      title: input.title,
      description: input.description || 'Reported via EcoLogic Dashboard.',
      zone: input.zone || 'Main Building Area',
      assetTag: input.assetTag || 'GENERAL-BUILDING',
      category: input.category,
      type: 'Repair',
      priority: input.priority,
      status: 'Open',
      assigneeId: '',
      assigneeName: 'With Head of Maintenance',
      slaTarget: slaMap[input.priority].target,
      slaRemaining: slaMap[input.priority].remaining,
      reportedBy: reporterName,
      reportedAt: 'Just now',
      sentToHeadOfMaintenance: true,
      lastUpdatedAt: 'Just now',
      createdAt: new Date().toISOString(),
      estimatedCost: 250,
      photos: input.photos && input.photos.length > 0 ? input.photos : undefined
    };

    setWorkOrders(prev => [newOrder, ...prev]);

    const notif: TeamNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientId: 'head-of-maintenance',
      recipientName: 'Head of Maintenance',
      title: `New Job Reported: ${newOrder.id}`,
      message: `${reporterName} reported "${newOrder.title}" at ${newOrder.zone} (${newOrder.priority}). Ready to assign to a team member.`,
      sourceType: 'job',
      createdAt: 'Just now',
      read: false
    };
    setNotifications(prev => [notif, ...prev]);

    return newOrder;
  };

  const updateWorkOrderStatus = (id: string, status: WorkOrderStatus) => {
    setWorkOrders(prev =>
      prev.map(wo =>
        wo.id === id
          ? {
              ...wo,
              status,
              lastUpdatedAt: 'Just now',
              slaRemaining: status === 'Completed' ? 'Done (Closed)' : wo.slaRemaining
            }
          : wo
      )
    );
  };

  const assignWorkOrder = (id: string, engineerId: string) => {
    const engineer = engineers.find(e => e.id === engineerId);
    const targetOrder = workOrders.find(wo => wo.id === id);

    setWorkOrders(prev =>
      prev.map(wo => {
        if (wo.id !== id) return wo;
        return {
          ...wo,
          assigneeId: engineer ? engineer.id : '',
          assigneeName: engineer ? engineer.name : (wo.sentToHeadOfMaintenance ? 'With Head of Maintenance' : 'Unassigned'),
          status: engineer && wo.status === 'Open' ? 'Assigned' : wo.status,
          assignedByHeadAt: engineer ? 'Just now' : wo.assignedByHeadAt,
          lastUpdatedAt: 'Just now'
        };
      })
    );

    if (engineer && targetOrder) {
      if (targetOrder.assigneeId !== engineer.id) {
        setEngineers(prev =>
          prev.map(e => {
            if (e.id === engineer.id) return { ...e, activeJobs: e.activeJobs + 1 };
            if (e.id === targetOrder.assigneeId) return { ...e, activeJobs: Math.max(0, e.activeJobs - 1) };
            return e;
          })
        );
      }

      pushNotification(
        engineer.id,
        `Job Assigned: ${targetOrder.id}`,
        `Head of Maintenance assigned "${targetOrder.title}" (${targetOrder.zone}) to you.`,
        'job'
      );
    }
  };

  const deleteWorkOrder = (id: string) => {
    setWorkOrders(prev => prev.filter(wo => wo.id !== id));
  };

  const updatePpmBlocks = (blocks: PpmScheduleBlock[]) => {
    setPpmBlocks(blocks);
  };

  const adjustSensorTarget = (id: string, delta: number) => {
    setEnvSensors(prev =>
      prev.map(s => {
        if (s.id !== id) return s;
        const nextTarget = Number((s.targetTempC + delta).toFixed(1));
        const diff = Math.abs(s.tempC - nextTarget);
        let nextStatus = s.status;
        if (s.co2Ppm > 1000) nextStatus = 'Stuffy Air';
        else if (diff > 2.2) nextStatus = 'Warm';
        else nextStatus = 'Comfortable';
        return { ...s, targetTempC: nextTarget, status: nextStatus, lastUpdated: 'Just now' };
      })
    );
  };

  const addSubMeterReading = (meterId: string, newUsage: number, liveRate: number) => {
    setSubMeters(prev =>
      prev.map(m => {
        if (m.id !== meterId) return m;
        const ratio = m.baselineUsage > 0 ? newUsage / m.baselineUsage : 1;
        return {
          ...m,
          periodUsage: newUsage,
          liveRate,
          loadPct: Math.min(99, Math.round(ratio * 72)),
          status: ratio > 1.06 ? 'High Usage' : 'Normal',
          lastReadAt: 'Just logged'
        };
      })
    );
  };

  const addSubMeter = (meter: Omit<SubMeter, 'id' | 'lastReadAt'>) => {
    const newMeter: SubMeter = {
      ...meter,
      id: `sm-${Date.now()}`,
      lastReadAt: 'Added just now'
    };
    setSubMeters(prev => [newMeter, ...prev]);
  };

  const addUtilityBill: CafmEmsContextType['addUtilityBill'] = (input) => {
    const linkedMeter = subMeters.find(m => m.meterCode === input.meterCode);
    const meteredUsage = linkedMeter ? linkedMeter.periodUsage : Math.round(input.billedUsage * 0.97);
    const variancePct =
      meteredUsage > 0
        ? Number((((input.billedUsage - meteredUsage) / meteredUsage) * 100).toFixed(1))
        : 0;
    const isFlagged = Math.abs(variancePct) > 5;
    const unitRateGbp = input.billedUsage > 0 ? Number((input.totalAmountGbp / input.billedUsage).toFixed(2)) : 0;

    const newBill: UtilityBill = {
      id: `bill-${Date.now()}`,
      billNumber: `INV-${input.vendor.slice(0, 3).toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      vendor: input.vendor,
      accountNumber: input.accountNumber || 'ACC-88410',
      meterCode: input.meterCode,
      utility: input.utility,
      unit: linkedMeter?.unit || (input.utility === 'Electricity' ? 'kWh' : input.utility === 'Chilled Water' ? 'kWht' : 'm³'),
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
      billedUsage: input.billedUsage,
      meteredUsage,
      variancePct,
      totalAmountGbp: input.totalAmountGbp,
      unitRateGbp,
      auditStatus: isFlagged ? 'Needs Review' : 'Matched',
      paymentStatus: isFlagged ? 'On Hold' : 'Ready to Pay'
    };

    setUtilityBills(prev => [newBill, ...prev]);
    return newBill;
  };

  const updateBillStatus = (
    id: string,
    auditStatus: UtilityBill['auditStatus'],
    paymentStatus: UtilityBill['paymentStatus']
  ) => {
    setUtilityBills(prev =>
      prev.map(b => (b.id === id ? { ...b, auditStatus, paymentStatus } : b))
    );
  };

  const pushNotification = (recipientId: string, title: string, message: string, sourceType: TeamNotification['sourceType']) => {
    const member = engineers.find(e => e.id === recipientId);
    const notif: TeamNotification = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientId,
      recipientName: recipientId === 'head-of-maintenance' ? 'Head of Maintenance' : (member ? member.name : 'Team Member'),
      title,
      message,
      sourceType,
      createdAt: 'Just now',
      read: false
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const buildAuditEntry = (
    actor: string,
    action: string,
    details: string,
    category: ProjectAuditEntry['category']
  ): ProjectAuditEntry => {
    const now = new Date();
    const datePart = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timePart = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    return {
      id: `aud-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: now.toISOString(),
      formattedTimestamp: `${datePart}, ${timePart}`,
      actor: actor || 'Facilities Lead',
      action,
      details,
      category
    };
  };

  const addProject: CafmEmsContextType['addProject'] = (input) => {
    const createdAudit = buildAuditEntry(
      'Facilities Lead',
      'Project Created',
      `Created ${input.category} project "${input.name}" with ${input.memberIds.length} team member(s).`,
      'project'
    );
    const newProj: FacilityProject = {
      id: `proj-${Date.now()}`,
      name: input.name,
      category: input.category,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      description: input.description || 'Team project workspace.',
      dueDate: input.dueDate || '2026-12-15',
      status: 'Active',
      memberIds: input.memberIds,
      tasks: [],
      trackerWeeks: DEFAULT_TRACKER_WEEKS,
      trackerSections: [],
      auditTrail: [createdAudit]
    };
    setProjects(prev => [newProj, ...prev]);
    input.memberIds.forEach(mId => {
      pushNotification(mId, `Added to Project: ${input.name}`, `You have been added to ${input.category} project "${input.name}".`, 'project');
    });
    return newProj;
  };

  const addProjectTask: CafmEmsContextType['addProjectTask'] = (projectId, input) => {
    const member = engineers.find(e => e.id === input.assigneeId);
    const proj = projects.find(p => p.id === projectId);
    const assigneeName = member ? member.name : 'Unassigned';
    const newTask = {
      id: `pt-${Date.now()}`,
      title: input.title,
      assigneeId: input.assigneeId,
      assigneeName,
      teamRole: input.teamRole || 'Maintenance',
      dueDate: input.dueDate || '2026-12-05',
      priority: input.priority,
      status: 'To Do' as ProjectTaskStatus
    };
    const auditEntry = buildAuditEntry(
      'Facilities Lead',
      'Task Added',
      `Added task "${input.title}" (${input.teamRole}) assigned to ${assigneeName}.`,
      'task'
    );
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const memberIds = input.assigneeId && !p.memberIds.includes(input.assigneeId)
          ? [...p.memberIds, input.assigneeId]
          : p.memberIds;
        return {
          ...p,
          memberIds,
          tasks: [newTask, ...p.tasks],
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
    if (input.assigneeId) {
      pushNotification(
        input.assigneeId,
        `New Task: ${proj ? proj.name : 'Project'}`,
        `${input.teamRole} task assigned: ${input.title} (Due ${newTask.dueDate}).`,
        'project'
      );
    }
  };

  const updateProjectTaskStatus: CafmEmsContextType['updateProjectTaskStatus'] = (projectId, taskId, status) => {
    const proj = projects.find(p => p.id === projectId);
    const task = proj?.tasks.find(t => t.id === taskId);
    const auditEntry = buildAuditEntry(
      task?.assigneeName || 'Facilities Lead',
      'Task Status Updated',
      `"${task ? task.title : 'Task'}" changed from ${task?.status || 'Previous'} to ${status}.`,
      'task'
    );
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map(t => (t.id === taskId ? { ...t, status } : t)),
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const toggleProjectMember: CafmEmsContextType['toggleProjectMember'] = (projectId, memberId) => {
    const proj = projects.find(p => p.id === projectId);
    const member = engineers.find(e => e.id === memberId);
    const isAdding = proj ? !proj.memberIds.includes(memberId) : false;
    const auditEntry = buildAuditEntry(
      'Facilities Lead',
      isAdding ? 'Member Added' : 'Member Removed',
      `${member ? member.name : 'Team Member'} was ${isAdding ? 'added to' : 'removed from'} the project.`,
      'member'
    );
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const exists = p.memberIds.includes(memberId);
        return {
          ...p,
          memberIds: exists ? p.memberIds.filter(id => id !== memberId) : [...p.memberIds, memberId],
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
    if (isAdding && proj) {
      pushNotification(memberId, `Joined Project: ${proj.name}`, `You are now a member of "${proj.name}".`, 'project');
    }
  };

  const updateProjectInfo: CafmEmsContextType['updateProjectInfo'] = (projectId, updates, actor) => {
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Project Details Edited',
      `Updated project details (${Object.keys(updates).join(', ')}).`,
      'project'
    );
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? { ...p, ...updates, auditTrail: [auditEntry, ...(p.auditTrail || [])] }
          : p
      )
    );
  };

  const addProjectQuoteOrPo: CafmEmsContextType['addProjectQuoteOrPo'] = (projectId, input) => {
    const stamp = buildAuditEntry('', '', '', 'project').formattedTimestamp;
    const newDoc: ProjectQuotePoDocument = {
      id: `qp-${Date.now()}`,
      docType: input.docType,
      reference: input.reference.trim() || (input.docType === 'Quote' ? 'QT-NEW' : 'PO-NEW'),
      supplier: input.supplier.trim() || 'Contractor / Supplier',
      amountGbp: input.amountGbp,
      fileName: input.fileName,
      fileDataUrl: input.fileDataUrl,
      uploadedBy: input.uploadedBy || 'Facilities Lead',
      uploadedAt: stamp,
      status: input.status || (input.docType === 'PO' ? 'PO Issued' : 'Pending Review')
    };

    const auditEntry = buildAuditEntry(
      newDoc.uploadedBy,
      `${input.docType} Uploaded`,
      `Uploaded ${input.docType} ${newDoc.reference} (${newDoc.supplier}${newDoc.amountGbp ? ` · £${newDoc.amountGbp.toLocaleString()}` : ''})${newDoc.fileName ? ` · File: ${newDoc.fileName}` : ''}.`,
      'project'
    );

    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              quotesAndPos: [newDoc, ...(p.quotesAndPos || [])],
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const updateProjectQuoteOrPoStatus: CafmEmsContextType['updateProjectQuoteOrPoStatus'] = (
    projectId,
    docId,
    status
  ) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const target = (p.quotesAndPos || []).find(d => d.id === docId);
        const auditEntry = buildAuditEntry(
          'Facilities Lead',
          'Quote/PO Status Updated',
          `${target ? `${target.docType} ${target.reference}` : 'Document'} marked ${status}.`,
          'project'
        );
        return {
          ...p,
          quotesAndPos: (p.quotesAndPos || []).map(d => (d.id === docId ? { ...d, status } : d)),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const deleteProjectQuoteOrPo: CafmEmsContextType['deleteProjectQuoteOrPo'] = (projectId, docId) => {
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const target = (p.quotesAndPos || []).find(d => d.id === docId);
        const auditEntry = buildAuditEntry(
          'Facilities Lead',
          'Quote/PO Removed',
          `Removed ${target ? `${target.docType} ${target.reference}` : 'document'} from project.`,
          'project'
        );
        return {
          ...p,
          quotesAndPos: (p.quotesAndPos || []).filter(d => d.id !== docId),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const assignQuoteAction: CafmEmsContextType['assignQuoteAction'] = (projectId, input) => {
    const proj = projects.find(p => p.id === projectId);
    const member = engineers.find(e => e.id === input.assigneeId);
    const assigneeName =
      input.assigneeId === 'head-of-maintenance'
        ? 'Head of Maintenance'
        : member?.name || 'Team Member';

    const titleText = `Obtain quote for "${proj?.name || 'Project'}"${
      input.supplierHint?.trim() ? ` (${input.supplierHint.trim()})` : ''
    }${input.note?.trim() ? ` — ${input.note.trim()}` : ''}`;

    const quoteTask = {
      id: `pt-q-${Date.now()}`,
      title: titleText,
      assigneeId: input.assigneeId,
      assigneeName,
      teamRole: 'Obtain Quote',
      dueDate: input.dueDate || '2026-12-06',
      priority: 'High' as const,
      status: 'To Do' as ProjectTaskStatus,
      actionType: 'Obtain Quote' as const
    };

    const auditEntry = buildAuditEntry(
      input.actor || 'Facilities Lead',
      'Quote Action Assigned',
      `Assigned action to ${assigneeName} to obtain a quote${
        input.supplierHint?.trim() ? ` from ${input.supplierHint.trim()}` : ''
      } (due ${quoteTask.dueDate}).`,
      'task'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const memberIds =
          input.assigneeId &&
          input.assigneeId !== 'head-of-maintenance' &&
          !p.memberIds.includes(input.assigneeId)
            ? [...p.memberIds, input.assigneeId]
            : p.memberIds;
        return {
          ...p,
          memberIds,
          tasks: [quoteTask, ...p.tasks],
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );

    pushNotification(
      input.assigneeId,
      `Action Assigned: Obtain Quote`,
      `Please obtain a quote for "${proj?.name || 'Project'}"${
        input.supplierHint?.trim() ? ` (${input.supplierHint.trim()})` : ''
      } by ${quoteTask.dueDate}.`,
      'project'
    );
  };

  const updateProjectTrackerWeekHeader: CafmEmsContextType['updateProjectTrackerWeekHeader'] = (
    projectId,
    weekIndex,
    weekLabel,
    wcDate,
    actor
  ) => {
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Week Header Updated',
      `Edited Week ${weekIndex} header to "${weekLabel} (${wcDate})".`,
      'tracker'
    );
    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentWeeks = p.trackerWeeks && p.trackerWeeks.length > 0 ? p.trackerWeeks : DEFAULT_TRACKER_WEEKS;
        return {
          ...p,
          trackerWeeks: currentWeeks.map(w =>
            w.weekIndex === weekIndex ? { ...w, weekLabel, wcDate } : w
          ),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const addProjectTrackerSection: CafmEmsContextType['addProjectTrackerSection'] = (projectId, input) => {
    const proj = projects.find(p => p.id === projectId);
    const weeks = proj?.trackerWeeks && proj.trackerWeeks.length > 0 ? proj.trackerWeeks : DEFAULT_TRACKER_WEEKS;
    const weekCells = weeks.map(w => {
      const inRange = w.weekIndex >= input.startWeek && w.weekIndex <= input.endWeek;
      if (input.status === 'Completed') {
        return {
          weekIndex: w.weekIndex,
          label: w.weekIndex === input.startWeek ? 'Start' : w.weekIndex === input.endWeek ? 'Done' : '',
          state: 'completed' as TrackerWeekState
        };
      }
      if (inRange) {
        return {
          weekIndex: w.weekIndex,
          label: w.weekIndex === input.startWeek ? 'Start' : w.weekIndex === input.endWeek ? 'Sign-off' : 'Ongoing',
          state: (input.status === 'In Progress' ? 'active' : 'empty') as TrackerWeekState
        };
      }
      return { weekIndex: w.weekIndex, label: '', state: 'empty' as TrackerWeekState };
    });

    const notesList = input.notes
      .split('\n')
      .map(n => n.trim())
      .filter(Boolean);

    const newRow: ProjectTrackerRow = {
      id: `tr-${Date.now()}`,
      leadInitials: (input.leadInitials || 'FL').toUpperCase().slice(0, 4),
      title: input.title.trim(),
      duration: input.duration.trim() || '1 week',
      contractor: input.contractor.trim() || 'Internal Facilities Team',
      status: input.status,
      notes: notesList.length > 0 ? notesList : ['Works scheduled in project tracker'],
      weekCells,
      completedAt: input.status === 'Completed' ? buildAuditEntry('', '', '', 'tracker').formattedTimestamp : undefined
    };

    const cleanHeaderName = input.sectionGroup.trim() || 'Project Workstream';
    const existingSection =
      (input.targetSectionId
        ? proj?.trackerSections?.find(s => s.id === input.targetSectionId)
        : undefined) ||
      proj?.trackerSections?.find(
        s => s.sectionGroup.trim().toLowerCase() === cleanHeaderName.toLowerCase()
      );

    if (existingSection) {
      const existingAudit = buildAuditEntry(
        input.actor || 'Facilities Lead',
        'Tracker Row Added',
        `Added row "${newRow.title}" within "${existingSection.sectionGroup}".`,
        'tracker'
      );
      setProjects(prev =>
        prev.map(p =>
          p.id === projectId
            ? {
                ...p,
                trackerWeeks: p.trackerWeeks && p.trackerWeeks.length > 0 ? p.trackerWeeks : DEFAULT_TRACKER_WEEKS,
                trackerSections: (p.trackerSections || []).map(s =>
                  s.id === existingSection.id ? { ...s, rows: [...(s.rows || []), newRow] } : s
                ),
                auditTrail: [existingAudit, ...(p.auditTrail || [])]
              }
            : p
        )
      );
      return;
    }

    const newSection: ProjectTrackerSection = {
      id: `ts-${Date.now()}`,
      sectionGroup: cleanHeaderName,
      rows: [newRow]
    };

    const auditEntry = buildAuditEntry(
      input.actor || 'Facilities Lead',
      'Project Header & Row Created',
      `Created header "${newSection.sectionGroup}" with row "${newRow.title}" — Contractor: ${newRow.contractor}, Status: ${newRow.status}.`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              trackerWeeks: p.trackerWeeks && p.trackerWeeks.length > 0 ? p.trackerWeeks : DEFAULT_TRACKER_WEEKS,
              trackerSections: [...(p.trackerSections || []), newSection],
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const addProjectTrackerRow: CafmEmsContextType['addProjectTrackerRow'] = (
    projectId,
    sectionId,
    input,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const weeks = proj?.trackerWeeks && proj.trackerWeeks.length > 0 ? proj.trackerWeeks : DEFAULT_TRACKER_WEEKS;
    const status = input?.status || 'In Progress';
    const startWeek = input?.startWeek ?? 2;
    const endWeek = input?.endWeek ?? 3;

    const newRow: ProjectTrackerRow = {
      id: `tr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      leadInitials: (input?.leadInitials || sec?.rows?.[0]?.leadInitials || 'FL').toUpperCase().slice(0, 4),
      title: input?.title?.trim() || 'New workstream item (click to edit)',
      duration: input?.duration?.trim() || '1 week',
      contractor: input?.contractor?.trim() || 'Assign contractor',
      status,
      notes: input?.notes
        ? input.notes.split('\n').map(n => n.trim()).filter(Boolean)
        : ['Works in Progress'],
      weekCells: weeks.map(w => {
        const inRange = w.weekIndex >= startWeek && w.weekIndex <= endWeek;
        if (status === 'Completed') {
          return {
            weekIndex: w.weekIndex,
            label: w.weekIndex === startWeek ? 'Start' : w.weekIndex === endWeek ? 'Done' : '',
            state: 'completed' as TrackerWeekState
          };
        }
        if (inRange) {
          return {
            weekIndex: w.weekIndex,
            label: w.weekIndex === startWeek ? 'Start' : w.weekIndex === endWeek ? 'Sign-off' : 'Ongoing',
            state: (status === 'In Progress' ? 'active' : 'empty') as TrackerWeekState
          };
        }
        return { weekIndex: w.weekIndex, label: '', state: 'empty' as TrackerWeekState };
      }),
      completedAt: status === 'Completed' ? buildAuditEntry('', '', '', 'tracker').formattedTimestamp : undefined
    };

    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Tracker Row Added',
      `Added new row "${newRow.title}" within "${sec ? sec.sectionGroup : 'Project Header'}".`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              trackerSections: (p.trackerSections || []).map(s =>
                s.id === sectionId ? { ...s, rows: [...(s.rows || []), newRow] } : s
              ),
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const deleteProjectTrackerRow: CafmEmsContextType['deleteProjectTrackerRow'] = (
    projectId,
    sectionId,
    rowId,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const row = sec?.rows.find(r => r.id === rowId);
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Tracker Row Removed',
      `Removed row "${row ? row.title : 'Row'}" from "${sec ? sec.sectionGroup : 'Project Header'}".`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          trackerSections: (p.trackerSections || []).map(s =>
            s.id === sectionId ? { ...s, rows: (s.rows || []).filter(r => r.id !== rowId) } : s
          ),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const deleteProjectTrackerSection: CafmEmsContextType['deleteProjectTrackerSection'] = (
    projectId,
    sectionId,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Project Header Removed',
      `Removed project header "${sec ? sec.sectionGroup : 'Header'}".`,
      'tracker'
    );
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              trackerSections: (p.trackerSections || []).filter(s => s.id !== sectionId),
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const moveProjectTrackerSection: CafmEmsContextType['moveProjectTrackerSection'] = (
    projectId,
    fromIndex,
    toIndex,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sections = proj?.trackerSections || [];
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= sections.length ||
      toIndex >= sections.length
    ) {
      return;
    }
    const movedSection = sections[fromIndex];
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Project Header Reordered',
      `Moved project header "${movedSection.sectionGroup}" from position ${fromIndex + 1} to ${toIndex + 1}.`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const list = [...(p.trackerSections || [])];
        if (fromIndex < 0 || fromIndex >= list.length || toIndex < 0 || toIndex >= list.length) return p;
        const [item] = list.splice(fromIndex, 1);
        list.splice(toIndex, 0, item);
        return {
          ...p,
          trackerSections: list,
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const moveProjectTrackerRow: CafmEmsContextType['moveProjectTrackerRow'] = (
    projectId,
    sourceSectionId,
    rowId,
    targetSectionId,
    targetIndex,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const srcSec = proj?.trackerSections?.find(s => s.id === sourceSectionId);
    const tgtSec = proj?.trackerSections?.find(s => s.id === targetSectionId);
    const movedRow = srcSec?.rows.find(r => r.id === rowId);
    if (!srcSec || !tgtSec || !movedRow) return;

    const srcIdx = srcSec.rows.findIndex(r => r.id === rowId);
    if (sourceSectionId === targetSectionId && targetIndex !== undefined && srcIdx === targetIndex) {
      return;
    }

    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Tracker Row Reordered',
      sourceSectionId === targetSectionId
        ? `Reordered "${movedRow.title}" within "${srcSec.sectionGroup}".`
        : `Moved "${movedRow.title}" from "${srcSec.sectionGroup}" into "${tgtSec.sectionGroup}".`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        const currentSections = p.trackerSections || [];
        const foundSrc = currentSections.find(s => s.id === sourceSectionId);
        const rowToMove = foundSrc?.rows.find(r => r.id === rowId);
        if (!rowToMove) return p;

        const nextSections = currentSections.map(s => {
          if (sourceSectionId === targetSectionId && s.id === sourceSectionId) {
            const rows = s.rows.filter(r => r.id !== rowId);
            const insertAt =
              targetIndex !== undefined
                ? Math.max(0, Math.min(targetIndex, rows.length))
                : rows.length;
            rows.splice(insertAt, 0, rowToMove);
            return { ...s, rows };
          }
          if (s.id === sourceSectionId) {
            return { ...s, rows: s.rows.filter(r => r.id !== rowId) };
          }
          if (s.id === targetSectionId) {
            const rows = [...s.rows];
            const insertAt =
              targetIndex !== undefined
                ? Math.max(0, Math.min(targetIndex, rows.length))
                : rows.length;
            rows.splice(insertAt, 0, rowToMove);
            return { ...s, rows };
          }
          return s;
        });

        return {
          ...p,
          trackerSections: nextSections,
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const updateProjectTrackerGroupName: CafmEmsContextType['updateProjectTrackerGroupName'] = (
    projectId,
    sectionId,
    sectionGroup,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const clean = sectionGroup.trim() || 'Project Header';
    if (sec && sec.sectionGroup === clean) return;
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Project Header Renamed',
      `Renamed header "${sec ? sec.sectionGroup : 'Section'}" to "${clean}".`,
      'tracker'
    );
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId
          ? {
              ...p,
              trackerSections: (p.trackerSections || []).map(s =>
                s.id === sectionId ? { ...s, sectionGroup: clean } : s
              ),
              auditTrail: [auditEntry, ...(p.auditTrail || [])]
            }
          : p
      )
    );
  };

  const updateProjectTrackerRowStatus: CafmEmsContextType['updateProjectTrackerRowStatus'] = (
    projectId,
    sectionId,
    rowId,
    status,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const row = sec?.rows.find(r => r.id === rowId);
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      status === 'Completed' ? 'Tracker Row Completed' : 'Tracker Row Status Changed',
      `"${sec ? sec.sectionGroup : 'Section'} · ${row ? row.title : 'Row'}" marked ${status}${status === 'Completed' ? ' (turned green)' : ''}.`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          trackerSections: (p.trackerSections || []).map(s => {
            if (s.id !== sectionId) return s;
            return {
              ...s,
              rows: s.rows.map(r => {
                if (r.id !== rowId) return r;
                return {
                  ...r,
                  status,
                  completedAt: status === 'Completed' ? auditEntry.formattedTimestamp : undefined,
                  weekCells: r.weekCells.map(cell => ({
                    ...cell,
                    state:
                      status === 'Completed'
                        ? 'completed'
                        : cell.state === 'completed'
                        ? (cell.label ? 'active' : 'empty')
                        : cell.state
                  }))
                };
              })
            };
          }),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const updateProjectTrackerWeekCell: CafmEmsContextType['updateProjectTrackerWeekCell'] = (
    projectId,
    sectionId,
    rowId,
    weekIndex,
    label,
    state,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const row = sec?.rows.find(r => r.id === rowId);
    const stateLabel =
      state === 'active'
        ? 'In Progress (Amber)'
        : state === 'completed'
        ? 'Complete (Green)'
        : state === 'blocked'
        ? 'Not Scheduled (Grey)'
        : 'Clear';
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Date Cell Updated',
      `Updated Week ${weekIndex} on "${row ? row.title : 'Row'}" to "${label || 'Blank'}" · ${stateLabel}.`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          trackerSections: (p.trackerSections || []).map(s => {
            if (s.id !== sectionId) return s;
            return {
              ...s,
              rows: s.rows.map(r => {
                if (r.id !== rowId) return r;
                return {
                  ...r,
                  weekCells: r.weekCells.map(c => (c.weekIndex === weekIndex ? { ...c, label, state } : c))
                };
              })
            };
          }),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const updateProjectTrackerRowDetails: CafmEmsContextType['updateProjectTrackerRowDetails'] = (
    projectId,
    sectionId,
    rowId,
    updates,
    actor
  ) => {
    const proj = projects.find(p => p.id === projectId);
    const sec = proj?.trackerSections?.find(s => s.id === sectionId);
    const row = sec?.rows.find(r => r.id === rowId);
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Tracker Row Edited',
      `Edited text on "${sec ? sec.sectionGroup : 'Header'} · ${row ? row.title : 'Row'}".`,
      'tracker'
    );

    setProjects(prev =>
      prev.map(p => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          trackerSections: (p.trackerSections || []).map(s => {
            if (s.id !== sectionId) return s;
            return {
              ...s,
              rows: s.rows.map(r => (r.id === rowId ? { ...r, ...updates } : r))
            };
          }),
          auditTrail: [auditEntry, ...(p.auditTrail || [])]
        };
      })
    );
  };

  const addProjectAuditNote: CafmEmsContextType['addProjectAuditNote'] = (projectId, note, actor) => {
    if (!note.trim()) return;
    const auditEntry = buildAuditEntry(
      actor || 'Facilities Lead',
      'Audit Note Logged',
      note.trim(),
      'note'
    );
    setProjects(prev =>
      prev.map(p =>
        p.id === projectId ? { ...p, auditTrail: [auditEntry, ...(p.auditTrail || [])] } : p
      )
    );
  };

  const addScheduleEvent: CafmEmsContextType['addScheduleEvent'] = (input) => {
    const assignments = input.assignments.map((a, idx) => {
      const m = engineers.find(e => e.id === a.memberId);
      return {
        id: `ea-${Date.now()}-${idx}`,
        memberId: a.memberId,
        memberName: m ? m.name : 'Team Member',
        department: a.department,
        taskNote: a.taskNote || 'Support event setup',
        status: 'To Do' as ProjectTaskStatus,
        notifiedAt: 'Just now'
      };
    });
    const newEvt: ScheduleEvent = {
      id: `evt-${Date.now()}`,
      title: input.title,
      category: input.category,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      location: input.location || 'Main Hall',
      date: input.date,
      startTime: input.startTime,
      endTime: input.endTime,
      notes: input.notes,
      assignments
    };
    setScheduleEvents(prev => [newEvt, ...prev].sort((a, b) => a.date.localeCompare(b.date)));
    assignments.forEach(a => {
      pushNotification(
        a.memberId,
        `Event Assigned: ${input.title} (${input.date})`,
        `${a.department}: ${a.taskNote} at ${newEvt.location} (${input.startTime}).`,
        'event'
      );
    });
    return newEvt;
  };

  const assignMemberToEvent: CafmEmsContextType['assignMemberToEvent'] = (eventId, input) => {
    const member = engineers.find(e => e.id === input.memberId);
    const evt = scheduleEvents.find(ev => ev.id === eventId);
    const newAssignment = {
      id: `ea-${Date.now()}`,
      memberId: input.memberId,
      memberName: member ? member.name : 'Team Member',
      department: input.department,
      taskNote: input.taskNote,
      status: 'To Do' as ProjectTaskStatus,
      notifiedAt: 'Just now'
    };
    setScheduleEvents(prev =>
      prev.map(ev => (ev.id === eventId ? { ...ev, assignments: [...ev.assignments, newAssignment] } : ev))
    );
    if (evt) {
      pushNotification(
        input.memberId,
        `Event Assigned: ${evt.title} (${evt.date})`,
        `${input.department}: ${input.taskNote} at ${evt.location}.`,
        'event'
      );
    }
  };

  const updateEventAssignmentStatus: CafmEmsContextType['updateEventAssignmentStatus'] = (eventId, assignmentId, status) => {
    setScheduleEvents(prev =>
      prev.map(ev =>
        ev.id === eventId
          ? { ...ev, assignments: ev.assignments.map(a => (a.id === assignmentId ? { ...a, status } : a)) }
          : ev
      )
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const addCarbonSpecific: CafmEmsContextType['addCarbonSpecific'] = (input) => {
    const entry: CarbonSpecificEntry = {
      id: `cs-${Date.now()}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      scope: input.scope,
      name: input.name,
      category: input.category,
      quantity: input.quantity,
      unit: input.unit,
      factorKgPerUnit: input.factorKgPerUnit,
      notes: input.notes,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setCarbonSpecifics(prev => [entry, ...prev]);
    return entry;
  };

  const deleteCarbonSpecific = (id: string) => {
    setCarbonSpecifics(prev => prev.filter(c => c.id !== id));
  };

  const addComplianceCheck: CafmEmsContextType['addComplianceCheck'] = (input) => {
    const today = new Date().toISOString().slice(0, 10);
    const check: ComplianceCheck = {
      id: `hs-chk-${Date.now()}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      title: input.title,
      category: input.category,
      frequency: input.frequency,
      lastCheckedDate: today,
      nextDueDate: input.nextDueDate,
      responsibleName: input.responsibleName || 'Facilities Lead',
      certificateRef: input.certificateRef || `CERT-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Compliant',
      notes: input.notes
    };
    setComplianceChecks(prev => [check, ...prev]);
    return check;
  };

  const markComplianceChecked = (id: string) => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const nextYear = new Date(today);
    nextYear.setFullYear(today.getFullYear() + 1);
    const nextStr = nextYear.toISOString().slice(0, 10);

    setComplianceChecks(prev =>
      prev.map(c =>
        c.id === id
          ? {
              ...c,
              lastCheckedDate: todayStr,
              nextDueDate: nextStr,
              status: 'Compliant',
              notes: `Inspected and renewed on ${todayStr}.`
            }
          : c
      )
    );
  };

  const addSafetyPermit: CafmEmsContextType['addSafetyPermit'] = (input) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const permit: SafetyPermit = {
      id: `prm-${Date.now()}`,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      title: input.title,
      permitType: input.permitType,
      zone: input.zone || 'Main Building',
      contractorOrLead: input.contractorOrLead || 'Site Lead',
      hazardLevel: input.hazardLevel,
      controlsSummary: input.controlsSummary || 'Safety briefing completed and isolation checked.',
      methodStatement: input.methodStatement,
      brandedRedRams: input.brandedRedRams ?? true,
      validFrom: todayStr,
      validUntil: input.validUntil || todayStr,
      status: 'Active'
    };
    setSafetyPermits(prev => [permit, ...prev]);

    const managerNotif: TeamNotification = {
      id: `notif-hs-rams-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipientId: 'hs-manager',
      recipientName: 'H&S Manager',
      title: `New Red-Branded RAMS / Permit Issued`,
      message: `${permit.contractorOrLead} logged "${permit.title}" (${permit.permitType}) at ${permit.zone}.`,
      sourceType: 'job',
      createdAt: 'Just now',
      read: false
    };
    setNotifications(prev => [managerNotif, ...prev]);
    return permit;
  };

  const updateSafetyPermitStatus = (id: string, status: SafetyPermit['status']) => {
    setSafetyPermits(prev => prev.map(p => (p.id === id ? { ...p, status } : p)));
  };

  const addSafetyIncident: CafmEmsContextType['addSafetyIncident'] = (input) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const retainedUntil = addThreeYears(todayStr);
    const year = todayStr.slice(0, 4);
    const nextSeq = safetyIncidents.length + 1;
    const incidentNumber = `INC-${year}-${String(nextSeq).padStart(4, '0')}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const incident: SafetyIncident = {
      id: `inc-${Date.now()}`,
      incidentNumber,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      title: input.title,
      recordCategory: input.recordCategory || (input.incidentType === 'Near Miss' ? 'Near Miss' : input.incidentType === 'Accident' || input.incidentType === 'Minor Injury' ? 'Accident' : 'Incident'),
      incidentType: input.incidentType,
      accidentType: input.accidentType || 'Other',
      zone: input.zone || 'Main Building',
      severity: input.severity,
      reportedBy: input.reportedBy || 'Building Staff',
      reportedDate: todayStr,
      retainedUntil,
      personInvolved: input.personInvolved,
      firstAidGiven: input.firstAidGiven,
      riddorReportable: input.riddorReportable,
      immediateAction: input.immediateAction || 'Area made safe and logged for review.',
      status: 'Open',
      isDraft: Boolean(input.isDraft),
      notifiedManagerAt: input.isDraft ? undefined : `${todayStr} ${nowTime}`
    };
    setSafetyIncidents(prev => [incident, ...prev]);

    if (!input.isDraft) {
      const managerNotif: TeamNotification = {
        id: `notif-hs-inc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        recipientId: 'hs-manager',
        recipientName: 'H&S Manager',
        title: `${incident.incidentNumber}: ${incident.recordCategory} Logged`,
        message: `${incident.reportedBy} logged "${incident.title}" at ${incident.zone}. Retained 3 years until ${retainedUntil}.`,
        sourceType: 'job',
        createdAt: 'Just now',
        read: false
      };
      setNotifications(prev => [managerNotif, ...prev]);
    }
    return incident;
  };

  const submitDraftIncident = (id: string) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const target = safetyIncidents.find(i => i.id === id);
    setSafetyIncidents(prev =>
      prev.map(i => (i.id === id ? { ...i, isDraft: false, notifiedManagerAt: `${todayStr} ${nowTime}` } : i))
    );
    if (target) {
      const managerNotif: TeamNotification = {
        id: `notif-hs-draft-${Date.now()}`,
        recipientId: 'hs-manager',
        recipientName: 'H&S Manager',
        title: `${target.incidentNumber || 'Incident'}: Draft Submitted`,
        message: `${target.reportedBy} submitted "${target.title}" at ${target.zone}. Retained 3 years until ${target.retainedUntil || addThreeYears(todayStr)}.`,
        sourceType: 'job',
        createdAt: 'Just now',
        read: false
      };
      setNotifications(prev => [managerNotif, ...prev]);
    }
  };

  const updateSafetyIncidentStatus = (id: string, status: SafetyIncident['status']) => {
    setSafetyIncidents(prev => prev.map(i => (i.id === id ? { ...i, status } : i)));
  };

  const addRiskAssessment: CafmEmsContextType['addRiskAssessment'] = (input) => {
    const prefix = input.assessmentKind === 'Workstation (DSE)' ? 'DSE' : input.assessmentKind === 'Template' ? 'RA-TPL' : input.assessmentKind === 'RAMS' ? 'RAMS' : 'RA';
    const refNum = `${prefix}-2026-${String(riskAssessments.length + 15).padStart(3, '0')}`;
    const isTemplate = input.assessmentKind === 'Template';
    const record: RiskAssessmentRecord = {
      id: `ra-${Date.now()}`,
      reference: refNum,
      title: input.title,
      assessmentKind: input.assessmentKind,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      zone: input.zone || 'Main Building',
      assessorName: input.assessorName || 'Staff Member',
      peopleAtRisk: input.peopleAtRisk || 'Staff, Contractors & Visitors',
      hazardsSummary: input.hazardsSummary,
      controlsSummary: input.controlsSummary,
      initialRisk: input.initialRisk,
      residualRisk: input.residualRisk,
      assessmentDate: input.assessmentDate || new Date().toISOString().slice(0, 10),
      reviewDate: input.reviewDate || '2027-12-09',
      retainedForever: true,
      status: isTemplate ? 'Template' : 'Awaiting H&S Manager Sign-Off',
      workstationDetails: input.workstationDetails
    };
    setRiskAssessments(prev => [record, ...prev]);

    if (!isTemplate) {
      const managerNotif: TeamNotification = {
        id: `notif-hs-ra-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        recipientId: 'hs-manager',
        recipientName: 'H&S Manager',
        title: `Final Sign-Off Needed: ${record.reference}`,
        message: `${record.assessorName} submitted ${record.assessmentKind} "${record.title}" (${record.zone}) for final sign-off.`,
        sourceType: 'job',
        createdAt: 'Just now',
        read: false
      };
      setNotifications(prev => [managerNotif, ...prev]);
    }
    return record;
  };

  const updateRiskAssessmentDates: CafmEmsContextType['updateRiskAssessmentDates'] = (id, assessmentDate, reviewDate) => {
    setRiskAssessments(prev =>
      prev.map(ra => (ra.id === id ? { ...ra, assessmentDate, reviewDate } : ra))
    );
  };

  const signOffRiskAssessment: CafmEmsContextType['signOffRiskAssessment'] = (id, signerName = 'H&S Manager') => {
    const stamp = `${new Date().toISOString().slice(0, 10)} ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    setRiskAssessments(prev =>
      prev.map(ra =>
        ra.id === id
          ? { ...ra, status: 'Signed Off', signedOffBy: signerName, signedOffAt: stamp }
          : ra
      )
    );
  };

  const addCoshhAssessment: CafmEmsContextType['addCoshhAssessment'] = (input) => {
    const newCoshh: CoshhAssessment = {
      id: `coshh-${Date.now()}`,
      reference: `COSHH-2026-${String(coshhAssessments.length + 1).padStart(2, '0')}`,
      substanceName: input.substanceName,
      manufacturer: input.manufacturer || 'Supplier SDS',
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      hazardLabels: input.hazardLabels.length > 0 ? input.hazardLabels : ['Irritant'],
      ppeRequired: input.ppeRequired,
      storageLocation: input.storageLocation,
      firstAidAction: input.firstAidAction,
      spillControl: input.spillControl,
      assessmentDate: input.assessmentDate || new Date().toISOString().slice(0, 10),
      reviewDate: input.reviewDate || '2027-12-09',
      isTemplate: Boolean(input.isTemplate)
    };
    setCoshhAssessments(prev => [newCoshh, ...prev]);
    return newCoshh;
  };

  const updateCoshhDates: CafmEmsContextType['updateCoshhDates'] = (id, assessmentDate, reviewDate) => {
    setCoshhAssessments(prev =>
      prev.map(c => (c.id === id ? { ...c, assessmentDate, reviewDate } : c))
    );
  };

  const addPeepPlan: CafmEmsContextType['addPeepPlan'] = (input) => {
    const newPeep: PeepPlan = {
      id: `peep-${Date.now()}`,
      reference: `PEEP-2026-${String(peepPlans.length + 1).padStart(3, '0')}`,
      ...input,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId
    };
    setPeepPlans(prev => [newPeep, ...prev]);
    return newPeep;
  };

  const updatePeepPlan: CafmEmsContextType['updatePeepPlan'] = (id, updates) => {
    setPeepPlans(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
  };

  const addCdmFile: CafmEmsContextType['addCdmFile'] = (input) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const newCdm: CdmFileRecord = {
      id: `cdm-${Date.now()}`,
      reference: `CDM-2026-${String(cdmFiles.length + 10).padStart(2, '0')}`,
      formType: input.formType,
      projectTitle: input.projectTitle,
      siteId: input.siteId === 'all' ? 'meridian-tower' : input.siteId,
      uploadedBy: input.uploadedBy || 'H&S Manager',
      uploadedDate: todayStr,
      fileName: input.fileName || `${input.formType.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
      fileDataUrl: input.fileDataUrl,
      status: 'Active',
      notes: input.notes
    };
    setCdmFiles(prev => [newCdm, ...prev]);
    return newCdm;
  };

  const updateCdmFileStatus: CafmEmsContextType['updateCdmFileStatus'] = (id, status) => {
    setCdmFiles(prev => prev.map(f => (f.id === id ? { ...f, status } : f)));
  };

  const updateSafetyPolicy: CafmEmsContextType['updateSafetyPolicy'] = (id, updates) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    setSafetyPolicies(prev =>
      prev.map(pol =>
        pol.id === id
          ? {
              ...pol,
              ...updates,
              lastUpdatedBy: updates.lastUpdatedBy || 'H&S Manager',
              lastUpdatedDate: todayStr
            }
          : pol
      )
    );
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setWorkOrders(INITIAL_WORK_ORDERS);
    setAssets(INITIAL_ASSETS);
    setEngineers(INITIAL_ENGINEERS);
    setPpmBlocks(INITIAL_PPM_CALENDAR);
    setEnvSensors(INITIAL_ENV_SENSORS);
    setSubMeters(INITIAL_SUB_METERS);
    setUtilityBills(INITIAL_UTILITY_BILLS);
    setConsumptionSeries(INITIAL_CONSUMPTION_SERIES);
    setProjects(INITIAL_PROJECTS);
    setScheduleEvents(INITIAL_EVENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCarbonSpecifics(INITIAL_CARBON_SPECIFICS);
    setComplianceChecks(INITIAL_COMPLIANCE_CHECKS);
    setSafetyPermits(INITIAL_SAFETY_PERMITS);
    setSafetyIncidents(INITIAL_SAFETY_INCIDENTS);
    setRiskAssessments(INITIAL_RISK_ASSESSMENTS);
    setCoshhAssessments(INITIAL_COSHH_ASSESSMENTS);
    setPeepPlans(INITIAL_PEEP_PLANS);
    setCdmFiles(INITIAL_CDM_FILES);
    setSafetyPolicies(INITIAL_SAFETY_POLICIES);
    setActiveMemberId(null);
  };

  return (
    <CafmEmsContext.Provider
      value={{
        sites: FACILITY_SITES,
        selectedSiteId,
        setSelectedSiteId,
        hsPortalRole,
        setHsPortalRole,
        workOrders,
        assets,
        engineers,
        activeMemberId,
        signInTeamMember,
        updateMemberPresence,
        signOutTeamMember,
        ppmBlocks,
        envSensors,
        subMeters,
        utilityBills,
        consumptionSeries,
        projects,
        scheduleEvents,
        notifications,
        carbonSpecifics,
        complianceChecks,
        safetyPermits,
        safetyIncidents,
        riskAssessments,
        coshhAssessments,
        peepPlans,
        cdmFiles,
        safetyPolicies,
        addWorkOrder,
        reportJob,
        updateWorkOrderStatus,
        assignWorkOrder,
        deleteWorkOrder,
        updatePpmBlocks,
        adjustSensorTarget,
        addSubMeterReading,
        addSubMeter,
        addUtilityBill,
        updateBillStatus,
        addProject,
        addProjectTask,
        updateProjectTaskStatus,
        toggleProjectMember,
        updateProjectInfo,
        addProjectQuoteOrPo,
        updateProjectQuoteOrPoStatus,
        deleteProjectQuoteOrPo,
        assignQuoteAction,
        updateProjectTrackerWeekHeader,
        addProjectTrackerSection,
        addProjectTrackerRow,
        deleteProjectTrackerRow,
        deleteProjectTrackerSection,
        moveProjectTrackerSection,
        moveProjectTrackerRow,
        updateProjectTrackerGroupName,
        updateProjectTrackerRowStatus,
        updateProjectTrackerWeekCell,
        updateProjectTrackerRowDetails,
        addProjectAuditNote,
        addScheduleEvent,
        assignMemberToEvent,
        updateEventAssignmentStatus,
        markNotificationRead,
        markAllNotificationsRead,
        addCarbonSpecific,
        deleteCarbonSpecific,
        addComplianceCheck,
        markComplianceChecked,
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
        updatePeepPlan,
        addCdmFile,
        updateCdmFileStatus,
        updateSafetyPolicy,
        resetDemoData
      }}
    >
      {children}
    </CafmEmsContext.Provider>
  );
};

export const useCafmEms = () => {
  const ctx = useContext(CafmEmsContext);
  if (!ctx) throw new Error('useCafmEms must be used within CafmEmsProvider');
  return ctx;
};
