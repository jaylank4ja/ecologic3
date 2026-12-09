import { CarbonSpecificEntry, EmissionScope, FacilitySite, SubMeter } from '../types';

export interface CarbonLineItem {
  id: string;
  scope: EmissionScope;
  sourceType: 'Automated' | 'User Specific';
  siteId: string;
  siteName: string;
  name: string;
  category: string;
  sourceDetail: string;
  quantity: number;
  unit: string;
  factorKgPerUnit: number;
  tonnesCo2e: number;
  notes?: string;
}

export interface ScopeSummary {
  scope: EmissionScope;
  label: string;
  plainDescription: string;
  automatedTonnes: number;
  specificsTonnes: number;
  totalTonnes: number;
  sharePct: number;
  itemCount: number;
}

export interface CarbonAnalysisResult {
  items: CarbonLineItem[];
  scopeSummaries: ScopeSummary[];
  scope1Tonnes: number;
  scope2Tonnes: number;
  scope3Tonnes: number;
  totalTonnes: number;
}

export interface SpecificPreset {
  id: string;
  label: string;
  scope: EmissionScope;
  category: string;
  defaultName: string;
  unit: string;
  factorKgPerUnit: number;
  helperText: string;
}

export const CARBON_SPECIFIC_PRESETS: SpecificPreset[] = [
  {
    id: 'fleet-diesel',
    label: 'Company Vans & Vehicles (Diesel / Petrol)',
    scope: 'Scope 1',
    category: 'Company Vehicles',
    defaultName: 'Company maintenance & delivery vans',
    unit: 'litres',
    factorKgPerUnit: 2.51,
    helperText: 'Enter fuel bought in litres (2.51 kgCO₂e per litre).'
  },
  {
    id: 'refrigerant',
    label: 'Air Con Refrigerant Top-Up',
    scope: 'Scope 1',
    category: 'Cooling & Refrigerants',
    defaultName: 'Air conditioning refrigerant top-up',
    unit: 'kg',
    factorKgPerUnit: 675,
    helperText: 'Enter refrigerant weight refilled during servicing (kg).'
  },
  {
    id: 'generator',
    label: 'Backup Generator Fuel',
    scope: 'Scope 1',
    category: 'On-Site Fuel',
    defaultName: 'Backup generator fuel test & run time',
    unit: 'litres',
    factorKgPerUnit: 2.54,
    helperText: 'Enter diesel used by on-site backup generators (litres).'
  },
  {
    id: 'extra-elec',
    label: 'Additional Electricity / Annex Supply',
    scope: 'Scope 2',
    category: 'Purchased Electricity',
    defaultName: 'Temporary event or annex electricity supply',
    unit: 'kWh',
    factorKgPerUnit: 0.207,
    helperText: 'Enter extra kWh not connected to main sub-meters.'
  },
  {
    id: 'business-travel',
    label: 'Business Travel (Car / Train Miles)',
    scope: 'Scope 3',
    category: 'Business Travel',
    defaultName: 'Staff business travel between sites',
    unit: 'miles',
    factorKgPerUnit: 0.24,
    helperText: 'Enter miles travelled for work trips or client visits.'
  },
  {
    id: 'commuting',
    label: 'Staff Commuting',
    scope: 'Scope 3',
    category: 'Staff Commuting & Travel',
    defaultName: 'Monthly team commuting estimate',
    unit: 'miles',
    factorKgPerUnit: 0.21,
    helperText: 'Enter estimated total monthly staff commuting miles.'
  },
  {
    id: 'waste',
    label: 'General Waste & Recycling',
    scope: 'Scope 3',
    category: 'Waste & Recycling',
    defaultName: 'Commercial waste & recycling collection',
    unit: 'tonnes',
    factorKgPerUnit: 21.3,
    helperText: 'Enter total waste weight collected in tonnes.'
  },
  {
    id: 'deliveries',
    label: 'Deliveries & Building Supplies',
    scope: 'Scope 3',
    category: 'Supplies & Contractors',
    defaultName: 'Maintenance parts & building supplies',
    unit: '£ spend',
    factorKgPerUnit: 0.28,
    helperText: 'Enter approximate monthly spend (£) on parts and supplies.'
  },
  {
    id: 'custom',
    label: 'Custom Specific Item',
    scope: 'Scope 3',
    category: 'Other Activity',
    defaultName: '',
    unit: 'units',
    factorKgPerUnit: 1.0,
    helperText: 'Enter your own activity name, quantity, unit, and emission factor.'
  }
];

export function computeCarbonAnalysis(
  sites: FacilitySite[],
  subMeters: SubMeter[],
  carbonSpecifics: CarbonSpecificEntry[],
  selectedSiteId: string
): CarbonAnalysisResult {
  const activeSites = selectedSiteId === 'all' ? sites : sites.filter(s => s.id === selectedSiteId);
  const siteNameMap = Object.fromEntries(sites.map(s => [s.id, s.name]));

  const relevantMeters = subMeters.filter(m => selectedSiteId === 'all' || m.siteId === selectedSiteId);
  const items: CarbonLineItem[] = [];

  // Scope 1 Automated: Natural Gas meters
  relevantMeters
    .filter(m => m.utility === 'Natural Gas')
    .forEach(m => {
      const factor = 2.02; // kgCO2e per m3 natural gas
      items.push({
        id: `auto-${m.id}`,
        scope: 'Scope 1',
        sourceType: 'Automated',
        siteId: m.siteId,
        siteName: siteNameMap[m.siteId] || m.siteId,
        name: `${m.name} (${m.meterCode})`,
        category: 'Building Gas Heating',
        sourceDetail: `Automated from meter ${m.meterCode}`,
        quantity: m.periodUsage,
        unit: m.unit,
        factorKgPerUnit: factor,
        tonnesCo2e: (m.periodUsage * factor) / 1000
      });
    });

  // Scope 2 Automated: Grid Electricity top-level meters + Chilled Water
  relevantMeters
    .filter(m => m.utility === 'Electricity' && (m.parentFeed.startsWith('Grid') || !relevantMeters.some(other => other.meterCode === m.parentFeed)))
    .forEach(m => {
      const factor = 0.207; // kgCO2e per kWh UK grid electricity
      items.push({
        id: `auto-${m.id}`,
        scope: 'Scope 2',
        sourceType: 'Automated',
        siteId: m.siteId,
        siteName: siteNameMap[m.siteId] || m.siteId,
        name: `${m.name} (${m.meterCode})`,
        category: 'Grid Electricity',
        sourceDetail: `Automated from meter ${m.meterCode}`,
        quantity: m.periodUsage,
        unit: m.unit,
        factorKgPerUnit: factor,
        tonnesCo2e: (m.periodUsage * factor) / 1000
      });
    });

  relevantMeters
    .filter(m => m.utility === 'Chilled Water')
    .forEach(m => {
      const factor = 0.165; // kgCO2e per kWht district chilled water
      items.push({
        id: `auto-${m.id}`,
        scope: 'Scope 2',
        sourceType: 'Automated',
        siteId: m.siteId,
        siteName: siteNameMap[m.siteId] || m.siteId,
        name: `${m.name} (${m.meterCode})`,
        category: 'Purchased Cooling',
        sourceDetail: `Automated from meter ${m.meterCode}`,
        quantity: m.periodUsage,
        unit: m.unit,
        factorKgPerUnit: factor,
        tonnesCo2e: (m.periodUsage * factor) / 1000
      });
    });

  // Scope 3 Automated: Water meters + Occupancy-based Supplies & Services baseline
  relevantMeters
    .filter(m => m.utility === 'Water')
    .forEach(m => {
      const factor = 0.42; // kgCO2e per m3 water supply + treatment
      items.push({
        id: `auto-${m.id}`,
        scope: 'Scope 3',
        sourceType: 'Automated',
        siteId: m.siteId,
        siteName: siteNameMap[m.siteId] || m.siteId,
        name: `${m.name} (${m.meterCode})`,
        category: 'Water & Wastewater',
        sourceDetail: `Automated from meter ${m.meterCode}`,
        quantity: m.periodUsage,
        unit: m.unit,
        factorKgPerUnit: factor,
        tonnesCo2e: (m.periodUsage * factor) / 1000
      });
    });

  activeSites.forEach(site => {
    const occupiedThousandsSqFt = Math.round((site.floorAreaSqFt / 1000) * (site.occupancyPct / 100));
    const factor = 18; // kgCO2e per 1,000 occupied sq ft/month for routine consumables & deliveries
    items.push({
      id: `auto-ops-${site.id}`,
      scope: 'Scope 3',
      sourceType: 'Automated',
      siteId: site.id,
      siteName: site.name,
      name: `${site.name} — Building Consumables & Services`,
      category: 'Operations Estimate',
      sourceDetail: `Automated from building size (${site.occupancyPct}% occupied)`,
      quantity: occupiedThousandsSqFt,
      unit: 'k sq ft occ.',
      factorKgPerUnit: factor,
      tonnesCo2e: (occupiedThousandsSqFt * factor) / 1000
    });
  });

  // User-Added Specifics across Scope 1, 2, 3
  carbonSpecifics
    .filter(c => selectedSiteId === 'all' || c.siteId === selectedSiteId)
    .forEach(c => {
      items.push({
        id: c.id,
        scope: c.scope,
        sourceType: 'User Specific',
        siteId: c.siteId,
        siteName: siteNameMap[c.siteId] || c.siteId,
        name: c.name,
        category: c.category,
        sourceDetail: c.notes ? c.notes : `Added ${c.createdAt}`,
        quantity: c.quantity,
        unit: c.unit,
        factorKgPerUnit: c.factorKgPerUnit,
        tonnesCo2e: (c.quantity * c.factorKgPerUnit) / 1000,
        notes: c.notes
      });
    });

  const sumByScope = (scope: EmissionScope, sourceType?: 'Automated' | 'User Specific') =>
    items
      .filter(i => i.scope === scope && (!sourceType || i.sourceType === sourceType))
      .reduce((acc, i) => acc + i.tonnesCo2e, 0);

  const scope1Tonnes = sumByScope('Scope 1');
  const scope2Tonnes = sumByScope('Scope 2');
  const scope3Tonnes = sumByScope('Scope 3');
  const totalTonnes = scope1Tonnes + scope2Tonnes + scope3Tonnes;

  const pct = (val: number) => (totalTonnes > 0 ? Number(((val / totalTonnes) * 100).toFixed(1)) : 0);

  const scopeSummaries: ScopeSummary[] = [
    {
      scope: 'Scope 1',
      label: 'Scope 1 · Direct Emissions',
      plainDescription: 'Gas burned on site for heating, backup generators, company vans, and cooling top-ups',
      automatedTonnes: sumByScope('Scope 1', 'Automated'),
      specificsTonnes: sumByScope('Scope 1', 'User Specific'),
      totalTonnes: scope1Tonnes,
      sharePct: pct(scope1Tonnes),
      itemCount: items.filter(i => i.scope === 'Scope 1').length
    },
    {
      scope: 'Scope 2',
      label: 'Scope 2 · Purchased Energy',
      plainDescription: 'Electricity and chilled water bought from utility providers',
      automatedTonnes: sumByScope('Scope 2', 'Automated'),
      specificsTonnes: sumByScope('Scope 2', 'User Specific'),
      totalTonnes: scope2Tonnes,
      sharePct: pct(scope2Tonnes),
      itemCount: items.filter(i => i.scope === 'Scope 2').length
    },
    {
      scope: 'Scope 3',
      label: 'Scope 3 · Indirect & Other',
      plainDescription: 'Water supply, waste collection, staff commuting, business travel, and deliveries',
      automatedTonnes: sumByScope('Scope 3', 'Automated'),
      specificsTonnes: sumByScope('Scope 3', 'User Specific'),
      totalTonnes: scope3Tonnes,
      sharePct: pct(scope3Tonnes),
      itemCount: items.filter(i => i.scope === 'Scope 3').length
    }
  ];

  return {
    items,
    scopeSummaries,
    scope1Tonnes,
    scope2Tonnes,
    scope3Tonnes,
    totalTonnes
  };
}
