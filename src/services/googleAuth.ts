import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';

// Use the exact config from firebase-applet-config.json
const firebaseConfig = {
  projectId: "gen-lang-client-0372336862",
  appId: "1:499678732910:web:0fd6a3d2536f72520f7c7f",
  apiKey: "AIzaSyANL_iWPmPLtIRwk6RpYPPajRviYVMiAD4",
  authDomain: "gen-lang-client-0372336862.firebaseapp.com",
  storageBucket: "gen-lang-client-0372336862.firebasestorage.app",
  messagingSenderId: "499678732910",
  measurementId: ""
};

const app = initializeApp(firebaseConfig);
export const googleAuth = getAuth(app);

const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/forms.responses.readonly');
provider.addScope('https://www.googleapis.com/auth/forms.body.readonly');
provider.addScope('https://www.googleapis.com/auth/userinfo.profile');
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.setCustomParameters({ prompt: 'select_account' });

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener. Call this on app load or screen load.
export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(googleAuth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Must be called from a button click or user interaction
export const loginWithGoogle = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    
    // Explicitly sign out first to clear any stale or token-less sessions in iframe sandbox
    try {
      await googleAuth.signOut();
    } catch (e) {
      console.warn('Silent signout preceding popup failed:', e);
    }

    const result = await signInWithPopup(googleAuth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Google Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Google Sign-In error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getGoogleAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logoutGoogle = async () => {
  await googleAuth.signOut();
  cachedAccessToken = null;
};

export interface GoogleFormStructure {
  formId: string;
  title: string;
  description: string;
  questions: Array<{
    id: string;
    title: string;
    required: boolean;
  }>;
}

export interface GoogleFormResponseRow {
  responseId: string;
  email: string;
  submittedAt: string;
  answers: Record<string, string>; // questionId -> response value text
}

// REST call: Get Form Metadata
export const fetchGoogleFormMetadata = async (formId: string, token: string): Promise<GoogleFormStructure> => {
  const url = `https://forms.googleapis.com/v1/forms/${formId}`;
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Google Forms API responded with status ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const questionsList = (data.items || [])
    .filter((item: any) => item.questionItem)
    .map((item: any) => ({
      id: item.questionItem.question.questionId,
      title: item.title || 'Untitled Question',
      required: item.questionItem.question.required || false
    }));

  return {
    formId: data.formId,
    title: data.info?.title || 'Untitled Form',
    description: data.info?.description || '',
    questions: questionsList
  };
};

// REST call: Get Form Responses
export const fetchGoogleFormResponsesList = async (
  formId: string, 
  token: string, 
  questions: Array<{ id: string, title: string }>
): Promise<GoogleFormResponseRow[]> => {
  const url = `https://forms.googleapis.com/v1/forms/${formId}/responses`;
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Google Forms API responded with status ${response.status}: ${response.statusText}`);
  }

  const data = await response.json();
  const rawResponses = data.responses || [];

  return rawResponses.map((res: any) => {
    const email = res.respondentEmail || 'anonymous@gmail.com';
    const submittedAt = res.createTime || new Date().toISOString();
    const answersMap: Record<string, string> = {};

    questions.forEach(q => {
      const answerObj = res.answers?.[q.id];
      if (answerObj && answerObj.textAnswers?.answers?.length > 0) {
        answersMap[q.id] = answerObj.textAnswers.answers[0].value || '';
      } else {
        answersMap[q.id] = '';
      }
    });

    return {
      responseId: res.responseId,
      email,
      submittedAt,
      answers: answersMap
    };
  });
};

// REST call: Create and populate Google Sheet for feedback reports or spreadsheets
export const createGoogleSheetReport = async (title: string, token: string, rows: any[][]): Promise<{ url: string; sheetId: string }> => {
  const createUrl = 'https://sheets.googleapis.com/v4/spreadsheets';
  const createRes = await fetch(createUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      properties: {
        title: title
      }
    })
  });

  if (!createRes.ok) {
    throw new Error(`Google Sheets API spreadsheet creation failed: ${createRes.status} ${createRes.statusText}`);
  }

  const sheetData = await createRes.json();
  const spreadsheetId = sheetData.spreadsheetId;
  const spreadsheetUrl = sheetData.spreadsheetUrl;

  // Now append rows
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:append?valueInputOption=USER_ENTERED`;
  const appendRes = await fetch(appendUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      values: rows
    })
  });

  if (!appendRes.ok) {
    throw new Error(`Google Sheets API cell population failed: ${appendRes.status} ${appendRes.statusText}`);
  }

  return {
    url: spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`,
    sheetId: spreadsheetId
  };
};

// REST call: Get spreadsheet rows & headers
export const fetchGoogleSheetValues = async (
  spreadsheetId: string,
  rangeOrFallback: string = 'Sheet1!A1:Z50',
  token: string
): Promise<any[][]> => {
  // To be robust and fetch real data fromAny linked Google Sheet,
  // we first fetch the sheet metadata to find the name of the first worksheet tab.
  let targetRange = rangeOrFallback;
  try {
    const metaUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}?fields=sheets.properties.title`;
    const metaResponse = await fetch(metaUrl, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });
    if (metaResponse.ok) {
      const metaData = await metaResponse.json();
      const firstSheetTitle = metaData.sheets?.[0]?.properties?.title;
      if (firstSheetTitle) {
        // Build range targeting the first actual sheet tab
        const cellsPart = rangeOrFallback.includes('!') ? rangeOrFallback.split('!')[1] : 'A1:Z100';
        targetRange = `${firstSheetTitle}!${cellsPart}`;
      }
    }
  } catch (err) {
    console.warn("Failed to dynamically fetch worksheet tab name, falling back to custom range:", err);
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(targetRange)}`;
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error(`Google Sheets API responded with status ${response.status}: ${response.statusText}. Please verify the spreadsheet is shared/accessible and contains valid row data.`);
  }

  const data = await response.json();
  return data.values || [];
};

