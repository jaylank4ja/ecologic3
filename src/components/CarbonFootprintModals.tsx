import React, { useState } from 'react';
import { X, Plus, FileText, Download, Printer, Leaf, Sparkles } from 'lucide-react';
import {
  CARBON_SPECIFIC_PRESETS,
  CarbonAnalysisResult
} from '../lib/carbonCalculations';
import { EmissionScope, FacilitySite } from '../types';
import { cn } from '../lib/utils';

interface AddCarbonSpecificModalProps {
  isOpen: boolean;
  onClose: () => void;
  sites: FacilitySite[];
  selectedSiteId: string;
  onAddSpecific: (input: {
    siteId: string;
    scope: EmissionScope;
    name: string;
    category: string;
    quantity: number;
    unit: string;
    factorKgPerUnit: number;
    notes?: string;
  }) => void;
}

export const AddCarbonSpecificModal: React.FC<AddCarbonSpecificModalProps> = ({
  isOpen,
  onClose,
  sites,
  selectedSiteId,
  onAddSpecific
}) => {
  const [presetId, setPresetId] = useState<string>('business-travel');
  const initialPreset = CARBON_SPECIFIC_PRESETS.find(p => p.id === 'business-travel')!;

  const [form, setForm] = useState({
    siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
    scope: initialPreset.scope as EmissionScope,
    name: initialPreset.defaultName,
    category: initialPreset.category,
    quantity: '500',
    unit: initialPreset.unit,
    factorKgPerUnit: String(initialPreset.factorKgPerUnit),
    notes: ''
  });

  if (!isOpen) return null;

  const currentPreset = CARBON_SPECIFIC_PRESETS.find(p => p.id === presetId) || CARBON_SPECIFIC_PRESETS[0];
  const qtyNum = Number(form.quantity) || 0;
  const factorNum = Number(form.factorKgPerUnit) || 0;
  const previewTonnes = (qtyNum * factorNum) / 1000;

  const handlePresetChange = (nextId: string) => {
    setPresetId(nextId);
    const preset = CARBON_SPECIFIC_PRESETS.find(p => p.id === nextId);
    if (!preset) return;
    setForm(prev => ({
      ...prev,
      scope: preset.scope,
      name: preset.defaultName || prev.name,
      category: preset.category,
      unit: preset.unit,
      factorKgPerUnit: String(preset.factorKgPerUnit)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || qtyNum <= 0) return;
    onAddSpecific({
      siteId: form.siteId,
      scope: form.scope,
      name: form.name.trim(),
      category: form.category.trim() || 'Other Activity',
      quantity: qtyNum,
      unit: form.unit.trim() || 'units',
      factorKgPerUnit: factorNum,
      notes: form.notes.trim() || undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-xl w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
        >
          <X size={16} />
        </button>

        <div>
          <p className="text-[10px] uppercase tracking-widest text-emerald-400">
            Optional Custom Data
          </p>
          <h3 className="text-2xl font-serif text-accent mt-1">
            Add Specific Emission Activity
          </h3>
          <p className="text-xs text-accent/60 mt-1">
            Meters handle gas, electricity, cooling, and water automatically. Use this to add extras like company vans, waste, staff travel, or supplies.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-wider text-accent/55">Quick Preset (Auto-fills Scope &amp; Unit)</label>
            <select
              value={presetId}
              onChange={(e) => handlePresetChange(e.target.value)}
              className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
            >
              {CARBON_SPECIFIC_PRESETS.map(p => (
                <option key={p.id} value={p.id} className="bg-brand-sidebar">
                  [{p.scope}] {p.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-emerald-300/80">{currentPreset.helperText}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-accent/55">Scope</label>
              <select
                value={form.scope}
                onChange={(e) => setForm({ ...form, scope: e.target.value as EmissionScope })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
              >
                <option value="Scope 1" className="bg-brand-sidebar">Scope 1 (Direct Fuel &amp; Vehicles)</option>
                <option value="Scope 2" className="bg-brand-sidebar">Scope 2 (Purchased Energy)</option>
                <option value="Scope 3" className="bg-brand-sidebar">Scope 3 (Travel, Waste &amp; Supplies)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-accent/55">Building</label>
              <select
                value={form.siteId}
                onChange={(e) => setForm({ ...form, siteId: e.target.value })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
              >
                {sites.map(s => (
                  <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-wider text-accent/55">Activity Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Monthly engineer van mileage or waste collection"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none focus:border-gold/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-accent/55">Amount</label>
              <input
                type="number"
                step="any"
                min="0"
                required
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono focus:outline-none focus:border-gold/40"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-accent/55">Unit</label>
              <input
                type="text"
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-accent/55">Factor (kgCO₂e/unit)</label>
              <input
                type="number"
                step="any"
                min="0"
                required
                value={form.factorKgPerUnit}
                onChange={(e) => setForm({ ...form, factorKgPerUnit: e.target.value })}
                className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-wider text-accent/55">Optional Note</label>
            <input
              type="text"
              placeholder="e.g. Q4 mileage receipts or supplier invoice note"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
            />
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <Leaf size={15} className="text-emerald-400 shrink-0" />
              <span>Calculated impact added to {form.scope}:</span>
            </div>
            <span className="text-lg font-serif text-white tabular-nums">
              {previewTonnes.toFixed(2)} tCO₂e
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white/5 text-accent/70 hover:text-white text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider shadow-lg flex items-center gap-1.5"
            >
              <Plus size={14} />
              <span>Add to Live Table</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CarbonReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: CarbonAnalysisResult;
  siteLabel: string;
  onNotify: (msg: string) => void;
}

export const CarbonReportModal: React.FC<CarbonReportModalProps> = ({
  isOpen,
  onClose,
  analysis,
  siteLabel,
  onNotify
}) => {
  const [reportTitle, setReportTitle] = useState('Monthly Carbon Footprint Report — November 2026');
  const [preparedBy, setPreparedBy] = useState('Facilities & Energy Team');

  if (!isOpen) return null;

  const generatedDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const handleDownloadCsv = () => {
    const headers = ['Scope', 'Source Type', 'Building', 'Activity', 'Category', 'Quantity', 'Unit', 'Factor (kgCO2e/unit)', 'Emissions (tCO2e)', 'Source Detail'];
    const rows = analysis.items.map(i => [
      i.scope,
      i.sourceType,
      `"${i.siteName.replace(/"/g, '""')}"`,
      `"${i.name.replace(/"/g, '""')}"`,
      `"${i.category.replace(/"/g, '""')}"`,
      i.quantity,
      i.unit,
      i.factorKgPerUnit,
      i.tonnesCo2e.toFixed(3),
      `"${i.sourceDetail.replace(/"/g, '""')}"`
    ]);
    rows.push(['TOTAL', '', `"${siteLabel}"`, 'All Scopes (Scope 1 + 2 + 3)', '', '', '', '', analysis.totalTonnes.toFixed(3), '']);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ecologic_carbon_footprint_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Downloaded Carbon Footprint Report data (.csv).');
  };

  const handleDownloadHtmlReport = () => {
    const summaryRowsHtml = analysis.scopeSummaries
      .map(
        s => `
        <tr>
          <td><strong>${s.scope}</strong><br/><span style="color:#666;font-size:12px;">${s.plainDescription}</span></td>
          <td style="text-align:right;">${s.automatedTonnes.toFixed(2)} tCO2e</td>
          <td style="text-align:right;">${s.specificsTonnes.toFixed(2)} tCO2e</td>
          <td style="text-align:right;"><strong>${s.totalTonnes.toFixed(2)} tCO2e</strong></td>
          <td style="text-align:right;">${s.sharePct}%</td>
        </tr>`
      )
      .join('');

    const itemRowsHtml = analysis.items
      .map(
        i => `
        <tr>
          <td>${i.scope}</td>
          <td>${i.sourceType}</td>
          <td>${i.siteName}</td>
          <td>${i.name}</td>
          <td style="text-align:right;">${i.quantity.toLocaleString()} ${i.unit}</td>
          <td style="text-align:right;"><strong>${i.tonnesCo2e.toFixed(2)} tCO2e</strong></td>
        </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${reportTitle}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #162B28; max-width: 960px; margin: 40px auto; padding: 0 24px; line-height: 1.5; }
    .header { border-bottom: 2px solid #162B28; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    .brand { font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; color: #2D6A4F; font-weight: bold; }
    h1 { margin: 6px 0 4px; font-size: 26px; }
    .cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px; }
    .card { border: 1px solid #d5e0db; border-radius: 10px; padding: 14px; background: #f8fbf9; }
    .card .lbl { font-size: 11px; text-transform: uppercase; color: #4A665C; }
    .card .val { font-size: 22px; font-weight: bold; margin-top: 6px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0 28px; font-size: 13px; }
    th, td { border-bottom: 1px solid #e2ebe7; padding: 10px 8px; text-align: left; }
    th { background: #f1f6f3; font-size: 11px; text-transform: uppercase; color: #365249; }
    .total-row { background: #e8f3ed; font-weight: bold; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">EcoLogic Carbon Footprint Report</div>
      <h1>${reportTitle}</h1>
      <div>Scope: ${siteLabel} · Prepared by: ${preparedBy}</div>
    </div>
    <div>Generated: ${generatedDate}</div>
  </div>
  <div class="cards">
    <div class="card"><div class="lbl">Scope 1 (Direct)</div><div class="val">${analysis.scope1Tonnes.toFixed(2)} tCO2e</div></div>
    <div class="card"><div class="lbl">Scope 2 (Energy)</div><div class="val">${analysis.scope2Tonnes.toFixed(2)} tCO2e</div></div>
    <div class="card"><div class="lbl">Scope 3 (Other)</div><div class="val">${analysis.scope3Tonnes.toFixed(2)} tCO2e</div></div>
    <div class="card" style="background:#162B28;color:#fff;"><div class="lbl" style="color:#95D5B2;">Total Footprint</div><div class="val">${analysis.totalTonnes.toFixed(2)} tCO2e</div></div>
  </div>
  <h2>Summary by Emission Scope</h2>
  <table>
    <thead>
      <tr><th>Scope</th><th style="text-align:right;">Automated Meters</th><th style="text-align:right;">Added Specifics</th><th style="text-align:right;">Total Emissions</th><th style="text-align:right;">Share</th></tr>
    </thead>
    <tbody>
      ${summaryRowsHtml}
      <tr class="total-row">
        <td>Total Portfolio Carbon Footprint</td>
        <td style="text-align:right;">${analysis.scopeSummaries.reduce((a, s) => a + s.automatedTonnes, 0).toFixed(2)} tCO2e</td>
        <td style="text-align:right;">${analysis.scopeSummaries.reduce((a, s) => a + s.specificsTonnes, 0).toFixed(2)} tCO2e</td>
        <td style="text-align:right;">${analysis.totalTonnes.toFixed(2)} tCO2e</td>
        <td style="text-align:right;">100%</td>
      </tr>
    </tbody>
  </table>
  <h2>Itemised Sources &amp; Specifics</h2>
  <table>
    <thead>
      <tr><th>Scope</th><th>Source</th><th>Building</th><th>Activity</th><th style="text-align:right;">Activity Amount</th><th style="text-align:right;">Emissions</th></tr>
    </thead>
    <tbody>${itemRowsHtml}</tbody>
  </table>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'ecologic_carbon_footprint_report.html');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Downloaded full Carbon Footprint Report (.html) ready to share or save as PDF.');
  };

  return (
    <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-4xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
        >
          <X size={16} />
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5 pr-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400 flex items-center gap-1.5">
              <FileText size={13} /> EcoLogic Carbon Footprint Report
            </p>
            <h3 className="text-2xl font-serif text-accent mt-1">
              Ready-to-Share Emissions Summary
            </h3>
            <p className="text-xs text-accent/55 mt-0.5">
              Building scope: {siteLabel} · Generated {generatedDate}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadCsv}
              className="px-3.5 py-2 rounded-xl bg-brand-card border border-white/10 hover:border-gold/40 text-xs text-accent flex items-center gap-1.5"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handleDownloadHtmlReport}
              className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-lg"
            >
              <Download size={13} />
              <span>Download Report</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs uppercase tracking-wider flex items-center gap-1.5"
            >
              <Printer size={13} />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Editable Report Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-accent/50">Report Title</label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2 text-xs text-accent focus:outline-none focus:border-gold/40"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-accent/50">Prepared By</label>
            <input
              type="text"
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2 text-xs text-accent focus:outline-none focus:border-gold/40"
            />
          </div>
        </div>

        {/* Executive Totals */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-brand-card p-4 rounded-2xl border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-accent/55">Scope 1 · Direct</p>
            <p className="text-2xl font-serif text-amber-300 mt-1">{analysis.scope1Tonnes.toFixed(2)} tCO₂e</p>
          </div>
          <div className="bg-brand-card p-4 rounded-2xl border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-accent/55">Scope 2 · Energy</p>
            <p className="text-2xl font-serif text-emerald-300 mt-1">{analysis.scope2Tonnes.toFixed(2)} tCO₂e</p>
          </div>
          <div className="bg-brand-card p-4 rounded-2xl border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-accent/55">Scope 3 · Other</p>
            <p className="text-2xl font-serif text-sky-300 mt-1">{analysis.scope3Tonnes.toFixed(2)} tCO₂e</p>
          </div>
          <div className="bg-emerald-500/15 p-4 rounded-2xl border border-emerald-500/35">
            <p className="text-[10px] uppercase tracking-wider text-emerald-300">Total Footprint</p>
            <p className="text-2xl font-serif text-white mt-1">{analysis.totalTonnes.toFixed(2)} tCO₂e</p>
          </div>
        </div>

        {/* Scope Breakdown Table */}
        <div className="bg-brand-card border border-white/5 rounded-2xl p-5 overflow-x-auto">
          <h4 className="text-sm font-serif text-accent mb-3">Scope 1, 2 &amp; 3 Breakdown</h4>
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                <th className="py-2.5 pr-4">Emission Scope</th>
                <th className="py-2.5 px-4 text-right">Automated Meters</th>
                <th className="py-2.5 px-4 text-right">Added Specifics</th>
                <th className="py-2.5 px-4 text-right">Total tCO₂e</th>
                <th className="py-2.5 pl-4 text-right">Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {analysis.scopeSummaries.map(row => (
                <tr key={row.scope}>
                  <td className="py-3 pr-4">
                    <p className="text-accent">{row.label}</p>
                    <p className="text-[11px] text-accent/50">{row.plainDescription}</p>
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-accent/80">{row.automatedTonnes.toFixed(2)} tCO₂e</td>
                  <td className="py-3 px-4 text-right font-mono text-accent/80">{row.specificsTonnes.toFixed(2)} tCO₂e</td>
                  <td className="py-3 px-4 text-right font-mono text-white">{row.totalTonnes.toFixed(2)} tCO₂e</td>
                  <td className="py-3 pl-4 text-right font-mono text-gold">{row.sharePct}%</td>
                </tr>
              ))}
              <tr className="bg-emerald-500/10">
                <td className="py-3 pr-4 text-white">Total Footprint (Scope 1 + Scope 2 + Scope 3)</td>
                <td className="py-3 px-4 text-right font-mono text-emerald-200">
                  {analysis.scopeSummaries.reduce((a, r) => a + r.automatedTonnes, 0).toFixed(2)} tCO₂e
                </td>
                <td className="py-3 px-4 text-right font-mono text-emerald-200">
                  {analysis.scopeSummaries.reduce((a, r) => a + r.specificsTonnes, 0).toFixed(2)} tCO₂e
                </td>
                <td className="py-3 px-4 text-right font-mono text-white">
                  {analysis.totalTonnes.toFixed(2)} tCO₂e
                </td>
                <td className="py-3 pl-4 text-right font-mono text-emerald-300">100%</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Itemised Sources */}
        <div className="bg-brand-card border border-white/5 rounded-2xl p-5 overflow-x-auto">
          <h4 className="text-sm font-serif text-accent mb-3">Included Sources ({analysis.items.length} entries)</h4>
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-white/10 text-[10px] uppercase tracking-wider text-accent/45">
                <th className="py-2 pr-3">Scope</th>
                <th className="py-2 px-3">Source</th>
                <th className="py-2 px-3">Activity</th>
                <th className="py-2 px-3 text-right">Usage / Amount</th>
                <th className="py-2 pl-3 text-right">tCO₂e</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {analysis.items.map(item => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px]",
                      item.scope === 'Scope 1' ? "bg-amber-500/15 text-amber-300" :
                      item.scope === 'Scope 2' ? "bg-emerald-500/15 text-emerald-300" :
                      "bg-sky-500/15 text-sky-300"
                    )}>
                      {item.scope}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap text-[11px] text-accent/65">{item.sourceType}</td>
                  <td className="py-2.5 px-3">
                    <p className="text-accent">{item.name}</p>
                    <p className="text-[10px] text-accent/45">{item.siteName} · {item.sourceDetail}</p>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-accent/80 whitespace-nowrap">
                    {item.quantity.toLocaleString()} {item.unit}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono text-white whitespace-nowrap">
                    {item.tonnesCo2e.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3.5 rounded-xl bg-brand-card border border-white/10 flex items-center gap-2.5 text-xs text-accent/70">
          <Sparkles size={14} className="text-gold shrink-0" />
          <span>Figures update automatically whenever you record new gas, electricity, cooling, or water meter readings, or add custom specifics.</span>
        </div>
      </div>
    </div>
  );
};
