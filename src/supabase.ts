/// <reference types="vite/client" />
import { createClient } from '@supabase/supabase-js';

const isValidUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

// Retrieve from localStorage (takes precedence) or hardcoded environment variable in Vite build
const storedUrl = typeof window !== 'undefined' ? localStorage.getItem('VITE_SUPABASE_URL') : null;
const storedKey = typeof window !== 'undefined' ? localStorage.getItem('VITE_SUPABASE_ANON_KEY') : null;

const rawUrl = (storedUrl && storedUrl !== '') ? storedUrl : import.meta.env.VITE_SUPABASE_URL;
const rawKey = (storedKey && storedKey !== '') ? storedKey : import.meta.env.VITE_SUPABASE_ANON_KEY;

const isConfigured = isValidUrl(rawUrl) && !!rawKey;

const mockClient = {
  auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    getSession: async () => ({ data: { session: null } }),
    signInWithPassword: async () => ({ error: new Error('Supabase not configured') }),
    signUp: async () => ({ error: new Error('Supabase not configured') }),
    signOut: async () => {},
  },
  from: () => ({
    select: () => ({
      eq: () => ({
         single: () => ({ data: null, error: new Error('Supabase not configured') }),
         order: () => ({ data: [], error: new Error('Supabase not configured') })
      }),
      order: () => ({ data: [], error: new Error('Supabase not configured') })
    }),
    insert: () => ({ error: new Error('Supabase not configured') }),
    update: () => ({ eq: () => ({ error: new Error('Supabase not configured') }) }),
    delete: () => ({ eq: () => ({ error: new Error('Supabase not configured') }) }),
  }),
  channel: () => ({ on: () => ({ subscribe: () => ({}) }) }),
  removeChannel: () => {},
} as any;

let supabaseInstance;

if (isConfigured) {
  try {
    supabaseInstance = createClient(rawUrl, rawKey);
  } catch (error) {
    console.error('CRITICAL: Supabase client failed to initialize:', error);
    supabaseInstance = mockClient;
  }
} else {
  console.warn('Supabase not configured. Using mock client.');
  supabaseInstance = mockClient;
}

export const supabase = supabaseInstance;
