import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FacilityProject, FacilitySite, ProjectTrackerWeekHeader } from '../types';

const DEFAULT_WEEKS: ProjectTrackerWeekHeader[] = [
  { weekIndex: 1, weekLabel: 'Week 1', wcDate: 'W/C 16 Nov' },
  { weekIndex: 2, weekLabel: 'Week 2', wcDate: 'W/C 23 Nov' },
  { weekIndex: 3, weekLabel: 'Week 3', wcDate: 'W/C 30 Nov' },
  { weekIndex: 4, weekLabel: 'Week 4', wcDate: 'W/C 7 Dec' },
  { weekIndex: 5, weekLabel: 'Week 5', wcDate: 'W/C 14 Dec' },
  { weekIndex: 6, weekLabel: 'Week 6', wcDate: 'W/C 21 Dec' },
  { weekIndex: 7, weekLabel: 'Week 7', wcDate: 'W/C 28 Dec' },
  { weekIndex: 8, weekLabel: 'Week 8', wcDate: 'W/C 4 Jan' }
];

function getTimestampLabel() {
  const now = new Date();
  return `${now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })}, ${now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  })}`;
}

export function computeProjectProgress(project: FacilityProject) {
  const sections = project.trackerSections || [];
  const allRows = sections.flatMap(s => s.rows);
  const completedRows = allRows.filter(r => r.status === 'Completed').length;
  const inProgressRows = allRows.filter(r => r.status === 'In Progress').length;
  const notStartedRows = allRows.filter(r => r.status === 'Not Started').length;

  const totalTasks = project.tasks.length;
  const doneTasks = project.tasks.filter(t => t.status === 'Done').length;
  const inProgressTasks = project.tasks.filter(t => t.status === 'In Progress').length;

  let progressPct = 0;
  if (allRows.length > 0) {
    const weighted = completedRows + inProgressRows * 0.5;
    progressPct = Math.round((weighted / allRows.length) * 100);
  } else if (totalTasks > 0) {
    const weightedTasks = doneTasks + inProgressTasks * 0.5;
    progressPct = Math.round((weightedTasks / totalTasks) * 100);
  }

  return {
    sectionCount: sections.length,
    totalRows: allRows.length,
    completedRows,
    inProgressRows,
    notStartedRows,
    totalTasks,
    doneTasks,
    inProgressTasks,
    progressPct
  };
}

function drawLegendStrip(doc: jsPDF, y: number) {
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  doc.setFillColor(198, 223, 184);
  doc.rect(28, y, 12, 10, 'F');
  doc.text('Completed (Green)', 44, y + 8);

  doc.setFillColor(247, 201, 169);
  doc.rect(140, y, 12, 10, 'F');
  doc.text('In Progress (Amber)', 156, y + 8);

  doc.setFillColor(156, 163, 175);
  doc.rect(258, y, 12, 10, 'F');
  doc.text('Not Scheduled / Held (Grey)', 274, y + 8);
}

function renderProjectTrackerTable(doc: jsPDF, project: FacilityProject, startY: number) {
  const weeks = project.trackerWeeks && project.trackerWeeks.length > 0 ? project.trackerWeeks : DEFAULT_WEEKS;

  const headRow1 = [
    'Lead',
    'Project / Scope',
    'Duration',
    'Contractor',
    ...weeks.map(w => `${w.weekLabel}\n${w.wcDate}`),
    'Status',
    'Notes & Overview'
  ];

  const sections = project.trackerSections || [];
  const totalColumns = 6 + weeks.length;

  type CellMeta = {
    type: 'header-banner' | 'data';
    rowStatus?: 'Not Started' | 'In Progress' | 'Completed';
    cellStates?: string[];
  };
  const rowMeta: CellMeta[] = [];
  const body: any[] = [];

  sections.forEach(sec => {
    const bannerCells = ['', sec.sectionGroup, ...Array(totalColumns - 2).fill('')];
    body.push(bannerCells);
    rowMeta.push({ type: 'header-banner' });

    sec.rows.forEach(row => {
      const weekTexts = weeks.map(w => {
        const c = row.weekCells.find(wc => wc.weekIndex === w.weekIndex);
        return c?.label || '';
      });
      const cellStates = weeks.map(w => {
        const c = row.weekCells.find(wc => wc.weekIndex === w.weekIndex);
        return c?.state || (row.status === 'Completed' ? 'completed' : 'empty');
      });

      const statusText =
        row.status === 'Completed' && row.completedAt
          ? `${row.status}\n(${row.completedAt})`
          : row.status;

      const notesText = row.notes.map(n => `• ${n}`).join('\n');

      body.push([
        row.leadInitials,
        row.title,
        row.duration,
        row.contractor,
        ...weekTexts,
        statusText,
        notesText
      ]);
      rowMeta.push({ type: 'data', rowStatus: row.status, cellStates });
    });
  });

  if (body.length === 0) {
    body.push(['—', 'No tracker rows recorded yet.', '', '', ...weeks.map(() => ''), '', '']);
    rowMeta.push({ type: 'data', rowStatus: 'Not Started', cellStates: weeks.map(() => 'empty') });
  }

  autoTable(doc, {
    startY,
    margin: { left: 24, right: 24, bottom: 32 },
    head: [headRow1],
    body,
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 4,
      textColor: [17, 48, 35],
      lineColor: [148, 163, 184],
      lineWidth: 0.5,
      valign: 'middle'
    },
    headStyles: {
      fillColor: [241, 245, 249],
      textColor: [17, 48, 35],
      fontStyle: 'bold',
      halign: 'center'
    },
    columnStyles: {
      0: { cellWidth: 32, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 115 },
      2: { cellWidth: 68, halign: 'center' },
      3: { cellWidth: 85, halign: 'center' },
      [4 + weeks.length]: { cellWidth: 62, halign: 'center', fontStyle: 'bold' },
      [5 + weeks.length]: { cellWidth: 115 }
    },
    didParseCell: (data) => {
      if (data.section !== 'body') return;
      const meta = rowMeta[data.row.index];
      if (!meta) return;

      if (meta.type === 'header-banner') {
        data.cell.styles.fillColor = [220, 38, 38];
        data.cell.styles.textColor = [255, 255, 255];
        data.cell.styles.fontStyle = 'bold';
        return;
      }

      const isRowCompleted = meta.rowStatus === 'Completed';
      const isRowInProgress = meta.rowStatus === 'In Progress';
      const colIdx = data.column.index;

      if (colIdx >= 4 && colIdx < 4 + weeks.length) {
        const wState = meta.cellStates?.[colIdx - 4] || 'empty';
        data.cell.styles.halign = 'center';
        if (wState === 'completed') {
          data.cell.styles.fillColor = [169, 208, 142];
          data.cell.styles.fontStyle = 'bold';
        } else if (wState === 'active') {
          data.cell.styles.fillColor = [247, 201, 169];
          data.cell.styles.fontStyle = 'bold';
        } else if (wState === 'blocked') {
          data.cell.styles.fillColor = [156, 163, 175];
          data.cell.styles.textColor = [255, 255, 255];
        } else if (isRowCompleted) {
          data.cell.styles.fillColor = [198, 223, 184];
        }
        return;
      }

      if (colIdx === 4 + weeks.length) {
        if (isRowCompleted) {
          data.cell.styles.fillColor = [169, 208, 142];
        } else if (isRowInProgress) {
          data.cell.styles.fillColor = [247, 201, 169];
          data.cell.styles.textColor = [124, 45, 18];
        }
        return;
      }

      if (isRowCompleted) {
        data.cell.styles.fillColor = [198, 223, 184];
      }
    }
  });
}

function addPageFooters(doc: jsPDF, footerTitle: string) {
  const totalPages = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(footerTitle, 24, pageHeight - 14);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - 24, pageHeight - 14, { align: 'right' });
  }
}

export function exportProjectTrackerToPdf(project: FacilityProject, siteName: string) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4'
  });

  const stamp = getTimestampLabel();
  const stats = computeProjectProgress(project);

  // Header Banner
  doc.setFillColor(17, 48, 35);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 68, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`EcoLogic Project Tracker — ${project.name}`, 28, 28);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(219, 239, 229);
  doc.text(
    `Building: ${siteName}   |   Category: ${project.category}   |   Progress: ${stats.progressPct}% (${stats.completedRows}/${stats.totalRows} rows)   |   Target Due: ${project.dueDate}   |   Exported: ${stamp}`,
    28,
    47
  );

  drawLegendStrip(doc, 78);
  renderProjectTrackerTable(doc, project, 98);

  const auditEntries = project.auditTrail || [];
  const finalY = (doc as any).lastAutoTable?.finalY || 240;
  const pageHeight = doc.internal.pageSize.getHeight();
  const startAuditY = finalY > pageHeight - 130 ? (doc.addPage(), 36) : finalY + 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 48, 35);
  doc.text('Date & Time Stamped Audit Trail', 24, startAuditY);

  autoTable(doc, {
    startY: startAuditY + 8,
    margin: { left: 24, right: 24, bottom: 32 },
    head: [['Date & Time Stamp', 'Team Member', 'Action', 'Details']],
    body:
      auditEntries.length > 0
        ? auditEntries.slice(0, 25).map(a => [a.formattedTimestamp, a.actor, a.action, a.details])
        : [['—', '—', 'No audit entries recorded', '']],
    theme: 'striped',
    styles: {
      fontSize: 8,
      cellPadding: 4,
      textColor: [30, 41, 59]
    },
    headStyles: {
      fillColor: [27, 68, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 115 },
      1: { cellWidth: 110 },
      2: { cellWidth: 130, fontStyle: 'bold' }
    }
  });

  addPageFooters(doc, `EcoLogic Project Tracker · ${project.name}`);

  const safeSlug = project.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`ecologic-project-tracker-${safeSlug || project.id}.pdf`);
}

export function exportActiveProjectsToPdf(
  projects: FacilityProject[],
  sites: FacilitySite[],
  scopeLabel = 'All Active Projects'
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4'
  });

  const stamp = getTimestampLabel();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const perProjectStats = projects.map(p => ({
    project: p,
    siteName: sites.find(s => s.id === p.siteId)?.name || 'Main Building',
    stats: computeProjectProgress(p)
  }));

  const totalRowsAll = perProjectStats.reduce((sum, item) => sum + item.stats.totalRows, 0);
  const completedRowsAll = perProjectStats.reduce((sum, item) => sum + item.stats.completedRows, 0);
  const inProgressRowsAll = perProjectStats.reduce((sum, item) => sum + item.stats.inProgressRows, 0);
  const totalTasksAll = perProjectStats.reduce((sum, item) => sum + item.stats.totalTasks, 0);
  const doneTasksAll = perProjectStats.reduce((sum, item) => sum + item.stats.doneTasks, 0);
  const avgProgressPct =
    perProjectStats.length > 0
      ? Math.round(
          perProjectStats.reduce((sum, item) => sum + item.stats.progressPct, 0) / perProjectStats.length
        )
      : 0;

  // Page 1 Header Banner
  doc.setFillColor(17, 48, 35);
  doc.rect(0, 0, pageWidth, 72, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('EcoLogic — Active Projects Progress & Tracker Overview', 28, 29);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(219, 239, 229);
  doc.text(
    `Scope: ${scopeLabel}   |   Active Projects: ${projects.length}   |   Average Progress: ${avgProgressPct}%   |   Exported: ${stamp}`,
    28,
    49
  );

  // Portfolio Summary Cards Strip
  const cardY = 86;
  const cardGap = 12;
  const cardW = (pageWidth - 48 - cardGap * 3) / 4;
  const kpiCards = [
    {
      label: 'ACTIVE PROJECTS',
      value: `${projects.length}`,
      sub: `${perProjectStats.filter(x => x.project.status === 'Active').length} Active · ${perProjectStats.filter(x => x.project.status === 'Planning').length} Planning`,
      accent: [17, 48, 35] as [number, number, number]
    },
    {
      label: 'OVERALL PROGRESS',
      value: `${avgProgressPct}%`,
      sub: 'Weighted tracker & task progress',
      accent: [22, 163, 74] as [number, number, number]
    },
    {
      label: 'TRACKER WORKSTREAMS',
      value: `${completedRowsAll}/${totalRowsAll}`,
      sub: `${inProgressRowsAll} currently in progress`,
      accent: [217, 119, 6] as [number, number, number]
    },
    {
      label: 'PROJECT TASKS DONE',
      value: `${doneTasksAll}/${totalTasksAll}`,
      sub: 'Assigned checklist items completed',
      accent: [37, 99, 235] as [number, number, number]
    }
  ];

  kpiCards.forEach((card, idx) => {
    const x = 24 + idx * (cardW + cardGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(x, cardY, cardW, 56, 6, 6, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 10, cardY + 15);

    doc.setFontSize(17);
    doc.setTextColor(card.accent[0], card.accent[1], card.accent[2]);
    doc.text(card.value, x + 10, cardY + 35);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text(card.sub, x + 10, cardY + 48);
  });

  // Overview Table Heading
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(17, 48, 35);
  doc.text('Active Projects Progress Overview', 24, 164);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Summary of every active project below, followed by full weekly tracker breakdowns on subsequent pages.',
    24,
    178
  );

  autoTable(doc, {
    startY: 188,
    margin: { left: 24, right: 24, bottom: 32 },
    head: [[
      '#',
      'Project Name',
      'Building',
      'Category',
      'Stage',
      'Target Due',
      'Tracker Rows\n(Done / Active / Pending)',
      'Tasks Done',
      'Progress',
      'Latest Audit Update'
    ]],
    body:
      perProjectStats.length > 0
        ? perProjectStats.map(({ project, siteName, stats }, idx) => {
            const latestAudit = project.auditTrail?.[0];
            const auditText = latestAudit
              ? `${latestAudit.formattedTimestamp}\n${latestAudit.action} (${latestAudit.actor})`
              : 'No audit activity yet';
            return [
              `${idx + 1}`,
              project.name,
              siteName,
              project.category,
              project.status,
              project.dueDate,
              `${stats.completedRows} Done / ${stats.inProgressRows} In Prog / ${stats.notStartedRows} Pending\n(${stats.totalRows} total across ${stats.sectionCount} sections)`,
              `${stats.doneTasks}/${stats.totalTasks}`,
              `${stats.progressPct}%`,
              auditText
            ];
          })
        : [['—', 'No active projects match the selected filter.', '', '', '', '', '', '', '', '']],
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 5,
      textColor: [17, 48, 35],
      lineColor: [203, 213, 225],
      lineWidth: 0.5,
      valign: 'middle'
    },
    headStyles: {
      fillColor: [27, 68, 50],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center'
    },
    columnStyles: {
      0: { cellWidth: 24, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 130, fontStyle: 'bold' },
      2: { cellWidth: 92 },
      3: { cellWidth: 72, halign: 'center' },
      4: { cellWidth: 52, halign: 'center', fontStyle: 'bold' },
      5: { cellWidth: 62, halign: 'center' },
      6: { cellWidth: 118, halign: 'center' },
      7: { cellWidth: 52, halign: 'center' },
      8: { cellWidth: 50, halign: 'center', fontStyle: 'bold' },
      9: { cellWidth: 'auto' }
    },
    didParseCell: (data) => {
      if (data.section !== 'body' || perProjectStats.length === 0) return;
      const item = perProjectStats[data.row.index];
      if (!item) return;
      if (data.column.index === 8) {
        if (item.stats.progressPct === 100) {
          data.cell.styles.fillColor = [169, 208, 142];
        } else if (item.stats.progressPct > 0) {
          data.cell.styles.fillColor = [247, 201, 169];
          data.cell.styles.textColor = [124, 45, 18];
        }
      }
      if (data.column.index === 4) {
        if (item.project.status === 'Active') {
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [22, 101, 52];
        } else if (item.project.status === 'Planning') {
          data.cell.styles.fillColor = [254, 243, 199];
          data.cell.styles.textColor = [146, 64, 14];
        }
      }
    }
  });

  // Detailed Project Tracker Pages for Each Active Project
  perProjectStats.forEach(({ project, siteName, stats }, idx) => {
    doc.addPage();

    // Project Header Banner
    doc.setFillColor(17, 48, 35);
    doc.rect(0, 0, pageWidth, 74, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14.5);
    doc.text(`Project ${idx + 1} of ${perProjectStats.length}: ${project.name}`, 28, 27);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(219, 239, 229);
    doc.text(
      `Building: ${siteName}   |   Category: ${project.category}   |   Stage: ${project.status}   |   Target Due: ${project.dueDate}`,
      28,
      44
    );
    doc.text(
      `Tracker Progress: ${stats.progressPct}% (${stats.completedRows} Completed, ${stats.inProgressRows} In Progress, ${stats.notStartedRows} Not Started of ${stats.totalRows} rows)   |   Tasks: ${stats.doneTasks}/${stats.totalTasks} Done`,
      28,
      60
    );

    // Description strip
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    const descLines = doc.splitTextToSize(`Scope Summary: ${project.description || '—'}`, pageWidth - 56);
    doc.text(descLines.slice(0, 2), 28, 88);

    const legendY = descLines.length > 1 ? 108 : 98;
    drawLegendStrip(doc, legendY);

    renderProjectTrackerTable(doc, project, legendY + 18);

    // Optional Task Breakdown & Recent Audit Entries right below if present
    const afterTrackerY = (doc as any).lastAutoTable?.finalY || 260;
    const recentAudits = (project.auditTrail || []).slice(0, 6);
    if (project.tasks.length > 0 || recentAudits.length > 0) {
      let nextY = afterTrackerY + 18;
      if (nextY > pageHeight - 110) {
        doc.addPage();
        nextY = 34;
      }

      if (project.tasks.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(17, 48, 35);
        doc.text(`Assigned Project Tasks (${stats.doneTasks}/${stats.totalTasks} Done)`, 24, nextY);

        autoTable(doc, {
          startY: nextY + 6,
          margin: { left: 24, right: 24, bottom: 32 },
          head: [['Task Title', 'Assignee', 'Team Role', 'Priority', 'Due Date', 'Status']],
          body: project.tasks.map(t => [
            t.title,
            t.assigneeName,
            t.teamRole,
            t.priority,
            t.dueDate,
            t.status
          ]),
          theme: 'striped',
          styles: { fontSize: 7.5, cellPadding: 3.5, textColor: [30, 41, 59] },
          headStyles: { fillColor: [27, 68, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
          columnStyles: {
            0: { cellWidth: 230, fontStyle: 'bold' },
            3: { cellWidth: 60, halign: 'center' },
            4: { cellWidth: 70, halign: 'center' },
            5: { cellWidth: 75, halign: 'center', fontStyle: 'bold' }
          }
        });
        nextY = ((doc as any).lastAutoTable?.finalY || nextY + 40) + 16;
      }

      if (recentAudits.length > 0) {
        if (nextY > pageHeight - 100) {
          doc.addPage();
          nextY = 34;
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(17, 48, 35);
        doc.text('Recent Tracker Updates & Audit Stamps', 24, nextY);

        autoTable(doc, {
          startY: nextY + 6,
          margin: { left: 24, right: 24, bottom: 32 },
          head: [['Date & Time Stamp', 'Team Member', 'Action', 'Details']],
          body: recentAudits.map(a => [a.formattedTimestamp, a.actor, a.action, a.details]),
          theme: 'striped',
          styles: { fontSize: 7.5, cellPadding: 3.5, textColor: [30, 41, 59] },
          headStyles: { fillColor: [27, 68, 50], textColor: [255, 255, 255], fontStyle: 'bold' },
          columnStyles: {
            0: { cellWidth: 115 },
            1: { cellWidth: 110 },
            2: { cellWidth: 130, fontStyle: 'bold' }
          }
        });
      }
    }
  });

  addPageFooters(doc, `EcoLogic Active Projects Progress & Tracker Report · ${scopeLabel}`);

  const safeSlug = scopeLabel
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`ecologic-active-projects-${safeSlug || 'report'}.pdf`);
}
