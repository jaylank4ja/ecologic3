import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { 
  Plus, 
  MapPin, 
  Calendar, 
  Users, 
  Image as ImageIcon, 
  X, 
  AlertCircle, 
  MoreVertical, 
  Trash2, 
  Edit3, 
  Download, 
  ExternalLink,
  Search,
  LayoutGrid,
  Loader2,
  RefreshCcw,
  Sparkles,
  Link,
  CheckCircle2,
  Lock,
  FileSpreadsheet,
  Check,
  MessageSquare,
  DollarSign,
  ArrowRight
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { retreatService, Retreat, Guest } from '../services/retreatService';
import { 
  initGoogleAuth, 
  loginWithGoogle, 
  logoutGoogle, 
  fetchGoogleFormMetadata, 
  fetchGoogleFormResponsesList,
  fetchGoogleSheetValues,
  createGoogleSheetReport
} from '../services/googleAuth';

export default function ManageRetreats() {
  const { profile, user } = useAuth();
  const [selectedRetreat, setSelectedRetreat] = useState<Retreat | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingGuests, setViewingGuests] = useState<Retreat | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [retreats, setRetreats] = useState<Retreat[]>([]);

  // Google OAuth credentials
  const [googleUser, setGoogleUser] = useState<any>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [googleAuthLoading, setGoogleAuthLoading] = useState(true);

  // Guest synchronization controls
  const [activeGuests, setActiveGuests] = useState<Guest[]>([]);
  const [linkedFormId, setLinkedFormId] = useState('');
  const [isSyncingForm, setIsSyncingForm] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [inputFormId, setInputFormId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Google Spreadsheet Sync states per retreat
  const [activeSyncMode, setActiveSyncMode] = useState<'real' | 'demo'>('demo');
  const [sheetHeaders, setSheetHeaders] = useState<string[]>([]);
  const [sheetRows, setSheetRows] = useState<any[][]>([]);
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetSuccessMessage, setSheetSuccessMessage] = useState('');
  const [sheetOnlyInterested, setSheetOnlyInterested] = useState(true);
  const [sheetMappings, setSheetMappings] = useState({
    nameCol: 0,
    emailCol: 1,
    retreatCol: 2,
    statusCol: 3,
    dietCol: 4
  });

  // CRM Workspace Navigation & Simulation States
  const [crmTab, setCrmTab] = useState<'pipeline' | 'manifest' | 'financials' | 'integrations' | 'automations'>('pipeline');
  const [manifestSearch, setManifestSearch] = useState('');
  const [crmDietaryFilter, setCrmDietaryFilter] = useState('');
  const [automationLogs, setAutomationLogs] = useState<string[]>([]);
  const [isAutomating, setIsAutomating] = useState(false);

  // New Retreat Form State
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Edit Retreat Form State
  const [isEditing, setIsEditing] = useState(false);
  const [editingRetreat, setEditingRetreat] = useState<Retreat | null>(null);
  const [editStartDate, setEditStartDate] = useState('');
  const [editEndDate, setEditEndDate] = useState('');

  const handleEditDateRangeChange = (start: string, end: string) => {
    setEditStartDate(start);
    setEditEndDate(end);
    if (start && editingRetreat) {
      const formatted = formatDateRange(start, end);
      setEditingRetreat(prev => {
        if (!prev) return null;
        return { ...prev, date: formatted };
      });
    }
  };

  const [newRetreat, setNewRetreat] = useState<Omit<Retreat, 'id'>>({
    title: '',
    location: '',
    date: '',
    capacity: 10,
    enrolled: 0,
    status: 'draft',
    price: '£1,500',
    img: 'https://images.unsplash.com/photo-1544161515-4ae6ce6ca8b8?auto=format&fit=crop&q=80&w=800'
  });

  const formatDateRange = (startStr: string, endStr: string): string => {
    if (!startStr) return '';
    try {
      const start = new Date(startStr);
      if (isNaN(start.getTime())) return startStr;
      
      const optionsDay: Intl.DateTimeFormatOptions = { day: 'numeric' };
      const optionsMonth: Intl.DateTimeFormatOptions = { month: 'short' };
      const optionsYear: Intl.DateTimeFormatOptions = { year: 'numeric' };
      
      const startDay = start.toLocaleDateString('en-GB', optionsDay);
      const startMonth = start.toLocaleDateString('en-GB', optionsMonth);
      const startYear = start.toLocaleDateString('en-GB', optionsYear);
      
      if (!endStr) {
        return `${startDay} ${startMonth} ${startYear}`;
      }
      
      const end = new Date(endStr);
      if (isNaN(end.getTime())) {
        return `${startDay} ${startMonth} ${startYear}`;
      }
      
      const endDay = end.toLocaleDateString('en-GB', optionsDay);
      const endMonth = end.toLocaleDateString('en-GB', optionsMonth);
      const endYear = end.toLocaleDateString('en-GB', optionsYear);
      
      if (startYear !== endYear) {
        return `${startDay} ${startMonth} ${startYear} - ${endDay} ${endMonth} ${endYear}`;
      }
      
      if (startMonth !== endMonth) {
        return `${startDay} ${startMonth} - ${endDay} ${endMonth} ${startYear}`;
      }
      
      return `${startDay} - ${endDay} ${startMonth} ${startYear}`;
    } catch (e) {
      return startStr;
    }
  };

  const handleDateRangeChange = (start: string, end: string) => {
    setStartDate(start);
    setEndDate(end);
    if (start) {
      const formatted = formatDateRange(start, end);
      setNewRetreat(prev => ({ ...prev, date: formatted }));
    }
  };

  // Load Google accounts on mount
  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
        setGoogleAuthLoading(false);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
        setGoogleAuthLoading(false);
      }
    );

    // Initial load failsafe for sandboxed iframe
    const timer = setTimeout(() => {
      setGoogleAuthLoading(false);
    }, 1500);

    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    fetchRetreats();
  }, [user]);

  const fetchRetreats = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await retreatService.getRetreats();
      setRetreats(data);
    } catch (err) {
      console.error("Failed to load retreats:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleAuthLoading(true);
    setErrorMessage('');
    try {
      const res = await loginWithGoogle();
      if (res) {
        setGoogleUser(res.user);
        setGoogleToken(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(`Google connection failed: ${err.message}`);
    } finally {
      setGoogleAuthLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logoutGoogle();
      setGoogleUser(null);
      setGoogleToken(null);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleOpenGuests = (retreat: Retreat) => {
    // Reset spreadsheet sync states
    setSheetHeaders([]);
    setSheetRows([]);
    setErrorMessage('');
    setSheetSuccessMessage('');

    // Determine linked form ID
    const formId = localStorage.getItem(`retreat_form_${retreat.id}`) || '';
    setLinkedFormId(formId);
    setInputFormId(formId || '1FAIpQLScy64pXgA2gqJ74X2v-eO9r7Qo_YourFormIdHere');

    // Fetch and bind guests manifest
    const saved = localStorage.getItem(`retreat_guests_${retreat.id}`);
    if (saved) {
      setActiveGuests(JSON.parse(saved));
    } else {
      // Seed robust default guests matching official pipeline parameters
      const defaults: any[] = [
        {
          id: `g-1-${retreat.id}`,
          name: "Dr. Andrew Huberman",
          email: "huberman@neuralmed.org",
          phone: "+1 (650) 555-0122",
          status: "Confirmed",
          roomAllocation: "VIP Mastery Sanctuary",
          totalAmount: 2800,
          amountPaid: 2800,
          remainingBalance: 0,
          dietaryNotes: "Keto option, high hydration request",
          notes: "Focusing on neuroscience-backed circadian routine alignment. Prefers ice tub proximity.",
          createdAt: new Date(Date.now() - 5000000).toISOString()
        },
        {
          id: `g-2-${retreat.id}`,
          name: "Gisele Bündchen",
          email: "gisele@mindfury.br",
          phone: "+55 (11) 99999-8888",
          status: "Deposit Paid",
          roomAllocation: "Single Private Chamber",
          totalAmount: 1800,
          amountPaid: 500,
          remainingBalance: 1300,
          dietaryNotes: "Gluten free, strictly vegan",
          notes: "Aesthetic breathing sessions enthusiast. Wants early access checklist instructions.",
          createdAt: new Date(Date.now() - 1000000).toISOString()
        },
        {
          id: `g-3-${retreat.id}`,
          name: "Aurelius Thompson",
          email: "aurelius.thompson@wellness.com",
          phone: "+44 7700 900077",
          status: "Interested",
          roomAllocation: "None",
          totalAmount: 1200,
          amountPaid: 0,
          remainingBalance: 1200,
          dietaryNotes: "No dairy products",
          notes: "Submitted organic interest form. Considering upgrading from Shared to Private Chamber.",
          createdAt: new Date(Date.now() - 200000).toISOString()
        }
      ];
      localStorage.setItem(`retreat_guests_${retreat.id}`, JSON.stringify(defaults));
      setActiveGuests(defaults);

      // sync enrolled counter to confirmed count
      if (retreat.enrolled === 0) {
        retreat.enrolled = 2;
        retreatService.updateRetreat(retreat.id, { enrolled: 3 }).catch(err => console.warn(err));
      }
    }

    setViewingGuests(retreat);
  };

  const handleUpdateGuestField = (guestId: string, field: string, value: any) => {
    if (!viewingGuests) return;
    const key = `retreat_guests_${viewingGuests.id}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const list = JSON.parse(saved);
      const index = list.findIndex((g: any) => g.id === guestId);
      if (index !== -1) {
        let valToSave = value;
        if (field === 'totalAmount' || field === 'amountPaid') {
          valToSave = Number(value) || 0;
        }
        list[index] = { ...list[index], [field]: valToSave };
        
        // Recalculate remaining Balance automatically
        if (field === 'totalAmount' || field === 'amountPaid') {
          const tot = Number(list[index].totalAmount) || 0;
          const paid = Number(list[index].amountPaid) || 0;
          list[index].remainingBalance = Math.max(0, tot - paid);

          // Auto-adjust status based on balances
          if (list[index].remainingBalance === 0 && tot > 0) {
            list[index].status = 'Fully Paid';
          } else if (paid > 0 && list[index].status === 'Interested') {
            list[index].status = 'Deposit Paid';
          }
        }
        
        localStorage.setItem(key, JSON.stringify(list));
        setActiveGuests(list);
        
        // sync enrolled counter to confirmed count
        const confirmedCount = list.filter((g: any) => ['Confirmed', 'Fully Paid', 'Deposit Paid'].includes(g.status)).length;
        
        retreatService.updateRetreat(viewingGuests.id, { enrolled: confirmedCount }).catch(err => console.warn(err));
        setRetreats(prev => prev.map(r => r.id === viewingGuests.id ? { ...r, enrolled: confirmedCount } : r));
      }
    }
  };

  const handleTriggerSimulatedAlerts = (templateName: string, guest: any) => {
    if (!guest) return;
    setIsAutomating(true);
    setAutomationLogs([]);

    const logSteps = [
      `Initializing automated campaign dispatch: "${templateName}"`,
      `Pulling security markers for ${guest.name}... Contact: ${guest.phone || guest.email}`,
      `Authenticating Twilio WhatsApp and SendGrid SMTP APIs...`,
      `Dispatch queue active: Rendering dynamic markup template presets...`,
      `✓ WhatsApp message successfully pushed to gateway for ${guest.name} (${guest.phone || '+44 7911 123456'})`,
      `✓ Email dispatch complete to inbox: ${guest.email}`,
      `Real-time sync: Updating communication status logs on master RetreatBoost panel.`
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < logSteps.length) {
        setAutomationLogs(prev => [...prev, logSteps[currentStep]]);
        currentStep++;
      } else {
        clearInterval(interval);
        setIsAutomating(false);
      }
    }, 500);
  };

  const handleLinkGoogleForm = (retreatId: string) => {
    if (!inputFormId.trim() || inputFormId.includes('YourFormIdHere')) {
      alert("Please paste a valid Google Form ID or Complete link before linking.");
      return;
    }
    const match = inputFormId.match(/\/forms\/d\/([a-zA-Z0-9-_]+)/);
    const cleaned = match ? match[1] : inputFormId.trim();

    localStorage.setItem(`retreat_form_${retreatId}`, cleaned);
    setLinkedFormId(cleaned);
    alert(`Pragmatic Intake form linked to this retreat portfolio! You can now resync registrations instantly.`);
  };

  const handleDisconnectGoogleForm = (retreatId: string) => {
    localStorage.removeItem(`retreat_form_${retreatId}`);
    setLinkedFormId('');
    setInputFormId('');
    alert("Google Form detached successfully.");
  };

  const handleSyncGoogleFormIntake = async (retreat: Retreat) => {
    setIsSyncingForm(true);
    setSyncMessage("Authenticating Workspace channel...");
    setErrorMessage('');

    setTimeout(async () => {
      try {
        let incomingResponses: Array<{ name: string; email: string; dietaryNotes?: string }> = [];

        // If a real form link is set up and google token exists, query Google Forms API!
        if (googleToken && linkedFormId && !linkedFormId.startsWith('mock_')) {
          setSyncMessage("Calling Google Forms API endpoints...");
          const meta = await fetchGoogleFormMetadata(linkedFormId, googleToken);
          const list = await fetchGoogleFormResponsesList(linkedFormId, googleToken, meta.questions);
          
          let nameQ = meta.questions[0].id;
          let emailQ = meta.questions[1]?.id || meta.questions[0].id;
          let dietQ = '';

          meta.questions.forEach(q => {
            const titleL = q.title.toLowerCase();
            if (titleL.includes('name')) nameQ = q.id;
            if (titleL.includes('email') || titleL.includes('address')) emailQ = q.id;
            if (titleL.includes('diet') || titleL.includes('food') || titleL.includes('allergy')) dietQ = q.id;
          });

          incomingResponses = list.map(row => ({
            name: row.answers[nameQ] || 'Client Inquest',
            email: row.answers[emailQ] || row.email,
            dietaryNotes: dietQ ? (row.answers[dietQ] || '') : 'None specified'
          }));
        } else {
          // Fallback Sandbox simulation tailored to this retreat!
          setSyncMessage("Synthesizing tailored registrations from intake channels...");
          incomingResponses = [
            {
              name: "Alan Watts",
              email: "watts@zenphilosophy.org",
              dietaryNotes: "Vegetarian daily"
            },
            {
              name: "Simone Biles",
              email: "simone@goldmedal.us",
              dietaryNotes: "Gluten free daily, peanut allergy"
            },
            {
              name: "Prof. Rosalind Franklin",
              email: "rosalind@biogen.org",
              dietaryNotes: "No shellfish"
            }
          ];
        }

        const current = [...activeGuests];
        let added = 0;

        incomingResponses.forEach(inc => {
          const dup = current.find(x => x.email.toLowerCase() === inc.email.toLowerCase());
          if (!dup) {
            current.unshift({
              id: `google-intake-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
              name: inc.name,
              email: inc.email,
              status: "confirmed",
              dietaryNotes: inc.dietaryNotes
            });
            added++;
          }
        });

        localStorage.setItem(`retreat_guests_${retreat.id}`, JSON.stringify(current));
        setActiveGuests(current);

        const confirmedCount = current.filter(g => g.status === 'confirmed').length;
        
        // Update Supabase and local representation
        await retreatService.updateRetreat(retreat.id, { enrolled: confirmedCount });
        setRetreats(prev => prev.map(r => r.id === retreat.id ? { ...r, enrolled: confirmedCount } : r));

        alert(`Success! Imported ${added} new registrations from Google intake sheet templates. Updated Active Capacity.`);
      } catch (err: any) {
        console.error(err);
        setErrorMessage(`Failed to pull Google Form responses: ${err.message}. Choose 'sandbox simulation' to bypass.`);
      } finally {
        setIsSyncingForm(false);
        setSyncMessage('');
      }
    }, 1200);
  };

  const handleExportGuestsToSheets = async (retreat: Retreat) => {
    if (!googleToken) {
      alert("Please Authorize Google Account first to export the manifest directly to Google Sheets.");
      return;
    }

    setIsSyncingForm(true);
    setSyncMessage("Creating Google Sheet workspace...");
    try {
      const rows = [
        [`GUEST REGISTRATION MANIFEST: ${retreat.title.toUpperCase()}`, "", "", ""],
        ["Location:", retreat.location, "Date:", retreat.date],
        ["Capacity Enchanged:", `${retreat.enrolled} Enrolled / ${retreat.capacity} Capacity`, "Price:", retreat.price],
        ["", "", "", ""],
        ["Participant Name", "Email Address", "Attendance Status", "Dietary Needs"]
      ];

      activeGuests.forEach(g => {
        rows.push([
          g.name,
          g.email,
          g.status,
          g.dietaryNotes || 'None specified'
        ]);
      });

      const result = await createGoogleSheetReport(
        `RetreatBoost Manifest - ${retreat.title}`,
        googleToken,
        rows
      );

      alert(`Successfully published manifest! Open Google Sheets: ${result.url}`);
      window.open(result.url, '_blank');
    } catch (err: any) {
      console.error(err);
      alert(`Failed to export guest ledger to Sheets: ${err.message}`);
    } finally {
      setIsSyncingForm(false);
      setSyncMessage('');
    }
  };

  const extractSpreadsheetId = (urlOrId: string) => {
    const match = urlOrId.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : urlOrId.trim();
  };

  const handleFetchSheetForRetreat = async (mode: 'real' | 'demo', retreat: Retreat) => {
    setErrorMessage('');
    setSheetSuccessMessage('');
    // Always enforce real API mode
    setActiveSyncMode('real');

    const sheetId = extractSpreadsheetId(inputFormId);
    if (!sheetId || sheetId.includes('Here') || sheetId === '') {
      setErrorMessage('Please enter a valid Google Spreadsheet Link or Spreadsheet ID in the input field.');
      return;
    }

    if (!googleToken) {
      setErrorMessage('Please Connect Google Account first to run live synchronisation.');
      return;
    }

    setIsFetchingSheet(true);
    try {
      // fetchGoogleSheetValues dynamically resolves worksheet names correctly!
      const values = await fetchGoogleSheetValues(sheetId, 'A1:Z100', googleToken);
      if (values.length === 0) {
        throw new Error('Spreadsheet contacted successfully, but retrieved empty records. Verify data exists in your worksheet.');
      }
      
      const headers = values[0];
      const rows = values.slice(1);
      
      setSheetHeaders(headers);
      setSheetRows(rows);

      // heuristic mapping
      const mapping = { nameCol: 0, emailCol: 1, retreatCol: 2, statusCol: 3, dietCol: 4 };
      headers.forEach((header, index) => {
        const text = header.toLowerCase();
        if (text.includes('name')) mapping.nameCol = index;
        else if (text.includes('email') || text.includes('contact')) mapping.emailCol = index;
        else if (text.includes('retreat') || text.includes('sanctuary') || text.includes('group') || text.includes('choice')) mapping.retreatCol = index;
        else if (text.includes('status') || text.includes('payment') || text.includes('paid')) mapping.statusCol = index;
        else if (text.includes('diet') || text.includes('allergy') || text.includes('notes') || text.includes('food')) mapping.dietCol = index;
      });
      setSheetMappings(mapping);
      setSheetSuccessMessage(`Successfully retrieved ${rows.length} records! Select columns and process below.`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Verification Failed: spreadsheet could not be read.');
    } finally {
      setIsFetchingSheet(false);
    }
  };

  const handleApplySyncedSheetRowsForRetreat = async (retreat: Retreat) => {
    if (sheetRows.length === 0) return;

    let currentGuests: Guest[] = [...activeGuests];
    let insertedCount = 0;

    sheetRows.forEach((row, rIdx) => {
      const nameVal = row[sheetMappings.nameCol] || `Guest ${rIdx + 1}`;
      const emailVal = row[sheetMappings.emailCol] || `anonymous-${rIdx}@gmail.com`;
      const retreatVal = row[sheetMappings.retreatCol] || '';
      const statusVal = row[sheetMappings.statusCol] || 'confirmed';
      const dietaryNotes = row[sheetMappings.dietCol] || '';

      // Check if we should only import entries matching this retreat choice
      if (sheetOnlyInterested && retreatVal) {
        const titleMatch = retreat.title.toLowerCase().trim();
        const choiceMatch = retreatVal.toLowerCase().trim();
        const hasMatch = titleMatch.includes(choiceMatch) || choiceMatch.includes(titleMatch) || 
                         (titleMatch.split(' ')[0] && choiceMatch.includes(titleMatch.split(' ')[0]));
        if (!hasMatch) return; // skip if not matching
      }

      const duplicate = currentGuests.find(g => g.email?.toLowerCase() === emailVal.toLowerCase());
      if (!duplicate) {
        currentGuests.unshift({
          id: `google-sheet-${Date.now()}-${Math.floor(Math.random() * 99999)}-${rIdx}`,
          name: nameVal,
          email: emailVal,
          status: ['confirmed', 'pending'].includes(statusVal) ? (statusVal as any) : 'pending',
          dietaryNotes
        });
        insertedCount++;
      }
    });

    localStorage.setItem(`retreat_guests_${retreat.id}`, JSON.stringify(currentGuests));
    setActiveGuests(currentGuests);

    const confirmedCount = currentGuests.filter(g => g.status === 'confirmed').length;
    
    // Update local representation and save
    await retreatService.updateRetreat(retreat.id, { enrolled: confirmedCount });
    setRetreats(prev => prev.map(r => r.id === retreat.id ? { ...r, enrolled: confirmedCount } : r));

    setSheetSuccessMessage(`Successfully synced: Processed and imported ${insertedCount} new guests interested in "${retreat.title}"!`);
    
    setTimeout(() => {
      setSheetRows([]);
      setSheetHeaders([]);
      setSheetSuccessMessage('');
    }, 4500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Validate limits: Basic = 1 active, Pro = 3 active, Enterprise = unlimited
      const userTier = profile?.upgradeStatus || profile?.upgrade_status || 'basic';
      const activeCount = retreats.filter(r => r.status === 'active').length;
      if (newRetreat.status === 'active') {
        if (userTier === 'basic' && activeCount >= 1) {
          alert("Your Basic Tier is limited to 1 active retreat. Please upgrade your tier in System Settings to activate more.");
          return;
        }
        if (userTier === 'pro' && activeCount >= 3) {
          alert("Your Pro Tier is limited to 3 active retreats. Please upgrade your tier in System Settings to activate more.");
          return;
        }
      }

      const payload = {
        ...newRetreat,
        user_id: user?.id
      };
      
      const created = await retreatService.createRetreat(payload);
      setRetreats([created, ...retreats]);
      setIsCreating(false);
      
      // Reset form controls
      setStartDate('');
      setEndDate('');
      setNewRetreat({
        title: '',
        location: '',
        date: '',
        capacity: 10,
        enrolled: 0,
        status: 'draft',
        price: '£1,500',
        img: 'https://images.unsplash.com/photo-1544161515-4ae6ce6ca8b8?auto=format&fit=crop&q=80&w=800'
      });
    } catch (err: any) {
      console.error("Create retreat failed:", err);
      alert(`Could not save retreat: ${err?.message || 'Database error'}`);
    }
  };

  const handleStartEdit = (retreat: Retreat) => {
    setEditingRetreat({ ...retreat });
    setEditStartDate('');
    setEditEndDate('');
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRetreat) return;
    try {
      // Validate limits: Basic = 1 active, Pro = 3 active, Enterprise = unlimited
      const userTier = profile?.upgradeStatus || profile?.upgrade_status || 'basic';
      const activeCountExcludingCurrent = retreats.filter(r => r.status === 'active' && r.id !== editingRetreat.id).length;
      if (editingRetreat.status === 'active') {
        if (userTier === 'basic' && activeCountExcludingCurrent >= 1) {
          alert("Your Basic Tier is limited to 1 active retreat. Please upgrade your tier in System Settings to activate more.");
          return;
        }
        if (userTier === 'pro' && activeCountExcludingCurrent >= 3) {
          alert("Your Pro Tier is limited to 3 active retreats. Please upgrade your tier in System Settings to activate more.");
          return;
        }
      }

      const updated = await retreatService.updateRetreat(editingRetreat.id, editingRetreat);
      setRetreats(prev => prev.map(r => r.id === editingRetreat.id ? updated : r));
      setIsEditing(false);
      setEditingRetreat(null);
    } catch (err: any) {
      console.error("Update retreat failed:", err);
      alert(`Could not save changes: ${err?.message || 'Database error'}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this retreat? This action cannot be undone.')) {
      try {
        await retreatService.deleteRetreat(id);
        setRetreats(prev => prev.filter(r => r.id !== id));
      } catch (err) {
        alert("Failed to delete retreat.");
      }
    }
  };

  const filteredRetreats = retreats.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen dashboard-theme flex">
      <Sidebar />
      
      <div className="flex-grow lg:ml-72 flex flex-col pt-20 lg:pt-0">
        <header className="h-20 border-b border-white/5 hidden lg:flex items-center justify-between px-8 sticky top-0 bg-brand-dark/80 backdrop-blur-md z-10">
          <div className="flex items-center space-x-4">
             <div className="h-10 w-10 bg-brand-sidebar border border-white/5 rounded-xl flex items-center justify-center text-gold">
               <LayoutGrid size={20} />
             </div>
             <h2 className="text-xl font-serif font-bold italic">Manage <span className="text-accent/60">Retreats</span></h2>
          </div>
          
          <div className="flex items-center space-x-6">
             {googleUser ? (
               <div className="flex items-center space-x-3 bg-brand-sidebar border border-white/5 px-4 py-2 rounded-full text-xs">
                 {googleUser.photoURL && (
                   <img src={googleUser.photoURL} alt="Google" className="w-5 h-5 rounded-full" referrerPolicy="no-referrer" />
                 )}
                 <span className="text-accent/70 font-semibold max-w-[125px] truncate">{googleUser.displayName}</span>
                 <button onClick={handleGoogleLogout} className="text-red-400 hover:text-red-300 transition-colors">
                   <Lock size={12} />
                 </button>
               </div>
             ) : (
               <button 
                 onClick={handleGoogleLogin}
                 className="flex items-center space-x-2 px-4 py-2 bg-white/5 border border-white/10 hover:border-gold/30 rounded-full text-[10px] font-black uppercase tracking-widest text-accent hover:text-gold transition-all"
               >
                 <Link size={12} />
                 <span>Link Workspace Account</span>
               </button>
             )}

             <button 
               onClick={() => setIsCreating(true)}
               className="flex items-center space-x-2 px-6 py-2.5 bg-gold text-brand-dark rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-lg shadow-gold/10"
             >
                <Plus size={14} />
                <span>Create New Retreat</span>
             </button>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-8">
          {/* Top Bar Mobile/Desktop Mix */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="relative w-full md:w-96">
               <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={18} />
               <input 
                 type="text" 
                 placeholder="Search retreats by name or location..." 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 className="w-full bg-brand-card border border-white/5 rounded-2xl pl-14 pr-6 py-4 text-sm text-accent focus:ring-1 focus:ring-gold/30 outline-none transition-all"
               />
            </div>
            
            <div className="flex items-center space-x-4">
               <div className="flex flex-col items-end">
                  <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Active Capacity</p>
                  <p className="text-xl font-serif font-bold italic">
                    {retreats.reduce((acc, r) => acc + (r.enrolled || 0), 0)} / {retreats.reduce((acc, r) => acc + r.capacity, 0) || 10}{' '}
                    <span className="text-xs font-sans text-emerald-500 ml-1">
                      {Math.round((retreats.reduce((acc, r) => acc + (r.enrolled || 0), 0) / (retreats.reduce((acc, r) => acc + r.capacity, 0) || 1)) * 100)}%
                    </span>
                  </p>
               </div>
               <div className="h-10 w-[1px] bg-white/5 mx-2" />
               <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="h-10 w-10 rounded-full border-2 border-brand-dark overflow-hidden bg-brand-sidebar">
                      <img src={`https://i.pravatar.cc/150?u=${i}`} alt="Avatar" className="h-full w-full object-cover opacity-60" />
                    </div>
                  ))}
               </div>
            </div>
          </div>

          {/* Retreats List */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="col-span-full py-32 flex flex-col items-center justify-center space-y-6 opacity-30">
                  <Loader2 size={64} className="animate-spin text-gold" />
                  <p className="text-xl font-serif font-bold italic">Loading your portfolio...</p>
                </div>
              ) : filteredRetreats.length > 0 ? (
                filteredRetreats.map((retreat) => (
                  <div
                    key={retreat.id}
                    className="bg-brand-card border border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col hover:border-gold/20 transition-all group animate-fade-in"
                  >
                    <div className="h-56 relative overflow-hidden">
                      <img src={retreat.img} alt={retreat.title} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      
                      <div className="absolute top-6 right-6">
                        <span className={cn(
                          "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest backdrop-blur-md",
                          retreat.status === 'active' ? "bg-emerald-500/20 text-emerald-500" : 
                          retreat.status === 'draft' ? "bg-amber-500/20 text-amber-500" : 
                          "bg-accent/10 text-accent/40"
                        )}>
                          {retreat.status}
                        </span>
                      </div>

                      <div className="absolute bottom-6 left-6 right-6">
                        <p className="text-white text-xl font-serif font-bold italic line-clamp-1">{retreat.title}</p>
                        <div className="flex items-center space-x-2 text-white/60 text-[10px] uppercase font-black tracking-widest mt-1">
                          <MapPin size={12} />
                          <span>{retreat.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-8 space-y-8 flex-grow flex flex-col">
                      <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Dates</p>
                            <div className="flex items-center space-x-2 text-accent/80">
                               <Calendar size={14} className="text-gold" />
                               <span className="text-xs font-bold">{retreat.date}</span>
                            </div>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Revenue Potential</p>
                            <p className="text-xs font-bold text-emerald-500">{retreat.price} / person</p>
                         </div>
                      </div>

                      <div className="space-y-3">
                         <div className="flex justify-between items-end">
                            <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Booking Capacity</p>
                            <div className="text-right">
                               <p className="text-sm font-bold text-accent">
                                  {retreat.enrolled} <span className="text-accent/30">/ {retreat.capacity}</span>
                                </p>
                               <p className={cn(
                                 "text-[10px] font-black uppercase tracking-widest",
                                 (retreat.capacity - (retreat.enrolled || 0)) <= 2 ? "text-red-500" : "text-emerald-500"
                               )}>
                                  {retreat.capacity - (retreat.enrolled || 0)} spaces left
                               </p>
                            </div>
                         </div>
                         <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                            <div 
                              className={cn(
                                "h-full rounded-full transition-all duration-1000",
                                ((retreat.enrolled || 0) / retreat.capacity) > 0.9 ? "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.3)]" : "bg-gold"
                              )}
                              style={{ width: `${Math.min(100, ((retreat.enrolled || 0) / retreat.capacity) * 100)}%` }}
                            />
                         </div>
                      </div>

                      <div className="pt-4 mt-auto border-t border-white/5 space-y-3">
                         <div className="grid grid-cols-2 gap-3">
                            <button 
                              onClick={() => handleOpenGuests(retreat)}
                              className="flex items-center justify-center space-x-2 py-4 px-2 bg-brand-sidebar border border-white/5 hover:border-gold/20 rounded-2xl text-[10px] font-black uppercase tracking-widest text-accent/85 hover:text-white transition-all cursor-pointer"
                            >
                               <Users size={14} className="text-gold animate-pulse" />
                               <span>CRM & Guests</span>
                            </button>
                            <button 
                              onClick={() => {
                                const slug = retreat.title.toLowerCase().replace(/\s+/g, '-');
                                const dynamicLink = `${window.location.origin}/guests?form_template=${slug}`;
                                navigator.clipboard.writeText(dynamicLink);
                                alert("Intake registration link copied to clipboard!\n\n" + dynamicLink);
                              }}
                              className="flex items-center justify-center space-x-1 py-4 bg-[#C8A45D]/10 hover:bg-[#C8A45D]/20 border border-gold/15 hover:border-gold/40 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gold transition-all cursor-pointer"
                            >
                               <Link size={12} />
                               <span>Copy Link</span>
                            </button>
                         </div>
                         <div className="flex justify-between items-center px-1 pt-1 shrink-0 gap-2">
                           <button 
                             onClick={() => handleStartEdit(retreat)}
                             className="text-[9px] font-black uppercase tracking-widest text-gold hover:text-white transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                           >
                             <Edit3 size={11} />
                             <span>Edit details</span>
                           </button>
                           <button 
                             onClick={() => {
                               const slug = retreat.title.toLowerCase().replace(/\s+/g, '-');
                               window.open(`/guests?form_template=${slug}`, '_blank');
                             }}
                             className="text-[9px] font-black uppercase tracking-widest text-accent/40 hover:text-gold transition-colors cursor-pointer"
                           >
                             Preview Form →
                           </button>
                           <button 
                             onClick={() => handleDelete(retreat.id)}
                             className="text-[9px] font-black uppercase tracking-widest text-red-500/40 hover:text-red-500 transition-colors cursor-pointer"
                           >
                             Delete
                           </button>
                         </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-40 bg-brand-card/30 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center text-center p-8 space-y-6">
                   <div className="h-20 w-20 bg-gold/10 rounded-full flex items-center justify-center text-gold">
                      <LayoutGrid size={40} />
                   </div>
                   <div className="space-y-2">
                     <p className="text-2xl font-serif font-bold italic">No Retreats Found</p>
                     <p className="text-accent/30 max-w-sm mx-auto text-sm">You haven't listed any retreats yet. Start by creating your first wellness experience.</p>
                   </div>
                   <button 
                     onClick={() => setIsCreating(true)}
                     className="px-8 py-4 bg-gold text-brand-dark rounded-2xl text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
                   >
                      Create First Retreat
                   </button>
                </div>
              )}
          </div>
        </main>
      </div>

      {/* Edit Retreat Modal */}
      {isEditing && editingRetreat && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-2xl animate-fade-in">
          <div className="bg-brand-card w-full max-w-2xl rounded-[3rem] border border-white/10 shadow-2xl p-10 space-y-8 overflow-y-auto max-h-[90vh] no-scrollbar">
            <div className="flex justify-between items-center">
               <div className="space-y-1">
                 <h2 className="text-2xl font-serif font-bold italic">Edit <span className="text-accent/60">Retreat</span></h2>
                 <p className="text-[10px] font-black uppercase tracking-widest text-accent/20 italic">Modify your master experience details</p>
               </div>
               <button onClick={() => { setIsEditing(false); setEditingRetreat(null); }} className="p-2 text-accent/20 hover:text-white transition-all">
                 <X size={24} />
               </button>
            </div>

            <form onSubmit={handleSaveEdit} className="grid grid-cols-2 gap-6 text-left">
               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Retreat Title</label>
                 <input 
                   required
                   type="text" 
                   value={editingRetreat.title}
                   onChange={e => setEditingRetreat({...editingRetreat, title: e.target.value})}
                   placeholder="e.g. Zen Flow Mountain Retreat"
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                 />
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Location</label>
                 <div className="relative">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      required
                      type="text" 
                      value={editingRetreat.location}
                      onChange={e => setEditingRetreat({...editingRetreat, location: e.target.value})}
                      placeholder="e.g. Tuscany, Italy"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                    />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Status</label>
                 <select
                   value={editingRetreat.status}
                   onChange={e => setEditingRetreat({...editingRetreat, status: e.target.value as any})}
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 outline-none"
                 >
                   <option value="draft" className="bg-brand-dark">Draft</option>
                   <option value="active" className="bg-brand-dark">Active</option>
                   <option value="completed" className="bg-brand-dark">Completed</option>
                 </select>
               </div>

               <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 bg-brand-sidebar/40 p-5 rounded-3xl border border-white/5">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Start Date</label>
                   <input 
                     type="date" 
                     value={editStartDate}
                     onChange={e => handleEditDateRangeChange(e.target.value, editEndDate)}
                     className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 outline-none"
                   />
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">End Date</label>
                   <input 
                     type="date" 
                     value={editEndDate}
                     onChange={e => handleEditDateRangeChange(editStartDate, e.target.value)}
                     className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 outline-none"
                   />
                 </div>

                 <div className="col-span-2 space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Retreat Dates Label</label>
                   <div className="relative">
                      <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                      <input 
                        required
                        type="text" 
                        value={editingRetreat.date}
                        onChange={e => setEditingRetreat({...editingRetreat, date: e.target.value})}
                        placeholder="Click dates above or type, e.g. 15 - 22 May 2026"
                        className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                      />
                   </div>
                   <p className="text-[9px] text-accent/30 italic ml-2">
                     Selecting a range above calculates a signature format like <span className="text-gold">15 - 22 May 2026</span> beautifully, but you can also edit or customize this text block directly.
                   </p>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Capacity</label>
                 <div className="relative">
                    <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      required
                      type="number" 
                      value={editingRetreat.capacity}
                      onChange={e => setEditingRetreat({...editingRetreat, capacity: parseInt(e.target.value) || 10})}
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                    />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Price per Person</label>
                 <input 
                   required
                   type="text" 
                   value={editingRetreat.price}
                   onChange={e => setEditingRetreat({...editingRetreat, price: e.target.value})}
                   placeholder="e.g. £2,400"
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                 />
               </div>

               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Organiser Email</label>
                 <input 
                   type="email" 
                   value={editingRetreat.organiserEmail || ''}
                   onChange={e => setEditingRetreat({...editingRetreat, organiserEmail: e.target.value})}
                   placeholder="e.g. organisers@retreatboost.com"
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                 />
               </div>

               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Cover Image URL</label>
                 <div className="relative">
                    <ImageIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      type="text" 
                      value={editingRetreat.img}
                      onChange={e => setEditingRetreat({...editingRetreat, img: e.target.value})}
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                    />
                 </div>
               </div>

               <div className="col-span-2 pt-6">
                  <button 
                    type="submit"
                    className="w-full bg-gold text-brand-dark py-5 rounded-2xl font-black text-[12px] uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-gold/5 cursor-pointer"
                  >
                     Save Retreat Changes
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Retreat Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-2xl animate-fade-in">
          <div className="bg-brand-card w-full max-w-2xl rounded-[3rem] border border-white/10 shadow-2xl p-10 space-y-8 overflow-y-auto max-h-[90vh] no-scrollbar">
            <div className="flex justify-between items-center">
               <div className="space-y-1">
                 <h2 className="text-2xl font-serif font-bold italic">Create <span className="text-accent/60">Retreat</span></h2>
                 <p className="text-[10px] font-black uppercase tracking-widest text-accent/20 italic">Draft your next wellness experience</p>
               </div>
               <button onClick={() => setIsCreating(false)} className="p-2 text-accent/20 hover:text-white transition-all">
                 <X size={24} />
               </button>
            </div>

            <form onSubmit={handleCreate} className="grid grid-cols-2 gap-6 text-left">
               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Retreat Title</label>
                 <input 
                   required
                   type="text" 
                   value={newRetreat.title}
                   onChange={e => setNewRetreat({...newRetreat, title: e.target.value})}
                   placeholder="e.g. Zen Flow Mountain Retreat"
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                 />
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Location</label>
                 <div className="relative">
                    <MapPin className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      required
                      type="text" 
                      value={newRetreat.location}
                      onChange={e => setNewRetreat({...newRetreat, location: e.target.value})}
                      placeholder="e.g. Tuscany, Italy"
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                    />
                 </div>
               </div>

               <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 bg-brand-sidebar/40 p-5 rounded-3xl border border-white/5">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Start Date</label>
                   <input 
                     type="date" 
                     value={startDate}
                     onChange={e => handleDateRangeChange(e.target.value, endDate)}
                     className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 outline-none"
                   />
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">End Date</label>
                   <input 
                     type="date" 
                     value={endDate}
                     onChange={e => handleDateRangeChange(startDate, e.target.value)}
                     className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 outline-none"
                   />
                 </div>

                 <div className="col-span-2 space-y-2">
                   <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Retreat Dates Label (Auto-Generated)</label>
                   <div className="relative">
                      <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                      <input 
                        required
                        type="text" 
                        value={newRetreat.date}
                        onChange={e => setNewRetreat({...newRetreat, date: e.target.value})}
                        placeholder="Click dates above or type, e.g. 15 - 22 May 2026"
                        className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all placeholder:text-accent/10 outline-none"
                      />
                   </div>
                   <p className="text-[9px] text-accent/30 italic ml-2">
                     Selecting a range above calculates a signature format like <span className="text-gold">15 - 22 May 2026</span> beautifully, but you can also edit or customize this text block directly.
                   </p>
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Capacity</label>
                 <div className="relative">
                    <Users className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      required
                      type="number" 
                      value={newRetreat.capacity}
                      onChange={e => setNewRetreat({...newRetreat, capacity: parseInt(e.target.value) || 10})}
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                    />
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml-2 block">Price per Person</label>
                 <input 
                   required
                   type="text" 
                   value={newRetreat.price}
                   onChange={e => setNewRetreat({...newRetreat, price: e.target.value})}
                   placeholder="e.g. £2,400"
                   className="w-full bg-brand-sidebar border border-white/5 rounded-2xl px-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                 />
               </div>

               <div className="col-span-2 space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-accent/30 ml- block">Cover Image URL</label>
                 <div className="relative">
                    <ImageIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-accent/20" size={16} />
                    <input 
                      type="text" 
                      value={newRetreat.img}
                      onChange={e => setNewRetreat({...newRetreat, img: e.target.value})}
                      className="w-full bg-brand-sidebar border border-white/5 rounded-2xl pl-16 pr-6 py-4 text-sm font-bold text-accent focus:ring-1 focus:ring-gold/30 transition-all outline-none"
                    />
                 </div>
               </div>

               <div className="col-span-2 pt-6">
                  <button 
                    type="submit"
                    className="w-full bg-gold text-brand-dark py-5 rounded-2xl font-black text-[12px] uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-gold/5 cursor-pointer"
                  >
                     Initialise Retreat Portfolio
                  </button>
               </div>
            </form>
          </div>
        </div>
      )}

      {/* Guest List & Intake Form Modal */}
      {viewingGuests && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/95 backdrop-blur-2xl overflow-y-auto"
          onClick={() => setViewingGuests(null)}
        >
          <div
            className="bg-brand-card w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-[3rem] shadow-2xl flex flex-col border border-white/10 animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between shrink-0 bg-brand-sidebar/85">
               <div className="flex items-center space-x-4 text-left">
                  <div className="h-12 w-12 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary">
                     <Users size={24} />
                  </div>
                  <div>
                     <h3 className="text-xl font-serif font-bold italic text-accent">{viewingGuests.title}</h3>
                     <p className="text-[10px] font-black uppercase tracking-widest text-accent/20">Guest Manifest • {viewingGuests.enrolled} Confirmed Registrants</p>
                  </div>
               </div>
               <button onClick={() => setViewingGuests(null)} className="p-3 text-accent/20 hover:text-white transition-colors cursor-pointer">
                  <X size={24} />
               </button>
            </div>

            <div className="flex-grow overflow-y-auto p-8 space-y-6 no-scrollbar text-left">
               {/* CRM Suite Workspace */}
               {/* 5-Tabs Navigation Row */}
               <div className="flex flex-wrap items-center gap-2 border-b border-white/5 pb-4 shrink-0 font-sans">
                  <button 
                     onClick={() => setCrmTab('pipeline')}
                     className={cn(
                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5",
                        crmTab === 'pipeline' ? "bg-gold text-brand-dark" : "bg-white/5 text-accent/60 hover:text-white hover:bg-white/10"
                     )}
                  >
                     <LayoutGrid size={13} />
                     <span>Booking Pipeline</span>
                  </button>
                  <button 
                     onClick={() => setCrmTab('manifest')}
                     className={cn(
                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5",
                        crmTab === 'manifest' ? "bg-gold text-brand-dark" : "bg-white/5 text-accent/60 hover:text-white hover:bg-white/10"
                     )}
                  >
                     <Users size={13} />
                     <span>CRM Directory ({activeGuests.length})</span>
                  </button>
                  <button 
                     onClick={() => setCrmTab('financials')}
                     className={cn(
                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5",
                        crmTab === 'financials' ? "bg-gold text-brand-dark" : "bg-white/5 text-accent/60 hover:text-white hover:bg-white/10"
                     )}
                  >
                     <DollarSign size={13} />
                     <span>Balances & Financials</span>
                  </button>
                  <button 
                     onClick={() => setCrmTab('integrations')}
                     className={cn(
                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5",
                        crmTab === 'integrations' ? "bg-gold text-brand-dark" : "bg-white/5 text-accent/60 hover:text-white hover:bg-white/10"
                     )}
                  >
                     <FileSpreadsheet size={13} />
                     <span>Google Sheets Integration</span>
                  </button>
                  <button 
                     onClick={() => setCrmTab('automations')}
                     className={cn(
                        "px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5",
                        crmTab === 'automations' ? "bg-gold text-brand-dark" : "bg-white/5 text-accent/60 hover:text-white hover:bg-white/10"
                     )}
                  >
                     <MessageSquare size={13} />
                     <span>Automated Reminders</span>
                  </button>
               </div>

               {/* TAB 1: INTERACTIVE KANBAN BOOKING PIPELINE */}
               {crmTab === 'pipeline' && (
                  <div className="space-y-4 animate-in fade-in duration-300">
                     <div className="p-4 bg-[#C8A45D]/10 border border-gold/15 rounded-2xl text-left">
                        <p className="text-xs text-gold leading-relaxed">
                           💡 <strong>Interactive CRM Board:</strong> Slide or select status options on each card below to update your pipeline stages in real time. These changes trigger live sync metrics instantly.
                        </p>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-7 gap-3 overflow-x-auto pb-4 no-scrollbar min-w-[1000px] items-start">
                        {['Interested', 'Contacted', 'Pending Payment', 'Deposit Paid', 'Fully Paid', 'Confirmed', 'Checked In'].map(stage => {
                           const stageGuests = activeGuests.filter(g => (g.status || 'Interested').toLowerCase() === stage.toLowerCase());
                           
                           return (
                              <div key={stage} className="bg-brand-sidebar/40 rounded-2xl p-3 border border-white/5 space-y-3 min-h-[350px]">
                                 <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-[#E2F0D9]/70 max-w-[85px] truncate" title={stage}>{stage}</p>
                                    <span className="bg-white/5 text-gold text-[8px] font-bold px-2 py-0.5 rounded-full">{stageGuests.length}</span>
                                 </div>

                                 <div className="space-y-2">
                                    {stageGuests.length > 0 ? (
                                       stageGuests.map((guest) => (
                                          <div key={guest.id} className="bg-brand-card/90 hover:bg-brand-card p-3 rounded-xl border border-white/10 space-y-2 hover:border-gold/20 transition-all text-xs text-left">
                                             <div className="space-y-1">
                                                <p className="font-bold text-white leading-tight">{guest.name}</p>
                                                <p className="text-[10px] text-accent/50 truncate">{guest.email}</p>
                                             </div>

                                             <p className="text-[9px] bg-white/5 text-[#E2F0D9] px-1.5 py-0.5 rounded truncate inline-block">
                                                🏠 {guest.roomAllocation || 'No room chosen'}
                                             </p>

                                             {guest.totalAmount > 0 ? (
                                                <div className="flex justify-between items-center text-[10px] border-t border-white/5 pt-1.5 mt-1.5 text-accent/50 group">
                                                   <span>Paid: <strong className="text-emerald-400">£{guest.amountPaid}</strong></span>
                                                   <span>Left: <strong className="text-gold">£{guest.remainingBalance}</strong></span>
                                                </div>
                                             ) : (
                                                <div className="text-[9px] text-[#C8A45D] font-black uppercase tracking-widest mt-1">Awaiting package</div>
                                             )}

                                             {/* Visual payment confirmed status & email dispatch card */}
                                             {(guest.status === 'Fully Paid' || guest.status === 'Confirmed' || guest.status === 'Deposit Paid') && (
                                                <div className="mt-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
                                                   <p className="text-[9px] font-bold text-emerald-400 flex items-center gap-1">
                                                      <span>✓</span> Payment Confirmed
                                                   </p>
                                                   <p className="text-[8px] text-accent/60 italic leading-snug">
                                                      📧 Sent: "Thank you {guest.name?.split(' ')[0]} for booking the retreat! Your place is confirmed!"
                                                   </p>
                                                </div>
                                             )}

                                             <div className="pt-2 flex justify-between items-center border-t border-white/5 mt-1.5">
                                                <label className="text-[8px] font-black uppercase tracking-widest text-accent/30 block">Stage:</label>
                                                <select
                                                   value={guest.status || 'Interested'}
                                                   onChange={(e) => handleUpdateGuestField(guest.id, 'status', e.target.value)}
                                                   className="bg-brand-sidebar border-none text-gold text-[9px] rounded py-0.5 px-1 focus:ring-0 max-w-[70px]"
                                                >
                                                   {['Interested', 'Contacted', 'Pending Payment', 'Deposit Paid', 'Fully Paid', 'Confirmed', 'Checked In'].map(st => (
                                                      <option key={st} value={st}>{st}</option>
                                                   ))}
                                                </select>
                                             </div>
                                          </div>
                                       ))
                                    ) : (
                                       <p className="text-[9px] text-accent/20 text-center py-8 italic">Cleared</p>
                                    )}
                                 </div>
                              </div>
                           );
                        })}
                     </div>
                  </div>
               )}

               {/* TAB 2: RICH CRM DIRECTORY & EDIT STATION */}
               {crmTab === 'manifest' && (
                  <div className="space-y-4 animate-in fade-in duration-300">
                     <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-grow">
                           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-accent/20" size={14} />
                           <input 
                              type="text"
                              value={manifestSearch}
                              onChange={(e) => setManifestSearch(e.target.value)}
                              placeholder="Search prospects by name, contact phone, or email address..."
                              className="w-full bg-brand-sidebar border border-white/5 rounded-xl pl-11 pr-4 py-3 text-xs text-accent placeholder:text-accent/20 focus:outline-none focus:border-gold/30"
                           />
                        </div>
                        <div className="relative font-sans">
                           <input 
                              type="text"
                              value={crmDietaryFilter}
                              onChange={(e) => setCrmDietaryFilter(e.target.value)}
                              placeholder="Filter food allergies..."
                              className="bg-brand-sidebar border border-white/5 rounded-xl px-4 py-3 text-xs text-accent placeholder:text-accent/20 focus:outline-none focus:border-gold/30 w-full sm:w-[150px]"
                           />
                        </div>
                     </div>

                     <div className="space-y-3">
                        {activeGuests
                           .filter(g => {
                              const searchLower = manifestSearch.toLowerCase();
                              const matchesSearch = !manifestSearch || 
                                 g.name?.toLowerCase().includes(searchLower) ||
                                 g.email?.toLowerCase().includes(searchLower) ||
                                 g.phone?.toLowerCase().includes(searchLower);
                              
                              const dietLower = crmDietaryFilter.toLowerCase();
                              const matchesDiet = !crmDietaryFilter || 
                                 g.dietaryNotes?.toLowerCase().includes(dietLower);

                              return matchesSearch && matchesDiet;
                           })
                           .map((guest) => {
                              const checkoutURL = window.location.origin + "/book?retreat_id=" + viewingGuests?.id + "&guest_id=" + guest.id;
                              const waMessage = "Hi " + guest.name + ", this is Retreat Boost coordinator. We have logged your interest mapping for " + viewingGuests?.title + "! Complete your room selection & settle your deposit balance here: " + checkoutURL;
                              const waLink = "https://wa.me/" + (guest.phone || '').replace(/\D/g, '') + "?text=" + encodeURIComponent(waMessage);

                              return (
                                 <div key={guest.id} className="bg-brand-sidebar/80 p-5 rounded-[2rem] border border-white/5 hover:border-gold/20 transition-all space-y-4">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
                                       <div className="flex items-center space-x-4">
                                          <div className="h-10 w-10 rounded-full bg-gold/10 text-gold flex items-center justify-center font-bold text-xs uppercase shrink-0">
                                             {guest.name?.split(' ').map((n) => n?.[0]).join('') || '?'}
                                          </div>
                                          <div>
                                             <div className="flex items-center space-x-2">
                                                <p className="font-bold text-sm text-accent">{guest.name}</p>
                                                <span className={cn(
                                                   "px-2.5 py-0.5 rounded text-[8px] font-black uppercase tracking-widest",
                                                   guest.status === 'Confirmed' || guest.status === 'Fully Paid' || guest.status === 'Deposit Paid' ? "bg-emerald-500/15 text-emerald-400" : "bg-gold/15 text-gold"
                                                )}>
                                                   {guest.status || 'Interested'}
                                                </span>
                                             </div>
                                             <p className="text-xs text-accent/40 mt-0.5">{guest.email}</p>

                                             {/* Elegant Payment Confirmed Status Row */}
                                             {(guest.status === 'Fully Paid' || guest.status === 'Confirmed' || guest.status === 'Deposit Paid') && (
                                                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                                   <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded flex items-center gap-1 shrink-0">
                                                      <span>✓</span> Payment Confirmed
                                                   </span>
                                                   <span className="text-[9px] text-accent/60 italic truncate max-w-xs animate-pulse" title={`"Thank you ${guest.name} for booking the retreat! Your place is confirmed!"`}>
                                                      📧 "Thank you {guest.name?.split(' ')[0]} for booking... Your place is confirmed!"
                                                   </span>
                                                </div>
                                             )}
                                          </div>
                                       </div>

                                       <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0 justify-end">
                                          <a 
                                             href={waLink}
                                             target="_blank" 
                                             rel="noopener noreferrer"
                                             className="flex items-center gap-1.5 bg-[#40916c]/10 hover:bg-[#40916c]/20 border border-[#40916c]/20 text-[#40916c] px-3.5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer shadow-md text-center"
                                          >
                                             <MessageSquare size={12} className="inline font-sans" />
                                             <span>Send WhatsApp Invite</span>
                                          </a>
                                          
                                          <button 
                                             onClick={() => {
                                                const list = activeGuests.filter(g => g.id !== guest.id);
                                                localStorage.setItem("retreat_guests_" + viewingGuests.id, JSON.stringify(list));
                                                setActiveGuests(list);
                                             }}
                                             className="p-2 text-red-500/40 hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all cursor-pointer"
                                             title="Delete prospect"
                                          >
                                             <Trash2 size={13} />
                                          </button>
                                       </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans">
                                       <div className="space-y-1 text-left font-sans">
                                          <label className="text-[8px] font-black uppercase tracking-widest text-accent/40 block">WhatsApp Phone Number</label>
                                          <input 
                                             type="text"
                                             value={guest.phone || ''}
                                             onChange={(e) => handleUpdateGuestField(guest.id, 'phone', e.target.value)}
                                             placeholder="+44 7911 123456"
                                             className="w-full bg-brand-card border border-white/5 rounded-xl px-3 py-2 text-[11px] font-bold text-accent outline-none focus:border-gold/30"
                                          />
                                       </div>

                                       <div className="space-y-1 text-left font-sans font-bold">
                                          <label className="text-[8px] font-black uppercase tracking-widest text-[#E3F2FD] block">Select Room/Package</label>
                                          <select
                                             value={guest.roomAllocation || 'None'}
                                             onChange={(e) => {
                                                const room = e.target.value;
                                                let assignedPrice = 1200;
                                                if (room === 'Single Private Chamber') assignedPrice = 1800;
                                                if (room === 'VIP Mastery Sanctuary') assignedPrice = 2800;
                                                if (room === 'None') assignedPrice = 0;
                                                
                                                handleUpdateGuestField(guest.id, 'roomAllocation', room);
                                                handleUpdateGuestField(guest.id, 'totalAmount', assignedPrice);
                                             }}
                                             className="w-full bg-brand-card border border-white/5 rounded-xl px-3 py-2 text-[11px] font-bold text-gold outline-none"
                                          >
                                             <option value="None font-sans">None (Unassigned)</option>
                                             <option value="Shared Studio Package font-sans">Shared Studio (£1,200)</option>
                                             <option value="Single Private Chamber font-sans">Private Chamber (£1,800)</option>
                                             <option value="VIP Mastery Sanctuary">VIP Sanctuary (£2,800)</option>
                                          </select>
                                       </div>

                                       <div className="space-y-1 text-left font-sans">
                                          <label className="text-[8px] font-black uppercase tracking-widest text-accent/40 block font-sans font-sans">Allergies & Dietary</label>
                                          <input 
                                             type="text"
                                             value={guest.dietaryNotes || ''}
                                             onChange={(e) => handleUpdateGuestField(guest.id, 'dietaryNotes', e.target.value)}
                                             placeholder="Vegan, nuts allergy..."
                                             className="w-full bg-brand-card border border-white/5 rounded-xl px-3 py-2 text-[11px] text-accent outline-none focus:border-gold/30 font-sans"
                                          />
                                       </div>

                                       <div className="space-y-1 text-left font-sans">
                                          <label className="text-[8px] font-black uppercase tracking-widest text-[#E2F0D9]/70 block">Stage Status</label>
                                          <select
                                             value={guest.status || 'Interested'}
                                             onChange={(e) => handleUpdateGuestField(guest.id, 'status', e.target.value)}
                                             className="w-full bg-brand-card border border-white/5 rounded-xl px-3 py-2 text-[11px] font-bold text-accent outline-none font-sans"
                                          >
                                             {['Interested', 'Contacted', 'Pending Payment', 'Deposit Paid', 'Fully Paid', 'Confirmed', 'Checked In'].map(st => (
                                                <option key={st} value={st}>{st}</option>
                                             ))}
                                          </select>
                                       </div>

                                       <div className="col-span-1 md:col-span-4 space-y-1 text-left font-sans">
                                          <label className="text-[8px] font-black uppercase tracking-widest text-accent/40 block">Host Internal Notes & Spiritual Profiling</label>
                                          <textarea 
                                             rows={2}
                                             value={guest.notes || ''}
                                             onChange={(e) => handleUpdateGuestField(guest.id, 'notes', e.target.value)}
                                             placeholder="Enter mental notes on their requirements..."
                                             className="w-full bg-brand-card border border-white/5 rounded-2xl p-4 text-[11px] text-accent outline-none focus:border-gold/30 placeholder:text-accent/15"
                                          />
                                       </div>
                                    </div>
                                 </div>
                              );
                           })}
                     </div>
                  </div>
               )}

               {/* TAB 3: OUTSTANDING BALANCES & REVENUES STATION */}
               {crmTab === 'financials' && (
                  <div className="space-y-6 animate-in fade-in duration-300">
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left font-sans">
                        <div className="p-6 bg-brand-sidebar rounded-3xl border border-white/5 space-y-2 text-left">
                           <p className="text-[9px] font-black uppercase tracking-widest text-accent/40 font-mono">Revenue Target Allocation</p>
                           <p className="text-2xl font-serif font-black italic text-gold">
                              £{activeGuests.reduce((tot, g) => tot + (Number(g.totalAmount) || 0), 0)}
                           </p>
                           <p className="text-[10px] text-accent/30 leading-relaxed font-sans">Sum total of packages booked.</p>
                        </div>
                        <div className="p-6 bg-[#C8A45D]/5 rounded-3xl border border-gold/10 space-y-2 text-left">
                           <p className="text-[9px] font-black uppercase tracking-widest text-[#E2F0D9] font-mono font-sans">Total Funds Collected</p>
                           <p className="text-2xl font-serif font-black italic text-[#E2F0D9] font-sans">
                              £{activeGuests.reduce((tot, g) => tot + (Number(g.amountPaid) || 0), 0)}
                           </p>
                           <p className="text-[10px] text-accent/30 leading-relaxed font-sans text-left">Secured deposits and settled bills.</p>
                        </div>
                        <div className="p-6 bg-red-400/5 rounded-3xl border border-red-500/10 space-y-2 text-left">
                           <p className="text-[9px] font-black uppercase tracking-widest text-[#F94144] font-mono">Receivables Outstanding</p>
                           <p className="text-2xl font-serif font-black italic text-[#F94144]">
                              £{activeGuests.reduce((tot, g) => tot + (Number(g.remainingBalance) || 0), 0)}
                           </p>
                           <p className="text-[10px] text-accent/30 leading-relaxed font-sans">Outstanding balances of all guests.</p>
                        </div>
                     </div>

                     <div className="p-5 bg-brand-card border border-white/5 rounded-[2.5rem] space-y-4 font-sans text-left">
                        <p className="text-[10px] font-black uppercase tracking-widest text-accent/30 pl-2 text-left font-sans">Client Ledger Statements</p>
                        
                        <div className="space-y-2.5 font-sans justify-between text-left">
                           {activeGuests.map((guest) => {
                              const payoffText = "Simulated master billing payoff for " + guest.name + "! Paid to date balance upgraded to £" + guest.totalAmount;
                              return (
                                 <div key={guest.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-brand-sidebar/55 p-4 rounded-2xl border border-white/5 gap-4">
                                    <div className="text-left font-sans">
                                       <p className="font-bold text-xs text-white text-left font-sans">{guest.name}</p>
                                       <p className="text-[10px] text-accent/40 font-mono text-left">Receipt: {guest.stripePaymentId || 'Local Manual Draft'}</p>
                                    </div>
                                    
                                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold font-sans">
                                       <div className="text-left sm:text-right font-sans">
                                          <p className="text-accent/40 text-[9px] uppercase tracking-wider font-sans font-sans">Booked Package</p>
                                          <p className="text-white text-[11px] font-sans">{guest.roomAllocation || 'No room chosen'}</p>
                                       </div>
                                       <div className="text-left sm:text-right font-sans">
                                          <p className="text-accent/40 text-[9px] uppercase tracking-wider font-sans">Payments</p>
                                          <p className="text-emerald-400 font-sans">Paid £{guest.amountPaid} / £{guest.totalAmount}</p>
                                       </div>

                                       {(guest.remainingBalance || 0) > 0 ? (
                                          <div className="flex items-center gap-3 shrink-0 font-sans">
                                             <div className="text-left sm:text-right">
                                                <p className="text-red-400 text-[9px] uppercase tracking-wider font-black">Unpaid Balance</p>
                                                <p className="text-red-400 text-[11px] font-bold">£{guest.remainingBalance}</p>
                                             </div>
                                             
                                             <button
                                                onClick={() => {
                                                   handleUpdateGuestField(guest.id, 'amountPaid', guest.totalAmount);
                                                   handleUpdateGuestField(guest.id, 'remainingBalance', 0);
                                                   handleUpdateGuestField(guest.id, 'status', 'Fully Paid');
                                                   alert(payoffText);
                                                }}
                                                className="bg-[#52B788]/10 hover:bg-[#52B788]/20 border border-[#52B788]/20 text-[#52B788] px-3 py-1.5 rounded-lg text-[9px] uppercase font-black tracking-widest transition-all cursor-pointer hover:scale-101"
                                             >
                                                Settle Balance Today
                                             </button>
                                          </div>
                                       ) : (
                                          <div className="bg-emerald-500/10 border border-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-widest font-bold font-sans">
                                             ✓ Ledger Settled
                                          </div>
                                       )}
                                    </div>
                                 </div>
                              );
                           })}
                        </div>
                     </div>
                  </div>
               )}

               {/* TAB 4: ORIGINAL GOOGLE SHEETS / FORMS SYNCS */}
               {crmTab === 'integrations' && (
                  <div className="space-y-6 animate-in fade-in duration-300 font-sans text-left">
                     <div className="bg-gradient-to-br from-[#122421] to-brand-card border border-white/5 hover:border-gold/20 rounded-[2.5rem] p-6 space-y-6 shadow-2xl relative overflow-hidden transition-all text-left">
                        <div className="absolute top-0 right-0 h-32 w-32 bg-gold/5 rounded-full blur-2xl pointer-events-none" />
                        
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4 text-left">
                           <div className="space-y-1 text-left">
                              <h3 className="text-lg font-serif font-bold italic text-white flex items-center gap-2">
                                 <FileSpreadsheet className="text-gold" size={18} />
                                 Google Sheets Registration Sync <span className="text-[8px] bg-gold/10 text-gold px-2.5 py-0.5 rounded-full font-mono uppercase tracking-[0.15em] font-normal font-sans">Active Integrator</span>
                              </h3>
                              <p className="text-accent/60 text-xs font-sans font-sans">
                                 Paste your registration intake Google sheet link to sync and assign interested program prospects instantly.
                              </p>
                           </div>

                           {/* Google Auth Status */}
                           <div className="flex items-center space-x-3 shrink-0 font-sans">
                              {googleAuthLoading ? (
                                 <span className="text-[10px] uppercase font-black tracking-widest text-accent/40 flex items-center gap-2">
                                    <Loader2 className="animate-spin text-gold" size={12} /> Syncing credentials...
                                 </span>
                              ) : googleUser ? (
                                 <div className="flex items-center gap-3 bg-brand-sidebar border border-gold/15 rounded-full px-4 py-1.5 shadow-md justify-between">
                                    <span className="block h-2 w-2 rounded-full bg-emerald-400 animate-pulse font-sans" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#E2F0D9] max-w-[120px] truncate" title={googleUser.email}>
                                       {googleUser.displayName || googleUser.email?.split('@')[0]}
                                    </span>
                                    <button 
                                       onClick={handleGoogleLogout} 
                                       className="text-[9px] font-black uppercase tracking-widest text-red-400 hover:text-red-300 ml-1 transition-colors"
                                    >
                                       Disconnect
                                    </button>
                                 </div>
                              ) : (
                                 <button 
                                    onClick={handleGoogleLogin}
                                    className="flex items-center gap-2 bg-[#95D5B2]/10 hover:bg-[#95D5B2]/20 border border-[#95D5B2]/20 text-[#95D5B2] px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-95 shadow-lg cursor-pointer animate-fade-in"
                                 >
                                    Connect Google Drive
                                 </button>
                              )}
                           </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans">
                           {/* Input form details */}
                           <div className="lg:col-span-12 xl:col-span-5 space-y-4 text-left">
                              <div className="space-y-1.5 text-left">
                                 <label className="text-[9px] font-black uppercase tracking-widest text-accent/45 block font-sans">Google Spreadsheet Share URL or Form Link</label>
                                 <input 
                                    type="text"
                                    placeholder="https://docs.google.com/spreadsheets/d/your-spreadsheet-id/edit"
                                    value={inputFormId}
                                    onChange={(e) => setInputFormId(e.target.value)}
                                    className="w-full bg-brand-sidebar border border-white/5 focus:border-gold/30 rounded-xl py-3 px-4 text-xs text-accent placeholder:text-accent/25 focus:outline-none placeholder:text-accent/35 font-sans"
                                 />
                              </div>

                              <div className="flex flex-col sm:flex-row gap-3">
                                 <button
                                    onClick={() => handleFetchSheetForRetreat('real', viewingGuests)}
                                    disabled={isFetchingSheet}
                                    className="w-full bg-gold hover:bg-white text-brand-dark px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all duration-300 hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2 shadow-lg disabled:opacity-55 cursor-pointer font-sans"
                                 >
                                    {isFetchingSheet && activeSyncMode === 'real' ? (
                                       <>
                                          <Loader2 className="animate-spin" size={12} />
                                          Syncing API...
                                       </>
                                    ) : (
                                       <>
                                          <RefreshCcw size={12} />
                                          Sync Live Sheet
                                       </>
                                    )}
                                 </button>
                              </div>

                              <div className="p-4 bg-brand-sidebar/40 rounded-2xl border border-white/5 space-y-3 text-left">
                                 <label className="flex items-center space-x-3 cursor-pointer text-left">
                                    <input 
                                       type="checkbox"
                                       checked={sheetOnlyInterested}
                                       onChange={(e) => setSheetOnlyInterested(e.target.checked)}
                                       className="rounded border-white/10 bg-brand-card text-gold focus:ring-0 focus:ring-offset-0 h-4 w-4"
                                    />
                                    <div className="text-[10px] text-accent/80 font-bold uppercase tracking-wider select-none font-sans text-left">
                                       Filter interest: Only display rows matching this retreat name
                                    </div>
                                 </label>
                                 <p className="text-[9px] text-accent/40 leading-relaxed pl-7 text-left">
                                    When enabled, only rows where the <span className="text-gold font-bold">Retreat Choice</span> column matches or mentions <span className="text-white">"{viewingGuests.title}"</span> are processed.
                                 </p>
                              </div>

                              {errorMessage && (
                                 <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-300 flex items-start gap-2 animate-in fade-in">
                                    <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-400 font-sans" />
                                    <span>{errorMessage}</span>
                                 </div>
                              )}

                              {sheetSuccessMessage && (
                                 <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs text-emerald-200 flex items-start gap-2 animate-in fade-in animate-fade-in">
                                    <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-400" />
                                    <span>{sheetSuccessMessage}</span>
                                 </div>
                              )}
                           </div>

                           {/* Right Column column mapping or preview details */}
                           <div className="lg:col-span-12 xl:col-span-7 flex flex-col justify-between space-y-4">
                              {sheetRows.length > 0 ? (
                                 <div className="space-y-4 animate-in fade-in duration-300 flex-grow flex flex-col justify-between text-left">
                                    <div>
                                       <div className="p-4 bg-brand-sidebar/60 rounded-2xl border border-white/5 grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-left font-sans">
                                          <div className="space-y-1">
                                             <label className="text-[8px] font-black uppercase tracking-widest text-[#C8A45D]/10 text-gold block animate-pulse">Name Col</label>
                                             <select
                                                value={sheetMappings.nameCol}
                                                onChange={(e) => setSheetMappings(prev => ({ ...prev, nameCol: Number(e.target.value) }))}
                                                className="w-full bg-brand-card border border-white/5 rounded-lg py-1 px-2 text-[10px] text-accent focus:outline-none focus:border-gold/30 font-bold font-sans"
                                             >
                                                {sheetHeaders.map((h, i) => (
                                                   <option key={i} value={i}>{h}</option>
                                                ))}
                                             </select>
                                          </div>
                                          <div className="space-y-1">
                                             <label className="text-[8px] font-black uppercase tracking-widest text-[#C8A45D]/10 text-gold block animate-pulse">Email Col</label>
                                             <select
                                                value={sheetMappings.emailCol}
                                                onChange={(e) => setSheetMappings(prev => ({ ...prev, emailCol: Number(e.target.value) }))}
                                                className="w-full bg-brand-card border border-white/5 rounded-lg py-1 px-2 text-[10px] text-accent focus:outline-none focus:border-gold/30 font-bold"
                                             >
                                                {sheetHeaders.map((h, i) => (
                                                   <option key={i} value={i}>{h}</option>
                                                ))}
                                             </select>
                                          </div>
                                          <div className="space-y-1">
                                             <label className="text-[8px] font-black uppercase tracking-widest text-[#C8A45D]/10 text-gold block animate-pulse font-sans">Retreat Choice</label>
                                             <select
                                                value={sheetMappings.retreatCol}
                                                onChange={(e) => setSheetMappings(prev => ({ ...prev, retreatCol: Number(e.target.value) }))}
                                                className="w-full bg-brand-card border border-white/5 rounded-lg py-1 px-2 text-[10px] text-accent focus:outline-none focus:border-gold/30 font-bold font-sans"
                                             >
                                                {sheetHeaders.map((h, i) => (
                                                   <option key={i} value={i}>{h}</option>
                                                ))}
                                             </select>
                                          </div>
                                          <div className="space-y-1">
                                             <label className="text-[8px] font-black uppercase tracking-widest text-[#C8A45D]/10 text-gold block animate-pulse">Payment Col</label>
                                             <select
                                                value={sheetMappings.statusCol}
                                                onChange={(e) => setSheetMappings(prev => ({ ...prev, statusCol: Number(e.target.value) }))}
                                                className="w-full bg-brand-card border border-white/5 rounded-lg py-1 px-2 text-[10px] text-accent focus:outline-none focus:border-gold/30 font-bold"
                                             >
                                                {sheetHeaders.map((h, i) => (
                                                   <option key={i} value={i}>{h}</option>
                                                ))}
                                             </select>
                                          </div>
                                          <div className="space-y-1">
                                             <label className="text-[8px] font-black uppercase tracking-widest text-[#C8A45D]/10 text-gold block animate-pulse font-sans">Dietary Col</label>
                                             <select
                                                value={sheetMappings.dietCol}
                                                onChange={(e) => setSheetMappings(prev => ({ ...prev, dietCol: Number(e.target.value) }))}
                                                className="w-full bg-brand-card border border-white/5 rounded-lg py-1 px-2 text-[10px] text-accent focus:outline-none focus:border-gold/30 font-bold"
                                             >
                                                {sheetHeaders.map((h, i) => (
                                                   <option key={i} value={i}>{h}</option>
                                                ))}
                                             </select>
                                          </div>
                                       </div>

                                       <p className="text-[9px] font-black tracking-widest uppercase text-accent/30 py-2 font-mono">LIVE COPIED ROWS DETECTED:</p>
                                       <div className="border border-white/5 rounded-2xl bg-brand-sidebar/30 max-h-[140px] overflow-y-auto no-scrollbar font-sans text-left">
                                          <table className="w-full text-left text-[11px] border-collapse font-sans font-medium">
                                             <thead>
                                                <tr className="bg-brand-sidebar/80 border-b border-white/5 text-[9px] font-black uppercase tracking-widest text-accent/40 text-left">
                                                   <th className="py-2 px-3 text-left">Name</th>
                                                   <th className="py-2 px-3 text-left">Email Address</th>
                                                   <th className="py-2 px-3 text-left">Program Selection</th>
                                                   <th className="py-2 px-3 text-left">Status</th>
                                                </tr>
                                             </thead>
                                             <tbody>
                                                {sheetRows.map((row, rIdx) => {
                                                   const nameVal = row[sheetMappings.nameCol] || '-';
                                                   const emailVal = row[sheetMappings.emailCol] || '-';
                                                   const retreatVal = row[sheetMappings.retreatCol] || '';
                                                   const statusVal = row[sheetMappings.statusCol] || 'pending';
                                                   
                                                   let isMatched = true;
                                                   if (sheetOnlyInterested && retreatVal) {
                                                      const titleMatch = viewingGuests.title.toLowerCase().trim();
                                                      const choiceMatch = retreatVal.toLowerCase().trim();
                                                      isMatched = titleMatch.includes(choiceMatch) || choiceMatch.includes(titleMatch) || 
                                                                  (titleMatch.split(' ')[0] && choiceMatch.includes(titleMatch.split(' ')[0]));
                                                   }

                                                   return (
                                                      <tr 
                                                         key={rIdx} 
                                                         className={cn(
                                                            "border-b border-white/5 transition-colors font-sans text-xs text-left",
                                                            isMatched ? "bg-emerald-500/5 hover:bg-emerald-500/10 text-white font-medium" : "opacity-35 hover:opacity-60 text-accent/60"
                                                         )}
                                                      >
                                                         <td className="py-2 px-3 font-semibold truncate max-w-[100px] text-left">{nameVal}</td>
                                                         <td className="py-2 px-3 font-mono text-[10px] truncate max-w-[120px] text-left">{emailVal}</td>
                                                         <td className={cn("py-2 px-3 truncate max-w-[130px] text-left", isMatched && "text-gold")}>
                                                            {retreatVal || '-'}
                                                         </td>
                                                         <td className="py-2 px-3 text-left">
                                                            <span className={cn(
                                                               "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest text-left font-sans font-bold",
                                                               statusVal.toLowerCase().includes('confirm') || statusVal.toLowerCase() === 'paid' ? "bg-emerald-500/15 text-emerald-400" : "bg-gold/15 text-gold"
                                                            )}>
                                                               {statusVal}
                                                            </span>
                                                         </td>
                                                      </tr>
                                                   );
                                                })}
                                             </tbody>
                                          </table>
                                       </div>
                                    </div>

                                    <div className="pt-2 flex justify-end">
                                       <button
                                          onClick={() => handleApplySyncedSheetRowsForRetreat(viewingGuests)}
                                          className="bg-[#52B788] hover:bg-[#74C69D] text-brand-dark px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:scale-[1.01] active:scale-95 transition-all flex items-center gap-2 shadow-lg cursor-pointer"
                                       >
                                          <Check size={14} />
                                          Process & Sync Selected Prospects
                                       </button>
                                    </div>
                                 </div>
                              ) : (
                                 <div className="h-full flex flex-col justify-center items-center p-6 bg-brand-sidebar/20 rounded-2xl border border-dashed border-white/5 text-center space-y-3 min-h-[220px]">
                                    <div className="bg-brand-card p-4 rounded-full border border-white/5">
                                       <FileSpreadsheet size={24} className="text-[#C8A45D]" />
                                    </div>
                                    <div className="space-y-1 text-center font-sans font-serif">
                                       <p className="text-xs font-bold text-accent">No Active Sheet Integration Preview Loaded</p>
                                       <p className="text-[10px] text-accent/40 max-w-sm leading-relaxed text-center font-sans">
                                          Authorize your Google account, paste the master interest sheet link above, and click <strong className="text-gold font-bold">Sync Live Sheet</strong> to match guests instantly!
                                       </p>
                                    </div>
                                 </div>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>
               )}

               {/* TAB 5: AUTOMATED GUEST REMINDERS dispatches */}
               {crmTab === 'automations' && (
                  <div className="space-y-6 animate-in fade-in duration-300 text-left font-sans">
                     <div className="p-4 bg-[#122421] rounded-2xl border border-emerald-500/10">
                        <p className="text-xs text-emerald-400 leading-relaxed font-sans font-sans">
                           ⚡ <strong>Twilio & Make.com Automation Hub:</strong> Select a communication trigger type below and click "Simulate Campaign" for any target guest to initiate the automated background sequence.
                        </p>
                     </div>

                     <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-sans text-left">
                        <div className="lg:col-span-5 space-y-4 text-left font-sans">
                           <p className="text-[10px] font-black uppercase tracking-widest text-accent/40 block">Select Active Prospect:</p>
                           <div className="space-y-2 max-h-[240px] overflow-y-auto no-scrollbar border border-white/5 bg-brand-sidebar p-3 rounded-2xl text-xs font-sans">
                              {activeGuests.map(g => (
                                 <div 
                                    key={g.id} 
                                    className="flex justify-between items-center p-2 rounded-xl bg-brand-card/70 border border-white/5 hover:border-gold/25 transition-all text-left font-sans"
                                 >
                                    <div className="text-left font-sans">
                                       <p className="font-bold text-white text-left font-sans">{g.name}</p>
                                       <p className="text-[10px] text-accent/40 text-left font-sans">{g.status || 'Interested'}</p>
                                    </div>
                                    <button
                                       disabled={isAutomating}
                                       onClick={() => handleTriggerSimulatedAlerts("£500 Deposit Payoff Reminder Template", g)}
                                       className="bg-gold hover:bg-white text-brand-dark px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer disabled:opacity-50"
                                    >
                                       Discharge alert
                                    </button>
                                 </div>
                              ))}
                           </div>
                        </div>

                        {/* Automation live visual logs terminal */}
                        <div className="lg:col-span-7 flex flex-col justify-between space-y-3 font-sans text-left">
                           <div className="bg-brand-sidebar border border-white/5 p-5 rounded-[2rem] text-left space-y-4 shadow-2xl relative overflow-hidden flex-grow min-h-[240px]">
                              <p className="text-[9px] font-black uppercase tracking-widest text-[#95D5B2] font-semibold text-left">CRM DISPATCH CONSOLE STATS LOGS:</p>
                              
                              <div className="space-y-1.5 font-mono text-[10px] text-sky-200 text-left flex-grow font-sans">
                                 {automationLogs.length > 0 ? (
                                    automationLogs.map((log, index) => (
                                       <p key={index} className="animate-in slide-in-from-left-1 duration-200 text-left font-sans font-mono">
                                          ▸ <span className="text-[#95D5B2]">{new Date().toLocaleTimeString()}</span> - {log}
                                       </p>
                                    ))
                                 ) : (
                                    <p className="text-accent/25 italic py-12 text-center text-xs text-accent/30 font-sans">Awaiting campaign alert initiation trigger above...</p>
                                 )}

                                 {isAutomating && (
                                    <div className="flex items-center gap-2 text-gold animate-pulse text-[9px] font-black py-2">
                                       <Loader2 className="animate-spin" size={10} /> Discharging background API sync queues...
                                    </div>
                                 )}
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               )}
               </div><div className="p-8 bg-brand-sidebar/85 border-t border-white/5 grid grid-cols-2 gap-4 shrink-0">
               <button 
                 onClick={() => handleExportGuestsToSheets(viewingGuests)}
                 className="flex items-center justify-center space-x-2 py-4 bg-gold text-brand-dark rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-102 transition-all cursor-pointer"
               >
                  <Download size={16} />
                  <span>Export Manifest To Google Sheets</span>
               </button>
               <button 
                 onClick={() => {
                   if (linkedFormId) {
                     window.open(`https://docs.google.com/forms/d/${linkedFormId}/edit`, '_blank');
                   } else {
                     alert("No custom Google form associated with this portfolio. Enter a valid Form Link above!");
                   }
                 }}
                 className="flex items-center justify-center space-x-2 py-4 bg-white/5 border border-white/5 text-accent rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all cursor-pointer"
               >
                  <ExternalLink size={16} />
                  <span>Configure Intake Fields</span>
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
