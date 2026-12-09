import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Plus,
  Users,
  CheckCircle2,
  Calendar,
  MapPin,
  X,
  UserPlus,
  CheckSquare,
  ArrowLeft,
  ArrowRight,
  Clock,
  History,
  Table2,
  Send,
  FileDown,
  Trash2,
  Pencil,
  Maximize2,
  Minimize2,
  GripVertical,
  ChevronUp,
  ChevronDown,
  FileSpreadsheet,
  Upload,
  Download
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useCafmEms } from '../data/cafmEmsStore';
import { cn } from '../lib/utils';
import { exportProjectTrackerToPdf, exportActiveProjectsToPdf } from '../lib/projectTrackerPdf';
import {
  ProjectCategory,
  ProjectTaskStatus,
  TrackerSectionStatus,
  TrackerWeekState,
  ProjectAuditEntry
} from '../types';

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Maintenance',
  'Cleaning',
  'External Contractors',
  'Events',
  'General'
];

interface InlineEditableTextProps {
  value: string;
  onSave: (nextValue: string) => void;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  displayAsBullets?: boolean;
}

function InlineEditableText({
  value,
  onSave,
  multiline = false,
  placeholder = 'Click to edit...',
  className = '',
  inputClassName = '',
  displayAsBullets = false
}: InlineEditableTextProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = () => {
    setEditing(false);
    if (draft.trim() !== value.trim()) {
      onSave(draft);
    }
  };

  if (editing) {
    if (multiline) {
      return (
        <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
          <textarea
            autoFocus
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDraft(value);
                setEditing(false);
              }
            }}
            placeholder={placeholder}
            className={cn(
              'w-full bg-white text-[#113023] border border-[#1B4432] rounded px-2 py-1 text-xs focus:outline-none shadow-sm',
              inputClassName
            )}
          />
          <p className="text-[10px] text-slate-500">Click outside when finished (one bullet per line)</p>
        </div>
      );
    }

    return (
      <input
        type="text"
        autoFocus
        value={draft}
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            setDraft(value);
            setEditing(false);
          }
        }}
        placeholder={placeholder}
        className={cn(
          'w-full bg-white text-[#113023] border border-[#1B4432] rounded px-2 py-1 text-xs focus:outline-none shadow-sm',
          inputClassName
        )}
      />
    );
  }

  if (displayAsBullets) {
    const lines = value
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
    return (
      <div
        onClick={() => setEditing(true)}
        title="Click to edit notes"
        className={cn(
          'group cursor-text rounded px-1.5 py-1 -mx-1.5 hover:bg-black/5 transition-colors',
          className
        )}
      >
        {lines.length > 0 ? (
          <ul className="space-y-1 text-[11px]">
            {lines.map((line, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span>•</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <span className="text-[11px] opacity-55">{placeholder}</span>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={() => setEditing(true)}
      title="Click to edit text"
      className={cn(
        'group cursor-text rounded px-1.5 py-0.5 -mx-1.5 hover:bg-black/5 transition-colors inline-flex items-center gap-1.5 max-w-full',
        className
      )}
    >
      <span className="break-words">{value || <span className="opacity-50">{placeholder}</span>}</span>
      <Pencil size={10} className="opacity-0 group-hover:opacity-60 shrink-0 transition-opacity" />
    </div>
  );
}

export default function ProjectsPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const navigate = useNavigate();
  const {
    sites,
    selectedSiteId,
    setSelectedSiteId,
    engineers,
    projects,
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
    addProjectAuditNote
  } = useCafmEms();

  const [categoryFilter, setCategoryFilter] = useState<'All' | ProjectCategory>('All');
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [addingTaskProjectId, setAddingTaskProjectId] = useState<string | null>(null);
  const [editingMembersProjectId, setEditingMembersProjectId] = useState<string | null>(null);
  const [quoteUploadProjectId, setQuoteUploadProjectId] = useState<string | null>(null);
  const [quoteActionProjectId, setQuoteActionProjectId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Detail View State
  const [detailTab, setDetailTab] = useState<'tracker' | 'audit' | 'tasks'>('tracker');
  const [isTrackerExpanded, setIsTrackerExpanded] = useState(false);
  const [auditFilter, setAuditFilter] = useState<'all' | ProjectAuditEntry['category']>('all');
  const [auditActor, setAuditActor] = useState('Facilities Lead');
  const [auditNoteInput, setAuditNoteInput] = useState('');

  // Drag & Drop Reorder State (Red Headers + Sub-Rows)
  const [dragItem, setDragItem] = useState<
    | { type: 'section'; sectionIndex: number; sectionId: string }
    | { type: 'row'; sectionId: string; rowId: string; rowIndex: number }
    | null
  >(null);
  const [dropTarget, setDropTarget] = useState<
    | { type: 'section'; sectionIndex: number }
    | { type: 'row'; sectionId: string; rowIndex: number }
    | null
  >(null);

  // Add Project Header / Add Row Modal State
  const [showAddSectionModal, setShowAddSectionModal] = useState(false);
  const [modalMode, setModalMode] = useState<'new-header' | 'add-row'>('new-header');
  const [targetSectionId, setTargetSectionId] = useState('');
  const [sectionForm, setSectionForm] = useState({
    leadInitials: 'FL',
    sectionGroup: '',
    title: '',
    duration: '23 Nov - 14 Dec inclusive',
    contractor: '',
    status: 'In Progress' as TrackerSectionStatus,
    notes: 'Works in Progress\nSeparate SOW available on request',
    startWeek: 2,
    endWeek: 5
  });

  // Week Date Cell Editor State
  const [editingCell, setEditingCell] = useState<{
    projectId: string;
    sectionId: string;
    rowId: string;
    weekIndex: number;
    label: string;
    state: TrackerWeekState;
    sectionTitle: string;
    rowTitle: string;
    wcDate: string;
  } | null>(null);

  const [newProject, setNewProject] = useState({
    name: '',
    category: 'Maintenance' as ProjectCategory,
    siteId: 'meridian-tower',
    description: '',
    dueDate: '2026-12-10',
    memberIds: ['eng-1', 'eng-7'] as string[]
  });

  const [newTask, setNewTask] = useState({
    title: '',
    assigneeId: 'eng-1',
    teamRole: 'Maintenance',
    dueDate: '2026-12-05',
    priority: 'Medium' as 'Urgent' | 'High' | 'Medium' | 'Low'
  });

  const [quoteUploadForm, setQuoteUploadForm] = useState({
    docType: 'Quote' as 'Quote' | 'PO',
    reference: '',
    supplier: '',
    amountGbp: '',
    fileName: '',
    fileDataUrl: '',
    status: 'Pending Review' as 'Pending Review' | 'Approved' | 'PO Issued'
  });

  const [quoteActionForm, setQuoteActionForm] = useState({
    assigneeId: 'eng-1',
    supplierHint: '',
    dueDate: '2026-12-05',
    note: ''
  });

  useEffect(() => {
    if (projectId) {
      setDetailTab('tracker');
    }
  }, [projectId]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 5000);
  };

  const activeProject = projectId ? projects.find(p => p.id === projectId) : undefined;

  const filteredProjects = projects.filter(p => {
    if (selectedSiteId !== 'all' && p.siteId !== selectedSiteId) return false;
    if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
    return true;
  });

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    const created = addProject(newProject);
    notify(`Created project "${created.name}" and logged timestamped audit entry.`);
    setShowNewProjectModal(false);
    setNewProject({
      name: '',
      category: 'Maintenance',
      siteId: selectedSiteId === 'all' ? 'meridian-tower' : selectedSiteId,
      description: '',
      dueDate: '2026-12-10',
      memberIds: ['eng-1']
    });
    navigate(`/projects/${created.id}`);
  };

  const handleAddTaskSubmit = (e: React.FormEvent, pId: string) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    addProjectTask(pId, newTask);
    const assignee = engineers.find(en => en.id === newTask.assigneeId);
    notify(`Task added, ${assignee ? assignee.name : 'team member'} notified, and audit trail updated.`);
    setAddingTaskProjectId(null);
    setNewTask({
      title: '',
      assigneeId: 'eng-1',
      teamRole: 'Maintenance',
      dueDate: '2026-12-05',
      priority: 'Medium'
    });
  };

  const handleQuoteFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size <= 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        setQuoteUploadForm(prev => ({
          ...prev,
          fileName: file.name,
          fileDataUrl: typeof reader.result === 'string' ? reader.result : ''
        }));
      };
      reader.readAsDataURL(file);
    } else {
      setQuoteUploadForm(prev => ({
        ...prev,
        fileName: file.name,
        fileDataUrl: ''
      }));
    }
  };

  const handleUploadQuotePoSubmit = (e: React.FormEvent, pId: string) => {
    e.preventDefault();
    if (!quoteUploadForm.reference.trim() || !quoteUploadForm.supplier.trim()) return;
    addProjectQuoteOrPo(pId, {
      docType: quoteUploadForm.docType,
      reference: quoteUploadForm.reference,
      supplier: quoteUploadForm.supplier,
      amountGbp: quoteUploadForm.amountGbp ? Number(quoteUploadForm.amountGbp) : undefined,
      fileName: quoteUploadForm.fileName || undefined,
      fileDataUrl: quoteUploadForm.fileDataUrl || undefined,
      uploadedBy: auditActor,
      status: quoteUploadForm.status
    });
    notify(`${quoteUploadForm.docType} ${quoteUploadForm.reference} uploaded to project.`);
    setQuoteUploadProjectId(null);
    setQuoteUploadForm({
      docType: 'Quote',
      reference: '',
      supplier: '',
      amountGbp: '',
      fileName: '',
      fileDataUrl: '',
      status: 'Pending Review'
    });
  };

  const handleAssignQuoteActionSubmit = (e: React.FormEvent, pId: string) => {
    e.preventDefault();
    assignQuoteAction(pId, {
      assigneeId: quoteActionForm.assigneeId,
      supplierHint: quoteActionForm.supplierHint,
      dueDate: quoteActionForm.dueDate,
      note: quoteActionForm.note,
      actor: auditActor
    });
    const person =
      quoteActionForm.assigneeId === 'head-of-maintenance'
        ? 'Head of Maintenance'
        : engineers.find(en => en.id === quoteActionForm.assigneeId)?.name || 'Team member';
    notify(`Assigned action to ${person} to obtain a quote — added to their Assigned Actions List.`);
    setQuoteActionProjectId(null);
    setQuoteActionForm({
      assigneeId: 'eng-1',
      supplierHint: '',
      dueDate: '2026-12-05',
      note: ''
    });
  };

  const toggleNewProjectMember = (id: string) => {
    setNewProject(prev => ({
      ...prev,
      memberIds: prev.memberIds.includes(id)
        ? prev.memberIds.filter(m => m !== id)
        : [...prev.memberIds, id]
    }));
  };

  const handleCreateTrackerSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !sectionForm.title.trim()) return;

    if (modalMode === 'add-row') {
      const chosenSectionId = targetSectionId || activeProject.trackerSections?.[0]?.id;
      if (!chosenSectionId) return;
      const chosenSection = activeProject.trackerSections?.find(s => s.id === chosenSectionId);
      addProjectTrackerRow(
        activeProject.id,
        chosenSectionId,
        {
          leadInitials: sectionForm.leadInitials,
          title: sectionForm.title,
          duration: sectionForm.duration,
          contractor: sectionForm.contractor,
          status: sectionForm.status,
          notes: sectionForm.notes,
          startWeek: sectionForm.startWeek,
          endWeek: sectionForm.endWeek
        },
        auditActor
      );
      notify(`Added row "${sectionForm.title}" within "${chosenSection?.sectionGroup || 'Header'}".`);
    } else {
      if (!sectionForm.sectionGroup.trim()) return;
      addProjectTrackerSection(activeProject.id, {
        ...sectionForm,
        actor: auditActor
      });
      notify(`Project header "${sectionForm.sectionGroup}" created and date/time stamped in the audit trail.`);
    }

    setShowAddSectionModal(false);
    setModalMode('new-header');
    setSectionForm({
      leadInitials: 'FL',
      sectionGroup: '',
      title: '',
      duration: '23 Nov - 14 Dec inclusive',
      contractor: '',
      status: 'In Progress',
      notes: 'Works in Progress\nSeparate SOW available on request',
      startWeek: 2,
      endWeek: 5
    });
  };

  const handleApplyCellState = (nextState: TrackerWeekState) => {
    if (!editingCell) return;
    updateProjectTrackerWeekCell(
      editingCell.projectId,
      editingCell.sectionId,
      editingCell.rowId,
      editingCell.weekIndex,
      editingCell.label,
      nextState,
      auditActor
    );
    const colourName =
      nextState === 'active'
        ? 'In Progress (Amber)'
        : nextState === 'completed'
        ? 'Complete (Green)'
        : nextState === 'blocked'
        ? 'Not Scheduled (Grey)'
        : 'Cleared';
    notify(`Week ${editingCell.weekIndex} (${editingCell.wcDate}) set to ${colourName} and logged.`);
    setEditingCell(null);
  };

  const handleSaveWeekCell = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCell) return;
    updateProjectTrackerWeekCell(
      editingCell.projectId,
      editingCell.sectionId,
      editingCell.rowId,
      editingCell.weekIndex,
      editingCell.label,
      editingCell.state,
      auditActor
    );
    notify(`Week ${editingCell.weekIndex} updated and logged in audit trail.`);
    setEditingCell(null);
  };

  const handleAddAuditNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !auditNoteInput.trim()) return;
    addProjectAuditNote(activeProject.id, auditNoteInput, auditActor);
    setAuditNoteInput('');
    notify('Date and time stamped note added to project audit trail.');
  };

  // =========================================================================
  // INDIVIDUAL PROJECT DETAIL VIEW (TRACKER + DATE/TIME AUDIT TRAIL + TASKS)
  // =========================================================================
  if (projectId && activeProject) {
    const siteName = sites.find(s => s.id === activeProject.siteId)?.name || 'Main Building';
    const trackerWeeks = activeProject.trackerWeeks || [
      { weekIndex: 1, weekLabel: 'Week 1', wcDate: 'W/C 16 Nov' },
      { weekIndex: 2, weekLabel: 'Week 2', wcDate: 'W/C 23 Nov' },
      { weekIndex: 3, weekLabel: 'Week 3', wcDate: 'W/C 30 Nov' },
      { weekIndex: 4, weekLabel: 'Week 4', wcDate: 'W/C 7 Dec' },
      { weekIndex: 5, weekLabel: 'Week 5', wcDate: 'W/C 14 Dec' },
      { weekIndex: 6, weekLabel: 'Week 6', wcDate: 'W/C 21 Dec' },
      { weekIndex: 7, weekLabel: 'Week 7', wcDate: 'W/C 28 Dec' },
      { weekIndex: 8, weekLabel: 'Week 8', wcDate: 'W/C 4 Jan' }
    ];
    const sections = activeProject.trackerSections || [];
    const allRows = sections.flatMap(s => s.rows);
    const completedRowsCount = allRows.filter(r => r.status === 'Completed').length;
    const auditEntries = activeProject.auditTrail || [];
    const filteredAuditEntries =
      auditFilter === 'all' ? auditEntries : auditEntries.filter(a => a.category === auditFilter);
    const members = engineers.filter(e => activeProject.memberIds.includes(e.id));
    const doneTasksCount = activeProject.tasks.filter(t => t.status === 'Done').length;

    const handleExportPdf = () => {
      exportProjectTrackerToPdf(activeProject, siteName);
      notify(`Exported "${activeProject.name}" tracker & audit trail as PDF.`);
    };

    const renderTrackerTable = (stickyHeader = false) => (
      <table className="w-full border-collapse text-xs min-w-[1220px]">
        <thead className={stickyHeader ? 'sticky top-0 z-10 shadow-sm' : undefined}>
          <tr className="bg-slate-100 text-[#113023] border-b border-slate-300">
            <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 text-center font-bold w-20 bg-slate-100">
              Estates / Project Lead
            </th>
            <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 text-left font-bold min-w-[210px] bg-slate-100">
              Project
            </th>
            <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 text-center font-bold w-36 bg-slate-100">
              Project Duration
            </th>
            <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 text-center font-bold w-40 bg-slate-100">
              Contractor
            </th>
            {trackerWeeks.map(w => (
              <th key={w.weekIndex} className="border-r border-slate-300 px-1.5 py-1.5 text-center font-bold w-22 bg-slate-100">
                <InlineEditableText
                  value={w.weekLabel}
                  onSave={(val) => {
                    updateProjectTrackerWeekHeader(
                      activeProject.id,
                      w.weekIndex,
                      val.trim() || w.weekLabel,
                      w.wcDate,
                      auditActor
                    );
                  }}
                  className="justify-center font-bold"
                  inputClassName="text-center font-bold"
                />
              </th>
            ))}
            <th rowSpan={2} className="border-r border-slate-300 px-2.5 py-2 text-center font-bold w-32 leading-tight bg-slate-100">
              <span className="block text-emerald-700">Completed Green</span>
              <span className="block text-amber-700 mt-0.5">In progress amber</span>
            </th>
            <th rowSpan={2} className="border-r border-slate-300 px-3 py-2.5 text-left font-bold min-w-[210px] bg-slate-100">
              Notes and overview information
            </th>
            <th rowSpan={2} className="px-2.5 py-2.5 text-center font-bold w-32 bg-slate-100">
              Actions
            </th>
          </tr>
          <tr className="bg-slate-50 text-slate-600 border-b border-slate-300 text-[11px]">
            {trackerWeeks.map(w => (
              <th key={w.weekIndex} className="border-r border-slate-300 px-1 py-1 text-center font-medium bg-slate-50">
                <InlineEditableText
                  value={w.wcDate}
                  onSave={(val) => {
                    updateProjectTrackerWeekHeader(
                      activeProject.id,
                      w.weekIndex,
                      w.weekLabel,
                      val.trim() || w.wcDate,
                      auditActor
                    );
                  }}
                  className="justify-center text-[11px]"
                  inputClassName="text-center text-[11px]"
                />
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {sections.length === 0 ? (
            <tr>
              <td colSpan={7 + trackerWeeks.length} className="px-6 py-12 text-center text-slate-500">
                No project headers yet. Click <strong>Add Project Header</strong> above to create your first header and row.
              </td>
            </tr>
          ) : (
            sections.map((sec, secIdx) => {
              const isSectionDropTarget =
                dropTarget?.type === 'section' && dropTarget.sectionIndex === secIdx;

              return (
                <React.Fragment key={sec.id}>
                  {/* Red Project Header Banner: Movable (Drag / Up & Down) + Inline Rename + "+ Add Row" within this header */}
                  <tr
                    onDragOver={(e) => {
                      if (!dragItem) return;
                      e.preventDefault();
                      setDropTarget({ type: 'section', sectionIndex: secIdx });
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (!dragItem) return;
                      if (dragItem.type === 'section' && dragItem.sectionIndex !== secIdx) {
                        moveProjectTrackerSection(activeProject.id, dragItem.sectionIndex, secIdx, auditActor);
                        notify(`Moved project header "${sec.sectionGroup}" order and stamped in audit trail.`);
                      } else if (dragItem.type === 'row') {
                        moveProjectTrackerRow(
                          activeProject.id,
                          dragItem.sectionId,
                          dragItem.rowId,
                          sec.id,
                          0,
                          auditActor
                        );
                        notify(`Moved row into "${sec.sectionGroup}" and logged in audit trail.`);
                      }
                      setDragItem(null);
                      setDropTarget(null);
                    }}
                    className={cn(
                      'border-b border-slate-300 bg-[#DC2626] text-white transition-all',
                      isSectionDropTarget && 'ring-2 ring-inset ring-amber-300'
                    )}
                  >
                    <td className="border-r border-red-700 px-1.5 py-2 text-center font-bold text-[10px] uppercase tracking-wider bg-[#B91C1C]">
                      <div className="flex items-center justify-center gap-0.5">
                        <span
                          draggable
                          onDragStart={(e) => {
                            const tr = e.currentTarget.closest('tr');
                            if (tr) e.dataTransfer.setDragImage(tr, 24, 16);
                            e.dataTransfer.effectAllowed = 'move';
                            setDragItem({ type: 'section', sectionIndex: secIdx, sectionId: sec.id });
                          }}
                          onDragEnd={() => {
                            setDragItem(null);
                            setDropTarget(null);
                          }}
                          title="Drag to reorder red project header"
                          className="p-0.5 rounded hover:bg-white/20 cursor-grab active:cursor-grabbing text-white/85 hover:text-white"
                        >
                          <GripVertical size={13} />
                        </span>
                        <button
                          type="button"
                          disabled={secIdx === 0}
                          onClick={() => {
                            moveProjectTrackerSection(activeProject.id, secIdx, secIdx - 1, auditActor);
                            notify(`Moved "${sec.sectionGroup}" up.`);
                          }}
                          title="Move red header up"
                          className="p-0.5 rounded hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronUp size={12} />
                        </button>
                        <button
                          type="button"
                          disabled={secIdx === sections.length - 1}
                          onClick={() => {
                            moveProjectTrackerSection(activeProject.id, secIdx, secIdx + 1, auditActor);
                            notify(`Moved "${sec.sectionGroup}" down.`);
                          }}
                          title="Move red header down"
                          className="p-0.5 rounded hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ChevronDown size={12} />
                        </button>
                      </div>
                    </td>

                    <td colSpan={4 + trackerWeeks.length} className="px-3 py-2 font-bold border-r border-red-700">
                      <div className="flex flex-wrap items-center gap-3">
                        <InlineEditableText
                          value={sec.sectionGroup}
                          onSave={(val) => {
                            updateProjectTrackerGroupName(activeProject.id, sec.id, val, auditActor);
                            notify('Project header renamed and stamped in audit trail.');
                          }}
                          className="text-white hover:bg-white/15 font-bold text-xs"
                          inputClassName="text-xs font-bold max-w-sm"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addProjectTrackerRow(activeProject.id, sec.id, undefined, auditActor);
                            notify(`Added new row within "${sec.sectionGroup}". Click any field to edit.`);
                          }}
                          title={`Add a new row within "${sec.sectionGroup}"`}
                          className="px-2.5 py-1 rounded bg-white text-[#DC2626] hover:bg-emerald-50 text-[11px] font-bold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer shadow-sm"
                        >
                          <Plus size={12} />
                          <span>Add Row</span>
                        </button>
                      </div>
                    </td>
                    <td colSpan={2} className="px-3 py-2 text-right text-[10px] text-white/90">
                      <div className="inline-flex items-center justify-end gap-2">
                        <span>
                          {sec.rows.length} {sec.rows.length === 1 ? 'row' : 'rows'} in header
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            deleteProjectTrackerSection(activeProject.id, sec.id, auditActor);
                            notify(`Removed project header "${sec.sectionGroup}".`);
                          }}
                          title="Delete this red header"
                          className="p-1 rounded hover:bg-white/20 text-white/75 hover:text-white cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Empty state row if all rows were removed from this header */}
                  {sec.rows.length === 0 && (
                    <tr className="bg-slate-50 border-b-2 border-slate-400">
                      <td colSpan={7 + trackerWeeks.length} className="px-4 py-3 text-center text-slate-500 text-xs">
                        No rows in <strong>{sec.sectionGroup}</strong> yet.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            addProjectTrackerRow(activeProject.id, sec.id, undefined, auditActor);
                            notify(`Added new row within "${sec.sectionGroup}".`);
                          }}
                          className="text-[#1B4432] font-bold underline cursor-pointer ml-1"
                        >
                          + Add Row within this header
                        </button>
                      </td>
                    </tr>
                  )}

                  {/* Every Sub-Row under this Project Header (Movable + Editable) */}
                  {sec.rows.map((row, rowIdx) => {
                    const isCompleted = row.status === 'Completed';
                    const isInProgress = row.status === 'In Progress';
                    const rowBg = isCompleted ? 'bg-[#C6DFB8]' : 'bg-white';
                    const isRowDropTarget =
                      dropTarget?.type === 'row' &&
                      dropTarget.sectionId === sec.id &&
                      dropTarget.rowIndex === rowIdx;

                    return (
                      <tr
                        key={row.id}
                        onDragOver={(e) => {
                          if (dragItem?.type !== 'row') return;
                          e.preventDefault();
                          setDropTarget({ type: 'row', sectionId: sec.id, rowIndex: rowIdx });
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragItem?.type !== 'row') return;
                          moveProjectTrackerRow(
                            activeProject.id,
                            dragItem.sectionId,
                            dragItem.rowId,
                            sec.id,
                            rowIdx,
                            auditActor
                          );
                          notify(`Reordered row "${row.title}" and stamped in audit trail.`);
                          setDragItem(null);
                          setDropTarget(null);
                        }}
                        className={cn(
                          'transition-colors',
                          rowIdx === sec.rows.length - 1 ? 'border-b-2 border-slate-400' : 'border-b border-slate-300',
                          rowBg,
                          isRowDropTarget && 'ring-2 ring-inset ring-emerald-600 bg-emerald-50'
                        )}
                      >
                        {/* Reorder Handle + Lead Initials (editable) */}
                        <td className={cn('border-r border-slate-300 px-1.5 py-2.5 text-center font-bold align-middle', rowBg)}>
                          <div className="flex items-center justify-center gap-1">
                            <div className="flex flex-col items-center text-slate-400">
                              <button
                                type="button"
                                disabled={rowIdx === 0}
                                onClick={() => {
                                  moveProjectTrackerRow(activeProject.id, sec.id, row.id, sec.id, rowIdx - 1, auditActor);
                                  notify(`Moved "${row.title}" up within "${sec.sectionGroup}".`);
                                }}
                                title="Move row up"
                                className="hover:text-[#113023] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer leading-none"
                              >
                                <ChevronUp size={11} />
                              </button>
                              <span
                                draggable
                                onDragStart={(e) => {
                                  const tr = e.currentTarget.closest('tr');
                                  if (tr) e.dataTransfer.setDragImage(tr, 24, 20);
                                  e.dataTransfer.effectAllowed = 'move';
                                  setDragItem({ type: 'row', sectionId: sec.id, rowId: row.id, rowIndex: rowIdx });
                                }}
                                onDragEnd={() => {
                                  setDragItem(null);
                                  setDropTarget(null);
                                }}
                                title="Drag to reorder sub-row"
                                className="cursor-grab active:cursor-grabbing hover:text-[#113023] py-0.5"
                              >
                                <GripVertical size={12} />
                              </span>
                              <button
                                type="button"
                                disabled={rowIdx === sec.rows.length - 1}
                                onClick={() => {
                                  moveProjectTrackerRow(activeProject.id, sec.id, row.id, sec.id, rowIdx + 1, auditActor);
                                  notify(`Moved "${row.title}" down within "${sec.sectionGroup}".`);
                                }}
                                title="Move row down"
                                className="hover:text-[#113023] disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer leading-none"
                              >
                                <ChevronDown size={11} />
                              </button>
                            </div>

                            <InlineEditableText
                              value={row.leadInitials}
                              onSave={(val) => {
                                updateProjectTrackerRowDetails(
                                  activeProject.id,
                                  sec.id,
                                  row.id,
                                  { leadInitials: val.trim().toUpperCase().slice(0, 4) || 'FL' },
                                  auditActor
                                );
                              }}
                              className="justify-center font-bold text-sm"
                              inputClassName="text-center font-bold uppercase w-12"
                            />
                          </div>
                        </td>

                        {/* Scope / Row Title (editable) */}
                        <td className="border-r border-slate-300 px-3 py-3 font-medium align-middle">
                          <InlineEditableText
                            value={row.title}
                            onSave={(val) => {
                              if (!val.trim()) return;
                              updateProjectTrackerRowDetails(
                                activeProject.id,
                                sec.id,
                                row.id,
                                { title: val.trim() },
                                auditActor
                              );
                            }}
                            placeholder="Enter workstream description..."
                          />
                        </td>

                        {/* Project Duration (editable) */}
                        <td className="border-r border-slate-300 px-3 py-3 text-center align-middle">
                          <InlineEditableText
                            value={row.duration}
                            onSave={(val) => {
                              updateProjectTrackerRowDetails(
                                activeProject.id,
                                sec.id,
                                row.id,
                                { duration: val.trim() || 'TBD' },
                                auditActor
                              );
                            }}
                            className="justify-center"
                            inputClassName="text-center"
                          />
                        </td>

                        {/* Contractor (editable) */}
                        <td className="border-r border-slate-300 px-3 py-3 text-center align-middle">
                          <InlineEditableText
                            value={row.contractor}
                            onSave={(val) => {
                              updateProjectTrackerRowDetails(
                                activeProject.id,
                                sec.id,
                                row.id,
                                { contractor: val.trim() || 'Internal Team' },
                                auditActor
                              );
                            }}
                            className="justify-center"
                            inputClassName="text-center"
                          />
                        </td>

                        {/* Individual Date/Week Cells — ALWAYS reflect cell.state colour */}
                        {trackerWeeks.map(w => {
                          const cell = row.weekCells.find(c => c.weekIndex === w.weekIndex) || {
                            weekIndex: w.weekIndex,
                            label: '',
                            state: isCompleted ? ('completed' as TrackerWeekState) : ('empty' as TrackerWeekState)
                          };

                          let cellBg = isCompleted ? 'bg-[#C6DFB8]' : 'bg-white text-slate-700';
                          if (cell.state === 'completed') {
                            cellBg = 'bg-[#A9D08E] text-[#113023] font-bold';
                          } else if (cell.state === 'active') {
                            cellBg = 'bg-[#F7C9A9] text-[#7C2D12] font-medium';
                          } else if (cell.state === 'blocked') {
                            cellBg = 'bg-[#9CA3AF] text-white';
                          }

                          return (
                            <td
                              key={w.weekIndex}
                              onClick={() =>
                                setEditingCell({
                                  projectId: activeProject.id,
                                  sectionId: sec.id,
                                  rowId: row.id,
                                  weekIndex: w.weekIndex,
                                  label: cell.label,
                                  state: cell.state,
                                  sectionTitle: sec.sectionGroup,
                                  rowTitle: row.title,
                                  wcDate: w.wcDate
                                })
                              }
                              title="Click to edit text and set In Progress (Amber) or Complete (Green)"
                              className={cn(
                                'border-r border-slate-300 px-1.5 py-3 text-center align-middle cursor-pointer hover:ring-2 hover:ring-inset hover:ring-[#1B4432] transition-colors',
                                cellBg
                              )}
                            >
                              {cell.label || <span className="opacity-25 text-[10px]">+</span>}
                            </td>
                          );
                        })}

                        {/* Status Selector Cell (Green if Completed, Amber if In Progress) */}
                        <td
                          className={cn(
                            'border-r border-slate-300 px-2 py-2.5 text-center font-bold align-middle transition-colors',
                            isCompleted
                              ? 'bg-[#A9D08E] text-[#113023]'
                              : isInProgress
                              ? 'bg-[#F7C9A9] text-[#7C2D12]'
                              : 'bg-slate-100 text-slate-700'
                          )}
                        >
                          <select
                            value={row.status}
                            onChange={(e) => {
                              const nextStatus = e.target.value as TrackerSectionStatus;
                              updateProjectTrackerRowStatus(activeProject.id, sec.id, row.id, nextStatus, auditActor);
                              notify(
                                nextStatus === 'Completed'
                                  ? `"${row.title}" marked Completed — row turned green and logged.`
                                  : `"${row.title}" set to ${nextStatus} and logged.`
                              );
                            }}
                            aria-label={`Status for ${row.title}`}
                            className="w-full bg-transparent text-center font-bold text-[11px] focus:outline-none cursor-pointer"
                          >
                            <option value="Not Started" className="bg-white text-slate-800">Not Started</option>
                            <option value="In Progress" className="bg-white text-amber-800">In Progress</option>
                            <option value="Completed" className="bg-white text-emerald-800">Completed</option>
                          </select>
                          {isCompleted && row.completedAt && (
                            <span className="block text-[9px] font-normal text-[#113023]/75 mt-0.5 tabular-nums">
                              {row.completedAt}
                            </span>
                          )}
                        </td>

                        {/* Notes Cell (editable multiline bullets) */}
                        <td className="border-r border-slate-300 px-3 py-3 align-middle">
                          <InlineEditableText
                            value={row.notes.join('\n')}
                            multiline={true}
                            displayAsBullets={true}
                            placeholder="Click to add bullet notes..."
                            onSave={(val) => {
                              const nextNotes = val
                                .split('\n')
                                .map(l => l.trim())
                                .filter(Boolean);
                              updateProjectTrackerRowDetails(
                                activeProject.id,
                                sec.id,
                                row.id,
                                { notes: nextNotes },
                                auditActor
                              );
                            }}
                          />
                        </td>

                        {/* Row Action Buttons */}
                        <td className="px-2 py-2.5 text-center align-middle">
                          <div className="flex flex-col gap-1.5">
                            {!isCompleted ? (
                              <button
                                type="button"
                                onClick={() => {
                                  updateProjectTrackerRowStatus(activeProject.id, sec.id, row.id, 'Completed', auditActor);
                                  notify(`"${row.title}" completed — row turned green and logged in audit trail.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#1B4432] hover:bg-[#22C55E] text-white text-[10px] font-bold transition-all cursor-pointer"
                              >
                                Mark Complete
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  updateProjectTrackerRowStatus(activeProject.id, sec.id, row.id, 'In Progress', auditActor);
                                  notify(`"${row.title}" reopened to In Progress.`);
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-amber-50 text-[#113023] text-[10px] font-bold transition-all cursor-pointer"
                              >
                                Reopen Row
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                deleteProjectTrackerRow(activeProject.id, sec.id, row.id, auditActor);
                                notify(`Removed row "${row.title}" and recorded in audit trail.`);
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-600 hover:text-red-600 text-[10px] font-medium flex items-center justify-center gap-1 cursor-pointer transition-colors"
                            >
                              <Trash2 size={10} />
                              <span>Remove</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    );

    return (
      <div className="min-h-screen dashboard-theme flex">
        <Sidebar />

        <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
          <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
            <div className="flex items-center space-x-3 min-w-0">
              <Link
                to="/projects"
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-accent/80 hover:text-white text-xs flex items-center gap-1.5 transition-all shrink-0"
              >
                <ArrowLeft size={14} />
                <span>All Projects</span>
              </Link>
              <span className="text-accent/25">/</span>
              <h2 className="text-base font-medium text-accent truncate">
                {activeProject.name}
              </h2>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleExportPdf}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white text-accent hover:text-brand-dark border border-white/15 text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FileDown size={14} />
                <span>Export PDF</span>
              </button>
            </div>
          </header>

          <main className="p-4 md:p-8 space-y-6">
            {toastMsg && (
              <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs font-medium">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span>{toastMsg}</span>
                </div>
                <button onClick={() => setToastMsg(null)} className="text-xs font-bold text-emerald-300 hover:text-white">
                  Dismiss
                </button>
              </div>
            )}

            {/* Mobile Top Controls */}
            <div className="lg:hidden flex flex-wrap items-center justify-between gap-2">
              <Link
                to="/projects"
                className="px-3 py-2 rounded-xl bg-brand-card border border-white/10 text-accent text-xs flex items-center gap-1.5"
              >
                <ArrowLeft size={14} />
                <span>Projects</span>
              </Link>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-accent text-xs font-bold flex items-center gap-1.5"
                >
                  <FileDown size={14} />
                  <span>Export PDF</span>
                </button>
              </div>
            </div>

            {/* Project Detail Header Card (Editable Title & Description) */}
            <div className="bg-brand-sidebar/50 border border-white/10 rounded-[2rem] p-6 md:p-8 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
                <div className="space-y-2 flex-grow min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={cn(
                      "px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                      activeProject.category === 'Maintenance' ? "bg-amber-500/15 text-amber-300" :
                      activeProject.category === 'Cleaning' ? "bg-sky-500/15 text-sky-300" :
                      activeProject.category === 'External Contractors' ? "bg-purple-500/15 text-purple-300" :
                      "bg-emerald-500/15 text-emerald-300"
                    )}>
                      {activeProject.category}
                    </span>
                    <span className="text-xs text-accent/65 flex items-center gap-1">
                      <MapPin size={12} className="text-gold" /> {siteName}
                    </span>
                    <span className="text-xs text-accent/65 flex items-center gap-1">
                      <Calendar size={12} className="text-gold" /> Due {activeProject.dueDate}
                    </span>
                  </div>

                  <div className="text-2xl md:text-3xl font-medium text-accent">
                    <InlineEditableText
                      value={activeProject.name}
                      onSave={(val) => {
                        if (!val.trim()) return;
                        updateProjectInfo(activeProject.id, { name: val.trim() }, auditActor);
                        notify('Project title updated and stamped in audit trail.');
                      }}
                      className="hover:bg-white/10"
                      inputClassName="text-xl font-medium"
                    />
                  </div>
                  <div className="text-xs md:text-sm text-accent/65 max-w-3xl">
                    <InlineEditableText
                      value={activeProject.description}
                      onSave={(val) => {
                        updateProjectInfo(activeProject.id, { description: val.trim() }, auditActor);
                        notify('Project description updated and stamped in audit trail.');
                      }}
                      className="hover:bg-white/10"
                    />
                  </div>
                </div>

                {/* Progress KPIs */}
                <div className="grid grid-cols-3 gap-3 shrink-0">
                  <div className="bg-brand-card border border-white/10 rounded-2xl px-4 py-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-accent/50">Rows Green</p>
                    <p className="text-xl font-bold text-emerald-400 tabular-nums mt-0.5">
                      {completedRowsCount}/{allRows.length}
                    </p>
                  </div>
                  <div className="bg-brand-card border border-white/10 rounded-2xl px-4 py-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-accent/50">Tasks Done</p>
                    <p className="text-xl font-bold text-gold tabular-nums mt-0.5">
                      {doneTasksCount}/{activeProject.tasks.length}
                    </p>
                  </div>
                  <div className="bg-brand-card border border-white/10 rounded-2xl px-4 py-3 text-center">
                    <p className="text-[10px] uppercase tracking-wider text-accent/50">Audit Logs</p>
                    <p className="text-xl font-bold text-sky-300 tabular-nums mt-0.5">
                      {auditEntries.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Sub-Navigation Tabs + Export PDF right at top */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setDetailTab('tracker')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer",
                      detailTab === 'tracker'
                        ? "bg-[#22C55E] text-white shadow-md"
                        : "bg-brand-card text-accent/75 hover:text-white border border-white/10"
                    )}
                  >
                    <Table2 size={14} />
                    <span>Project Tracker ({allRows.length} rows)</span>
                  </button>
                  <button
                    onClick={() => setDetailTab('audit')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer",
                      detailTab === 'audit'
                        ? "bg-gold text-brand-dark shadow-md"
                        : "bg-brand-card text-accent/75 hover:text-white border border-white/10"
                    )}
                  >
                    <History size={14} />
                    <span>Date &amp; Time Audit Trail ({auditEntries.length})</span>
                  </button>
                  <button
                    onClick={() => setDetailTab('tasks')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer",
                      detailTab === 'tasks'
                        ? "bg-white text-brand-dark shadow-md"
                        : "bg-brand-card text-accent/75 hover:text-white border border-white/10"
                    )}
                  >
                    <CheckSquare size={14} />
                    <span>Tasks &amp; Team ({activeProject.tasks.length})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="px-4 py-2 rounded-xl bg-[#1B4432] hover:bg-white text-white hover:text-[#113023] border border-[#52B788]/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileDown size={14} />
                  <span>Export as PDF</span>
                </button>
              </div>
            </div>

            {/* TAB 1: SPREADSHEET-STYLE PROJECT TRACKER */}
            {detailTab === 'tracker' && (
              <div className="space-y-6">
                {/* Legend & Quick Controls */}
                <div className="bg-brand-card border border-white/10 rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <span className="text-accent/70 font-medium">Click any text to edit · Click any date cell to set colour:</span>
                    <span className="inline-flex items-center gap-1.5 text-emerald-300">
                      <span className="w-3.5 h-3.5 rounded bg-[#A9D08E] border border-emerald-500 inline-block" />
                      Complete (Green)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-amber-200">
                      <span className="w-3.5 h-3.5 rounded bg-[#F7C9A9] border border-amber-400 inline-block" />
                      In progress (Amber)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-slate-300">
                      <span className="w-3.5 h-3.5 rounded bg-[#9CA3AF] border border-slate-500 inline-block" />
                      Not scheduled (Grey)
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsTrackerExpanded(true)}
                      className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white text-accent hover:text-[#113023] border border-white/15 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Maximize2 size={14} />
                      <span>Expand Full View</span>
                    </button>
                    {sections.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalMode('add-row');
                          setTargetSectionId(sections[0]?.id || '');
                          setShowAddSectionModal(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#1B4432] hover:bg-white text-white hover:text-[#113023] border border-[#52B788]/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Plus size={14} />
                        <span>Add Row to Header</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setModalMode('new-header');
                        setShowAddSectionModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Add Project Header</span>
                    </button>
                  </div>
                </div>

                {/* Crisp Spreadsheet Tracker Grid */}
                <div className="bg-white text-[#113023] rounded-2xl border border-[#B3D9C4] shadow-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    {renderTrackerTable(false)}
                  </div>
                </div>

                {/* Quick Audit Preview Strip below Tracker */}
                <div className="bg-brand-card border border-white/10 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gold flex items-center gap-1.5">
                      <Clock size={12} /> Latest Date &amp; Time Stamped Activity
                    </p>
                    {auditEntries[0] ? (
                      <p className="text-xs text-accent">
                        <span className="font-mono text-emerald-300 mr-2">{auditEntries[0].formattedTimestamp}</span>
                        <strong>{auditEntries[0].actor}</strong> — {auditEntries[0].action}: {auditEntries[0].details}
                      </p>
                    ) : (
                      <p className="text-xs text-accent/55">No audit entries yet.</p>
                    )}
                  </div>
                  <button
                    onClick={() => setDetailTab('audit')}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-gold hover:text-brand-dark text-accent text-xs font-bold transition-all shrink-0 cursor-pointer"
                  >
                    Open Full Audit Trail ({auditEntries.length}) →
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: DATE & TIME STAMPED AUDIT TRAIL */}
            {detailTab === 'audit' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddAuditNoteSubmit}
                  className="bg-brand-card border border-white/10 rounded-2xl p-5 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-gold flex items-center gap-1.5">
                      <History size={14} /> Log Date &amp; Time Stamped Audit Note
                    </span>
                    <span className="text-[11px] text-accent/50">Recorded with exact date &amp; time</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={auditActor}
                      onChange={(e) => setAuditActor(e.target.value)}
                      placeholder="Your name / role"
                      className="bg-brand-sidebar border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      value={auditNoteInput}
                      onChange={(e) => setAuditNoteInput(e.target.value)}
                      placeholder="Add site check, contractor sign-off, or SOW update..."
                      className="md:col-span-2 bg-brand-sidebar border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] rounded-xl px-4 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Send size={13} />
                      <span>Stamp &amp; Log Note</span>
                    </button>
                  </div>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all', label: 'All Activity' },
                    { id: 'tracker', label: 'Project Tracker' },
                    { id: 'task', label: 'Tasks' },
                    { id: 'member', label: 'Members' },
                    { id: 'note', label: 'Manual Notes' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setAuditFilter(f.id as any)}
                      className={cn(
                        "px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                        auditFilter === f.id
                          ? "bg-gold text-brand-dark"
                          : "bg-brand-card border border-white/10 text-accent/70 hover:text-white"
                      )}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="bg-brand-card border border-white/10 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-brand-sidebar/60 text-[10px] uppercase tracking-wider text-accent/55">
                          <th className="py-3.5 px-5">Date &amp; Time Stamp</th>
                          <th className="py-3.5 px-4">Team Member</th>
                          <th className="py-3.5 px-4">Action</th>
                          <th className="py-3.5 px-5">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {filteredAuditEntries.map(entry => (
                          <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                            <td className="py-3.5 px-5 font-mono text-[11px] text-emerald-300 whitespace-nowrap tabular-nums">
                              <span className="inline-flex items-center gap-1.5">
                                <Clock size={12} className="text-emerald-400 shrink-0" />
                                {entry.formattedTimestamp}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-medium text-accent whitespace-nowrap">
                              {entry.actor}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className={cn(
                                "px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                                entry.action.includes('Completed')
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : entry.category === 'tracker'
                                  ? "bg-amber-500/20 text-amber-300"
                                  : entry.category === 'task'
                                  ? "bg-sky-500/20 text-sky-300"
                                  : "bg-white/10 text-accent/80"
                              )}>
                                {entry.action}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 text-accent/80 leading-relaxed">
                              {entry.details}
                            </td>
                          </tr>
                        ))}
                        {filteredAuditEntries.length === 0 && (
                          <tr>
                            <td colSpan={4} className="py-10 text-center text-accent/45">
                              No audit trail entries match this filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: TASKS & MEMBERS INSIDE PROJECT */}
            {detailTab === 'tasks' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-brand-card border border-white/10 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-gold flex items-center gap-2">
                      <Users size={15} /> Project Members ({members.length})
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {engineers.map(eng => {
                      const active = activeProject.memberIds.includes(eng.id);
                      return (
                        <button
                          key={eng.id}
                          type="button"
                          onClick={() => {
                            toggleProjectMember(activeProject.id, eng.id);
                            notify(
                              active
                                ? `${eng.name} removed and logged in audit trail.`
                                : `${eng.name} added, notified, and logged in audit trail.`
                            );
                          }}
                          className={cn(
                            "w-full px-3.5 py-2.5 rounded-xl text-xs text-left border transition-all flex items-center justify-between cursor-pointer",
                            active
                              ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-200 font-medium"
                              : "bg-brand-sidebar/40 border-white/5 text-accent/60 hover:text-accent"
                          )}
                        >
                          <span>{eng.name} · <span className="opacity-70">{eng.trade}</span></span>
                          <span className="text-[10px] font-bold uppercase">
                            {active ? 'Assigned' : '+ Add'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-2 bg-brand-card border border-white/10 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-accent flex items-center gap-2">
                      <CheckSquare size={15} className="text-gold" /> Project Tasks ({activeProject.tasks.length})
                    </h3>
                    <button
                      onClick={() => setAddingTaskProjectId(addingTaskProjectId === activeProject.id ? null : activeProject.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-gold text-brand-dark text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus size={13} />
                      <span>Add Task</span>
                    </button>
                  </div>

                  {addingTaskProjectId === activeProject.id && (
                    <form
                      onSubmit={(e) => handleAddTaskSubmit(e, activeProject.id)}
                      className="p-4 bg-brand-sidebar rounded-2xl border border-gold/30 space-y-3"
                    >
                      <input
                        type="text"
                        required
                        placeholder="Task description..."
                        value={newTask.title}
                        onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                        className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2 text-xs text-accent focus:outline-none"
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <select
                          value={newTask.assigneeId}
                          onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                          className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                        >
                          {engineers.map(eng => (
                            <option key={eng.id} value={eng.id}>{eng.name}</option>
                          ))}
                        </select>
                        <select
                          value={newTask.teamRole}
                          onChange={(e) => setNewTask({ ...newTask, teamRole: e.target.value })}
                          className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                        >
                          <option value="Maintenance">Maintenance</option>
                          <option value="Cleaning">Cleaning</option>
                          <option value="External Contractors">External Contractors</option>
                          <option value="Events">Events</option>
                        </select>
                        <input
                          type="date"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                          className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                        />
                        <button type="submit" className="bg-gold text-brand-dark rounded-xl px-3 py-2 text-xs font-bold hover:bg-white cursor-pointer">
                          Save &amp; Stamp
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-2.5">
                    {activeProject.tasks.map(task => (
                      <div
                        key={task.id}
                        className="p-4 bg-brand-sidebar/40 border border-white/5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className={cn("text-xs font-medium text-accent", task.status === 'Done' && "line-through text-accent/45")}>
                            {task.title}
                          </p>
                          <p className="text-[11px] text-accent/55">
                            Assigned to <strong className="text-accent/85">{task.assigneeName}</strong> ({task.teamRole}) · Due {task.dueDate}
                          </p>
                        </div>
                        <select
                          value={task.status}
                          onChange={(e) => {
                            updateProjectTaskStatus(activeProject.id, task.id, e.target.value as ProjectTaskStatus);
                            notify(`Task status updated and logged with timestamp.`);
                          }}
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-[11px] font-bold border focus:outline-none cursor-pointer",
                            task.status === 'Done' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" :
                            task.status === 'In Progress' ? "bg-gold/15 border-gold/30 text-gold" :
                            "bg-brand-dark/60 border-white/10 text-accent/80"
                          )}
                        >
                          <option value="To Do" className="bg-brand-sidebar text-accent">To Do</option>
                          <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                          <option value="Done" className="bg-brand-sidebar text-accent">Done</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Full-Size Expanded Tracker View Overlay */}
        {isTrackerExpanded && (
          <div className="fixed inset-0 z-50 bg-[#0B1F17] flex flex-col p-3 sm:p-5 gap-3">
            <div className="bg-brand-sidebar border border-white/10 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-xl">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <span className="px-2.5 py-1 rounded-lg bg-[#22C55E]/20 text-emerald-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                  Full Size View
                </span>
                <h3 className="text-sm sm:text-base font-medium text-accent truncate">
                  {activeProject.name}
                </h3>
                <span className="hidden md:inline-flex items-center gap-1 text-xs text-accent/60">
                  <MapPin size={12} className="text-gold" /> {siteName}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <div className="hidden xl:flex items-center gap-3 mr-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <span className="w-3 h-3 rounded bg-[#A9D08E] border border-emerald-500 inline-block" />
                    Complete
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-200">
                    <span className="w-3 h-3 rounded bg-[#F7C9A9] border border-amber-400 inline-block" />
                    In progress
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <span className="w-3 h-3 rounded bg-[#9CA3AF] border border-slate-500 inline-block" />
                    Not scheduled
                  </span>
                </div>

                {sections.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setModalMode('add-row');
                      setTargetSectionId(sections[0]?.id || '');
                      setShowAddSectionModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#1B4432] hover:bg-white text-white hover:text-[#113023] border border-[#52B788]/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add Row to Header</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setModalMode('new-header');
                    setShowAddSectionModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Project Header</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white text-accent hover:text-[#113023] border border-white/15 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FileDown size={14} />
                  <span>Export PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsTrackerExpanded(false)}
                  className="px-3.5 py-2 rounded-xl bg-white text-[#113023] hover:bg-emerald-100 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow"
                >
                  <Minimize2 size={14} />
                  <span>Exit Full View</span>
                </button>
              </div>
            </div>

            {toastMsg && (
              <div className="px-4 py-2.5 bg-emerald-500/20 border border-emerald-500/35 text-emerald-200 rounded-xl flex items-center justify-between gap-4 shrink-0">
                <div className="flex items-center gap-2 text-xs font-medium">
                  <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                  <span>{toastMsg}</span>
                </div>
                <button onClick={() => setToastMsg(null)} className="text-xs font-bold text-emerald-300 hover:text-white cursor-pointer">
                  Dismiss
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 bg-white text-[#113023] rounded-2xl border border-[#B3D9C4] shadow-2xl overflow-auto">
              {renderTrackerTable(true)}
            </div>
          </div>
        )}

        {/* Modal: Create Project Header + Initial Row */}
        {showAddSectionModal && (
          <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-[60] flex items-center justify-center p-4">
            <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-xl w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button
                onClick={() => setShowAddSectionModal(false)}
                className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
              >
                <X size={16} />
              </button>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Project Tracker</p>
                <h3 className="text-2xl font-medium text-accent mt-1">
                  {modalMode === 'add-row' ? 'Add Row Within Project Header' : 'Create Project Header & Row'}
                </h3>
              </div>

              {sections.length > 0 && (
                <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-brand-card border border-white/10">
                  <button
                    type="button"
                    onClick={() => setModalMode('new-header')}
                    className={cn(
                      'py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer',
                      modalMode === 'new-header'
                        ? 'bg-[#DC2626] text-white'
                        : 'text-accent/65 hover:text-white'
                    )}
                  >
                    New Red Project Header
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModalMode('add-row');
                      if (!targetSectionId && sections[0]) setTargetSectionId(sections[0].id);
                    }}
                    className={cn(
                      'py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer',
                      modalMode === 'add-row'
                        ? 'bg-[#22C55E] text-white'
                        : 'text-accent/65 hover:text-white'
                    )}
                  >
                    Add Row Within Existing Header
                  </button>
                </div>
              )}

              <form onSubmit={handleCreateTrackerSection} className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Lead Initials</label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      placeholder="DT"
                      value={sectionForm.leadInitials}
                      onChange={(e) => setSectionForm({ ...sectionForm, leadInitials: e.target.value })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent uppercase"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    {modalMode === 'add-row' && sections.length > 0 ? (
                      <>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Select Red Project Header</label>
                        <select
                          value={targetSectionId || sections[0]?.id}
                          onChange={(e) => setTargetSectionId(e.target.value)}
                          className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                        >
                          {sections.map(s => (
                            <option key={s.id} value={s.id} className="bg-brand-sidebar text-accent">
                              {s.sectionGroup} ({s.rows.length} rows)
                            </option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <>
                        <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Red Project Header Name</label>
                        <input
                          type="text"
                          required={modalMode === 'new-header'}
                          placeholder="e.g. Basement Corridor Painting or Roof Repair"
                          value={sectionForm.sectionGroup}
                          onChange={(e) => setSectionForm({ ...sectionForm, sectionGroup: e.target.value })}
                          className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                        />
                      </>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">
                    {modalMode === 'add-row' ? 'Row Scope / Workstream' : 'First Row Scope'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Redecoration of corridor walls and ceiling trim"
                    value={sectionForm.title}
                    onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Contractor / Lead Team</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Principal Contractor Clive Graham"
                      value={sectionForm.contractor}
                      onChange={(e) => setSectionForm({ ...sectionForm, contractor: e.target.value })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Project Duration</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 23 Nov - 14 Dec inclusive"
                      value={sectionForm.duration}
                      onChange={(e) => setSectionForm({ ...sectionForm, duration: e.target.value })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Start Week</label>
                    <select
                      value={sectionForm.startWeek}
                      onChange={(e) => setSectionForm({ ...sectionForm, startWeek: Number(e.target.value) })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                    >
                      {trackerWeeks.map(w => (
                        <option key={w.weekIndex} value={w.weekIndex}>{w.weekLabel} ({w.wcDate})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">End Week</label>
                    <select
                      value={sectionForm.endWeek}
                      onChange={(e) => setSectionForm({ ...sectionForm, endWeek: Number(e.target.value) })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                    >
                      {trackerWeeks.map(w => (
                        <option key={w.weekIndex} value={w.weekIndex}>{w.weekLabel} ({w.wcDate})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Initial Status</label>
                    <select
                      value={sectionForm.status}
                      onChange={(e) => setSectionForm({ ...sectionForm, status: e.target.value as TrackerSectionStatus })}
                      className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                    >
                      <option value="In Progress">In Progress (Amber)</option>
                      <option value="Not Started">Not Started</option>
                      <option value="Completed">Completed (Green)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Notes (one bullet per line)</label>
                  <textarea
                    rows={3}
                    value={sectionForm.notes}
                    onChange={(e) => setSectionForm({ ...sectionForm, notes: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddSectionModal(false)} className="px-4 py-2 text-xs text-accent/65">
                    Cancel
                  </button>
                  <button type="submit" className="px-6 py-2.5 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs font-bold uppercase tracking-wider shadow-lg cursor-pointer">
                    {modalMode === 'add-row' ? 'Add Row Within Header' : 'Create Header & Row'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Individual Date/Week Cell (Text + One-Click Colour Buttons) */}
        {editingCell && (
          <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-[60] flex items-center justify-center p-4">
            <div className="bg-brand-sidebar border border-white/10 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
              <button
                onClick={() => setEditingCell(null)}
                className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
              >
                <X size={15} />
              </button>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gold">
                  Week {editingCell.weekIndex} · {editingCell.wcDate}
                </p>
                <h4 className="text-lg font-medium text-accent mt-0.5">{editingCell.sectionTitle}</h4>
                <p className="text-xs text-accent/60">{editingCell.rowTitle}</p>
              </div>
              <form onSubmit={handleSaveWeekCell} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">
                    Cell Text (e.g. Start, Ongoing, 13th, Done)
                  </label>
                  <input
                    type="text"
                    autoFocus
                    value={editingCell.label}
                    onChange={(e) => setEditingCell({ ...editingCell, label: e.target.value })}
                    placeholder="Enter text or leave blank"
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55 block">
                    Choose Cell Colour (applies immediately)
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleApplyCellState('active')}
                      className={cn(
                        'px-3 py-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all',
                        'bg-[#F7C9A9] text-[#7C2D12] border-amber-400 hover:brightness-95',
                        editingCell.state === 'active' && 'ring-2 ring-white'
                      )}
                    >
                      <span className="w-3 h-3 rounded-full bg-amber-600 shrink-0" />
                      <span>In Progress (Amber)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyCellState('completed')}
                      className={cn(
                        'px-3 py-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all',
                        'bg-[#A9D08E] text-[#113023] border-emerald-600 hover:brightness-95',
                        editingCell.state === 'completed' && 'ring-2 ring-white'
                      )}
                    >
                      <span className="w-3 h-3 rounded-full bg-emerald-700 shrink-0" />
                      <span>Complete (Green)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyCellState('blocked')}
                      className={cn(
                        'px-3 py-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all',
                        'bg-[#9CA3AF] text-white border-slate-400 hover:brightness-95',
                        editingCell.state === 'blocked' && 'ring-2 ring-white'
                      )}
                    >
                      <span className="w-3 h-3 rounded-full bg-slate-700 shrink-0" />
                      <span>Held / Grey</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyCellState('empty')}
                      className={cn(
                        'px-3 py-2.5 rounded-xl text-xs font-bold border text-left flex items-center gap-2 cursor-pointer transition-all',
                        'bg-white text-slate-700 border-slate-300 hover:bg-slate-100',
                        editingCell.state === 'empty' && 'ring-2 ring-gold'
                      )}
                    >
                      <span className="w-3 h-3 rounded-full border border-slate-400 shrink-0" />
                      <span>Clear / White</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button type="button" onClick={() => setEditingCell(null)} className="px-4 py-2 text-xs text-accent/65">
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-gold text-brand-dark text-xs font-bold cursor-pointer">
                    Save Text &amp; Colour
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // PROJECTS OVERVIEW LIST (/projects)
  // =========================================================================
  const activeProjectsList = filteredProjects.filter(p => p.status !== 'Completed');
  const exportableProjects = activeProjectsList.length > 0 ? activeProjectsList : filteredProjects;
  const currentBuildingLabel =
    selectedSiteId === 'all'
      ? 'All Buildings'
      : sites.find(s => s.id === selectedSiteId)?.name || 'Selected Building';
  const exportScopeLabel =
    categoryFilter === 'All'
      ? currentBuildingLabel
      : `${currentBuildingLabel} — ${categoryFilter}`;

  const handleExportActiveProjectsPdf = () => {
    if (exportableProjects.length === 0) {
      notify('No active projects match the current building/category filter.');
      return;
    }
    exportActiveProjectsToPdf(exportableProjects, sites, exportScopeLabel);
    notify(`Exported PDF progress overview and tracker detail for ${exportableProjects.length} active project${exportableProjects.length === 1 ? '' : 's'}.`);
  };

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />

      <div className="flex-grow lg:ml-72 flex flex-col pt-16 lg:pt-0 pb-12 min-w-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 bg-brand-dark/90 backdrop-blur-md sticky top-0 z-25 gap-6">
          <div className="flex items-center space-x-3">
            <FolderKanban size={18} className="text-gold" />
            <h2 className="text-lg font-medium text-accent">
              Projects, Trackers &amp; Audit Trail
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <select
              value={selectedSiteId}
              onChange={(e) => setSelectedSiteId(e.target.value)}
              aria-label="Select building"
              className="bg-brand-card border border-white/10 text-accent text-xs font-medium py-2 px-4 rounded-xl focus:outline-none cursor-pointer"
            >
              <option value="all" className="bg-brand-sidebar">All Buildings</option>
              {sites.map(s => (
                <option key={s.id} value={s.id} className="bg-brand-sidebar">{s.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleExportActiveProjectsPdf}
              disabled={exportableProjects.length === 0}
              className="px-4 py-2 rounded-xl bg-brand-card hover:bg-white/10 border border-white/15 text-accent text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileDown size={14} className="text-gold" />
              <span>Export PDF ({exportableProjects.length})</span>
            </button>
            <button
              onClick={() => setShowNewProjectModal(true)}
              className="px-4 py-2 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Plus size={14} />
              <span>New Project</span>
            </button>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-6">
          {toastMsg && (
            <div className="p-4 bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs font-medium">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <span>{toastMsg}</span>
              </div>
              <button onClick={() => setToastMsg(null)} className="text-xs font-bold text-emerald-300 hover:text-white">Dismiss</button>
            </div>
          )}

          {/* Banner */}
          <div className="bg-brand-sidebar/40 p-6 rounded-[2rem] border border-white/5 flex flex-col lg:flex-row justify-between lg:items-center gap-6">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gold">Team Collaboration &amp; Audit Trail</p>
              <h1 className="text-3xl font-medium text-accent">
                Individual Projects, <span className="text-accent/70">Weekly Trackers &amp; Audit Logs</span>
              </h1>
              <p className="text-xs md:text-sm text-accent/60 max-w-2xl">
                Click any project to open its editable weekly Project Tracker (with PDF export, multi-row sections, and green completion) and its date and time stamped Audit Trail.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleExportActiveProjectsPdf}
                disabled={exportableProjects.length === 0}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white hover:text-[#113023] border border-white/15 text-accent text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <FileDown size={14} className="text-gold" />
                <span>Export Active Projects PDF</span>
              </button>
              <Link
                to="/my-tasks"
                className="px-4 py-2.5 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/35 text-emerald-300 hover:bg-[#22C55E] hover:text-white text-xs font-bold transition-all"
              >
                View Unified Assigned List →
              </Link>
              <button
                onClick={() => setShowNewProjectModal(true)}
                className="lg:hidden px-4 py-2.5 rounded-xl bg-gold text-brand-dark text-xs font-bold flex items-center gap-1.5"
              >
                <Plus size={14} />
                <span>New Project</span>
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div className="bg-brand-card border border-white/5 rounded-2xl p-4 flex flex-wrap items-center gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                  categoryFilter === cat
                    ? "bg-gold text-brand-dark font-bold"
                    : "bg-brand-sidebar/60 text-accent/75 hover:text-accent border border-white/5"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Projects List */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {filteredProjects.map(project => {
              const siteName = sites.find(s => s.id === project.siteId)?.name || 'Main Building';
              const doneCount = project.tasks.filter(t => t.status === 'Done').length;
              const members = engineers.filter(e => project.memberIds.includes(e.id));
              const trackerRows = (project.trackerSections || []).flatMap(s => s.rows);
              const completedRows = trackerRows.filter(r => r.status === 'Completed').length;
              const latestAudit = (project.auditTrail || [])[0];

              return (
                <div
                  key={project.id}
                  className="bg-brand-card border border-white/5 hover:border-gold/35 transition-colors rounded-[2rem] p-6 space-y-5 shadow-xl flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={cn(
                            "px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                            project.category === 'Maintenance' ? "bg-amber-500/15 text-amber-300" :
                            project.category === 'Cleaning' ? "bg-sky-500/15 text-sky-300" :
                            project.category === 'External Contractors' ? "bg-purple-500/15 text-purple-300" :
                            "bg-emerald-500/15 text-emerald-300"
                          )}>
                            {project.category}
                          </span>
                          <span className="text-[11px] text-accent/55 flex items-center gap-1">
                            <MapPin size={11} className="text-gold" /> {siteName}
                          </span>
                        </div>
                        <Link
                          to={`/projects/${project.id}`}
                          className="block text-xl font-medium text-accent hover:text-gold transition-colors"
                        >
                          {project.name}
                        </Link>
                        <p className="text-xs text-accent/65 leading-relaxed">{project.description}</p>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className="text-[10px] text-accent/50 flex items-center gap-1 justify-end">
                          <Calendar size={11} className="text-gold" /> Due {project.dueDate}
                        </span>
                        <p className="text-xs font-bold text-emerald-300 mt-1">
                          {completedRows}/{trackerRows.length} rows green
                        </p>
                        <p className="text-[11px] text-accent/55">
                          {doneCount}/{project.tasks.length} tasks done
                        </p>
                      </div>
                    </div>

                    {/* Open Project Tracker & Audit Trail Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#22C55E]/10 border border-[#22C55E]/25">
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                          <Clock size={11} /> Latest Date &amp; Time Audit Stamp
                        </p>
                        <p className="text-[11px] text-accent/85 truncate">
                          {latestAudit
                            ? `${latestAudit.formattedTimestamp} · ${latestAudit.action} (${latestAudit.actor})`
                            : 'Open project to view tracker & audit trail'}
                        </p>
                      </div>
                      <Link
                        to={`/projects/${project.id}`}
                        className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs font-bold flex items-center gap-1.5 transition-all shrink-0 shadow-sm"
                      >
                        <Table2 size={13} />
                        <span>Open Project Tracker</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>

                    {/* Assigned Members */}
                    <div className="p-3.5 bg-brand-sidebar/45 rounded-2xl border border-white/5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent/55 flex items-center gap-1.5">
                          <Users size={12} className="text-gold" /> Project Members ({members.length})
                        </span>
                        <button
                          onClick={() => setEditingMembersProjectId(editingMembersProjectId === project.id ? null : project.id)}
                          className="text-[11px] font-bold text-gold hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <UserPlus size={12} />
                          <span>{editingMembersProjectId === project.id ? 'Done' : 'Manage Members'}</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {members.map(m => (
                          <span
                            key={m.id}
                            className="px-2.5 py-1 rounded-lg bg-brand-card border border-white/10 text-[11px] text-accent"
                          >
                            {m.name}
                          </span>
                        ))}
                        {members.length === 0 && (
                          <span className="text-xs text-accent/45">No members assigned yet.</span>
                        )}
                      </div>

                      {editingMembersProjectId === project.id && (
                        <div className="pt-2 border-t border-white/5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {engineers.map(eng => {
                            const active = project.memberIds.includes(eng.id);
                            return (
                              <button
                                key={eng.id}
                                type="button"
                                onClick={() => {
                                  toggleProjectMember(project.id, eng.id);
                                  notify(
                                    !active
                                      ? `${eng.name} added to "${project.name}", notified, and stamped in audit trail.`
                                      : `${eng.name} removed and stamped in audit trail.`
                                  );
                                }}
                                className={cn(
                                  "px-2.5 py-1.5 rounded-lg text-[11px] text-left border transition-all truncate cursor-pointer",
                                  active
                                    ? "bg-gold/20 border-gold text-gold font-bold"
                                    : "bg-brand-dark/50 border-white/10 text-accent/65 hover:text-accent"
                                )}
                              >
                                {active ? '✓ ' : '+ '} {eng.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Quotes & Purchase Orders (POs) Section */}
                    {(() => {
                      const quotesAndPos = project.quotesAndPos || [];
                      const quoteActions = project.tasks.filter(
                        t => t.actionType === 'Obtain Quote' || t.teamRole === 'Obtain Quote'
                      );
                      return (
                        <div className="p-3.5 bg-brand-sidebar/45 rounded-2xl border border-white/5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-accent/60 flex items-center gap-1.5">
                              <FileSpreadsheet size={12} className="text-gold" /> Quotes &amp; POs ({quotesAndPos.length})
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setQuoteActionProjectId(quoteActionProjectId === project.id ? null : project.id);
                                  setQuoteUploadProjectId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-400 text-amber-200 hover:text-[#113023] text-[11px] font-bold transition-all cursor-pointer"
                              >
                                Assign Obtain Quote Action
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setQuoteUploadProjectId(quoteUploadProjectId === project.id ? null : project.id);
                                  setQuoteActionProjectId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-[#22C55E]/20 hover:bg-[#22C55E] text-emerald-300 hover:text-white text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer"
                              >
                                <Upload size={11} />
                                <span>Upload Quote / PO</span>
                              </button>
                            </div>
                          </div>

                          {/* Active Obtain Quote Actions linked to Individual Action Lists */}
                          {quoteActions.length > 0 && (
                            <div className="space-y-1.5">
                              {quoteActions.map(qa => (
                                <div
                                  key={qa.id}
                                  className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 flex flex-wrap items-center justify-between gap-2 text-[11px]"
                                >
                                  <div className="min-w-0">
                                    <span className="font-bold text-amber-300 mr-1.5">Obtain Quote Action:</span>
                                    <span className={cn('text-accent/90', qa.status === 'Done' && 'line-through opacity-60')}>
                                      {qa.assigneeName} · Due {qa.dueDate} ({qa.status})
                                    </span>
                                  </div>
                                  <Link
                                    to={`/my-tasks?member=${encodeURIComponent(qa.assigneeId)}`}
                                    className="text-emerald-300 hover:text-white font-bold inline-flex items-center gap-1 shrink-0"
                                  >
                                    <span>View {qa.assigneeName}&apos;s List</span>
                                    <ArrowRight size={11} />
                                  </Link>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Assign Action to Obtain Quote Form */}
                          {quoteActionProjectId === project.id && (
                            <form
                              onSubmit={(e) => handleAssignQuoteActionSubmit(e, project.id)}
                              className="p-3.5 bg-brand-sidebar rounded-2xl border border-amber-400/35 space-y-2.5"
                            >
                              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                Assign Someone to Obtain a Quote (Sits in Their Individual Action List)
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <select
                                  value={quoteActionForm.assigneeId}
                                  onChange={(e) => setQuoteActionForm({ ...quoteActionForm, assigneeId: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                                >
                                  <option value="head-of-maintenance">Head of Maintenance</option>
                                  {engineers.map(eng => (
                                    <option key={eng.id} value={eng.id}>
                                      {eng.name} ({eng.trade})
                                    </option>
                                  ))}
                                </select>
                                <input
                                  type="date"
                                  value={quoteActionForm.dueDate}
                                  onChange={(e) => setQuoteActionForm({ ...quoteActionForm, dueDate: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                                />
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  placeholder="Suggested supplier / contractor (optional)"
                                  value={quoteActionForm.supplierHint}
                                  onChange={(e) => setQuoteActionForm({ ...quoteActionForm, supplierHint: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent focus:outline-none"
                                />
                                <input
                                  type="text"
                                  placeholder="Scope note (e.g. Need 2 comparable quotes)"
                                  value={quoteActionForm.note}
                                  onChange={(e) => setQuoteActionForm({ ...quoteActionForm, note: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent focus:outline-none"
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setQuoteActionProjectId(null)}
                                  className="px-3 py-1.5 text-xs text-accent/65 cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-white text-[#113023] text-xs font-bold cursor-pointer"
                                >
                                  Send to Action List
                                </button>
                              </div>
                            </form>
                          )}

                          {/* Upload Quote / PO Form */}
                          {quoteUploadProjectId === project.id && (
                            <form
                              onSubmit={(e) => handleUploadQuotePoSubmit(e, project.id)}
                              className="p-3.5 bg-brand-sidebar rounded-2xl border border-[#22C55E]/40 space-y-2.5"
                            >
                              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                Upload Quote or Purchase Order (PO)
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <select
                                  value={quoteUploadForm.docType}
                                  onChange={(e) => {
                                    const nextType = e.target.value as 'Quote' | 'PO';
                                    setQuoteUploadForm({
                                      ...quoteUploadForm,
                                      docType: nextType,
                                      status: nextType === 'PO' ? 'PO Issued' : 'Pending Review'
                                    });
                                  }}
                                  className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent font-bold"
                                >
                                  <option value="Quote">Quote</option>
                                  <option value="PO">PO</option>
                                </select>
                                <input
                                  type="text"
                                  required
                                  placeholder={quoteUploadForm.docType === 'PO' ? 'PO-90124' : 'QT-2026-205'}
                                  value={quoteUploadForm.reference}
                                  onChange={(e) => setQuoteUploadForm({ ...quoteUploadForm, reference: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent focus:outline-none"
                                />
                                <input
                                  type="text"
                                  required
                                  placeholder="Supplier / Contractor"
                                  value={quoteUploadForm.supplier}
                                  onChange={(e) => setQuoteUploadForm({ ...quoteUploadForm, supplier: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent focus:outline-none"
                                />
                                <input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  placeholder="Amount (£)"
                                  value={quoteUploadForm.amountGbp}
                                  onChange={(e) => setQuoteUploadForm({ ...quoteUploadForm, amountGbp: e.target.value })}
                                  className="bg-brand-card border border-white/10 rounded-xl px-3 py-2 text-xs text-accent focus:outline-none"
                                />
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                                <label className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-card border border-dashed border-white/20 hover:border-[#22C55E] text-xs text-accent/80 cursor-pointer transition-colors">
                                  <Upload size={13} className="text-emerald-300 shrink-0" />
                                  <span className="truncate">
                                    {quoteUploadForm.fileName
                                      ? `Selected: ${quoteUploadForm.fileName}`
                                      : 'Choose Quote / PO file (PDF, image, spreadsheet)...'}
                                  </span>
                                  <input
                                    type="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.csv"
                                    onChange={handleQuoteFileSelect}
                                    className="hidden"
                                  />
                                </label>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setQuoteUploadProjectId(null)}
                                    className="px-3 py-2 text-xs text-accent/65 cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-white text-white hover:text-[#113023] text-xs font-bold cursor-pointer"
                                  >
                                    Save &amp; Upload
                                  </button>
                                </div>
                              </div>
                            </form>
                          )}

                          {/* Quotes & POs List OR Empty State */}
                          {quotesAndPos.length === 0 ? (
                            <div className="p-3 rounded-xl bg-brand-dark/35 border border-dashed border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                              <p className="text-xs text-accent/60">
                                No quotes or POs uploaded yet for this project.
                              </p>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuoteActionProjectId(project.id);
                                    setQuoteUploadProjectId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-amber-400 text-[#113023] hover:bg-white text-[11px] font-bold cursor-pointer"
                                >
                                  Set Obtain Quote Action
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setQuoteUploadProjectId(project.id);
                                    setQuoteActionProjectId(null);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white text-accent hover:text-[#113023] text-[11px] font-bold cursor-pointer"
                                >
                                  Upload Quote / PO
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {quotesAndPos.map(doc => (
                                <div
                                  key={doc.id}
                                  className="p-3 bg-brand-card border border-white/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={cn(
                                          'px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider',
                                          doc.docType === 'PO'
                                            ? 'bg-emerald-500/20 text-emerald-300'
                                            : 'bg-sky-500/20 text-sky-300'
                                        )}
                                      >
                                        {doc.docType}
                                      </span>
                                      <span className="text-xs font-bold text-accent">{doc.reference}</span>
                                      <span className="text-xs text-accent/75">· {doc.supplier}</span>
                                      {doc.amountGbp !== undefined && (
                                        <span className="text-xs font-bold text-gold tabular-nums">
                                          £{doc.amountGbp.toLocaleString()}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-accent/55">
                                      <span>Uploaded {doc.uploadedAt} by {doc.uploadedBy}</span>
                                      {doc.fileName && (
                                        doc.fileDataUrl ? (
                                          <a
                                            href={doc.fileDataUrl}
                                            download={doc.fileName}
                                            className="inline-flex items-center gap-1 text-emerald-300 hover:underline font-medium"
                                          >
                                            <Download size={11} />
                                            <span>{doc.fileName}</span>
                                          </a>
                                        ) : (
                                          <span className="text-accent/75">{doc.fileName}</span>
                                        )
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <select
                                      value={doc.status}
                                      onChange={(e) => {
                                        updateProjectQuoteOrPoStatus(
                                          project.id,
                                          doc.id,
                                          e.target.value as 'Pending Review' | 'Approved' | 'PO Issued'
                                        );
                                        notify(`${doc.docType} ${doc.reference} status updated.`);
                                      }}
                                      className={cn(
                                        'rounded-lg px-2 py-1 text-[11px] font-bold border focus:outline-none cursor-pointer',
                                        doc.status === 'PO Issued' || doc.status === 'Approved'
                                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                                          : 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                                      )}
                                    >
                                      <option value="Pending Review" className="bg-brand-sidebar text-accent">Pending Review</option>
                                      <option value="Approved" className="bg-brand-sidebar text-accent">Approved</option>
                                      <option value="PO Issued" className="bg-brand-sidebar text-accent">PO Issued</option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        deleteProjectQuoteOrPo(project.id, doc.id);
                                        notify(`Removed ${doc.docType} ${doc.reference}.`);
                                      }}
                                      title="Remove Quote / PO"
                                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-accent/55 hover:text-red-300 cursor-pointer transition-colors"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Tasks Inside Project */}
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-accent/55 flex items-center gap-1.5">
                          <CheckSquare size={12} className="text-secondary" /> Tasks
                        </span>
                        <button
                          onClick={() => setAddingTaskProjectId(addingTaskProjectId === project.id ? null : project.id)}
                          className="px-2.5 py-1 rounded-lg bg-gold/15 hover:bg-gold text-gold hover:text-brand-dark text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Plus size={12} />
                          <span>Add Task</span>
                        </button>
                      </div>

                      {addingTaskProjectId === project.id && (
                        <form onSubmit={(e) => handleAddTaskSubmit(e, project.id)} className="p-4 bg-brand-sidebar rounded-2xl border border-gold/30 space-y-3">
                          <input
                            type="text"
                            required
                            placeholder="What needs doing? (e.g. Wipe lobby glass or install stage lights)"
                            value={newTask.title}
                            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                            className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2 text-xs text-accent focus:outline-none"
                          />
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <select
                              value={newTask.assigneeId}
                              onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                              className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                            >
                              {engineers.map(eng => (
                                <option key={eng.id} value={eng.id}>{eng.name}</option>
                              ))}
                            </select>
                            <select
                              value={newTask.teamRole}
                              onChange={(e) => setNewTask({ ...newTask, teamRole: e.target.value })}
                              className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                            >
                              <option value="Maintenance">Maintenance</option>
                              <option value="Cleaning">Cleaning</option>
                              <option value="External Contractors">External Contractors</option>
                              <option value="Events">Events</option>
                            </select>
                            <input
                              type="date"
                              value={newTask.dueDate}
                              onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                              className="bg-brand-card border border-white/10 rounded-xl px-2.5 py-2 text-xs text-accent"
                            />
                            <button
                              type="submit"
                              className="bg-gold text-brand-dark rounded-xl px-3 py-2 text-xs font-bold hover:bg-white transition-all cursor-pointer"
                            >
                              Save &amp; Notify
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-2">
                        {project.tasks.map(task => (
                          <div
                            key={task.id}
                            className="p-3.5 bg-brand-sidebar/35 border border-white/5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <p className={cn(
                                "text-xs font-medium text-accent",
                                task.status === 'Done' && "line-through text-accent/45"
                              )}>
                                {task.title}
                              </p>
                              <p className="text-[11px] text-accent/55">
                                Assigned to <strong className="text-accent/85">{task.assigneeName}</strong> ({task.teamRole}) · Due {task.dueDate}
                              </p>
                            </div>
                            <select
                              value={task.status}
                              onChange={(e) => {
                                updateProjectTaskStatus(project.id, task.id, e.target.value as ProjectTaskStatus);
                                notify(`Task status updated and date/time stamped in audit trail.`);
                              }}
                              aria-label={`Status for ${task.title}`}
                              className={cn(
                                "rounded-lg px-2.5 py-1.5 text-[11px] font-bold border focus:outline-none cursor-pointer shrink-0",
                                task.status === 'Done' ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300" :
                                task.status === 'In Progress' ? "bg-gold/15 border-gold/30 text-gold" :
                                "bg-brand-dark/60 border-white/10 text-accent/80"
                              )}
                            >
                              <option value="To Do" className="bg-brand-sidebar text-accent">To Do</option>
                              <option value="In Progress" className="bg-brand-sidebar text-accent">In Progress</option>
                              <option value="Done" className="bg-brand-sidebar text-accent">Done</option>
                            </select>
                          </div>
                        ))}
                        {project.tasks.length === 0 && (
                          <p className="text-xs text-accent/45 py-2">No tasks yet. Click Add Task above to assign work.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 bg-brand-dark/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-brand-sidebar border border-white/10 rounded-[2rem] max-w-xl w-full p-6 md:p-8 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowNewProjectModal(false)}
              className="absolute top-5 right-5 p-2 bg-white/5 hover:bg-white/10 rounded-full text-accent/60 hover:text-white"
            >
              <X size={16} />
            </button>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-gold">Create Project</p>
              <h3 className="text-2xl font-medium text-accent mt-1">Start a New Team Project</h3>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Project Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Concert Stage Prep or Wing B Deep Clean"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Team / Type</label>
                  <select
                    value={newProject.category}
                    onChange={(e) => setNewProject({ ...newProject, category: e.target.value as ProjectCategory })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    <option value="Maintenance">Maintenance</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="External Contractors">External Contractors</option>
                    <option value="Events">Events</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Building</label>
                  <select
                    value={newProject.siteId}
                    onChange={(e) => setNewProject({ ...newProject, siteId: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  >
                    {sites.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Target Date</label>
                  <input
                    type="date"
                    value={newProject.dueDate}
                    onChange={(e) => setNewProject({ ...newProject, dueDate: e.target.value })}
                    className="w-full bg-brand-card border border-white/10 rounded-xl px-3 py-2.5 text-xs text-accent"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55">Project Notes</label>
                <textarea
                  rows={2}
                  placeholder="Short description of what needs to be done..."
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className="w-full bg-brand-card border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-accent"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-accent/55 block">Assign Team Members (they will be notified)</label>
                <div className="grid grid-cols-2 gap-2">
                  {engineers.map(eng => {
                    const checked = newProject.memberIds.includes(eng.id);
                    return (
                      <button
                        key={eng.id}
                        type="button"
                        onClick={() => toggleNewProjectMember(eng.id)}
                        className={cn(
                          "px-3 py-2 rounded-xl text-xs text-left border transition-all cursor-pointer",
                          checked
                            ? "bg-gold/20 border-gold text-gold font-bold"
                            : "bg-brand-card border-white/10 text-accent/70 hover:text-accent"
                        )}
                      >
                        {checked ? '✓ ' : '+ '} {eng.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setShowNewProjectModal(false)} className="px-4 py-2 text-xs text-accent/65">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-xl bg-gold hover:bg-white text-brand-dark text-xs font-bold uppercase tracking-wider shadow-lg cursor-pointer">
                  Create Project &amp; Open Tracker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
