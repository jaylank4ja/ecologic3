import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabase';
import { User } from '@supabase/supabase-js';
import { UserProfile, UserRole } from '../types';

interface StoredLocalAccount {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  companyName: string;
  role: UserRole;
  createdAt: string;
}

interface RegisterAccountInput {
  fullName: string;
  email: string;
  password: string;
  companyName?: string;
  phoneNumber?: string;
  role: UserRole;
  upgradeStatus?: 'basic' | 'pro' | 'enterprise';
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isChef: boolean;
  isPro: boolean;
  isEnterprise: boolean;
  bypassAuth: boolean;
  loginAsGuest: (role?: UserRole) => void;
  loginWithAccount: (email: string, password: string) => Promise<UserProfile>;
  registerAccount: (input: RegisterAccountInput) => Promise<UserProfile>;
  updateProfile: (data: Partial<UserProfile>) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_ACCOUNTS_KEY = 'ecologic_registered_accounts_v1';
const ACTIVE_LOCAL_SESSION_KEY = 'ecologic_active_account_v1';

async function hashPassword(password: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(password);
    const digest = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return password;
}

function readLocalAccounts(): StoredLocalAccount[] {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [bypassAuth, setBypassAuth] = useState(() => {
    try {
      return localStorage.getItem('bypassAuth') === 'true' && !!localStorage.getItem(ACTIVE_LOCAL_SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (bypassAuth) {
      try {
        const activeSessionRaw = localStorage.getItem(ACTIVE_LOCAL_SESSION_KEY);
        if (activeSessionRaw) {
          setProfile(JSON.parse(activeSessionRaw));
        } else {
          localStorage.removeItem('bypassAuth');
          localStorage.removeItem('demoProfile');
          setBypassAuth(false);
        }
      } catch (e) {
        console.error('Error loading account session:', e);
      }
      setLoading(false);
    }
  }, [bypassAuth]);

  const updateProfile = (data: Partial<UserProfile>) => {
    if (profile) {
      const newProfile = { ...profile, ...data };
      setProfile(newProfile);
      if (bypassAuth) {
        try {
          localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, JSON.stringify(newProfile));
        } catch (e) {
          console.warn('Failed to update profile in localStorage:', e);
        }
      }
    }
  };

  const loginAsGuest = (role: UserRole = 'organiser') => {
    const newProfile: UserProfile = {
      id: 'signed-in-account',
      fullName: role === 'chef' ? 'Field Engineer' : 'Estate Director',
      email: role === 'chef' ? 'engineer@ecologic.io' : 'manager@ecologic.io',
      companyName: 'Meridian Estates Group',
      role,
      upgradeStatus: 'enterprise',
      createdAt: new Date().toISOString()
    };
    try {
      localStorage.setItem('bypassAuth', 'true');
      localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, JSON.stringify(newProfile));
    } catch (e) {
      console.warn('Failed to store session:', e);
    }
    setBypassAuth(true);
    setProfile(newProfile);
    setLoading(false);
  };

  const loginWithAccount = async (email: string, password: string): Promise<UserProfile> => {
    const cleanEmail = email.trim().toLowerCase();
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (!authError && data?.user) {
      localStorage.removeItem('bypassAuth');
      localStorage.removeItem('demoProfile');
      localStorage.removeItem(ACTIVE_LOCAL_SESSION_KEY);
      setBypassAuth(false);
      const signedProfile: UserProfile = {
        id: data.user.id,
        email: data.user.email || cleanEmail,
        fullName: data.user.user_metadata?.full_name || 'Signed-In User',
        role: (data.user.user_metadata?.role as UserRole) || 'organiser',
        upgradeStatus: data.user.user_metadata?.upgrade_status || 'enterprise',
        companyName: data.user.user_metadata?.company_name || 'Meridian Estates Group',
        createdAt: data.user.created_at
      };
      setProfile(signedProfile);
      return signedProfile;
    }

    // If Supabase is configured and returned a real credential error, surface it directly
    if (authError && !authError.message.includes('Supabase not configured')) {
      throw authError;
    }

    // Preview fallback when Supabase env vars are not configured: verify registered account credentials
    const accounts = readLocalAccounts();
    const matched = accounts.find(a => a.email.toLowerCase() === cleanEmail);
    if (!matched) {
      throw new Error('No authorised account found for this email. Please sign up first.');
    }
    const candidateHash = await hashPassword(password);
    if (matched.passwordHash !== candidateHash) {
      throw new Error('Invalid email or password.');
    }

    const sessionProfile: UserProfile = {
      id: matched.id,
      email: matched.email,
      fullName: matched.fullName,
      companyName: matched.companyName,
      role: matched.role,
      upgradeStatus: 'enterprise',
      createdAt: matched.createdAt
    };

    localStorage.setItem('bypassAuth', 'true');
    localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, JSON.stringify(sessionProfile));
    setBypassAuth(true);
    setProfile(sessionProfile);
    setLoading(false);
    return sessionProfile;
  };

  const registerAccount = async (input: RegisterAccountInput): Promise<UserProfile> => {
    const cleanEmail = input.email.trim().toLowerCase();
    const upgradeStatus = input.upgradeStatus || 'enterprise';

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: cleanEmail,
      password: input.password,
      options: {
        data: {
          full_name: input.fullName,
          role: input.role,
          upgrade_status: upgradeStatus,
          company_name: input.companyName || '',
          phone_number: input.phoneNumber || ''
        }
      }
    });

    if (!authError && authData?.user) {
      localStorage.removeItem('bypassAuth');
      localStorage.removeItem('demoProfile');
      localStorage.removeItem(ACTIVE_LOCAL_SESSION_KEY);
      setBypassAuth(false);
      const created: UserProfile = {
        id: authData.user.id,
        email: cleanEmail,
        fullName: input.fullName,
        companyName: input.companyName || 'Meridian Estates Group',
        role: input.role,
        upgradeStatus,
        createdAt: authData.user.created_at
      };
      setProfile(created);
      return created;
    }

    if (authError && !authError.message.includes('Supabase not configured')) {
      throw authError;
    }

    // Preview fallback when Supabase env vars are not configured
    const accounts = readLocalAccounts();
    if (accounts.some(a => a.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in.');
    }

    const passwordHash = await hashPassword(input.password);
    const newAccount: StoredLocalAccount = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      passwordHash,
      fullName: input.fullName.trim(),
      companyName: input.companyName?.trim() || 'Meridian Estates Group',
      role: input.role,
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify([...accounts, newAccount]));

    const sessionProfile: UserProfile = {
      id: newAccount.id,
      email: newAccount.email,
      fullName: newAccount.fullName,
      companyName: newAccount.companyName,
      role: newAccount.role,
      upgradeStatus,
      createdAt: newAccount.createdAt
    };

    localStorage.setItem('bypassAuth', 'true');
    localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, JSON.stringify(sessionProfile));
    setBypassAuth(true);
    setProfile(sessionProfile);
    setLoading(false);
    return sessionProfile;
  };

  const logout = async () => {
    try {
      localStorage.removeItem('bypassAuth');
      localStorage.removeItem('demoProfile');
      localStorage.removeItem(ACTIVE_LOCAL_SESSION_KEY);
    } catch (e) {
      console.warn('Failed to clear localStorage on logout:', e);
    }
    setBypassAuth(false);
    setUser(null);
    setProfile(null);
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('Supabase signOut error:', e);
    }
    window.location.href = '/login';
  };

  useEffect(() => {
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        if (bypassAuth) return;
        setUser(session?.user ?? null);
        if (!session) setLoading(false);
      })
      .catch(err => {
        console.error('Auth session check error:', err);
        if (!bypassAuth) setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        localStorage.removeItem('bypassAuth');
        localStorage.removeItem('demoProfile');
        localStorage.removeItem(ACTIVE_LOCAL_SESSION_KEY);
        setBypassAuth(false);
      }

      setUser(session?.user ?? null);

      if (!session && !bypassAuth) {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [bypassAuth]);

  useEffect(() => {
    if (!user || bypassAuth) return;

    const fetchProfile = async () => {
      try {
        const { data: { user: freshestUser } } = await supabase.auth.getUser();
        const currentUser = freshestUser || user;
        if (!currentUser) return;

        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', currentUser.id)
          .single();

        if (error) {
          setProfile({
            id: currentUser.id,
            email: currentUser.email || '',
            fullName: currentUser.user_metadata?.full_name || 'Signed-In User',
            role: currentUser.user_metadata?.role || 'organiser',
            upgradeStatus: currentUser.user_metadata?.upgrade_status || 'enterprise',
            companyName: currentUser.user_metadata?.company_name || 'Meridian Estates Group',
            createdAt: currentUser.created_at
          });
        } else if (data) {
          const mappedProfile: UserProfile = {
            id: data.id,
            fullName: data.full_name || data.fullName || currentUser.user_metadata?.full_name || '',
            email: data.email || currentUser.email || '',
            role: data.role || currentUser.user_metadata?.role || 'organiser',
            upgradeStatus: currentUser.user_metadata?.upgrade_status || data.upgrade_status || data.upgradeStatus || 'enterprise',
            avatarUrl: data.avatar_url || data.avatarUrl || currentUser.user_metadata?.avatar_url,
            companyName: data.company_name || data.companyName,
            bio: data.bio,
            createdAt: data.created_at || data.createdAt || currentUser.created_at
          };
          setProfile(mappedProfile);
        }
      } catch (err) {
        console.error('Unexpected error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

    const channel = supabase
      .channel(`public:users:id=eq.${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users', filter: `id=eq.${user.id}` }, (payload) => {
        const data = payload.new as any;
        if (data) {
          const mappedProfile: UserProfile = {
            id: data.id,
            fullName: data.fullName || data.full_name || user?.user_metadata?.full_name || '',
            email: data.email || user?.email || '',
            role: data.role || 'organiser',
            upgradeStatus: user?.user_metadata?.upgrade_status || data.upgradeStatus || data.upgrade_status || 'enterprise',
            avatarUrl: data.avatarUrl || data.avatar_url || user?.user_metadata?.avatar_url,
            companyName: data.companyName || data.company_name,
            bio: data.bio,
            createdAt: data.created_at || data.createdAt || user?.created_at
          };
          setProfile(mappedProfile);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, bypassAuth]);

  const value = {
    user,
    profile,
    loading,
    isAdmin: profile?.role === 'admin' || (bypassAuth && profile?.email === 'admin@ecologic.io'),
    isChef: profile?.role === 'chef',
    isPro: (profile?.upgradeStatus as any) === 'pro' || (bypassAuth && ((profile?.upgradeStatus as any) || 'pro') === 'pro'),
    isEnterprise: (profile?.upgradeStatus as any) === 'enterprise' || (bypassAuth && (profile?.upgradeStatus as any) === 'enterprise'),
    bypassAuth,
    loginAsGuest,
    loginWithAccount,
    registerAccount,
    updateProfile,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
