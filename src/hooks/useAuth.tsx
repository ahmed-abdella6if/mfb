import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type Role = 'admin' | 'editor' | null;

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: Role;
}

interface AuthCtx {
  session: Session | null;
  profile: Profile | null;
  /** true until the session AND (if signed in) the profile have been checked */
  loading: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthCtx | null>(null);

async function loadProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('id, email, full_name, role').eq('id', userId).maybeSingle();
  if (error) {
    console.error('profile load failed', error);
    return null;
  }
  return data as Profile | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  // id of the user whose profile has been checked (null = not checked yet)
  const [checkedFor, setCheckedFor] = useState<string | null>(null);
  const [sessionChecked, setSessionChecked] = useState(false);

  useEffect(() => {
    let active = true;

    const sync = async (s: Session | null) => {
      if (!active) return;
      setSession(s);
      if (!s) {
        setProfile(null);
        setCheckedFor(null);
        return;
      }
      const p = await loadProfile(s.user.id);
      if (!active) return;
      setProfile(p);
      setCheckedFor(s.user.id);
    };

    supabase.auth.getSession().then(async ({ data }) => {
      await sync(data.session);
      if (active) setSessionChecked(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_OUT' || !s) {
        void sync(null);
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        // Defer: calling Supabase inside this callback can deadlock the client.
        setTimeout(() => void sync(s), 0);
      } else {
        setSession(s); // TOKEN_REFRESHED etc.
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const p = await loadProfile(data.user.id);
    if (p?.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('This account does not have access to the admin dashboard.');
    }
    setSession(data.session);
    setProfile(p);
    setCheckedFor(data.user.id);
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setCheckedFor(null);
  }, []);

  const loading = !sessionChecked || (!!session && checkedFor !== session.user.id);

  return (
    <AuthContext.Provider value={{ session, profile, loading, isAdmin: profile?.role === 'admin', signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
